// The checks that need no ears (kit/12-SOUND.md, section 6), on signals made here by arithmetic.
// Nothing is bought, nothing is decoded and nothing waits: every signal is built sample by sample.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper shared with the tools
import { FULL_SCALE, NOT_SILENT_MIN_DB, PIECE_MIN_SECONDS, READBACK, cutPerfAll, checkBasics, checkLoop, checkLoopKept, loopCut, crossfadeLoop, crossfadeLevel, CROSSFADE_CHECK, LOOP_FADE_MAX_SECONDS, checkOne, checkPerf, checkReadBack, checkSound, checkOneKept, strayTicks, clipRuns, cutPerf, db, peak, soundingParts } from "../tools/lib/audiochecks.mjs";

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
  it("fails a silent take and a take under -45 dB (kit/addenda/007, M13)", () => {
    expect(passed(checkBasics(silence(4), rate, { seconds: 4 }, checks), "not silent")).toBe(false);
    expect(passed(checkBasics(tone(4, 440, 10 ** (-46 / 20)), rate, { seconds: 4 }, checks), "not silent")).toBe(false);
  });
  it("a take at -31 dB starts no remake: it is not silent, it is kept and turned up (kit/addenda/007, M13)", () => {
    expect(NOT_SILENT_MIN_DB).toBe(-45);
    const quiet = tone(4, 440, 10 ** (-31 / 20));
    expect(db(peak(quiet))).toBeCloseTo(-31, 1);
    const lines = checkBasics(quiet, rate, { seconds: 4 }, checks);
    expect(passed(lines, "not silent")).toBe(true);
    expect(lines.every((l: Line) => l.pass)).toBe(true); // every check passes, so the buyer asks for no remake
    expect(passed(checkBasics(tone(4, 440, 10 ** (-44.5 / 20)), rate, { seconds: 4 }, checks), "not silent")).toBe(true);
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

describe("a `loop` take that fails only its two ends is cut again at no cost before any remake (kit/addenda/008, section 3.3; Decision B20)", () => {
  /** Noise whose level follows `gainDb(t)`, the same every run. */
  const drifting = (seconds: number, gainDb: (t: number) => number) => {
    const out = silence(seconds);
    let x = 12345;
    for (let i = 0; i < out.length; i++) {
      x = (x * 1103515245 + 12345) & 0x7fffffff;
      out[i] = 0.1 * (x / 0x3fffffff - 1) * Math.pow(10, gainDb(i / rate) / 20);
    }
    return out;
  };
  const row = { id: "test.loop", kind: "loop", seconds: 8 };
  it("a made-up loop whose level drifts 3 dB end to end fails whole and passes on a level stretch; a loop that drifts everywhere finds none", () => {
    // Level for 6 s, then 3 dB up over the last 2 s.
    const take = drifting(8, (t) => (t < 6 ? 0 : (3 * (t - 6)) / 2));
    expect(passed(checkLoop(take, rate, checks), "the loop's two ends")).toBe(false);
    expect(passed(checkLoop(take, rate, checks), "the loop's join")).toBe(true);
    const cut = loopCut(take, rate, row, checks);
    expect(cut.loop).not.toBeNull();
    // At least half the row's seconds, a crossfade of 0.25 s at most, and both loop checks unchanged on the result.
    expect(cut.end - cut.start).toBeGreaterThanOrEqual(4);
    expect(cut.fadeSeconds).toBeLessThanOrEqual(LOOP_FADE_MAX_SECONDS);
    expect(cut.seconds).toBeCloseTo(cut.end - cut.start - cut.fadeSeconds, 6);
    expect(checkLoop(cut.loop, rate, checks).every((l: Line) => l.pass)).toBe(true);
    expect(cut.crossfade.pass).toBe(true);
    expect(cut.crossfade.db).toBeGreaterThanOrEqual(cut.crossfade.lo);
    expect(cut.crossfade.db).toBeLessThanOrEqual(cut.crossfade.hi);
    // The row's checks say the same, with the crossfade's own check beside the two loop checks.
    const lines = checkLoopKept(take, rate, row, checks) as Line[];
    expect(lines.map((l) => l.name)).toEqual(["the loop's join", "the loop's two ends", CROSSFADE_CHECK]);
    expect(lines.every((l) => l.pass)).toBe(true);
    expect(checkSound(take, rate, row, checks).every((l: Line) => l.pass)).toBe(true);
    // 6 dB up from end to end, evenly: every stretch of 4 s or longer has ends more than 1 dB apart.
    const everywhere = drifting(8, (t) => (6 * t) / 8);
    expect(loopCut(everywhere, rate, row, checks).loop).toBeNull();
    const failed = checkLoopKept(everywhere, rate, row, checks) as Line[];
    expect(passed(failed, "the loop's two ends")).toBe(false);
    // The words the buyer reads to know the one remake is due (pipeline/sound/lib/shape.mjs, NO_CUT_PASSES).
    expect(failed.find((l) => l.name === "the loop's two ends")!.detail).toContain("no cut of the take passes");
  });
  it("a crossfade that stands out fails its check: a dip across it is seen, and the other fade law is tried", () => {
    // Equal gain on noise dips about 3 dB in the middle of the fade; equal power holds the level.
    const take = drifting(6, () => 0);
    const x = Math.round(LOOP_FADE_MAX_SECONDS * rate);
    const power = crossfadeLevel(crossfadeLoop(take, 0, take.length, x, "equal power"), x);
    const gain = crossfadeLevel(crossfadeLoop(take, 0, take.length, x, "equal gain"), x);
    expect(Math.abs(power.db - (power.lo + power.hi) / 2)).toBeLessThan(0.5);
    expect(gain.pass).toBe(false);
    expect(gain.db).toBeLessThan(gain.lo - 1);
    // A steady tone that meets itself in phase: equal power swells across the fade, equal gain does not.
    const steady = tone(6, 100, 0.3);
    const swell = crossfadeLevel(crossfadeLoop(steady, 0, steady.length, x, "equal power"), x);
    const flat = crossfadeLevel(crossfadeLoop(steady, 0, steady.length, x, "equal gain"), x);
    expect(swell.pass).toBe(false);
    expect(swell.db).toBeGreaterThan(swell.hi);
    expect(flat.db - flat.hi).toBeLessThan(0.01);
  });
  it("a loop that fails its join, or passes whole, is not cut", () => {
    const whole = tone(3, 100);
    expect(checkLoopKept(whole, rate, { ...row, seconds: 3 }, checks).map((l: Line) => l.name)).toEqual(["the loop's join", "the loop's two ends"]);
    const jump = tone(3, 100);
    for (let i = 0; i < jump.length; i++) jump[i] = jump[i] * 0.2 + (0.7 * i) / jump.length;
    const lines = checkLoopKept(jump, rate, { ...row, seconds: 3 }, checks) as Line[];
    expect(lines.map((l) => l.name)).toEqual(["the loop's join", "the loop's two ends"]);
    expect(passed(lines, "the loop's join")).toBe(false);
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

describe("a shipped file is read back from disk (the manager's mail of Dec 2, 2026, 1:08 AM MT)", () => {
  const NAME = "the shipped file sounds where its source does";
  const source = tone(1, 440, 0.5);
  it("passes a file that holds what its source holds", () => {
    const lines: Line[] = checkReadBack(source, rate, tone(1, 440, 0.49), rate, checks);
    expect(lines.map((l) => l.name)).toEqual(["the shipped file decodes", "the shipped file's length", NAME]);
    expect(lines.every((l) => l.pass)).toBe(true);
  });
  it("fails a file that does not decode, and says no more about it", () => {
    const lines: Line[] = checkReadBack(source, rate, null, 0, checks);
    expect(lines.length).toBe(1);
    expect(passed(lines, "the shipped file decodes")).toBe(false);
    expect(passed(checkReadBack(source, rate, new Float32Array(0), rate, checks), "the shipped file decodes")).toBe(false);
  });
  it("fails a file whose length is not its source's, and allows the format's padding", () => {
    expect(passed(checkReadBack(source, rate, tone(1 + READBACK.lengthSeconds - 0.005, 440), rate, checks), "the shipped file's length")).toBe(true);
    expect(passed(checkReadBack(source, rate, tone(0.9, 440), rate, checks), "the shipped file's length")).toBe(false);
    expect(passed(checkReadBack(source, rate, tone(1.1, 440), rate, checks), "the shipped file's length")).toBe(false);
  });
  it("fails a silent file whose source is not silent (Fault F2: row files at -91.0 dB)", () => {
    const quiet = tone(1, 440, Math.pow(10, -91 / 20));
    expect(passed(checkReadBack(source, rate, quiet, rate, checks), NAME)).toBe(false);
    expect(passed(checkReadBack(source, rate, silence(1), rate, checks), NAME)).toBe(false);
  });
  it("fails a file that falls silent part of the way through, though its loudest sample is whole (Fault F2: D1.80)", () => {
    const half = tone(1, 440, 0.5);
    half.fill(0, rate / 2);
    const lines: Line[] = checkReadBack(source, rate, half, rate, checks);
    expect(peak(half)).toBeCloseTo(peak(source), 3);
    expect(passed(lines, NAME)).toBe(false);
    expect(lines.find((l) => l.name === NAME)?.detail).toContain("0.50 to 0.60 s");
  });
  it("does not ask for sound where the source is silent", () => {
    const hits = ticks(2, [0.2, 1.2]);
    expect(passed(checkReadBack(hits, rate, ticks(2, [0.2, 1.2]), rate, checks), NAME)).toBe(true);
    expect(passed(checkReadBack(silence(1), rate, silence(1), rate, checks), NAME)).toBe(true);
    // One of the two hits lost: a fail.
    expect(passed(checkReadBack(hits, rate, ticks(2, [0.2]), rate, checks), NAME)).toBe(false);
  });
  it("counts the level a take was turned down by, and reads a file at another rate", () => {
    const down = tone(1, 440, 0.5 * Math.pow(10, -8 / 20));
    expect(passed(checkReadBack(source, rate, down, rate, checks, -8), NAME)).toBe(true);
    expect(passed(checkReadBack(source, rate, down, rate, checks, 0), NAME)).toBe(false);
    const at44 = new Float32Array(44100);
    for (let i = 0; i < at44.length; i++) at44[i] = 0.5 * Math.sin((2 * Math.PI * 440 * i) / 44100);
    expect(checkReadBack(source, rate, at44, 44100, checks).every((l: Line) => l.pass)).toBe(true);
  });
});

describe("a blip is not a piece (kit/addenda/007, the manager's call M14)", () => {
  it("a stretch of 0.01 s is not counted", () => {
    expect(PIECE_MIN_SECONDS).toBe(0.05);
    // cards.slide's remake as it was measured: 0.01, 0.16, 0.32 and 0.15 s; the row keeps four.
    const take = silence(5);
    const put = (at: number, seconds: number) => {
      const n = Math.round(seconds * rate);
      const start = Math.round(at * rate);
      for (let i = 0; i < n; i++) take[start + i] = 0.6 * Math.sin((2 * Math.PI * 2000 * i) / rate);
    };
    put(0.7, 0.01);
    put(1.11, 0.16);
    put(2.13, 0.32);
    put(4.18, 0.15);
    const all = cutPerfAll(take, rate, checks);
    expect(all.length).toBe(4);
    expect(all.filter((p: { blip: boolean }) => p.blip).length).toBe(1);
    expect(cutPerf(take, rate, checks).length).toBe(3);
    const line = checkPerf(take, rate, { seconds: 5, keep: 4 }, checks).find((l: Line) => l.name === "separate pieces");
    expect(line.pass).toBe(false);
    expect(line.detail).toContain("not counted");
    expect(checkPerf(take, rate, { seconds: 5, keep: 3 }, checks).find((l: Line) => l.name === "separate pieces").pass).toBe(true);
  });
  it("a stretch of 0.05 s or longer is a piece", () => {
    const take = ticks(4, [0.5, 1.5, 2.5], 0.06);
    expect(cutPerf(take, rate, checks).length).toBe(3);
  });
  it("the kit's numbers stay the first test: 40 dB under the peak, 0.3 s (no second, shallower line)", () => {
    expect(checks.silenceBelowPeakDb).toBe(40);
    expect(checks.perfGapMinSeconds).toBe(0.3);
    const src = readFileSync(join(root, "tools", "lib", "audiochecks.mjs"), "utf8") + readFileSync(join(root, "pipeline", "sound", "lib", "ship.mjs"), "utf8");
    expect(/SECOND_LINE|secondLine/.test(src)).toBe(false);
  });
});

describe("a `one` take with a hole starts no remake before the roads at no cost were tried (kit/addenda/008, sections 3.2 and 5)", () => {
  /** A take of `seconds` with tones placed at [start, length, level]. */
  const take = (seconds: number, at: [number, number, number][]) => {
    const out = new Float32Array(Math.round(seconds * rate));
    for (const [start, length, level] of at) out.set(tone(length, 440, level), Math.round(start * rate));
    return out;
  };
  const row = { id: "t.one", kind: "one", seconds: 2.5 };
  it("a stray tick after the main sound is trimmed away with the tail and is not a second sound: the take passes", () => {
    const t = take(2.5, [[0.1, 0.6, 0.5], [2.0, 0.02, 0.05]]);
    expect(checkOne(t, rate, checks)[0].pass).toBe(false);
    const stray = strayTicks(t, rate, checks) as { end: number; ticks: unknown[]; hole: number };
    expect(stray.ticks.length).toBe(1);
    expect(stray.end).toBeCloseTo(0.7, 1);
    expect(stray.hole).toBeGreaterThan(checks.oneSilenceMaxSeconds);
    const kept = checkOneKept(t, rate, checks);
    expect(kept[0].pass).toBe(true);
    expect(kept[0].detail).toContain("kit/addenda/008");
    const all = checkSound(t, rate, row, checks) as { name: string; pass: boolean }[];
    expect(all.filter((l) => !l.pass).map((l) => l.name)).toEqual([]);
  });
  it("a second sound after the hole is not a tick: nothing is trimmed and the check fails as before", () => {
    const t = take(2.5, [[0.1, 0.4, 0.5], [1.5, 0.3, 0.5]]);
    expect(strayTicks(t, rate, checks)).toBe(null);
    expect(checkOneKept(t, rate, checks)[0].pass).toBe(false);
    // A tick and then a longer sound after the hole: still a second sound.
    expect(strayTicks(take(2.5, [[0.1, 0.4, 0.5], [1.5, 0.02, 0.2], [1.8, 0.3, 0.5]]), rate, checks)).toBe(null);
  });
  it("a tick inside the allowed silence is left where it is, and a take with no hole is not touched", () => {
    const t = take(2.5, [[0.1, 0.4, 0.5], [0.9, 0.02, 0.2]]);
    expect(checkOne(t, rate, checks)[0].pass).toBe(true);
    expect(strayTicks(t, rate, checks)).toBe(null);
    expect(checkOneKept(t, rate, checks)[0].detail).toBe(checkOne(t, rate, checks)[0].detail);
  });
});
