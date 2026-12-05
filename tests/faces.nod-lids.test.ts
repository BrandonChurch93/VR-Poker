// B718 (a): downward head pitch carries the upper lids down with the nod dip,
// clamped and combined via Math.max with regular blinks and laugh lids.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { faceAt } from "../src/faces/face";
import { HEAD_NUMBERS_STATED, blinkAt } from "../src/faces/live";
import type { Accent, Performance } from "../src/faces/types";

const MEN: ManName[] = ["Sal", "Vince", "Donnie"];

const makeWorld = (man: ManName, lineStart: number, lineEnd: number) => {
  const w = emptyWorld(config, 42);
  w.men[man].lineId = "NOD.TEST";
  w.men[man].lastLineId = "NOD.TEST";
  w.men[man].lineSince = lineStart;
  w.men[man].lineUntil = lineEnd;
  w.talk.speaking = [
    { lineId: "NOD.TEST", speaker: man, what: "line", startTick: lineStart, endTick: lineEnd, cutTick: null, momentId: null },
  ];
  return w;
};

const makePerf = (man: ManName, accents: Accent[]): Performance => ({
  v: 1,
  id: "NOD.TEST",
  man,
  kind: "line",
  silent: false,
  seconds: 2,
  hz: 30,
  frames: 60,
  timing: { from: "test", checked: true },
  curves: {
    jawOpen: 0,
    eyeBlinkLeft: 0,
    eyeBlinkRight: 0,
  },
  words: [],
  marks: [],
  steps: { hz: 15, per: 2, picks: [] },
  accents,
  mood: [],
  looks: [],
});

const findCalmTick = (man: ManName, start = 600): number => {
  const w = emptyWorld(config, 42);
  for (let t = start; t < start + 600; t += 4) {
    let anyBlink = false;
    for (let k = t; k < t + 4; k++) if (blinkAt(w, man, k, config) > 0) anyBlink = true;
    if (!anyBlink) return t;
  }
  throw new Error(`no calm tick for ${man}`);
};

const findBlinkPeakTick = (man: ManName, start = 600): number => {
  const w = emptyWorld(config, 42);
  for (let t = start; t < start + 1200; t++) {
    if (blinkAt(w, man, t, config) >= 0.99) return t;
  }
  throw new Error(`no blink peak for ${man}`);
};

describe("B718 (a): downward head pitch carries upper lids during a nod", () => {
  it("lids drop proportionally with downward pitch on a nod and clamp below full shut", () => {
    for (const man of MEN) {
      const tPeak = findCalmTick(man, 600);
      const start = tPeak - 30; // frame 15 at 30 Hz (0.5 s into line)
      const end = start + 120;
      const w = makeWorld(man, start, end);

      const small = faceAt({
        man,
        world: w,
        tick: tPeak,
        config,
        stepped: false,
        performance: makePerf(man, [{ frame: 15, kind: "nod", amount: 6, rise: 4, fall: 6 }]),
      });
      const big = faceAt({
        man,
        world: w,
        tick: tPeak,
        config,
        stepped: false,
        performance: makePerf(man, [{ frame: 15, kind: "nod", amount: 14, rise: 4, fall: 6 }]),
      });
      const huge = faceAt({
        man,
        world: w,
        tick: tPeak,
        config,
        stepped: false,
        performance: makePerf(man, [{ frame: 15, kind: "nod", amount: 45, rise: 4, fall: 6 }]),
      });

      expect(small.head.pitch).toBeGreaterThan(0);
      expect(big.head.pitch).toBeGreaterThan(small.head.pitch);
      expect(small.shapes.eyeBlinkLeft).toBeGreaterThan(0.05);
      expect(small.shapes.eyeBlinkRight).toBeGreaterThan(0.05);
      expect(big.shapes.eyeBlinkLeft).toBeGreaterThan(small.shapes.eyeBlinkLeft);
      expect(big.shapes.eyeBlinkRight).toBeGreaterThan(small.shapes.eyeBlinkRight);
      // Clamped at 0.35 * blinkShutAt even for an extreme downward pitch.
      expect(huge.shapes.eyeBlinkLeft).toBeCloseTo(0.35 * HEAD_NUMBERS_STATED.blinkShutAt.left, 5);
      expect(huge.shapes.eyeBlinkRight).toBeCloseTo(0.35 * HEAD_NUMBERS_STATED.blinkShutAt.right, 5);
    }
  });

  it("nothing changes at pitch 0 or upward pitch (lift accent)", () => {
    for (const man of MEN) {
      const tPeak = findCalmTick(man, 600);
      const start = tPeak - 30;
      const end = start + 120;
      const w = makeWorld(man, start, end);

      const flat = faceAt({
        man,
        world: w,
        tick: tPeak,
        config,
        stepped: false,
        performance: makePerf(man, []),
      });
      const lift = faceAt({
        man,
        world: w,
        tick: tPeak,
        config,
        stepped: false,
        performance: makePerf(man, [{ frame: 15, kind: "lift", amount: 12, rise: 4, fall: 6 }]),
      });

      expect(flat.head.pitch).toBe(0);
      expect(lift.head.pitch).toBeLessThan(0);
      expect(flat.shapes.eyeBlinkLeft).toBe(0);
      expect(flat.shapes.eyeBlinkRight).toBe(0);
      expect(lift.shapes.eyeBlinkLeft).toBe(0);
      expect(lift.shapes.eyeBlinkRight).toBe(0);
    }
  });

  it("a blink during a nod still closes fully", () => {
    for (const man of MEN) {
      const tBlink = findBlinkPeakTick(man, 600);
      const start = tBlink - 30;
      const end = start + 120;
      const w = makeWorld(man, start, end);

      const f = faceAt({
        man,
        world: w,
        tick: tBlink,
        config,
        stepped: false,
        performance: makePerf(man, [{ frame: 15, kind: "nod", amount: 12, rise: 4, fall: 6 }]),
      });

      expect(f.blink).toBeGreaterThanOrEqual(0.99);
      expect(f.head.pitch).toBeGreaterThan(0);
      expect(f.shapes.eyeBlinkLeft).toBeCloseTo(HEAD_NUMBERS_STATED.blinkShutAt.left, 2);
      expect(f.shapes.eyeBlinkRight).toBeCloseTo(HEAD_NUMBERS_STATED.blinkShutAt.right, 2);
    }
  });
});
