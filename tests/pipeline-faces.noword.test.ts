// A LINE WHOSE TIMING RECORD CARRIES NO WORD (kit/addenda/013, section 3.5, M65): the row is baked as the
// sound its `sound_lead` and its direction name, sought and worn over the WHOLE cut, whichever length the cut
// has; no mouth shape is hung on a letter time. A record that carries a word is baked as before.
//
// The row is the script's own C6.21. Its new take does not exist yet, so the voice here is made up: bursts
// of a tone from the start of the cut to its end, and a timing record with no word in it.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module with no types
import { loadAll, makeRow, recordHasNoWord } from "../pipeline/faces/faces.mjs";

const all = loadAll({ needDict: false });
const row = all.rows.find((r: { id: string }) => r.id === "C6.21");
const decode = (value: string | number, frames: number): number[] => (typeof value === "number" ? new Array<number>(frames).fill(value / 255) : [...Buffer.from(value, "base64")].map((b) => b / 255));

/** A made-up cut: a burst of a tone every 0.3 s from 0.15 s to 0.35 s before its end, and a record with no word. */
const cut = (seconds: number) => {
  const rate = 48000, samples = new Float32Array(Math.round(rate * seconds));
  const starts: number[] = [];
  for (let t = 0.15; t <= seconds - 0.35; t += 0.3) starts.push(t);
  starts.forEach((start, n) => {
    for (let i = Math.round(start * rate); i < Math.round((start + 0.16) * rate); i++) samples[i] = (0.5 - 0.02 * (n % 3)) * Math.sin((2 * Math.PI * 140 * i) / rate) * Math.sin((Math.PI * (i / rate - start)) / 0.16);
  });
  const record = { words: null, characters: [{ c: " ", start: 0, end: 0.1 }, { c: ".", start: 0.1, end: 0.2 }, { c: ".", start: 0.2, end: 0.3 }, { c: ".", start: 0.3, end: 0.4 }] };
  return { starts, voice: { samples, rate, seconds, wavSeconds: seconds, wavFile: "test", wordTimes: null, characters: record.characters, timing: null, timingFile: "test.json", timingSha: "0", soundSha: "0", noWord: recordHasNoWord(record) } };
};

describe("a line whose timing record carries no word wears its sound over the whole cut (kit/addenda/013, section 3.5)", () => {
  it("the script's C6.21 is a line with a caption, a sound_lead that names a laugh, and a direction", () => {
    expect([row.kind, row.spoken, row.sound_lead]).toEqual(["line", "Heh.", "laughs"]);
  });

  it("which record carries no word: `words` empty and no letter or digit among its timed characters", () => {
    expect(recordHasNoWord({ words: null, characters: [{ c: " " }, { c: "." }, { c: "." }, { c: "." }] })).toBe(true);
    expect(recordHasNoWord({ words: null, characters: [] })).toBe(true);
    expect(recordHasNoWord({ words: { start: 2.17, end: 2.738 }, characters: [{ c: "H" }, { c: "e" }, { c: "h" }, { c: "." }] })).toBe(false);
    expect(recordHasNoWord({ words: null, characters: [{ c: "H" }] })).toBe(false);
  });

  for (const seconds of [1.4, 2.54, 3.9]) {
    it(`a cut of ${seconds} s with no word in its record: no word, no speech shape, no closure; the laugh from the first sound to the last`, () => {
      const { starts, voice } = cut(seconds);
      const made = makeRow(all, row, { voice });
      const f = made.file, hz = f.hz, last = f.frames - 1;
      expect(f.seconds).toBe(seconds);
      expect(f.timing.from).toBe("pulses");
      expect(f.words).toEqual([]);
      // no mouth shape hung on a letter time
      expect(Object.keys(f.curves).filter((n) => n.startsWith("viseme_"))).toEqual([]);
      expect(f.marks.filter((m: [string]) => m[0] !== "open")).toEqual([]);
      expect(made.record.words).toEqual([]);
      expect(made.record.timingRecordHasNoWord).toBe(true);
      // the sound is the one its sound_lead and its direction name, not its caption: a laugh, at the size of "a real laugh"
      expect(made.record.wordless).toEqual([{ sound: "laugh", size: 1, from: 1, to: last - 1, pulses: starts.length }]);
      // a beat for every sound of the cut, the first on the first sound and the last on the last
      const beats = f.accents.filter((a: [string]) => a[0] === "beat").map((a: [string, number]) => a[1]);
      expect(beats.length).toBe(starts.length);
      expect(Math.abs(beats[0] / hz - (starts[0]! + 0.08))).toBeLessThan(0.06);
      expect(Math.abs(beats[beats.length - 1] / hz - (starts[starts.length - 1]! + 0.08))).toBeLessThan(0.06);
      // the laugh is worn over the whole of it: from the first beat to the last the smile never falls back to the row's first frame
      const smile = decode(f.curves.mouthSmileLeft, f.frames);
      let least = 1;
      for (let i = beats[0]; i <= beats[beats.length - 1]; i++) least = Math.min(least, smile[i]!);
      expect(least).toBeGreaterThan(smile[0]! + 0.05);
      // and the jaw opens on every sound and is shut on the first and the last frame
      const jaw = decode(f.curves.jawOpen, f.frames);
      for (const b of beats) expect(jaw[b]).toBeGreaterThan(0.05);
      expect([jaw[0], jaw[last]]).toEqual([0, 0]);
    }, 30000);
  }

  it("the cut that ships today carries a word in its record, so it is not baked this way", () => {
    const file = `public/audio/${all.manifest.sets.first.dir}/voice/C6.21.json`;
    if (!fs.existsSync(file)) return;
    const record = JSON.parse(fs.readFileSync(file, "utf8"));
    if (record.words) expect(recordHasNoWord(record)).toBe(false);
    const baked = JSON.parse(fs.readFileSync("public/faces/C6.21.json", "utf8"));
    expect(baked.words.length).toBe(recordHasNoWord(record) ? 0 : 1);
  });
});
