// A LAUGH INSIDE A LINE (`sound_mid`): where the voice laughs inside a line the face laughs (the lead, Dec 2,
// 2026: the two not baked, A11.01 and E2.05, are a fault by Brandon's own words).
// Both rows are silent today (no voice is bought), so the voice here is made up: a tone under each word, a
// quiet between the word the laugh follows and the next, and bursts of a tone in that quiet. The face must
// laugh there and only there. A silent row gets none and its record says so. Another sound inside a line
// (a sigh, a scoff) is left as it was.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module with no types
import { loadAll, makeRow } from "../pipeline/faces/faces.mjs";

const all = loadAll({});
const rowOf = (id: string) => all.rows.find((r: { id: string }) => r.id === id);
const decode = (value: string | number | undefined, frames: number): number[] => (value === undefined ? new Array<number>(frames).fill(0) : typeof value === "number" ? new Array<number>(frames).fill(value / 255) : [...Buffer.from(value, "base64")].map((b) => b / 255));

/** A made-up voice: each word 0.22 s of a tone, 0.06 s apart; after word `after` a quiet with `bursts` bursts of a tone 0.25 s apart. */
const voiceWith = (wordCount: number, after: number, bursts: number) => {
  const rate = 48000, wordTimes: { start: number; end: number }[] = [], starts: number[] = [];
  let t = 0.1;
  for (let w = 0; w < wordCount; w++) {
    wordTimes.push({ start: t, end: t + 0.22 });
    t += 0.28;
    if (w + 1 === after) { t += 0.1; for (let b = 0; b < bursts; b++) { starts.push(t); t += 0.25; } t += 0.1; }
  }
  const seconds = Math.round((t + 0.3) * 1000) / 1000, samples = new Float32Array(Math.round(rate * seconds));
  const tone = (start: number, length: number, level: number, hzTone: number) => { for (let i = Math.round(start * rate); i < Math.round((start + length) * rate); i++) samples[i] = level * Math.sin((2 * Math.PI * hzTone * i) / rate) * Math.sin((Math.PI * (i / rate - start)) / length); };
  for (const w of wordTimes) tone(w.start, 0.22, 0.3, 180);
  starts.forEach((s, n) => tone(s, 0.16, 0.5 - 0.05 * n, 140));
  return { starts, wordTimes, voice: { samples, rate, seconds, wavSeconds: seconds, wavFile: "test", wordTimes, characters: [], timing: { passed: true }, timingFile: "test.json", timingSha: "0", soundSha: "0", noWord: false } };
};

describe("a laugh inside a line (sound_mid)", () => {
  for (const [id, after, tag] of [["A11.01", 3, "laughs"], ["E2.05", 8, "chuckles"]] as const) {
    const row = rowOf(id);
    const wordCount = row.spoken.split(/\s+/).length;

    it(`${id}: the script has the ${tag} after word ${after}`, () => {
      expect(row.sound_mid).toEqual([{ after_words: after, tag }]);
      expect(row.speaker).toBe("Sal");
    });

    it(`${id} with a made-up voice: the laugh's pulses are found in the quiet after word ${after}, one for each burst, and nowhere else`, () => {
      const { starts, wordTimes, voice } = voiceWith(wordCount, after, 3);
      const made = makeRow(all, row, { voice });
      const f = made.file, hz = f.hz;
      expect(f.silent).toBe(false);
      expect(f.words.length).toBe(wordCount);
      expect(made.record.wordless.length).toBe(1);
      const note = made.record.wordless[0];
      expect(note.sound).toBe("laugh");
      expect(note.pulses).toBe(starts.length);
      // the stretch is the quiet between the two words
      expect(note.from / hz).toBeGreaterThanOrEqual(wordTimes[after - 1]!.end);
      expect(note.to / hz).toBeLessThanOrEqual(wordTimes[after]!.start);
      const beats = f.accents.filter((a: [string]) => a[0] === "beat").map((a: [string, number]) => a[1] / hz);
      expect(beats.length).toBe(starts.length);
      beats.forEach((b: number, n: number) => expect(Math.abs(b - (starts[n]! + 0.08))).toBeLessThan(0.06));
      // the face laughs there: at every beat the smile and the jaw are over the same line baked with the laugh taken out of the script
      const plain = makeRow(all, { ...row, sound_mid: [] }, { voice }).file;
      expect(plain.accents.filter((a: [string]) => a[0] === "beat")).toEqual([]);
      const smile = decode(f.curves.mouthSmileLeft, f.frames), smile0 = decode(plain.curves.mouthSmileLeft, f.frames);
      const jaw = decode(f.curves.jawOpen, f.frames), jaw0 = decode(plain.curves.jawOpen, f.frames);
      const levels = f.accents.filter((a: [string]) => a[0] === "beat").map((a: [string, number, number]) => a[2]);
      beats.forEach((b: number, n: number) => {
        const at = Math.round(b * hz);
        expect(smile[at]! - smile0[at]!).toBeGreaterThan(0.2);
        // by the sheet, in a row with words: the jaw the voice's loudness gives stays (the plain line's jaw there), and
        // the pulse's jaw lies on top of it: the laugh's size times the pulse's size times the sheet's own jawOpen
        // 0.55, to a step of the file; and the sum is inside the range of a shape
        expect(Math.abs(jaw[at]! - (jaw0[at]! + note.size * levels[n]! * 0.55))).toBeLessThan(0.03);
        expect(jaw[at]!).toBeLessThanOrEqual(all.config.faces.checks.maxShapeValue);
      });
      expect(Math.max(...levels)).toBe(1);
      // and not far from it: half a second before the laugh's first sound and after its last the face is the plain line's
      for (const name of ["mouthSmileLeft", "jawOpen", "cheekSquintLeft"]) {
        const a = decode(f.curves[name], f.frames), b = decode(plain.curves[name], f.frames);
        for (let i = 0; i < f.frames; i++) if ((i / hz < starts[0]! - 0.5 || i / hz > starts[starts.length - 1]! + 0.16 + 0.5) && Math.abs(a[i]! - b[i]!) > 0.02) throw new Error(`${id}: ${name} differs from the plain line at ${(i / hz).toFixed(3)} s (${a[i]} against ${b[i]}), outside the laugh`);
      }
      // the words keep their closures
      expect(f.marks.filter((m: [string]) => m[0] === "closed")).toEqual(plain.marks.filter((m: [string]) => m[0] === "closed"));
    });

    it(`${id} silent, as shipped today: no laugh is baked, and the record says why`, () => {
      const made = makeRow(all, row, { voice: false });
      expect(made.file.silent).toBe(true);
      expect(made.record.wordless).toEqual([]);
      expect(made.record.laughInsideTheLineNotBaked).toMatch(/silent/);
    });
  }

  it("another sound inside a line (A8.11's scoff, C4.03's sigh) is left as it was: no stretch, with a voice or without", () => {
    for (const id of ["A8.11", "C4.03"]) {
      const row = rowOf(id);
      const { voice } = voiceWith(row.spoken.split(/\s+/).length, row.sound_mid[0].after_words, 2);
      expect(makeRow(all, row, { voice }).record.wordless).toEqual([]);
      const silent = makeRow(all, row, { voice: false }).record;
      expect(silent.wordless).toEqual([]);
      expect(silent.laughInsideTheLineNotBaked).toBeUndefined();
    }
  });
});
