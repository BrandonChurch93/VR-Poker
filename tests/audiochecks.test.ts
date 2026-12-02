// The checks that need no ears (kit/12-SOUND.md, section 6), on signals made here by arithmetic.
// Nothing is bought, nothing is decoded and nothing waits: every signal is built sample by sample.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper shared with the tools
import { FULL_SCALE, checkBasics, checkLoop, checkOne, checkPerf, checkSound, clipRuns, cutPerf, db, peak, soundingParts } from "../tools/lib/audiochecks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const checks = JSON.parse(readFileSync(join(root, "config", "showcase.json"), "utf8")).elevenlabs.checks;
const rate = 48000;
type Line = { name: string; pass: boolean; detail: string };
const passed = (lines: Line[], name: string) => lines.find((l) => l.name === name)?.pass;

const silence = (seconds: number) => new Float32Array(Math.round(seconds * rate));
const tone = (seconds: number, hz = 440, level = 0.5) => {
  const out = silence(seconds);
  for (let i = 0; i < out.length; i++) out[i] = level * Math.sin((2 * Math.PI * hz * i) / rate);
  return out;
};
/** Short ticks at the given seconds inside a quiet file. */
const ticks = (seconds: number, at: number[], tickSeconds = 0.05) => {
  const out = silence(seconds);
  for (const t of at) {
    const start = Math.round(t * rate);
    const n = Math.round(tickSeconds * rate);
    for (let i = 0; i < n && start + i < out.length; i++) out[start + i] = 0.6 * Math.sin((2 * Math.PI * 2000 * i) / rate) * (1 - i / n);
  }
  return out;
};

describe("the basics every take is checked for", () => {
  it("passes a plain tone of the row's length", () => {
    const lines = checkBasics(tone(4), rate, { seconds: 4 }, checks);
    expect(lines.every((l: Line) => l.pass)).toBe(true);
  });
  it("fails a take whose length is off by more than the allowed part", () => {
    expect(passed(checkBasics(tone(4.5), rate, { seconds: 4 }, checks), "length")).toBe(false);
    expect(passed(checkBasics(tone(4.3), rate, { seconds: 4 }, checks), "length")).toBe(true);
  });
  it("fails a silent take and a take that is far too quiet", () => {
    expect(passed(checkBasics(silence(4), rate, { seconds: 4 }, checks), "not silent")).toBe(false);
    expect(passed(checkBasics(tone(4, 440, 0.01), rate, { seconds: 4 }, checks), "not silent")).toBe(false);
  });
  it("finds a run of samples at full scale, and not a single one", () => {
    const clipped = tone(1);
    for (let i = 1000; i < 1000 + checks.clipRunSamples; i++) clipped[i] = 1;
    expect(clipRuns(clipped, checks.clipRunSamples)).toBe(1);
    expect(passed(checkBasics(clipped, rate, { seconds: 1 }, checks), "no clipping")).toBe(false);
    const one = tone(1);
    one[1000] = FULL_SCALE;
    expect(clipRuns(one, checks.clipRunSamples)).toBe(0);
  });
  it("measures a peak in decibels", () => {
    expect(db(peak(tone(1, 440, 0.5)))).toBeCloseTo(-6.02, 1);
  });
});

describe("a performance of separate events", () => {
  it("cuts three ticks a second apart into three pieces", () => {
    const take = ticks(4, [0.5, 1.5, 2.5]);
    const pieces = cutPerf(take, rate, checks);
    expect(pieces.length).toBe(3);
    expect(pieces[0].start).toBeCloseTo(0.5, 1);
    expect(passed(checkPerf(take, rate, { keep: 3 }, checks), "separate pieces")).toBe(true);
  });
  it("fails when fewer pieces are found than the row keeps", () => {
    expect(passed(checkPerf(ticks(4, [0.5, 1.5]), rate, { keep: 3 }, checks), "separate pieces")).toBe(false);
  });
  it("does not split one event at a silence shorter than the gap", () => {
    const close = ticks(4, [0.5, 0.5 + 0.05 + checks.perfGapMinSeconds / 2, 2.5]);
    expect(cutPerf(close, rate, checks).length).toBe(2);
  });
});

describe("a single sound", () => {
  it("passes with a short hole and fails with a long one", () => {
    const short = ticks(2, [0.2, 0.2 + 0.05 + checks.oneSilenceMaxSeconds / 2]);
    const long = ticks(3, [0.2, 0.2 + 0.05 + checks.oneSilenceMaxSeconds * 1.5]);
    expect(passed(checkOne(short, rate, checks), "one sound, no hole")).toBe(true);
    expect(passed(checkOne(long, rate, checks), "one sound, no hole")).toBe(false);
  });
  it("fails a file with nothing in it", () => {
    expect(soundingParts(silence(1), rate, checks).length).toBe(0);
    expect(passed(checkOne(silence(1), rate, checks), "one sound, no hole")).toBe(false);
  });
});

describe("a loop", () => {
  it("passes a tone that ends where it begins", () => {
    const lines = checkLoop(tone(3, 100), rate, checks);
    expect(lines.every((l: Line) => l.pass)).toBe(true);
  });
  it("fails a join with a jump in it", () => {
    const jump = tone(3, 100);
    for (let i = 0; i < jump.length; i++) jump[i] = jump[i] * 0.2 + (0.7 * i) / jump.length;
    expect(passed(checkLoop(jump, rate, checks), "the loop's join")).toBe(false);
  });
  it("fails ends of different loudness", () => {
    const fade = tone(3, 100);
    for (let i = 0; i < fade.length; i++) fade[i] *= 1 - (0.9 * i) / fade.length;
    expect(passed(checkLoop(fade, rate, checks), "the loop's two ends")).toBe(false);
  });
});

describe("the checks a row asks for, by its kind", () => {
  it("gives a perf row the pieces check and a loop row the two loop checks", () => {
    const perf = checkSound(ticks(4, [0.5, 1.5, 2.5]), rate, { kind: "perf", seconds: 4, keep: 3, loop: false }, checks).map((l: Line) => l.name);
    expect(perf).toContain("separate pieces");
    const loop = checkSound(tone(15, 100), rate, { kind: "loop", seconds: 15, keep: 1, loop: true }, checks).map((l: Line) => l.name);
    expect(loop).toContain("the loop's join");
    expect(loop).toContain("the loop's two ends");
  });
});
