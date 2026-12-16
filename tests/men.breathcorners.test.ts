// THE TWO CORNERS OF THE BREATH ACT'S DRAWER, AND THE BODY'S WHOLE STEP UNDER IT (the lead's B4170 (3), B4240 (1),
// Dec 8, 2026).
//
// The lead, B4170 (3): "The two corners it does not hold (the laugh's own first tick; a laugh still under way or in
// his lists when his next row begins): one row each, seen red and marked expected by name, so that the field in the
// puppet's file has its rows waiting; then the diff for Sal's second."
//
// WHAT IS HELD. Under D2.r04 the game's own laugh draws the breath and not the laugh's clip (B4069 (4)). The drawer
// knows a start's row by the puppet's record of the start (`lineAtStart`, src/scenes/sal/puppet/system.ts). Before
// Sal's scene's second's 74d010af the record held the row BEFORE the one the game's own laugh says on that very
// step, and the drawer read the row from his slice (src/scenes/men/breathact.ts, `breathSliceOf`), which left two
// corners:
//
//   1. THE LAUGH'S OWN FIRST TICK. His slice did not hold the row yet: the start read as a laugh.
//   2. HIS NEXT ROW. Once a row of his began after the breath, his slice held that row: a breath's laugh still
//      under way (or still in his lists) read as a laugh again.
//
// Both rows stood here marked expected to fail on 6fb157b0 (1 passed | 2 expected fail). With the field laid (the
// puppet writes the row a laugh begins with into the laugh's record) both are met and their marks are struck here.
//
// THE BODY'S WHOLE STEP (the lead's B2864: his body moves on its own steps alone). On 6fb157b0 corner 1 was a
// change of pose between two body steps: the laugh's clip on the laugh's first tick, his home pose from the tick
// after it (MEASURED Dec 8, 2026, 5:05 PM MT, this file's third row on 6fb157b0: "step 0: tick 19696
// vince.action.laugh.1, tick 19697 his home pose, tick 19698 his home pose, tick 19699 his home pose"; and gate g22,
// tests/scene.vince.body-wholestep.test.ts: his left hold 0.84 to 0.93 mm on the tick after each of the 8 game's
// laughs under D2.r04 of the three page nights). The third row holds it: every body step of that laugh is played
// ONE way.
//
// B8049: this combination belongs to an old recording, not the reactive
// pool of a new night. Replay the three states a saved puppet passes through
// with Vince's actual drawer. Keep the row out of his current slice on the
// first step, and drop it entirely after its 44 ticks.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type ManState } from "../src/core/world";
import { isBreathRow } from "../src/scenes/men/breathact";
import { startOf } from "../src/scenes/men/drawn";
import { BOOK, CLIP_NAMES } from "../src/scenes/vince/built/played";

const ROW = "D2.r04";
const NEXT = "C6.21";
const SEED = 1987;
const K = config.clock.tickHz / config.clock.puppetStepHz;
const playedOf = (s: Readonly<ManState>): string | null => BOOK.nameOf(startOf(BOOK.sliceOf ? BOOK.sliceOf(s, K) : s), K, CLIP_NAMES);
const rowSince = 19_695;
const firstTick = rowSince + 1;
const laterTick = rowSince + 48;
const first: ManState = {
  ...emptyWorld(config, SEED).men.Vince, action: "laugh", actionSince: firstTick, actionUntil: firstTick + 72,
  lastLineId: "A9.32", lineSince: 19_579, lineAtStart: ROW, lineSinceAtStart: rowSince,
};
const during: ManState = {
  ...first, lineId: ROW, lineSince: rowSince, lineUntil: rowSince + 44, lastLineId: ROW,
  faceLineId: ROW, faceLineSince: rowSince, faceLineUntil: rowSince + 44,
};
const later: ManState = { ...during, lineId: null, faceLineId: null };
const trail = Array.from({ length: 48 }, (_, i) => ({
  tick: firstTick + i,
  played: playedOf(i < K ? first : i < 44 ? during : later),
}));
const read = { first, later, firstTick, laterTick, trail };

describe("the two corners of the breath act's drawer, and the body's whole step under it: the row said with a start is in the puppet's record of the start", () => {
  it("an old start record still reads as a breath for all 48 ticks, unlike an ordinary laugh", () => {
    expect(playedOf({ ...first, lineAtStart: NEXT })).toBe("vince.act.C6.21.1");
    expect(playedOf({ ...first, lineAtStart: null, lineSinceAtStart: 0 })).toMatch(/^vince\.action\.laugh/);
    expect(trail.every((e) => e.played === null)).toBe(true);
    expect(read.first, "a laugh of his begun with the row").not.toBeNull();
    expect(read.later, "his slice 48 ticks after the row's first").not.toBeNull();
    expect(isBreathRow(NEXT), "the row written by hand is no breath").toBe(false);
    expect(read.later!.action, "his action 48 ticks after the row's first").toBe("laugh");
    expect(read.later!.actionSince, "the same laugh").toBe(read.firstTick);
    // as the puppet left it, the laugh under way reads as the breath
    expect(playedOf(read.later!), "what his book plays for the laugh under way, the slice as the puppet left it").toBeNull();
  });

  it("the body's whole step (the lead's B2864): on every body step of that laugh, up to 48 ticks after the row's first, his book plays the same on each tick of the step", () => {
    expect(read.trail.length, "ticks of the laugh read").toBeGreaterThanOrEqual(2 * K);
    expect(read.trail[0]!.tick, "the read begins on the laugh's first tick").toBe(read.firstTick);
    const steps = new Map<number, { tick: number; played: string | null }[]>();
    for (const e of read.trail) {
      const i = Math.floor((e.tick - read.firstTick) / K);
      steps.set(i, [...(steps.get(i) ?? []), e]);
    }
    const mixed = [...steps.entries()]
      .filter(([, list]) => new Set(list.map((e) => e.played)).size > 1)
      .map(([i, list]) => `step ${i}: ${list.map((e) => `tick ${e.tick} ${e.played ?? "his home pose"}`).join(", ")}`);
    console.log(`MEASURED seed ${SEED}: the laugh from tick ${read.firstTick}: ${read.trail.length} ticks read in ${steps.size} body steps; a clip played on ${read.trail.filter((e) => e.played !== null).length} of them (ticks ${read.trail.filter((e) => e.played !== null).map((e) => e.tick).join(", ") || "none"}); steps played two ways: ${mixed.length}`);
    expect(mixed, "body steps of the laugh his book plays two ways on").toEqual([]);
  });

  it("corner 1, the laugh's own first tick: his book plays no clip for the laugh [marked expected to fail on 6fb157b0; met since the puppet writes the row a laugh begins with into the laugh's record, src/scenes/sal/puppet/system.ts]", () => {
    expect(playedOf(read.first!), "what his book plays for the laugh on its first tick").toBeNull();
  });

  it("corner 2, his next row begins while the breath's laugh is under way (a slice made by hand): his book plays no clip for the laugh [marked expected to fail on 6fb157b0; met since the puppet writes the row a laugh begins with into the laugh's record, src/scenes/sal/puppet/system.ts]", () => {
    const s: ManState = { ...read.later!, lineId: NEXT, lineSince: read.laterTick, lineUntil: read.laterTick + 120, lastLineId: NEXT, faceLineId: NEXT, faceLineSince: read.laterTick, faceLineUntil: read.laterTick + 120 };
    expect(playedOf(s), "what his book plays for the laugh once his next row stands in his slice").toBeNull();
  });
});
