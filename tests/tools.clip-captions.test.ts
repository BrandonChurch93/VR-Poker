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
import { USAGE, captionsAskedOf, captionsRecordOf, platesOfChunks, signatureOf } from "../tools/clip.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("what the clip's record says of the page's words (captions)", () => {
  it("a take drawn with the page's switch on and its own switch on says captions: true, though --captions was not given", () => {
    const r = captionsRecordOf({ asked: null, pageFirst: true, pageLast: true, take: true });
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
    expect(captionsRecordOf({ asked: "off", pageFirst: true, pageLast: false, take: true })).toMatchObject({ captions: true, captionsRead: { pageFirst: true, pageLast: false } });
    expect(captionsRecordOf({ asked: "on", pageFirst: true, pageLast: true, take: null })).toMatchObject({ captions: true, captionsRead: { take: null } });
  });
  it("a page that does not say its switch: the record says NOT READ and falls back to what was asked", () => {
    const r = captionsRecordOf({ asked: null, pageFirst: undefined, pageLast: undefined, take: true });
    expect(r.captions).toBe(false);
    expect(r.captionsRead.what).toContain("NOT READ");
    expect(captionsRecordOf({ asked: "on", pageFirst: undefined, pageLast: undefined, take: true }).captions).toBe(true);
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
    const r = captionsRecordOf({ asked: null, pageFirst: true, pageLast: true, take: true, plates: { frames: 29, first: 76, last: 104 } });
    expect(r.captions).toBe(true);
    expect(r.captionsRead.plates).toEqual({ frames: 29, first: 76, last: 104 });
    expect(r.captionsRead.what).toContain("window.vrPoker.info().plates after each frame");
    expect(r.captionsRead.what).not.toContain("not which frames hold a plate");
    // The switches on and no plate in any frame of the clip: both are said, neither hides the other.
    expect(captionsRecordOf({ asked: null, pageFirst: true, pageLast: true, take: true, plates: { frames: 0, first: null, last: null } })).toMatchObject({ captions: true, captionsRead: { plates: { frames: 0 } } });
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
