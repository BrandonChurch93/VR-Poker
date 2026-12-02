// THE JAW OF A LAUGH BY THE SHEET (Sal's laugh lead, kit/14 section 5; the lead's ruling of 2 December 2026).
// A row with NO word: the jaw at a pulse is the pulse's alone, its size times the laugh's size times the sheet's
// own jawOpen, so the biggest pulse of the biggest laugh stops at the sheet's number and every other stands under it.
// A row WITH words: the jaw the loudness of the voice gives stays, and the pulse's jaw lies on top of it, inside
// faces.checks.maxShapeValue. Read from the row files of the bake, with a small decoder.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config from "../config/showcase.json";

const decode = (value: string | number | undefined, frames: number): number[] => (value === undefined ? new Array<number>(frames).fill(0) : typeof value === "number" ? new Array<number>(frames).fill(value / 255) : [...Buffer.from(value, "base64")].map((b) => b / 255));
const sheetJaw = JSON.parse(readFileSync("pipeline/blender/sal/sal.json", "utf8")).presets["open laugh"].jawOpen as number;
const sheetCheek = JSON.parse(readFileSync("pipeline/blender/sal/sal.json", "utf8")).presets["open laugh"].cheekSquintLeft as number;
const read = (id: string) => {
  const f = JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8"));
  const note = JSON.parse(readFileSync(`pipeline/faces/records/rows/${id}.json`, "utf8")).wordless[0];
  return { f, note, jaw: decode(f.curves.jawOpen, f.frames), beats: f.accents.filter((a: [string]) => a[0] === "beat") as [string, number, number][] };
};
const there = (id: string) => existsSync(`public/faces/${id}.json`);

describe("the jaw of Sal's laugh by the sheet", () => {
  it("the sheet's open laugh has a jaw, and it is under the top of a shape's range", () => {
    expect(sheetJaw).toBeGreaterThan(0);
    expect(sheetJaw).toBeLessThanOrEqual(config.faces.checks.maxShapeValue);
  });

  for (const id of ["D1.r03", "D1.r01"]) {
    it.skipIf(!there(id))(`${id}, a row with no word: the jaw at each pulse is the pulse's alone, and none passes the sheet's number`, () => {
      const { f, note, jaw, beats } = read(id);
      expect(f.words).toEqual([]);
      expect(beats.length).toBeGreaterThan(0);
      for (const [, frame, level] of beats) expect(Math.abs(jaw[frame]! - note.size * level * sheetJaw)).toBeLessThan(0.02);
      expect(Math.max(...jaw)).toBeLessThanOrEqual(note.size * sheetJaw + 0.005);
    });
  }

  for (const id of ["D1.14", "D2.10"]) {
    it.skipIf(!there(id))(`${id}, a row with words and a voice: the voice's jaw stays on top of the pulse's jaw, inside the range of a shape`, () => {
      const { f, note, jaw, beats } = read(id);
      expect(f.words.length).toBeGreaterThan(0);
      expect(f.silent).toBe(false);
      expect(beats.length).toBeGreaterThan(0);
      // every pulse stands before the first word: the laugh is the line's lead
      for (const [, frame] of beats) expect(frame).toBeLessThan(f.words[0][0]);
      // at each pulse the jaw is the pulse's share or more (the voice's jaw on top), and at the biggest it is over it
      for (const [, frame, level] of beats) expect(jaw[frame]!).toBeGreaterThanOrEqual(note.size * level * sheetJaw - 0.005);
      const biggest = beats.find((b) => b[2] === 1)!;
      expect(jaw[biggest[1]]!).toBeGreaterThan(note.size * sheetJaw + 0.1);
      expect(Math.max(...jaw)).toBeLessThanOrEqual(config.faces.checks.maxShapeValue);
      // the cheeks keep the pulse's own number on top of the sheet's share (the lids no more open than before the laugh
      // went by the sheet): at the biggest pulse the cheek is over the laugh's size times the sheet's own number
      const cheek = decode(f.curves.cheekSquintLeft, f.frames);
      expect(cheek[biggest[1]]!).toBeGreaterThan(note.size * sheetCheek + 0.1);
      expect(Math.max(...cheek)).toBeLessThanOrEqual(config.faces.checks.maxShapeValue);
    });
  }

  it.skipIf(!there("D1.r03"))("D1.r03, a row with no word: the cheek at the biggest pulse stops at the sheet's number", () => {
    const { f, note, beats } = read("D1.r03");
    const cheek = decode(f.curves.cheekSquintLeft, f.frames);
    const biggest = beats.find((b) => b[2] === 1)!;
    expect(Math.abs(cheek[biggest[1]]! - note.size * sheetCheek)).toBeLessThan(0.02);
  });
});
