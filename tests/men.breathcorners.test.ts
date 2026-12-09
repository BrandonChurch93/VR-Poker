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
// THE READ. night.first, seed 1987, the sound's list read (the page's night), stepped to the first laugh of the
// game he begins with D2.r04 (the row's first tick 19,695, the laugh from 19,696: tests/men.breathact). Nothing is
// drawn: each row asks his book what it plays for the start (`BOOK.nameOf` of the start as his book's reading of
// the slice gives it), which is what the drawer plays for it; null is the breath (his home pose held).
//   Row 1 reads his slice as the puppet left it on the laugh's first tick.
//   Row 2 reads a slice MADE BY HAND: his slice as the puppet left it 48 ticks after the row's first tick (the row
//   over, the laugh under way), with a row that is no breath written into it as his puppet step writes a row
//   (`lineId`, `lineSince`, `lastLineId` and the face's copy). The night itself is not changed.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { isBreathRow } from "../src/scenes/men/breathact";
import { startOf } from "../src/scenes/men/drawn";
import { BOOK, CLIP_NAMES } from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";

const ROW = "D2.r04";
const SEED = 1987;
/** A row of his that is no breath, for the slice made by hand. */
const NEXT = "C6.21";
const K = config.clock.tickHz / config.clock.puppetStepHz;
/** What his book plays for the action his slice holds; null: his home pose held (the breath). */
const playedOf = (s: Readonly<ManState>): string | null => BOOK.nameOf(startOf(BOOK.sliceOf ? BOOK.sliceOf(s, K) : s), K, CLIP_NAMES);

const read: { first: ManState | null; firstTick: number; later: ManState | null; laterTick: number; rowSince: number; onTicks: (string | null)[]; trail: { tick: number; played: string | null }[] } = {
  first: null,
  firstTick: -1,
  later: null,
  laterTick: -1,
  rowSince: -1,
  onTicks: [],
  trail: [],
};

beforeAll(async () => {
  await readTheList();
  const night = startNight({ preset: "night.first" as never, seed: SEED, mode: "capture", autoplay: true });
  let held: { s: ManState; tick: number } | null = null;
  for (let n = 0; n < 60000 && !(night.engine.world as World).game.over; n++) {
    night.engine.step(1);
    const w = night.engine.world as World;
    const s = w.men.Vince, tick = w.tick;
    if (read.first === null) {
      // the first tick of a laugh of his: kept until his slice says which row it began with
      if (s.action === "laugh" && s.actionSince === tick) {
        held = { s: structuredClone(s) as ManState, tick };
        read.trail = [];
      }
      if (held && s.action === "laugh" && s.actionSince === held.tick && isBreathRow(s.lineId) && s.lineId === ROW && s.actionSince - s.lineSince >= 0 && s.actionSince - s.lineSince < 2 * K) {
        read.first = held.s;
        read.firstTick = held.tick;
        read.rowSince = s.lineSince;
      }
    }
    // every tick of the laugh from its first, what his book plays (for the row of the body's whole step)
    if (held && s.action === "laugh" && s.actionSince === held.tick && (read.first === null || tick - read.rowSince < 48)) read.trail.push({ tick, played: playedOf(s) });
    if (read.first !== null) {
      const t = tick - read.rowSince;
      if (s.action === "laugh" && s.actionSince === read.firstTick && t < 48) read.onTicks.push(playedOf(s));
      if (t === 48) {
        read.later = structuredClone(s) as ManState;
        read.laterTick = tick;
        break;
      }
    }
  }
  console.log(
    `MEASURED seed ${SEED}: his first laugh of the game begun with ${ROW}: the row from tick ${read.rowSince}, the laugh from tick ${read.firstTick}; ` +
      `on its first tick his slice holds lineId ${read.first?.lineId ?? "none"}, the face's line ${read.first?.faceLineId ?? "none"}, the start's record ${read.first?.lineAtStart ?? "none"}, and his book plays ${read.first ? (playedOf(read.first) ?? "nothing (his home pose held)") : "?"}; ` +
      `on the ${read.onTicks.length} ticks of the laugh read up to 48 ticks after the row's first, his book plays a clip on ${read.onTicks.filter((x) => x !== null).length}; ` +
      `48 ticks after the row's first (tick ${read.laterTick}) his slice holds action ${read.later?.action}, lineId ${read.later?.lineId ?? "none"}, lastLineId ${read.later?.lastLineId ?? "none"}, and his book plays ${read.later ? (playedOf(read.later) ?? "nothing (his home pose held)") : "?"}`,
  );
}, 240_000);

describe("the two corners of the breath act's drawer, and the body's whole step under it: the row said with a start is in the puppet's record of the start", () => {
  it("the read is made: a laugh of the game begun with D2.r04, its first tick, and the laugh still under way 48 ticks after the row's first", () => {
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
