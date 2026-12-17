// ONE LANDING FOR A POT'S STACK OF A ROLL'S CHANGE THAT THE PILLAR IN HIS HAND IS STILL OVER (the lead's B9053 and
// B9076, Dec 16, 2026: "go directly after the first real 52 collision on 1987 tick 27090"; "own the actual
// one-landing fix for 27090, preserving release and stack continuity ... include a focused test for the first
// passing case").
// MEASURED before, on the 52-tick trial 4095d25fe573 (tests/table.awardride, SEED=1987 MOST_TICKS=27400, the roll
// broken on 27089): stack.You.19, the pot's, let go from the top of the pillar, was drawn lying 3 ticks later,
// 43.3 mm down in one tick, past the four stacks still riding in his hand over where it lands.
// THE SAME CASE, CONSTRUCTED as tests/table.rollsplit.test.ts constructs it (that file is not changed): the table's
// own system on an empty night, the roll past the player's line, broken, a bet of `pot` stacks pushed on the same
// tick, the dealer in "break a roll" for 52 ticks, HIS OWN HAND as the men's builder built it (read only).
// Read on every tick, by ticks alone:
//   1. the tick kept on a stack (`mvLandsAt`) is written once and never changes while the stack has it;
//   2. the world lays the stack on that tick and the drawing has it lying from that tick, not sooner;
//   3. no stack of the change that has left his hand is drawn lower than the top of a stack still riding in his
//      hand whose outline it is over (3 mm let, the bar of `inAnother` in tests/table.rollsplit.test.ts);
//   4. only the pot's stacks have a kept tick, the counts stay, and all five lie.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { breakRoll, moneyOf, moneySpotOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { ROLL_ACTION, forgetNoSteps } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { kindOf } from "../src/scenes/table/kinds";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

const clock = clockNumbers();
const DEALER = config.game.dealer as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const STACK = kindOf("stack").size;
const LEN = 52;
const LET_M = 0.003;
const yawOf = (q: readonly number[]): number => Math.atan2(-2 * (q[0]! * q[2]! - q[1]! * q[3]!), 1 - 2 * (q[1]! * q[1]! + q[2]! * q[2]!));
/** Whether the outlines of two stacks on the felt overlap by more than `byM` (as tests/table.rollsplit.test.ts reads it). */
const outlinesOverlap = (ax: number, az: number, ayaw: number, bx: number, bz: number, byaw: number, byM: number): boolean => {
  const half = [STACK[0] / 2, STACK[2] / 2];
  const axes = [ayaw, ayaw + Math.PI / 2, byaw, byaw + Math.PI / 2].map((y) => [Math.cos(y), -Math.sin(y)]);
  const reach = (yaw: number, n: readonly number[]) => half[0]! * Math.abs(Math.cos(yaw) * n[0]! - Math.sin(yaw) * n[1]!) + half[1]! * Math.abs(Math.sin(yaw) * n[0]! + Math.cos(yaw) * n[1]!);
  return axes.every((n) => Math.abs((bx - ax) * n[0]! + (bz - az) * n[1]!) < reach(ayaw, n) + reach(byaw, n) - byM);
};
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

interface Seen { id: string; pot: boolean; kept: number[]; keptSince: number; lies: number; drawnLies: number; lastRide: number }
const run = (sal: BuiltSal, pot: number) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = () => {
    world.tick = tick;
    system.step(world, stillInputs(tick, config), tick, ctx);
    tick++;
  };
  for (let i = 0; i < 30; i++) step();
  const man = (action: string, since: number, until: number) => {
    (world.men as Record<string, unknown>)[DEALER] = { action, variant: 0, actionSince: since, actionUntil: until, args: [], queue: [] };
  };
  for (const t of moneyOf(world.things, "You")) if (t.kind === "stack") { t.owner = null; t.data.spot = "gone"; t.where = "away"; }
  const roll = moneyOf(world.things, "You").find((t) => t.kind === "roll")!;
  roll.p = [-0.115, roll.p[1], 0.04];
  const counts = () => ({ you: worthOf(moneyOf(world.things, "You")), pot: worthOf(potOf(world.things)) });
  takeAway.push(registerSalHandSteps(sal, config));
  const F = tick;
  const since = F + 3;
  const made: Thing[] = breakRoll(world.things, "You", F, clock);
  if (pot > 0) pushToPot(world.things, "You", pot, F, clock);
  const after = counts();
  let off = 0;
  const seen = new Map<string, Seen>(made.map((t) => [t.id, { id: t.id, pot: false, kept: [], keptSince: -1, lies: -1, drawnLies: -1, lastRide: -1 }]));
  const under: string[] = [];
  const soon: string[] = [];
  for (let k = 0; k < 260; k++) {
    const stepped = tick;
    if (stepped === since) man(ROLL_ACTION, since, since + LEN);
    if (stepped === since + LEN) man("idle", since + LEN, since + LEN + 600);
    step();
    // `at` is the tick the system has just stepped: what the world holds now is its state on `at`.
    const at = stepped;
    const c = counts();
    if (c.you !== after.you || c.pot !== after.pot) off++;
    const shown = made.map((t) => {
      const d = drawnOnMove(world, t, at);
      return { t, part: d ? String(d.part) : "world", p: d ? d.p : t.p, yaw: yawOf(d ? d.q : t.q), hidden: d ? d.hidden === true : t.where === "man" || t.where === "away" };
    });
    for (const s of shown) {
      const r = seen.get(s.t.id)!;
      const lying = s.t.where === "table" && s.t.data.path !== true;
      if (r.lies < 0 && lying) r.lies = at;
      if (s.part === "rides") r.lastRide = at;
      const keptNow = s.t.data.mvLandsAt;
      if (typeof keptNow === "number") {
        if (r.kept.length === 0) r.keptSince = at;
        if (r.kept[r.kept.length - 1] !== keptNow) r.kept.push(keptNow);
        // 2. Not lying sooner, in the world or in the drawing.
        if (at < keptNow && lying) soon.push(`${s.t.id}: the world has it lying on +${at - F}, kept +${keptNow - F}`);
        if (at < keptNow && !s.hidden && s.part !== "rides" && s.part !== "goes") soon.push(`${s.t.id}: drawn "${s.part}" on +${at - F}, kept +${keptNow - F}`);
        if (r.drawnLies < 0 && at >= keptNow && s.part !== "rides" && s.part !== "goes") r.drawnLies = at;
      }
      // 3. Over what still rides in his hand: every stack of the change, with a kept tick and without.
      if (!s.hidden && s.part !== "rides" && r.lastRide >= 0)
        for (const m of shown) {
          if (m.t === s.t || m.hidden || m.part !== "rides") continue;
          if (!outlinesOverlap(s.p[0], s.p[2], s.yaw, m.p[0], m.p[2], m.yaw, LET_M)) continue;
          const over = s.p[1] - m.p[1];
          if (over < STACK[1] - LET_M) under.push(`${s.t.id} over ${m.t.id} on +${at - F}: ${(over * 1000).toFixed(1)} mm above it (a stack is ${(STACK[1] * 1000).toFixed(1)} mm high)`);
        }
    }
  }
  for (const t of made) seen.get(t.id)!.pot = moneySpotOf(t) === "pot";
  return { seen: [...seen.values()], under, soon, off, F, made, counts: counts(), after };
};

describe.skipIf(!builtOnDisk("rough"))("a pot's stack of a roll's change the pillar in his hand is still over: one kept landing tick for the world and the drawing (B9076)", () => {
  let sal: BuiltSal;
  beforeAll(async () => {
    sal = await joinFromDisk("rough");
    seatSal(sal, config);
  }, 120000);
  for (const pot of [0, 1, 4]) {
    it(`${pot} pot / ${WORTH - pot} player, his own hand, 52 ticks`, () => {
      const r = run(sal, pot);
      for (const x of r.seen) console.log(`CHANGELANDS ${pot} pot, ${x.id} ${x.pot ? "pot" : "pile"}: last ride +${x.lastRide - r.F}; kept ${x.kept.length ? x.kept.map((k) => `+${k - r.F}`).join(", ") + ` (written +${x.keptSince - r.F})` : "none"}; the world lays it +${x.lies - r.F}; drawn lying +${x.drawnLies < 0 ? "-" : x.drawnLies - r.F}`);
      console.log(`CHANGELANDS ${pot} pot: under a riding stack ${r.under.length}${r.under.length ? ` (${r.under.slice(0, 3).join("; ")})` : ""}; lying sooner than kept ${r.soon.length}${r.soon.length ? ` (${r.soon.slice(0, 3).join("; ")})` : ""}; ticks the counts were off ${r.off}`);
      const kept = r.seen.filter((x) => x.kept.length > 0);
      // 1. Written once, never changed.
      expect(kept.filter((x) => x.kept.length !== 1).map((x) => `${x.id}: ${x.kept.join(", ")}`)).toEqual([]);
      // 2. The world lays it on the kept tick; the drawing has it lying from that tick, not sooner.
      expect(kept.filter((x) => x.lies !== x.kept[0]).map((x) => `${x.id}: the world lays it +${x.lies - r.F}, kept +${x.kept[0]! - r.F}`)).toEqual([]);
      expect(kept.filter((x) => x.drawnLies !== x.kept[0]).map((x) => `${x.id}: drawn lying +${x.drawnLies - r.F}, kept +${x.kept[0]! - r.F}`)).toEqual([]);
      expect(r.soon).toEqual([]);
      // 3. Never under the top of what still rides in his hand.
      expect(r.under).toEqual([]);
      // 4. Only the pot's; a real case where there is a pot stack over the pillar; the counts and the landings stay.
      expect(kept.filter((x) => !x.pot).map((x) => x.id)).toEqual([]);
      if (pot === 0) expect(kept.length).toBe(0);
      else expect(kept.length).toBeGreaterThan(0);
      expect(r.off).toBe(0);
      expect(r.counts).toEqual(r.after);
      expect(r.made.filter((t) => t.where === "table" && t.data.path !== true).length).toBe(WORTH);
      expect(r.made.filter((t) => moneySpotOf(t) === "pot" && t.owner === null).length).toBe(pot);
    });
  }
});
