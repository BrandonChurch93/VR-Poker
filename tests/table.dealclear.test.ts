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
//   3. each is at its landing place when its way ends.
// Ticks are asserted; nothing is timed. MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { STEPS, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { kindOf, qTurn, qUnit } from "../src/scenes/table/kinds";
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

interface Read { ways: number; goingTicks: number; inside: string[]; deepest: number; deepestIn: string; longest: number; over: string[]; notLanded: string[]; lift: number; high: number }
const readNight = (seed: number): Read => {
  for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
  const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
  const world: World = night.engine.world;
  const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
  const r: Read = { ways: 0, goingTicks: 0, inside: [], deepest: 0, deepestIn: "", longest: 0, over: [], notLanded: [], lift: 0, high: 0 };
  const was = new Map<string, { p: Vec3; key: string; part: string }>();
  const seen = new Set<string>();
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
      was.set(t.id, { p: [d.p[0], d.p[1], d.p[2]], key, part: d.part });
      if (d.part !== "goes") continue;
      if (!seen.has(key)) { seen.add(key); r.ways++; }
      r.goingTicks++;
      const pts = pointsOf(d.p, d.q);
      for (const g of list) {
        if (!atRest(g) || Math.hypot(g.p[0] - d.p[0], g.p[2] - d.p[2]) > 0.3) continue;
        const deep = deepIn(pts, g);
        if (deep > r.deepest) { r.deepest = deep; r.deepestIn = `${g.id} at tick ${tick} (${key})`; }
        if (deep > INSIDE_M) r.inside.push(`${key} in ${g.id} at tick ${tick}: ${(deep * 1000).toFixed(2)} mm`);
      }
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
