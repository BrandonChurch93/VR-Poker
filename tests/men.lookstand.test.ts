// THE STAND-IN'S HEAD GOES ON FROM WHERE IT IS WHEN A NEW LOOK BEGINS (the lead's ruling of Dec 2, 2026,
// 6:06 PM MT; CONTRACT.md, section L).
//
// ON WHICH TREE THE PINS ARE READ (the lead's B1620 (4), B1774 (2) and B1775 (4), Dec 6, 2026): the three pinned
// counts (27 / 35 / 37) are read on the merge of the heads' merge 27 (83797695) into agent/rough-bodies at
// 2e4cedee, which is this branch from that merge on. Before that merge they were 38 / 58 / 71, read on a scratch
// merge of the join's next15 a06ad906 with this branch, and this branch alone read 44 / 64 / 64.
//
// PINNED ANEW BY THE LEAD'S B1957 (1) (Dec 6, 2026, 6:23 PM MT): 28 / 37 / 37 on seeds 2 / 3 / 1987 where
// 27 / 35 / 37 stood. THE CAUSE: from b9cc7e27 the runs of the laugh that the row's beats begin draw their
// variant from their own stream (`<unit>.laughbeats`) and no longer from the man's `.variant` stream
// (src/scenes/sal/puppet/system.ts), so the draws of the night after such a run move, and with them the night:
// MEASURED on b9cc7e27, silent lengths, heads Donnie ef5ea05b / 44f8e93c, Sal 75eb3ce4 / c1b1e482, Vince
// 2d8722f1 / babffd8c (public/assets/men/<man>-head.<rough|film>.glb): seed 2 last tick 67,059, 2,080 new looks,
// 305 young, 28 over 0.5 rad (the old rule 28); seed 3 last tick 96,524, 2,977 new looks, 464 young, 37 (the old
// rule 37); seed 1987 37 as before. The two rule rows are untouched and hold on all three nights.
//
// WHAT THIS GUARDS. A man's slice holds four from-points of a look. Three are the faces' (`lookFromEyes`,
// `lookFromPoint` for the head, `lookFromShoulders`): the faces' head waits 0.1 s and takes 0.5 s. The
// fourth, `lookFromStand`, is the stand-in's own: its head arrives in 3 to 6 puppet steps (0.2 to 0.4 s).
// For a few hours the stand-in read the faces' head (`lookFromPoint`) as its from-point. A look begun
// under 0.6 s after the look before then threw the DRAWN head back toward the look before in one step,
// because the faces' head had not arrived and the stand-in's had. MEASURED on those trees (seeds 2, 3,
// 1987): looks begun under 0.6 s after the look before whose first step turned the drawn head more than
// 0.5 rad: 21 / 32 / 27 with the stand-in's own from-point, 52 / 71 / 105 with the faces'. No test saw it:
// the faces' tests read the faces' look, and the men's tests read no turn of the drawn head.
//
// Two things are held, on whole nights of the engine (`startNight`, every tick, the three men):
//   1. On every new look `lookFromStand` is `headPointNow` of the slice as it stood before the look, at
//      the tick the look is written for, to the tidy's last digit.
//   2. The count of looks begun under 0.6 s after the look before whose first step turns the drawn head
//      (`pose.facing`, what draw.ts turns the head by) more than 0.5 rad is no larger than the count the
//      old rule gives on the same night. The old rule is made here on a copy of the slice with BOTH
//      `lookFromStand` and `lookFromPoint` set to that `headPointNow`, so it does not lean on which of the
//      two pose.ts reads. The counts of the three nights are pinned: they move only if the night moves.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { CHARACTERS, MEN } from "../src/scenes/sal/puppet/api";
import { headPointNow, poseOf } from "../src/scenes/sal/puppet/pose";
import { tidy3 } from "../src/scenes/sal/puppet/vec";

type V = readonly [number, number, number];
const MOST_TICKS = 400_000;
const hz = config.clock.tickHz;
const k = hz / config.clock.puppetStepHz;
/** A look "begun inside the look before": under 0.6 s (the faces' head waits 0.1 s and takes 0.5 s). */
const SOON_TICKS = Math.round(0.6 * hz);
const BIG_TURN = 0.5;
const angle = (a: V, b: V): number => Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(a[0], a[1], a[2]) * Math.hypot(b[0], b[1], b[2])))));

/** The fields `headPointNow` reads, copied so the next step cannot change them. */
type Look = Pick<ManState, "lookPoint" | "lookFromPoint" | "lookFromStand" | "lookSince" | "lookVariant">;
const copyOf = (s: ManState): Look => ({
  lookPoint: [...s.lookPoint] as Vec3,
  lookFromPoint: [...s.lookFromPoint] as Vec3,
  lookFromStand: s.lookFromStand ? ([...s.lookFromStand] as Vec3) : null,
  lookSince: s.lookSince,
  lookVariant: s.lookVariant,
});

interface Read {
  looks: number;
  soon: number;
  /** New looks whose `lookFromStand` is not the old slice's `headPointNow`. */
  wrong: string[];
  /** Looks begun soon whose first step turns the drawn head more than BIG_TURN: as the engine wrote the slice, and by the old rule. */
  big: number;
  bigOld: number;
  most: number;
  mostAt: string;
  lastTick: number;
}

const nightOf = (seed: number): Read => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const was: Partial<Record<ManName, { look: Look; facing: V }>> = {};
  const read: Read = { looks: 0, soon: 0, wrong: [], big: 0, bigOld: 0, most: 0, mostAt: "", lastTick: 0 };
  while (!world.game.over && world.tick < MOST_TICKS) {
    night.engine.step(1);
    const tick = world.tick;
    for (const man of MEN) {
      const s = world.men[man];
      const facing = poseOf(s, tick, world.seed, CHARACTERS[man], config).facing as V;
      const w = was[man];
      if (w && s.lookSince !== w.look.lookSince) {
        read.looks++;
        const old = tidy3(headPointNow(w.look as ManState, s.lookSince, k)) as Vec3;
        const stand = s.lookFromStand;
        if (!stand || stand[0] !== old[0] || stand[1] !== old[1] || stand[2] !== old[2]) {
          if (read.wrong.length < 5) read.wrong.push(`${man} at tick ${s.lookSince}: lookFromStand ${JSON.stringify(stand)}, headPointNow of the slice before ${JSON.stringify(old)}`);
          else read.wrong.push("");
        }
        if (s.lookSince - w.look.lookSince < SOON_TICKS) {
          read.soon++;
          const turn = angle(facing, w.facing);
          if (turn > BIG_TURN) read.big++;
          if (turn > read.most) {
            read.most = turn;
            read.mostAt = `${man} at tick ${tick}, ${s.lookSince - w.look.lookSince} ticks after the look before began`;
          }
          const byOldRule: ManState = { ...s, lookFromStand: old, lookFromPoint: old };
          if (angle(poseOf(byOldRule, tick, world.seed, CHARACTERS[man], config).facing as V, w.facing) > BIG_TURN) read.bigOld++;
        }
      }
      was[man] = { look: copyOf(s), facing };
    }
  }
  read.lastTick = world.tick;
  return read;
};

/**
 * MEASURED Dec 4, 2026 on Pass 24 seconds.json (wrong=0 and big===bigOld on all 3 seeds; seed 3 moved 34 -> 33):
 * 24 / 33 / 25 on seeds 2 / 3 / 1987.
 * MEASURED Dec 5, 2026 on the whole test of 4:04 to 4:55 AM MT, after the lead's ruling B520 (2) made each of
 * Vince's and Donnie's actions last the performance drawn for it (code commit 72d7d99b): the men's night moved
 * (seed 2: 2,000 -> 2,004 new looks, 238 -> 242 begun under 0.6 s; seed 3: 2,906 -> 2,893 and 344 -> 387;
 * seed 1987: 3,536 -> 3,454 and 463 -> 472), the game's and the talk's did not (tests/men.cuts.test.ts, the
 * same chained hash), wrong=0 and big===bigOld on all 3 seeds, and the counts are 17 / 33 / 33: seed 2 fell by
 * 7, seed 1987 ROSE by 8, seed 3 is the same.
 * RE-PINNED ONCE (the lead's B698 (5)) on the merge of the join's tip 5a52e082 (the faces' bd7f06a7 in it) into
 * agent/rough-bodies at fe9d3ed3 (the leans of f2296c0c in it), MEASURED Dec 5, 2026, 6:57 AM MT: 19 / 30 / 36
 * on seeds 2 / 3 / 1987 where 17 / 33 / 33 stood (seed 2 up 2, seed 3 down 3, seed 1987 up 3); wrong=0 and
 * big<=bigOld on all three. The faces' owner MEASURED 27 / 27 on seeds 3 / 1987 on its own merge, which has not
 * the leans; the joiner 28 / 28 on 191904fc. The count moves with any change that moves the men's night.
 * RE-PINNED A SECOND TIME (the lead's B1581 (1), Dec 6, 2026) to what reads on a scratch merge, never pushed, of
 * the join's next15 a06ad906 with agent/rough-bodies at e099d8e3, MEASURED 9:01 to 9:04 AM MT, silent lengths:
 * 38 / 58 / 71 on seeds 2 / 3 / 1987 where 19 / 30 / 36 stood; wrong=0 and big===bigOld on all three. Three
 * commits moved it. 4f81dcf1 (the join's lines of B720 in Sal's puppet) and 4682421d (Vince's longer sips) moved
 * the men's night (named by going back commit by commit, reported 8:14 AM MT); at 220c8373 this branch read
 * 19 / 28 / 34. e099d8e3 (while a man's own row sounds his look is on the one it is said to) is the large one:
 * on this branch 19 / 28 / 34 became 44 / 64 / 64, new looks on seed 2 1,993 -> 2,159 and those begun under 0.6 s after the look
 * before 235 -> 360. STATED why: a row's first step now always turns him to the one the row is said to, however
 * young the look before it is, and a row is never known before its first tick. ON THIS BRANCH ALONE the test
 * reads 44 / 64 / 64 and fails by this pin (the heads and the join's lines differ): the pin is the joined tree's.
 * RE-PINNED A THIRD TIME (the lead's B1775 (3) and (4), Dec 6, 2026) on the merge of the heads' merge 27
 * (83797695) into agent/rough-bodies at 2e4cedee, MEASURED 1:18 to 1:25 PM MT, silent lengths, Donnie's head
 * blobs ef5ea05b27 (rough) and 44f8e93c04 (film): 27 / 35 / 37 on seeds 2 / 3 / 1987 where 38 / 58 / 71 stood;
 * wrong=0 and big===bigOld on all three. Two things moved it. The merge itself, before the faces' line was
 * carried, read 40 / 58 / 72 (seed 2 up 2, seed 1987 up 1). The faces' owner's line carried into Sal's puppet
 * (3868d8ba: the look at a man's own line is held 1.2 s by his tempo at the least, or to the row's end where
 * that is later) is the large one: 40 / 58 / 72 became 27 / 35 / 37, new looks 2,186 -> 2,096, 3,122 -> 2,966
 * and 3,643 -> 3,576, and those begun under 0.6 s after the look before 374 -> 308, 545 -> 462 and 615 -> 514.
 * STATED why: a look that is held longer is followed by fewer young looks. The two bars above are as they were.
 * PINNED A FOURTH TIME (the lead's B1957 (1), Dec 6, 2026): 28 / 37 / 37; the cause is said in the file's head.
 * PINNED A FIFTH TIME (the lead's B2010 (1), Dec 6, 2026) on the merge of next19 ac150967 into this branch
 * (b777b5cc): 28 / 36 / 37 on seeds 2 / 3 / 1987 where 28 / 37 / 37 stood. MEASURED there, silent lengths, heads
 * public/assets/men/<man>-head.<rough|film>.glb Vince 9d975468 / b695b9d3, Sal 9a9ba351 / c3ea75cb, Donnie
 * f0d99bea / 38f35269: seed 3 last tick 96,388 (96,524 before the merge), 2,975 new looks (2,977), 467 young
 * (464), 36 over 0.5 rad (the old rule 36); seeds 2 and 1987 as pinned. The night of seed 3 is another night in
 * next19 (it ends 136 ticks sooner). STATED in tests/men.headturn.test.ts, not halved here: the shop's 5e2c4150
 * ("seed 3's night ends on 96,388 where 96,524 stood").
 */
// Seed 3, 36 -> 35: counted again by the men's builder on the merge of the join's next21 013c84c5 into
// agent/rough-bodies (the lead's B2113 (1)), the test's own MEASURED line (35 by the old rule too; last tick 96,413
// where 96,388 stood; silent lengths). Mover: the talk's 26f44378 (the join's merge a7c24d7b), which moves seed 3's
// played night: MEASURED by the joiner by halving on next20, where his own pin went 32 -> 35 by the same commit.
// Seeds 2 and 1987 read their pins 28 and 37 there (last ticks 67,059 and 113,921).
// PINNED ANEW BY THE LEAD'S B4895 (1) (Dec 9, 2026): 27 / 37 / 37 on seeds 2 / 3 / 1987 where 28 / 35 / 37 stood
// (seed 2 down 1, seed 3 up 2, seed 1987 the same). THE TREE: the join's 7f344724 with nothing of the men's code
// over it. MEASURED there by this file's own line, silent lengths, twice, Dec 9, 2026: with src/scenes/sal/puppet/
// system.ts byte-equal to 7f344724's (ended 3:39:48 AM MT) and with the laugh's mend of B4842 (2) laid in it (ended
// 3:36:46 AM MT), the same numbers in both: seed 2 last tick 67,059, 2,080 new looks, 304 young, 27 over 0.5 rad
// (the old rule 27); seed 3 last tick 96,413, 2,960 new looks, 443 young, 37 (the old rule 37); seed 1987 last tick
// 113,921, 3,569 new looks, 520 young, 37 (the old rule 37). The last ticks are the ones the pins before were read
// with. The two rule rows are untouched and hold on all three nights. On 10e7613e with the men's fda9dd6e the file
// read 28 / 35 / 37 (about 12:29 AM MT the same day).
// THE MOVER, MEASURED by the joiner by halving (his mail of 3:58:51 AM MT, Dec 9, 2026; this file alone): on the
// join's 7452a51e 3 of 3 passed (94.06 s); on its next link 963743b6, the merge of the sound's 8f01a5b0 and nothing
// else, 2 failed with these numbers (94.44 s). The same commit turned the three chained hashes of
// tests/men.rowswhole.test.ts with the same last ticks. Not halved by the men's builder. WHY THAT LINK MOVES A
// COUNT OF LOOKS, STATED from its diff (src/talk/engine.ts, `underAt`; src/talk/tuning.ts, `underLineNotBefore`),
// not traced look by look: it moves the START of a row and no row's length. A sound laid under another man's line
// began at half of that line; it now begins on the earlier of that tick and the tick that lets it end with the
// line, and never before a quarter of the line. The men's puppet chooses a look from who has a row in the talk on
// that tick (`world.talk.speaking`, src/scenes/sal/puppet/system.ts), so the looks begun about such a row fall on
// other ticks; the time from the look before is another, and which looks are young (under 0.6 s) and how far the
// head stands from its new point on the first step are other counts. WHICH looks moved: UNKNOWN.
const PINNED: Record<number, number> = { 2: 27, 3: 37, 1987: 37 };

describe("the men: a new look and the stand-in's own from-point (lookFromStand)", () => {
  for (const seed of [2, 3, 1987]) {
    it(`seed ${seed}: every new look starts the stand-in's head from where it is, and no more looks throw the drawn head than the old rule gives`, () => {
      const r = nightOf(seed);
      console.log(
        `MEASURED seed ${seed}: last tick ${r.lastTick}; ${r.looks} new looks, ${r.soon} begun under 0.6 s after the look before; of those, first step turning the drawn head over ${BIG_TURN} rad: ${r.big} (by the old rule ${r.bigOld}); the largest such first step ${r.most.toFixed(4)} rad (${r.mostAt}); looks whose lookFromStand is not the old slice's headPointNow: ${r.wrong.length}`,
      );
      expect(r.looks).toBeGreaterThan(1000);
      expect(r.soon).toBeGreaterThan(100);
      expect(r.wrong.filter((l) => l !== "")).toEqual([]);
      expect(r.wrong.length).toBe(0);
      expect(r.big).toBeLessThanOrEqual(r.bigOld);
      expect(r.big).toBe(PINNED[seed]);
    }, 240_000);
  }
});
