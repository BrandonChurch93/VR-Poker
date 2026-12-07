// THE STAND-IN'S HEAD GOES ON FROM WHERE IT IS WHEN A NEW LOOK BEGINS (the lead's ruling of Dec 2, 2026,
// 6:06 PM MT; CONTRACT.md, section L).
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
 * COUNTED BY HAND BY THE JOINER (the lead's B835 (5)) on the join's batch at d4af5470, MEASURED Dec 5, 2026,
 * 10:45 AM MT: 15 / 31 / 38 on seeds 2 / 3 / 1987 where 19 / 30 / 36 stood (seed 2 down 4, seed 3 up 1, seed
 * 1987 up 2); wrong=0 and big===bigOld on all three. The mover is the faces' 1fb310a0 (19 / 30 / 36 on the merge
 * before it, 4e82cd12; 15 / 31 / 38 on its merge, 07021917: MEASURED). Its reason, STATED by the faces' owner: Sal's
 * pendingLaugh is queued after a pot push (src/scenes/sal/puppet/system.ts), which moves the men's night. The
 * standing chains are unmoved: tests/men.rowswhole.test.ts 3 of 3 on d4af5470 (MEASURED).
 * COUNTED BY HAND BY THE JOINER (the lead's B835 (5)) on the join's batch for the eleventh whole test at df15152f,
 * MEASURED Dec 5, 2026, 2:15 PM MT: 17 / 30 / 35 on seeds 2 / 3 / 1987 where 15 / 31 / 38 stood (seed 2 up 2, seed
 * 3 down 1, seed 1987 down 3); wrong=0 and big===bigOld on all three. The count moved three times inside the
 * batch, each MEASURED on the join's own merges: 22 / 27 / 38 on 656f5a01 (Sal's f4ddd9d4 merged, with the table's
 * 6a54a970, the hands' d8774e92, the shop's 753ab209 and the light's aeb730f9 under it: which of the five, not
 * isolated); 19 / 27 / 39 on a6053796 (Sal's b5a45067 and the faces' f10af3e2 merged), the same on 5a91b0cf (the
 * sound's b7330004) and on 7e7cf896 (the men's 3d4e0993); 17 / 30 / 35 on 129f4152 (Sal's aec69cdb merged; 19 / 27
 * / 39 still on 02a42cb2, the merge before it) and on df15152f. No mover has said why; the count moves with any change that moves
 * the men's night.
 * Dec 5, 3:57 PM MT: 22 / 25 / 38 counted on 2abc67ed, the tree for the eleventh WITHOUT Sal's b5a45067 and aec69cdb
 * (the lead's B1128 (2)), wrong 0 and big equal to the old rule's on all three.
 * Dec 5, 4:15 PM MT: 15 / 31 / 38 counted on af61f94a, the same tree WITHOUT Sal's f4ddd9d4 as well (B963 (3), the
 * lead's B1156): the counts of ad6669fb, wrong 0 and big equal to the old rule's on all three.
 * COUNTED BY HAND BY THE JOINER (the lead's B835 (5), B1243 (3), B1250 (1)) on the joined tree of the heads' merge 5,
 * 54efb254 (the batch 2c8815af + agent/tripo-heads-in-game 2972d7f6), MEASURED Dec 5, 2026, 8:27 PM MT: 17 / 30 / 34
 * on seeds 2 / 3 / 1987 where 15 / 31 / 38 stood (seed 2 up 2, seed 3 down 1, seed 1987 down 4); wrong=0 and
 * big===bigOld on all three; last ticks 67,059 / 96,524 / 113,921. The same three numbers on the scratch joins of
 * merge 4 (fcdcc76a, fe24c03b). The cause of each is written beside its pin below: STATED by Sal's scene's builder
 * (7:23 PM MT, read by him on the heads' merge 3 against fd6285a4), taken by the lead in B1250 (1); the counts he
 * names are the counts the joiner reads. The two changes of Sal's scene that move the men's night:
 *   (a) Sal's sips are longer in src/scenes/sal/built/seconds.json: sip.1 60 -> 63 steps, sip.2 72 -> 75, sip.3
 *       42 -> 58 (Sal's eac64a73 and aec69cdb);
 *   (b) src/scenes/sal/puppet/respond.ts, B931 (2): Sal gathers the cards on hand_ended (Sal's f4ddd9d4).
 */
const PINNED: Record<number, number> = {
  // Counted again by the joiner on the batch's last tree 67fb51c7 (B1334 (2)) with the men's builder's command of
  // 11:15 PM MT Dec 5 (the test's own MEASURED lines; each count equals the old rule's count, headPointNow 0).
  // Cause: the count is of the men's night; his 4682421d made Vince's two sips 51 and 54 puppet steps where 33 and
  // 42 stood, and the heads' tree holds Sal's b5a45067, aec69cdb and f4ddd9d4 while its pin was counted without them.
  // 17 -> 15.
  // 15 -> 37. Counted again by the joiner on batch (a)'s last tree (B1334 (2), B1624 (3), B1657 (1)), the same
  // command, after tests/scene.sal.b707-sip-look, men.headturn, men.cuts and men.rowswhole were read: 37 / 32 / 48
  // on seeds 2 / 3 / 1987 (each count equals the old rule's count, headPointNow 0; last ticks 67,059 / 96,388 /
  // 113,921). On c20dfe08 the same command read 34 / 55 / 57. Which commit moved each count was not read apart:
  // between the last count and this tree the moves that give a man a new look are the heads' 07542430 (the
  // own-line look, B1580 (5)) with its mend 3868d8ba, and for seed 3's night the shop's 5e2c4150 (it ends on
  // 96,388 where 96,524 stood).
  2: 37,
  // 30 -> 29. 29 -> 32 (see above).
  // 32 -> 35. Counted again by the joiner on next20's last tree 4a9d9ac8 (the lead's B2087 (3)), the same command
  // (the test's own MEASURED line: 35 by the old rule too, headPointNow 0; last tick 96,413 where 96,388 stood;
  // seeds 2 and 1987 read their pins 37 and 48 on last ticks 67,059 and 113,921). Mover: the talk's 26f44378 (the
  // join's merge a7c24d7b), which moves seed 3's played night: MEASURED by the joiner by halving, 23e7abd1 (before
  // that merge) reads 32 with last tick 96,388; a7c24d7b and 47464872 (the talk's 7f67aa38) read 35 with 96,413.
  3: 35,
  // 34 -> 35. Counted again by the joiner on the next batch's last tree 6d0ad7bc (B1334 (2)), same command:
  // 2 and 3 stand at 15 and 29, 1987 reads 33 (each count equals the old rule's count, headPointNow 0). Which
  // commit of that batch moved it was not read; the batch holds neither the men's cb95bda2 nor the heads'
  // merges 12 to 18, so the mover is among Sal's 4d6b1628 and 1f60350f, the hands' 011395db and the holds' 28117d83.
  // 35 -> 33. 33 -> 48 (see above).
  1987: 48,
};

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
