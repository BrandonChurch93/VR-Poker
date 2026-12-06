// The clip's record and the page's in-world words (the lead's B1730 (1), Dec 6, 2026).
// MEASURED before this: tools/clip.mjs wrote captions: false into the record of a clip whose frames 76 to 104
// carry the dark lower edge of a plate of the page's words (Sal, D2.10, the heads' merge 21, 1280x720: the top 24
// rows' mean brightness 17.0 of 255 with the plate, 138.8 with window.vrPoker.setCaptions(false) before the
// draw). The field was the tool's own --captions switch, which only turns the page's switch on; the page has it
// on unless it is switched off, and a take replays with its own.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error tools/clip.mjs is plain ESM without a .d.ts file
import { USAGE, captionsAskedOf, captionsRecordOf, platesOfChunks, signatureOf, wordSpansOf, wordSpansReader, wordsLineOf, wordsRowOf, wordsSeenOf } from "../tools/clip.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Since B1856 (2) the record says true only with the plate measured whole in the picture; the older rows pin the switches, so they carry this.
// Since B1870 (i) it says true only where the words owed were shown whole (state), so they carry that too.
const WHOLE = { atLeast: 0.98, voicedFrames: 29, plateFrames: 29, wholeFrames: 29, voicedWithoutPlate: 0, leastSeen: { frame: 76, man: "Sal", seen: 1 }, whole: true, state: "words shown whole", wordsOwedFrames: 20, wordsShownFrames: 20, wordsNotShown: { frames: 0, first: null, last: null }, voicedNoWordFrames: 7 };

describe("what the clip's record says of the page's words (captions)", () => {
  it("a take drawn with the page's switch on and its own switch on says captions: true, though --captions was not given", () => {
    const r = captionsRecordOf({ asked: null, pageFirst: true, pageLast: true, take: true, words: WHOLE });
    expect(r.captions).toBe(true);
    expect(r.captionsRead).toMatchObject({ asked: null, pageFirst: true, pageLast: true, take: true });
    expect(r.captionsRead.what).toContain("MEASURED by the recorder");
    expect(r.captionsRead.what).toContain("window.vrPoker.info().captions");
  });
  it("says false when the page's switch was off at both ends, or the take's own switch is off", () => {
    expect(captionsRecordOf({ asked: "off", pageFirst: false, pageLast: false, take: true })).toMatchObject({ captions: false, captionsRead: { asked: "off", pageFirst: false, pageLast: false, take: true } });
    expect(captionsRecordOf({ asked: null, pageFirst: true, pageLast: true, take: false }).captions).toBe(false);
  });
  it("says true when the switch was on at either end, and keeps both readings", () => {
    expect(captionsRecordOf({ asked: "off", pageFirst: true, pageLast: false, take: true, words: WHOLE })).toMatchObject({ captions: true, captionsRead: { pageFirst: true, pageLast: false } });
    expect(captionsRecordOf({ asked: "on", pageFirst: true, pageLast: true, take: null, words: WHOLE })).toMatchObject({ captions: true, captionsRead: { take: null } });
  });
  it("a page that does not say its switch: the record says NOT READ and falls back to what was asked", () => {
    const r = captionsRecordOf({ asked: null, pageFirst: undefined, pageLast: undefined, take: true });
    expect(r.captions).toBe(false);
    expect(r.captionsRead.what).toContain("NOT READ");
    expect(captionsRecordOf({ asked: "on", pageFirst: undefined, pageLast: undefined, take: true, words: WHOLE }).captions).toBe(true);
  });
  it("says it reads the switches, not the plates of a frame", () => {
    expect(captionsRecordOf({ asked: null, pageFirst: true, pageLast: true, take: true }).captionsRead.what).toContain("not which frames hold a plate");
  });
});

describe("the frames that hold a plate, where the page says how many plates a frame was drawn with (info().plates)", () => {
  it("platesOfChunks: the frames with a plate over every chunk; null where a chunk was drawn by a page that does not say", () => {
    expect(platesOfChunks([{ plates: [] }, { plates: [76, 77, 78] }, { plates: [104, 90] }])).toEqual({ frames: 5, first: 76, last: 104 });
    expect(platesOfChunks([{ plates: [] }, { plates: [] }])).toEqual({ frames: 0, first: null, last: null });
    expect(platesOfChunks([{ plates: [3] }, {}])).toBeNull();
    expect(platesOfChunks([{ plates: [3] }, { plates: null }])).toBeNull();
    expect(platesOfChunks([])).toBeNull();
  });
  it("the record carries them and says how they were read", () => {
    const r = captionsRecordOf({ asked: null, pageFirst: true, pageLast: true, take: true, plates: { frames: 29, first: 76, last: 104 }, words: WHOLE });
    expect(r.captions).toBe(true);
    expect(r.captionsRead.plates).toEqual({ frames: 29, first: 76, last: 104 });
    expect(r.captionsRead.what).toContain("window.vrPoker.info().plates after each frame");
    expect(r.captionsRead.what).not.toContain("not which frames hold a plate");
    // The switches on and no plate in any frame of the clip: both are said; since B1856 (2) the record does not say true for it.
    expect(captionsRecordOf({ asked: null, pageFirst: true, pageLast: true, take: true, plates: { frames: 0, first: null, last: null } })).toMatchObject({ captions: false, captionsRead: { plates: { frames: 0 } } });
    expect(captionsRecordOf({ asked: null, pageFirst: true, pageLast: true, take: true }).captionsRead.plates).toBeNull();
  });
});

describe("the switch --no-captions", () => {
  it("reads what was asked, and refuses both at once", () => {
    expect(captionsAskedOf({})).toBeNull();
    expect(captionsAskedOf({ captions: true })).toBe("on");
    expect(captionsAskedOf({ "no-captions": true })).toBe("off");
    expect(() => captionsAskedOf({ captions: true, "no-captions": true })).toThrow(/--captions and --no-captions/);
  });
  it("is named in the usage and is one of the tool's switches, and the page's switch is set off before the draw", () => {
    expect(USAGE).toContain("[--captions | --no-captions]");
    const text = readFileSync(join(root, "tools/clip.mjs"), "utf8");
    expect(text).toMatch(/switches: \[[^\]]*"no-captions"/);
    expect(text).toContain("window.vrPoker.setCaptions(false)");
  });
  it("a clip asked with the plates off never uses a chunk drawn with them on; a clip asked as before keeps its signature", () => {
    const before = { take: "t", view: "eyes", captions: false, from: 0 };
    expect(signatureOf({ ...before, ...(captionsAskedOf({}) === "off" ? { captionsOff: true } : {}) })).toBe(signatureOf(before));
    expect(signatureOf({ ...before, ...(captionsAskedOf({ "no-captions": true }) === "off" ? { captionsOff: true } : {}) })).not.toBe(signatureOf(before));
  });
});

// The lead's B1856 (2), Dec 6, 2026: Test Talk 21's three records said captions true while no plate of words was
// in the picture (the seat at 3x: the plate hangs where the player's eyes look, above this frame). A record that
// says so does not read what it names. Now the tool prints, for each drawn frame in which a line sounds, the
// plate's box in px inside the frame and the share of it that is seen (the page's info().plateBoxes), and the
// record says captions true only when that share is 0.98 or more.
describe("captions true only when the whole plate is in the picture (B1856 (2))", () => {
  const on = { asked: "on", pageFirst: true, pageLast: true, take: true };
  const whole = { man: "Sal", box: [400, 40, 880, 120], seen: 1 };
  const edge = { man: "Sal", box: [400, -70, 880, 6], seen: 0.079 };
  it("wordsRowOf: a frame's row where a line sounds or a plate is drawn; none for a silent frame; null where the page gives no boxes", () => {
    expect(wordsRowOf(76, { speaking: 1, boxes: [whole] })).toEqual({ frame: 76, sounds: 1, plates: [whole] });
    expect(wordsRowOf(9, { speaking: 1, boxes: [] })).toEqual({ frame: 9, sounds: 1, plates: [] });
    // The page's sheets are used in order whoever speaks: the plate is named by the caption's speaker, not the sheet.
    expect(wordsRowOf(8, { speaking: 1, speakers: ["Vince"], boxes: [{ sheet: "ui.caption.Sal", box: [1, 2, 3, 4], seen: 1 }] })).toEqual({ frame: 8, sounds: 1, plates: [{ man: "Vince", box: [1, 2, 3, 4], seen: 1 }] });
    expect(wordsRowOf(8, { speaking: 1, boxes: [{ sheet: "ui.caption.Sal", box: [1, 2, 3, 4], seen: 1 }] })!.plates[0].man).toBe("ui.caption.Sal");
    expect(wordsRowOf(3, { speaking: 0, boxes: [] })).toBeUndefined();
    expect(wordsRowOf(3, { speaking: 1, boxes: undefined })).toBeNull();
    expect(wordsRowOf(3, { speaking: 1, boxes: null })).toBeNull();
  });
  it("wordsLineOf prints the plate's box in px and the share of it that is seen", () => {
    expect(wordsLineOf({ frame: 76, sounds: 1, plates: [edge] })).toBe("  frame 76: a line sounds; Sal's plate at [400, -70, 880, 6] px, 0.079 of it in the picture");
    expect(wordsLineOf({ frame: 9, sounds: 1, plates: [] })).toBe("  frame 9: a line sounds; no plate is drawn");
    expect(wordsLineOf({ frame: 80, sounds: 0, plates: [{ man: "Vince", box: null, seen: 0 }] })).toBe("  frame 80: no line sounds; Vince's plate behind the camera, 0 of it in the picture");
  });
  it("wordsSeenOf: over every chunk, the frames with a plate, the least share seen and where; null where a chunk was not read", () => {
    const done = [{ words: [{ frame: 9, sounds: 1, plates: [] }] }, { words: [{ frame: 76, sounds: 1, plates: [whole] }, { frame: 77, sounds: 1, plates: [edge] }] }];
    expect(wordsSeenOf(done)).toEqual({ atLeast: 0.98, voicedFrames: 3, plateFrames: 2, wholeFrames: 1, voicedWithoutPlate: 1, leastSeen: { frame: 77, man: "Sal", seen: 0.079 }, whole: false, state: "words not read", wordsOwedFrames: null, wordsShownFrames: null, wordsNotShown: null, voicedNoWordFrames: null });
    expect(wordsSeenOf([{ words: [{ frame: 76, sounds: 1, plates: [whole] }] }])).toMatchObject({ plateFrames: 1, wholeFrames: 1, whole: true });
    expect(wordsSeenOf([{ words: [{ frame: 76, sounds: 1, plates: [{ ...whole, seen: 0.98 }] }] }]).whole).toBe(true);
    expect(wordsSeenOf([{ words: [{ frame: 76, sounds: 1, plates: [{ ...whole, seen: 0.979 }] }] }]).whole).toBe(false);
    // No plate in any frame: nothing is seen whole.
    expect(wordsSeenOf([{ words: [] }])).toMatchObject({ plateFrames: 0, leastSeen: null, whole: false });
    expect(wordsSeenOf([{ words: [] }, {}])).toBeNull();
    expect(wordsSeenOf([{ words: null }])).toBeNull();
    expect(wordsSeenOf([])).toBeNull();
  });
  it("the record: true only with the switches on AND every plate 0.98 or more inside the frame", () => {
    // Since B1870 (i) the rows carry the word owed at the frame (wordsRowOf makes them so where the page gives its tick and lines).
    const owes = { tick: 160, wordNow: true, rowWords: true, owed: [{ lineId: "D2.10", speaker: "Sal", w: "Allergies!" }], namedBy: "speaker" };
    const seen = wordsSeenOf([{ words: [{ frame: 80, sounds: 1, plates: [whole], ...owes }] }]);
    const cut = wordsSeenOf([{ words: [{ frame: 76, sounds: 1, plates: [edge], ...owes }] }]);
    expect(captionsRecordOf({ ...on, words: seen })).toMatchObject({ captions: true, captionsRead: { words: { whole: true } } });
    // Test Talk 21 as it was drawn: the switches on, the plate's lower edge alone in the picture.
    expect(captionsRecordOf({ ...on, words: cut })).toMatchObject({ captions: false, captionsRead: { pageFirst: true, pageLast: true, take: true, words: { whole: false, leastSeen: { frame: 76, seen: 0.079 } } } });
    expect(captionsRecordOf({ ...on, words: cut }).captionsRead.what).toContain("0.98");
    // The switch off: false, whatever the boxes say.
    expect(captionsRecordOf({ asked: "off", pageFirst: false, pageLast: false, take: true, words: seen }).captions).toBe(false);
  });
  it("a page that gives no boxes: NOT MEASURED, so the record does not say true", () => {
    const r = captionsRecordOf({ ...on, words: null });
    expect(r.captions).toBe(false);
    expect(r.captionsRead.words).toBeNull();
    expect(r.captionsRead.what).toContain("NOT MEASURED");
    expect(captionsRecordOf(on).captions).toBe(false);
  });
});

// The lead's B1870 (i) and (ii), Dec 6, 2026: two kinds of voiced frame without a plate. A frame inside the span
// of a word the script gives the row, with no whole plate in the picture: captions false. A frame in which the
// file sounds and the script gives no word at that time: counted apart, and it does not make captions false. The
// plate may come up to 2 frames after a word begins. The record tells three states apart: the words shown whole,
// the words not shown whole, no words in the row. Nobody writes words into a wordless row to earn a plate.
describe("the words the script gives a row, and the frames that owe them a plate (B1870 (i), (ii))", () => {
  const on = { asked: "on", pageFirst: true, pageLast: true, take: true };
  // The checked lists as they stand (MEASURED Dec 6, 2026): script/lines.json and items[row].timing of public/audio/manifest.json.
  const d210 = { kind: "line", spoken: "Allergies!" };
  const d210Timing = { sound: { from: 0.02, to: 3.45 }, words: [{ w: "Allergies!", start: 2.494, end: 3.238 }] };
  const c621 = { kind: "line", spoken: "Heh." };
  const c621Timing = { sound: { from: 0.03, to: 3.83 }, words: [] };
  const f133 = { kind: "sound", spoken: "" };
  const f133Timing = { sound: { from: 0, to: 7.81 }, words: [] };
  const spans: Record<string, unknown> = { "D2.10": wordSpansOf(d210, d210Timing), "C6.21": wordSpansOf(c621, c621Timing), "F1.33": wordSpansOf(f133, f133Timing) };
  const spansOf = (id: string) => spans[id] ?? null;
  const sal = { lineId: "D2.10", speaker: "Sal", startTick: 0, endTick: 210 };
  const donnie = { lineId: "F1.33", speaker: "Donnie", startTick: 0, endTick: 474 };
  const plate = (man: string, seen = 1) => ({ sheet: "ui.caption.Sal", box: [400, 40, 880, 120], seen, man });
  // A row made up as the tool makes it: frame n is tick 2n.
  const rowAt = (frame: number, line: typeof sal, boxes: { sheet: string; box: number[]; seen: number; man: string }[]) =>
    wordsRowOf(frame, { speaking: 1, tick: frame * 2, lines: [line], speakers: boxes.map((b) => b.man), boxes }, { spansOf });

  it("wordSpansOf: the word times of the checked list in the row's own ticks; one span over the file where the script gives words and the list no times; none for a row with no words", () => {
    expect(wordSpansOf(d210, d210Timing)).toEqual([{ w: "Allergies!", from: 150, to: 194, timed: true }]);
    expect(wordSpansOf(c621, c621Timing)).toEqual([{ w: "Heh.", from: 2, to: 230, timed: false }]);
    expect(wordSpansOf(c621, undefined)).toEqual([{ w: "Heh.", from: 0, to: null, timed: false }]);
    // B1870 (ii): a row of kind sound has no words, whatever its text says; so has a line with nothing spoken.
    expect(wordSpansOf(f133, f133Timing)).toEqual([]);
    expect(wordSpansOf({ kind: "sound", spoken: "", text: "laughing so hard he cannot finish the sentence" }, f133Timing)).toEqual([]);
    expect(wordSpansOf({ kind: "line", spoken: " " }, d210Timing)).toEqual([]);
    // A row the script does not hold: not known.
    expect(wordSpansOf(undefined, d210Timing)).toBeNull();
  });
  it("wordsRowOf: the words owed at a frame, after 2 frames' slack from the word's start; the frames of a file with no word at that time say so", () => {
    // Before the word (D2.10 sounds from tick 0, its word from tick 150): the file sounds, no word at that time.
    expect(rowAt(40, sal, [])).toMatchObject({ frame: 40, sounds: 1, tick: 80, wordNow: false, rowWords: true, owed: [], plates: [] });
    // The word's first two frames: inside the span, not yet owed.
    expect(rowAt(75, sal, [])).toMatchObject({ wordNow: true, owed: [] });
    expect(rowAt(76, sal, [])).toMatchObject({ wordNow: true, owed: [] });
    expect(rowAt(77, sal, [])).toMatchObject({ wordNow: true, owed: [{ lineId: "D2.10", speaker: "Sal", w: "Allergies!" }] });
    expect(rowAt(96, sal, [plate("Sal")])).toMatchObject({ wordNow: true, owed: [{ w: "Allergies!" }], namedBy: "speaker" });
    // The word has ended (tick 194): the plate may stay as long as the page keeps it; nothing is owed.
    expect(rowAt(97, sal, [plate("Sal")])).toMatchObject({ wordNow: false, owed: [] });
    // A row with no words: nothing owed in any frame.
    expect(rowAt(100, donnie, [])).toMatchObject({ sounds: 1, wordNow: false, rowWords: false, owed: [] });
    // A page that gives no tick or no lines, or a row the script does not hold: the words are not read, and the row says so by carrying no owed.
    expect(wordsRowOf(77, { speaking: 1, boxes: [] }, { spansOf })).toEqual({ frame: 77, sounds: 1, plates: [] });
    expect(wordsRowOf(77, { speaking: 1, tick: 154, lines: [{ ...sal, lineId: "X9.99" }], boxes: [] }, { spansOf })).toEqual({ frame: 77, sounds: 1, plates: [] });
  });
  it("wordsLineOf says the word owed and whether the row has words", () => {
    expect(wordsLineOf(rowAt(77, sal, []))).toBe('  frame 77: a line sounds, the word "Allergies!" owed; no plate is drawn');
    expect(wordsLineOf(rowAt(40, sal, []))).toBe("  frame 40: a line sounds, no word at this time; no plate is drawn");
    expect(wordsLineOf(rowAt(100, donnie, []))).toBe("  frame 100: a line sounds, no words in the row; no plate is drawn");
  });
  it("ROW FIRST: a made-up record with a word's span and no plate in it comes out false", () => {
    const rows = [];
    for (let f = 0; f < 105; f++) rows.push(rowAt(f, sal, []));
    const seen = wordsSeenOf([{ words: rows }]);
    expect(seen).toMatchObject({ state: "words not shown whole", wordsOwedFrames: 20, wordsShownFrames: 0, wordsNotShown: { frames: 20, first: 77, last: 96 }, voicedNoWordFrames: 83 });
    expect(captionsRecordOf({ ...on, words: seen })).toMatchObject({ captions: false, words: "not shown whole" });
    // The same with the plate cut by the frame's edge in the word's span, and with another man's plate whole.
    const cut = wordsSeenOf([{ words: rows.map((r, f) => (f >= 75 ? rowAt(f, sal, [plate("Sal", 0.5)]) : r)) }]);
    expect(captionsRecordOf({ ...on, words: cut })).toMatchObject({ captions: false, words: "not shown whole" });
    const other = wordsSeenOf([{ words: rows.map((r, f) => (f >= 75 ? rowAt(f, sal, [plate("Vince")]) : r)) }]);
    expect(other).toMatchObject({ state: "words not shown whole", wordsShownFrames: 0 });
    // One frame of the word's span without the plate is enough.
    const oneShort = wordsSeenOf([{ words: rows.map((r, f) => (f >= 75 && f !== 90 ? rowAt(f, sal, [plate("Sal")]) : r)) }]);
    expect(oneShort).toMatchObject({ state: "words not shown whole", wordsOwedFrames: 20, wordsShownFrames: 19, wordsNotShown: { frames: 1, first: 90, last: 90 } });
    expect(captionsRecordOf({ ...on, words: oneShort }).captions).toBe(false);
  });
  it("ROW FIRST: one with a wordless sound alone comes out with no words owed, neither true nor false", () => {
    const rows = [];
    for (let f = 0; f < 237; f++) rows.push(rowAt(f, donnie, []));
    const seen = wordsSeenOf([{ words: rows }]);
    expect(seen).toMatchObject({ state: "no words in the row", wordsOwedFrames: 0, wordsShownFrames: 0, wordsNotShown: { frames: 0, first: null, last: null }, voicedNoWordFrames: 237, voicedWithoutPlate: 237 });
    const r = captionsRecordOf({ ...on, words: seen });
    expect(r).toMatchObject({ captions: null, words: "none in the row" });
    expect(r.captionsRead.what).toContain("no words in the row");
    // The switch off stays false.
    expect(captionsRecordOf({ asked: "off", pageFirst: false, pageLast: false, take: true, words: seen }).captions).toBe(false);
  });
  it("the words shown whole: the plate up within 2 frames of the word's start and whole to the word's end; the frames before the word do not make it false", () => {
    const rows = [];
    for (let f = 0; f < 105; f++) rows.push(rowAt(f, sal, f >= 77 ? [plate("Sal")] : []));
    const seen = wordsSeenOf([{ words: rows }]);
    expect(seen).toMatchObject({ state: "words shown whole", wordsOwedFrames: 20, wordsShownFrames: 20, wordsNotShown: { frames: 0 }, voicedNoWordFrames: 83, voicedWithoutPlate: 77, whole: true });
    expect(captionsRecordOf({ ...on, words: seen })).toMatchObject({ captions: true, words: "shown whole" });
    // The plate one frame later than the slack allows: false.
    const late = wordsSeenOf([{ words: rows.map((r, f) => (f === 77 ? rowAt(f, sal, []) : r)) }]);
    expect(captionsRecordOf({ ...on, words: late })).toMatchObject({ captions: false, words: "not shown whole" });
  });
  it("a piece of a row with words, cut before its word: none owed in these frames, and it is not called a row with no words", () => {
    const rows = [];
    for (let f = 0; f < 40; f++) rows.push(rowAt(f, sal, []));
    const seen = wordsSeenOf([{ words: rows }]);
    expect(seen).toMatchObject({ state: "no word owed in these frames", wordsOwedFrames: 0 });
    expect(captionsRecordOf({ ...on, words: seen })).toMatchObject({ captions: null, words: "none owed in these frames" });
  });
  it("words not read (a page that gives no tick or lines, or a row the script does not hold): the record does not say true", () => {
    const seen = wordsSeenOf([{ words: [wordsRowOf(80, { speaking: 1, speakers: ["Sal"], boxes: [plate("Sal")] })] }]);
    expect(seen).toMatchObject({ state: "words not read", wordsOwedFrames: null, whole: true });
    expect(captionsRecordOf({ ...on, words: seen })).toMatchObject({ captions: false, words: "not read" });
    expect(captionsRecordOf({ ...on, words: null })).toMatchObject({ captions: false, words: "not read" });
  });
  it("the tool reads the script's rows and the checked list's word times, and asks the page its tick and its lines", () => {
    const text = readFileSync(join(root, "tools/clip.mjs"), "utf8");
    expect(text).toContain("script/lines.json");
    expect(text).toContain("public/audio/manifest.json");
    expect(text).toMatch(/tick: world\?\.tick/);
    expect(text).toMatch(/lines: Array\.isArray\(speaking\)/);
    // The lists in the tree: the three rows of Test Talk 22 as the tool will read them.
    const lines = JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8"));
    const list = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
    const of = wordSpansReader(lines, list);
    expect(of("D2.10")).toEqual([{ w: "Allergies!", from: 150, to: 194, timed: true }]);
    expect(of("C6.21")).toEqual([{ w: "Heh.", from: 2, to: 230, timed: false }]);
    expect(of("F1.33")).toEqual([]);
    expect(of("X9.99")).toBeNull();
  });
});
