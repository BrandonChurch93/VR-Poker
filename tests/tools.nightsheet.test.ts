// The night sheet's own reckoning (tools/lib/nightsheet-plan.mjs). kit/09-QA-GAUNTLET.md, row 22: "Inside the
// game only the captions, the help card with the name of the hand, and the house card show words that the game
// wrote; nothing hangs in the air", evidence "A sheet of frames from a whole night". Ticks only; no wall clock.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper of the tools
import { sheetsOf, labelOf, wordsOf, pressesAt, scriptOf, sheetLine } from "../tools/lib/nightsheet-plan.mjs";

const frame = (over: object = {}) => ({ index: 0, tick: 1800, hand: 1, stage: "before_draw", captions: 0, captionsPlaced: 0, helpOpen: false, handName: null, cardOpen: false, over: false, ...over });

describe("the night sheet: which frames go on which sheet", () => {
  it("every frame is on one sheet, in order, no sheet over the sheet tool's 40 pictures", () => {
    const frames = Array.from({ length: 95 }, (_, i) => frame({ index: i, tick: i * 1800 }));
    const sheets = sheetsOf(frames, 40);
    expect(sheets.map((s: unknown[]) => s.length)).toEqual([40, 40, 15]);
    expect(sheets.flat().map((f: { index: number }) => f.index)).toEqual(frames.map((f) => f.index));
  });
  it("no frames give no sheet, and a sheet size under 1 is refused", () => {
    expect(sheetsOf([], 40)).toEqual([]);
    expect(() => sheetsOf([frame()], 0)).toThrow(/1 to 40/);
    expect(() => sheetsOf([frame()], 41)).toThrow(/1 to 40/);
  });
});

describe("the night sheet: a frame's label", () => {
  it("names the tick, the hand and the stage, and the words the game says it shows", () => {
    expect(labelOf(frame({ tick: 12600, hand: 3, stage: "draw", captions: 1, captionsPlaced: 1 }))).toBe("tick 12,600, hand 3, draw: 1 caption");
    expect(labelOf(frame({ helpOpen: true, handName: "Two pair" }))).toBe("tick 1,800, hand 1, before_draw: the help (Two pair)");
    expect(labelOf(frame({ cardOpen: true, captions: 2, captionsPlaced: 2 }))).toBe("tick 1,800, hand 1, before_draw: 2 captions, the house card");
    expect(labelOf(frame())).toBe("tick 1,800, hand 1, before_draw: no words");
  });
  it("says so when a caption has no place and so is not drawn, and never holds the sheet tool's label divider", () => {
    expect(labelOf(frame({ captions: 2, captionsPlaced: 1 }))).toBe("tick 1,800, hand 1, before_draw: 1 caption (1 more has no place)");
    expect(labelOf(frame({ stage: "a|b", handName: "x|y", helpOpen: true }))).not.toContain("|");
    expect(labelOf(frame({ over: true, hand: 23, stage: null }))).toBe("tick 1,800, hand 23, the night is over: no words");
  });
});

describe("the night sheet: when the tool opens the help and the house card", () => {
  it("opens each once, before a frame of its own, and shuts it before the next frame", () => {
    expect(pressesAt(2, { helpFrame: 2, cardFrame: 4 })).toEqual({ before: ["watch.help"], after: ["watch.help"], what: "the help" });
    expect(pressesAt(4, { helpFrame: 2, cardFrame: 4 })).toEqual({ before: ["shop.card.pick"], after: ["shop.card.put"], what: "the house card" });
    expect(pressesAt(3, { helpFrame: 2, cardFrame: 4 })).toEqual({ before: [], after: [], what: null });
  });
  it("the presses are a script of rows by tick: opened a settle before its frame's tick, shut on the tick after it", () => {
    // Frame i is drawn at tick (i + 1) * every, counted from the preset's start.
    expect(scriptOf({ every: 3600, settle: 120, helpFrame: 2, cardFrame: 4 })).toEqual([
      { tick: 10680, presses: ["watch.help"] },
      { tick: 10801, presses: ["watch.help"] },
      { tick: 17880, presses: ["shop.card.pick"] },
      { tick: 18001, presses: ["shop.card.put"] },
    ]);
    expect(scriptOf({ every: 3600, settle: 120, helpFrame: -1, cardFrame: -1 })).toEqual([]);
    expect(() => scriptOf({ every: 100, settle: 120, helpFrame: 0, cardFrame: 1 })).toThrow(/settle/);
  });
  it("with a pose for the watch, the left hand is raised to be read before the help opens and laid down again after", () => {
    const up = { wrist: { p: [0, 1, 0.6], q: [0, 0, 0, 1] }, pinch: 0, curl: [0.2, 0.3, 0.3, 0.3, 0.3] };
    const down = { wrist: { p: [-0.18, 0.78, 0.42], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0] };
    const rows = scriptOf({ every: 3600, settle: 120, helpFrame: 1, cardFrame: -1, watch: { up, down } });
    expect(rows).toEqual([
      { tick: 7080, presses: ["watch.help"], left: up },
      { tick: 7201, presses: ["watch.help"], left: down },
    ]);
    // The house card's rows carry no hand: nothing of the scripted player moves for it.
    expect(scriptOf({ every: 3600, settle: 120, helpFrame: -1, cardFrame: 0, watch: { up, down } }).every((r: object) => !("left" in r))).toBe(true);
  });
  it("a frame number under 0 opens nothing, and the two are never asked on one frame", () => {
    expect(pressesAt(0, { helpFrame: -1, cardFrame: -1 })).toEqual({ before: [], after: [], what: null });
    expect(() => pressesAt(2, { helpFrame: 2, cardFrame: 2 })).toThrow(/one frame/);
  });
});

describe("the night sheet: what the frames hold, counted", () => {
  const night = [frame({ index: 0 }), frame({ index: 1, captions: 1, captionsPlaced: 1 }), frame({ index: 2, helpOpen: true, handName: "A pair" }), frame({ index: 3, cardOpen: true }), frame({ index: 4, captions: 1, captionsPlaced: 0 }), frame({ index: 5, over: true })];
  it("counts the frames with a drawn caption, the help with the hand's name, the house card", () => {
    expect(wordsOf(night)).toEqual({ frames: 6, captions: 1, captionsNotPlaced: 1, help: 1, helpWithHandName: 1, card: 1, ended: true });
  });
  it("the gate's line is never PASS: that nothing else hangs in the air is read by eye", () => {
    const whole = sheetLine({ what: "nightsheet", commit: "abc12345", ended: true, words: wordsOf(night), sheets: ["a.png"], pageErrors: [] }, { head: "abc12345" });
    expect(whole.status).toBe("none");
    expect(whole.detail).toMatch(/6 frames of a whole night on 1 sheet/);
    expect(whole.detail).toMatch(/read by eye/);
  });
  it("the line FAILS when the night did not end, a kind of words is in no frame, the page threw, or the record is of another commit", () => {
    const rec = { what: "nightsheet", commit: "abc12345", ended: true, words: wordsOf(night), sheets: ["a.png"], pageErrors: [] };
    expect(sheetLine({ ...rec, ended: false }, { head: "abc12345" }).status).toBe("fail");
    expect(sheetLine({ ...rec, words: { ...rec.words, help: 0, helpWithHandName: 0 } }, { head: "abc12345" }).status).toBe("fail");
    expect(sheetLine({ ...rec, words: { ...rec.words, card: 0 } }, { head: "abc12345" }).status).toBe("fail");
    expect(sheetLine({ ...rec, words: { ...rec.words, captions: 0 } }, { head: "abc12345" }).status).toBe("fail");
    expect(sheetLine({ ...rec, pageErrors: ["boom"] }, { head: "abc12345" }).status).toBe("fail");
    expect(sheetLine({ ...rec, sheets: [] }, { head: "abc12345" }).status).toBe("fail");
    expect(sheetLine(rec, { head: "ffff0000" }).status).toBe("fail");
    // Files not committed beside the commit (the gate's own output is one) are named by the hostcheck line, not here.
    expect(sheetLine({ ...rec, commit: "abc12345+changes" }, { head: "abc12345" }).status).toBe("none");
    expect(sheetLine(null, { head: "abc12345" }).status).toBe("fail");
  });
});
