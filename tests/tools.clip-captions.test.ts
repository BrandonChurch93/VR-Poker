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
import { USAGE, captionsAskedOf, captionsRecordOf, platesOfChunks, signatureOf, wordsLineOf, wordsRowOf, wordsSeenOf } from "../tools/clip.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Since B1856 (2) the record says true only with the plate measured whole in the picture; the older rows pin the switches, so they carry this.
const WHOLE = { atLeast: 0.98, voicedFrames: 29, plateFrames: 29, wholeFrames: 29, voicedWithoutPlate: 0, leastSeen: { frame: 76, man: "Sal", seen: 1 }, whole: true };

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
    expect(wordsSeenOf(done)).toEqual({ atLeast: 0.98, voicedFrames: 3, plateFrames: 2, wholeFrames: 1, voicedWithoutPlate: 1, leastSeen: { frame: 77, man: "Sal", seen: 0.079 }, whole: false });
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
    const seen = wordsSeenOf([{ words: [{ frame: 76, sounds: 1, plates: [whole] }] }]);
    const cut = wordsSeenOf([{ words: [{ frame: 76, sounds: 1, plates: [edge] }] }]);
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
