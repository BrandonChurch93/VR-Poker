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
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { breakRoll, moneyOf, moneySpotOf, potOf, pushToPot, rollInWaitTicks, worthOf } from "../src/scenes/table/money";
import { ROLL_ACTION, forgetNoSteps, noSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { pathEnd } from "../src/scenes/table/cards";

const clock = clockNumbers();
const DEALER = config.game.dealer as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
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
    for (let k = 0; k < 220; k++) {
      const tick = now();
      if (tick === since) man(ROLL_ACTION, since, since + LEN);
      if (tick === since + LEN) man("idle", since + LEN, since + LEN + 600);
      step();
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
      for (const t of made) {
        const d = drawnOf(world, t, tick);
        if (tick < touchS && !d.hidden) stackBad.push(`${t.id} +${tick - F} drawn before its touch +${touchS - F}`);
        if (tick >= touchS && tick <= letGoS && (d.part !== "rides" || d.hidden)) stackBad.push(`${t.id} +${tick - F} part ${d.part}${d.hidden ? " hidden" : ""} in the grip`);
        if (!d.hidden) {
          const was = last.get(t.id);
          if (was) longest = Math.max(longest, far(d.p, was));
          last.set(t.id, d.p);
        }
      }
    }
    console.log(`ROLLBREAK 2: the roll's touch +${touchR - F}, let go +${letGoR - F}, away from +${awayFrom - F}; the stacks' touch +${touchS - F}, let go +${letGoS - F}; longest step drawn ${(longest * 1000).toFixed(1)} mm; ticks with counts off ${off}; no steps ${JSON.stringify([...noSteps])}`);
    expect(rollBad).toEqual([]);
    expect(awayFrom).toBe(letGoR + 1);
    expect(stackBad).toEqual([]);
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
});
