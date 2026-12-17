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
import { closeHeldChange, heldChangeOf } from "../src/scenes/table/rollways";
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND as PLAYER_HAND, grabbable } from "../src/scenes/table/queries";
import { system } from "../src/scenes/table";
import { breakRoll, moneyOf, moneySpotOf, potOf, pushToPot, rollInWaitTicks, worthOf } from "../src/scenes/table/money";
import { ROLL_ACTION, ROLL_WAIT_MOST_SECONDS, forgetNoSteps, noSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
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

  // THE ROLL IN THE PLAYER'S HAND WHEN A PAYMENT BREAKS IT. Until the lead's B8953 and B8958 (Dec 16, 2026: "genuine
  // handoff to Sal or require release before he takes it", "no detaching cash from someone still holding it") case 5
  // asserted B8733's A: the table took the hold on the break's tick ([null, "air", path true from F], no stamp).
  // That assertion is CHANGED BY THAT ORDER, not dropped: the roll now stays held (5), is handed to the dealer's
  // hand on its touch tick (5b), or stays where the player has carried it away (5c). What is kept from the old
  // case, in each: the counts are the game's on every tick, one roll, the thing in his other hand stays held, no
  // hand takes the roll anew once it has left his hand, and it is away at the end where it left his hand.
  const heldBreak = () => {
    const n = night();
    const { world, step, roll, counts, now } = n;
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
    // On the break's tick: still his hold, where he holds it, no way begun; no money of his; written as the dealer's hand's move.
    expect([roll.heldBy, roll.where, roll.data.path === true, moneySpotOf(roll), far(roll.p, heldAt), roll.data.handOff]).toEqual(["right", "hand", false, "gone", 0, F]);
    expect([roll.data.mvSeat, roll.data.mvKind, roll.data.mvNth, roll.data.mvOf]).toEqual([DEALER, "roll_in", 0, 1]);
    expect([stack.heldBy, stack.where, far(stack.p, stackAt)]).toEqual(["left", "hand", 0]);
    const after = counts();
    expect(after).toEqual(before);
    return { ...n, stack, up, r0, s0, heldAt, stackAt, F, after };
  };

  // SINCE THE LEAD'S B8982 (Dec 16, 2026: "a real handoff still allowed on contact, never force the roll out of a
  // moving grip. After a miss require release, settle, re-stamp for a fresh reach, no lone flight ... Keep the 600
  // bound") cases 5 and 5c no longer assert that the roll goes ALONE from his hand on the tick after his own let
  // go (written here since B8958, an hour before). That assertion is CHANGED BY THAT ORDER: the roll now falls,
  // lies, is stamped anew and waits for a fresh reach; it goes alone only at the limit, which each case prints as
  // a failure of the dealer's hand to come, not as a pass. Kept in each: the counts, one roll, no hand takes it
  // anew, the other hand's stack, and that it is away at the end.
  const MOST = Math.round(ROLL_WAIT_MOST_SECONDS * clock.tickHz);
  /**
   * Follows a roll broken in his hand, tick by tick. `hand` says where his right hand is and whether the hands unit
   * says it holds the roll; `each` is called before each step. LONE = a tick the roll moves with nobody holding it,
   * not riding the dealer's hand and not falling from his own let go to where it comes to lie.
   */
  const follow = (h: ReturnType<typeof heldBreak>, ticks: number, hand: (stepped: number) => { at: readonly number[]; holds: boolean }, each?: (stepped: number) => void) => {
    const { world, step, roll, counts, now, stack, up, s0, F } = h;
    const change = world.things.list.filter((t) => t && t.kind === "stack" && t.data.brokeAt === F);
    const want = counts();
    const out = { off: 0, lone: [] as number[], heldAgain: 0, offered: 0, stackLost: 0, awayFrom: -1, handedAt: -1, ridesFrom: -1, liesAt: -1, changeOutFirst: -1, changeHeldTicks: 0, longestRide: 0, change };
    let was: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    let letGo = false;
    for (let k = 0; k < ticks; k++) {
      const stepped = now();
      each?.(stepped);
      const said = hand(stepped);
      setHand(world, "right", said.at, said.holds && roll.heldBy !== null ? roll.id : null);
      setHand(world, "left", up(s0, 15 + Math.min(k + 1, 10)), stack.id);
      step();
      const tick = stepped + 1;
      const c = counts();
      if (c.you !== want.you || c.pot !== want.pot) out.off++;
      if (stack.heldBy !== "left" || stack.where !== "hand") out.stackLost++;
      if (out.changeOutFirst < 0 && change.some((s2) => s2.where === "table")) out.changeOutFirst = tick;
      if (change.every((s2) => s2.where === "man" && s2.data.mvHold === F)) out.changeHeldTicks++;
      if (roll.where === "away") { if (out.awayFrom < 0) out.awayFrom = tick; continue; }
      if (roll.heldBy === null) letGo = true;
      else if (letGo) out.heldAgain++;
      if (roll.heldBy === null && grabbable(world.things, roll.p, 0.2).some((g) => g.id === roll.id)) out.offered++;
      if (out.liesAt < 0 && typeof roll.data.handOffAgain === "number") out.liesAt = Number(roll.data.handOffAgain);
      if (out.handedAt < 0 && typeof roll.data.handOffAt === "number") out.handedAt = Number(roll.data.handOffAt);
      const d = roll.heldBy !== null ? null : drawnOf(world, roll, tick);
      const p: Vec3 = d ? d.p : [roll.p[0], roll.p[1], roll.p[2]];
      const moved = far(p, was);
      // (His own let go is written by the table on the tick after the hands unit says it: index.ts steps the hands after the rule.)
      const falls = roll.heldBy === null && typeof roll.data.handOffAt !== "number" && typeof roll.data.handOffAgain !== "number";
      if (d && d.part === "rides" && out.ridesFrom < 0) out.ridesFrom = tick;
      if (d && d.part === "rides") out.longestRide = Math.max(out.longestRide, moved);
      else if (roll.heldBy === null && !falls && moved > 1e-6) out.lone.push(tick);
      was = p;
    }
    return { ...out, want };
  };
  const rollsLeft = (world: World) => { const rolls = world.things.list.filter((t) => t && t.kind === "roll" && t.id.startsWith("roll.You.")); return [rolls.length, rolls.filter((t) => t.where !== "away").length]; };
  const inPiles = (change: readonly Thing[]) => change.filter((t) => t.where === "table" && t.data.path !== true && moneySpotOf(t) === "pile" && t.owner === "You").length;

  it("5. the roll in the player's hand when a payment breaks it, the dealer never in the action (B8953, B8958, B8982): it stays in his hand, held and carried, with the dealer's stamp; when he lets it go himself it falls and lies, is stamped anew and waits where it lies, no hand takes it anew, no lone flight; past the limit of 600 ticks from that stamp it still lies and waits, not written alone (B9326: a missing gesture is a fault, red in the played runs, not a pass); the thing in his other hand stays held; the counts are the game's", () => {
    const h = heldBreak();
    const { world, roll, r0, stackAt, stack, F } = h;
    const HIS = 40;
    let heldWhileHis = 0;
    const got = follow(h, HIS + 90 + MOST + 120, (stepped) => {
      const k = stepped - F + 1;
      if (k <= HIS && roll.heldBy === "right" && roll.where === "hand" && roll.data.path !== true) heldWhileHis++;
      // His right hand holds it for 40 ticks and carries it 2 mm up a tick, opens, and closes again on the place from +45 on.
      return { at: [r0[0], r0[1] + 0.15 + 0.002 * Math.min(k, HIS), r0[2]], holds: k <= HIS || k >= HIS + 5 };
    });
    const R = got.liesAt;
    const waitOut = Number(roll.data.mvWaitOut);
    console.log(`ROLLBREAK 5 (the dealer never in the action): held by his hand ${heldWhileHis} of the ${HIS} ticks after the break; he lets go +${Number(roll.data.handOffLetGo) - F} (miss written +${Number(roll.data.handOffMissed) - F}); it lies and is stamped anew +${R - F}; ticks it moves with no hand at it before the limit ${got.lone.filter((t) => t <= waitOut).length}; THE LIMIT, the dealer's hand never came: written alone +${waitOut - F} (${waitOut - R} ticks after the stamp), ${got.lone.length} ticks on its way alone, away from +${got.awayFrom - F}; ticks held again ${got.heldAgain}, offered to a hand ${got.offered}; the change in his piles ${inPiles(got.change)} of ${got.change.length} (written alone, the dealer idle; first lying +${got.changeOutFirst - F}); ticks the other hand's stack not held ${got.stackLost}; ticks with the counts off ${got.off}`);
    expect(got.off).toBe(0);
    expect(heldWhileHis).toBe(HIS);
    expect([got.heldAgain, got.offered, got.stackLost]).toEqual([0, 0, 0]);
    expect(stack.p[1] - stackAt[1]).toBeGreaterThan(0.09);
    expect(Number(roll.data.handOffLetGo) - F).toBe(HIS + 1);
    expect(Number(roll.data.handOffMissed)).toBe(Number(roll.data.handOffLetGo));
    expect(R).toBeGreaterThan(F + HIS + 1);
    // BEFORE B9326: written alone 600 ticks from the new stamp and away. NOW it waits, to the end of the read
    // (120 ticks past that limit): the roll not written alone, lying stamped.
    expect(F + HIS + 90 + MOST + 120).toBeGreaterThan(R + MOST);
    expect(waitOut).toBeNaN();
    expect([roll.where, roll.heldBy, roll.data.mvKind, roll.data.mvAgain, roll.data.mvAlone, roll.data.mvSince]).toEqual(["table", null, "roll_in", true, undefined, undefined]);
    expect(got.lone).toEqual([]);
    expect(got.awayFrom).toBe(-1);
    expect(heldChangeOf(world)).toEqual([{ roll: roll.id, owner: "You", brokeAt: F, state: "again", rollHeldBy: null, stacks: [] }]);
    // (Its change was out before his let go, written with no action of the dealer's to come, as before: not held.)
    expect(inPiles(got.change)).toBe(WORTH);
    expect(rollsLeft(world)).toEqual([1, 1]);
  });

  it("5b. the same with the dealer in the action and a giver (B8953: a genuine handoff): the roll is in the player's hand until the dealer's hand's touch tick, then rides that hand and is away after its let go; it moves at most 30 mm on the handoff's tick; no tick has it in no hand; the counts are the game's", () => {
    const { world, step, man, roll, counts, now, stack, up, s0, heldAt, F, after } = heldBreak();
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const since = F + 3;
    const touchR = since + GRAB;
    const letGoR = since + SWAP;
    let off = 0;
    const bad: string[] = [];
    let longest = 0;
    let was: Vec3 = heldAt;
    let awayFrom = -1;
    let handedAt = -1;
    for (let k = 0; k < 220; k++) {
      const stepped = now();
      if (stepped === since) man(ROLL_ACTION, since, since + LEN);
      if (stepped === since + LEN) man("idle", since + LEN, since + LEN + 600);
      // The hands unit says the right hand holds it, still, until the table has taken the hold, and lets go a step after (src/hands/table-port.ts, shape).
      setHand(world, "right", heldAt, roll.heldBy !== null ? roll.id : null);
      setHand(world, "left", up(s0, 15), stack.id);
      step();
      const tick = stepped + 1;
      const c = counts();
      if (c.you !== after.you || c.pot !== after.pot) off++;
      if (roll.where === "away") { if (awayFrom < 0) awayFrom = tick; continue; }
      if (roll.heldBy === null && handedAt < 0) handedAt = stepped;
      const d = roll.heldBy !== null ? null : drawnOf(world, roll, tick);
      const p: Vec3 = d ? d.p : [roll.p[0], roll.p[1], roll.p[2]];
      if (stepped < touchR && roll.heldBy !== "right") bad.push(`+${stepped - F} not in his hand before the touch +${touchR - F}`);
      if (d && d.part !== "rides") bad.push(`+${tick - F} out of his hand and part ${d.part}, not in the dealer's`);
      if (tick > letGoR) bad.push(`+${tick - F} still in the world after the let go +${letGoR - F}`);
      longest = Math.max(longest, far(p, was));
      was = p;
    }
    const rolls = world.things.list.filter((t) => t && t.kind === "roll" && t.id.startsWith("roll.You."));
    console.log(`ROLLBREAK 5b (a giver, touch +${touchR - F}, let go +${letGoR - F}): the table took his hold on +${handedAt - F} (handOffAt +${Number(roll.data.handOffAt) - F}); away from +${awayFrom - F}; longest drawn step ${(longest * 1000).toFixed(1)} mm; faults ${bad.length}${bad.length ? `: ${bad.slice(0, 4).join("; ")}` : ""}; ticks with the counts off ${off}; givers with no steps ${noSteps.size}`);
    expect(off).toBe(0);
    expect(bad).toEqual([]);
    expect(handedAt).toBe(touchR);
    expect(Number(roll.data.handOffAt)).toBe(touchR);
    expect([roll.data.handOffMissed, roll.data.handOffLetGo]).toEqual([undefined, undefined]);
    expect(longest).toBeLessThanOrEqual(0.06);
    expect(awayFrom).toBe(letGoR + 1);
    expect(noSteps.size).toBe(0);
    expect([rolls.length, rolls.filter((t) => t.where !== "away").length]).toEqual([1, 0]);
  });

  // 5c, in four: he lets go after the miss (+150) or before the dealer's touch (+10); the dealer begins his fresh
  // "break a roll" 6 ticks after the roll lies, or 300 (a delayed pickup, nothing of it in his queue meanwhile).
  for (const [LETS_GO, DELAY] of [[150, 6], [10, 6], [150, 300], [10, 300]] as const) {
    it(`5c. the same, and the player carries the roll 100 mm away before the dealer's touch, lets go +${LETS_GO}; the dealer's fresh action ${DELAY} ticks after it lies (B8982): no handoff, the stamp is taken off, it stays in his hand until he lets go; the change is held back in the dealer's hand; the roll falls, lies, is stamped anew and does not move until the fresh action's touch, rides that hand and is away after its let go; the change comes with that action, after the roll, and lies in his piles; no lone flight; the counts are the game's`, () => {
      const h = heldBreak();
      const { world, man, roll, heldAt, F } = h;
      takeAway.push(registerHandSteps(DEALER, inTheBreak));
      const since = F + 3;
      const touchR = since + GRAB;
      let notHis = 0;
      let since2 = -1;
      const got = follow(
        h,
        LETS_GO + 120 + DELAY + LEN + 80,
        (stepped) => {
          if (stepped - F < LETS_GO && stepped > F && !(roll.heldBy === "right" && roll.where === "hand" && roll.data.path !== true)) notHis++;
          // He carries it 100 mm across in the ticks +8 to +12, holds it there, and opens his hand on +LETS_GO.
          const u = Math.min(1, Math.max(0, (stepped - F - 7) / 5));
          return { at: [heldAt[0] + 0.1 * u, heldAt[1], heldAt[2]], holds: stepped - F < LETS_GO };
        },
        (stepped) => {
          if (stepped === since) man(ROLL_ACTION, since, since + LEN);
          if (stepped === since + LEN) man("idle", since + LEN, since + LEN + 6000);
          if (since2 < 0 && typeof roll.data.handOffAgain === "number") since2 = Math.max(stepped, since + LEN) + DELAY;
          if (stepped === since2) man(ROLL_ACTION, since2, since2 + LEN);
          if (stepped === since2 + LEN) man("idle", since2 + LEN, since2 + LEN + 6000);
        },
      );
      const R = got.liesAt;
      const touch2 = since2 + GRAB;
      const letGo2 = since2 + SWAP;
      const missAt = Number(roll.data.handOffMissed);
      console.log(`ROLLBREAK 5c (lets go +${LETS_GO}, fresh action ${DELAY} after it lies; first touch +${touchR - F}): miss written +${missAt - F}${typeof roll.data.handOffMissedM === "number" ? `, ${(Number(roll.data.handOffMissedM) * 1000).toFixed(1)} mm from where the dealer's hand comes` : ", his own let go before the touch"}; ticks before his let go it is not in his hand ${notHis}; his let go seen +${Number(roll.data.handOffLetGo) - F}; lies and stamped anew +${R - F}; fresh action since +${since2 - F}, touch +${touch2 - F}, let go +${letGo2 - F}; drawn riding the dealer's hand from +${got.ridesFrom - F}; away from +${got.awayFrom - F}; ticks it moves with no hand at it ${got.lone.length}${got.lone.length ? ` (+${got.lone.slice(0, 6).map((t) => t - F).join(", +")})` : ""}; longest step in the dealer's hand ${(got.longestRide * 1000).toFixed(1)} mm; ticks held again ${got.heldAgain}, offered ${got.offered}; the change held back in the dealer's hand ${got.changeHeldTicks} ticks, first lying +${got.changeOutFirst - F}, in his piles at the end ${inPiles(got.change)} of ${got.change.length}; ticks with the counts off ${got.off}; givers with no steps ${noSteps.size}`);
      expect(got.off).toBe(0);
      expect(notHis).toBe(0);
      expect(missAt).toBe(LETS_GO < touchR - F ? F + LETS_GO + 1 : touchR);
      if (LETS_GO >= touchR - F) expect(Number(roll.data.handOffMissedM)).toBeGreaterThan(0.03);
      expect(roll.data.handOffAt).toBeUndefined();
      expect(Number(roll.data.handOffLetGo) - F).toBe(LETS_GO + 1);
      expect(R).toBeGreaterThan(F + LETS_GO + 1);
      expect(got.lone).toEqual([]);
      expect([got.heldAgain, got.offered, got.stackLost]).toEqual([0, 0, 0]);
      expect(got.changeHeldTicks).toBeGreaterThanOrEqual(R - missAt);
      expect(got.changeOutFirst).toBeGreaterThan(letGo2);
      expect(got.awayFrom).toBe(letGo2 + 1);
      expect(got.ridesFrom).toBeGreaterThanOrEqual(touch2);
      expect(got.ridesFrom).toBeLessThanOrEqual(touch2 + 1);
      expect(roll.data.mvWaitOut).toBeUndefined();
      expect(got.change.map((t) => t.data.mvWaitOut ?? null)).toEqual(got.change.map(() => null));
      expect(inPiles(got.change)).toBe(WORTH);
      expect(noSteps.size).toBe(0);
      expect(rollsLeft(world)).toEqual([1, 0]);
    });
  }

  // 5g. THE DEALER'S HAND IS BUSY WITH ANOTHER ACTION ACROSS THE BREAK'S OLD LIMIT (the lead's B9197, Dec 16, 2026:
  // "other-hand busy must not let the unpaid change depart alone before the fresh grip"; "keep pay order"). MEASURED
  // before by the men's builder on 89dd6b2f01 with his chain (tests/table.awardride EVADE=150 HOLDROLL=1, seed 1987,
  // the break on 6144): he let go +448, the roll was stamped anew on 6600 and taken by a real hand later, but the 5
  // stacks of its change were written ALONE on 6745 (the break + 600) while the dealer was in "take the money" 6548 to
  // 6848. Here, made: he lets go +448; the dealer is in "take the money" from +404 to +704, and then either begins
  // his fresh "break a roll" on +704 or never does. The dealer's actions and their ticks are the test's own (the
  // order of his payments is not the table's to change, and is not changed).
  for (const COMES of [true, false] as const) {
    it(`5g. he lets go +448, the dealer is in another action from +404 to +704 (across the break's 600), ${COMES ? "then begins his fresh action: the change is not written alone, it waits with the roll and comes with that action, after the roll; no lone flight" : "and never begins a fresh one (B9326: 'insist on fresh bounded dealer gesture after a delayed release ... missing action remains RED'): to 1,620 ticks after the let go, past 600 and past 20 s from the new stamp, nothing is written alone; the roll lies where it lay, the change stays in his hand (a missing gesture: a fault, red in the played runs, not a pass; nothing waits for ever"}; the counts are the game's`, () => {
      const h = heldBreak();
      const { world, man, roll, heldAt, F } = h;
      takeAway.push(registerHandSteps(DEALER, inTheBreak));
      const since = F + 3;
      const LETS_GO = 448;
      const BUSY_FROM = F + 404;
      const BUSY_TO = F + 704;
      let inHandPastOld = -1;
      let boundsLeft = -1;
      const got = follow(
        h,
        COMES ? 704 + LEN + 160 : LETS_GO + 120 + MOST + 900,
        (stepped) => {
          const u = Math.min(1, Math.max(0, (stepped - F - 7) / 5));
          return { at: [heldAt[0] + 0.1 * u, heldAt[1], heldAt[2]], holds: stepped - F < LETS_GO };
        },
        (stepped) => {
          if (stepped === since) man(ROLL_ACTION, since, since + LEN);
          if (stepped === since + LEN) man("idle", since + LEN, BUSY_FROM);
          if (stepped === BUSY_FROM) man("take the money", BUSY_FROM, BUSY_TO);
          if (stepped === BUSY_TO) { if (COMES) man(ROLL_ACTION, BUSY_TO, BUSY_TO + LEN); else man("idle", BUSY_TO, BUSY_TO + 60000); }
          if (COMES && stepped === BUSY_TO + LEN) man("idle", BUSY_TO + LEN, BUSY_TO + LEN + 6000);
          // Two ticks past the break's old limit: where the change is, and whether a stack still carries that limit.
          if (stepped === F + MOST + 2) {
            const change = world.things.list.filter((t) => t && t.kind === "stack" && t.data.brokeAt === F);
            inHandPastOld = change.filter((t) => t.where === "man" && t.data.mvWaitOut === undefined && t.data.mvAlone !== true).length;
            boundsLeft = change.filter((t) => t.data.mvBound !== undefined).length;
          }
        },
      );
      const R = got.liesAt;
      const touch2 = BUSY_TO + GRAB;
      const letGo2 = BUSY_TO + SWAP;
      const outs = got.change.map((t) => (t.data.mvWaitOut === undefined ? null : Number(t.data.mvWaitOut) - F));
      const rollOut = roll.data.mvWaitOut === undefined ? null : Number(roll.data.mvWaitOut) - F;
      console.log(`ROLLBREAK 5g (${COMES ? "the fresh action comes +704" : "no fresh action; a missing gesture, NOT a pass"}): miss written +${Number(roll.data.handOffMissed) - F}; his let go seen +${Number(roll.data.handOffLetGo) - F}; lies and stamped anew +${R - F}; the break's old limit +${MOST}: two ticks past it ${inHandPastOld} of ${got.change.length} stacks of the change still in the dealer's hand and not written alone, ${boundsLeft} still carry the break's limit; the change written alone: ${outs.map((x) => (x === null ? "no" : `+${x}`)).join(", ")}; the roll written alone: ${rollOut === null ? "no" : `+${rollOut} (${rollOut - (R - F)} ticks after the new stamp)`}; ${COMES ? `the fresh action's touch +${touch2 - F}, let go +${letGo2 - F}; the roll drawn riding from +${got.ridesFrom - F}, away from +${got.awayFrom - F}; ` : `the roll away from +${got.awayFrom - F}; `}the change first lying +${got.changeOutFirst - F}, in his piles ${inPiles(got.change)} of ${got.change.length}; ticks the roll moves with no hand at it ${got.lone.length}; ticks with the counts off ${got.off}`);
      expect(got.off).toBe(0);
      expect(Number(roll.data.handOffLetGo) - F).toBe(LETS_GO + 1);
      expect(R).toBeGreaterThan(F + LETS_GO + 1);
      expect(R).toBeLessThan(F + MOST);
      // Past the break's old limit the change is still in his hand, not written alone, and carries no limit of the break.
      expect([inHandPastOld, boundsLeft]).toEqual([WORTH, 0]);
      expect([got.heldAgain, got.offered, got.stackLost]).toEqual([0, 0, 0]);
      if (COMES) {
        expect(outs).toEqual(got.change.map(() => null));
        expect(rollOut).toBeNull();
        expect(got.lone).toEqual([]);
        expect(got.ridesFrom).toBeGreaterThanOrEqual(touch2);
        expect(got.ridesFrom).toBeLessThanOrEqual(touch2 + 1);
        expect(got.awayFrom).toBe(letGo2 + 1);
        expect(got.changeOutFirst).toBeGreaterThan(letGo2);
        expect(noSteps.size).toBe(0);
      } else {
        // BEFORE B9326: both written alone 600 ticks from the new stamp (+1066), the roll moving 22 ticks with no hand.
        // NOW neither is written, to the end of the read: past the new stamp's 600 and past its 20 s.
        expect(F + LETS_GO + 120 + MOST + 900).toBeGreaterThan(R + 1200 + 60);
        expect(rollOut).toBeNull();
        expect(outs).toEqual(got.change.map(() => null));
        expect(got.change.map((t) => [t.where, t.data.mvKind, t.data.mvAgain, t.data.mvFirst, t.data.mvAlone, t.data.mvSince])).toEqual(got.change.map(() => ["man", "change_out", true, R, undefined, undefined]));
        expect([roll.where, roll.heldBy, roll.data.mvKind, roll.data.mvAgain, roll.data.brokeAt, roll.data.mvAlone, roll.data.mvSince]).toEqual(["table", null, "roll_in", true, F, undefined, undefined]);
        expect(got.lone).toEqual([]);
        expect(got.awayFrom).toBe(-1);
        expect(got.changeOutFirst).toBe(-1);
      }
      // The night's end reads it (heldChangeOf): the six that wait for his gesture, "again"; none once they have come.
      expect(heldChangeOf(world)).toEqual(COMES ? [] : [{ roll: roll.id, owner: "You", brokeAt: F, state: "again", rollHeldBy: null, stacks: got.change.map((t) => t.id) }]);
      expect(inPiles(got.change)).toBe(COMES ? WORTH : 0);
      expect(worthOf(moneyOf(world.things, "You"))).toBe(got.want.you);
      expect(rollsLeft(world)).toEqual(COMES ? [1, 0] : [1, 1]);
    });
  }

  it("5f. he carries the roll 1300 mm toward himself, past the table's edge, and lets it go there (B8982: 'check reach off-felt'): it comes to lie on the table by the table's own carry and let-go rules (MEASURED here: it does not reach the floor this way; a roll thrown to the floor is NOT shown), and only when it lies is it stamped anew; the fresh action takes it by hand (a made-up giver: the dealer's real arm at that place is not shown); no hand takes it anew; the counts are the game's", () => {
    const h = heldBreak();
    const { world, man, roll, heldAt, F } = h;
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const since = F + 3;
    let since2 = -1;
    let liesAtP: Vec3 = [NaN, NaN, NaN];
    const wheres: string[] = [];
    const got = follow(
      h,
      1500,
      // He carries it 1300 mm toward himself in the ticks +8 to +72 (20 mm a tick), and opens his hand on +90.
      (stepped) => ({ at: [heldAt[0], heldAt[1], heldAt[2] + 1.3 * Math.min(1, Math.max(0, (stepped - F - 7) / 65))], holds: stepped - F < 90 }),
      (stepped) => {
        if (wheres[wheres.length - 1] !== roll.where) wheres.push(roll.where);
        if (typeof roll.data.handOffAgain === "number" && roll.data.handOffAgain === stepped - 1) liesAtP = [roll.p[0], roll.p[1], roll.p[2]];
        if (stepped === since) man(ROLL_ACTION, since, since + LEN);
        if (stepped === since + LEN) man("idle", since + LEN, since + LEN + 6000);
        if (since2 < 0 && typeof roll.data.handOffAgain === "number") since2 = Math.max(stepped, since + LEN) + 6;
        if (stepped === since2) man(ROLL_ACTION, since2, since2 + LEN);
        if (stepped === since2 + LEN) man("idle", since2 + LEN, since2 + LEN + 6000);
      },
    );
    const R = got.liesAt;
    console.log(`ROLLBREAK 5f (let go 1300 mm toward himself, past the edge): miss written +${Number(roll.data.handOffMissed) - F}; where it was, in turn: ${wheres.join(", ")}; lies on the table and stamped anew +${R - F} at (${(liesAtP[0] * 1000).toFixed(0)}, ${(liesAtP[2] * 1000).toFixed(0)}) mm; fresh action since +${since2 - F}; drawn riding the dealer's hand from +${got.ridesFrom - F}; away from +${got.awayFrom - F}; ticks it moves with no hand at it after the stamp ${got.lone.filter((t) => t > R).length}; ticks held again ${got.heldAgain}, offered ${got.offered}; the change in his piles ${inPiles(got.change)} of ${got.change.length}, written alone ${got.change.filter((t) => t.data.mvAlone === true).length}; ticks with the counts off ${got.off}`);
    expect(got.off).toBe(0);
    expect(wheres.slice(0, 3)).toEqual(["hand", "air", "table"]);
    expect(R).toBeGreaterThan(F + 90);
    expect(got.lone.filter((t) => t > R)).toEqual([]);
    expect([got.heldAgain, got.offered]).toEqual([0, 0]);
    expect(got.awayFrom).toBe(since2 + SWAP + 1);
    expect(inPiles(got.change)).toBe(WORTH);
    expect(rollsLeft(world)).toEqual([1, 0]);
  });

  // 5d BEFORE B9302 (as written for B8982, on 91ff35b4f9): held 700 ticks, the change written alone on +600, in his
  // piles at +700 with the roll still in his hand. The lead's B9302 (Dec 16, 2026: "Take B ... No change should
  // travel on its own, nor does a holder get to spend both"): that is the fault. The same hold now asks the rule.
  it("5d. the roll still in his hand past the wait's limit and past the stamp's 20 s (B9302: 'No change should travel on its own'): he holds it 1,300 ticks after the miss; on every tick all five of the change are held back in the dealer's hand, none written, none out, none in his piles; he still holds the roll, no money and no count's; the counts are the game's (STILL OPEN, not a pass: a holder who never lets go)", () => {
    const h = heldBreak();
    const { world, man, roll, heldAt, F } = h;
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const since = F + 3;
    const TICKS = 1300;
    const got = follow(
      h,
      TICKS,
      (stepped) => ({ at: [heldAt[0] + 0.1 * Math.min(1, Math.max(0, (stepped - F - 7) / 5)), heldAt[1], heldAt[2]], holds: true }),
      (stepped) => {
        if (stepped === since) man(ROLL_ACTION, since, since + LEN);
        if (stepped === since + LEN) man("idle", since + LEN, since + LEN + 6000);
      },
    );
    const missed = Number(roll.data.handOffMissed);
    console.log(`ROLLBREAK 5d (he never lets go; OPEN, not a pass): miss written +${missed - F}; of the ${TICKS} ticks, all of the change held back in the dealer's hand on ${got.changeHeldTicks}; written out +${got.change.map((t) => Number(t.data.mvWaitOut) - F).join(", +")}; stamped still ${got.change.filter((t) => t.data.mvKind === "change_out" && t.data.mvHold === F).length} of ${got.change.length}; first on the table +${got.changeOutFirst < 0 ? "never" : got.changeOutFirst - F}; in his piles at the end ${inPiles(got.change)}; WHAT THE HOLDER SEES: the roll in his hand (held by ${String(roll.heldBy)}, spot ${moneySpotOf(roll)}, stamp ${String(roll.data.mvKind)}) and no change; ticks the counts were not the game's ${got.off}`);
    expect(got.off).toBe(0);
    expect(TICKS).toBeGreaterThan(MOST + 600);
    // Held on every tick from the one after the miss to the end, past +600 and past +1200.
    expect(got.changeHeldTicks).toBe(F + TICKS - missed);
    expect(got.change.map((t) => [t.data.mvWaitOut, t.data.mvAlone, t.data.mvSince, t.where, t.data.mvKind, t.data.mvHold])).toEqual(got.change.map(() => [undefined, undefined, undefined, "man", "change_out", F]));
    expect(got.changeOutFirst).toBe(-1);
    expect(inPiles(got.change)).toBe(0);
    expect([roll.heldBy, roll.where, moneySpotOf(roll), roll.data.mvKind]).toEqual(["right", "hand", "gone", undefined]);
    expect(worthOf(moneyOf(world.things, "You"))).toBe(got.want.you);
    expect(rollsLeft(world)).toEqual([1, 1]);
    // The night's end reads it (heldChangeOf, read only): one break, held, the roll in his right hand, its five.
    const read = heldChangeOf(world);
    expect(read).toEqual([{ roll: roll.id, owner: "You", brokeAt: F, state: "held", rollHeldBy: "right", stacks: got.change.map((t) => t.id) }]);
    expect(heldChangeOf(world)).toEqual(read);
  });

  it("5d2. he lets the roll go only 1,250 ticks after the break (B9302: 'Test +599/600/601 and long hold'): the change is held back until the roll lies; the roll and all five are stamped anew on one tick, with the new stamp's limit, none written alone; no hand takes the roll again", () => {
    const h = heldBreak();
    const { man, roll, heldAt, F } = h;
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const since = F + 3;
    const UP = F + 1250;
    const got = follow(
      h,
      1400,
      (stepped) => ({ at: [heldAt[0] + 0.1 * Math.min(1, Math.max(0, (stepped - F - 7) / 5)), heldAt[1], heldAt[2]], holds: stepped < UP }),
      (stepped) => {
        if (stepped === since) man(ROLL_ACTION, since, since + LEN);
        if (stepped === since + LEN) man("idle", since + LEN, since + LEN + 6000);
      },
    );
    console.log(`ROLLBREAK 5d2 (let go +1250): the roll lies and is stamped anew +${got.liesAt - F}; the change held back ${got.changeHeldTicks} ticks; stamped anew ${got.change.map((t) => `+${Number(t.data.mvFirst) - F}`).join(", ")}; written out ${got.change.map((t) => String(t.data.mvWaitOut)).join(", ")}; first on the table +${got.changeOutFirst < 0 ? "never" : got.changeOutFirst - F}; ticks a hand held the roll again ${got.heldAgain}; counts off ${got.off}`);
    expect(got.off).toBe(0);
    expect(got.liesAt).toBeGreaterThan(UP);
    expect(got.liesAt).toBeLessThan(UP + 120);
    expect(got.change.map((t) => [t.data.mvFirst, t.data.mvAgain, t.data.mvHold, t.data.mvBound, t.data.mvAlone, t.data.mvWaitOut])).toEqual(got.change.map(() => [got.liesAt, true, undefined, undefined, undefined, undefined]));
    expect([roll.data.mvKind, roll.data.mvAgain, roll.data.brokeAt, roll.data.mvAlone]).toEqual(["roll_in", true, F, undefined]);
    expect(got.changeOutFirst).toBe(-1);
    expect(got.heldAgain).toBe(0);
  });

  it("5d4. PENDING (the wrist guide's builder's run, Dec 16, 2026: a leave with the spent roll gripped before any touch of the dealer's): MADE, the roll in his hand on the ticks after the break, no action of the dealer's begun; the night's end reads it as pending with its five in his hand; closeHeldChange closes it once", () => {
    const h = heldBreak();
    const { world, roll, heldAt, F, counts } = h;
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    // One tick: in this made world no action of the dealer's is to come, and the change's own ways begin 4 ticks after the break (case 5).
    const got = follow(h, 1, () => ({ at: heldAt, holds: true }), () => {});
    const six = [roll, ...got.change];
    const want = counts();
    // No miss is written: the dealer's hand has not been at it.
    expect([roll.heldBy, roll.where, moneySpotOf(roll), roll.data.handOff, roll.data.handOffMissed]).toEqual(["right", "hand", "gone", F, undefined]);
    expect(got.change.map((t) => [t.where, t.data.mvKind, t.data.mvHold])).toEqual(got.change.map(() => ["man", "change_out", undefined]));
    expect(heldChangeOf(world)).toEqual([{ roll: roll.id, owner: "You", brokeAt: F, state: "pending", rollHeldBy: "right", stacks: got.change.map((t) => t.id) }]);
    const seen = () => six.map((t) => [t.id, t.owner, t.where, t.heldBy, moneySpotOf(t), t.data.count, t.p[0], t.p[1], t.p[2]]);
    const before = seen();
    expect(closeHeldChange(world, F)).toEqual(six.map((t) => t.id));
    expect(seen()).toEqual(before);
    expect(counts()).toEqual(want);
    expect(heldChangeOf(world)).toEqual([]);
    expect(closeHeldChange(world, F)).toEqual([]);
    const marks = (t: Thing) => Object.keys(t.data).filter((key) => key.startsWith("mv") || key.startsWith("handOff") || key === "brokeAt");
    expect(six.map(marks)).toEqual(six.map(() => []));
  });

  // THE LEAD'S B9401 (5:17 PM MT Dec 16, 2026: "close at FIRST dark regardless. The page stops immediately. Implement
  // the read-only explicit written option and closeHeldChange in rollways.ts without changing the normal reading").
  // MEASURED before, seed 1987, a real leave with the spent roll gripped (awardride HOLD_LEAVE=0): the grip is opened
  // the tick after the night's end, the roll lies and is stamped anew 8 ticks after it, the dealer's action is
  // written 3 ticks later, the lamp is at 0 after 35: the normal reading lists nothing there (his hand's move), and
  // the five stacks were in his hand until his hand had brought them, 520 ticks into the dark.
  for (const AWAY of [false, true] as const) {
    it(`5d5. WRITTEN, asked for only (B9401): MADE as 5g, he lets go +448 and the dealer begins his fresh action +704; ${AWAY ? "read the tick the roll is away with its five stacks still in his hand" : "read 5 ticks into that action, the roll lying on his way, his hand not at it yet"}: the normal reading lists NOTHING; with { written: true } the one break, "written", its five; the normal close closes nothing; the asked close returns the six, moves nothing, changes no count; 900 ticks on with the dealer's action left as it was nothing of the six moves, none comes out, none is listed or closed again`, () => {
      const h = heldBreak();
      const { world, man, roll, heldAt, F, step, counts, now, stack, up, s0 } = h;
      takeAway.push(registerHandSteps(DEALER, inTheBreak));
      const since = F + 3;
      const LETS_GO = 448;
      const BUSY_FROM = F + 404;
      const BUSY_TO = F + 704;
      const got = follow(
        h,
        AWAY ? 704 + SWAP + 1 : 704 + 5,
        (stepped) => {
          const u = Math.min(1, Math.max(0, (stepped - F - 7) / 5));
          return { at: [heldAt[0] + 0.1 * u, heldAt[1], heldAt[2]], holds: stepped - F < LETS_GO };
        },
        (stepped) => {
          if (stepped === since) man(ROLL_ACTION, since, since + LEN);
          if (stepped === since + LEN) man("idle", since + LEN, BUSY_FROM);
          if (stepped === BUSY_FROM) man("take the money", BUSY_FROM, BUSY_TO);
          if (stepped === BUSY_TO) man(ROLL_ACTION, BUSY_TO, BUSY_TO + LEN);
        },
      );
      const six = [roll, ...got.change];
      const want = counts();
      expect(got.change.length).toBe(WORTH);
      // Where they are on that tick: his action written on all six; the stacks all still in his hand.
      expect(six.map((t) => [typeof t.data.mvSince, t.data.mvAgain])).toEqual(six.map(() => ["number", true]));
      expect(got.change.map((t) => t.where)).toEqual(got.change.map(() => "man"));
      expect([roll.where === "away", roll.heldBy, got.awayFrom >= 0, got.changeOutFirst]).toEqual([AWAY, null, AWAY, -1]);
      console.log(`ROLLBREAK 5d5 (${AWAY ? "the roll away" : "the roll on his way"}): read on +${now() - F}; lies and stamped anew +${got.liesAt - F}; his action since +${Number(roll.data.mvSince) - F}; the roll ${roll.where}, away from ${got.awayFrom < 0 ? "never" : `+${got.awayFrom - F}`}; stacks in his hand ${got.change.filter((t) => t.where === "man").length}; the normal reading lists ${heldChangeOf(world).length}, asked ${heldChangeOf(world, { written: true }).map((e) => `${e.state} ${e.stacks.length}`).join(", ")}`);
      // THE NORMAL READING AND THE NORMAL CLOSE ARE AS BEFORE: nothing.
      expect(heldChangeOf(world)).toEqual([]);
      expect(heldChangeOf(world, {})).toEqual([]);
      expect(closeHeldChange(world, F)).toEqual([]);
      expect(six.map((t) => typeof t.data.mvSince)).toEqual(six.map(() => "number"));
      // ASKED: the one break, read only.
      const read = heldChangeOf(world, { written: true });
      expect(read).toEqual([{ roll: roll.id, owner: "You", brokeAt: F, state: "written", rollHeldBy: null, stacks: got.change.map((t) => t.id) }]);
      expect(heldChangeOf(world, { written: true })).toEqual(read);
      const seen = () => six.map((t) => [t.id, t.owner, t.where, t.heldBy, moneySpotOf(t), t.data.count, t.p[0], t.p[1], t.p[2]]);
      const before = seen();
      expect(closeHeldChange(world, F + 1, { written: true })).toEqual([]);
      expect(closeHeldChange(world, F, { written: true })).toEqual(six.map((t) => t.id));
      expect(seen()).toEqual(before);
      expect(counts()).toEqual(want);
      expect(heldChangeOf(world, { written: true })).toEqual([]);
      expect(closeHeldChange(world, F, { written: true })).toEqual([]);
      const marks = (t: Thing) => Object.keys(t.data).filter((key) => key.startsWith("mv") || key.startsWith("handOff") || key === "brokeAt");
      expect(six.map(marks)).toEqual(six.map(() => []));
      expect(six.map((t) => t.data.path === true)).toEqual(six.map(() => false));
      // NOTHING COMES BACK: 900 ticks on, the dealer's action left running as it was written and never ended by the
      // test, no hand of the player's near. Not a piece moves, is stamped, is on a way, is listed or is closed again.
      // THE ROLL ONLY, where the close found it on its way in the air (the made world's way had begun; in the played
      // run it lay): it is a thing on no way from then and comes down to lie by the world's own fall. It is spent, no
      // hand's to take, and stays in the game until the night's end's owner puts it away (terminal.ts, his).
      const rollWasUp = roll.where === "air";
      const stacksSeen = () => JSON.stringify(seen().slice(1));
      const stacksBefore = stacksSeen();
      let moved = 0;
      let rollMoved = 0;
      let stamped = 0;
      let listed = 0;
      let offered = 0;
      let wasAt: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
      for (let k = 0; k < 900; k++) {
        setHand(world, "right", [heldAt[0] + 0.1, heldAt[1], heldAt[2]], null);
        setHand(world, "left", up(s0, 25), stack.id);
        step();
        if (stacksSeen() !== stacksBefore) moved++;
        if (far(roll.p, wasAt) > 1e-6) rollMoved++;
        wasAt = [roll.p[0], roll.p[1], roll.p[2]];
        if (six.some((t) => marks(t).length > 0 || t.data.path === true)) stamped++;
        if (heldChangeOf(world, { written: true }).length > 0 || heldChangeOf(world).length > 0) listed++;
        if (roll.where !== "away" && grabbable(world.things, roll.p, 0.2).some((g) => g.id === roll.id)) offered++;
      }
      console.log(`ROLLBREAK 5d5 (${AWAY ? "the roll away" : "the roll on his way"}), 900 ticks after the close: ticks a stack moved or left his hand ${moved}; ticks with a stamp or a way on any of the six ${stamped}; ticks listed again ${listed}; ticks the roll was offered to a hand ${offered}; the roll was ${rollWasUp ? "in the air" : roll.where === "away" ? "away" : "lying"} at the close, moved on ${rollMoved} ticks, is now ${roll.where}, held by ${String(roll.heldBy)}, spot ${moneySpotOf(roll)}`);
      expect([moved, stamped, listed, offered]).toEqual([0, 0, 0, 0]);
      // The roll: it does not move where it was away or lay; from the air it falls and lies within 60 ticks, once.
      if (!rollWasUp) expect(rollMoved).toBe(0);
      else expect(rollMoved).toBeLessThanOrEqual(60);
      expect([roll.heldBy, moneySpotOf(roll), roll.where]).toEqual([null, "gone", AWAY ? "away" : "table"]);
      expect(closeHeldChange(world, F, { written: true })).toEqual([]);
      expect(counts()).toEqual(want);
      expect([stack.heldBy, stack.where]).toEqual(["left", "hand"]);
      expect(rollsLeft(world)[0]).toBe(1);
    });
  }

  it("5d3. the night's end closes a settled break (closeHeldChange; the joiner's call, B9326: the terminal is his): MADE, held and waiting anew; it returns the roll and the five, moves nothing, changes no owner, count, spot or place; a second call does nothing; in 700 ticks after it no rule of the table stamps, holds or moves any of the six, and the spent roll is no hand's to take", () => {
    for (const AGAIN of [false, true]) {
      const h = heldBreak();
      const { world, man, roll, heldAt, F, counts } = h;
      takeAway.push(registerHandSteps(DEALER, inTheBreak));
      const since = F + 3;
      const UP = F + 60;
      const each = (stepped: number) => {
        if (stepped === since) man(ROLL_ACTION, since, since + LEN);
        if (stepped === since + LEN) man("idle", since + LEN, since + LEN + 6000);
      };
      const hand = (stepped: number) => ({ at: [heldAt[0] + 0.1 * Math.min(1, Math.max(0, (stepped - F - 7) / 5)), heldAt[1], heldAt[2]], holds: AGAIN ? stepped < UP : true });
      const got = follow(h, 200, hand, each);
      const six = [roll, ...got.change];
      const want = counts();
      expect(heldChangeOf(world).map((e) => [e.brokeAt, e.state, e.stacks.length])).toEqual([[F, AGAIN ? "again" : "held", WORTH]]);
      const seen = () => six.map((t) => [t.id, t.owner, t.where, t.heldBy, moneySpotOf(t), t.data.count, t.p[0], t.p[1], t.p[2]]);
      const before = seen();
      // A break of another tick: nothing.
      expect(closeHeldChange(world, F + 1)).toEqual([]);
      expect(seen()).toEqual(before);
      expect(closeHeldChange(world, F)).toEqual(six.map((t) => t.id));
      expect(seen()).toEqual(before);
      expect(counts()).toEqual(want);
      expect(heldChangeOf(world)).toEqual([]);
      expect(closeHeldChange(world, F)).toEqual([]);
      const marks = (t: Thing) => Object.keys(t.data).filter((key) => key.startsWith("mv") || key.startsWith("handOff") || key === "brokeAt");
      expect(six.map(marks)).toEqual(six.map(() => []));
      expect(six.map((t) => t.data.path === true)).toEqual(six.map(() => false));
      // 700 ticks on: the player lets the roll go 100 ticks in (where he still held it); the dealer is in a "break a roll" again.
      const T0 = F + 200;
      let stamped = 0;
      let moved = 0;
      let offered = 0;
      const lay = got.change.map((t) => [t.p[0], t.p[1], t.p[2]]);
      for (let k = 0; k < 700; k++) {
        const stepped = T0 + k;
        if (k === 150) man(ROLL_ACTION, stepped, stepped + LEN);
        if (k === 150 + LEN) man("idle", stepped, stepped + 6000);
        setHand(world, "right", [heldAt[0] + 0.1, heldAt[1], heldAt[2]], !AGAIN && k < 100 && roll.heldBy !== null ? roll.id : null);
        h.step();
        if (six.some((t) => marks(t).length > 0 || t.data.path === true)) stamped++;
        if (got.change.some((t, i) => far([t.p[0], t.p[1], t.p[2]], lay[i] as Vec3) > 1e-6 || t.where !== "man")) moved++;
        if (roll.heldBy === null && grabbable(world.things, roll.p, 0.2).some((g) => g.id === roll.id)) offered++;
      }
      console.log(`ROLLBREAK 5d3 (MADE; ${AGAIN ? "waiting anew" : "held"}): closed ${six.length}; in 700 ticks after: ticks with a stamp or a way on any of the six ${stamped}, ticks a stack moved or left the dealer's hand ${moved}, ticks the roll was offered to a hand ${offered}; the roll where ${roll.where}, held by ${roll.heldBy}, spot ${moneySpotOf(roll)}; counts you ${counts().you} pot ${counts().pot} (before ${want.you}, ${want.pot})`);
      expect([stamped, moved, offered]).toEqual([0, 0, 0]);
      expect(counts()).toEqual(want);
      expect([roll.where === "away", moneySpotOf(roll), roll.heldBy]).toEqual([false, "gone", null]);
      expect(got.change.map((t) => [t.owner, moneySpotOf(t)])).toEqual(got.change.map(() => ["You", "pile"]));
      for (const off of takeAway.splice(0)) off();
    }
  });

  it("5e. a bet of the player's while the change is held back (B8982: 'never delay the game itself, debit twice'): the bet's stacks are the pot's on the bet's tick, counted once, and stay held back with the others; they come with the fresh action, to the pot and to his piles", () => {
    const h = heldBreak();
    const { world, man, roll, heldAt, F, counts } = h;
    takeAway.push(registerHandSteps(DEALER, inTheBreak));
    const since = F + 3;
    const BET_AT = F + 60;
    const BET = 2;
    let since2 = -1;
    const before = counts();
    let after = before;
    let off = 0;
    let heldAfterBet = -1;
    const change = world.things.list.filter((t) => t && t.kind === "stack" && t.data.brokeAt === F);
    follow(
      h,
      400,
      (stepped) => ({ at: [heldAt[0] + 0.1 * Math.min(1, Math.max(0, (stepped - F - 7) / 5)), heldAt[1], heldAt[2]], holds: stepped - F < 150 }),
      (stepped) => {
        if (stepped === since) man(ROLL_ACTION, since, since + LEN);
        if (stepped === since + LEN) man("idle", since + LEN, since + LEN + 6000);
        if (stepped === BET_AT) {
          pushToPot(world.things, "You", BET, stepped, clock);
          after = counts();
        }
        if (stepped === BET_AT + 20) heldAfterBet = change.filter((t) => t.where === "man" && t.data.mvHold === F).length;
        if (stepped > BET_AT) { const c = counts(); if (c.you !== after.you || c.pot !== after.pot) off++; }
        if (since2 < 0 && typeof roll.data.handOffAgain === "number") since2 = stepped + 6;
        if (stepped === since2) man(ROLL_ACTION, since2, since2 + LEN);
        if (stepped === since2 + LEN) man("idle", since2 + LEN, since2 + LEN + 6000);
      },
    );
    const inPot = change.filter((t) => moneySpotOf(t) === "pot");
    console.log(`ROLLBREAK 5e (a bet of ${BET} on +${BET_AT - F}, the change held back): counts you ${before.you} to ${after.you}, pot ${before.pot} to ${after.pot} on the bet's tick; ticks after it with the counts off ${off}; of the change the pot's ${inPot.length}; still held back 20 ticks after the bet ${heldAfterBet} of ${change.length}; at the end out of the dealer's hand ${change.filter((t) => t.where === "table" && t.data.path !== true).length} of ${change.length}, in his piles ${inPiles(change)}, written alone ${change.filter((t) => t.data.mvAlone === true).length}; the roll away ${roll.where === "away"}`);
    expect([after.you, after.pot]).toEqual([before.you - BET, before.pot + BET]);
    expect(off).toBe(0);
    expect(heldAfterBet).toBe(change.length);
    expect(change.filter((t) => t.where === "table" && t.data.path !== true).length).toBe(change.length);
    expect(change.filter((t) => t.data.mvAlone === true).length).toBe(0);
    expect(roll.where).toBe("away");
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
