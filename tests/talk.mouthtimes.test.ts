// The mouth file against the sound it is drawn with, AS MADE (the lead's ruling B1298 (2), Dec 5, 2026).
// Every row with a voice file and a mouth file: each word of the mouth file (public/faces/<row>.json, `words`,
// in frames of its own `hz`) starts and ends within 0.10 s of the same word of the sound
// (public/audio/manifest.json, items.<row>.timing.words), and the two lengths agree within 0.02 s.
// No head is drawn here. The reading on the drawn head (bar (b) of B1298) is the faces' owner's test.
// Why it stands: read on Dec 5, 2026, 467 of the 568 mouth files had been made from letters with no sound
// read, and 430 of them held a word more than 0.10 s off the sound (the sound owner's report on B1291).
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/** Seconds a word of the mouth file may stand from the same word of the sound, at its start and at its end. */
const WORD_SECONDS = 0.1;
/** Seconds the mouth file's length may differ from the sound's. */
const LENGTH_SECONDS = 0.02;

interface Piece { file: string; seconds: number }
interface SoundWord { w: string; start: number; end: number }
interface Item { pieces?: Piece[]; timing?: { words?: SoundWord[] } }
interface MouthFile { seconds: number; hz: number; words?: [number, number, string][]; timing?: { from?: string } }

const manifest = JSON.parse(readFileSync(resolve("public/audio/manifest.json"), "utf8")) as { items: Record<string, Item> };

/** What is outside the bar for one row, in words; empty when the row is inside. */
const outside = (id: string, item: Item, mouth: MouthFile): string[] => {
  const why: string[] = [];
  const piece = item.pieces!.find((p) => p.file === `voice/${id}`)!;
  if (!(Math.abs(mouth.seconds - piece.seconds) <= LENGTH_SECONDS)) why.push(`the mouth file is ${mouth.seconds} s long, the sound ${piece.seconds} s`);
  const said = item.timing?.words ?? [];
  if (!said.length) return why; // a row with no word in its sound: the length alone
  const drawn = mouth.words ?? [];
  if (drawn.length !== said.length) return [...why, `the mouth file has ${drawn.length} words, the sound ${said.length}`];
  said.forEach((w, i) => {
    const start = drawn[i]![0] / mouth.hz;
    const end = drawn[i]![1] / mouth.hz;
    if (!(Math.abs(start - w.start) <= WORD_SECONDS)) why.push(`"${w.w}" starts at ${start.toFixed(3)} s on the mouth, ${w.start} s in the sound`);
    if (!(Math.abs(end - w.end) <= WORD_SECONDS)) why.push(`"${w.w}" ends at ${end.toFixed(3)} s on the mouth, ${w.end} s in the sound`);
  });
  return why;
};

describe("the mouth files as made, against the sounds (B1298 (2))", () => {
  const rows = Object.entries(manifest.items)
    .filter(([id, item]) => item.pieces?.some((p) => p.file === `voice/${id}`) && existsSync(resolve(`public/faces/${id}.json`)))
    .map(([id, item]) => ({ id, item, mouth: JSON.parse(readFileSync(resolve(`public/faces/${id}.json`), "utf8")) as MouthFile }));

  it("there are rows with a voice file and a mouth file to read", () => {
    expect(rows.length).toBeGreaterThan(0);
  });

  it(`every word of every mouth file is within ${WORD_SECONDS} s of the sound's, and the lengths within ${LENGTH_SECONDS} s`, () => {
    const bad = rows.map((r) => ({ id: r.id, from: r.mouth.timing?.from ?? "?", why: outside(r.id, r.item, r.mouth) })).filter((r) => r.why.length > 0);
    const words = rows.reduce((n, r) => n + (r.item.timing?.words?.length ?? 0), 0);
    console.log(`MEASURED mouth files as made: ${rows.length} rows with a voice file and a mouth file, ${words} words in their sounds, ${bad.length} rows outside.`);
    expect(bad.map((r) => `${r.id} (mouth file made from: ${r.from}): ${r.why[0]}${r.why.length > 1 ? `, and ${r.why.length - 1} more` : ""}`)).toEqual([]);
  });

  it("no mouth file of a row with a voice file is made silent, from letters with no sound read", () => {
    expect(rows.filter((r) => r.mouth.timing?.from === "silent").map((r) => r.id)).toEqual([]);
  });
});
