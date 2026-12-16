// The rows of the gauntlet as tools/lib/qa-rows.mjs reads them: the verdict of a row is never kinder than what was measured.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools, with no types of its own
import { ROWS, gateLines, verdictOf, sheetEvidence, captionEvidence, readingEvidence, READING_LACKS } from "../tools/lib/qa-rows.mjs";
// @ts-expect-error a plain module of the tools, with no types of its own
import { CONTROLLERS_LACK, SEAT_LACK } from "../tools/lib/qa-emulator.mjs";

interface Row { n: number; path: string; gate: RegExp[]; tests: string[]; whole?: boolean; lacks: string[] }
const rows = ROWS as Row[];

describe("the gauntlet's rows (tools/lib/qa-rows.mjs)", () => {
  it("holds every row of the kit's table, by number and by the kit's own words", () => {
    const kit = readFileSync("kit/09-QA-GAUNTLET.md", "utf8");
    const table = [...kit.matchAll(/^\| (\d+) \| ([^|]+) \|/gm)].map((m) => ({ n: Number(m[1]), path: m[2].trim() }));
    expect(table.length).toBe(22);
    expect(rows.map((r) => r.n)).toEqual(table.map((t) => t.n));
    for (const t of table) expect(rows.find((r) => r.n === t.n)?.path).toBe(t.path);
  });
  it("reads a gate's printed lines by their three states", () => {
    const lines = gateLines("PASS  a: fine\nFAIL  b: red\nNOT MEASURED  c: nobody\nPhase 8 gate: FAIL, 2 of 3 lines not passed: 1 FAIL, 1 NOT MEASURED.\n");
    expect(lines.map((l: { status: string }) => l.status)).toEqual(["PASS", "FAIL", "NOT MEASURED"]);
  });
  it("passes a row only when a tool measured the whole of it; a red measure fails it; all else is not measured", () => {
    const whole: Row = { n: 10, path: "x", gate: [/a/, /b/], tests: [], whole: true, lacks: [] };
    const pass = { status: "PASS", line: "a" };
    expect(verdictOf(whole, [pass, pass], [])).toBe("PASS");
    expect(verdictOf(whole, [pass], [])).toBe("NOT MEASURED"); // one of its two lines was not printed
    expect(verdictOf(whole, [pass, { status: "NOT MEASURED", line: "b" }], [])).toBe("NOT MEASURED");
    expect(verdictOf(whole, [pass, { status: "FAIL", line: "b" }], [])).toBe("FAIL");
    const part: Row = { n: 3, path: "y", gate: [/a/], tests: ["t"], lacks: ["a clip"] };
    expect(verdictOf(part, [pass], [{ file: "t", ran: true, passed: 9, failed: 0 }])).toBe("NOT MEASURED"); // green tests do not prove the row
    expect(verdictOf(part, [pass], [{ file: "t", ran: true, passed: 8, failed: 1 }])).toBe("FAIL");
    expect(verdictOf({ ...whole, lacks: ["a still"] }, [pass, pass], [])).toBe("NOT MEASURED");
  });
  it("names only test files that are in the tree", () => {
    for (const f of new Set(rows.flatMap((r) => r.tests))) expect(existsSync(f), f).toBe(true);
  });
  it("row 22: a night sheet's record is named as evidence, and the row stays not measured: nobody read the sheet by eye", () => {
    const whole = { what: "nightsheet", commit: "abc12345", ended: true, passed: true, seed: 1987, sheets: ["a.png", "b.png"], pageErrors: [], words: { frames: 30, captions: 12, captionsNotPlaced: 0, help: 1, helpWithHandName: 1, card: 1, ended: true } };
    const e = sheetEvidence(whole, "abc12345");
    expect(e.made).toBe(true);
    expect(e.line).toMatch(/30 frames of a whole night, seed 1987, on 2 sheets/);
    expect(e.lacks).toEqual(["the sheet of frames is made (a.png, b.png) but nobody has read it by eye"]);
    // Another commit's sheet, a night that did not end, or no record: the row lacks its sheet as before.
    for (const bad of [null, { ...whole, commit: "ffff0000" }, { ...whole, ended: false, passed: false }, { ...whole, sheets: [] }]) {
      const b = sheetEvidence(bad, "abc12345");
      expect(b.made).toBe(false);
      expect(b.lacks).toEqual(["a sheet of frames from a whole night"]);
    }
    expect(sheetEvidence({ ...whole, commit: "ffff0000" }, "abc12345").line).toMatch(/not of this commit/);
  });
  it("row 13: the caption measure's records are evidence; a red night fails the row, a green measure still leaves the reading test", () => {
    const LACK = "the caption measure over a whole scripted night";
    const night = (seed: number, ok = true) => ({ seed, ok, ended: true, line: `${ok ? "PASS" : "FAIL"}  seed ${seed}, capture: words` });
    const on = { what: "caption-night", commit: "abc12345", mode: "capture", switchedOff: false, nights: [night(1987), night(1988), night(1989)] };
    const off = { what: "caption-night", commit: "abc12345", mode: "capture", switchedOff: true, nights: [night(1987)] };
    const e = captionEvidence([on, off], "abc12345");
    expect(e.made).toBe(true);
    expect(e.red).toBe(false);
    expect(e.lines.length).toBe(4);
    expect(e.lacks).toEqual([]);
    // No record, a record of another commit, or a night with no verdict of the tool: the row lacks the measure as before.
    expect(captionEvidence([], "abc12345")).toEqual({ made: false, red: false, lines: [], lacks: [LACK] });
    expect(captionEvidence([{ ...on, commit: "ffff0000" }, off], "abc12345").made).toBe(false);
    expect(captionEvidence([{ ...on, commit: "ffff0000" }, off], "abc12345").lines.join(" ")).toMatch(/not of this commit/);
    // The switch was not measured: the measure is not whole, and the row says which half is missing.
    const half = captionEvidence([on], "abc12345");
    expect(half.made).toBe(false);
    expect(half.lacks).toEqual(["the caption measure with the capture switch (`captions.captureSwitch`): not run"]);
    expect(captionEvidence([off], "abc12345").lacks).toEqual(["the caption measure over a whole scripted night with captions on: not run"]);
    // A red night is a red measure, whichever record it is in.
    const red = captionEvidence([{ ...on, nights: [night(1987), night(1988, false)] }, off], "abc12345");
    expect(red.red).toBe(true);
    expect(red.made).toBe(true);
    expect(captionEvidence([on, { ...off, nights: [{ seed: 1987, ended: true, line: "x" }] }], "abc12345").red).toBe(true); // no `ok`: not passed
  });
  it("rows 13 and 22: the reading test's frames are evidence, and only a fresh reviewer's answers read them", () => {
    const key = { what: "reading", commit: "abc12345", tier: "rough", pixelsPerDegree: 25, whole: true, frames: [{ n: 1, what: "the help card" }, { n: 2, what: "a caption" }] };
    const read = (fresh: boolean, verdicts: string[]) => ({ what: "reading.read", keyCommit: "abc12345", reader: fresh ? "a visitor" : "tesseract", fresh, lines: verdicts.map((verdict) => ({ verdict, faults: verdict === "PASS" ? 0 : 1 })) });
    // The rows name the reading test in words this evidence takes the place of.
    const rows = ROWS as readonly { n: number; lacks: readonly string[] }[];
    const lacksOf = (n: number): string[] => [...(rows.find((r) => r.n === n)?.lacks ?? [])];
    expect(lacksOf(13).some((l) => READING_LACKS.includes(l))).toBe(true);
    expect(lacksOf(22).some((l) => READING_LACKS.includes(l))).toBe(true);
    // No frames, or frames of another commit or of a changed tree: nothing is read.
    expect(readingEvidence(null, [], "abc12345").made).toBe(false);
    expect(readingEvidence(null, [], "abc12345").lack).toMatch(/no frames/);
    expect(readingEvidence({ ...key, commit: "ffff0000" }, [read(true, ["PASS", "PASS"])], "abc12345").read).toBe(false);
    expect(readingEvidence({ ...key, commit: "abc12345+changes" }, [], "abc12345").lines.join(" ")).toMatch(/not of this commit/);
    expect(readingEvidence({ ...key, whole: false }, [read(true, ["PASS", "PASS"])], "abc12345").read).toBe(false);
    // Frames and no reader: made, not read, not red.
    const bare = readingEvidence(key, [], "abc12345");
    expect([bare.made, bare.read, bare.red]).toEqual([true, false, false]);
    expect(bare.lack).toMatch(/no fresh reviewer/);
    // A machine's reading, or a reader who is not fresh, passes nothing and fails nothing.
    const machine = readingEvidence(key, [read(false, ["NOT MEASURED", "NOT MEASURED"])], "abc12345");
    expect([machine.read, machine.red]).toEqual([false, false]);
    expect(machine.lines.join(" ")).toMatch(/a measure only/);
    expect(readingEvidence(key, [{ ...read(false, ["PASS", "PASS"]) }], "abc12345").read).toBe(false);
    // A fresh reviewer: every frame right reads the test; one wrong or missing word is red; a frame not answered is neither.
    const good = readingEvidence(key, [read(true, ["PASS", "PASS"])], "abc12345");
    expect([good.read, good.red, good.lack]).toEqual([true, false, ""]);
    const bad = readingEvidence(key, [read(true, ["PASS", "FAIL"])], "abc12345");
    expect([bad.read, bad.red]).toEqual([false, true]);
    expect(readingEvidence(key, [read(true, ["PASS", "PASS"]), read(true, ["FAIL", "PASS"])], "abc12345").red).toBe(true);
    expect(readingEvidence(key, [read(true, ["PASS"])], "abc12345").read).toBe(false);
    // Answers to another commit's frames are not read.
    expect(readingEvidence(key, [{ ...read(true, ["PASS", "PASS"]), keyCommit: "ffff0000" }], "abc12345").read).toBe(false);
  });
  it("row 14 lacks, before a record of the emulator is given, just what the emulator's records can bring", () => {
    const row = rows.find((r) => r.n === 14)!;
    expect(row.lacks).toEqual([CONTROLLERS_LACK, SEAT_LACK]);
    // The row is run at the live address like the others: no record of a build on this machine makes it PASS.
    expect(row.whole).toBeUndefined();
    expect(verdictOf(row, [{ status: "PASS", line: "one visitor pass in the headset emulator" }], [])).toBe("NOT MEASURED");
  });
});
