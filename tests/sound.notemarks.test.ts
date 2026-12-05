// The pass marks of kit/addenda/012, section 3.2 (the manager's call M56), on signals made here by arithmetic.
// Nothing is bought and nothing is decoded. A mark is a tell-tale that needs no ears, never a word on how a sound sounds.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper shared with the tools
import { NOTE_MARKS, lowShare, crestDb, msNearPeak, soundRuns, marksAsh, marksWatch, marksPeanut, marksLaugh, passMarksOf } from "../tools/lib/audiochecks.mjs";

const rate = 48000;
type Line = { name: string; pass: boolean; detail: string; value: number };
const all = (lines: Line[]) => lines.every((l) => l.pass);
const failed = (lines: Line[]) => lines.filter((l) => !l.pass).map((l) => l.name);
const silence = (seconds: number) => new Float32Array(Math.round(seconds * rate));
/** A seeded noise, so that a test gives the same signal every time. */
const rand = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
/** An even hiss: noise with its lows taken out (each sample less the one before it), at one level from start to end. */
const hiss = (seconds: number, level = 0.1, seed = 7) => {
  const r = rand(seed);
  const out = silence(seconds);
  let before = 0;
  for (let i = 0; i < out.length; i++) {
    const v = r() * 2 - 1;
    out[i] = level * (v - before) * 0.5;
    before = v;
  }
  return out;
};
/** A knock: a low thump that dies away fast, in a longer quiet cut. */
const knock = (seconds: number, at: number[], hz = 150, level = 0.8, decay = 0.012) => {
  const out = silence(seconds);
  for (const t of at) {
    const s = Math.round(t * rate);
    for (let i = 0; s + i < out.length && i < rate * 0.2; i++) out[s + i] += level * Math.sin((2 * Math.PI * hz * i) / rate) * Math.exp(-i / (decay * rate));
  }
  return out;
};
/** A burst of a high tone of `ms` at one level, inside a cut of `seconds`. */
const burst = (seconds: number, at: number, ms: number, hz = 6000, level = 0.5) => {
  const out = silence(seconds);
  const s = Math.round(at * rate);
  const n = Math.round((ms / 1000) * rate);
  for (let i = 0; i < n && s + i < out.length; i++) out[s + i] = level * Math.sin((2 * Math.PI * hz * i) / rate);
  return out;
};
const add = (a: Float32Array, b: Float32Array) => a.map((v, i) => v + (b[i] ?? 0));

describe("the measures of the pass marks", () => {
  it("the share of energy under 500 Hz: a low tone is all of it, a high tone none of it", () => {
    expect(lowShare(burst(0.5, 0, 500, 100), rate)).toBeGreaterThan(0.99);
    expect(lowShare(burst(0.5, 0, 500, 4000), rate)).toBeLessThan(0.01);
    expect(lowShare(silence(0.2), rate)).toBe(0);
  });
  it("how far the loudest sample stands over the mean level: a steady tone 3 dB, a spike in silence far more", () => {
    expect(crestDb(burst(0.5, 0, 500, 1000))).toBeCloseTo(3.01, 1);
    expect(crestDb(knock(0.5, [0.1]))).toBeGreaterThan(18);
  });
  it("the milliseconds within 20 dB of the peak are counted in slices of 1 ms", () => {
    expect(msNearPeak(burst(0.15, 0.02, 60), rate)).toBeGreaterThanOrEqual(59);
    expect(msNearPeak(burst(0.15, 0.02, 60), rate)).toBeLessThanOrEqual(61);
    expect(msNearPeak(burst(0.15, 0.02, 10), rate)).toBeGreaterThanOrEqual(9);
    expect(msNearPeak(burst(0.15, 0.02, 10), rate)).toBeLessThanOrEqual(11);
  });
  it("runs are counted in slices of 10 ms within 25 dB of the loudest; a dip under 0.15 s is joined, a longer one parts them", () => {
    const near = add(burst(1, 0.1, 100, 300), burst(1, 0.3, 100, 300)); // a dip of 0.1 s
    const far = add(burst(1, 0.1, 100, 300), burst(1, 0.5, 100, 300)); // a dip of 0.3 s
    expect(soundRuns(near, rate).length).toBe(1);
    expect(soundRuns(far, rate).length).toBe(2);
    // a sound more than 25 dB under the loudest is not counted
    expect(soundRuns(add(burst(1, 0.1, 100, 300, 0.5), burst(1, 0.6, 100, 300, 0.02)), rate).length).toBe(1);
  });
  it("the numbers are the addendum's", () => {
    expect(NOTE_MARKS.ash).toEqual({ lowShareUnder: 0.25, crestMaxDb: 18, minSeconds: 0.25, maxSeconds: 1.0 });
    expect(NOTE_MARKS.watch).toEqual({ nearPeakMaxMs: 25, maxSeconds: 0.2, lowShareUnder: 0.1 });
    expect(NOTE_MARKS.peanut).toEqual({ silenceSeconds: 0.1, minSeconds: 0.1, maxSeconds: 0.5 });
    expect(NOTE_MARKS.laugh).toEqual({ runMinSeconds: 0.3, silenceMaxSeconds: 0.3, maxSeconds: 4 }); // 4 s by kit/addenda/013, section 3.5 (M65): "The 3 s of addendum 012 was wrong"
    expect([NOTE_MARKS.lowHz, NOTE_MARKS.nearPeakWithinDb, NOTE_MARKS.runWithinDb, NOTE_MARKS.runJoinSeconds]).toEqual([500, 20, 25, 0.15]);
  });
  it("only the four rows of the addendum have marks", () => {
    expect(passMarksOf("cigar.ash")).toBe(marksAsh);
    expect(passMarksOf("watch.button")).toBe(marksWatch);
    expect(passMarksOf("peanut.ashtray")).toBe(marksPeanut);
    expect(passMarksOf("C6.21")).toBe(marksLaugh);
    expect(passMarksOf("lamp.chain")).toBeNull();
    expect(passMarksOf("C6.20")).toBeNull();
  });
});

describe("(1) cigar.ash: a hiss, not a knock", () => {
  it("a knock fails the ash's marks: its energy is low and it is a spike", () => {
    // two knocks about 0.3 s apart in a cut of 0.45 s, each dying away in a few milliseconds: the shape the manager measured on today's pieces 1 and 3
    const lines = marksAsh(knock(0.45, [0.05, 0.35], 150, 0.8, 0.005), rate);
    expect(all(lines)).toBe(false);
    expect(failed(lines)).toContain("ash: energy under 500 Hz");
    expect(failed(lines)).toContain("ash: no spike");
  });
  it("an even hiss of 0.6 s passes all three", () => {
    const lines = marksAsh(hiss(0.6), rate);
    expect(failed(lines)).toEqual([]);
  });
  it("a hiss too short or too long fails the length alone", () => {
    expect(failed(marksAsh(hiss(0.2), rate))).toEqual(["ash: length"]);
    expect(failed(marksAsh(hiss(1.1), rate))).toEqual(["ash: length"]);
  });
});

describe("(2) watch.button: a tick, not a click", () => {
  it("a click 60 ms long fails the watch's marks", () => {
    const lines = marksWatch(burst(0.15, 0.01, 60), rate);
    expect(all(lines)).toBe(false);
    expect(failed(lines)).toContain("watch: a tick, not a click");
  });
  it("a tick 10 ms long passes all three", () => {
    expect(failed(marksWatch(burst(0.1, 0.01, 10), rate))).toEqual([]);
  });
  it("a tick in a cut of 0.25 s fails the length; a low tick fails the energy", () => {
    expect(failed(marksWatch(burst(0.25, 0.01, 10), rate))).toEqual(["watch: length"]);
    expect(failed(marksWatch(burst(0.1, 0.01, 10, 200), rate))).toContain("watch: energy under 500 Hz");
  });
});

describe("(3) peanut.ashtray piece 1: one hit only", () => {
  it("two hits 0.34 s apart fail the peanut's mark", () => {
    const lines = marksPeanut(knock(0.45, [0.02, 0.36], 3000, 0.6, 0.01), rate);
    expect(failed(lines)).toContain("peanut: one hit only");
  });
  it("one hit with a short ring passes both", () => {
    expect(failed(marksPeanut(knock(0.3, [0.02], 3000, 0.6, 0.03), rate))).toEqual([]);
  });
  it("one hit in a cut of 0.67 s fails the length alone", () => {
    expect(failed(marksPeanut(knock(0.67, [0.02], 3000, 0.6, 0.03), rate))).toEqual(["peanut: length"]);
  });
});

describe("(4) Vince's laugh, C6.21: one run, not four sounds", () => {
  it("four short sounds with gaps of more than half a second fail the laugh's marks", () => {
    let four = silence(2.54);
    for (const [at, ms] of [[0.15, 190], [0.88, 100], [1.53, 90], [2.25, 60]]) four = add(four, burst(2.54, at, ms, 300));
    const lines = marksLaugh(four, rate);
    expect(failed(lines)).toEqual(["laugh: one unbroken run", "laugh: no silence inside"]);
    expect(lines[0].detail).toContain("4 runs");
  });
  it("one run of 1.2 s passes all three", () => {
    expect(failed(marksLaugh(add(silence(1.6), burst(1.6, 0.1, 1200, 300)), rate))).toEqual([]);
  });
  it("a run with small dips under 0.15 s is still one run; a cut of 3.2 s or 3.54 s passes the length and a cut over 4 s fails it (kit/addenda/013, M65)", () => {
    let run = silence(1.5);
    for (const at of [0.1, 0.3, 0.5, 0.7, 0.9]) run = add(run, burst(1.5, at, 120, 300)); // dips of 0.08 s: one run of 0.92 s
    expect(failed(marksLaugh(run, rate))).toEqual([]);
    expect(failed(marksLaugh(add(silence(3.2), burst(3.2, 0.1, 1200, 300)), rate))).toEqual([]);
    expect(failed(marksLaugh(add(silence(3.54), burst(3.54, 0.1, 1200, 300)), rate))).toEqual([]); // D2.10's length, in the piece he called perfect
    expect(failed(marksLaugh(add(silence(4.0), burst(4.0, 0.1, 1200, 300)), rate))).toEqual([]);
    expect(failed(marksLaugh(add(silence(4.05), burst(4.05, 0.1, 1200, 300)), rate))).toEqual(["laugh: length"]);
  });
  it("Brandon's word of Dec 4, 2026 (the ninth owner's brief, Job 1): the longest run at least 0.8 s, the cut at least 1.2 s", () => {
    // The take of Dec 2 passed the old mark of 0.3 s with a longest run of 0.52 s, and he heard "heh (pause) heh (pause)".
    expect(failed(marksLaugh(add(silence(1.6), burst(1.6, 0.1, 520, 300)), rate))).toEqual(["laugh: one unbroken run"]);
    expect(failed(marksLaugh(add(silence(1.6), burst(1.6, 0.1, 790, 300)), rate))).toEqual(["laugh: one unbroken run"]);
    expect(failed(marksLaugh(add(silence(1.6), burst(1.6, 0.1, 800, 300)), rate))).toEqual([]);
    // A cut under 1.2 s misses the length, whatever its run.
    expect(failed(marksLaugh(add(silence(1.19), burst(1.19, 0.1, 900, 300)), rate))).toEqual(["laugh: length"]);
    expect(failed(marksLaugh(add(silence(1.2), burst(1.2, 0.1, 900, 300)), rate))).toEqual([]);
    expect(marksLaugh(add(silence(1.2), burst(1.2, 0.1, 900, 300)), rate)[2].detail).toContain("at least 1.2 s and no longer than 4 s");
  });
});
