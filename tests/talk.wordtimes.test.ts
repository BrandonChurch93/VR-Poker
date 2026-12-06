// Captions by the checked word times (kit/11-TALK.md, section 6: "With a voice file the caption follows the
// file's own timing data"; kit/addenda/009, section 4). The data is public/audio/manifest.json,
// items[row].timing. Where timing.passed is true a caption's parts start on their first word's own time;
// where it is false or absent the parts are shared out by characters as before.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { captionParts, silentSeconds, useWordTimes, wordTimesOf } from "../src/talk/captions";
import { LINE } from "../src/talk/data";

interface Timing {
  passed: boolean;
  sound: { from: number; to: number };
  words: { w: string; start: number; end: number }[];
}
const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { items: Record<string, { kind: string; pieces: { seconds: number }[]; timing?: Timing }> };
const timed = Object.entries(list.items).filter(([, item]) => item.timing);
const hz = config.clock.tickHz;
const tickOf = (seconds: number) => Math.round(seconds * hz);
const lineTicks = (id: string) => tickOf(list.items[id].pieces[0].seconds);
const lateBy = (t: Timing) => (t.words.length ? t.words[0].start - t.sound.from : 0);

describe("captions by the checked word times", () => {
  let read = { rows: 0, kept: 0 };
  beforeAll(() => {
    read = useWordTimes(list);
  });
  afterAll(() => {
    useWordTimes(null);
  });

  it("reads the timing of the 441 voice rows and keeps the 403 spoken lines that passed; 11 did not pass (A5.07 and D1.13 among them), and C6.21 has no word to keep", () => {
    // 430 rows passed. 27 of them have no word to time: four wordless cues (no caption), the wordless sounds of block
    // F1 made alone that are kept (no caption; the lead's mails B582 and B591, Dec 5, 2026; none before F1.33), and the
    // line C6.21, whose cut of Dec 5, 2026 carries no word (its caption is shared out by characters). 403 are kept.
    // The numbers pinned here are the list's as it stands on this commit. Before the ninth owner's Job 3 (Dec 5,
    // 2026) they were 76 rows, 74 passed, 69 kept, A5.07 and D1.13 not passed, 30 late first words. The lead's
    // rulings B544 (2) and B565 (4): only the pinned numbers change, and they are written again in the same commit
    // as every change of the list, by `node pipeline/sound/marknumbers.mjs --before <commit> --write`, which
    // prints each number's before, after and cause for the commit's message. No tip is pushed with this test failed.
    const passed = timed.filter(([, item]) => item.timing!.passed);
    expect(passed.length).toBe(430);
    expect(passed.filter(([, item]) => item.timing!.words.length === 0).map(([id]) => `${id} ${LINE.get(id)!.kind}`).sort()).toEqual(["B2.r01 cue", "B6.r01 cue", "C10.r01 cue", "C6.21 line", "C8.r01 cue", "D1.r01 cue", "D1.r02 cue", "D1.r03 cue", "D2.106 sound", "D2.r01 cue", "D2.r04 cue", "F1.03 sound", "F1.04 sound", "F1.18 sound", "F1.19 sound", "F1.20 sound", "F1.22 sound", "F1.23 sound", "F1.24 sound", "F1.25 sound", "F1.27 sound", "F1.29 sound", "F1.31 sound", "F1.32 sound", "F1.33 sound", "F1.34 sound", "F1.35 sound"]);
    expect(read).toEqual({ rows: 441, kept: 403 });
    expect(timed.filter(([, item]) => !item.timing!.passed).map(([id]) => id).sort()).toEqual(["A10.30", "A13.06", "A3.16", "A5.07", "A9.11", "A9.20", "B6.04", "C11.06", "D1.13", "D1.157", "D1.17"]);
    for (const id of ["A10.30", "A13.06", "A3.16", "A5.07", "A9.11", "A9.20", "B6.04", "C11.06", "C6.21", "D1.13", "D1.157", "D1.17"]) expect(wordTimesOf(id)).toBeNull();
    // Every kept row's words are found, in order, in the row's spoken words: none falls back to characters.
    for (const [id, item] of timed) {
      if (!item.timing!.passed || item.kind !== "line") continue;
      let at = 0;
      for (const word of item.timing!.words) {
        const i = LINE.get(id)!.spoken.indexOf(word.w, at);
        expect(i, `${id} ${word.w}`).toBeGreaterThanOrEqual(0);
        at = i + word.w.length;
      }
    }
    // The first word comes more than 0.1 s after the first sound on 163 of the 441 rows, 159 of them among the 430 that passed.
    // Before the ninth owner's Job 3: 30 of the 76 rows, all 30 among the 74.
    // (It was 31 while C6.21 shipped as a word 2.14 s after its first sound; it has no word now.)
    expect(timed.filter(([, item]) => lateBy(item.timing!) > 0.1).length).toBe(163);
    expect(timed.filter(([, item]) => item.timing!.passed && lateBy(item.timing!) > 0.1).length).toBe(159);
  });

  it("three rows with a late first word: the caption starts on the first word's own tick, not with the file", () => {
    const seen: string[] = [];
    for (const id of ["D2.10", "C14.02", "A6.79"]) {
      const t = list.items[id].timing!;
      expect(t.passed, id).toBe(true);
      expect(lateBy(t), id).toBeGreaterThan(1);
      const start = 1000;
      const end = start + lineTicks(id);
      const parts = captionParts(id, start, end);
      expect(parts.length, id).toBe(1);
      expect(parts[0].startTick, id).toBe(start + tickOf(t.words[0].start));
      expect(parts[0].endTick, id).toBe(end);
      // By characters, as it was: the words stand from the file's first tick.
      const before = captionParts(id, start, end, config, null);
      expect(before[0].startTick, id).toBe(start);
      expect(before[0].endTick, id).toBe(end);
      seen.push(`${id}: first word ${t.words[0].start} s into the file, caption from tick ${parts[0].startTick - start} of ${end - start} (before: 0)`);
    }
    console.log(seen.join("\n"));
  });

  it("the two timed rows shown in multiple parts change part on each next part's first word", () => {
    const seen: string[] = [];
    for (const [id, expectedParts] of [["D2.03", 3], ["D2.79", 2]] as const) {
      const t = list.items[id].timing!;
      const text = LINE.get(id)!.spoken;
      const start = 500;
      const end = start + lineTicks(id);
      const parts = captionParts(id, start, end);
      const before = captionParts(id, start, end, config, null);
      expect(parts.length, id).toBe(expectedParts);
      // The same rows and the same words in each part: only the ticks follow the file.
      expect(parts.map((p) => p.rows), id).toEqual(before.map((p) => p.rows));
      let at = 0;
      const places = t.words.map((word) => {
        const i = text.indexOf(word.w, at);
        at = i + word.w.length;
        return i;
      });
      expect(parts[0].startTick, id).toBe(start + tickOf(t.words[0].start));
      expect(parts[parts.length - 1].endTick, id).toBe(end);
      for (let pi = 1; pi < parts.length; pi++) {
        const word = t.words[places.findIndex((i) => i >= parts[pi].from)];
        expect(text.slice(parts[pi].from).startsWith(word.w), `${id} part ${pi + 1}`).toBe(true);
        expect(parts[pi - 1].endTick, `${id} part ${pi}`).toBe(start + tickOf(word.start));
        expect(parts[pi].startTick, `${id} part ${pi + 1}`).toBe(start + tickOf(word.start));
        seen.push(`${id}: part ${pi + 1} opens with "${word.w}" at ${word.start} s: tick ${parts[pi].startTick - start} of ${end - start} by the word, ${before[pi].startTick - start} by characters`);
      }
    }
    console.log(seen.join("\n"));
  });

  it("rows that did not pass, and rows with no timing, are shared out by characters as before", () => {
    for (const id of ["A3.13", "A5.07", "C6.21", "D1.13"]) {
      if (LINE.get(id)!.kind !== "line") continue;
      expect(captionParts(id, 100, 700), id).toEqual(captionParts(id, 100, 700, config, null));
    }
    // With no list read (a night with no sound files, and every other test), nothing changes for any row.
    useWordTimes(null);
    for (const [id] of timed) if (LINE.get(id)!.kind === "line") expect(captionParts(id, 100, 700), id).toEqual(captionParts(id, 100, 700, config, null));
    useWordTimes(list);
  });

  it("a take and a live night hang the caption on the same tick: the first word's", async () => {
    await readTheList();
    // A row whose first word is late (list read gives every voice line its file length, matching the page).
    const id = "D2.71";
    const first = list.items[id].timing!.words[0].start;
    expect(first).toBeGreaterThan(0.5);
    expect(silentSeconds(id)).toBeGreaterThan(first + 0.3);
    const firstShown = (mode: "capture" | "live") => {
      const night = startNight({ preset: "night.later", mode, line: id, autoplay: false });
      for (let t = 0; t < 600; t++) {
        night.engine.step(1);
        const caption = night.engine.world.ui.captions.find((c) => c.lineId === id);
        const line = night.engine.world.talk.speaking.find((l) => l.lineId === id);
        if (caption && line) return { shown: night.engine.world.tick - 1 - line.startTick, from: caption.fromTick - line.startTick };
      }
      return null;
    };
    const take = firstShown("capture");
    const live = firstShown("live");
    expect(take).not.toBeNull();
    expect(take!.from).toBe(tickOf(first));
    expect(take!.shown).toBe(tickOf(first));
    expect(live).toEqual(take);
    console.log(`${id}: first word ${first} s into the file; the caption is first shown ${take!.shown} ticks after the line starts, in a take and in a live night alike.`);
  });
});
