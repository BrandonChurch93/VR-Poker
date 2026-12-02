// The join after a wordless row, second half of Decision B68: where the aligner's score for the next row's first
// word is under 0.1, the record says the join was placed by level alone and both rows are named to listen to first.
// Made numbers only. Nothing is bought and no file is read.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain .mjs module with no types
import { JOIN_BY_LEVEL, joinBeforeOf, joinByLevel, joinFlagsByRow } from "../pipeline/sound/lib/joins.mjs";
// @ts-expect-error a plain .mjs module with no types
import { TIMING } from "../pipeline/sound/lib/retime.mjs";

// A scene of three rows: a line, a laugh, a line. The join after the laugh was placed as B68 says.
const cuts = [
  { id: "X1.01", kind: "line", boundaryAfter: { t: 2.0, silent: true, how: "the first measured silence after the last word of the row before", withoutWords: false, silenceAt: { from: 1.9, to: 2.1 } } },
  { id: "X1.r01", kind: "sound", boundaryAfter: { t: 8.2004, silent: true, afterWordless: true, firstWordHeardAt: 7.82, silenceAt: { from: 8.04, to: 8.36 }, withoutWords: false } },
  { id: "X1.02", kind: "line", boundaryAfter: null },
];

describe("what the scene writes on the row after a wordless row (B68)", () => {
  it("names the wordless row on the row after such a join, and only there", () => {
    expect(joinBeforeOf(cuts, 0)).toBeNull();
    expect(joinBeforeOf(cuts, 1)).toBeNull();
    const j = joinBeforeOf(cuts, 2);
    expect(j.afterWordless).toBe(true);
    expect(j.row).toBe("X1.r01");
    expect(j.at).toBe(8.2);
    expect(j.silence).toEqual({ from: 8.04, to: 8.36 });
    expect(j.firstWordHeardAt).toBe(7.82);
  });
});

describe("the join placed by level alone (B68)", () => {
  const cut = { id: "X1.02", kind: "line", joinBefore: joinBeforeOf(cuts, 2) };

  it("uses the number of lib/retime.mjs, which is 0.1", () => {
    expect(TIMING.toolScoreMin).toBe(0.1);
  });

  it("names nothing where the tool is sure of the first word", () => {
    expect(joinByLevel(cut, [{ w: "Well", start: 0.02, end: 0.3, score: 0.1 }, { w: "now", start: 0.3, end: 0.6, score: 0.02 }], TIMING.toolScoreMin)).toBeNull();
    expect(joinByLevel(cut, [{ w: "Well", start: 0.02, end: 0.3, score: 0.74 }], TIMING.toolScoreMin)).toBeNull();
  });

  it("names both rows where the first word scores under the number, and says why", () => {
    const j = joinByLevel(cut, [{ w: "Well", start: 0.02, end: 0.3, score: 0.048 }, { w: "now", start: 0.3, end: 0.6, score: 0.9 }], TIMING.toolScoreMin);
    expect(j.row).toBe("X1.02");
    expect(j.other).toBe("X1.r01");
    expect(j.score).toBe(0.048);
    expect(j.words.startsWith(JOIN_BY_LEVEL)).toBe(true);
    expect(j.words).toContain("0.048");
    expect(j.words).toContain("X1.r01");
    expect(j.words).toContain("X1.02");
    expect(j.words).toContain("not failed, not made again");
  });

  it("names both rows where the tool gave no answer: the score is then UNKNOWN", () => {
    for (const none of [null, [], [{ w: "Well", start: 0, end: 0.2 }]]) {
      const j = joinByLevel(cut, none, TIMING.toolScoreMin);
      expect(j.score).toBeNull();
      expect(j.words.startsWith(JOIN_BY_LEVEL)).toBe(true);
      expect(j.words).toContain("UNKNOWN");
    }
  });

  it("names nothing on a row that follows no such join", () => {
    expect(joinByLevel({ id: "X1.01", kind: "line" }, [{ w: "Hey", start: 0, end: 0.2, score: 0.01 }], TIMING.toolScoreMin)).toBeNull();
    expect(joinByLevel({ id: "X1.01", kind: "line", joinBefore: { afterWordless: false, row: "X1.r00" } }, [{ w: "Hey", start: 0, end: 0.2, score: 0.01 }], TIMING.toolScoreMin)).toBeNull();
  });

  it("gives the same line to both rows, once each", () => {
    const j = joinByLevel(cut, [{ w: "Well", start: 0.02, end: 0.3, score: 0.048 }], TIMING.toolScoreMin);
    const by = joinFlagsByRow([{ id: "X1.01" }, { id: "X1.r01" }, { id: "X1.02", joinByLevel: j }, { id: "X1.02", joinByLevel: j }]);
    expect([...by.keys()].sort()).toEqual(["X1.02", "X1.r01"]);
    expect(by.get("X1.02")).toEqual([j.words]);
    expect(by.get("X1.r01")).toEqual([j.words]);
  });
});

describe("where such rows stand on the list to listen to first", () => {
  it("both rows are listed, with the rows the timing tool names alone", async () => {
    // @ts-expect-error a plain .mjs module with no types
    const { listenFirstOf, VOICE_ORDER } = await import("../pipeline/sound/lib/ship.mjs");
    // @ts-expect-error a plain .mjs module with no types
    const { joinByLevel, joinFlagsByRow } = await import("../pipeline/sound/lib/joins.mjs");
    const cut = { id: "Z1.02", joinBefore: { afterWordless: true, row: "Z1.01" } };
    const j = joinByLevel(cut, [{ w: "Well", start: 0.1, end: 0.3, score: 0.04 }], 0.1);
    const voice = [{ id: "Z1.01", piece: "z" }, { id: "Z1.02", piece: "z", joinByLevel: j }, { id: "Z1.03", piece: "z" }];
    const flags = joinFlagsByRow(voice);
    const list = listenFirstOf({ sfx: [], voice: voice.map((e) => (flags.get(e.id) ? { ...e, listenFirst: flags.get(e.id) } : e)) }) as { row: string; order: string; why: string[] }[];
    expect(list.map((x) => x.row)).toEqual(["Z1.01", "Z1.02"]);
    for (const x of list) {
      expect(x.order).toBe(VOICE_ORDER[3]);
      expect(x.why.join(" ")).toContain("the join was placed by level alone");
    }
  });
});
