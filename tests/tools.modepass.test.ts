// tools/modepass.mjs: the lines of kit/09-QA-GAUNTLET.md, row 19 (`?mode=probe` and `?mode=face`).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools
import { MEN, probeLine, rowFaults, faceLine, playLine, boxLine, modeLines, lastLine } from "../tools/lib/modepass-plan.mjs";

const top = join(__dirname, "..");
const TEXT = ["VR Poker frame-time probe", "Build: abc", "Frames measured: 600", "Mean frame time: 41.2 ms"].join("\n");
const probe = (over = {}) => ({ done: true, say: "Done. Copy the text below into the chat.", text: TEXT, readOnly: true, selected: TEXT.length, buttonBefore: "Copy the text", button: "Copied", clipboard: TEXT, errors: [], ...over });
const way = (over = {}) => ({ states: ["playing", "playing", "playing"], frames: [10, 20, 30], moved: true, pair: { ticks: [60, 61], steps: [15, 15], frames: [20, 20], same: true }, ...over });
const smooth = (over = {}) => way({ pair: { ticks: [60, 61], steps: [15, 15], frames: [20, 20.5], same: false }, ...over });
const row = (id: string, over = {}) => ({ id, seconds: 2, silent: false, noFile: false, stepped: way(), smooth: smooth(), ...over });
const man = (name: string, over = {}) => ({ man: name, headNote: "", listed: ["A.01", "A.02"], indexed: 2, rows: [row("A.01"), row("A.02")], errors: [], ...over });
const play = (name: string, over = {}) => ({ man: name, id: "A.01", seconds: 1.2, seen: [{ state: "playing", frame: 1 }, { state: "playing", frame: 9 }, { state: "over", frame: 30 }], last: "over", soundNote: "", ...over });
const box = (name: string, over = {}) => ({ man: name, before: "stepped", after: "smooth", back: "stepped", ...over });

describe("the probe's line", () => {
  it("passes only when the page says done, the text is the probe's, the field selects whole and the clipboard holds the same text", () => {
    expect(probeLine(probe()).state).toBe("PASS");
    expect(probeLine(probe({ done: false })).state).toBe("FAIL");
    expect(probeLine(probe({ text: "", selected: 0 })).state).toBe("FAIL");
    expect(probeLine(probe({ text: "Something else\nMean frame time: 4 ms", selected: 36, clipboard: "Something else\nMean frame time: 4 ms" })).state).toBe("FAIL");
    expect(probeLine(probe({ text: "VR Poker frame-time probe\nno numbers", selected: 36, clipboard: "VR Poker frame-time probe\nno numbers" })).state).toBe("FAIL");
    expect(probeLine(probe({ selected: 3 })).state).toBe("FAIL");
    expect(probeLine(probe({ clipboard: "other" })).state).toBe("FAIL");
    expect(probeLine(probe({ button: "Select the text and copy it by hand" })).state).toBe("FAIL");
    expect(probeLine(probe({ errors: ["TypeError: x"] })).state).toBe("FAIL");
    expect(probeLine(probe({ failed: "Timeout" })).state).toBe("FAIL");
  });
  it("is NOT MEASURED, never PASS, when the clipboard could not be read back or the probe was not opened", () => {
    expect(probeLine(probe({ clipboard: null, clipboardFailed: "NotAllowedError" })).state).toBe("NOT MEASURED");
    expect(probeLine(undefined).state).toBe("NOT MEASURED");
  });
  it("looks for the words the game's own probe writes", () => {
    const copy = readFileSync(join(top, "src", "copy.ts"), "utf8");
    expect(copy).toContain("VR Poker frame-time probe");
    expect(copy).toContain("Mean frame time");
    expect(copy).toContain('"Copied"');
  });
});

describe("one row of the face viewer", () => {
  it("has no fault when it plays on, moves, holds inside a step when stepped and goes on tick by tick when smooth", () => {
    expect(rowFaults(row("A.01"), true)).toEqual([]);
    expect(rowFaults(row("A.01"), false)).toEqual([]);
  });
  it("names a row with no file, a row not playing, frames that stand, a still face with words", () => {
    expect(rowFaults(row("A.01", { noFile: true }), true)[0]).toMatch(/no file/);
    expect(rowFaults(row("A.01", { failed: "boom" }), true)[0]).toMatch(/threw/);
    expect(rowFaults(row("A.01", { stepped: way({ states: ["playing", "over", "over"] }) }), true)[0]).toMatch(/"over", not playing, at 2 of 3/);
    expect(rowFaults(row("A.01", { stepped: way({ frames: [10, 10, 10] }) }), true)[0]).toMatch(/do not go on/);
    expect(rowFaults(row("A.01", { stepped: way({ moved: false }) }), true)[0]).toMatch(/the face is the same at every tick of it/);
    expect(rowFaults(row("A.01", { silent: true, stepped: way({ moved: false }) }), true)).toEqual([]);
    expect(rowFaults(row("A.01", { stepped: undefined }), true)).toEqual(["not shown"]);
  });
  it("tells stepped from smooth by two ticks inside one step", () => {
    expect(rowFaults(row("A.01", { stepped: smooth() }), true)[0]).toMatch(/changes inside one step/);
    expect(rowFaults(row("A.01", { smooth: way() }), false)[0]).toMatch(/stands still/);
    expect(rowFaults(row("A.01", { stepped: way({ pair: { ticks: [3, 4], steps: [0, 1], frames: [1, 2], same: false } }) }), true)[0]).toMatch(/no two ticks inside one face step/);
  });
});

describe("the lines of the face viewer", () => {
  it("passes a man when every listed row was shown without fault, and names the rows that were not", () => {
    expect(faceLine(man("Sal"), true).state).toBe("PASS");
    expect(faceLine(man("Sal"), false).state).toBe("PASS");
    const bad = faceLine(man("Sal", { rows: [row("A.01"), row("A.02", { noFile: true })] }), true);
    expect(bad.state).toBe("FAIL");
    expect(bad.words).toMatch(/1 of 2 rows not played as asked: A\.02 \(the viewer has no file/);
  });
  it("is never PASS on a part of the rows, a missing head, a list that is not the index, or a page error", () => {
    expect(faceLine(man("Sal", { rows: [row("A.01")] }), true).state).toBe("NOT MEASURED");
    expect(faceLine(man("Sal", { rows: [], listed: [] }), true).state).toBe("FAIL");
    expect(faceLine(man("Sal", { headNote: "no head file for Sal at x" }), true).state).toBe("FAIL");
    expect(faceLine(man("Sal", { indexed: 3 }), true).state).toBe("FAIL");
    expect(faceLine(man("Sal", { errors: ["TypeError"] }), false).state).toBe("FAIL");
    expect(faceLine(man("Sal", { failed: "Timeout" }), false).state).toBe("FAIL");
  });
  it("passes Play only when each man's row was seen to go on and then to end", () => {
    expect(playLine(MEN.map((m: string) => play(m))).state).toBe("PASS");
    expect(playLine(MEN.map((m: string) => play(m))).words).toMatch(/Whether a sound is heard is not measured/);
    expect(playLine([play("Sal")]).state).toBe("FAIL");
    expect(playLine(MEN.map((m: string) => play(m, { seen: [{ state: "playing", frame: 4 }], last: "playing" }))).state).toBe("FAIL");
    expect(playLine(MEN.map((m: string) => play(m, { seen: [{ state: "playing", frame: 4 }, { state: "playing", frame: 9 }], last: "playing" }))).state).toBe("FAIL");
    expect(playLine(MEN.map((m: string) => play(m, { seen: [{ state: "playing", frame: 9 }, { state: "playing", frame: 4 }, { state: "over", frame: 30 }] }))).state).toBe("FAIL");
    expect(playLine(MEN.map((m: string) => play(m, { failed: "no button" }))).state).toBe("FAIL");
    expect(playLine([]).state).toBe("NOT MEASURED");
  });
  it("passes the box only when the readout went stepped, smooth, stepped for every man", () => {
    expect(boxLine(MEN.map((m: string) => box(m))).state).toBe("PASS");
    expect(boxLine(MEN.map((m: string) => box(m, { after: "stepped" }))).state).toBe("FAIL");
    expect(boxLine([box("Sal")]).state).toBe("FAIL");
    expect(boxLine([]).state).toBe("NOT MEASURED");
  });
});

describe("the whole pass", () => {
  const all = { probe: probe(), men: MEN.map((m: string) => man(m)), plays: MEN.map((m: string) => play(m)), boxes: MEN.map((m: string) => box(m)) };
  it("has the probe, each man stepped and smooth, Play and the box: nine lines", () => {
    const lines = modeLines(all);
    expect(lines).toHaveLength(9);
    expect(lines.map((l: { name: string }) => l.name).filter((n: string) => /face viewer plays any line of/.test(n))).toHaveLength(6);
    expect(lastLine(lines)).toBe("Modes: PASS, 9 lines.");
  });
  it("counts a man who was not opened as not measured, and says so in the last line", () => {
    const lines = modeLines({ ...all, men: all.men.slice(0, 2) });
    expect(lines.filter((l: { state: string }) => l.state === "NOT MEASURED")).toHaveLength(2);
    expect(lastLine(lines)).toBe("Modes: FAIL, 2 of 9 lines not passed: 0 FAIL, 2 NOT MEASURED.");
  });
  it("is named in the kit's own words", () => {
    const kit = readFileSync(join(top, "kit", "09-QA-GAUNTLET.md"), "utf8");
    expect(kit).toContain("`probe` ends in text that can be copied; the face viewer plays any line of any man, stepped and smooth");
  });
});
