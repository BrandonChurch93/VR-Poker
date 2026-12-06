// The laugh's pulses in the timing record of a row with no word (the lead's mail B511, Dec 5, 2026): "the timing
// record of a row with no word carries the laugh's pulses, MEASURED from the cut (each pulse's start, peak and end
// in seconds, and its level), under the name `pulses`, for all three files". No call is made here. What is held:
// the measure on made-up sounds whose pulses are known; and that the shipped record and the three files for
// Brandon's ear each carry the pulses the measure gives on their own cut today.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { laughPulses, laughRuns, PULSES, PULSES_BY } from "../pipeline/sound/lib/laugh.mjs";
// @ts-expect-error a plain module with no types
import { decode } from "../pipeline/sound/lib/files.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rate = 48000;
type Pulse = { start: number; peak: number; end: number; level: number; underLoudest: number };
/** A tone whose loudness follows `gain(t)`. */
const shaped = (seconds: number, gain: (t: number) => number) => {
  const out = new Float32Array(Math.round(seconds * rate));
  for (let i = 0; i < out.length; i++) out[i] = gain(i / rate) * Math.sin((2 * Math.PI * 220 * i) / rate);
  return out;
};
const dB = (x: number) => Math.pow(10, x / 20);

describe("the measure of a laugh's pulses", () => {
  it("silence has none", () => {
    expect(laughPulses(new Float32Array(rate), rate)).toEqual([]);
  });

  it("one steady sound is one pulse, from its start to its end", () => {
    const p = laughPulses(shaped(1, (t) => (t >= 0.2 && t < 0.7 ? 0.5 : 0)), rate) as Pulse[];
    expect(p).toHaveLength(1);
    expect(p[0].start).toBeCloseTo(0.2, 1);
    expect(p[0].end).toBeCloseTo(0.7, 1);
    expect(p[0].peak).toBeGreaterThan(p[0].start);
    expect(p[0].peak).toBeLessThan(p[0].end);
    expect(p[0].level).toBeCloseTo(20 * Math.log10(0.5 / Math.SQRT2), 0);
    expect(p[0].underLoudest).toBe(0);
  });

  it("four bursts parted by silence are four pulses, each where it was laid", () => {
    const at: [number, number][] = [[0.1, 0.25], [0.35, 0.5], [0.6, 0.75], [0.85, 1.0]];
    const p = laughPulses(shaped(1.2, (t) => (at.some(([a, b]) => t >= a && t < b) ? 0.4 : 0)), rate) as Pulse[];
    expect(p).toHaveLength(4);
    p.forEach((x, i) => {
      expect(x.start).toBeCloseTo(at[i][0], 1);
      expect(x.end).toBeCloseTo(at[i][1], 1);
      expect(x.peak).toBeGreaterThanOrEqual(x.start);
      expect(x.peak).toBeLessThanOrEqual(x.end);
    });
  });

  it("a dip of 12 dB with no silence in it parts two pulses; a dip of 3 dB does not", () => {
    const dip = (depth: number) => shaped(1, (t) => (t < 0.1 || t >= 0.9 ? 0 : t >= 0.45 && t < 0.55 ? 0.5 * dB(-depth) : 0.5));
    const two = laughPulses(dip(12), rate) as Pulse[];
    expect(two).toHaveLength(2);
    // The two meet inside the dip: no time between them is left out.
    expect(two[0].end).toBe(two[1].start);
    expect(two[0].end).toBeGreaterThanOrEqual(0.45);
    expect(two[0].end).toBeLessThanOrEqual(0.55);
    expect(laughPulses(dip(3), rate)).toHaveLength(1);
    // The line between the two is the number written down, and it can be given.
    expect(PULSES.dipDb).toBe(6);
    expect(laughPulses(dip(12), rate, { dipDb: 20 })).toHaveLength(1);
  });

  it("a quiet pulse beside a loud one carries how far under the loudest it is", () => {
    const p = laughPulses(shaped(1, (t) => (t >= 0.1 && t < 0.3 ? 0.5 : t >= 0.5 && t < 0.7 ? 0.5 * dB(-10) : 0)), rate) as Pulse[];
    expect(p).toHaveLength(2);
    expect(p[0].underLoudest).toBe(0);
    expect(p[1].underLoudest).toBeCloseTo(10, 0);
  });

  it("a sound more than 25 dB under the loudest is no pulse: the line the marks' runs are counted by", () => {
    const p = laughPulses(shaped(1, (t) => (t >= 0.1 && t < 0.3 ? 0.5 : t >= 0.5 && t < 0.7 ? 0.5 * dB(-32) : 0)), rate) as Pulse[];
    expect(p).toHaveLength(1);
  });
});

describe("the pulses in the records, read again from each cut", () => {
  const files: [string, string][] = [
    ["the cut that ships", "audio/voice/cuts/C6.21"],
    ["file a, the cut that was in the game until Dec 5, 2026, 10:25 AM MT", "audio/trials/laugh9/a-shipped/cuts/C6.21"],
    ["file b, take 3 whole", "audio/trials/laugh9/b-take3-whole/cuts/C6.21"],
    ["file c, take 2 cut, in the game since then (the lead's mail B884 (2))", "audio/trials/laugh9/c-take2-cut/cuts/C6.21"],
  ];
  for (const [name, stem] of files) {
    it(`${name}: the record's pulses are the measure on its own cut, and the record carries no word`, () => {
      const wav = join(root, `${stem}.wav`);
      expect(existsSync(wav), `${stem}.wav is on disk`).toBe(true);
      const record = JSON.parse(readFileSync(join(root, `${stem}.json`), "utf8"));
      const cut = decode(wav);
      const now = laughPulses(cut.mono, cut.rate) as Pulse[];
      expect(record.pulses).toEqual(now);
      expect(record.pulsesBy.how).toBe(PULSES_BY);
      expect(record.words).toBeNull();
      expect(record.characters).toEqual([]);
      expect(now.length).toBeGreaterThan(0);
      // Each pulse lies inside the file, in order, and none overlaps the one before.
      now.forEach((p, i) => {
        expect(p.start).toBeGreaterThanOrEqual(0);
        expect(p.end).toBeLessThanOrEqual(Math.round(cut.seconds * 100) / 100 + 1e-9);
        expect(p.start).toBeLessThanOrEqual(p.peak);
        expect(p.peak).toBeLessThanOrEqual(p.end);
        if (i) expect(p.start).toBeGreaterThanOrEqual(now[i - 1].end);
      });
      // Every pulse lies inside one of the runs the marks count.
      const runs = laughRuns(cut.mono, cut.rate) as { start: number; end: number }[];
      for (const p of now) expect(runs.some((r) => p.peak >= r.start - 0.02 && p.peak <= r.end + 0.02), `the pulse at ${p.peak} s is inside a run`).toBe(true);
    });
  }

  it("the two shipped sets carry the same pulses as the cut's record", () => {
    const cut = JSON.parse(readFileSync(join(root, "audio/voice/cuts/C6.21.json"), "utf8"));
    for (const set of ["opus", "mp3"]) {
      const shipped = JSON.parse(readFileSync(join(root, `public/audio/${set}/voice/C6.21.json`), "utf8"));
      expect(shipped.pulses).toEqual(cut.pulses);
    }
  });

  it("file c and the cut that ships are the same file and carry the same pulses; file b's first pulses are file a's", () => {
    // The lead's mail B884 (2), Dec 5, 2026: cut c is in the game in cut a's place; a is kept for Brandon's ear.
    const read = (stem: string) => JSON.parse(readFileSync(join(root, `${stem}.json`), "utf8")).pulses as Pulse[];
    const ships = read("audio/voice/cuts/C6.21");
    const a = read("audio/trials/laugh9/a-shipped/cuts/C6.21");
    const b = read("audio/trials/laugh9/b-take3-whole/cuts/C6.21");
    const c = read("audio/trials/laugh9/c-take2-cut/cuts/C6.21");
    expect(c).toEqual(ships);
    expect(a).not.toEqual(ships);
    expect(readFileSync(join(root, "audio/voice/cuts/C6.21.wav")).equals(readFileSync(join(root, "audio/trials/laugh9/c-take2-cut/cuts/C6.21.wav")))).toBe(true);
    for (const [set, ext] of [["opus", "ogg"], ["mp3", "mp3"]]) expect(readFileSync(join(root, `public/audio/${set}/voice/C6.21.${ext}`)).equals(readFileSync(join(root, `audio/trials/laugh9/c-take2-cut/${set}/voice/C6.21.${ext}`))), set).toBe(true);
    // File a, with the record it shipped with: its bursts and the faces' levels are kept beside it.
    const aRecord = JSON.parse(readFileSync(join(root, "audio/trials/laugh9/a-shipped/cuts/C6.21.json"), "utf8"));
    expect(aRecord.bursts).toEqual([[0.05, 1.98]]);
    expect(aRecord.seconds).toBe(2.08);
    expect(String(aRecord.trial)).toContain("B884 (2)");
    expect(JSON.parse(readFileSync(join(root, "audio/voice/cuts/C6.21.json"), "utf8")).trial).toBeUndefined();
    // File a is the first 2.08 s of file b: every pulse of a but its last, which the cut's end may shorten, is b's.
    expect(b.length).toBeGreaterThan(a.length);
    expect(b.slice(0, a.length - 1).map((p) => [p.start, p.peak, p.end])).toEqual(a.slice(0, -1).map((p) => [p.start, p.peak, p.end]));
  });
});
