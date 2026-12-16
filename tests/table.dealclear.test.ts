// A DEALT CARD GOES OVER WHAT STANDS ON THE FELT (the lead's B8026 item 4 (i), Dec 15, 2026: "no dealt card
// passes through the ashtray or any thing on the felt").
//
// What is read: `drawnOnMove` of src/scenes/table/onmove.ts, the place and turn a card on a man's move is
// drawn at. No scene is built: the giver of steps is MADE UP here (a dealer's hand that lifts the card off
// the deck, carries it low over the felt before him and lets it go), so these rows hold the table's reader,
// not Sal's road. On every tick of hand.whole each dealt card that goes on from the hand is asked against
// every thing that lies or stands at rest on the table: 35 points of its outline, turned as it is drawn, and
// how deep the deepest lies inside the thing's solid (the kind's size at the thing's place and turn).
//   1. no dealt card is over 1 mm inside a thing on any tick of its way;
//   2. no dealt card goes further than 60 mm in a tick (STEPS.stepMostM), the way up and down counted;
//   3. each is at its landing place when its way ends;
//   4. (B8040 (2), "lower the arc to what clears") a dealt card that is at no tick over the top of a pile of
//      banded stacks is not lifted off its straight way where its outline can reach that pile.
//   5. (the same) a dealt card is nowhere drawn higher than what it clears: off its straight way it is no
//      higher than 4 mm over the top of a thing at rest, less 1 mm for each 2 mm that its reach all round
//      (half its diagonal: it turns as it goes) is outside the thing's own outline, a box's as it is turned;
//   6. (the same) a dealt card is not lifted for a pile its reach does not come to: beside one that stands
//      57 mm from its straight way (the card reaches 54.7 mm) it is on that way, or no higher than what the
//      other things there clear (row 5's sum without the pile).
//   8. (the same) nor for a pile its outline, turned as it is where it passes, comes no nearer than 2 mm: a
//      dealt card makes a whole turn on its way, so it was asked by its reach all round. Beside a pile of 15
//      set down so that the turned outline comes within 2.5 to 3 mm of the pile's and no nearer, it is on its
//      straight way, or no higher than what the other things there clear.
//   9. (B8026 (i)) a dealt card does not come down into a pile its turning outline is still over: a pile of
//      12 stands by a man's first place, 15 mm and more clear of the card as it comes to lie, where the card,
//      still turning, is over the pile three ticks before it lies. No card dealt there is over 1 mm inside it.
// Ticks are asserted; nothing is timed. MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { STEPS, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { kindOf, qLying, qTurn, qUnit } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
/** Deeper than this inside a thing is a pass through it, metres. */
const INSIDE_M = 0.001;

/** Where the made-up dealer's hand lets a card go: before him, 30 mm over the felt. */
const LET_GO_AT: Vec3 = [-0.05, TABLE.feltY + 0.03, -0.25];
const RIDE = 10;
/** The made-up giver: the hand is at the thing two ticks after the move's first tick; a dealt card it carries to `LET_GO_AT`, any other thing half its way, a little above. */
const madeUp: StepsGiver = (move) => {
  const touch = move.first + 2 + 4 * (move.nth % 5);
  const from = move.from;
  const to: Vec3 = move.kind === "deal" ? LET_GO_AT : [from[0] + (move.to[0] - from[0]) * 0.5, from[1] + 0.05, from[2] + (move.to[2] - from[2]) * 0.5];
  return {
    touch,
    letGo: touch + RIDE,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch) / RIDE));
      return [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u];
    },
  };
};

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const CARD = kindOf("card");
/** 35 points of a card's outline and inside, at `p`, turned by `q`. */
const pointsOf = (p: Vec3, q: Thing["q"]): Vec3[] => {
  const out: Vec3[] = [];
  const u = qUnit(q);
  for (let a = 0; a <= 4; a++)
    for (let b = 0; b <= 6; b++) {
      const l = qTurn(u, [CARD.size[0] * (a / 4 - 0.5), 0, CARD.size[2] * (b / 6 - 0.5)]);
      out.push([p[0] + l[0], p[1] + l[1], p[2] + l[2]]);
    }
  return out;
};
/** How deep the deepest of the points lies inside `g`'s solid, metres (0 or less: none is inside). */
const deepIn = (pts: readonly Vec3[], g: Thing): number => {
  const K = kindOf(g.kind);
  const q = qUnit(g.q);
  const back: Thing["q"] = [-q[0], -q[1], -q[2], q[3]];
  let deep = -Infinity;
  for (const p of pts) {
    const l = qTurn(back, [p[0] - g.p[0], p[1] - g.p[1], p[2] - g.p[2]]);
    const up = K.size[1] / 2 - Math.abs(l[1]);
    const side = K.shape === "disc" ? K.size[0] / 2 - Math.hypot(l[0], l[2]) : Math.min(K.size[0] / 2 - Math.abs(l[0]), K.size[2] / 2 - Math.abs(l[2]));
    deep = Math.max(deep, Math.min(up, side));
  }
  return deep;
};
const atRest = (g: Thing): boolean => g.kind !== "card" && g.where === "table" && g.heldBy === null && !g.data.path;

/** How far (x, z) lies outside `g`'s outline seen from above: a round thing by its radius, a thing on its side by half its diagonal, a box as it is turned. */
const outside = (g: Thing, x: number, z: number): number => {
  const K = kindOf(g.kind);
  if (K.shape === "disc" && g.data.tip !== true) return Math.max(0, Math.hypot(x - g.p[0], z - g.p[2]) - K.size[0] / 2);
  if (g.data.tip === true) return Math.max(0, Math.hypot(x - g.p[0], z - g.p[2]) - Math.hypot(K.size[0], K.size[2]) / 2);
  const q = qUnit(g.q);
  const l = qTurn([-q[0], -q[1], -q[2], q[3]], [x - g.p[0], 0, z - g.p[2]]);
  return Math.hypot(Math.max(0, Math.abs(l[0]) - K.size[0] / 2), Math.max(0, Math.abs(l[2]) - K.size[2] / 2));
};
/** What a card clears (row 5): this far over a thing's top, and this much lower for each metre its reach is outside the thing's outline. */
const CLEAR_M = 0.004;
const DOWN_M_PER_M = 0.5;
const CARD_REACH_M = Math.hypot(CARD.size[0], CARD.size[2]) / 2;
/** Row 7: a way is read that is this far over its place at its last tick over a thing; a tick's fall may be this much over the even one. */
const EVEN_FROM_M = 0.01;
const EVEN_SLACK_M = 0.001;
interface Read { ways: number; goingTicks: number; inside: string[]; deepest: number; deepestIn: string; longest: number; over: string[]; notLanded: string[]; lift: number; high: number; tooHigh: string[]; highestOff: number; highestOffAt: string; downs: number; fallMost: number; fallMostAt: string; plops: string[] }
const readNight = (seed: number): Read => {
  for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
  const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
  const world: World = night.engine.world;
  const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
  const r: Read = { ways: 0, goingTicks: 0, inside: [], deepest: 0, deepestIn: "", longest: 0, over: [], notLanded: [], lift: 0, high: 0, tooHigh: [], highestOff: 0, highestOffAt: "", downs: 0, fallMost: 0, fallMostAt: "", plops: [] };
  const was = new Map<string, { p: Vec3; key: string; part: string }>();
  const seen = new Set<string>();
  // Row 7: each way's drawn heights tick by tick, and which of them was the last with its reach over a thing.
  const downs = new Map<string, { y: number[]; x: number[]; z: number[]; over: number }>();
  /** The way `key` has ended at the height `end`: how it came down after the last thing it was over. */
  const cameDown = (key: string, endX: number, end: number, endZ: number, tick: number) => {
    const w = downs.get(key);
    downs.delete(key);
    if (!w || w.over < 0) return;
    const y = [...w.y.slice(w.over), end];
    const x = [...w.x.slice(w.over), endX];
    const z = [...w.z.slice(w.over), endZ];
    const left = y.length - 1;
    const high = y[0]! - end;
    if (left < 2 || !(high > EVEN_FROM_M)) return;
    r.downs++;
    let most = 0;
    for (let i = 1; i < y.length; i++) {
      const fall = y[i - 1]! - y[i]!;
      // Beside a thing it may come down as it goes across (row 5's measure); else no more than it has, or evenly.
      const may = Math.max(most, high / (left - 1), DOWN_M_PER_M * Math.hypot(x[i]! - x[i - 1]!, z[i]! - z[i - 1]!)) + EVEN_SLACK_M;
      if (fall > r.fallMost) { r.fallMost = fall; r.fallMostAt = `${key}, ${y.length - 1 - i} ticks before the way's end at tick ${tick}, from ${(high * 1000).toFixed(1)} mm over its place ${left} ticks before`; }
      if (fall > may) r.plops.push(`${key}: ${(fall * 1000).toFixed(1)} mm down in the tick ${y.length - 1 - i} before its end at tick ${tick}; ${(high * 1000).toFixed(1)} mm over its place ${left} ticks before, the most in a tick until then ${(most * 1000).toFixed(1)} mm`);
      if (fall > most) most = fall;
    }
  };
  for (let n = 0; n < ticks; n++) {
    night.engine.step(1);
    const tick = world.tick;
    const list = world.things.list as Thing[];
    for (const t of list) {
      if (t.kind !== "card" || t.data.mvKind !== "deal" || typeof t.data.mvSeat !== "string") { was.delete(t.id); continue; }
      const key = `${t.id}|${String(t.data.mvFirst)}`;
      const d = drawnOnMove(world, t, tick);
      const before = was.get(t.id);
      if (!d) {
        // The reader says nothing more: the card is drawn where the world has it, and that is where it was going.
        if (before && before.key === key && before.part === "goes" && Math.hypot(before.p[0] - t.p[0], before.p[1] - t.p[1], before.p[2] - t.p[2]) > STEPS.stepMostM) r.notLanded.push(`${key} at tick ${tick}`);
        if (before && before.key === key && before.part === "goes") cameDown(key, t.p[0], t.p[1], t.p[2], tick);
        was.delete(t.id);
        continue;
      }
      // B8040 (2): the most a dealt card is drawn over its straight way, and the highest it is over the felt as it goes.
      if (d.part === "goes") {
        if (typeof d.lift === "number" && d.lift > r.lift) r.lift = d.lift;
        if (d.p[1] - TABLE.feltY > r.high) r.high = d.p[1] - TABLE.feltY;
      }
      if (before && before.key === key && (d.part === "goes" || d.part === "landed")) {
        const step = Math.hypot(d.p[0] - before.p[0], d.p[1] - before.p[1], d.p[2] - before.p[2]);
        if (step > r.longest) r.longest = step;
        if (step > STEPS.stepMostM + 1e-9) r.over.push(`${key} at tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
      }
      if (d.part === "landed" && before && before.key === key && before.part === "goes") cameDown(key, d.p[0], d.p[1], d.p[2], tick);
      was.set(t.id, { p: [d.p[0], d.p[1], d.p[2]], key, part: d.part });
      if (d.part !== "goes") continue;
      if (!seen.has(key)) { seen.add(key); r.ways++; }
      r.goingTicks++;
      const pts = pointsOf(d.p, d.q);
      let clears = -Infinity;
      const down = downs.get(key) ?? { y: [], x: [], z: [], over: -1 };
      downs.set(key, down);
      down.x.push(d.p[0]);
      down.y.push(d.p[1]);
      down.z.push(d.p[2]);
      for (const g of list) {
        if (!atRest(g) || Math.hypot(g.p[0] - d.p[0], g.p[2] - d.p[2]) > 0.3) continue;
        const deep = deepIn(pts, g);
        if (deep > r.deepest) { r.deepest = deep; r.deepestIn = `${g.id} at tick ${tick} (${key})`; }
        if (deep > INSIDE_M) r.inside.push(`${key} in ${g.id} at tick ${tick}: ${(deep * 1000).toFixed(2)} mm`);
        const K = kindOf(g.kind);
        if (K.flat && K.size[1] < 0.002) continue;
        if (outside(g, d.p[0], d.p[2]) <= CARD_REACH_M) down.over = down.y.length - 1;
        clears = Math.max(clears, g.p[1] + K.size[1] / 2 + CLEAR_M + CARD.size[1] / 2 - DOWN_M_PER_M * Math.max(0, outside(g, d.p[0], d.p[2]) - CARD_REACH_M));
      }
      // Row 5: off its straight way, no higher than what it clears there.
      const lift = typeof d.lift === "number" ? d.lift : 0;
      const off = Math.min(lift, d.p[1] - clears);
      if (off > r.highestOff) { r.highestOff = off; r.highestOffAt = `${key} at tick ${tick}, ${((d.p[1] - TABLE.feltY) * 1000).toFixed(1)} mm over the felt`; }
      if (off > 0.001) r.tooHigh.push(`${key} at tick ${tick}: ${(off * 1000).toFixed(1)} mm higher than what it clears, ${((d.p[1] - TABLE.feltY) * 1000).toFixed(1)} mm over the felt`);
    }
  }
  return r;
};

describe("a dealt card goes over what stands on the felt (B8026, 4 i)", () => {
  for (const seed of [2, 5, 9]) {
    it(`hand.whole, seed ${seed}, a made-up dealer's hand that lets go 30 mm over the felt: no dealt card is over 1 mm inside a thing at rest on the table, none steps over 60 mm in a tick, and each ends where it lands`, () => {
      const r = readNight(seed);
      const things = new Set(r.inside.map((s) => s.split(" in ")[1]!.split(" at ")[0]));
      console.log(
        `MEASURED hand.whole, seed ${seed}, the made-up dealer: ${r.ways} dealt cards went on from the hand over ${r.goingTicks} card-ticks; ${r.inside.length} card-ticks over 1 mm inside a thing (${[...things].join(", ") || "none"}); deepest ${(r.deepest * 1000).toFixed(2)} mm${r.deepestIn ? ` in ${r.deepestIn}` : ""}; longest step ${(r.longest * 1000).toFixed(2)} mm; most added over the straight way ${(r.lift * 1000).toFixed(1)} mm; highest over the felt as it goes ${(r.high * 1000).toFixed(1)} mm.`,
      );
      expect(r.ways, "dealt cards read").toBeGreaterThan(10);
      expect(r.inside.slice(0, 8), "card-ticks inside a thing").toEqual([]);
      expect(r.over.slice(0, 8), "steps over 60 mm").toEqual([]);
      expect(r.notLanded.slice(0, 8), "cards not at their landing place when the way ends").toEqual([]);
    });
  }
});

describe("a dealt card is nowhere higher than what it clears (B8040, 2)", () => {
  // MEASURED on dab682dd with the pile rule of the rows below in, night.first of seed 2 with the three men
  // built, as drawn (a probe, not in the repo): card.26, dealt to the player's first place (-148, 418 mm), was
  // 84.0 mm off its straight way and 86.2 mm over the felt at tick 24241 and for eight ticks, 30 to 60 mm
  // from that place, then down 86 mm in four ticks. Beside the place his pile of 17 banded stacks, its
  // middle 140 mm away: a banded stack (134 by 63 mm) was asked by half its diagonal, 74 mm all round.
  for (const seed of [2, 5, 9]) {
    it(`hand.whole, seed ${seed}, the made-up dealer: no dealt card is over 1 mm higher, off its straight way, than ${CLEAR_M * 1000} mm over the top of a thing at rest less ${DOWN_M_PER_M} mm for each mm its reach is outside the thing's outline`, () => {
      const r = readNight(seed);
      console.log(`MEASURED hand.whole, seed ${seed}, the made-up dealer: ${r.goingTicks} card-ticks of ${r.ways} dealt cards; ${r.tooHigh.length} card-ticks over 1 mm higher than what the card clears there; the most ${(r.highestOff * 1000).toFixed(1)} mm${r.highestOffAt ? ` (${r.highestOffAt})` : ""}; most added over the straight way ${(r.lift * 1000).toFixed(1)} mm. Headset: UNKNOWN.`);
      expect(r.ways, "dealt cards read").toBeGreaterThan(10);
      expect(r.tooHigh.slice(0, 8), "card-ticks higher than what the card clears").toEqual([]);
    });
  }
});

describe("a dealt card comes down evenly from the last thing it goes over to its place (B8040, 2)", () => {
  // MEASURED on 54f2c5ca, night.first of seed 2 with the three men built, as drawn (a probe, not in the repo):
  // card.9, dealt to the player's first place over his roll (54 mm high), was 58.2 mm over the felt at tick
  // 31427, came down 2.8, 4.0, 3.5, 3.0, 2.5, 2.0 and 1.4 mm in the seven ticks after, and then 19.1 and 19.8
  // mm in its last two: it was held up beside the roll by so much a metre across the felt, and a card slows
  // as it goes.
  for (const seed of [2, 5, 9]) {
    it(`7. hand.whole, seed ${seed}, the made-up dealer: after its last tick over a thing no dealt card comes down more in a tick than ${EVEN_SLACK_M * 1000} mm over the largest of its most in a tick until then, its height there shared over the ticks left less one, and ${DOWN_M_PER_M} of its step across`, () => {
      const r = readNight(seed);
      console.log(`MEASURED hand.whole, seed ${seed}, the made-up dealer: ${r.downs} dealt cards over ${EVEN_FROM_M * 1000} mm above their place at their last tick over a thing, two ticks or more before the end; the most one came down in a tick after it ${(r.fallMost * 1000).toFixed(1)} mm${r.fallMostAt ? ` (${r.fallMostAt})` : ""}; ${r.plops.length} ticks over the even fall. Headset: UNKNOWN.`);
      expect(r.downs, "dealt cards that came down from over a thing").toBeGreaterThan(0);
      expect(r.plops.slice(0, 8), "ticks a card came down more than evenly").toEqual([]);
    });
  }
});

describe("a dealt card is not thrown up beside a pile it does not get over (B8040, 2)", () => {
  // MEASURED on dab682dd, night.first of seed 2 with the three men built, as drawn (a probe, not in the repo):
  // card.12, dealt to Donnie's fifth place (255, -51 mm) at tick 49541, was drawn 84.2 mm over its straight
  // way and 88.2 mm over the felt at tick 49558, 26 mm from that place, and came down 88 mm in the next five
  // ticks. Beside the place stood his pile of 18 banded stacks, 108 mm high (the middle at 346, 11 mm): the
  // card can get over the lower 14 of them at the place its outline first reaches theirs and not over the
  // upper four, and was lifted for the 14. Made up here to that measure: Donnie's two piles of the hand's
  // start set down as one of 15 (90 mm high) at his first pile's place before a card is dealt.
  // RESTATED Dec 15, 2026, 11:22 PM MT (the lead's B8200 reply: "Resolve dealclear against moves and actual
  // contact, don't weaken it"). The pile was made up at his first pile's place of the day, which was the measure's
  // (346, 11 mm). The first table has since moved that pile to (332, 76 mm), 148 mm from his fifth place, where no
  // dealt card's outline reaches it (the card and the pile reach 129 mm between them): the row read 0 cards beside
  // the pile and was red by its own guard, on 03d25d3a2d58 and after. The pile is now set down where the fault
  // was measured, whatever the layout's own places are; what is asked of the cards is as it was.
  const PILE_AT: [number, number] = [0.346, 0.011];
  const STACK = kindOf("stack");
  const REACH_M = Math.hypot(STACK.size[0], STACK.size[2]) / 2 + Math.hypot(CARD.size[0], CARD.size[2]) / 2;
  for (const seed of [2, 5, 9]) {
    it(`hand.whole, seed ${seed}, the made-up dealer, Donnie's 15 banded stacks in one pile beside his cards' places: a card dealt to him that is at no tick over the pile's top is not over 1 mm off its straight way where its outline can reach the pile, is in no thing, and none steps over 60 mm in a tick`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world: World = night.engine.world;
      night.engine.step(1);
      const list = world.things.list as Thing[];
      const pile = list.filter((t) => t.kind === "stack" && t.owner === "Donnie" && t.data.spot === "pile" && t.where === "table");
      const under = pile.filter((t) => t.data.pile === 0).sort((a, b) => a.p[1] - b.p[1]);
      const moved = pile.filter((t) => t.data.pile !== 0).sort((a, b) => a.p[1] - b.p[1]);
      expect(under.length, "Donnie's first pile").toBeGreaterThan(3);
      expect(under.length + moved.length, "Donnie's banded stacks").toBeGreaterThanOrEqual(15);
      const base = under[0]!;
      const all = [...under, ...moved];
      all.forEach((t, i) => {
        t.p = [PILE_AT[0], base.p[1] + STACK.size[1] * i, PILE_AT[1]];
        t.q = [base.q[0], base.q[1], base.q[2], base.q[3]];
        t.v = [0, 0, 0];
        t.w = [0, 0, 0];
        t.asleep = true;
        t.data.pile = 0;
      });
      const top = Math.max(...all.map((t) => t.p[1])) + STACK.size[1] / 2;
      const ways = new Map<string, { beside: number; overTop: boolean; liftBeside: number; high: number; at: string }>();
      const inside: string[] = [];
      const over: string[] = [];
      const was = new Map<string, { p: Vec3; key: string }>();
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
      let dealt = 0;
      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        const tick = world.tick;
        let going = 0;
        for (const t of list) {
          if (t.kind !== "card" || t.data.mvKind !== "deal" || t.data.seat !== "Donnie") { was.delete(t.id); continue; }
          const key = `${t.id}|${String(t.data.mvFirst)}`;
          const d = drawnOnMove(world, t, tick);
          const before = was.get(t.id);
          if (!d) { was.delete(t.id); continue; }
          going++;
          if (before && before.key === key && (d.part === "goes" || d.part === "landed")) {
            const step = Math.hypot(d.p[0] - before.p[0], d.p[1] - before.p[1], d.p[2] - before.p[2]);
            if (step > STEPS.stepMostM + 1e-9) over.push(`${key} at tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
          }
          was.set(t.id, { p: [d.p[0], d.p[1], d.p[2]], key });
          if (d.part !== "goes") continue;
          let w = ways.get(key);
          if (!w) { w = { beside: 0, overTop: false, liftBeside: 0, high: 0, at: "" }; ways.set(key, w); dealt++; }
          const pts = pointsOf(d.p, d.q);
          for (const g of list) {
            if (!atRest(g) || Math.hypot(g.p[0] - d.p[0], g.p[2] - d.p[2]) > 0.3) continue;
            const deep = deepIn(pts, g);
            if (deep > INSIDE_M) inside.push(`${key} in ${g.id} at tick ${tick}: ${(deep * 1000).toFixed(2)} mm`);
          }
          if (Math.hypot(d.p[0] - base.p[0], d.p[2] - base.p[2]) > REACH_M) continue;
          w.beside++;
          const low = Math.min(...pts.map((p) => p[1]));
          if (low >= top) w.overTop = true;
          const lift = typeof d.lift === "number" ? d.lift : 0;
          if (lift > w.liftBeside) { w.liftBeside = lift; w.high = d.p[1] - TABLE.feltY; w.at = `tick ${tick}`; }
        }
        if (dealt >= 5 && going === 0) break;
      }
      const beside = [...ways.entries()].filter(([, w]) => w.beside > 0);
      const thrown = beside.filter(([, w]) => !w.overTop && w.liftBeside > 0.001).map(([key, w]) => `${key}: ${(w.liftBeside * 1000).toFixed(1)} mm off its straight way, ${(w.high * 1000).toFixed(1)} mm over the felt, at ${w.at}`);
      const most = beside.reduce((m, [, w]) => Math.max(m, w.liftBeside), 0);
      console.log(
        `MEASURED hand.whole, seed ${seed}, the made-up dealer, a pile of ${all.length} banded stacks ${((top - TABLE.feltY) * 1000).toFixed(0)} mm high at ${(base.p[0] * 1000).toFixed(0)}, ${(base.p[2] * 1000).toFixed(0)} mm: ${ways.size} cards dealt to Donnie went on from the hand, ${beside.length} of them where their outline can reach the pile (${beside.reduce((m, [, w]) => m + w.beside, 0)} card-ticks), ${beside.filter(([, w]) => w.overTop).length} over its top; the most a card beside it is off its straight way ${(most * 1000).toFixed(1)} mm; ${thrown.length} lifted beside it and never over it; ${inside.length} card-ticks over 1 mm inside a thing; ${over.length} steps over 60 mm. Headset: UNKNOWN.`,
      );
      expect(ways.size, "cards dealt to Donnie").toBeGreaterThanOrEqual(5);
      expect(beside.length, "cards whose outline can reach the pile").toBeGreaterThan(0);
      expect(thrown, "cards lifted beside the pile and never over its top").toEqual([]);
      expect(inside.slice(0, 8), "card-ticks inside a thing").toEqual([]);
      expect(over.slice(0, 8), "steps over 60 mm").toEqual([]);
    });
  }
});

describe("a dealt card is not lifted for a thing its reach does not come to (B8040, 2)", () => {
  // MEASURED with the two rules above in, night.first of seed 2 with the three men built, as drawn (a probe,
  // not in the repo): card.9, dealt to the player's first place (-148, 418 mm), 83.4 mm off its straight way
  // and 86.3 mm over the felt at tick 31428, 39 mm from that place, then down 79 mm in four ticks. The
  // nearest corner of his pile of 14 banded stacks (turned 15 degrees) is 57.6 mm from that way: 2.9 mm
  // outside the card's reach, and inside the 4 mm it keeps over a thing's top, asked to the side as well.
  // Made up here: Donnie's second pile of the hand's start set down beside the made-up dealer's way to that
  // place, its long side along the way and its near side `SIDE_M` from it.
  const STACK = kindOf("stack");
  const SIDE_M = 0.057;
  const PLACE: [number, number] = [-0.148, 0.418];
  for (const seed of [2, 5, 9]) {
    it(`hand.whole, seed ${seed}, the made-up dealer, a pile of banded stacks ${SIDE_M * 1000} mm from the straight way to the player's first place: a card dealt there is not over 1 mm off that way beside the pile (nor over what the other things there clear), is in no thing, and none steps over 60 mm in a tick`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world: World = night.engine.world;
      night.engine.step(1);
      const list = world.things.list as Thing[];
      const pile = list.filter((t) => t.kind === "stack" && t.owner === "Donnie" && t.data.spot === "pile" && t.data.pile === 1 && t.where === "table").sort((a, b) => a.p[1] - b.p[1]);
      expect(pile.length, "Donnie's second pile").toBeGreaterThan(3);
      const whole = Math.hypot(PLACE[0] - LET_GO_AT[0], PLACE[1] - LET_GO_AT[2]);
      const ux = (PLACE[0] - LET_GO_AT[0]) / whole;
      const uz = (PLACE[1] - LET_GO_AT[2]) / whole;
      const along = whole * 0.4;
      const side = SIDE_M + STACK.size[2] / 2;
      // To the right of the way as the card goes (the player's left), away from the pot's place in the middle.
      const at: [number, number] = [LET_GO_AT[0] + ux * along - uz * side, LET_GO_AT[2] + uz * along + ux * side];
      const yaw = Math.atan2(-uz, ux);
      pile.forEach((t, i) => {
        t.p = [at[0], TABLE.feltY + STACK.size[1] * (i + 0.5), at[1]];
        t.q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
        t.v = [0, 0, 0];
        t.w = [0, 0, 0];
        t.asleep = true;
      });
      const top = TABLE.feltY + STACK.size[1] * pile.length;
      const lifted: string[] = [];
      const inside: string[] = [];
      const over: string[] = [];
      const was = new Map<string, { p: Vec3; key: string }>();
      const seen = new Set<string>();
      let besideTicks = 0;
      let most = 0;
      let nearest = Infinity;
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        const tick = world.tick;
        let going = 0;
        for (const t of list) {
          if (t.kind !== "card" || t.data.mvKind !== "deal" || t.data.seat !== "You") { was.delete(t.id); continue; }
          const key = `${t.id}|${String(t.data.mvFirst)}`;
          const d = drawnOnMove(world, t, tick);
          const before = was.get(t.id);
          if (!d) { was.delete(t.id); continue; }
          going++;
          if (before && before.key === key && (d.part === "goes" || d.part === "landed")) {
            const step = Math.hypot(d.p[0] - before.p[0], d.p[1] - before.p[1], d.p[2] - before.p[2]);
            if (step > STEPS.stepMostM + 1e-9) over.push(`${key} at tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
          }
          was.set(t.id, { p: [d.p[0], d.p[1], d.p[2]], key });
          if (d.part !== "goes") continue;
          const pts = pointsOf(d.p, d.q);
          for (const g of list) {
            if (!atRest(g) || Math.hypot(g.p[0] - d.p[0], g.p[2] - d.p[2]) > 0.3) continue;
            const deep = deepIn(pts, g);
            if (deep > INSIDE_M) inside.push(`${key} in ${g.id} at tick ${tick}: ${(deep * 1000).toFixed(2)} mm`);
          }
          if (!(Math.hypot(Number(t.data.toX) - PLACE[0], Number(t.data.toZ) - PLACE[1]) <= 0.001)) continue;
          seen.add(key);
          nearest = Math.min(nearest, outside(pile[0]!, d.p[0], d.p[2]));
          const gone = (d.p[0] - LET_GO_AT[0]) * ux + (d.p[2] - LET_GO_AT[2]) * uz;
          if (Math.abs(gone - along) > STACK.size[0] / 2) continue;
          besideTicks++;
          // What the other things there clear (row 5's sum; an ante lies near): the pile itself adds nothing to it.
          let clears = -Infinity;
          for (const g of list) {
            const K = kindOf(g.kind);
            if (!atRest(g) || pile.includes(g) || (K.flat && K.size[1] < 0.002) || Math.hypot(g.p[0] - d.p[0], g.p[2] - d.p[2]) > 0.3) continue;
            clears = Math.max(clears, g.p[1] + K.size[1] / 2 + CLEAR_M + CARD.size[1] / 2 - DOWN_M_PER_M * Math.max(0, outside(g, d.p[0], d.p[2]) - CARD_REACH_M));
          }
          const lift = Math.min(typeof d.lift === "number" ? d.lift : 0, d.p[1] - clears);
          if (lift > most) most = lift;
          if (lift > 0.001) lifted.push(`${key} at tick ${tick}: ${(lift * 1000).toFixed(1)} mm off its straight way and over what the other things clear, ${((d.p[1] - TABLE.feltY) * 1000).toFixed(1)} mm over the felt`);
        }
        if (seen.size > 0 && going === 0 && tick > 600) break;
      }
      console.log(
        `MEASURED hand.whole, seed ${seed}, the made-up dealer, a pile of ${pile.length} banded stacks ${((top - TABLE.feltY) * 1000).toFixed(0)} mm high at ${(at[0] * 1000).toFixed(0)}, ${(at[1] * 1000).toFixed(0)} mm, its near side ${SIDE_M * 1000} mm from the way: ${seen.size} cards dealt to the player's first place, ${besideTicks} card-ticks beside the pile, the nearest a card's middle is to the pile's outline ${(nearest * 1000).toFixed(1)} mm (its reach ${(CARD_REACH_M * 1000).toFixed(1)}); the most it is off its straight way beside it, over what the other things there clear, ${(most * 1000).toFixed(1)} mm; ${lifted.length} card-ticks lifted; ${inside.length} card-ticks over 1 mm inside a thing; ${over.length} steps over 60 mm. Headset: UNKNOWN.`,
      );
      expect(seen.size, "cards dealt to the player's first place").toBeGreaterThan(0);
      expect(besideTicks, "card-ticks beside the pile").toBeGreaterThan(0);
      expect(nearest, "the card's reach does not come to the pile").toBeGreaterThan(CARD_REACH_M);
      expect(lifted.slice(0, 8), "card-ticks lifted beside the pile").toEqual([]);
      expect(inside.slice(0, 8), "card-ticks inside a thing").toEqual([]);
      expect(over.slice(0, 8), "steps over 60 mm").toEqual([]);
    });
  }
});

describe("a dealt card is not lifted for a pile its turned outline passes beside (B8040, 2)", () => {
  // MEASURED on a trial join of 79ef6b66 with the first table's 7df684ca (the player's two piles apart),
  // night.first of seed 2 with the three men built, as drawn (a probe, not in the repo): card.17, dealt to the
  // player's first place (-148, 418 mm), 116.5 mm off its straight way and 118.2 mm over the felt at tick
  // 16841, 22 mm from that place, then down 118 mm in six ticks, beside his pile of 19 banded stacks.
  // Made up here: Donnie's 15 banded stacks in one pile beside the last of the made-up dealer's way to that
  // place, its long side along the way and its middle 30 mm beyond the way's end, as near the way as the
  // card's outline, turned as the card is turned where it passes (a whole turn, even with the way gone), comes
  // within `NEAR_M` of the pile's and no nearer.
  const STACK = kindOf("stack");
  const NEAR_M = 0.003;
  /** The pile's middle is this far beyond the end of the way, along it. */
  const ALONG_M = 0.03;
  const PLACE: [number, number] = [-0.148, 0.418];
  /** The card's outline at (x, z) turned by `yaw`, a point every 2 mm or less, as `qLying` turns it. */
  const outlineOf = (x: number, z: number, yaw: number): [number, number][] => {
    const q = qLying(yaw, false);
    const out: [number, number][] = [];
    const n = 48;
    for (let i = 0; i <= n; i++) {
      for (const [a, b] of [[i / n - 0.5, -0.5], [i / n - 0.5, 0.5], [-0.5, i / n - 0.5], [0.5, i / n - 0.5]] as const) {
        const l = qTurn(q, [CARD.size[0] * a, 0, CARD.size[2] * b]);
        out.push([x + l[0], z + l[2]]);
      }
    }
    return out;
  };
  for (const seed of [2, 5, 9]) {
    it(`8. hand.whole, seed ${seed}, the made-up dealer, a pile of banded stacks beside the last of the straight way to the player's first place, the card's turned outline within ${NEAR_M * 1000} mm of the pile's and no nearer: a card dealt there is not over 1 mm off that way beside the pile (nor over what the other things there clear), is in no thing, and none steps over 60 mm in a tick`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world: World = night.engine.world;
      night.engine.step(1);
      const list = world.things.list as Thing[];
      const pile = list.filter((t) => t.kind === "stack" && t.owner === "Donnie" && t.data.spot === "pile" && t.where === "table").sort((a, b) => a.p[1] - b.p[1] || (a.id < b.id ? -1 : 1));
      expect(pile.length, "Donnie's banded stacks").toBeGreaterThanOrEqual(12);
      const whole = Math.hypot(PLACE[0] - LET_GO_AT[0], PLACE[1] - LET_GO_AT[2]);
      const ux = (PLACE[0] - LET_GO_AT[0]) / whole;
      const uz = (PLACE[1] - LET_GO_AT[2]) / whole;
      // The pile's near end is 37 mm short of the way's end: the card passes it in the last tenth of its turn.
      const along = whole + ALONG_M;
      const yaw = Math.atan2(-uz, ux);
      const set = (side: number) => {
        // To the right of the way as the card goes (the player's left: his second card lands on the other side).
        const at: [number, number] = [LET_GO_AT[0] + ux * along - uz * side, LET_GO_AT[2] + uz * along + ux * side];
        pile.forEach((t, i) => {
          t.p = [at[0], TABLE.feltY + STACK.size[1] * (i + 0.5), at[1]];
          t.q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
          t.v = [0, 0, 0];
          t.w = [0, 0, 0];
          t.asleep = true;
        });
        return at;
      };
      /** The least way from the pile's outline to the card's, turned by `turn` evenly with the way gone, read every 0.5 mm of the way. */
      const gapOf = (turn: number): number => {
        let least = Infinity;
        for (let gone = whole - 0.2; gone <= whole; gone += 0.0005) for (const [x, z] of outlineOf(LET_GO_AT[0] + ux * gone, LET_GO_AT[2] + uz * gone, turn * (gone / whole))) least = Math.min(least, outside(pile[0]!, x, z));
        return least;
      };
      let side = 0.14;
      let at = set(side);
      // A dealt card makes its whole turn one way or the other: the pile is set for the nearer of the two.
      const nearer = (): number => Math.min(gapOf(Math.PI * 2), gapOf(-Math.PI * 2));
      while (nearer() > NEAR_M && side > 0.03) { side -= 0.00025; at = set(side); }
      const gap = nearer();
      let turned = 0;
      const top = TABLE.feltY + STACK.size[1] * pile.length;
      const lifted: string[] = [];
      const inside: string[] = [];
      const over: string[] = [];
      const turns: string[] = [];
      const was = new Map<string, { p: Vec3; key: string }>();
      const seen = new Set<string>();
      let besideTicks = 0;
      let most = 0;
      let drawnGap = Infinity;
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        const tick = world.tick;
        let going = 0;
        for (const t of list) {
          if (t.kind !== "card" || t.data.mvKind !== "deal" || t.data.seat !== "You") { was.delete(t.id); continue; }
          const key = `${t.id}|${String(t.data.mvFirst)}`;
          const d = drawnOnMove(world, t, tick);
          const before = was.get(t.id);
          if (!d) { was.delete(t.id); continue; }
          going++;
          if (before && before.key === key && (d.part === "goes" || d.part === "landed")) {
            const step = Math.hypot(d.p[0] - before.p[0], d.p[1] - before.p[1], d.p[2] - before.p[2]);
            if (step > STEPS.stepMostM + 1e-9) over.push(`${key} at tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
          }
          was.set(t.id, { p: [d.p[0], d.p[1], d.p[2]], key });
          if (d.part !== "goes") continue;
          const pts = pointsOf(d.p, d.q);
          for (const g of list) {
            if (!atRest(g) || Math.hypot(g.p[0] - d.p[0], g.p[2] - d.p[2]) > 0.3) continue;
            const deep = deepIn(pts, g);
            if (deep > INSIDE_M) inside.push(`${key} in ${g.id} at tick ${tick}: ${(deep * 1000).toFixed(2)} mm`);
          }
          if (!(Math.hypot(Number(t.data.toX) - PLACE[0], Number(t.data.toZ) - PLACE[1]) <= 0.001)) continue;
          if (!seen.has(key)) turned = Number(t.data.turns);
          if (!seen.has(key) && !(Number(t.data.fromYaw) === 0 && Number(t.data.toYaw) === 0 && Math.abs(Number(t.data.turns)) === 1)) turns.push(`${key}: from ${String(t.data.fromYaw)} to ${String(t.data.toYaw)}, turns ${String(t.data.turns)}`);
          seen.add(key);
          for (const point of pts) drawnGap = Math.min(drawnGap, outside(pile[0]!, point[0], point[2]));
          const gone = (d.p[0] - LET_GO_AT[0]) * ux + (d.p[2] - LET_GO_AT[2]) * uz;
          if (gone < along - STACK.size[0] / 2) continue;
          besideTicks++;
          // What the other things there clear (row 5's sum; his roll stands near): the pile itself adds nothing to it.
          let clears = -Infinity;
          for (const g of list) {
            const K = kindOf(g.kind);
            if (!atRest(g) || pile.includes(g) || (K.flat && K.size[1] < 0.002) || Math.hypot(g.p[0] - d.p[0], g.p[2] - d.p[2]) > 0.3) continue;
            clears = Math.max(clears, g.p[1] + K.size[1] / 2 + CLEAR_M + CARD.size[1] / 2 - DOWN_M_PER_M * Math.max(0, outside(g, d.p[0], d.p[2]) - CARD_REACH_M));
          }
          const lift = Math.min(typeof d.lift === "number" ? d.lift : 0, d.p[1] - clears);
          if (lift > most) most = lift;
          if (lift > 0.001) lifted.push(`${key} at tick ${tick}: ${(lift * 1000).toFixed(1)} mm off its straight way and over what the other things clear, ${((d.p[1] - TABLE.feltY) * 1000).toFixed(1)} mm over the felt`);
        }
        if (seen.size > 0 && going === 0 && tick > 600) break;
      }
      console.log(
        `MEASURED hand.whole, seed ${seed}, the made-up dealer, a pile of ${pile.length} banded stacks ${((top - TABLE.feltY) * 1000).toFixed(0)} mm high at ${(at[0] * 1000).toFixed(1)}, ${(at[1] * 1000).toFixed(1)} mm, its middle ${(side * 1000).toFixed(2)} mm from the way (its outline ${((side - STACK.size[2] / 2) * 1000).toFixed(2)} mm; the card reaches ${(CARD_REACH_M * 1000).toFixed(1)} mm all round) and ${(ALONG_M * 1000).toFixed(0)} mm beyond its end: the card's outline, turned a whole turn evenly with the way, comes within ${(gap * 1000).toFixed(2)} mm of the pile's the nearer way round and ${(gapOf(turned * Math.PI * 2) * 1000).toFixed(2)} mm as it was dealt (turns ${turned}; read every 0.5 mm of the last 200 mm of the way); ${seen.size} cards dealt to the player's first place, ${besideTicks} card-ticks beside the pile, the nearest of 35 drawn points ${(drawnGap * 1000).toFixed(2)} mm from the pile's outline; lifted off the straight way there and over what the other things clear, the most ${(most * 1000).toFixed(1)} mm on ${lifted.length} card-ticks${lifted.length ? ` (first: ${lifted[0]})` : ""}; ${inside.length} card-ticks inside a thing; ${over.length} steps over 60 mm. Headset: UNKNOWN.`,
      );
      expect(seen.size, "cards dealt to the player's first place").toBeGreaterThan(0);
      expect(turns, "cards dealt there that do not make one whole turn from 0 to 0").toEqual([]);
      expect(besideTicks, "card-ticks beside the pile").toBeGreaterThan(0);
      expect(gap, "the turned outline comes within 3 mm of the pile's").toBeLessThanOrEqual(NEAR_M);
      expect(gap, "and no nearer than 2.5 mm").toBeGreaterThan(0.0025);
      expect(side - STACK.size[2] / 2, "the pile's outline is within the card's reach all round of the way").toBeLessThan(CARD_REACH_M);
      expect(lifted.slice(0, 8), "card-ticks lifted beside the pile").toEqual([]);
      expect(inside.slice(0, 8), "card-ticks inside a thing").toEqual([]);
      expect(over.slice(0, 8), "steps over 60 mm").toEqual([]);
    });
  }
});

describe("a dealt card does not come down into a pile its turning outline is still over (B8026, i)", () => {
  // MEASURED on a trial join of 9a780e8d with the first table's 7df684ca, night.first with the three men built,
  // as drawn (a probe, not in the repo): seed 5, card.23 dealt by Sal to Vince's fifth place (-260, -154 mm)
  // 5.25 mm inside the top of the dealer's own pile of banded stacks at tick 72065, three ticks before it lay,
  // and 6 such card-ticks in the night; seed 2, card.33, 1.98 mm at tick 64078, the same pile. Its middle
  // stood 30 mm to the right of that place and 96.5 mm nearer the dealer, turned 14 degrees: by those places
  // about 17 mm clear of the card as it lies, and the card, still turning there, has a corner over the
  // pile's while the way's end brings it down.
  // Made up here: 12 of Donnie's banded stacks in one pile (72 mm high, so the made-up dealer's card, let go
  // 30 mm over the felt, is up over it before it comes to it), lying square, its middle 10 mm beside and
  // 80 mm short of Vince's first place: the card, three ticks before it lies and 17 or 28 degrees short of
  // its turn (it is dealt turning one way or the other), is 6 to 12 mm inside the pile's outline from above.
  const STACK = kindOf("stack");
  const OFF: [number, number] = [-0.01, -0.08];
  const YAW = 0;
  const HIGH = 12;
  for (const seed of [2, 5, 9]) {
    it(`9. hand.whole, seed ${seed}, the made-up dealer, a pile of 12 banded stacks 10 mm beside and 80 mm short of Vince's first place: no card dealt to that place is over 1 mm inside the pile, each lies at its place when its way ends, and none steps over 60 mm in a tick`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world: World = night.engine.world;
      night.engine.step(1);
      const list = world.things.list as Thing[];
      const pile = list.filter((t) => t.kind === "stack" && t.owner === "Donnie" && t.data.spot === "pile" && t.where === "table").sort((a, b) => a.p[1] - b.p[1] || (a.id < b.id ? -1 : 1)).slice(0, HIGH);
      expect(pile.length, "Donnie's banded stacks").toBe(HIGH);
      let place: [number, number] | null = null;
      let restGap = Infinity;
      const inside: string[] = [];
      const over: string[] = [];
      const notLanded: string[] = [];
      const was = new Map<string, { p: Vec3; key: string; part: string }>();
      const seen = new Set<string>();
      let deepest = 0;
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        const tick = world.tick;
        let going = 0;
        for (const t of list) {
          if (t.kind !== "card" || t.data.mvKind !== "deal" || t.data.seat !== "Vince") { was.delete(t.id); continue; }
          if (!place) {
            // The first card dealt to Vince: the pile is set down by its place before any hand is at it.
            const first = list.filter((c) => c.kind === "card" && c.data.mvKind === "deal" && c.data.seat === "Vince").sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth))[0]!;
            place = [Number(first.data.toX), Number(first.data.toZ)];
            pile.forEach((g, i) => {
              g.p = [place![0] + OFF[0], TABLE.feltY + STACK.size[1] * (i + 0.5), place![1] + OFF[1]];
              g.q = [0, Math.sin(YAW / 2), 0, Math.cos(YAW / 2)];
              g.v = [0, 0, 0];
              g.w = [0, 0, 0];
              g.asleep = true;
            });
            for (const point of pointsOf([place[0], TABLE.feltY, place[1]], qLying(Number(first.data.toYaw), false))) restGap = Math.min(restGap, outside(pile[0]!, point[0], point[2]));
          }
          if (!(Math.hypot(Number(t.data.toX) - place[0], Number(t.data.toZ) - place[1]) <= 0.001)) continue;
          const key = `${t.id}|${String(t.data.mvFirst)}`;
          const d = drawnOnMove(world, t, tick);
          const before = was.get(t.id);
          if (!d) {
            if (before && before.key === key && before.part === "goes" && Math.hypot(t.p[0] - place[0], t.p[2] - place[1]) > 0.001) notLanded.push(`${key} at tick ${tick}`);
            was.delete(t.id);
            continue;
          }
          going++;
          if (before && before.key === key && (d.part === "goes" || d.part === "landed")) {
            const step = Math.hypot(d.p[0] - before.p[0], d.p[1] - before.p[1], d.p[2] - before.p[2]);
            if (step > STEPS.stepMostM + 1e-9) over.push(`${key} at tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
          }
          if (d.part === "landed" && Math.hypot(d.p[0] - place[0], d.p[1] - TABLE.feltY - CARD.size[1] / 2, d.p[2] - place[1]) > 0.002) notLanded.push(`${key} at tick ${tick}: drawn at ${d.p.map((x) => (x * 1000).toFixed(1)).join(", ")}`);
          was.set(t.id, { p: [d.p[0], d.p[1], d.p[2]], key, part: d.part });
          if (d.part !== "goes") continue;
          seen.add(key);
          const pts = pointsOf(d.p, d.q);
          for (const g of pile) {
            const deep = deepIn(pts, g);
            if (deep > deepest) deepest = deep;
            if (deep > INSIDE_M) inside.push(`${key} in ${g.id} at tick ${tick}: ${(deep * 1000).toFixed(2)} mm, the card ${((d.p[1] - TABLE.feltY) * 1000).toFixed(1)} mm over the felt`);
          }
        }
        if (seen.size > 0 && going === 0 && tick > 600) break;
      }
      console.log(
        `MEASURED hand.whole, seed ${seed}, the made-up dealer, a pile of ${pile.length} banded stacks ${(STACK.size[1] * pile.length * 1000).toFixed(0)} mm high, its middle 10 mm beside and 80 mm short of Vince's first place (${place ? place.map((x) => (x * 1000).toFixed(0)).join(", ") : "-"} mm), ${(restGap * 1000).toFixed(1)} mm clear of the card as it lies (35 points): ${seen.size} cards dealt there; inside the pile, the deepest ${(deepest * 1000).toFixed(2)} mm, over 1 mm on ${inside.length} card-ticks${inside.length ? ` (first: ${inside[0]})` : ""}; ${notLanded.length} not at the place when the way ends; ${over.length} steps over 60 mm. Headset: UNKNOWN.`,
      );
      expect(seen.size, "cards dealt to Vince's first place").toBeGreaterThan(0);
      expect(restGap, "the pile is 15 mm and more clear of the card as it lies").toBeGreaterThanOrEqual(0.015);
      expect(inside.slice(0, 8), "card-ticks over 1 mm inside the pile").toEqual([]);
      expect(notLanded.slice(0, 8), "cards not at their place when their way ends").toEqual([]);
      expect(over.slice(0, 8), "steps over 60 mm").toEqual([]);
    });
  }
});
