// A GIVEN-UP CARD GOES AND LIES CLEAR OF WHAT STANDS ON THE FELT (the lead's B8026 item 4 (ii), Dec 15, 2026:
// "given-up cards lie clear of bottles, glasses and hands").
//
// What is read: the place and turn a given-up card (spot "discards") is drawn at on every tick of hand.whole:
// `drawnOnMove` of src/scenes/table/onmove.ts where it says one, the world's own where it says none. No scene
// is built: the giver of steps is MADE UP here, as in tests/table.dealclear.test.ts, so these rows hold the
// table's reader, not a man's road. Two nights for each seed: the hand as the preset plays it (the player
// throws his cards in at the pot), and one in which the player's five cards are given up from his row on the
// tick they all lie there (cards.ts, discard, as the table does on his fold: a slide on the felt by no hand). A card that stands where it lay or rides at a hand's hold is the hand's,
// and is not read. Each other tick the card is asked against every thing that stands at rest on the table:
// 35 points of its outline, turned as it is drawn. A point is IN a thing when it is inside the thing's outline
// seen from above and under its top (a thing stands on the felt: a card cannot be under it).
//   1. no given-up card on its way is over 1 mm in a thing. Not read on a way: a thing whose outline the card's
//      reached where it lay when it was given up (it lay under or against it: where a thrown card comes to lie
//      is the landing's). Those are counted and printed, not asserted;
//   2. none goes further than 60 mm in a tick (STEPS.stepMostM), the way up and down and aside counted;
//   3. each is drawn where the world has it when its way ends;
//   4. none that lies at rest is over 1 mm in a thing.
// A third night for each seed (seen on a trial join with the first table's four piles of the pot, 727536b9,
// where three rows of the first night went red: a card the player gave up lay on a pile of the pot, flew by
// the world's own arc and came down 1.4 to 5.6 mm in a pot stack by the discards): the player's five cards are
// laid by this file on the top of his own highest stack and given up from there, and a die is set down on the
// first card's way, 80 mm short of its end, where the world's arc has come down to the felt. The same four.
// Ticks are asserted; nothing is timed. MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { STEPS, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { discard } from "../src/scenes/table/cards";
import { kindOf, qTurn, qUnit } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { groundAt } from "../src/scenes/table/things";
import { halfOf } from "../src/scenes/table";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
/** Deeper than this inside a thing is a pass through it, metres. */
const INSIDE_M = 0.001;

/** Where the made-up dealer's hand lets a dealt card go: before him, 30 mm over the felt. */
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
/** How deep the deepest of the points lies in `g`: inside its outline seen from above and under its top, metres (0 or less: none). */
const deepIn = (pts: readonly Vec3[], g: Thing): number => {
  const K = kindOf(g.kind);
  const q = qUnit(g.q);
  const back: Thing["q"] = [-q[0], -q[1], -q[2], q[3]];
  let deep = -Infinity;
  for (const p of pts) {
    const l = qTurn(back, [p[0] - g.p[0], p[1] - g.p[1], p[2] - g.p[2]]);
    const under = K.size[1] / 2 - l[1];
    const side = K.shape === "disc" ? K.size[0] / 2 - Math.hypot(l[0], l[2]) : Math.min(K.size[0] / 2 - Math.abs(l[0]), K.size[2] / 2 - Math.abs(l[2]));
    deep = Math.max(deep, Math.min(under, side));
  }
  return deep;
};
/** How far (x, z) lies outside `g`'s outline seen from above: a round thing by its radius, a thing on its side by half its diagonal, a box as it is turned. */
const outside = (g: Thing, x: number, z: number): number => {
  const K = kindOf(g.kind);
  if (K.shape === "disc" && g.data.tip !== true) return Math.max(0, Math.hypot(x - g.p[0], z - g.p[2]) - K.size[0] / 2);
  if (g.data.tip === true) return Math.max(0, Math.hypot(x - g.p[0], z - g.p[2]) - Math.hypot(K.size[0], K.size[2]) / 2);
  const q = qUnit(g.q);
  const l = qTurn([-q[0], -q[1], -q[2], q[3]], [x - g.p[0], 0, z - g.p[2]]);
  return Math.hypot(Math.max(0, Math.abs(l[0]) - K.size[0] / 2), Math.max(0, Math.abs(l[2]) - K.size[2] / 2));
};
/** A thing that stands at rest on the table and is no card, bill or card of words (those a card comes to lie on). */
const stands = (g: Thing): boolean => g.where === "table" && g.heldBy === null && !g.data.path && !(kindOf(g.kind).flat && kindOf(g.kind).size[1] < 0.002);

/** How far a thing's outline reaches from its middle, seen from above. */
const reachOf = (g: Thing): number => {
  const K = kindOf(g.kind);
  return K.shape === "disc" && g.data.tip !== true ? K.size[0] / 2 : Math.hypot(K.size[0], K.size[2]) / 2;
};
const CARD_REACH = Math.hypot(CARD.size[0], CARD.size[2]) / 2;
/** Did the card that lay at `p` reach `g`'s outline there? */
const tooNear = (p: Vec3, g: Thing): boolean => Math.hypot(p[0] - g.p[0], p[2] - g.p[2]) <= reachOf(g) + CARD_REACH;

/** The card is read every 2.6 mm; it is over a thing when one of those places is within this of the thing's outline. */
const OVER_M = 0.005;
const comesOver = (p: Vec3, q: Thing["q"], g: Thing): boolean => {
  if (Math.hypot(p[0] - g.p[0], p[2] - g.p[2]) > reachOf(g) + CARD_REACH + OVER_M) return false;
  const u = qUnit(q);
  for (let a = 0; a <= 24; a++)
    for (let b = 0; b <= 34; b++) {
      const l = qTurn(u, [CARD.size[0] * (a / 24 - 0.5), 0, CARD.size[2] * (b / 34 - 0.5)]);
      if (outside(g, p[0] + l[0], p[2] + l[2]) <= OVER_M) return true;
    }
  return false;
};

interface Read { ways: number; wayTicks: number; inside: string[]; deepest: number; deepestIn: string; longest: number; over: string[]; notLanded: string[]; lying: string[]; lyingTicks: number; most: number; lift: number; near: number; nearIn: number; higher: string[]; highest: number; lifted: number }
const readNight = (seed: number, fromRow: boolean | "pile" = false): Read => {
  for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
  const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
  const world: World = night.engine.world;
  const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
  const r: Read = { ways: 0, wayTicks: 0, inside: [], deepest: 0, deepestIn: "", longest: 0, over: [], notLanded: [], lying: [], lyingTicks: 0, most: 0, lift: 0, near: 0, nearIn: 0, higher: [], highest: 0, lifted: 0 };
  /** For each way: the ticks it was drawn lifted on, and the highest top (with the room over it) of a thing its outline came over. */
  const liftsOf = new Map<string, { ticks: { tick: number; y: number; lift: number }[]; over: number }>();
  const was = new Map<string, { p: Vec3; key: string; onWay: boolean }>();
  const seen = new Set<string>();
  /** For each way, the things that stood too near where the card lay when it was given up. */
  const nearOf = new Map<string, Set<string>>();
  let givenAt = -1;
  for (let n = 0; n < ticks; n++) {
    night.engine.step(1);
    const tick = world.tick;
    const list = world.things.list as Thing[];
    if (fromRow) {
      // The player's five cards lie in his row: they are given up as on his fold, three ticks apart, and read to the end of their ways.
      if (givenAt < 0) {
        const row = list.filter((t) => t.kind === "card" && t.data.seat === "You" && t.data.spot === "row" && t.where === "table" && t.heldBy === null && !t.data.path);
        if (row.length < 5) continue;
        if (fromRow === "pile") {
          // The five lie on the top of the player's highest stack, one on another, as cards thrown onto a pile lie.
          const top = list.filter((t) => t.kind === "stack" && t.id.startsWith("stack.You.") && t.where === "table" && t.heldBy === null && !t.data.path).sort((a, b) => b.p[1] - a.p[1])[0]!;
          row.forEach((t, i) => { t.p = [top.p[0], top.p[1] + kindOf("stack").size[1] / 2 + CARD.size[1] * (i + 0.5), top.p[2]]; });
        }
        row.forEach((t, i) => discard(world.things, t, tick, clock, i * 3));
        if (fromRow === "pile") {
          const first = row[0]!;
          const to: [number, number] = [Number(first.data.toX), Number(first.data.toZ)];
          const far = Math.hypot(to[0] - first.p[0], to[1] - first.p[2]);
          const die = list.find((g) => g.kind === "die")!;
          const x = to[0] + ((first.p[0] - to[0]) / far) * 0.08;
          const z = to[1] + ((first.p[2] - to[1]) / far) * 0.08;
          die.p = [x, groundAt(x, z).y + kindOf("die").size[1] / 2, z];
          die.q = [0, 0, 0, 1];
          die.v = [0, 0, 0];
          die.w = [0, 0, 0];
          die.asleep = true;
          die.where = "table";
          die.heldBy = null;
        }
        givenAt = tick;
      } else if (tick > givenAt + 200) break;
    }
    for (const t of list) {
      if (t.kind !== "card" || t.data.spot !== "discards" || t.where === "away") { was.delete(t.id); continue; }
      const key = `${t.id}|${String(t.data.pathT0)}`;
      const d = drawnOnMove(world, t, tick);
      const p: Vec3 = d ? [d.p[0], d.p[1], d.p[2]] : [t.p[0], t.p[1], t.p[2]];
      const q = d ? d.q : t.q;
      // On its way: the reader says it goes on, or the world has it on a path and no hand is at it.
      const withHand = !!d && (d.part === "stands" || d.part === "rides");
      const waits = t.data.path === true && tick <= Number(t.data.pathT0) && !d;
      const onWay = !withHand && !waits && (t.data.path === true || (!!d && d.part === "goes"));
      if (!nearOf.has(key)) {
        const near = new Set<string>();
        for (const g of list) if (g.kind !== "card" && stands(g) && tooNear(p, g)) near.add(g.id);
        nearOf.set(key, near);
        r.near += near.size;
      }
      const near = nearOf.get(key)!;
      if (d && typeof d.lift === "number" && d.lift > r.lift) r.lift = d.lift;
      const before = was.get(t.id);
      if (before && before.key === key && (onWay || before.onWay)) {
        const step = Math.hypot(p[0] - before.p[0], p[1] - before.p[1], p[2] - before.p[2]);
        if (step > r.longest) r.longest = step;
        if (step > STEPS.stepMostM + 1e-9) r.over.push(`${key} at tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
      }
      if (!onWay && !withHand && Math.hypot(p[0] - t.p[0], p[1] - t.p[1], p[2] - t.p[2]) > 1e-9) r.notLanded.push(`${key} at tick ${tick}`);
      was.set(t.id, { p, key, onWay });
      if (withHand) continue;
      const lies = !onWay && !waits && t.where === "table" && t.heldBy === null;
      if (!onWay && !lies) continue;
      if (onWay) {
        if (!seen.has(key)) { seen.add(key); r.ways++; }
        r.wayTicks++;
        r.most = Math.max(r.most, p[1] - TABLE.feltY);
        const lifts = liftsOf.get(key) ?? { ticks: [], over: -Infinity };
        liftsOf.set(key, lifts);
        if (d && typeof d.lift === "number" && d.lift > 0.001) lifts.ticks.push({ tick, y: p[1], lift: d.lift });
        for (const g of list) {
          if (g.kind === "card" || !stands(g)) continue;
          const top = g.p[1] + halfOf(g) + 0.004 + CARD.size[1] / 2;
          if (top > lifts.over && comesOver(p, q, g)) lifts.over = top;
        }
      } else r.lyingTicks++;
      const pts = pointsOf(p, q);
      for (const g of list) {
        if (g.kind === "card" || !stands(g) || Math.hypot(g.p[0] - p[0], g.p[2] - p[2]) > 0.3) continue;
        const deep = deepIn(pts, g);
        if (onWay && near.has(g.id)) {
          if (deep > INSIDE_M) r.nearIn++;
          continue;
        }
        if (onWay && deep > r.deepest) { r.deepest = deep; r.deepestIn = `${g.id} at tick ${tick} (${key})`; }
        if (deep > INSIDE_M) (onWay ? r.inside : r.lying).push(`${key} in ${g.id} at tick ${tick}: ${(deep * 1000).toFixed(2)} mm`);
      }
    }
  }
  for (const [key, lifts] of liftsOf)
    for (const at of lifts.ticks) {
      r.lifted++;
      const off = at.y - Math.max(at.y - at.lift, lifts.over);
      if (off > r.highest) r.highest = off;
      if (off > 0.001) r.higher.push(`${key} at tick ${at.tick}: ${(off * 1000).toFixed(1)} mm higher, ${((at.y - TABLE.feltY) * 1000).toFixed(1)} mm over the felt`);
    }
  return r;
};

describe("a given-up card goes and lies clear of what stands on the felt (B8026, 4 ii)", () => {
  for (const seed of [2, 5, 9]) {
    for (const fromRow of [false, true, "pile"] as const) {
      const which = fromRow === "pile" ? "the player's five cards given up from the top of his highest stack, a die on the first one's way 80 mm short of its end" : fromRow ? "the player's five cards given up from his row" : "the hand as the preset plays it";
      it(`hand.whole, seed ${seed}, made-up hands, ${which}: no given-up card is over 1 mm in a thing at rest on the table on its way or where it lies, none steps over 60 mm in a tick, and each ends where the world has it`, () => {
        const r = readNight(seed, fromRow);
        const things = new Set(r.inside.map((s) => s.split(" in ")[1]!.split(" at ")[0]));
        console.log(
          `MEASURED hand.whole, seed ${seed}, made-up hands, ${which}: ${r.ways} given-up cards on their way over ${r.wayTicks} card-ticks; ${r.inside.length} card-ticks over 1 mm in a thing (${[...things].join(", ") || "none"}); deepest ${(r.deepest * 1000).toFixed(2)} mm${r.deepestIn ? " in " + r.deepestIn : ""}; longest step ${(r.longest * 1000).toFixed(2)} mm; highest over the felt ${(r.most * 1000).toFixed(1)} mm, most added over the straight way ${(r.lift * 1000).toFixed(1)} mm; not read: ${r.near} things a card lay under or against, ${r.nearIn} card-ticks in them; lying ${r.lyingTicks} card-ticks, ${r.lying.length} in a thing`,
        );
        expect(r.ways, "given-up cards read").toBeGreaterThan(2);
        expect(r.inside.slice(0, 8), "card-ticks in a thing on the way").toEqual([]);
        expect(r.over.slice(0, 8), "steps over 60 mm").toEqual([]);
        expect(r.notLanded.slice(0, 8), "cards not where the world has them when the way ends").toEqual([]);
        expect(r.lying.slice(0, 8), "lying cards in a thing").toEqual([]);
      });
    }
  }
});

// A CARD A HAND CARRIES IS NOT DRAWN UNDER THE FELT (the lead's B8026 item 4 (ii)). MEASURED as drawn on a
// trial join, night.first of seed 2, the three men built, Sal's gather at tick 8713 to 8728: his holds went
// 6.5 and 10.2 mm under the felt with Donnie's and Vince's rows in them, and the cards were drawn there
// (card.14 at 733.5 mm, card.22 at 729.8; the felt at 740): gone from the seat for 16 ticks. The giver here is
// made up: its hold dips 10 mm under where the card lay, half way through the carry.
describe("a card a hand carries is never drawn under the felt (B8026, 4 ii)", () => {
  const DIP_M = 0.01;
  const under: StepsGiver = (move) => {
    const touch = move.first + 2 + 4 * (move.nth % 5);
    const from = move.from;
    const to: Vec3 = [from[0] + (move.to[0] - from[0]) * 0.5, from[1], from[2] + (move.to[2] - from[2]) * 0.5];
    return {
      touch,
      letGo: touch + RIDE,
      holdAt: (tick) => {
        const u = Math.min(1, Math.max(0, (tick - touch) / RIDE));
        return [from[0] + (to[0] - from[0]) * u, from[1] - DIP_M * Math.sin(Math.PI * u), from[2] + (to[2] - from[2]) * u];
      },
    };
  };
  for (const seed of [2, 5]) {
    it(`hand.whole, seed ${seed}, made-up hands whose hold dips ${DIP_M * 1000} mm under where the card lay: no carried card is drawn lower than it lies on the felt there`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, under));
      const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world: World = night.engine.world;
      const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
      const low: string[] = [];
      let rides = 0;
      let lowest = 0;
      const cards = new Set<string>();
      for (let n = 0; n < ticks; n++) {
        night.engine.step(1);
        for (const t of world.things.list as Thing[]) {
          if (t.kind !== "card" || t.where === "away") continue;
          const d = drawnOnMove(world, t, world.tick);
          if (!d || d.part !== "rides" || d.hidden) continue;
          rides += 1;
          cards.add(t.id);
          const below = groundAt(d.p[0], d.p[2]).y + CARD.size[1] / 2 - d.p[1];
          if (below > lowest) lowest = below;
          if (below > 1e-6 && low.length < 8) low.push(`${t.id} at tick ${world.tick}: ${(below * 1000).toFixed(2)} mm under`);
        }
      }
      console.log(`MEASURED hand.whole, seed ${seed}, made-up hands that dip ${DIP_M * 1000} mm: ${rides} card-ticks of ${cards.size} cards carried by a hand; the lowest under where a card lies on the felt there ${(lowest * 1000).toFixed(2)} mm`);
      expect(cards.size, "cards carried by a hand that were read").toBeGreaterThan(10);
      expect(low, "carried cards drawn under the felt").toEqual([]);
    });
  }
});

/** Sal's two holds on his gather, made up to the measure written in the rows below. */
const HOLD_TICKS = 20;
const PULL_TICKS = 16;
const sweep: StepsGiver = (move) => {
  if (move.kind !== "gather") return madeUp(move);
  const touch = move.first + 2;
  const x = move.from[0] < 0 ? -0.142 : 0.142;
  return {
    touch,
    letGo: touch + HOLD_TICKS + PULL_TICKS,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch - HOLD_TICKS) / PULL_TICKS));
      const e = u * u * (3 - 2 * u);
      return [x, TABLE.feltY + 0.078 - 0.008 * e, -0.147 - 0.222 * e];
    },
  };
};

describe("a card that rides a hold that is not at it goes over what stands in its way (B8040, 3)", () => {
  // Sal's two holds on his gather as MEASURED on 0ba8e5fb (a probe, night.first of seed 2, tick 8692 on): at
  // (-142, 820, -146) and (142, 816, -147) mm at the touch, 76 to 80 mm over the felt and 53 to 581 mm from
  // the 28 cards; they stand 20 ticks and pull 222 mm to Sal in 16, 7 to 10 mm lower. Made up here to that
  // measure; every other move is the made-up hand's of the rows above.
  for (const seed of [2, 5, 9]) {
    it(`hand.whole, seed ${seed}, the dealer's two holds 78 mm over the felt and not at the cards: no gathered card is over ${INSIDE_M * 1000} mm in a thing at rest on the table while it rides or goes, and none steps over ${STEPS.stepMostM * 1000} mm in a tick`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, sweep));
      const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world: World = night.engine.world;
      const inside: string[] = [];
      const over: string[] = [];
      const nearOf = new Map<string, Set<string>>();
      const was = new Map<string, { p: Vec3; key: string }>();
      const cards = new Set<string>();
      let rides = 0;
      let goes = 0;
      let deepest = 0;
      let deepestIn = "";
      let highest = 0;
      let longest = 0;
      let ended = -1;
      for (let n = 0; n < 20000; n++) {
        night.engine.step(1);
        const tick = world.tick;
        for (const ev of world.game.happenings) if (ev.kind === "hand_ended" && ended < 0) ended = tick;
        const list = world.things.list as Thing[];
        for (const t of list) {
          if (t.kind !== "card" || t.data.mvKind !== "gather" || t.where === "away") { was.delete(t.id); continue; }
          const key = `${t.id}|${String(t.data.mvFirst)}`;
          const d = drawnOnMove(world, t, tick);
          if (!d || d.hidden) { was.delete(t.id); continue; }
          const p: Vec3 = [d.p[0], d.p[1], d.p[2]];
          if (!nearOf.has(key)) {
            // What stood too near where the card lay: it lay under or against that, and comes out as it lay.
            const near = new Set<string>();
            for (const g of list) if (g.kind !== "card" && stands(g) && tooNear(p, g)) near.add(g.id);
            nearOf.set(key, near);
          }
          const before = was.get(t.id);
          was.set(t.id, { p, key });
          if (d.part !== "rides" && d.part !== "goes") continue;
          if (before && before.key === key) {
            const step = Math.hypot(p[0] - before.p[0], p[1] - before.p[1], p[2] - before.p[2]);
            if (step > longest) longest = step;
            if (step > STEPS.stepMostM + 1e-9 && over.length < 8) over.push(`${key} at tick ${tick}: ${(step * 1000).toFixed(2)} mm`);
          }
          if (d.part === "rides") rides += 1;
          else goes += 1;
          cards.add(key);
          highest = Math.max(highest, p[1] - TABLE.feltY);
          const near = nearOf.get(key)!;
          const pts = pointsOf(p, d.q);
          for (const g of list) {
            if (g.kind === "card" || !stands(g) || near.has(g.id) || Math.hypot(g.p[0] - p[0], g.p[2] - p[2]) > 0.3) continue;
            const deep = deepIn(pts, g);
            if (deep > deepest) { deepest = deep; deepestIn = `${g.id} at tick ${tick} (${key}, it ${d.part})`; }
            if (deep > INSIDE_M) inside.push(`${key} in ${g.id} at tick ${tick}, it ${d.part}: ${(deep * 1000).toFixed(2)} mm`);
          }
        }
        if (ended >= 0 && tick >= ended + 180) break;
      }
      console.log(`MEASURED hand.whole, seed ${seed}, the dealer's holds not at the cards: ${cards.size} gathered cards, ${rides} card-ticks riding and ${goes} going; in a thing over ${INSIDE_M * 1000} mm: ${inside.length} card-ticks, the deepest ${(deepest * 1000).toFixed(2)} mm (${deepestIn || "none"}); the highest a card is drawn over the felt ${(highest * 1000).toFixed(1)} mm; the longest step ${(longest * 1000).toFixed(2)} mm`);
      expect(ended, "the hand ended").toBeGreaterThan(0);
      expect(cards.size, "gathered cards read").toBeGreaterThan(10);
      expect(inside.slice(0, 12), `gathered cards in a thing (${inside.length} card-ticks)`).toEqual([]);
      expect(over, "steps over the most").toEqual([]);
    });
  }
});

describe("a card that rides a hold is lifted only for a thing its outline comes over (B8040, 2)", () => {
  // MEASURED on 849624d2, night.first of seed 2 with the three men built, as drawn (a probe, not in the repo):
  // card.20 lay at Donnie's fifth place (255, -51 mm) at the gather, his pile of banded stacks beside it and
  // not under it. From the touch it rose where it lay, 25 mm a tick, to 130.2 mm over the felt at tick 69962,
  // hung there 14 ticks until the hold pulled, and came down as it went away from the pile. The card was
  // asked at 35 places and the thing's outline grown 12 mm for the places between.
  const CLEAR_M = 0.004;
  const UP_M_PER_TICK = 0.025;
  for (const seed of [2, 5, 9]) {
    it(`hand.whole, seed ${seed}, the dealer's two holds not at the cards: no gathered card that rides is over 1 mm higher than ${CLEAR_M * 1000} mm over the top of a thing its outline comes within ${OVER_M * 1000} mm of on its way, less ${UP_M_PER_TICK * 1000} mm for each tick from there`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, sweep));
      const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
      const world: World = night.engine.world;
      const ways = new Map<string, { tick: number; y: number; lift: number; rides: boolean; over: number }[]>();
      let ended = -1;
      for (let n = 0; n < 20000; n++) {
        night.engine.step(1);
        const tick = world.tick;
        for (const ev of world.game.happenings) if (ev.kind === "hand_ended" && ended < 0) ended = tick;
        const list = world.things.list as Thing[];
        for (const t of list) {
          if (t.kind !== "card" || t.data.mvKind !== "gather" || t.where === "away") continue;
          const d = drawnOnMove(world, t, tick);
          if (!d || d.hidden || (d.part !== "rides" && d.part !== "goes")) continue;
          const key = `${t.id}|${String(t.data.mvFirst)}`;
          let over = -Infinity;
          for (const g of list) {
            if (g.kind === "card" || !stands(g)) continue;
            const top = g.p[1] + halfOf(g) + CLEAR_M + CARD.size[1] / 2;
            if (top > over && comesOver(d.p, d.q, g)) over = top;
          }
          const way = ways.get(key) ?? [];
          ways.set(key, way);
          way.push({ tick, y: d.p[1], lift: typeof d.lift === "number" ? d.lift : 0, rides: d.part === "rides", over });
        }
        if (ended >= 0 && tick >= ended + 180) break;
      }
      const tooHigh: string[] = [];
      let rides = 0;
      let lifted = 0;
      let most = 0;
      let highest = 0;
      for (const [key, way] of ways) {
        for (const at of way) {
          if (!at.rides) continue;
          rides++;
          if (!(at.lift > 0.001)) continue;
          lifted++;
          highest = Math.max(highest, at.y - TABLE.feltY);
          let may = at.y - at.lift;
          for (const o of way) may = Math.max(may, o.over - UP_M_PER_TICK * Math.abs(o.tick - at.tick));
          const off = at.y - may;
          if (off > most) most = off;
          if (off > 0.001) tooHigh.push(`${key} at tick ${at.tick}: ${(off * 1000).toFixed(1)} mm higher, ${((at.y - TABLE.feltY) * 1000).toFixed(1)} mm over the felt`);
        }
      }
      console.log(`MEASURED hand.whole, seed ${seed}, the dealer's holds not at the cards: ${ways.size} gathered cards, ${rides} card-ticks riding, ${lifted} of them lifted over 1 mm, the highest ${(highest * 1000).toFixed(1)} mm over the felt; ${tooHigh.length} card-ticks over 1 mm higher than what the card comes over, the most ${(most * 1000).toFixed(1)} mm. Headset: UNKNOWN.`);
      expect(ended, "the hand ended").toBeGreaterThan(0);
      expect(ways.size, "gathered cards read").toBeGreaterThan(10);
      expect(tooHigh.slice(0, 8), `card-ticks higher than what the card comes over (${tooHigh.length})`).toEqual([]);
    });
  }
});

describe("a given-up card is lifted only for a thing its outline comes over (B8040, 2)", () => {
  // MEASURED on 90867ef1, night.first of seed 2 with the three men built, as drawn (a probe, not in the repo):
  // card.1, given up from the player's fifth place (148, 418 mm) at tick 12569, slid to the discards along
  // x = 148 mm. His glass stood at (238, 328 mm), its side 19.5 mm clear of the card's as it passed. The card
  // rose 25 mm a tick to 89.0 mm over the felt, level with the glass's top and beside it, and came down by
  // tick 12586. The card was asked by the widest it is on its whole way (it turns 17 degrees by the end) and
  // the 4 mm of room was counted twice.
  for (const seed of [2, 5, 9]) {
    for (const fromRow of [false, true] as const) {
      const which = fromRow ? "the player's five cards given up from his row" : "the hand as the preset plays it";
      it(`hand.whole, seed ${seed}, made-up hands, ${which}: no given-up card on its way is over 1 mm higher than 4 mm over the top of the highest thing its outline comes within ${OVER_M * 1000} mm of on that way`, () => {
        const r = readNight(seed, fromRow);
        console.log(`MEASURED hand.whole, seed ${seed}, made-up hands, ${which}: ${r.ways} given-up cards on their way, ${r.lifted} card-ticks lifted over 1 mm, the highest ${(r.most * 1000).toFixed(1)} mm over the felt; ${r.higher.length} card-ticks over 1 mm higher than what the card comes over, the most ${(r.highest * 1000).toFixed(1)} mm. Headset: UNKNOWN.`);
        expect(r.ways, "given-up cards read").toBeGreaterThan(2);
        expect(r.higher.slice(0, 8), `card-ticks higher than what the card comes over (${r.higher.length})`).toEqual([]);
      });
    }
  }
});
