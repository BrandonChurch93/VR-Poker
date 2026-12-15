// THE MEASURES OF A RENDER (src/sound/testing/peaks.mjs): where the true peak stands over a line, the
// loudness with and without the standard's gate, and what `npm run sound:takepeak` faults (the
// manager's call M41, points 3 and 4; the lead's ruling of 2:32 PM MT, Dec 2, 2026).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { limiterCeilingDb, TUNING } from "../src/sound/tuning";
// @ts-expect-error a plain script of node, with no types of its own
import { integratedLufs, truePeakDb } from "../tools/lib/mixer.mjs";
// @ts-expect-error a plain script of node, with no types of its own
import { gateRead, partOf, takepeakVerdict, truePeakPlaces } from "../src/sound/testing/peaks.mjs";

const RATE = 48000;
/** A tone whose highest point falls between two samples: a quarter of the rate, 45 degrees off. */
const between = (level: number, from: number, frames: number, total: number): Float32Array => {
  const x = new Float32Array(total);
  for (let i = from; i < from + frames; i++) x[i] = level * Math.sin((Math.PI / 2) * i + Math.PI / 4);
  return x;
};

describe("truePeakPlaces: every place over a line, as the mixer's own measure reads it", () => {
  it("reads the same true peak as the mixer's truePeakDb", () => {
    const x = between(0.95, 1000, 4000, RATE);
    const p = truePeakPlaces([x], -1, RATE);
    expect(p.truePeakDb).toBeCloseTo(truePeakDb([x]), 9);
  });
  it("finds a peak that no sample shows: the samples stand under the line, the points between them over it", () => {
    // Every sample is 0.95 * sin(45 degrees) = 0.672 (-3.45 dB); the wave itself reaches 0.95 (-0.45 dB).
    const x = between(0.95, 1000, 4000, RATE);
    const p = truePeakPlaces([x], -1, RATE);
    expect(p.samplesOver).toBe(0);
    expect(p.pointsOver).toBeGreaterThan(0);
    expect(p.places).toHaveLength(1);
    expect(p.places[0].between).toBe(true);
    expect(p.places[0].samples).toBe(0);
    expect(p.places[0].firstFrame).toBeGreaterThanOrEqual(1000 - 6);
    expect(p.places[0].lastFrame).toBeLessThanOrEqual(5000 + 6);
    expect(p.places[0].topDb).toBeGreaterThan(-1);
    expect(p.places[0].topDb).toBeLessThan(-0.3);
  });
  it("two stretches 50 ms or more apart are two places, and the ear of the highest point is named", () => {
    const left = between(0.95, 1000, 480, RATE);
    const right = between(0.99, 1000 + 480 + 2400 + 100, 480, RATE);
    const p = truePeakPlaces([left, right], -1, RATE, 0.05);
    expect(p.places).toHaveLength(2);
    expect(p.places.map((w: { ear: number }) => w.ear)).toEqual([0, 1]);
    expect(p.places[1].topDb).toBeGreaterThan(p.places[0].topDb);
  });
  it("nothing over the line: no place, and the true peak is still read", () => {
    const x = between(0.5, 1000, 4000, RATE);
    const p = truePeakPlaces([x], -1, RATE);
    expect(p.places).toEqual([]);
    expect(p.pointsOver).toBe(0);
    expect(p.truePeakDb).toBeCloseTo(truePeakDb([x]), 9);
  });
});

describe("gateRead: the loudness with the standard's gate and with none", () => {
  /** A 1000 Hz tone at `level` over [from, to) seconds of a render of `seconds`. */
  const tone = (stretches: [number, number, number][], seconds: number): Float32Array => {
    const x = new Float32Array(seconds * RATE);
    for (const [from, to, level] of stretches) for (let i = from * RATE; i < to * RATE; i++) x[i] = level * Math.sin((2 * Math.PI * 1000 * i) / RATE);
    return x;
  };
  it("its gated number is the mixer's own integratedLufs", () => {
    const x = tone([[0, 10, 0.2], [10, 20, 0.02]], 20);
    expect(gateRead([x]).gatedLufs).toBeCloseTo(integratedLufs([x]), 9);
  });
  it("A QUIET PART MADE QUIETER CAN MAKE THE GATED NUMBER LOUDER: it falls under the gate, and the mean is of the loud blocks alone", () => {
    // Half loud, half quiet. First the quiet half stands 8 dB under the loud one: over the gate, counted.
    const before = gateRead([tone([[0, 10, 0.2], [10, 20, 0.2 * Math.pow(10, -8 / 20)]], 20)]);
    // Then it is turned down by 6 dB more: under the gate (10 under the mean of all), dropped.
    const after = gateRead([tone([[0, 10, 0.2], [10, 20, 0.2 * Math.pow(10, -14 / 20)]], 20)]);
    expect(after.dropped).toBeGreaterThan(before.dropped);
    expect(after.gatedLufs).toBeGreaterThan(before.gatedLufs + 1); // louder with the gate
    expect(after.noGateLufs).toBeLessThan(before.noGateLufs); // quieter with no gate
    expect(after.blocks).toBe(before.blocks);
  });
});

describe("takepeakVerdict: what `npm run sound:takepeak` faults (M41, points 3 and 4)", () => {
  const takeMaxDb = config.mix.truePeakMaxDb;
  const page = (truePeak: number, topSample: number) => takepeakVerdict({ guard: true, truePeakDb: truePeak, topSampleDb: topSample, takeMaxDb, pageTruePeakMaxDb: TUNING.pageTruePeakMaxDb, hairDb: TUNING.pageSampleHairDb });
  // B8041 (2)(b), Dec 15, 2026: the page's true peak is held to the kit's -1.0 dB too ("mend to the kit"); it was -0.1 dB
  // (M41, point 3), with `expect(TUNING.guardCeilingDb).toBeLessThanOrEqual(TUNING.pageTruePeakMaxDb)` beside it. The fixed
  // curve's own ceiling (-0.8 dB) is the last stop behind the limiter and is over the kit's number; what holds the page
  // to -1.0 dB is the limiter's ceiling, which stands under it.
  it("the numbers it is held by are the kit's: -1.0 dB for the take, the sample and the page's true peak; the limiter's ceiling stands under it", () => {
    expect(takeMaxDb).toBe(-1);
    expect(TUNING.pageTruePeakMaxDb).toBe(takeMaxDb);
    expect(TUNING.limiterUnderDb).toBeGreaterThan(0);
    expect(limiterCeilingDb(takeMaxDb)).toBeLessThan(TUNING.pageTruePeakMaxDb);
    // The hair is named: no more than a hundred-thousandth of a decibel.
    expect(TUNING.pageSampleHairDb).toBeLessThanOrEqual(0.00001);
  });
  // Until B8041 (2)(b) these three were no fault under the page's -0.1 dB: main 02c76266 and join 31's tree 8f7401b2
  // (`expect(page(-0.8714, -1.0).exit).toBe(0)`, `expect(page(-0.8153, -0.999999).exit).toBe(0)`), and the top of Dec 15.
  it("THE REVIEW HAND, seed 27, with the page's guard as it was is a fault by the kit's number: main 02c76266 (MEASURED -0.8714 dB), join 31's tree 8f7401b2 (-0.8153 dB) and the top of Dec 15, 2026 (-0.77 dB)", () => {
    const main = page(-0.8714, -1.0);
    expect(main.exit).toBe(1);
    expect(main.overTakeDb).toBeCloseTo(0.1286, 4);
    const join31 = page(-0.8153, -0.999999);
    expect(join31.exit).toBe(1);
    expect(join31.hair).toBe(true); // B199: counted and named, no fault of its own
    expect(join31.faults.length).toBe(1);
    expect(page(-0.77, -1.0).exit).toBe(1);
  });
  it("a true peak over -1.0 dB with the page's guard is a fault (point 3, the number B8041 (2)(b)'s)", () => {
    expect(page(-1.0, -1.2).exit).toBe(0);
    const v = page(-0.99, -1.2);
    expect(v.exit).toBe(1);
    expect(v.faults.join(" ")).toContain("M41 point 3");
  });
  it("a sample over -1.0 dB by more than the hair with the page's guard is a fault (point 4)", () => {
    expect(page(-1.1, -1.0).hair).toBe(false);
    expect(page(-1.1, -1.0 + TUNING.pageSampleHairDb / 2).exit).toBe(0);
    const v = page(-1.1, -0.999);
    expect(v.exit).toBe(1);
    expect(v.faults.join(" ")).toContain("M41 point 4");
  });
  it("with any other guard it faults as it always did: a true peak over mix.truePeakMaxDb", () => {
    for (const guard of [false, "curve", "limiter"]) {
      const v = (truePeak: number) => takepeakVerdict({ guard, truePeakDb: truePeak, topSampleDb: truePeak, takeMaxDb, pageTruePeakMaxDb: TUNING.pageTruePeakMaxDb, hairDb: TUNING.pageSampleHairDb });
      expect(v(-0.87).exit).toBe(1);
      expect(v(-1.0).exit).toBe(0);
      expect(v(-1.01).exit).toBe(0);
    }
  });
});

describe("partOf: which part of the mix a row is", () => {
  it("a line is a voice; music, the static and the tape are the radio; bed.* a bed; fan.* the fan; the rest one-shots", () => {
    const part = (id: string, kind = "sound") => partOf({ id, kind });
    expect(part("A6.11", "line")).toBe("voice");
    expect(part("radio.niles_blues", "music")).toBe("radio");
    expect(part("bed.radio_static")).toBe("radio");
    expect(part("tape.hiss")).toBe("radio");
    expect(part("bed.room_tone")).toBe("bed");
    expect(part("fan.tick")).toBe("fan");
    expect(part("cards.deal")).toBe("one-shot");
  });
});
