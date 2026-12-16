// Rows 16 and 17's evidence for the gauntlet's rows (tools/lib/qa-page.mjs): a record of tools/pagestills.mjs
// or tools/keyboardpass.mjs counts only when it is of this commit; a red line fails the row; none makes it PASS.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { pageEvidence, rowOf, STILLS_LACK, KEYBOARD_LACK, REVIEW_LACK, MODES_LACK, MODES_STILLS, SLOW_LACK, COMFORT_LACK } from "../tools/lib/qa-page.mjs";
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

  it("row 19: a whole green record of the modes takes the lack away; a line not measured or a still short leaves it, and fails nothing", () => {
    const modes = (over = {}) => ({
      what: "kit/09-QA-GAUNTLET.md, row 19: `?mode=probe` and `?mode=face`",
      commit: HEAD,
      from: "this tree's dist",
      liveAddress: false,
      stills: Array.from({ length: MODES_STILLS }, (_, i) => `out/still.${i}.png`),
      lines: [{ state: "PASS", name: "`probe` ends in text that can be copied", words: "17 lines" }, { state: "PASS", name: "the face viewer plays any line of Sal, stepped", words: "294 rows" }],
      ...over,
    });
    expect(ROWS.find((r: { n: number }) => r.n === 19).lacks).toContain(MODES_LACK);
    expect(rowOf(modes())).toBe(19);
    expect(pageEvidence(19, null, HEAD)).toEqual({ lines: [], lacks: [MODES_LACK], red: false });
    const e = pageEvidence(19, modes(), HEAD);
    expect(e).toMatchObject({ lacks: [], red: false });
    expect(e.lines[2]).toContain("not run at the live address");
    const none = pageEvidence(19, modes({ lines: [{ state: "NOT MEASURED", name: "`probe` ends in text that can be copied", words: "the clipboard was not read back" }] }), HEAD);
    expect(none).toMatchObject({ lacks: [MODES_LACK], red: false });
    expect(none.lines[0]).toBe("`probe` ends in text that can be copied: NOT MEASURED, the clipboard was not read back");
    expect(pageEvidence(19, modes({ stills: ["out/one.png"] }), HEAD).lacks).toEqual([MODES_LACK]);
    const red = pageEvidence(19, modes({ lines: [{ state: "FAIL", name: "the face viewer plays any line of Sal, smooth", words: "3 of 294 rows not played" }] }), HEAD);
    expect(red.red).toBe(true);
    expect(red.lines[0]).toMatch(/: FAIL\s/);
    // The other rows keep their rule: a line that is not PASS fails the row.
    expect(pageEvidence(17, keyboard({ lines: [{ state: "NOT MEASURED", name: "x", words: "y" }] }), HEAD).red).toBe(true);
  });

  it("row 20: the slowed-network test takes the lack away; what it does not measure stands as a lack in its own words", () => {
    const slow = (over = {}) => ({
      what: "kit/09-QA-GAUNTLET.md, row 20: Loading, a test with the network slowed",
      commit: HEAD,
      from: "this tree's dist",
      liveAddress: false,
      stills: ["out/slow.loading.1.png"],
      lines: [
        { state: "PASS", name: "the network was slowed, in a real browser", words: "1579 kbit/s" },
        { state: "PASS", name: "No line is called before its sound and face are loaded", words: "41 lines" },
        { state: "NOT MEASURED", name: "no man is seen frozen while something loads", words: "for an eye" },
      ],
      ...over,
    });
    expect(ROWS.find((r: { n: number }) => r.n === 20).lacks).toContain(SLOW_LACK);
    expect(rowOf(slow())).toBe(20);
    expect(pageEvidence(20, null, HEAD)).toEqual({ lines: [], lacks: [SLOW_LACK], red: false });
    const e = pageEvidence(20, slow(), HEAD);
    expect(e.red).toBe(false);
    expect(e.lacks).toEqual(["no man is seen frozen while something loads (not measured by tools/slownet.mjs)"]);
    expect(e.lines[2]).toBe("no man is seen frozen while something loads: NOT MEASURED, for an eye");
    const red = pageEvidence(20, slow({ lines: [{ state: "FAIL", name: "No line is called before its sound and face are loaded", words: "3 called too soon" }] }), HEAD);
    expect(red.red).toBe(true);
    expect(red.lines[0]).toMatch(/: FAIL\s/);
  });
  it("row 21: the frame runs take the lack away; a real headset stands as a lack in its own words; a change in one frame is red", () => {
    const comfort = (over = {}) => ({
      what: "comfort: kit/09-QA-GAUNTLET.md row 21",
      commit: HEAD,
      from: "a copy of this tree, built and served from this machine in capture",
      liveAddress: false,
      stills: ["out/lamp.out.strip.jpg", "out/fireball.strip.jpg"],
      lines: [
        { state: "PASS", name: "nothing moves the player: the head the game holds, read on every tick of each run's night", words: "2,000 of 2,000 ticks" },
        { state: "PASS", name: "nothing moves the horizon: each drawn frame laid over the frame before, by the edges of the picture", words: "260 of 260 frames" },
        { state: "PASS", name: "the lamp going out changes the light over at least a few frames (a few read as 3; a frame is a tick)", words: "in 33 frame steps" },
        { state: "NOT MEASURED", name: "nothing moves the player or the horizon in a real headset", words: "nobody in the build has a headset" },
      ],
      ...over,
    });
    expect(ROWS.find((r: { n: number }) => r.n === 21).lacks).toEqual([COMFORT_LACK]);
    expect(rowOf(comfort())).toBe(21);
    expect(pageEvidence(21, null, HEAD)).toEqual({ lines: [], lacks: [COMFORT_LACK], red: false });
    const e = pageEvidence(21, comfort(), HEAD);
    expect(e.red).toBe(false);
    expect(e.lacks).toEqual(["nothing moves the player or the horizon in a real headset (not measured by tools/comfort.mjs)"]);
    expect(e.lines.at(-1)).toMatch(/tools\/comfort\.mjs, commit .*stills out\/lamp\.out\.strip\.jpg, out\/fireball\.strip\.jpg; not run at the live address/);
    const red = pageEvidence(21, comfort({ lines: [{ state: "FAIL", name: "the fireball coming changes the light over at least a few frames (a few read as 3; a frame is a tick)", words: "in 1 frame step" }] }), HEAD);
    expect(red.red).toBe(true);
    expect(red.lines[0]).toMatch(/: FAIL\s/);
    // A record of another commit is not read.
    expect(pageEvidence(21, comfort({ commit: "0000000aaaa" }), HEAD).lacks).toEqual([COMFORT_LACK]);
  });
});
