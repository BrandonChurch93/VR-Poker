// A THING MOVES WHEN THE HAND THAT MOVES IT IS AT IT, ON MORE SEEDS (the lead's B5949 (1), Dec 10, 2026: "write a
// second row in a file of its own ... that reads seeds 10, 11 and 15 against the same 60 mm, not skipped and
// not marked").
//
// tests/table.handsteps.test.ts reads hand.whole on the seeds 2, 5 and 9 with a made-up giver of steps. That
// file is not changed. This one reads the seeds 10, 11 and 15 the same way: its giver, its reader and its four
// bars are that file's own, line for line (its lines 23 to 48 and 132 to 218 on 3d532969), with one thing
// added: each move with a step over 60 mm is named with its numbers, so a red row says which.
//
// Why these seeds (MEASURED on bfa3d3fa and on 3d532969 by a probe over seeds 1 to 16): a card that was in a
// man's hand when its move was said comes down to the move's start evenly between the tick his action is
// written and the touch. On these three nights too few ticks are left for the way: seed 10 and seed 11, a
// discard of Donnie's, 310.8 mm in 5 ticks, 62.2 mm a tick; seed 15, two cards of Sal's gather, 641.2 mm in 10
// ticks, 64.1 mm, and 61.4 mm.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { STEPS, forgetNoSteps, noSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";

const clock = clockNumbers();
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const SEEDS = [10, 11, 15];
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The made-up giver: the hand is at the thing some ticks after the move's first tick, later for each next thing, and carries it half the way, a little above. */
const RIDE = 16;
const madeUp: StepsGiver = (move) => {
  const touch = move.first + 8 + 4 * (move.nth % 8);
  const from = move.from;
  const to = move.to;
  return {
    touch,
    letGo: touch + RIDE,
    holdAt: (tick) => {
      const u = Math.min(1, Math.max(0, (tick - touch) / RIDE));
      return [from[0] + (to[0] - from[0]) * 0.5 * u, from[1] + 0.02 + 0.05 * u, from[2] + (to[2] - from[2]) * 0.5 * u];
    },
  };
};

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

interface Read {
  moves: number;
  byKind: Record<string, number>;
  leftEarly: number;
  farAtTouch: number;
  farthestAtTouchMm: number;
  over60: number;
  longestStepMm: number;
  longestIs: string;
  /** A thing whose next move began before the one before had landed as drawn, and the step that made. */
  overtaken: number;
  overtakenOver60: number;
  /** Moves of a man's hand that had no steps (none here: the made-up giver answers every one). */
  noSteps: Record<string, number>;
  /** Each move with a step over 60 mm, by its first such step: the one thing this copy of the reader adds. */
  overs: string[];
}

/** Plays hand.whole of a seed with the made-up giver for the three men and reads every stamped move as it is drawn, tick by tick. */
const readNight = (seed: number): Read => {
  const night = startNight({ preset: "hand.whole", seed, mode: "capture" });
  const world = night.engine.world;
  const ticks = Math.round(gamePresets["hand.whole"].seconds * clock.tickHz);
  const r: Read = { moves: 0, byKind: {}, leftEarly: 0, farAtTouch: 0, farthestAtTouchMm: 0, over60: 0, longestStepMm: 0, longestIs: "", overtaken: 0, overtakenOver60: 0, noSteps: {}, overs: [] };
  /** Per thing: the stamp it was last seen with, where it was drawn a tick ago, and whether that move had landed as drawn. */
  const seen = new Map<string, { first: number; at: Vec3 | null; landed: boolean; early: boolean; far: boolean; over: boolean; fromMost: number }>();
  for (let n = 0; n < ticks; n++) {
    night.engine.step(1);
    const tick = world.tick;
    for (const t of world.things.list as Thing[]) {
      if (typeof t.data.mvSeat !== "string" || t.where === "away") continue;
      const on = stepsOnMove(world.things.list, t);
      const drawn = drawnOnMove(world, t, tick);
      const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
      const first = Number(t.data.mvFirst);
      let s = seen.get(t.id);
      if (!s || s.first !== first) {
        // A new move of this thing. Was the one before still on its way as drawn?
        if (s && !s.landed) {
          r.overtaken++;
          if (s.at && at && far(s.at, at) > STEPS.stepMostM + 1e-9) r.overtakenOver60++;
        }
        // How far from the move's start it may be before the touch: nothing, but for a card that comes down from his hand.
        s = { first, at: null, landed: false, early: false, far: false, over: false, fromMost: t.kind === "card" && typeof t.data.fanDx === "number" ? Infinity : 0 };
        seen.set(t.id, s);
        r.moves++;
        const kind = `${t.data.mvSeat} ${t.data.mvKind} ${t.kind}`;
        r.byKind[kind] = (r.byKind[kind] ?? 0) + 1;
      }
      if (on && !s.landed) {
        const from = on.move.from;
        // Nothing leaves before the hand is at it.
        if (tick < on.steps.touch && at) {
          const d = far(at, from);
          if (d > s.fromMost + 1e-9 && !s.early) {
            s.early = true;
            r.leftEarly++;
          }
          s.fromMost = Math.min(s.fromMost, d);
        }
        // At the touch the thing is within 30 mm of the hold.
        if (tick === on.steps.touch && at) {
          const d = far(at, on.steps.holdAt(tick));
          r.farthestAtTouchMm = Math.max(r.farthestAtTouchMm, d * 1000);
          if (d > STEPS.touchMostM + 1e-9 && !s.far) {
            s.far = true;
            r.farAtTouch++;
          }
        }
      }
      // No step over 60 mm in a tick, from the move's first tick to the tick after it has landed as drawn.
      if (s.at && at && !s.landed) {
        const step = far(s.at, at);
        if (step * 1000 > r.longestStepMm) {
          r.longestStepMm = step * 1000;
          r.longestIs = `${t.id}, ${t.data.mvSeat} ${t.data.mvKind}, tick ${tick}, ${drawn ? drawn.part : "as the world has it"}`;
        }
        if (step > STEPS.stepMostM + 1e-9 && !s.over) {
          s.over = true;
          r.over60++;
          r.overs.push(`${t.id}, ${t.data.mvSeat} ${t.data.mvKind}, place ${Number(t.data.mvNth) + 1} of ${t.data.mvOf}: ${(step * 1000).toFixed(1)} mm at tick ${tick}, ${drawn ? drawn.part : "as the world has it"}; the move's first tick ${first}, his action written ${t.data.mvKnown}, the touch ${on ? on.steps.touch : "none"}`);
        }
      }
      if (!drawn && !t.data.path) s.landed = true;
      s.at = at;
    }
  }
  r.noSteps = Object.fromEntries(noSteps);
  return r;
};

describe("hand.whole with a made-up giver for the three men, the seeds 10, 11 and 15: every move of chips or cards by a man's hand, as drawn (B5949, 1)", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: nothing leaves before the hand is at it; within 30 mm of the hold at the touch; no step over 60 mm in a tick`, () => {
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      const r = readNight(seed);
      console.log(`Hand steps, MEASURED (hand.whole, seed ${seed}, made-up giver): ${r.moves} moves ${JSON.stringify(r.byKind)}; left early ${r.leftEarly}; over 30 mm at the touch ${r.farAtTouch} (farthest ${r.farthestAtTouchMm.toFixed(1)} mm); over 60 mm in a tick ${r.over60} (longest ${r.longestStepMm.toFixed(1)} mm: ${r.longestIs}); a move begun before the one before had landed ${r.overtaken}, of them a step over 60 mm ${r.overtakenOver60}; no steps ${JSON.stringify(r.noSteps)}.${r.overs.length ? ` The moves over 60 mm: ${r.overs.join("; ")}.` : ""}`);
      expect(r.moves).toBeGreaterThan(40);
      expect(r.leftEarly).toBe(0);
      expect(r.farAtTouch).toBe(0);
      expect(r.over60, `the moves with a step over 60 mm: ${r.overs.join("; ")}`).toBe(0);
      expect(r.noSteps).toEqual({});
    });
  }
});

// SEED 21, A ROW OF ITS OWN BESIDE THE STANDING LIST (the lead's B6033 (6), Dec 10, 2026). The list above
// (seeds 10, 11 and 15) is not changed and no bar is moved: the same giver, the same reader and the same four
// bars, read on one more night. Seed 21 is not of the 16 seeds the first probe read; on it one move read
// 62.2 mm in a tick (MEASURED Dec 10 by a probe with this reader). If the row is red it names the move.
describe("hand.whole with a made-up giver for the three men, seed 21, a row of its own beside the standing list (B6033, 6)", () => {
  it("seed 21: nothing leaves before the hand is at it; within 30 mm of the hold at the touch; no step over 60 mm in a tick", () => {
    const seed = 21;
    for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
    const r = readNight(seed);
    console.log(`Hand steps, MEASURED (hand.whole, seed ${seed}, made-up giver): ${r.moves} moves ${JSON.stringify(r.byKind)}; left early ${r.leftEarly}; over 30 mm at the touch ${r.farAtTouch} (farthest ${r.farthestAtTouchMm.toFixed(1)} mm); over 60 mm in a tick ${r.over60} (longest ${r.longestStepMm.toFixed(1)} mm: ${r.longestIs}); a move begun before the one before had landed ${r.overtaken}, of them a step over 60 mm ${r.overtakenOver60}; no steps ${JSON.stringify(r.noSteps)}.${r.overs.length ? ` The moves over 60 mm: ${r.overs.join("; ")}.` : ""}`);
    expect(r.moves).toBeGreaterThan(40);
    expect(r.leftEarly).toBe(0);
    expect(r.farAtTouch).toBe(0);
    expect(r.over60, `the moves with a step over 60 mm: ${r.overs.join("; ")}`).toBe(0);
    expect(r.noSteps).toEqual({});
  });
});
