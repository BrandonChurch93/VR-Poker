// A ROLL OF THE PLAYER'S THAT THE GAME BREAKS IS THE DEALER'S HAND'S MOVE (the lead's B8694, Dec 16, 2026: "own the
// new actual roll-break failure and its timing stamps on the table side ... no change to accounts or betting").
//
// MEASURED before (tests/table.awardride, BYHANDS=1 SEED=5, d558d5e7bf, the three men built): the roll and the five
// stacks of its change had no stamp; 6 of 6 went with no bone of the dealer's hand within 60 mm of them.
//
// What is asked of the table (src/scenes/table/money.ts `breakRoll`, `pushToPot`; handsteps.ts "roll_in" and
// "change_out"; rollways.ts):
//   1. With no man built: the roll is no money of the player's from the break's tick and its worth in stacks is his
//      from that tick (the count is the same on every tick); the roll and the stacks carry the dealer's stamp; the
//      roll's world way begins `rollInWaitTicks` later, then it is away; the stacks come to lie in his piles.
//   2. With a made-up dealer in "break a roll" and a made-up giver: the roll is drawn where it lay until the touch,
//      at the hold to the let go, is in the world through the let go's tick and away after it; each stack is not
//      drawn before its touch, is at the hold to the let go and lies in its place after; the stack the bet takes
//      out of the change on the break's tick keeps the dealer's stamp and lies the pot's; the counts are the game's.
//   3. With a dealer who does not begin the action: the stamps are written alone within a puppet step, no giver is
//      asked, and the pieces go alone; same counts.
//
// What it does NOT show: the men's own giver and arm (made-up here); any bone at any piece (tests/table.awardride,
// BYHANDS=1 SEED=5 reads that on the real night); a roll that lies at the player's own place and not past his line;
// anything in a headset. Ticks are asserted, nothing is timed. Headset: UNKNOWN.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND as PLAYER_HAND, grabbable } from "../src/scenes/table/queries";
import { system } from "../src/scenes/table";
import { breakRoll, moneyOf, moneySpotOf, potOf, pushToPot, rollInWaitTicks, worthOf } from "../src/scenes/table/money";
import { ROLL_ACTION, forgetNoSteps, noSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { kindOf } from "../src/scenes/table/kinds";
import { pathEnd } from "../src/scenes/table/cards";

const clock = clockNumbers();
const DEALER = config.game.dealer as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const STACK_HIGH = kindOf("stack").size[1];
const STACK_SHORT = Math.min(kindOf("stack").size[0], kindOf("stack").size[2]);
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

/** His script's own keys for the action (src/scenes/sal/puppet/actions.ts): the grab at 0.30, his money at 0.55, the release at 0.82. */
const LEN = 52;
const GRAB = Math.round(0.3 * LEN);
const SWAP = Math.round(0.55 * LEN);
const RELEASE = Math.round(0.82 * LEN);
const HAND: Vec3 = [0.1, 0.9, -0.45];
/** The made-up giver: the roll from the grab to the swap, each stack from the swap to the release, a pillar by `nth` (nth 0 the lowest), the hold going 60 mm toward the roll's place. */
const inTheBreak: StepsGiver = (move) => {
  if (move.action !== ROLL_ACTION) return null;
  if (move.kind === "roll_in") {
    const touch = move.actionSince + GRAB;
    const letGo = move.actionSince + SWAP;
    return { touch, letGo, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [move.from[0] + (HAND[0] - move.from[0]) * u, move.from[1] + (HAND[1] - move.from[1]) * u, move.from[2] + (HAND[2] - move.from[2]) * u]; } };
  }
  if (move.kind !== "change_out" || move.fromHand !== true) return null;
  const touch = move.actionSince + SWAP;
  const letGo = move.actionSince + RELEASE;
  return { touch, letGo, holdAt: (t) => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [HAND[0], HAND[1] + 0.006 * move.nth, HAND[2] + 0.06 * u]; } };
};

const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  step(30);
  const man = (action: string, since: number, until: number) => {
    (world.men as Record<string, unknown>)[DEALER] = { action, variant: 0, actionSince: since, actionUntil: until, args: [], queue: [] };
  };
  // Made: the player has no loose stack (as on the real night: he pushed a roll for a bet of one), and his first roll lies past his line.
  for (const t of moneyOf(world.things, "You")) if (t.kind === "stack") { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const roll = moneyOf(world.things, "You").find((t) => t.kind === "roll")!;
  roll.p = [-0.115, roll.p[1], 0.04];
  const counts = () => ({ you: worthOf(moneyOf(world.things, "You")), pot: worthOf(potOf(world.things)) });
  return { world, step, man, roll, counts, now: () => tick };
};
/** The table's own input of a hand (index.ts reads `world.hands`): its grip point at `grip`, and what the hands unit says it holds. */
const setHand = (world: World, side: HandSide, grip: readonly number[], holds: string | null) => {
  const o = PLAYER_HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0]! - o[0], grip[1]! - o[1], grip[2]! - o[2]], q: [0, 0, 0, 1] };
  world.hands[side].holds = holds;
};
/** A stack of the player's lying on the felt at his side, made for the other hand to hold (night() took his own away). */
const breakRollFree = (world: World): Thing => {
  const gone = world.things.list.find((t) => t && t.kind === "stack" && t.id.startsWith("stack.You.") && t.where === "away")!;
  gone.owner = "You";
  gone.data.spot = "pile";
  gone.where = "table";
  gone.p = [0.2, gone.p[1], 0.3];
  return gone;
};
const drawnOf = (world: World, t: Thing, tick: number): { p: Vec3; part: string; hidden: boolean } => {
  const d = drawnOnMove(world, t, tick);
  return { p: d ? d.p : ([t.p[0], t.p[1], t.p[2]] as Vec3), part: d ? String(d.part) : "world", hidden: d ? d.hidden === true : t.where === "man" || t.where === "away" };
};

describe("a roll of the player's that the game breaks is the dealer's hand's move (B8694)", () => {
  it("1. no man built: the counts are the same on every tick, the pieces carry the dealer's stamp, the roll's way begins a puppet step and a tick later and it is away after it, the stacks lie in the player's piles", () => {
    const { world, step, roll, counts, now } = night();
    const before = counts();
    const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    const F = now();
    const made = breakRoll(world.things, "You", F, clock);
    expect(made.length).toBe(WORTH);
    expect([roll.data.mvSeat, roll.data.mvKind, roll.data.mvNth, roll.data.mvOf, moneySpotOf(roll)]).toEqual([DEALER, "roll_in", 0, 1, "gone"]);
    expect(made.map((t) => [t.data.mvSeat, t.data.mvKind, t.data.mvNth, t.data.mvOf, t.data.mvFromHand, t.owner])).toEqual(made.map((_t, n) => [DEALER, "change_out", n, WORTH, true, "You"]));
    expect(Number(roll.data.pathT0)).toBe(F + rollInWaitTicks(clock));
    const end = pathEnd(roll);
    let off = 0;
    let movedEarly = 0;
    for (let k = 0; k < 200; k++) {
      step();
      const tick = now() - 1;
      const c = counts();
      if (c.you !== before.you || c.pot !== before.pot) off++;
      if (tick <= F + rollInWaitTicks(clock) && (far(roll.p, lay) > 1e-6 || roll.where === "away")) movedEarly++;
      if (tick > end + 1) expect(roll.where).toBe("away");
    }
    console.log(`ROLLBREAK 1: counts before ${JSON.stringify(before)}, ticks off them ${off}; the roll's way +${Number(roll.data.pathT0) - F} to +${end - F}; moved before it ${movedEarly}; stacks at rest in his piles ${made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You").length} of ${made.length}`);
    expect(off).toBe(0);
    expect(movedEarly).toBe(0);
    expect(made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You" && moneySpotOf(t) === "pile").length).toBe(WORTH);
  });

  it("2. a dealer in the action and a giver: the roll stands until the touch, rides to the let go and is away after it; each stack is not drawn before its touch, rides to the let go and lies in its place; the bet's stack keeps the dealer's stamp and lies the pot's; the counts are the game's", () => {
    const { world, step, man, roll, counts, now } = night();
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const before = counts();
    const lay: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    const F = now();
    const since = F + 3;
    // The game's tick: the roll is broken and the bet of one is taken, as index.ts shows the two.
    const made = breakRoll(world.things, "You", F, clock);
    const bet = pushToPot(world.things, "You", 1, F, clock);
    expect(bet.length).toBe(1);
    // The bet takes the top of the pillar he brings: the last made.
    expect(bet[0]).toBe(made[WORTH - 1]);
    expect([bet[0]!.data.mvSeat, bet[0]!.data.mvKind, bet[0]!.data.mvFromHand, moneySpotOf(bet[0]!), bet[0]!.owner]).toEqual([DEALER, "change_out", true, "pot", null]);
    expect(made.every((t) => typeof t.data.mvTx === "number" && typeof t.data.mvTy === "number")).toBe(true);
    const after = counts();
    expect(after).toEqual({ you: before.you - 1, pot: before.pot + 1 });
    const touchR = since + GRAB;
    const letGoR = since + SWAP;
    const touchS = since + SWAP;
    const letGoS = since + RELEASE;
    let off = 0;
    let rollBad: string[] = [];
    let stackBad: string[] = [];
    let longest = 0;
    const last = new Map<string, Vec3>();
    let awayFrom = -1;
    let inAnother: string[] = [];
    for (let k = 0; k < 220; k++) {
      const stepped = now();
      if (stepped === since) man(ROLL_ACTION, since, since + LEN);
      if (stepped === since + LEN) man("idle", since + LEN, since + LEN + 600);
      step();
      // THE DRAWN TICK is the world's after the step (src/core/engine.ts; the frame's tick): one more than the tick stepped.
      const tick = stepped + 1;
      const c = counts();
      if (c.you !== after.you || c.pot !== after.pot) off++;
      // the roll
      if (roll.where === "away") { if (awayFrom < 0) awayFrom = tick; }
      else {
        const d = drawnOf(world, roll, tick);
        if (tick < touchR && far(d.p, lay) > 1e-6) rollBad.push(`+${tick - F} drawn ${(far(d.p, lay) * 1000).toFixed(1)} mm off where it lay before the touch`);
        if (tick >= touchR && tick <= letGoR && typeof roll.data.mvSince === "number" && d.part !== "rides") rollBad.push(`+${tick - F} part ${d.part} in the grip`);
        if (tick > letGoR) rollBad.push(`+${tick - F} still in the world after the let go +${letGoR - F}`);
      }
      // the stacks
      const shownNow: { id: string; p: Vec3 }[] = [];
      for (const t of made) {
        const d = drawnOf(world, t, tick);
        if (tick < touchS && !d.hidden) stackBad.push(`${t.id} +${tick - F} drawn before its touch +${touchS - F}`);
        if (tick >= touchS && tick <= letGoS && (d.part !== "rides" || d.hidden)) stackBad.push(`${t.id} +${tick - F} part ${d.part}${d.hidden ? " hidden" : ""} in the grip`);
        if (!d.hidden) {
          const was = last.get(t.id);
          if (was) longest = Math.max(longest, far(d.p, was));
          last.set(t.id, d.p);
          shownNow.push({ id: t.id, p: d.p });
        }
      }
      // One in another: two of the change whose middles are nearer across than a stack's short side (so their outlines
      // meet however they are turned) and less than a stack's height apart, by more than 3 mm.
      for (let a = 0; a < shownNow.length; a++)
        for (let b2 = a + 1; b2 < shownNow.length; b2++) {
          const A = shownNow[a]!;
          const B = shownNow[b2]!;
          const deep = STACK_HIGH - Math.abs(A.p[1] - B.p[1]);
          if (Math.hypot(A.p[0] - B.p[0], A.p[2] - B.p[2]) < STACK_SHORT && deep > 0.003) inAnother.push(`${A.id}/${B.id} +${tick - F} ${(deep * 1000).toFixed(1)} mm`);
        }
    }
    console.log(`ROLLBREAK 2 IN ANOTHER: ticks two of the change are drawn one in another ${inAnother.length}${inAnother.length ? `: ${inAnother.slice(0, 6).join("; ")}` : ""}`);
    console.log(`ROLLBREAK 2: the roll's touch +${touchR - F}, let go +${letGoR - F}, away from +${awayFrom - F}; the stacks' touch +${touchS - F}, let go +${letGoS - F}; longest step drawn ${(longest * 1000).toFixed(1)} mm; ticks with counts off ${off}; no steps ${JSON.stringify([...noSteps])}`);
    expect(rollBad).toEqual([]);
    expect(awayFrom).toBe(letGoR + 1);
    expect(stackBad).toEqual([]);
    expect(inAnother).toEqual([]);
    expect(longest).toBeLessThanOrEqual(0.06);
    expect(off).toBe(0);
    expect(made.filter((t) => t.where === "table" && t.data.path !== true).length).toBe(WORTH);
    expect(made.filter((t) => t.owner === "You" && moneySpotOf(t) === "pile").length).toBe(WORTH - 1);
    expect([...noSteps]).toEqual([]);
  });

  it("3. a dealer who does not begin the action: the stamps are written alone within a puppet step, no giver is asked, the pieces go alone; same counts", () => {
    const { world, step, man, roll, counts, now } = night();
    let asked = 0;
    takeAway.push(registerHandSteps(DEALER, (move) => { asked++; return inTheBreak(move); }));
    const F = now();
    man("deal", F - 40, F + 400);
    const made = breakRoll(world.things, "You", F, clock);
    const after = counts();
    let off = 0;
    let known = -1;
    for (let k = 0; k < 200; k++) {
      step();
      const tick = now() - 1;
      const c = counts();
      if (c.you !== after.you || c.pot !== after.pot) off++;
      if (known < 0 && typeof roll.data.mvKnown === "number") known = Number(roll.data.mvKnown);
      void tick;
    }
    console.log(`ROLLBREAK 3: stamps written +${known - F}, alone ${[roll, ...made].filter((t) => t.data.mvAlone === true).length} of ${1 + made.length}; giver asked ${asked}; the roll ${roll.where}; counts off ${off}`);
    expect(known - F).toBeLessThanOrEqual(Math.ceil(clock.tickHz / clock.puppetStepHz));
    expect(asked).toBe(0);
    expect(roll.where).toBe("away");
    expect(off).toBe(0);
    expect(made.filter((t) => t.where === "table" && t.data.path !== true && t.owner === "You").length).toBe(WORTH);
  });

  it("4. which roll: the one that lies past the player's line before one at his place, and not one in his hand; with none that lies, the first", () => {
    const two = () => {
      const n = night();
      const first = n.roll;
      const made = n.world.things.made["roll.You"] ?? 0;
      n.world.things.made["roll.You"] = made + 1;
      const second: Thing = { ...first, id: `roll.You.${made}`, p: [first.p[0] + 0.08, first.p[1], first.p[2]], q: [...first.q] as Thing["q"], data: { ...first.data } };
      n.world.things.list.push(second);
      return { ...n, first, second };
    };
    const home: Vec3 = [-0.165, 0, 0.292];
    // a. the first at his place, the second past his line: the second.
    {
      const { world, first, second, now, counts } = two();
      first.p = [home[0], first.p[1], home[2]];
      const before = counts();
      breakRoll(world.things, "You", now(), clock);
      expect([moneySpotOf(first), moneySpotOf(second)]).toEqual(["pile", "gone"]);
      expect(counts()).toEqual(before);
    }
    // b. the first in the player's hand, the second at his place: the second; the held one is not touched.
    {
      const { world, first, second, now, counts } = two();
      first.heldBy = "right";
      first.where = "hand";
      second.p = [home[0], second.p[1], home[2]];
      const at: Vec3 = [first.p[0], first.p[1], first.p[2]];
      const before = counts();
      breakRoll(world.things, "You", now(), clock);
      expect([moneySpotOf(first), moneySpotOf(second), first.heldBy, first.data.path === true, far(first.p, at)]).toEqual(["pile", "gone", "right", false, 0]);
      expect(counts()).toEqual(before);
    }
    // c. both in his hands: the first, as before (the game's count must hold).
    {
      const { world, first, second, now, counts } = two();
      first.heldBy = "right";
      first.where = "hand";
      second.heldBy = "left";
      second.where = "hand";
      const before = counts();
      breakRoll(world.things, "You", now(), clock);
      expect([moneySpotOf(first), moneySpotOf(second)]).toEqual(["gone", "pile"]);
      expect(counts()).toEqual(before);
    }
  });

  it("5. the roll in the player's hand when a payment breaks it (B8733, A): only its hold is taken, its way begins on that tick from where the hand held it, no dealer's stamp on it, one roll, the thing in his other hand stays held, the counts are the game's, it is away at the end and no hand takes it on the way", () => {
    const { world, step, roll, counts, now } = night();
    // Through the table's input: the right hand takes the roll where it lies, the left a stack of his made for it, both are carried up.
    const stack = breakRollFree(world);
    setHand(world, "right", roll.p, roll.id);
    setHand(world, "left", stack.p, stack.id);
    step(2);
    expect([roll.heldBy, roll.where, stack.heldBy, stack.where]).toEqual(["right", "hand", "left", "hand"]);
    const up = (p: readonly number[], k: number): Vec3 => [p[0]!, p[1]! + 0.01 * k, p[2]!];
    const r0: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    const s0: Vec3 = [stack.p[0], stack.p[1], stack.p[2]];
    for (let k = 1; k <= 15; k++) { setHand(world, "right", up(r0, k), roll.id); setHand(world, "left", up(s0, k), stack.id); step(); }
    const before = counts();
    const heldAt: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    const stackAt: Vec3 = [stack.p[0], stack.p[1], stack.p[2]];
    expect(heldAt[1] - r0[1]).toBeGreaterThan(0.1);
    const F = now();
    const made = breakRoll(world.things, "You", F, clock);
    expect(made.length).toBe(WORTH);
    // On the break's tick: its hold only, no wait, from where it was held, no stamp of a hand that is not at it.
    expect([roll.heldBy, roll.where, roll.data.path, Number(roll.data.pathT0), moneySpotOf(roll), far(roll.p, heldAt)]).toEqual([null, "air", true, F, "gone", 0]);
    expect([roll.data.mvSeat, roll.data.mvKind]).toEqual([undefined, undefined]);
    expect([stack.heldBy, stack.where, far(stack.p, stackAt)]).toEqual(["left", "hand", 0]);
    const after = counts();
    expect(after).toEqual(before);
    let off = 0;
    let longest = 0;
    let taken = 0;
    let offered = 0;
    let stackLost = 0;
    let was: Vec3 = heldAt;
    let awayFrom = -1;
    for (let k = 1; k <= 120; k++) {
      // The hands unit goes on saying the right hand holds it for 5 ticks, opens, and closes on it again where it is from +10 on; the left carries its stack on.
      setHand(world, "right", k < 10 ? up(r0, 15) : roll.p, k <= 5 || k >= 10 ? roll.id : null);
      setHand(world, "left", up(s0, 15 + Math.min(k, 10)), stack.id);
      step();
      const c = counts();
      if (c.you !== after.you || c.pot !== after.pot) off++;
      if (roll.heldBy !== null) taken++;
      if (stack.heldBy !== "left" || stack.where !== "hand") stackLost++;
      if (roll.where === "away") { if (awayFrom < 0) awayFrom = now() - 1; continue; }
      if (grabbable(world.things, roll.p, 0.2).some((g) => g.id === roll.id)) offered++;
      longest = Math.max(longest, far(roll.p, was));
      was = [roll.p[0], roll.p[1], roll.p[2]];
    }
    const rolls = world.things.list.filter((t) => t && t.kind === "roll" && t.id.startsWith("roll.You."));
    console.log(`ROLLBREAK 5: held at (${heldAt.map((v) => (v * 1000).toFixed(0)).join(", ")}) mm; way begins +${Number(roll.data.pathT0) - F}; away from +${awayFrom - F}; longest step ${(longest * 1000).toFixed(1)} mm; ticks held again ${taken}, offered to a hand ${offered}; ticks the other hand's stack not held ${stackLost}, it rose ${((stack.p[1] - stackAt[1]) * 1000).toFixed(0)} mm; rolls of his ${rolls.length}, not away ${rolls.filter((t) => t.where !== "away").length}; counts ${JSON.stringify(before)} to ${JSON.stringify(counts())}, ticks off ${off}`);
    expect(off).toBe(0);
    expect(taken).toBe(0);
    expect(offered).toBe(0);
    expect(stackLost).toBe(0);
    expect(stack.p[1] - stackAt[1]).toBeGreaterThan(0.09);
    expect(awayFrom).toBeGreaterThan(F);
    expect([rolls.length, rolls.filter((t) => t.where !== "away").length]).toEqual([1, 0]);
  });

  it("6. a roll the game has broken is no hand's to take from that tick until it is away (B8733, B): lying, waiting for the dealer's hand, and on its way", () => {
    const { world, step, roll, counts, now } = night();
    expect(grabbable(world.things, roll.p, 0.05).some((g) => g.id === roll.id)).toBe(true);
    const before = counts();
    const F = now();
    breakRoll(world.things, "You", F, clock);
    let held = 0;
    let offered = 0;
    let off = 0;
    let ticks = 0;
    let awayFrom = -1;
    for (let k = 0; k < 120; k++) {
      if (roll.where !== "away") {
        ticks++;
        if (grabbable(world.things, roll.p, 0.2).some((g) => g.id === roll.id)) offered++;
        // The hands unit says the right hand closes on it where it is, on every other tick anew.
        setHand(world, "right", roll.p, k % 2 === 0 ? roll.id : null);
      } else setHand(world, "right", [0.3, 1, 0.6], null);
      step();
      if (roll.heldBy !== null || roll.where === "hand") held++;
      if (roll.where === "away" && awayFrom < 0) awayFrom = now() - 1;
      const c = counts();
      if (c.you !== before.you || c.pot !== before.pot) off++;
    }
    console.log(`ROLLBREAK 6: ticks from the break to away ${ticks} (away from +${awayFrom - F}); offered to a hand ${offered}; held ${held}; counts off ${off}; in the end where ${roll.where}, spot ${moneySpotOf(roll)}`);
    expect(offered).toBe(0);
    expect(held).toBe(0);
    expect(off).toBe(0);
    expect(roll.where).toBe("away");
  });
});
