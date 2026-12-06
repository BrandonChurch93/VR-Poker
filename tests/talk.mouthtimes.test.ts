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

/**
 * NOT MET, by name (the lead's rulings B1301 (2) and B1311 (2), (3), Dec 5, 2026). No free tool could place these
 * rows' words on their sound: the forced aligner is not sure of a word, and no hearing wrote the row's words one
 * for one. Their word times in the list of sounds are the service's letter times as they came (`timing.passed`
 * false), and their mouth files are made from those same times: so the comparison below is of a thing with itself
 * and proves nothing for them. They stand against the bar until their words are placed. Nothing is bought for them.
 * The list cannot grow unseen: its length is asserted; it must be, row for row, the rows with a voice file whose
 * word times did not pass; each mouth file on it is made from `service`. A row whose words are placed leaves the
 * list, and then it is read by the bar like every other row.
 * (The three first rows were to go back to their files of f37411b2, made from letters with no sound read. The
 * faces' own check, `npm run faces -- check` in tests/pipeline-faces.test.ts, fails on a file the maker does not
 * make, so they stand as the maker writes them: the lead's ruling B1315 (5).)
 */
const NOT_MET: Record<string, string> = {};
const NOT_MET_ROWS = 0;
/**
 * The three rows that stood NOT MET until Dec 6, 2026 left the list on the lead's ruling B1368, Dec 6, 2026,
 * 1:15 AM MT, each mended at no credits and with no sound file changed (pipeline/sound/lib/retime.mjs):
 * A3.16 (Sal, 1.75 s, "Forty to you."), by (1): named for the second way; the hearing's middle word held a measured
 *   silence and starts at that silence's end. Where the last word starts stays UNKNOWN between the tools.
 * A10.30 (Donnie, 1.57 s, "Aw, man."), by (2): the forced aligner given the words both hearings wrote ("Oh, man."),
 *   its two times on the row's two words by their place; the first word starts at the file's first sounding slice
 *   by ruling, not by a tool's reading. The caption stays (B1165).
 * D1.157 (Vince, 1.76 s, "Jag älskar dig."), by (3): named for the second way; heard by the model of many languages
 *   told the row's language (pipeline/sound/row-languages.json), with the line of (1).
 * `state` is what the sound's timing must say of each, so that a row cannot change its way unseen.
 */
const BY_B1368: Record<string, { state: string; by: string }> = {
  "A3.16": { state: "placed by a second way: the word times of a hearing", by: "small.en" },
  "A10.30": { state: "placed by the forced aligner on the words the hearings wrote", by: "the forced aligner, given the words the hearings wrote" },
  "D1.157": { state: "placed by a second way: the word times of a hearing", by: "small, told the language sv" },
};
/**
 * A5.07 (Vince, 0.85 s, "One.") left the list on the lead's ruling B1337 (2), Dec 5, 2026, 11:41 PM MT: "a line of
 * one word needs no aligner; read the word's start and end off the file's own envelope (name your threshold), make
 * its mouth file from those and write the row's source as the envelope; no paid call." Its one word runs from the
 * file's first sounding slice to its last (slices of 0.01 s; a slice sounds within 40 dB of the file's own peak:
 * pipeline/sound/lib/retime.mjs, ENVELOPE). No tool placed the word and nobody heard it.
 */
const BY_ENVELOPE = ["A5.07"];

interface Piece { file: string; seconds: number }
interface SoundWord { w: string; start: number; end: number }
interface Item { pieces?: Piece[]; timing?: { passed?: boolean; state?: string; by?: string; sound?: { from: number; to: number }; words?: SoundWord[] } }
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
    console.log(`MEASURED mouth files as made: ${rows.length} rows with a voice file and a mouth file, ${words} words in their sounds, ${bad.length} rows outside, ${Object.keys(NOT_MET).length} named NOT MET (${Object.keys(NOT_MET).join(", ")}). Those rows are compared with their own source and prove nothing.`);
    expect(bad.map((r) => `${r.id} (mouth file made from: ${r.from}): ${r.why[0]}${r.why.length > 1 ? `, and ${r.why.length - 1} more` : ""}`)).toEqual([]);
  });

  it("no mouth file of a row with a voice file is made silent, from letters with no sound read", () => {
    expect(rows.filter((r) => r.mouth.timing?.from === "silent").map((r) => r.id)).toEqual([]);
  });

  it(`the rows named NOT MET are ${NOT_MET_ROWS}: row for row the rows whose word times did not pass, each with its reason; a row that is placed leaves the list and must pass`, () => {
    expect(Object.keys(NOT_MET).length).toBe(NOT_MET_ROWS);
    const unplaced = rows.filter((r) => (r.item.timing?.words?.length ?? 0) > 0 && r.item.timing?.passed !== true).map((r) => r.id);
    expect([...unplaced].sort()).toEqual(Object.keys(NOT_MET).sort());
    const faults: string[] = [];
    for (const [id, why] of Object.entries(NOT_MET)) {
      const r = rows.find((x) => x.id === id);
      if (why.length < 20) faults.push(`${id}: no reason stands beside it`);
      if (!r) { faults.push(`${id}: no row with a voice file and a mouth file`); continue; }
      if (r.mouth.timing?.from !== "service") faults.push(`${id}: its mouth file is made from ${r.mouth.timing?.from}, not from the service's times`);
    }
    expect(faults).toEqual([]);
    // No row is on both lists.
    expect(BY_ENVELOPE.filter((id) => id in NOT_MET)).toEqual([]);
    expect(Object.keys(BY_B1368).filter((id) => id in NOT_MET)).toEqual([]);
    // Every row not on the list stands on word times that passed, or has no word (pulses read from the sound).
    expect(rows.filter((r) => !(r.id in NOT_MET) && !["checked", "pulses"].includes(r.mouth.timing?.from ?? "?")).map((r) => `${r.id}: ${r.mouth.timing?.from}`)).toEqual([]);
  });

  it("the rows placed by the file's own envelope (B1337 (2)) are the one the lead named: one word, from the sound's first slice to its last, and the sound's timing says the envelope is its source", () => {
    const placed = rows.filter((r) => (r.item.timing?.state ?? "").includes("envelope") || (r.item.timing?.by ?? "").includes("envelope")).map((r) => r.id);
    expect([...placed].sort()).toEqual([...BY_ENVELOPE].sort());
    for (const id of BY_ENVELOPE) {
      const r = rows.find((x) => x.id === id)!;
      const t = r.item.timing!;
      expect(t.passed).toBe(true);
      expect(t.by).toBe("the file's own envelope");
      expect(t.words!.length).toBe(1);
      expect(t.words![0]!.start).toBe(t.sound!.from);
      expect(t.words![0]!.end).toBe(t.sound!.to);
      expect(r.mouth.words!.length).toBe(1);
      expect(outside(id, r.item, r.mouth)).toEqual([]);
    }
  });

  it("the three rows mended on the lead's ruling B1368 pass, each by the way he named, with its mouth file made from the checked times and inside the bar", () => {
    for (const [id, want] of Object.entries(BY_B1368)) {
      const r = rows.find((x) => x.id === id)!;
      expect(r, id).toBeDefined();
      const t = r.item.timing!;
      expect(t.passed, id).toBe(true);
      expect(t.state ?? "", id).toContain(want.state);
      expect(t.by ?? "", id).toContain(want.by);
      expect(r.mouth.timing?.from, id).toBe("checked");
      expect(outside(id, r.item, r.mouth), id).toEqual([]);
    }
    // A10.30: its first word starts at the file's first sounding slice (the ruling), its last ends inside the sound.
    const d = rows.find((x) => x.id === "A10.30")!.item.timing!;
    expect(d.words!.length).toBe(2);
    expect(d.words![0]!.start).toBe(d.sound!.from);
    // A3.16 and D1.157: three words each, none starting before the file's first sound.
    for (const id of ["A3.16", "D1.157"]) {
      const t = rows.find((x) => x.id === id)!.item.timing!;
      expect(t.words!.length, id).toBe(3);
      expect(t.words![0]!.start, id).toBeGreaterThanOrEqual(t.sound!.from);
    }
  });
});
