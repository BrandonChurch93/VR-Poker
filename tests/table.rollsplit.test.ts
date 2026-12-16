// THE CHANGE OF A PUSHED ROLL THAT IS PARTLY THE POT'S: EACH PIECE LEAVES THE DEALER'S HAND TOWARD ITS OWN LANDING
// (the lead's B8845, 10:04 AM MT Dec 16, 2026: "take the table side of split release aiming in a SEPARATE clean
// branch ... fix and test without changing the tick count or distance limits. 19 bad ticks 3/5, 32 on 5/5").
// wrist_guide_builder, MEASURED by him on 1a6ed23a4 (tests/scene.sal.b720-hand-rule): all five stacks of the change
// let go on ONE tick while the hold moves toward the player ((-115,-1) to (-122,11) mm), so the pot's stacks (the
// top ones) move AWAY from their landings on the last held step: "wrong release direction", 3 pot / 2 player 19 bad
// ticks, 5 pot 32; 0 pot green.
//
// THE TABLE'S PART ONLY, CONSTRUCTED: the table's own system on an empty night, the roll past the player's line, the
// roll broken and a bet of `pot` stacks pushed on one tick (as index.ts shows the game's two happenings), the dealer
// in "break a roll" for the same 52 ticks, and TWO MADE-UP hands whose hold goes the same way, from his hold toward
// the player's place:
//   ONE   every stack let go on one tick, at the end (as his hand answers today);
//   SPLIT a stack of the pot's let go on the last tick the hold is still closing on that stack's own landing, the top
//         first; the player's at the end as before.
// MEASURED BEFORE the table's change (ac7793b509, the test alone on 1a6ed23a4): with the SPLIT hand the top stack of
// the pot's, let go right over the pillar still in the hand, was drawn kept over that pillar for its 4 ticks
// across and then dropped to where it lies in ONE tick: longest drawn step 93.9 mm (bar 60), at 3 pot and at 5 pot.
// Read on every drawn tick: the last held step of each stack closes on where it comes to lie (wrist's reading), no
// drawn step over 60 mm, no two of the change one in another, the counts, and the landings.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { ManName } from "../src/game/events";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { system } from "../src/scenes/table";
import { breakRoll, moneyOf, moneySpotOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { ROLL_ACTION, forgetNoSteps, registerHandSteps, type HandMove, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { kindOf } from "../src/scenes/table/kinds";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import * as hisBreak from "../src/scenes/sal/built/rollbreak";

const clock = clockNumbers();
const DEALER = config.game.dealer as ManName;
const WORTH = Math.round(config.game.rollValue / config.game.stackValue);
const STACK_HIGH = kindOf("stack").size[1];
const STACK_SHORT = Math.min(kindOf("stack").size[0], kindOf("stack").size[2]);
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const flat = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
/** How a lying thing is turned on the felt, from its quaternion (as onmove.ts reads a card's). */
const yawOf = (q: readonly number[]): number => Math.atan2(-2 * (q[0]! * q[2]! - q[1]! * q[3]!), 1 - 2 * (q[1]! * q[1]! + q[2]! * q[2]!));
/** Whether the outlines of two stacks on the felt overlap by more than `byM`: two boxes of a stack's own length and width, each turned by its yaw. */
const outlinesOverlap = (ax: number, az: number, ayaw: number, bx: number, bz: number, byaw: number, byM = 0): boolean => {
  const half = [kindOf("stack").size[0] / 2, kindOf("stack").size[2] / 2];
  const axes = [ayaw, ayaw + Math.PI / 2, byaw, byaw + Math.PI / 2].map((y) => [Math.cos(y), -Math.sin(y)]);
  const reach = (yaw: number, n: readonly number[]) => half[0]! * Math.abs(Math.cos(yaw) * n[0]! - Math.sin(yaw) * n[1]!) + half[1]! * Math.abs(Math.sin(yaw) * n[0]! + Math.cos(yaw) * n[1]!);
  return axes.every((n) => Math.abs((bx - ax) * n[0]! + (bz - az) * n[1]!) < reach(ayaw, n) + reach(byaw, n) - byM);
};
/** How deep two stacks are in one another before it is read as that: as `inAnother` has it (3 mm). */
const IN_ANOTHER_M = 0.003;
const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
  ownLast.clear();
});

const LEN = 52;
const GRAB = Math.round(0.3 * LEN);
const SWAP = Math.round(0.55 * LEN);
const RELEASE = Math.round(0.82 * LEN);
/** The hold's way with the change, made up after his real one (wrist's trace): from over the middle toward the player's place, ending at (-122, 11) mm. */
const HOLD_FROM: Vec3 = [-0.02, 0.86, -0.2];
const HOLD_TO: Vec3 = [-0.122, 0.8, 0.011];
const holdOn = (move: Readonly<HandMove>, t: number): Vec3 => {
  const u = Math.min(1, Math.max(0, (t - (move.actionSince + SWAP)) / (RELEASE - SWAP)));
  return [HOLD_FROM[0] + (HOLD_TO[0] - HOLD_FROM[0]) * u, HOLD_FROM[1] + (HOLD_TO[1] - HOLD_FROM[1]) * u + 0.006 * move.nth, HOLD_FROM[2] + (HOLD_TO[2] - HOLD_FROM[2]) * u];
};
const rollIn = (move: Readonly<HandMove>) => {
  const touch = move.actionSince + GRAB;
  const letGo = move.actionSince + SWAP;
  return { touch, letGo, holdAt: (t: number): Vec3 => { const u = Math.min(1, Math.max(0, (t - touch) / (letGo - touch))); return [move.from[0] + (HOLD_FROM[0] - move.from[0]) * u, move.from[1] + (HOLD_FROM[1] - move.from[1]) * u, move.from[2] + (HOLD_FROM[2] - move.from[2]) * u]; } };
};
const ONE: StepsGiver = (move) => {
  if (move.action !== ROLL_ACTION) return null;
  if (move.kind === "roll_in") return rollIn(move);
  if (move.kind !== "change_out" || move.fromHand !== true) return null;
  return { touch: move.actionSince + SWAP, letGo: move.actionSince + RELEASE, holdAt: (t) => holdOn(move, t) };
};
/** Whether a landing is the pot's: in the middle of the table, not at the player's side (made up for this file: the men's giver reads `to` its own way). */
const inThePot = (to: Readonly<Vec3>): boolean => Math.hypot(to[0], to[2]) < 0.16;
const SPLIT: StepsGiver = (move) => {
  if (move.action !== ROLL_ACTION) return null;
  if (move.kind === "roll_in") return rollIn(move);
  if (move.kind !== "change_out" || move.fromHand !== true) return null;
  const touch = move.actionSince + SWAP;
  let letGo = move.actionSince + RELEASE;
  if (inThePot(move.to)) {
    // The last tick on which the hold has come nearer to this stack's own landing than the tick before.
    while (letGo > touch + 1 && !(flat(holdOn(move, letGo), move.to) < flat(holdOn(move, letGo - 1), move.to))) letGo--;
    // Top first, none pulled from under another: no later than any of the pot's stacks under it (a lower nth) goes.
    ownLast.set(`${move.first}:${move.nth}`, letGo);
    for (let n = 0; n < move.nth; n++) letGo = Math.min(letGo, ownLast.get(`${move.first}:${n}`) ?? letGo);
  }
  return { touch, letGo, holdAt: (t) => holdOn(move, t) };
};
/** The made-up SPLIT hand's own last closing tick of each of the pot's stacks, by the move's first tick and its place in the pillar. */
const ownLast = new Map<string, number>();

const night = () => {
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
  return { world, step, man, roll, counts, now: () => tick };
};
const drawnOf = (world: World, t: Thing, tick: number): { p: Vec3; yaw: number; part: string; hidden: boolean } => {
  const d = drawnOnMove(world, t, tick);
  return { p: d ? d.p : ([t.p[0], t.p[1], t.p[2]] as Vec3), yaw: yawOf(d ? d.q : t.q), part: d ? String(d.part) : "world", hidden: d ? d.hidden === true : t.where === "man" || t.where === "away" };
};

interface Read { id: string; pot: boolean; rides: number; lastRide: number; closes: number[]; goes: number; longest: number; lies: number; drawnLies: number }
const run = (giver: StepsGiver | (() => () => void), pot: number, len = LEN) => {
  const { world, step, man, counts, now } = night();
  takeAway.push(giver.length === 0 ? (giver as () => () => void)() : registerHandSteps(DEALER, giver as StepsGiver));
  const F = now();
  const since = F + 3;
  const made = breakRoll(world.things, "You", F, clock);
  if (pot > 0) pushToPot(world.things, "You", pot, F, clock);
  const after = counts();
  let off = 0;
  const inAnother: string[] = [];
  // PAST ONE ANOTHER (the lead's B8908): between two ticks running one of two stacks that was the higher is the
  // lower, and on the straight ways between they are more than 3 mm in one another (the bar of `inAnother`
  // below): in height, and their outlines on the felt (a stack is 134 by 63 mm, turned as it is drawn).
  const past: string[] = [];
  let shownBefore: { id: string; p: Vec3; yaw: number; part: string }[] = [];
  const track = new Map<string, { p: Vec3; part: string; tick: number }[]>();
  const lies = new Map<string, number>();
  for (let k = 0; k < 260; k++) {
    const stepped = now();
    if (stepped === since) man(ROLL_ACTION, since, since + len);
    if (stepped === since + len) man("idle", since + len, since + len + 600);
    step();
    const tick = stepped + 1;
    const c = counts();
    if (c.you !== after.you || c.pot !== after.pot) off++;
    const shown: { id: string; p: Vec3; yaw: number; part: string }[] = [];
    for (const t of made) {
      const d = drawnOf(world, t, tick);
      if (!lies.has(t.id) && t.where === "table" && t.data.path !== true) lies.set(t.id, tick);
      if (d.hidden) continue;
      (track.get(t.id) ?? track.set(t.id, []).get(t.id)!).push({ p: d.p, part: d.part, tick });
      shown.push({ id: t.id, p: d.p, yaw: d.yaw, part: d.part });
    }
    for (let a = 0; a < shown.length; a++)
      for (let b = a + 1; b < shown.length; b++) {
        const A = shown[a]!, B = shown[b]!;
        const A0 = shownBefore.find((x) => x.id === A.id), B0 = shownBefore.find((x) => x.id === B.id);
        if (!A0 || !B0) continue;
        const r1 = [A0.p[0] - B0.p[0], A0.p[1] - B0.p[1], A0.p[2] - B0.p[2]], r2 = [A.p[0] - B.p[0], A.p[1] - B.p[1], A.p[2] - B.p[2]];
        if (!(r1[1]! * r2[1]! < 0) || Math.abs(r1[1]!) < 0.0005 || Math.abs(r2[1]!) < 0.0005) continue;
        // On the straight ways between the two ticks (the turns the shorter way round): the first place where
        // they are more than `IN_ANOTHER_M` in one another, in height and in the flat.
        const turn = (a: number, b: number, u: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;
        let at = -1;
        for (let i = 0; i <= 100 && at < 0; i++) {
          const u = i / 100;
          if (STACK_HIGH - Math.abs(r1[1]! + (r2[1]! - r1[1]!) * u) <= IN_ANOTHER_M) continue;
          const lerp = (a: readonly number[], b: readonly number[], n: number) => a[n]! + (b[n]! - a[n]!) * u;
          if (outlinesOverlap(lerp(A0.p, A.p, 0), lerp(A0.p, A.p, 2), turn(A0.yaw, A.yaw, u), lerp(B0.p, B.p, 0), lerp(B0.p, B.p, 2), turn(B0.yaw, B.yaw, u), IN_ANOTHER_M)) at = u;
        }
        if (at >= 0) past.push(`${A.id.slice(-2)}/${B.id.slice(-2)} +${tick - 1 - F} to +${tick - F}: ${A0.part}/${B0.part} to ${A.part}/${B.part}, ${(r1[1]! * 1000).toFixed(1)} to ${(r2[1]! * 1000).toFixed(1)} mm in height, outlines overlap from ${at.toFixed(2)} of the tick, steps ${(far(A.p, A0.p) * 1000).toFixed(1)} / ${(far(B.p, B0.p) * 1000).toFixed(1)} mm`);
      }
    shownBefore = shown;
    for (let a = 0; a < shown.length; a++)
      for (let b = a + 1; b < shown.length; b++) {
        const A = shown[a]!;
        const B = shown[b]!;
        const deep = STACK_HIGH - Math.abs(A.p[1] - B.p[1]);
        if (Math.hypot(A.p[0] - B.p[0], A.p[2] - B.p[2]) < STACK_SHORT && deep > 0.003) inAnother.push(`${A.id}/${B.id} +${tick - F} ${(deep * 1000).toFixed(1)} mm`);
      }
  }
  const reads: Read[] = made.map((t) => {
    const way = track.get(t.id) ?? [];
    const rest: Vec3 = [t.p[0], t.p[1], t.p[2]];
    const rides = way.filter((w) => w.part === "rides");
    const last = rides[rides.length - 1];
    const before = rides[rides.length - 2];
    let longest = 0;
    for (let i = 1; i < way.length; i++) longest = Math.max(longest, far(way[i]!.p, way[i - 1]!.p));
    const moving = way.filter((w, i) => i > 0 && w.part !== "rides" && far(w.p, way[i - 1]!.p) > 1e-6).length;
    const still = way.findIndex((w, i) => i > 0 && w.tick > (last?.tick ?? 0) && far(w.p, rest) < 1e-4);
    return { id: t.id, pot: moneySpotOf(t) === "pot", rides: rides.length, lastRide: (last?.tick ?? 0) - F, closes: before && last ? [flat(before.p, rest) * 1000, flat(last.p, rest) * 1000] : [NaN, NaN], goes: moving, longest: longest * 1000, lies: (lies.get(t.id) ?? NaN) - F, drawnLies: still >= 0 ? way[still]!.tick - F : NaN };
  });
  return { reads, off, inAnother, past, made, F, counts: counts(), after };
};
const say = (name: string, pot: number, r: ReturnType<typeof run>) => {
  for (const x of r.reads) console.log(`ROLLSPLIT ${name}, ${pot} pot / ${WORTH - pot} player, ${x.id} ${x.pot ? "pot" : "pile"}: rides ${x.rides} to +${x.lastRide}; last held step, flat to where it lies ${x.closes[0]!.toFixed(2)} -> ${x.closes[1]!.toFixed(2)} mm ${x.closes[1]! < x.closes[0]! ? "closes" : "WRONG WAY"}; goes ${x.goes}; lies +${x.lies}, drawn +${x.drawnLies}; longest step ${x.longest.toFixed(1)} mm`);
  console.log(`ROLLSPLIT ${name}, ${pot} pot: wrong way ${r.reads.filter((x) => !(x.closes[1]! < x.closes[0]!)).length} of ${r.reads.length}; one in another ${r.inAnother.length}${r.inAnother.length ? ` (${r.inAnother.slice(0, 4).join("; ")})` : ""}; past one another ${r.past.length}${r.past.length ? ` (${r.past.slice(0, 6).join("; ")})` : ""}; ticks with counts off ${r.off}`);
};

describe("the change of a pushed roll that is partly the pot's: each piece leaves the hand toward its own landing (B8845, the table's part)", () => {
  for (const pot of [0, 3, WORTH]) {
    it(`${pot} pot / ${WORTH - pot} player: with ONE let go the pot's stacks leave the wrong way (the hand's, as measured); with a let go for each of the pot's stacks the table draws every stack closing on its own landing`, () => {
      const one = run(ONE, pot);
      say("ONE LET GO (as his hand answers now)", pot, one);
      const split = run(SPLIT, pot);
      say("SPLIT (a let go for each of the pot's)", pot, split);
      // As it is: only the pot's stacks leave the wrong way, and only with one let go.
      expect(one.reads.filter((x) => !(x.closes[1]! < x.closes[0]!)).every((x) => x.pot)).toBe(true);
      if (pot > 0) expect(one.reads.filter((x) => !(x.closes[1]! < x.closes[0]!)).length).toBeGreaterThan(0);
      // With the split: none the wrong way; the same bars; the same ticks of his action; the same counts and landings.
      expect(split.reads.filter((x) => !(x.closes[1]! < x.closes[0]!)).map((x) => x.id)).toEqual([]);
      expect(Math.max(...split.reads.map((x) => x.longest))).toBeLessThanOrEqual(60);
      expect(split.inAnother).toEqual([]);
      expect(split.off).toBe(0);
      expect(split.counts).toEqual(split.after);
      expect(split.made.filter((t) => t.where === "table" && t.data.path !== true).length).toBe(WORTH);
      expect(split.made.filter((t) => moneySpotOf(t) === "pot" && t.owner === null).length).toBe(pot);
      expect(split.made.filter((t) => moneySpotOf(t) === "pile" && t.owner === "You").length).toBe(WORTH - pot);
      // The pot's are the top ones and leave no later than the ones under them.
      const order = split.reads.map((x) => x.lastRide);
      for (let i = 1; i < order.length; i++) expect(order[i]!).toBeLessThanOrEqual(order[i - 1]!);
      // The world never lays a stack after the drawing does. (On this base the world lays the change up to 15 ticks
      // BEFORE the drawing, MEASURED here: lies +45 to +61, drawn +60/+61; that is another commit's, 2d127fae84 on
      // agent/table-byhands-on-e, and is not asserted here.)
      for (const x of split.reads) expect(x.lies).toBeLessThanOrEqual(x.drawnLies + 1);
    });
  }
});

// HIS OWN HAND (the lead's B8908, Dec 16, 2026: "prioritize mismatched results real moves above hypothetical"): the
// same made table and the same 52 ticks, the dealer's hand as the men's builder built it (`registerSalHandSteps`,
// read only: nothing of the men's is made here). Read: the world lays every stack of the change on the tick the
// drawing has it lying, none is drawn past another between two ticks, none in another, no drawn step over 60 mm.
describe.skipIf(!builtOnDisk("rough"))("the change of a pushed roll that is partly the pot's, by the dealer's own hand as built: one landing for the world and the drawing, none past another (B8908)", () => {
  let sal: BuiltSal;
  beforeAll(async () => {
    sal = await joinFromDisk("rough");
    seatSal(sal, config);
  }, 120000);
  // His seated action's own length where his files say it (68 ticks from the men's 3457ec8ca2), else the 52 it was.
  const seated = (hisBreak as { rollBreakSeatedTicks?: () => number }).rollBreakSeatedTicks;
  const HIS_LEN = typeof seated === "function" ? seated() : LEN;
  for (const pot of [0, 1, 3, 4, WORTH]) {
    it(`${pot} pot / ${WORTH - pot} player, his own hand`, () => {
      const his = run(() => registerSalHandSteps(sal, config), pot, HIS_LEN);
      say(`HIS OWN HAND (${HIS_LEN} ticks)`, pot, his);
      expect.soft(his.past, "stacks of the change drawn past one another between two ticks").toEqual([]);
      expect.soft(his.inAnother, "stacks of the change drawn one in another").toEqual([]);
      expect.soft(Math.max(...his.reads.map((x) => x.longest)), "the longest drawn step, mm").toBeLessThanOrEqual(60);
      expect.soft(his.reads.filter((x) => x.lies !== x.drawnLies + 1).map((x) => `${x.id}: the world lays it +${x.lies - 1}, drawn lying +${x.drawnLies}`), "the world's landing tick against the drawing's").toEqual([]);
      expect(his.off).toBe(0);
      expect(his.counts).toEqual(his.after);
      expect(his.made.filter((t) => t.where === "table" && t.data.path !== true).length).toBe(WORTH);
    });
  }
});
