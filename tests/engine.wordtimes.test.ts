// The page asks the sound for each line's word times (sound.lineTiming) and no longer fetches the list of
// sounds a second time (src/main.ts, loadWordTimes; src/capture/wordtimes.ts). What the captions keep must
// be what they kept when the page handed them the list as it came off the wire: the same rows, the same words.
import { readFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { wordTimesList } from "../src/capture/wordtimes";
import { lineTimingFrom, readManifest } from "../src/sound/manifest";
import { useWordTimes, wordTimesOf } from "../src/talk/captions";
import { LINE } from "../src/talk/data";

const raw = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { items: Record<string, { kind: string; timing?: unknown }> };

describe("the word times the page gives the captions", () => {
  afterAll(() => void useWordTimes(null));

  it("asked of the sound line by line, they are the ones the list itself holds", () => {
    const fromWire = useWordTimes(raw);
    const before = new Map([...LINE.keys()].map((id) => [id, wordTimesOf(id)]));
    const lineTiming = lineTimingFrom(readManifest(raw).manifest);
    const asked = useWordTimes(wordTimesList(LINE.keys(), lineTiming));
    console.log(`the shipped list: ${fromWire.rows} rows with timing, ${fromWire.kept} kept, read off the wire; ${asked.rows} and ${asked.kept} asked of the sound line by line; ${LINE.size} lines in the script`);
    expect(fromWire.kept).toBeGreaterThan(0);
    expect(asked).toEqual(fromWire);
    for (const id of LINE.keys()) expect(wordTimesOf(id), id).toEqual(before.get(id));
  });

  it("a line the sound has no timing for is left out, and no list at all empties the store", () => {
    expect(wordTimesList(["A1.01", "A1.02"], (id) => (id === "A1.01" ? { passed: true, words: [{ w: "Kid", start: 0, end: 0.2 }] } : undefined))).toEqual({ items: { "A1.01": { timing: { passed: true, words: [{ w: "Kid", start: 0, end: 0.2 }] } } } });
    expect(useWordTimes(wordTimesList(LINE.keys(), () => undefined))).toEqual({ rows: 0, kept: 0 });
  });
});
