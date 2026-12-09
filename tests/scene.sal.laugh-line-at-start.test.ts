// THE ROW SAID WITH A LAUGH IS IN THE PUPPET'S RECORD OF THE LAUGH'S START (the lead's B4154 (2), B4170 (3), B4210 (3)).
//
// src/scenes/sal/puppet/system.ts (the three men's puppet) writes, on an action's first tick, "the line as it stands
// on this action's first tick": `lineAtStart`, `lineSinceAtStart` (kept so that `cutOf.line`, `before.line` and the
// drawers' slice of a start can be written). A laugh of the game is asked together with its row: the puppet asks the
// talk for the row on the very step that begins the laugh, the talk lays the row from the tick before the laugh's
// first, and the man's own copy of his line (`lineId`) takes it only at his next step. So on that laugh's first tick
// the record held the row BEFORE it.
//
// MEASURED Dec 8, 2026 on 891dd1a4 (the joined top), night.first, autoplay, by a scan of every laugh's first tick
// on seeds 1987, 2 and 3 (to tick 90,000 at most): 12 laughs begin on the tick after a row of the same man begins,
// with his `lineId` not yet that row: Vince's 8 (all with D2.r04), Donnie's 4 (all with F1.34), Sal's 0. On seed
// 1987: Vince's laugh of tick 19,696 with D2.r04 (the row from 19,695), the record A9.32 from 19,579; Donnie's laugh
// of tick 32,408 with F1.34 (the row from 32,407), the record A6.23 from 32,042. The men's builder's reading of
// Vince's (his tests/men.breathcorners, not on this tree) is the same; Donnie's is this file's own.
//
// The read below goes to tick 33,000 of seed 1987 and holds both. Sal has no such laugh on the three seeds: UNKNOWN
// for him by a night, though the code is the same for the three.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 1987;
const LAST_TICK = 33_000;
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];

interface LaughStart {
  man: ManName;
  tick: number;
  /** His own copy of his line on the laugh's first tick. */
  lineId: string | null;
  lastLineId: string | null;
  lineSince: number;
  /** The puppet's record of the start. */
  atStart: string | null;
  sinceAtStart: number;
  /** A row of his the talk began on the tick before the laugh's first, not yet in his own copy; else null. */
  rowWithIt: { lineId: string; startTick: number } | null;
}
const starts: LaughStart[] = [];

beforeAll(async () => {
  await readTheList();
  const night = startNight({ preset: "night.first" as never, seed: SEED, mode: "capture", autoplay: true });
  for (let n = 0; n < LAST_TICK && !(night.engine.world as World).game.over; n++) {
    night.engine.step(1);
    const w = night.engine.world as World;
    for (const man of MEN) {
      const s = w.men[man];
      if (s.action !== "laugh" || s.actionSince !== w.tick) continue;
      const row = w.talk.speaking.find((l) => l.speaker === man && l.startTick === w.tick - 1 && l.lineId !== s.lineId) ?? null;
      starts.push({
        man,
        tick: w.tick,
        lineId: s.lineId,
        lastLineId: s.lastLineId ?? null,
        lineSince: s.lineSince,
        atStart: s.lineAtStart,
        sinceAtStart: s.lineSinceAtStart,
        rowWithIt: row ? { lineId: row.lineId, startTick: row.startTick } : null,
      });
    }
  }
  const withRow = starts.filter((x) => x.rowWithIt !== null);
  console.log(
    `MEASURED seed ${SEED}, night.first to tick ${LAST_TICK}: ${starts.length} laughs begun (Sal ${starts.filter((x) => x.man === "Sal").length}, Vince ${starts.filter((x) => x.man === "Vince").length}, Donnie ${starts.filter((x) => x.man === "Donnie").length}); ` +
      `${withRow.length} begun on the tick after a row of his own began: ` +
      withRow.map((x) => `${x.man} tick ${x.tick} with ${x.rowWithIt!.lineId} (from ${x.rowWithIt!.startTick}): the start's record ${x.atStart ?? "none"} from ${x.sinceAtStart}`).join("; "),
  );
}, 120_000);

describe("the row said with a laugh is in the puppet's record of the laugh's start (B4170 (3))", () => {
  it("the read is made: Vince's laugh of tick 19,696 begins with D2.r04 and Donnie's of tick 32,408 with F1.34, each row from the tick before", () => {
    const vince = starts.find((x) => x.man === "Vince" && x.tick === 19_696);
    const donnie = starts.find((x) => x.man === "Donnie" && x.tick === 32_408);
    expect(vince?.rowWithIt, "Vince's laugh of tick 19,696").toEqual({ lineId: "D2.r04", startTick: 19_695 });
    expect(donnie?.rowWithIt, "Donnie's laugh of tick 32,408").toEqual({ lineId: "F1.34", startTick: 32_407 });
  });

  it("a laugh begun with a row of his own holds that row in the start's record: lineAtStart the row, lineSinceAtStart the row's first tick", () => {
    const withRow = starts.filter((x) => x.rowWithIt !== null);
    expect(withRow.length, "laughs begun with a row").toBeGreaterThanOrEqual(2);
    for (const x of withRow) {
      expect(x.atStart, `${x.man}, the laugh of tick ${x.tick}: lineAtStart`).toBe(x.rowWithIt!.lineId);
      expect(x.sinceAtStart, `${x.man}, the laugh of tick ${x.tick}: lineSinceAtStart`).toBe(x.rowWithIt!.startTick);
    }
  });

  it("every other laugh's record of its start is the line as his own copy holds it on that tick", () => {
    const others = starts.filter((x) => x.rowWithIt === null);
    expect(others.length, "laughs begun with no new row").toBeGreaterThanOrEqual(10);
    for (const x of others) {
      expect(x.atStart, `${x.man}, the laugh of tick ${x.tick}: lineAtStart`).toBe(x.lineId ?? x.lastLineId ?? null);
      expect(x.sinceAtStart, `${x.man}, the laugh of tick ${x.tick}: lineSinceAtStart`).toBe(x.lineSince);
    }
  });
});
