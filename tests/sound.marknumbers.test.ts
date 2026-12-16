// The writer of the numbers two tests pin on the list of sound files (pipeline/sound/marknumbers.mjs `--write`).
// The lead's rulings B544 (2a) and B565 (4), Dec 5, 2026: only the pinned numbers change; no assertion is removed,
// loosened to a range, or skipped; the numbers go in the same commit as the list's change, with one line in the
// commit's message saying why each number moved (before, after). Held here: the writer touches numbers and the ids
// of the rows not passed and nothing else, on the two tests as they stand; it refuses a text it does not know.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { writePins, pinsLine, pinnedNight, pinnedSilentNight, lateOfList, wordTimesOfList, noWordStrangers, NO_WORD, sharedOutIn, sharedOutOf } from "../pipeline/sound/marknumbers.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const wordText = readFileSync(join(root, "tests/talk.wordtimes.test.ts"), "utf8");
const listText = readFileSync(join(root, "tests/livesound.listread.test.ts"), "utf8");
const pins = { rows: 901, passed: 892, kept: 887, notPassed: ["A5.07", "D1.13", "Z9.99"], passedWithNoWord: ["C6.21", "D1.r01", "D1.r03", "D2.r01", "D2.r04", "F1.33", "F1.35"], noWordKinds: ["C6.21 line", "D1.r01 cue", "D1.r03 cue", "D2.r01 cue", "D2.r04 cue", "F1.33 sound", "F1.35 sound"], late: 333, latePassed: 331, tick: 71234, soundRows: 2001 };
// Every run of digits (with its commas) and every list of quoted ids becomes one mark: what is left is the text.
// A list with no id in it (`[]`) is a list of ids too: since Dec 6, 2026 (the lead's ruling B1368) no row of the
// list of files is left not passed, and the word test's list of them stands empty.
const shape = (t: string) => t.replace(/( did not pass) \([^)]*\)/, "$1 (IDS)").replace(/\[(?:"[A-Z]\d+\.[\w.]+(?: (?:line|cue|sound))?"(?:, )?)*\]/g, "[IDS]").replace(/\d[\d,]*/g, "N");

describe("the pinned numbers of the list are written by a tool that changes numbers only (B544 (2a), B565 (4))", () => {
  it("writes every pinned number into the two tests as they stand, and nothing but numbers and ids changes", () => {
    const out = writePins(wordText, listText, pins);
    expect(shape(out.wordText)).toBe(shape(wordText));
    expect(shape(out.listText)).toBe(shape(listText));
    // The title's own words name the rows not passed, the ids as the list has them.
    expect(out.wordText).toContain("3 did not pass (A5.07, D1.13, Z9.99), and C6.21 has no word to keep");
    expect(out.wordText).toContain("expect(passed.length).toBe(892);");
    expect(out.wordText).toContain("expect(read).toEqual({ rows: 901, kept: 887 });");
    expect(out.wordText).toContain('.sort()).toEqual(["A5.07", "D1.13", "Z9.99"]);');
    expect(out.wordText).toContain('for (const id of ["A5.07", "C6.21", "D1.13", "Z9.99"]) expect(wordTimesOf(id)).toBeNull();');
    // The passed rows with no word: the five of before, and the rows of block F1 made alone that are kept (B582, B591).
    expect(out.wordText).toContain('.kind}`).sort()).toEqual(["C6.21 line", "D1.r01 cue", "D1.r03 cue", "D2.r01 cue", "D2.r04 cue", "F1.33 sound", "F1.35 sound"]);');
    expect(out.wordText).toContain("// 892 rows passed. 7 of them have no word to time:");
    expect(out.wordText).toContain("lateBy(item.timing!) > 0.1).length).toBe(333);");
    expect(out.wordText).toContain("item.timing!.passed && lateBy(item.timing!) > 0.1).length).toBe(331);");
    expect(out.listText).toContain('expect(first(list)).toContain("ends in tick 71234");');
    expect(out.listText).toContain("seed 2: the list read ends in tick 71,234 with 2,001 sound rows;");
    expect(pinnedNight(out.listText)).toEqual({ endedAt: 71234, rows: 2001 });
    // The silent lengths' pins are not the list's: they stay where no night with silent lengths is handed in.
    // Read from the test as it stands, not written here: the pin is the lead's and moves with the night (it was 67,201
    // when this line named it; 67,217 on Dec 16, 2026), and this test asks only that the tool leaves it alone.
    const silentPin = listText.match(/expect\(first\(silent\)\)\.toContain\("ends in tick \d+"\);/g) ?? [];
    expect(silentPin.length).toBe(1);
    expect(out.listText).toContain(silentPin[0]!);
    expect(pinnedSilentNight(out.listText)).toEqual(pinnedSilentNight(listText));
    // As many assertions after as before: none removed, none skipped, none turned into a range.
    const count = (t: string, re: RegExp) => (t.match(re) ?? []).length;
    for (const [a, b] of [[wordText, out.wordText], [listText, out.listText]]) {
      expect(count(b, /expect\(/g)).toBe(count(a, /expect\(/g));
      expect(count(b, /\.toBe\(|\.toEqual\(/g)).toBe(count(a, /\.toBe\(|\.toEqual\(/g));
      expect(count(b, /\.skip|\.todo|toBeGreaterThan|toBeLessThan|toBeCloseTo/g)).toBe(count(a, /\.skip|\.todo|toBeGreaterThan|toBeLessThan|toBeCloseTo/g));
    }
  });

  it("the night with silent lengths is written where it is handed in: its tick and rows, in four places, and nothing else (the joiner's mail, Dec 5, 2026, 8:53 AM MT)", () => {
    const out = writePins(wordText, listText, { ...pins, silent: { tick: 67123, rows: 1866 } });
    expect(shape(out.listText)).toBe(shape(listText));
    expect(out.wordText).toBe(writePins(wordText, listText, pins).wordText);
    expect(out.listText).toContain("with `--silent-lengths` (tick 67,123)");
    expect(out.listText).toContain("silent lengths in tick 67,123 with 1,866;");
    expect(out.listText).toContain('expect(first(silent)).toContain("ends in tick 67123");');
    expect(pinnedSilentNight(out.listText)).toEqual({ endedAt: 67123, rows: 1866 });
    // The list read's own pins are the ones handed in, not the silent night's.
    expect(pinnedNight(out.listText)).toEqual({ endedAt: 71234, rows: 2001 });
    const count = (t: string, re: RegExp) => (t.match(re) ?? []).length;
    expect(count(out.listText, /expect\(/g)).toBe(count(listText, /expect\(/g));
    expect(() => writePins(wordText, listText.replace('linesTimed: "silent lengths", linesTimedFromList: 0', 'linesTimed: "silent lengths", linesTimedFromList: 1'), { ...pins, silent: { tick: 1, rows: 1 } })).toThrow(/with silent lengths/);
    // The commit's line names it, with what moves it; a silent night that did not move is not named.
    const a = { ...pins, silent: { tick: 67059, rows: 1869 } };
    const line = pinsLine(a, { ...pins, silent: { tick: 67059, rows: 1866 } }, { moved: [], sum: 0 }, "the faces' merge");
    expect(line).toContain("seed 2's sound rows with silent lengths 1,869 -> 1,866.");
    expect(line).not.toContain("last tick with silent lengths");
    expect(line).toContain("no sound file moves it, only the game's code.");
    expect(pinsLine(a, a, { moved: [], sum: 0 }, "")).toBe("Pinned numbers (B565 (4)): none moved.");
    expect(pinsLine(a, { ...a, tick: 71300 }, { moved: [], sum: 0 }, "")).not.toContain("silent lengths");
  });

  it("written twice with the same numbers, the texts do not move", () => {
    const once = writePins(wordText, listText, pins);
    const twice = writePins(once.wordText, once.listText, pins);
    expect(twice).toEqual(once);
  });

  it("refuses a text where a pinned line is not found exactly once, and writes nothing", () => {
    expect(() => writePins(wordText.replace("expect(passed.length).toBe(", "expect(passed.length).toBeGreaterThan("), listText, pins)).toThrow(/not found exactly once \(0\): passed/);
    expect(() => writePins(wordText, listText.replace(/expect\(first\(list\)\)\.toContain\("ends in tick \d+"\);/, ""), pins)).toThrow(/the first line's tick/);
  });

  it("a passed row with no word is written only if it is one of the five or a row of the list that goes first", () => {
    expect(noWordStrangers(NO_WORD, [])).toEqual([]);
    expect(noWordStrangers([...NO_WORD, "F1.33"], ["F1.31", "F1.33"])).toEqual([]);
    expect(noWordStrangers([...NO_WORD, "F1.33"], [])).toEqual(["F1.33"]);
    expect(noWordStrangers([...NO_WORD, "A6.18"], ["F1.33"])).toEqual(["A6.18"]);
    expect(noWordStrangers(NO_WORD.filter((id: string) => id !== "C6.21"), [])).toEqual(["C6.21 (gone)"]);
    const a = { ...pins, passedWithNoWord: NO_WORD };
    expect(pinsLine(a, pins, { moved: [], sum: 0 }, "x")).toContain("passed with no word [C6.21 D1.r01 D1.r03 D2.r01 D2.r04] -> [C6.21 D1.r01 D1.r03 D2.r01 D2.r04 F1.33 F1.35]");
  });

  it("the commit's line names each number that moved, before and after, with its cause, and none that did not", () => {
    const a = { ...pins, notPassed: ["A5.07", "D1.13"] };
    const b = { ...pins, rows: 902, passed: 893, kept: 888, notPassed: ["A5.07", "D1.13"], tick: 71300 };
    const line = pinsLine(a, b, { moved: [{ id: "A6.12", before: 1.5, now: 0.84, by: -0.66, newFile: true }], sum: -0.66 }, "the line A6.12 got its file");
    expect(line).toContain("rows with a timing 901 -> 902; passed 892 -> 893; kept 887 -> 888; seed 2's last tick 71,234 -> 71,300.");
    expect(line).toContain("Cause: the line A6.12 got its file; 1 line changed length (A6.12 -0.660 s, its own file where there was none), -0.660 s in all.");
    expect(line).not.toContain("late");
    expect(line).not.toContain("sound rows");
    expect(pinsLine(a, a, { moved: [], sum: 0 }, "")).toBe("Pinned numbers (B565 (4)): none moved.");
  });

  it("counts a late first word as the test does", () => {
    const list = { items: { a: { timing: { passed: true, words: [{ w: "x", start: 0.3, end: 0.5 }], sound: { from: 0.1, to: 0.6 } } }, b: { timing: { passed: false, words: [{ w: "x", start: 0.3, end: 0.5 }], sound: { from: 0.1, to: 0.6 } } }, c: { timing: { passed: true, words: [], sound: { from: 0, to: 1 } } }, d: {} } };
    expect(lateOfList(list)).toEqual({ late: 2, latePassed: 1 });
    expect(wordTimesOfList(list)).toMatchObject({ rows: 3, passed: 2, kept: 1, notPassed: ["b"], passedWithNoWord: ["c"] });
  });
});

describe("the rows the word test names as shared out by characters (the loop stopped itself on E1.14, Dec 5, 2026, 7:02 AM MT)", () => {
  const timing = (passed: boolean, words: number) => ({ timing: { passed, words: Array.from({ length: words }, () => ({ w: "a", start: 0, end: 1 })) } });
  const list = { items: { "A5.07": timing(false, 1), "C6.21": timing(true, 0), "D1.13": timing(false, 5), "E1.14": timing(true, 14) } };
  const rows = [{ id: "A1.01", kind: "sound" }, { id: "A5.07", kind: "line" }, { id: "B9.01", kind: "line" }, { id: "D1.154", kind: "line" }, { id: "E2.03", kind: "line" }];

  it("reads the ids the test names now", () => {
    const named: string[] = sharedOutIn(wordText)!;
    // Until Dec 6, 2026, 2:19 AM MT this line read `toBeGreaterThanOrEqual(3)`. A3.16's words were placed (the lead's
    // ruling B1368 (1)) and it left the list by the rule below; no row not passed is left to join in its place, so
    // the list names two rows (A6.53, which has no timing in the list of files; C6.21, which has no word).
    // Since Dec 6, 2026, 2:41 AM MT (the lead's ruling B1398 (2)) no floor stands here, neither 3 nor 2: the list
    // is pinned by id. A row that joins it or leaves it fails this test until a ruling names the row.
    // Dec 6, 2026, 10:39 PM MT (the lead's ruling B2143 (2)): A6.53 was placed in the list of files from its take 2
    // and left this list by the rule below. The tool's own rule put in its place the script's first line that has
    // no timing in the list of files, A11.01 (never bought; B2143 (3)(a) buys it); the join is named to the lead.
    // Dec 6, 2026, 11:22 PM MT (the lead's ruling B2180 (1)): "A11.01 in A6.53's place on the shared-out list" stands.
    // Dec 6, 2026, 11:13 PM MT (his ruling B2143 (3)(a)): A11.01's first take was bought and shipped with word times
    // that passed, so it left the list by the same rule, and the rule put in its place the script's next line with
    // no timing in the list of files, B9.09 (never bought; B2143 (3)(c) buys it). Named to the lead with the buying.
    // Dec 7, 2026, 2:27 AM MT (his ruling B2267 (1), rank 19 of the cut): B9.09's first take was bought and shipped
    // with word times that passed, so it left the list by the same rule, and the rule put in its place the script's
    // next line with no timing in the list of files, C1.03 (never bought; rank 30, not bought by B2267 (2)). Named to
    // the lead with the buying.
    // Dec 7, 2026, 11:22 AM MT (his ruling B2638 (2), the third group, on Brandon's word of 10:21 AM MST to finish
    // the rest of the audio): C1.03's first take was bought and shipped with word times that passed, so it left the
    // list by the same rule, and the rule put in its place the script's next line with no timing in the list of
    // files, H1.10 (two takes bought, held out for its words, listen-first, no third take: his ruling B2359 (2)).
    // Named to the lead with the buying.
    // Dec 7, 2026, 12:19 PM MT (his rulings B2728 (2) and B2731, on the same word of Brandon's): H1.10's third take
    // was bought and shipped with word times that passed, so it left the list by the same rule, and the script has no
    // further line with no timing in the list of files: C6.21 alone is named. Named to the lead with the buying.
    expect(named).toEqual(["C6.21"]);
    // Until Dec 6, 2026 this line read `toContain("A5.07")`. A5.07's one word was placed by the file's own envelope
    // (the lead's ruling B1337 (2)) and it left the list by the rule below. What the line held is kept without a
    // row's name: the list names a row of the list of files whose word times did not pass, while there is one.
    const items = (JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { timing?: { passed?: boolean; words?: unknown[] } }> }).items;
    const notPassed = (id: string) => Boolean(items[id]?.timing && items[id]!.timing!.passed !== true && items[id]!.timing!.words?.length);
    if (Object.keys(items).some(notPassed)) expect(named.filter(notPassed).length).toBeGreaterThanOrEqual(1);
    expect(named).not.toContain("A5.07");
    expect(named).toContain("C6.21");
    expect(sharedOutIn("no such list")).toBeNull();
  });

  it("a line that got word times that passed leaves the list; a row not passed, a row with no word and a row with no timing stay", () => {
    expect(sharedOutOf(["A5.07", "C6.21", "D1.13", "D1.154", "E1.14", "E2.03"], list, rows)).toEqual(["A5.07", "C6.21", "D1.13", "D1.154", "E2.03"]);
  });

  it("when no row with no timing is left in it, the script's first line with no timing joins, never a sound row", () => {
    const all = { items: { ...list.items, "D1.154": timing(true, 3), "E2.03": timing(true, 2) } };
    expect(sharedOutOf(["A5.07", "C6.21", "D1.13", "D1.154", "E2.03"], all, rows)).toEqual(["A5.07", "B9.01", "C6.21", "D1.13"]);
  });

  it("when no row that did not pass is left in it, the script's first line whose word times did not pass joins, never a row that passed", () => {
    const placed = { items: { ...list.items, "A5.07": timing(true, 1), "D1.154": timing(false, 3), "B9.01": timing(true, 2) } };
    // A5.07 leaves (its word times passed); D1.154 is the script's first line not passed; E2.03 has no timing and stays.
    expect(sharedOutOf(["A5.07", "C6.21", "E2.03"], placed, rows)).toEqual(["C6.21", "D1.154", "E2.03"]);
    // With no row not passed anywhere in the list of files, none joins.
    const none = { items: { "A5.07": timing(true, 1), "C6.21": timing(true, 0) } };
    expect(sharedOutOf(["A5.07", "C6.21", "E2.03"], none, rows)).toEqual(["C6.21", "E2.03"]);
  });

  it("is written into the test's text in place, the assertion beside it untouched, and the commit's line names the change", () => {
    const named: string[] = sharedOutIn(wordText)!;
    const to = [...named.filter((id: string) => id !== named[named.length - 1]), "Z9.99"];
    const out = writePins(wordText, listText, { ...pins, sharedOut: to });
    expect(sharedOutIn(out.wordText)).toEqual(to);
    expect(shape(out.wordText)).toBe(shape(wordText));
    expect(out.wordText).toContain("expect(captionParts(id, 100, 700), id).toEqual(captionParts(id, 100, 700, config, null));");
    const line = pinsLine({ ...pins, sharedOut: named }, { ...pins, sharedOut: to }, { moved: [], sum: 0 }, "");
    expect(line).toContain(`the rows named as shared out by characters [${named.join(" ")}] -> [${to.join(" ")}]`);
    expect(pinsLine({ ...pins, sharedOut: named }, { ...pins, sharedOut: named }, { moved: [], sum: 0 }, "")).toBe("Pinned numbers (B565 (4)): none moved.");
  });
});
