// THE CIGAR'S CLENCH THROUGH A LAUGH (the lead's ruling of 2 December 2026, 4:50 PM MT).
// The man's own shape (Sal's `sal_cigarClench`) holds the rest's number through a laugh by the sheet: the bake does
// not take the sheet's own clench (0.7 in "open laugh") at a pulse. The sheet's number stays the head's sheet number.
// Measured before the ruling, on the head of that day: with the sheet's clench at the pulses of D1.14 the cigar stood
// 17 points and 6.1 mm under the skin at 0.533 s, against 14 points and 4.5 mm with the rest's clench.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module with no types
import { loadAll, makeRow } from "../pipeline/faces/faces.mjs";

type Row = { id: string; speaker: string };
type RowFile = { man: string; frames: number; curves: Record<string, string | number>; accents: [string, number, number][] };
const all = loadAll({ needDict: false });
const rest = all.data.style.men.Sal.own.sal_cigarClench as number;
const row = (id: string) => (all.rows as Row[]).find((r) => r.id === id)!;
const withSheet = (change: Record<string, number>) => {
  const presets = JSON.parse(JSON.stringify(all.presets));
  Object.assign(presets.Sal.presets["open laugh"], change);
  return { ...all, presets };
};
const decode = (value: string | number | undefined, frames: number): number[] => (value === undefined ? new Array<number>(frames).fill(0) : typeof value === "number" ? new Array<number>(frames).fill(value / 255) : [...Buffer.from(value, "base64")].map((b) => b / 255));

describe("Sal's clench on the cigar through a laugh by the sheet", () => {
  it("the rest's clench is the whole of it, and the sheet's open laugh names a smaller one", () => {
    expect(rest).toBe(1);
    const sheet = all.presets.Sal.presets["open laugh"].sal_cigarClench as number;
    expect(sheet).toBeGreaterThan(0);
    expect(sheet).toBeLessThan(rest);
  });

  // rows with no word: made here with no voice, the laugh is the whole row
  for (const id of ["F1.02", "D1.r03", "G5.r01"]) {
    it(`${id}, made silent: the clench is the rest's at every frame, at the pulses too`, () => {
      const f = makeRow(all, row(id), { voice: false }).file as RowFile;
      const beats = f.accents.filter((a) => a[0] === "beat");
      expect(beats.length).toBeGreaterThan(0);
      expect(f.curves.sal_cigarClench).toBe(Math.round(rest * 255));
      // the laugh is there: the smile the sheet gives stands at its biggest pulse
      const smile = decode(f.curves.mouthSmileLeft, f.frames);
      expect(smile[beats.find((b) => b[2] === 1)![1]]!).toBeGreaterThan(0.3);
    });

    it(`${id}: whatever clench the sheet names, the row is the same row; another number of the sheet does move it`, () => {
      const plain = makeRow(all, row(id), { voice: false }).text as string;
      for (const clench of [0, 0.3, 1]) expect(makeRow(withSheet({ sal_cigarClench: clench }), row(id), { voice: false }).text).toBe(plain);
      expect(makeRow(withSheet({ mouthSmileLeft: 0.2 }), row(id), { voice: false }).text).not.toBe(plain);
    });
  }

  for (const id of ["D1.14", "D2.10"]) {
    it(`${id}, a row with words and a voice, read from the bake: it has its pulses, and the clench is the rest's, one number for the whole row`, () => {
      const f = JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8")) as RowFile;
      expect(f.accents.filter((a) => a[0] === "beat").length).toBeGreaterThan(2);
      expect(f.curves.sal_cigarClench).toBe(Math.round(rest * 255));
    });
  }

  it("in every one of Sal's row files of the bake the clench is the rest's, one number for the whole row", () => {
    const files = readdirSync("public/faces").filter((f) => f.endsWith(".json") && f !== "index.json");
    let sals = 0;
    for (const name of files) {
      const f = JSON.parse(readFileSync(`public/faces/${name}`, "utf8")) as RowFile;
      if (f.man !== "Sal") continue;
      sals++;
      if (f.curves.sal_cigarClench !== Math.round(rest * 255)) throw new Error(`${name}: the clench is ${typeof f.curves.sal_cigarClench === "number" ? f.curves.sal_cigarClench : "a curve"}, not ${Math.round(rest * 255)}`);
    }
    expect(sals).toBeGreaterThan(200);
  });
});
