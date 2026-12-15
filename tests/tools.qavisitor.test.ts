// Row 3's evidence for the gauntlet's rows (tools/lib/qa-visitor.mjs): the visitor's record counts only when it
// is of this commit; a pass not played clean fails the row; a clean one takes the two lacks away.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { visitorEvidence, CLIP_LACK, STATE_LACK } from "../tools/lib/qa-visitor.mjs";

const HEAD = "0123456789abcdef";
const record = (over: Record<string, unknown> = {}) => ({
  what: "visitor",
  commit: "012345678",
  asked: "http://127.0.0.1:4000/?seed=1987",
  passed: true,
  whole: true,
  played: ["ante", "check", "keep all five", "call", "show"],
  ticks: { from: 8, to: 9848 },
  money: { before: 800, after: 800, held: true },
  moveKeysPressed: [],
  pageErrors: [],
  clip: { file: "out/work/visitor/hand.mp4", pictures: 83, everyTicks: 120, picturesASecond: 0.5 },
  ...over,
});
const files = (over: Record<string, unknown> = {}) => ({
  clip: { path: "runs/visitor/hand.mp4", bytes: 1234 },
  before: { tick: 8 },
  after: { tick: 9848 },
  beforePath: "runs/visitor/state.before.json",
  afterPath: "runs/visitor/state.after.json",
  ...over,
});

describe("row 3's evidence from the visitor's record", () => {
  it("leaves both lacks standing with no record, another tool's record or another commit's", () => {
    expect(visitorEvidence(null, files(), HEAD)).toEqual({ lines: [], lacks: [CLIP_LACK, STATE_LACK], red: false });
    const other = visitorEvidence({ what: "something else", commit: "012345678" }, files(), HEAD);
    expect(other.lacks).toEqual([CLIP_LACK, STATE_LACK]);
    expect(other.lines[0]).toMatch(/not one of tools\/visitor\.mjs/);
    const old = visitorEvidence(record({ commit: "fedcba987" }), files(), HEAD);
    expect(old.lacks).toEqual([CLIP_LACK, STATE_LACK]);
    expect(old.lines[0]).toMatch(/commit fedcba987 was given: not of this commit/);
    expect(old.red).toBe(false);
    expect(visitorEvidence(record({ commit: "012345678+changes" }), files(), HEAD).lacks).toEqual([CLIP_LACK, STATE_LACK]);
  });
  it("takes both lacks away for a clean pass with its clip and its two states, and is never a verdict", () => {
    const e = visitorEvidence(record(), files(), HEAD);
    expect(e.red).toBe(false);
    expect(e.lacks).toEqual([]);
    expect(e.lines).toHaveLength(3);
    expect(e.lines[0]).toMatch(/one whole hand by mouse hands \(tools\/visitor\.mjs, a build served from this machine, not the live address\): ante, check, keep all five, call, show; ticks 8 to 9848; 800 dollars before and 800 after; no key that names a move outright was pressed; 0 page errors/);
    expect(e.lines[1]).toMatch(/runs\/visitor\/hand\.mp4 \(1234 bytes\), 83 pictures of ticks 8 to 9848, no two nearer than 120 ticks, shown 0\.5 a second/);
    expect(e.lines[2]).toMatch(/state\.before\.json \(tick 8\) and runs\/visitor\/state\.after\.json \(tick 9848\)/);
    expect(e.lines.join(" ")).not.toMatch(/: FAIL\s/);
  });
  it("names another address as that address", () => {
    expect(visitorEvidence(record({ asked: "https://example.org/game" }), files(), HEAD).lines[0]).toMatch(/the address https:\/\/example\.org\/game/);
  });
  it("fails the row for a pass that was not played clean, and takes no lack away", () => {
    const e = visitorEvidence(record({ passed: false, moveKeysPressed: ["b"] }), files(), HEAD);
    expect(e.red).toBe(true);
    expect(e.lines[0]).toMatch(/: FAIL ante/);
    expect(e.lines[0]).toMatch(/keys that name a move outright were pressed: b/);
    expect(e.lacks).toEqual([CLIP_LACK, STATE_LACK]);
    const stopped = visitorEvidence(record({ passed: undefined, whole: undefined, played: undefined, failed: "the page shows no button" }), files(), HEAD);
    expect(stopped.red).toBe(true);
    expect(stopped.lines[0]).toMatch(/: FAIL nothing played/);
    expect(stopped.lines[0]).toMatch(/the pass stopped: the page shows no button/);
  });
  it("keeps the clip's lack where no clip was made or the file is not there", () => {
    expect(visitorEvidence(record({ clip: { failed: "no ffmpeg" } }), files(), HEAD).lacks).toEqual([CLIP_LACK]);
    expect(visitorEvidence(record({ clip: undefined }), files(), HEAD).lacks).toEqual([CLIP_LACK]);
    expect(visitorEvidence(record(), files({ clip: null }), HEAD).lacks).toEqual([CLIP_LACK]);
    expect(visitorEvidence(record(), files({ clip: { path: "x", bytes: 0 } }), HEAD).lacks).toEqual([CLIP_LACK]);
    expect(visitorEvidence(record({ clip: { file: "x", pictures: 1, everyTicks: 120, picturesASecond: 0.5 } }), files(), HEAD).lacks).toEqual([CLIP_LACK]);
  });
  it("keeps the states' lack where one is missing, has no tick, or the later is not the later", () => {
    expect(visitorEvidence(record(), files({ before: null }), HEAD).lacks).toEqual([STATE_LACK]);
    expect(visitorEvidence(record(), files({ after: {} }), HEAD).lacks).toEqual([STATE_LACK]);
    expect(visitorEvidence(record(), files({ after: { tick: 8 } }), HEAD).lacks).toEqual([STATE_LACK]);
  });
});
