// Rows 16 and 17's evidence for the gauntlet's rows (tools/lib/qa-page.mjs): a record of tools/pagestills.mjs
// or tools/keyboardpass.mjs counts only when it is of this commit; a red line fails the row; none makes it PASS.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { pageEvidence, rowOf, STILLS_LACK, KEYBOARD_LACK, REVIEW_LACK } from "../tools/lib/qa-page.mjs";
// @ts-expect-error a plain module of tools/
import { ROWS } from "../tools/lib/qa-rows.mjs";

const HEAD = "0123456789abcdef";
const stills = (over: Record<string, unknown> = {}) => ({
  what: "kit/09-QA-GAUNTLET.md, row 16: a phone-width window and a browser without WebGL, each read and photographed",
  commit: "012345678",
  from: "this tree at 012345678, built and served from this machine: not the live address",
  liveAddress: false,
  lines: [
    { state: "PASS", name: "the picture of the room and one sentence (a phone-width window)", words: "the picture is shown" },
    { state: "PASS", name: "nothing that looks playable (a browser without WebGL)", words: "no button" },
  ],
  views: [{ still: { file: "out/page.phone.png" } }, { still: { file: "out/page.noWebgl.png" } }],
  ...over,
});
const keyboard = (over: Record<string, unknown> = {}) => ({
  what: "kit/09-QA-GAUNTLET.md, row 17: the page by keyboard only",
  commit: "012345678",
  from: "this tree at 012345678",
  liveAddress: false,
  lines: [{ state: "PASS", name: "every control reached", words: "Tab reached all 3" }],
  stills: ["out/keyboard.first.png"],
  ...over,
});

describe("rows 16 and 17's evidence from the page tools' records", () => {
  it("the lacks it takes away are the rows' own words in tools/lib/qa-rows.mjs", () => {
    expect(ROWS.find((r: { n: number }) => r.n === 16).lacks).toContain(STILLS_LACK);
    expect(ROWS.find((r: { n: number }) => r.n === 17).lacks).toContain(KEYBOARD_LACK);
    expect(ROWS.find((r: { n: number }) => r.n === 18).lacks).toContain(REVIEW_LACK);
    expect(rowOf({ what: "kit/09-QA-GAUNTLET.md, row 18: the review menu" })).toBe(18);
    expect(pageEvidence(18, null, HEAD)).toEqual({ lines: [], lacks: [REVIEW_LACK], red: false });
    expect(pageEvidence(16, stills(), HEAD, "tools/x/pagestills.json").lines[2]).toContain("the record is kept at tools/x/pagestills.json, its stills beside it");
  });

  it("knows which row a record is of", () => {
    expect(rowOf(stills())).toBe(16);
    expect(rowOf(keyboard())).toBe(17);
    expect(rowOf({ what: "visitor" })).toBe(0);
    expect(rowOf(null)).toBe(0);
  });

  it("with no record the lack stands and nothing is said", () => {
    expect(pageEvidence(16, null, HEAD)).toEqual({ lines: [], lacks: [STILLS_LACK], red: false });
    expect(pageEvidence(17, null, HEAD)).toEqual({ lines: [], lacks: [KEYBOARD_LACK], red: false });
  });

  it("a record of another commit, or with changes not committed, is not read", () => {
    for (const commit of ["fedcba987", "012345678+changes"]) {
      const e = pageEvidence(16, stills({ commit }), HEAD);
      expect(e.lacks).toEqual([STILLS_LACK]);
      expect(e.red).toBe(false);
      expect(e.lines).toHaveLength(1);
      expect(e.lines[0]).toContain("not of this commit, not read");
    }
  });

  it("the other tool's record is not taken for the row", () => {
    const e = pageEvidence(17, stills(), HEAD);
    expect(e.lacks).toEqual([KEYBOARD_LACK]);
    expect(e.lines[0]).toContain("not one of tools/keyboardpass.mjs");
  });

  it("a whole green record names its stills, takes the lack away and says it is not the live address", () => {
    const e = pageEvidence(16, stills(), HEAD);
    expect(e.red).toBe(false);
    expect(e.lacks).toEqual([]);
    expect(e.lines).toHaveLength(3);
    expect(e.lines.join("\n")).not.toMatch(/: FAIL\s/);
    expect(e.lines[2]).toContain("out/page.phone.png, out/page.noWebgl.png");
    expect(e.lines[2]).toContain("not run at the live address");
    const k = pageEvidence(17, keyboard(), HEAD);
    expect(k.lacks).toEqual([]);
    expect(k.lines[1]).toContain("out/keyboard.first.png");
  });

  it("a red line fails the row, in the words the rows file reads as a failing measure", () => {
    const e = pageEvidence(17, keyboard({ lines: [{ state: "FAIL", name: "each shows focus", words: "no focus ring on sit" }] }), HEAD);
    expect(e.red).toBe(true);
    expect(e.lines[0]).toBe("each shows focus: FAIL no focus ring on sit");
    expect(e.lines[0]).toMatch(/: FAIL\s/);
  });

  it("one still of two leaves row 16's lack standing", () => {
    const e = pageEvidence(16, stills({ views: [{ still: { file: "out/page.phone.png" } }, { failed: "timeout" }] }), HEAD);
    expect(e.lacks).toEqual([STILLS_LACK]);
  });
});
