// The tape's hiss, its loop cut again from its own take (kit/addenda/013, section 3.4; the manager's call M64).
// The three marks of an even loop and the cut through the take's own join, on signals made here by arithmetic;
// then what this machine measures on the take that was bought. Nothing is bought and no number of the kit is moved.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper shared with the tools
import { LOOP_EVEN_MARKS, LOOP_FADE_MAX_SECONDS, windowLevelsDb, loopEvenness, checkLoopEven } from "../tools/lib/audiochecks.mjs";
// @ts-expect-error a plain module with no types
import { WORD_LOOPS, wordLoopOf, throughTheJoin, makeWordLoop } from "../pipeline/sound/lib/wordcuts.mjs";
// @ts-expect-error a plain module with no types
import { decode } from "../pipeline/sound/lib/files.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const checks = JSON.parse(readFileSync(join(root, "config", "showcase.json"), "utf8")).elevenlabs.checks;
const rate = 48000;
type Line = { name: string; pass: boolean; detail: string };
const failed = (lines: Line[]) => lines.filter((l) => !l.pass).map((l) => l.name);
const rand = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
/** A hiss: seeded noise whose level at each moment is `level(t)`. */
const hiss = (seconds: number, level: (t: number) => number = () => 0.01, seed = 11) => {
  const r = rand(seed);
  const out = new Float32Array(Math.round(seconds * rate));
  for (let i = 0; i < out.length; i++) out[i] = level(i / rate) * (r() * 2 - 1);
  return out;
};
const take = (mono: Float32Array) => ({ chans: [mono, mono], mono, rate });
/** A hiss that sways by half a dB either way, as a real one does: a dead even noise has no range for the crossfade's level to lie in. */
const sway = (t: number) => 0.01 * 10 ** ((0.5 * Math.sin((2 * Math.PI * t) / 0.9)) / 20);

describe("the three marks of an even loop (M64), as starting numbers", () => {
  it("are the addendum's numbers", () => {
    expect(LOOP_EVEN_MARKS).toMatchObject({ sliceSeconds: 0.01, sliceOverMedianDb: 6, windowSeconds: 0.1, windowOverMedianDb: 2, longSeconds: 1, longWithinDb: 2.5 });
  });
  it("windows are whole and follow one another; a level of 0.1 reads -20 dB", () => {
    const flat = new Float32Array(rate * 2.05).fill(0.1);
    const w: number[] = windowLevelsDb(flat, rate, 1);
    expect(w).toHaveLength(2);
    expect(w[0]).toBeCloseTo(-20, 6);
    expect(windowLevelsDb(flat, rate, 0.1)).toHaveLength(20);
  });
  it("an even hiss passes all three", () => {
    expect(failed(checkLoopEven(hiss(7), rate))).toEqual([]);
  });
  it("a click of 10 ms fails the first mark alone, and is named with its place", () => {
    const x = hiss(7);
    for (let i = Math.round(4.99 * rate); i < Math.round(5.0 * rate); i++) x[i] *= 10 ** (7 / 20); // 7 dB over for 10 ms: too short to lift its 0.1 s window by 2 dB
    const lines: Line[] = checkLoopEven(x, rate);
    expect(failed(lines)).toEqual(["an even loop: no slice stands out"]);
    expect(lines[0].detail).toContain("4.99 to 5.00 s");
    expect(loopEvenness(x, rate).over).toHaveLength(1);
  });
  it("a tenth of a second 4 dB up fails the second mark; a level that drifts by 4 dB fails the third", () => {
    const bump = hiss(7, (t) => (t >= 3.0 && t < 3.1 ? 0.01 * 10 ** (4 / 20) : 0.01));
    expect(failed(checkLoopEven(bump, rate))).toEqual(["an even loop: no window stands out"]);
    const drift = hiss(7, (t) => 0.01 * 10 ** ((4 * t) / 7 / 20));
    expect(failed(checkLoopEven(drift, rate))).toContain("an even loop: its seconds are alike");
  });
});

describe("the cut through the take's own join", () => {
  it("runs from one place to the take's end and on from its start to the other", () => {
    const ramp = Float32Array.from({ length: 10 * rate }, (_, i) => i);
    const s: Float32Array = throughTheJoin(ramp, rate, 5.45, 2.85);
    expect(s.length).toBe(Math.round(7.4 * rate));
    expect(s[0]).toBe(Math.round(5.45 * rate));
    expect(s[Math.round(4.55 * rate) - 1]).toBe(10 * rate - 1);
    expect(s[Math.round(4.55 * rate)]).toBe(0);
    expect(s[s.length - 1]).toBe(Math.round(2.85 * rate) - 1);
  });
  it("an even made-up take gives a loop that passes the kit's two loop checks, the crossfade's level and the three marks", () => {
    const r = makeWordLoop(take(hiss(10, sway)), { from: 5.45, to: 2.85, fadeSeconds: LOOP_FADE_MAX_SECONDS }, checks);
    expect(r.why).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.stretchSeconds).toBeCloseTo(7.4, 3);
    expect(r.seconds).toBeCloseTo(7.4 - LOOP_FADE_MAX_SECONDS, 3); // the crossfade is made inside the stretch
    expect(r.chans).toHaveLength(2);
  });
  it("a take that gets louder toward the cut's end is not passed: the kit's two ends within 1 dB hold, and nothing is relaxed", () => {
    expect(checks.loopEndsLoudnessMaxDb).toBe(1);
    // quiet before 2.85 s of the take, 2 dB louder after 5.45 s: the stretch's first second is its loudest, its last its quietest
    const r = makeWordLoop(take(hiss(10, (t) => (t >= 5.45 ? sway(t) * 10 ** (2 / 20) : sway(t)))), { from: 5.45, to: 2.85, fadeSeconds: LOOP_FADE_MAX_SECONDS }, checks);
    expect(r.ok).toBe(false);
    expect(r.why.join(" ")).toContain("the loop's two ends");
    expect(r.lawsTried).toEqual(["equal power", "equal gain"]);
  });
});

describe("tape.hiss on the take that was bought (MEASURED here)", () => {
  const def = wordLoopOf("tape.hiss");
  const d = decode(join(root, "audio/sfx/source", def.take));
  const M64 = { from: 5.45, to: 2.85, fadeSeconds: 0.25 }; // the stretch M64 names
  const all = { chans: d.chans, mono: d.mono, rate: d.rate };
  it("the table names the stretch of the manager's call M74: 5.50 s through the take's own join to 2.05 s, equal power", () => {
    expect(Object.keys(WORD_LOOPS)).toEqual(["tape.hiss"]);
    expect(def).toMatchObject({ take: "tape.hiss.take1.wav", from: 5.5, to: 2.05, fadeSeconds: 0.25, laws: ["equal power"] });
    expect(def.why).toContain("M74");
    expect(d.seconds).toBeCloseTo(10, 3);
  });
  it("the whole take fails the first mark where the manager found the faults; the stretch M64 names passes all three, by his numbers", () => {
    const whole = loopEvenness(d.mono, d.rate);
    expect(whole.sliceMedianDb).toBeCloseTo(-50.4, 1);
    expect(whole.sliceMaxOverDb).toBeCloseTo(34.9, 1);
    expect(whole.over.map((o: { start: number }) => Math.round(o.start * 10) / 10)).toEqual([2.9, 3.2, 3.3, 4.8, 5, 5.4]); // 2.90, 3.23, 3.26, 4.83, 4.95 and 5.35 s: all inside 2.85 to 5.45 s, which both stretches leave out
    expect(whole.over.every((o: { start: number; end: number }) => o.start >= 2.85 && o.end <= 5.45)).toBe(true);
    const stretch: Float32Array = throughTheJoin(d.mono, d.rate, M64.from, M64.to);
    const e = loopEvenness(stretch, d.rate);
    expect(e.sliceMaxOverDb).toBeCloseTo(4.8, 1); // his 4.8 dB
    expect(e.windowMaxOverDb).toBeCloseTo(1.04, 2); // his 1.04 dB over
    expect(e.windowMinUnderDb).toBeCloseTo(1.76, 2); // his 1.76 dB under
    expect(e.longSpreadDb).toBeCloseTo(1.92, 2); // his 1.92 dB
    expect(failed(checkLoopEven(stretch, d.rate))).toEqual([]);
  });
  it("but the loop of M64's stretch misses the kit's check of the loop's two ends (1 dB), with both laws", () => {
    const r = makeWordLoop(all, M64, checks);
    expect(r.ok).toBe(false);
    expect(r.seconds).toBeCloseTo(7.15, 3);
    expect(r.lawsTried).toEqual(["equal power", "equal gain"]);
    expect(r.why.some((w: string) => w.startsWith("the loop's two ends"))).toBe(true);
    expect(failed(r.even)).toEqual([]); // the three marks of M64 pass on the loop
  });
  it("the longest stretch inside it that passes every check (5.55 to 2.15 s, 6.350 s) passes only with equal gain", () => {
    const other = makeWordLoop(all, { ...M64, from: 5.55, to: 2.15 }, checks);
    expect(other.why).toEqual([]);
    expect(other.seconds).toBeCloseTo(6.35, 3);
    expect(other.law).toBe("equal gain");
  });
  it("the loop that ships (M74): 6.300 s, equal power, both loop checks, the crossfade's check and the three marks pass", () => {
    const r = makeWordLoop(all, def, checks);
    expect(r.why).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.law).toBe("equal power");
    expect(r.lawsTried).toEqual(["equal power"]);
    expect(r.stretchSeconds).toBeCloseTo(6.55, 3);
    expect(r.seconds).toBeCloseTo(6.3, 3);
    expect(r.crossfade.pass).toBe(true);
    expect(r.evenness.sliceMaxOverDb).toBeCloseTo(3.8, 1);
    expect(r.evenness.windowMaxOverDb).toBeCloseTo(0.87, 2);
    expect(r.evenness.windowMinUnderDb).toBeCloseTo(2.22, 2);
    expect(r.evenness.longSpreadDb).toBeCloseTo(1.37, 2);
    expect(r.lines.find((l: { name: string }) => l.name.startsWith("the loop's two ends")).detail).toContain("0.93 dB apart");
  });
  it("the cut that ships is that loop, and the shipped list carries its length and its checks on both sets", () => {
    const cut = decode(join(root, "audio/sfx/cuts/tape.hiss.piece1.wav"));
    expect(cut.seconds).toBeCloseTo(6.3, 3);
    const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
    const e = manifest.record.sfx.find((x: { id: string }) => x.id === "tape.hiss");
    expect(e.seconds).toBeCloseTo(6.3, 3);
    expect(e.wordLoop).toMatchObject({ from: 5.5, to: 2.05, law: "equal power", seconds: 6.3 });
    for (const set of Object.keys(e.wordLoop.sets)) {
      expect(e.wordLoop.sets[set].pass, set).toBe(true);
      expect(e.wordLoop.sets[set].crossfade.pass, set).toBe(true);
      expect(e.loop.sets[set].proven, set).toBe(true);
    }
    expect(Object.keys(e.wordLoop.sets).sort()).toEqual(["mp3", "opus"]);
  });
});
