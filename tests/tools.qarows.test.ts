// The rows of the gauntlet as tools/lib/qa-rows.mjs reads them: the verdict of a row is never kinder than what was measured.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools, with no types of its own
import { ROWS, gateLines, verdictOf, sheetEvidence } from "../tools/lib/qa-rows.mjs";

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
});
