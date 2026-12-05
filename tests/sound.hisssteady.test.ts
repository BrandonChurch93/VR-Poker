import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the pipeline
import { HISS_BAND, STEADY, sharpBand, steadyLevel } from "../pipeline/sound/hisssteady.mjs";

// A made-up hiss: even noise from a fixed seed, with or without a few loud slices laid in it.
const RATE = 48000;
const noise = (seconds: number, level: number, seed = 7) => {
  let s = seed;
  const out = new Float32Array(Math.round(seconds * RATE));
  for (let i = 0; i < out.length; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    out[i] = (s / 2 ** 31 - 1) * level;
  }
  return out;
};
const withEvents = (x: Float32Array, slices: number[], gain: number) => {
  const out = Float32Array.from(x);
  const size = RATE * STEADY.sliceSeconds;
  for (const s of slices) for (let i = s * size; i < (s + 1) * size; i++) out[i] *= gain;
  return out;
};

describe("the steady level of a hiss, apart from its loud events (the manager's call M86)", () => {
  const even = noise(4, 0.005);
  const loud = withEvents(even, [100, 101, 250], 10 ** (30 / 20));

  it("counts the slices more than 10 dB over the middle slice, and says where they lie and how far the loudest stands", () => {
    const r = steadyLevel(loud, RATE);
    expect(r.overCount).toBe(3);
    expect(r.overFromSeconds).toBeCloseTo(1.0, 6);
    expect(r.overToSeconds).toBeCloseTo(2.51, 6);
    expect(r.loudestOverDb).toBeGreaterThan(29);
    expect(r.loudestOverDb).toBeLessThan(31);
  });

  it("the loud events move the whole file's level and not the steady level", () => {
    const a = steadyLevel(even, RATE);
    const b = steadyLevel(loud, RATE);
    expect(a.overCount).toBe(0);
    expect(b.wholeDb - a.wholeDb).toBeGreaterThan(5);
    expect(Math.abs(b.middleDb - a.middleDb)).toBeLessThan(0.05);
    expect(Math.abs(b.withoutDb - a.wholeDb)).toBeLessThan(0.05);
    expect(a.withoutDb).toBeCloseTo(a.wholeDb, 6);
  });

  it("the sharp band leaves a tone inside the band as it is and takes out one outside it", () => {
    const tone = (hz: number) => Float32Array.from({ length: RATE }, (_, i) => 0.1 * Math.sin((2 * Math.PI * hz * i) / RATE));
    const level = (x: Float32Array) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length);
    expect(level(sharpBand(tone(1000), HISS_BAND, RATE)) / level(tone(1000))).toBeGreaterThan(0.98);
    expect(level(sharpBand(tone(15000), HISS_BAND, RATE)) / level(tone(15000))).toBeLessThan(0.02);
    expect(level(sharpBand(tone(30), HISS_BAND, RATE)) / level(tone(30))).toBeLessThan(0.02);
  });
});
