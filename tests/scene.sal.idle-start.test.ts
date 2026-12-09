// Report 64, Dec 7, 2026: a start out of an idle that is itself under 9 steps old. Found by a count of the
// nights of seeds 2, 1987 and 3 on 19c17709: 20 drawn steps over 60 mm fall on the very tick an action starts,
// 18 of them where an idle that had run 1 to 7 steps (so still inside its 9-step mix out of the action ended
// before it) is followed by an action drawn in the idle's own first pose: "puff his cigar", "offer the keys
// hand", "wave it back", "square the deck", or a sip. The largest: seed 1987 tick 33,216, hand_R 247.9 mm
// ("ante", the idle 1 step, "puff his cigar"); seed 3 tick 4,248, hand_L 210.0 mm and hand_R 167.9 mm
// ("shuffle", the idle 2 steps, "puff his cigar": the idle's two steps moved those wrists 5.7 and 10.9 mm).
// Read in the drawer: a start in the pose the one before held is not eased ("nothing to ease"), though the
// idle before it was still easing out of the ended action; the exception written there names a sip alone.
// tests/scene.sal.plainchange row 7 binds an action that ends INTO the idle; nothing bound the start after it.
//   Row 1. For every action that ends into the idle in those three nights (ENDED, as in row 7), the idle after
//          it run 1 to 8 steps, and each of the actions of STARTS begun then, with the glass standing on the
//          felt: at every drawn step from the idle's last to START_STEPS into the new action, no wrist
//          (`hand_R`, `hand_L`, in the room) moves more than 60 mm, unless it moves no more than 60 mm farther
//          than the same action begun out of an idle long begun moves that wrist in that step (drawn on a
//          second body at the same ticks). The bar is row 6's of the cutters (B2170 (1)); no new number.
// The state is written as the puppet writes it: `before` names the idle, `befores` the idle and the ended action.
// B2782, Dec 7, 2026: the row is split, read from one run.
//   Row 1. The four actions that are not a sip, each wrist: plain, 0 of 1,760 starts.
//   Row 2. A sip. His right wrist: plain, 0 of 440 starts. His left wrist: NOT MET (B2782), an expected failure
//          said by name with its count, and a row beside it that binds the starts over the bar by name and by
//          number: they are among the 18 of NOT_MET_SIP_LEFT (a 19th, or one not named there, fails) and none
//          is over 82.7 mm. A mend that brings the count to 0 turns the row plain.
// Read with the mend of 34cf33ca5 (the drawer's "nothing to ease" stop: its exception for a sip still in its mix
// holds for any action before it): 1,145 of 2,200 starts before it (the right wrist in 950, the left in 725,
// every step on the tick of the start), 18 after, each a sip and each the left wrist. 17 of the 18 are in the
// sip's step 6, 76.2 to 78.7 mm against the sip's own 13.2 mm, the idle 1 to 3 steps old: the mix carries the
// wrist from the ended action's place to the glass inside the sip's 9 steps, on top of the sip's own reach
// (after "fold" variant 1 and an idle of 3 steps his left wrist moves 27.4, 3.1, 7.7, 22.0, 59.6, 51.9, 78.7,
// 49.4, 46.4 and 23.6 mm from the sip's start). 1 is on the tick of the start: 82.7 mm, "shuffle" variant 1,
// the idle 6 steps; its cause is not read yet.
// B2798, Dec 7, 2026: the cause of the 82.7 mm is read (Report 67): the mix alone moves that wrist 2.6 mm; the
// standing glass's guard turns its side toward the grip in full on the very tick the newest pose is a sip's and
// carries the wrist 98 mm round the glass. The lead's ruling: the guard's side is turned toward the grip by the
// sip's share of the mix, only where a sip is mixed with nothing cut. Read with that mend: 2 of the 18 are left,
// "fold" variants 1 and 2 after an idle of 1 step, 85.5 mm in the sip's step 7 against the sip's own 25.2 mm
// (0.3 mm over the bar; the bar is not moved for it). The mark stays, bound to the 2 by name, NOT MET.
// B4555, Dec 8, 2026: the cause of the 85.5 mm is read (Reports 200, 201): before the guard his wrist goes 63.1 mm
// in that step; the guard's push turns its side in one step (the grip's weight in it 0.337 then 0.838) because
// its ramp is 120 mm wide and his hold crosses it at 60 mm a step, and the turn adds 22.4 mm. The mend: the ramp
// 240 mm wide about the same middle, only for a sip begun out of an idle and mixed with nothing cut. Read with
// it: 0 of 2,200 starts, both wrists. By the lead's word (B4555 (1)) row 2's mark is out and the two names have
// left NOT_MET_SIP_LEFT; the row beside it stays and binds what it bound (no sip over the bar that is not named:
// none is named). No bar, limit or step count is moved.
//   Rows 3 and 4 (B2824): what the mend may not move, held as a comparison inside one tree, not as a pin on a
//          night's count (a pin falls at every other builder's lay). The nights of seeds 2, 1987 and 3 with the
//          list read are drawn on two bodies in the same run, one with the mend's term off (the drawer's
//          `sipGuardByShare: false`, an argument the tests alone give) and one as the page draws.
//   Row 3. The drawn steps in which a wrist moves over 60 mm with the mend are no more than without it.
//   Row 4. Each of his sips with a wrist step over 60 mm from the sip's start to its step 9 with the mend is
//          such a sip without it, and its largest such step is no larger. The counts are printed, bound to nothing.
// Read on 62a996362 (my branch's nights): 4,721 and 4,721; 51 sips; 8 such sips with the mend and without.
// On the join's line of 0d91cf4e: 4,760 and 4,760; 42 sips; 1 and 1 (Report 73).
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
import { readTheList } from "../src/sound/testing/listread";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);
const WRIST_MOST_MM = 60;
/** Drawn steps of the new action that are read: the mix's 9. */
const START_STEPS = 9;
/** The idle's ages at the start, in puppet steps: every one under the mix's 9. */
const IDLE_STEPS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8];
/** The actions seen in the three nights to start, out of an idle under 9 steps old, in the idle's own first pose. */
const STARTS: readonly { action: string; variant: number }[] = [
  { action: "puff his cigar", variant: 0 }, // seed 3 tick 4248, the idle 2 steps after "shuffle"
  { action: "offer the keys hand", variant: 0 }, // seed 2 tick 69948, the idle 3 steps after "gather the cards"
  { action: "wave it back", variant: 0 }, // seed 3 tick 93744, the idle 2 steps after "look at his cards"
  { action: "square the deck", variant: 0 }, // seed 1987 tick 35272, the idle 5 steps after "call"
  { action: "sip", variant: 0 }, // seed 1987 tick 45344, the idle 3 steps after "look at his cards"
];
/** NOT MET (B2798, after B2782): the sips begun out of a young idle after which his left wrist is over the bar, as read on Dec 7, 2026 with the guard's side turned by the sip's share (ended action, variant, the idle's steps). */
const NOT_MET_SIP_LEFT: readonly string[] = [
  // Left with the mend of B4555 (Dec 8, 2026), where they read 85.5 mm in the sip's step 7, the sip's own 25.2 mm:
  // '"fold" variant 1, the idle 1 steps' and '"fold" variant 2, the idle 1 steps'. None is named now.
];
/** NOT MET (B2798): the largest step among them, read to a tenth of a millimetre. */
const NOT_MET_SIP_LEFT_MOST_MM = 85.5;
/** B2798 (1): the nights read by rows 3 and 4. */
const NIGHT_SEEDS: readonly number[] = [2, 1987, 3];
/** Every action that ends into the idle in the nights of seeds 2, 1987 and 3 (the list of tests/scene.sal.plainchange row 7). */
const ENDED: readonly { action: string; variant: number; steps: number; times: number }[] = [
  { action: "ante", variant: 0, steps: 13, times: 15 }, // seed 2 tick 15188
  { action: "ante", variant: 1, steps: 13, times: 12 }, // seed 2 tick 3476
  { action: "ante", variant: 2, steps: 13, times: 17 }, // seed 2 tick 8612
  { action: "break a roll", variant: 0, steps: 13, times: 3 }, // seed 2 tick 63776
  { action: "call", variant: 0, steps: 13, times: 14 }, // seed 2 tick 35576
  { action: "call", variant: 1, steps: 13, times: 13 }, // seed 2 tick 25356
  { action: "call", variant: 2, steps: 13, times: 17 }, // seed 2 tick 28212
  { action: "call for the cards", variant: 0, steps: 13, times: 48 }, // seed 2 tick 7492
  { action: "call the ante", variant: 0, steps: 6, times: 52 }, // seed 2 tick 1892
  { action: "deal", variant: 0, steps: 72, times: 5 }, // seed 1987 tick 31936
  { action: "deal", variant: 1, steps: 72, times: 10 }, // seed 2 tick 4356
  { action: "deal", variant: 2, steps: 72, times: 8 }, // seed 2 tick 22700
  { action: "deal the draw", variant: 0, steps: 20, times: 112 }, // seed 2 tick 5720
  { action: "dealer draws", variant: 0, steps: 20, times: 43 }, // seed 2 tick 6416
  { action: "fold", variant: 0, steps: 12, times: 5 }, // seed 2 tick 44108
  { action: "fold", variant: 1, steps: 12, times: 5 }, // seed 2 tick 20024
  { action: "fold", variant: 2, steps: 12, times: 8 }, // seed 2 tick 13840
  { action: "gather the cards", variant: 0, steps: 27, times: 45 }, // seed 2 tick 14980
  { action: "knock", variant: 1, steps: 10, times: 2 }, // seed 2 tick 5340
  { action: "knock", variant: 2, steps: 10, times: 2 }, // seed 2 tick 7392
  { action: "laugh", variant: 2, steps: 24, times: 1 }, // seed 1987 tick 51780
  { action: "lean back", variant: 0, steps: 22, times: 6 }, // seed 2 tick 66204
  { action: "lean back", variant: 1, steps: 22, times: 3 }, // seed 1987 tick 97664
  { action: "lean back", variant: 2, steps: 22, times: 8 }, // seed 2 tick 35224
  { action: "lean in", variant: 0, steps: 15, times: 1 }, // seed 3 tick 74700
  { action: "look at his cards", variant: 0, steps: 20, times: 14 }, // seed 2 tick 4448
  { action: "look at his cards", variant: 1, steps: 20, times: 18 }, // seed 2 tick 9848
  { action: "look at his cards", variant: 2, steps: 20, times: 17 }, // seed 2 tick 16112
  { action: "match the keys", variant: 0, steps: 13, times: 1 }, // seed 3 tick 93472
  { action: "nudge", variant: 0, steps: 12, times: 24 }, // seed 2 tick 18408
  { action: "offer the keys hand", variant: 0, steps: 18, times: 2 }, // seed 2 tick 65692
  { action: "puff his cigar", variant: 0, steps: 44, times: 9 }, // seed 2 tick 2432
  { action: "puff his cigar", variant: 1, steps: 54, times: 21 }, // seed 2 tick 4784
  { action: "puff his cigar", variant: 2, steps: 46, times: 10 }, // seed 2 tick 18760
  { action: "pull in the pot", variant: 0, steps: 27, times: 6 }, // seed 2 tick 8296
  { action: "pull in the pot", variant: 1, steps: 27, times: 2 }, // seed 1987 tick 23108
  { action: "pull in the pot", variant: 2, steps: 27, times: 4 }, // seed 2 tick 26352
  { action: "push a bet", variant: 0, steps: 13, times: 2 }, // seed 2 tick 23684
  { action: "push a bet", variant: 1, steps: 13, times: 2 }, // seed 2 tick 39736
  { action: "push a bet", variant: 2, steps: 13, times: 2 }, // seed 2 tick 33168
  { action: "push the pot", variant: 0, steps: 34, times: 41 }, // seed 2 tick 14488
  { action: "raise", variant: 0, steps: 14, times: 7 }, // seed 2 tick 50756
  { action: "raise", variant: 1, steps: 14, times: 8 }, // seed 2 tick 10484
  { action: "raise", variant: 2, steps: 14, times: 8 }, // seed 2 tick 13092
  { action: "read a hand", variant: 0, steps: 13, times: 100 }, // seed 2 tick 7612
  { action: "show his cards", variant: 0, steps: 18, times: 8 }, // seed 1987 tick 46692
  { action: "show his cards", variant: 1, steps: 18, times: 10 }, // seed 2 tick 8020
  { action: "show his cards", variant: 2, steps: 18, times: 12 }, // seed 2 tick 26048
  { action: "shuffle", variant: 0, steps: 57, times: 11 }, // seed 2 tick 27052
  { action: "shuffle", variant: 1, steps: 57, times: 16 }, // seed 2 tick 15620
  { action: "shuffle", variant: 2, steps: 57, times: 15 }, // seed 2 tick 3920
  { action: "square the deck", variant: 0, steps: 44, times: 17 }, // seed 2 tick 1684
  { action: "take a fold", variant: 0, steps: 13, times: 49 }, // seed 2 tick 16888
  { action: "take the keys", variant: 0, steps: 18, times: 1 }, // seed 3 tick 95924
  { action: "wave it back", variant: 0, steps: 12, times: 9 }, // seed 2 tick 23268
];

interface Over {
  label: string;
  /** The ended action, its variant and the idle's steps: the name NOT_MET_SIP_LEFT holds. */
  from: string;
  sip: boolean;
  hand: "R" | "L";
  mm: number;
  own: number;
  step: number;
}

describe("Report 64: a start out of an idle under 9 steps old, the glass standing on the felt", () => {
  let man: BuiltSal | null = null;
  let plainMan: BuiltSal | null = null;

  beforeAll(async () => {
    if (!there) return;
    man = await joinFromDisk("rough");
    plainMan = await joinFromDisk("rough");
    seatSal(man, config);
    seatSal(plainMan, config);
  });

  afterAll(() => {
    man?.dispose();
    plainMan?.dispose();
  });

  /** One run of every start, read by the rows of both wrists. */
  interface Read {
    over: Over[];
    all: number;
  }
  let kept: Read | null = null;
  const read = (): Read => {
    if (kept) return kept;
    kept = ((): Read => {
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const world = emptyWorld(config, 2);
      const plainWorld = emptyWorld(config, 2);
      tableSystem.init(world, ctx);
      tableSystem.init(plainWorld, ctx);
      expect(world.things.list.some((t) => t.id === "glass.Sal" && t.where === "table"), "the glass stands on the felt").toBe(true);
      const hands = { R: man!.root.getObjectByName("hand_R")!, L: man!.root.getObjectByName("hand_L")! };
      const plainHands = { R: plainMan!.root.getObjectByName("hand_R")!, L: plainMan!.root.getObjectByName("hand_L")! };
      const cur = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      const prev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      const plainCur = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      const plainPrev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      const over: Over[] = [];
      let all = 0;
      const since = 2000;
      for (const begun of STARTS) {
        // The same action begun out of an idle long begun: what it moves each wrist in each of its steps.
        const own: Record<"R" | "L", number[]> = { R: [], L: [] };
        {
          const startAt = since + 4000;
          const longIdle: Before = { action: "idle", variant: 0, since, line: null, lineSince: -1 };
          for (let tick = startAt - k; tick <= startAt + START_STEPS * k; tick += k) {
            plainWorld.tick = tick;
            const ps = plainWorld.men.Sal as unknown as Record<string, unknown>;
            if (tick < startAt) Object.assign(ps, { action: "idle", variant: 0, actionSince: since, actionUntil: startAt, cut: false, cutOf: null, before: null, befores: [], homing: null });
            else Object.assign(ps, { action: begun.action, variant: begun.variant, actionSince: startAt, actionUntil: startAt + 4000, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null });
            plainMan!.drawAt(plainWorld, tick);
            for (const h of ["R", "L"] as const) {
              plainHands[h].getWorldPosition(plainCur[h]);
              if (tick >= startAt) own[h].push(plainCur[h].distanceTo(plainPrev[h]) * 1000);
              plainPrev[h].copy(plainCur[h]);
            }
          }
        }
        for (const ended of ENDED) {
          for (const idleSteps of IDLE_STEPS) {
            all++;
            const idleAt = since + ended.steps * k;
            const startAt = idleAt + idleSteps * k;
            const endedB: Before = { action: ended.action, variant: ended.variant, since, line: null, lineSince: -1 };
            const idleB: Before = { action: "idle", variant: 0, since: idleAt, line: null, lineSince: -1 };
            const from = `"${ended.action}" variant ${ended.variant}, the idle ${idleSteps} steps`;
            const label = `${from}, "${begun.action}" variant ${begun.variant}`;
            let hasPrev = false;
            for (let tick = startAt - k; tick <= startAt + START_STEPS * k; tick += k) {
              world.tick = tick;
              const s = world.men.Sal as unknown as Record<string, unknown>;
              if (tick < startAt) Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: startAt, cut: false, cutOf: null, before: endedB, befores: [endedB], homing: null });
              else Object.assign(s, { action: begun.action, variant: begun.variant, actionSince: startAt, actionUntil: startAt + 4000, cut: false, cutOf: null, before: idleB, befores: [idleB, endedB], homing: null });
              man!.drawAt(world, tick);
              for (const h of ["R", "L"] as const) {
                hands[h].getWorldPosition(cur[h]);
                if (hasPrev) {
                  const mm = cur[h].distanceTo(prev[h]) * 1000;
                  const step = (tick - startAt) / k;
                  const ownMm = own[h][step] ?? 0;
                  if (mm > WRIST_MOST_MM && mm > ownMm + WRIST_MOST_MM) over.push({ label, from, sip: begun.action === "sip", hand: h, mm, own: ownMm, step });
                }
                prev[h].copy(cur[h]);
              }
              hasPrev = true;
            }
          }
        }
      }
      const sorted = over.slice().sort((a, b) => b.mm - b.own - (a.mm - a.own));
      const starts = { R: new Set(over.filter((o) => o.hand === "R").map((o) => o.label)).size, L: new Set(over.filter((o) => o.hand === "L").map((o) => o.label)).size };
      const onTheTick = over.filter((o) => o.step === 0).length;
      console.log(
        `MEASURED a start out of an idle under ${START_STEPS} steps old: ${new Set(over.map((o) => o.label)).size} of ${all} starts with a wrist step over ${WRIST_MOST_MM} mm that is more than ${WRIST_MOST_MM} mm over the action's own (${over.length} steps, ${onTheTick} of them on the tick of the start; the right wrist in ${starts.R} starts, the left in ${starts.L}); the worst: ${sorted.slice(0, 6).map((o) => `${o.label}, hand_${o.hand} ${o.mm.toFixed(1)} mm (own ${o.own.toFixed(1)} mm) in its step ${o.step}`).join("; ") || "none"}`,
      );
      return { over: sorted, all };
    })();
    return kept;
  };
  const say = (o: Over): string => `${o.label}, hand_${o.hand} ${o.mm.toFixed(1)} mm (the action's own ${o.own.toFixed(1)} mm) in its step ${o.step}`;
  const of = (hand: "R" | "L", sip: boolean): Over[] => read().over.filter((o) => o.hand === hand && o.sip === sip);
  const startsOf = (hand: "R" | "L", sip: boolean): number => new Set(of(hand, sip).map((o) => o.label)).size;
  const worstOf = (hand: "R" | "L", sip: boolean): string => of(hand, sip).slice(0, 8).map(say).join("; ");
  const clause = `it does not move over ${WRIST_MOST_MM} mm in a drawn step and more than ${WRIST_MOST_MM} mm over the action's own`;
  const allRead = (): void => expect(read().all, "starts read").toBe(STARTS.length * ENDED.length * IDLE_STEPS.length);

  for (const hand of ["R", "L"] as const) {
    const wrist = hand === "R" ? "right" : "left";
    built(
      `row 1, his ${wrist} wrist: where one of the four actions that are not a sip starts in the idle's pose out of an idle under ${START_STEPS} steps old, ${clause}`,
      () => {
        allRead();
        expect(startsOf(hand, false), `starts with a step of hand_${hand} over the bar: ${worstOf(hand, false)}`).toBe(0);
      },
      120_000,
    );
  }
  built(
    `row 2, his right wrist: where a sip starts out of an idle under ${START_STEPS} steps old, ${clause}`,
    () => {
      allRead();
      expect(startsOf("R", true), `sips with a step of hand_R over the bar: ${worstOf("R", true)}`).toBe(0);
    },
    120_000,
  );
  // Plain since B4555 (it was NOT MET, marked by hand, B2782 and B2798: 18 sips, then 2). The row after it stays.
  built(
    `row 2, his left wrist: where a sip starts out of an idle under ${START_STEPS} steps old, ${clause}`,
    () => {
      allRead();
      expect(startsOf("L", true), `sips with a step of hand_L over the bar: ${worstOf("L", true)}`).toBe(0);
    },
    120_000,
  );
  built(
    `row 2, his left wrist: the sips NOT MET (B2798) are among the ${NOT_MET_SIP_LEFT.length} named, and none is over ${NOT_MET_SIP_LEFT_MOST_MM} mm`,
    () => {
      allRead();
      const sips = of("L", true);
      const notNamed = sips.filter((o) => !NOT_MET_SIP_LEFT.includes(o.from));
      expect(notNamed.map(say), "sips over the bar that NOT_MET_SIP_LEFT does not name").toEqual([]);
      expect(startsOf("L", true), worstOf("L", true)).toBeLessThanOrEqual(NOT_MET_SIP_LEFT.length);
      for (const o of sips) expect(Math.round(o.mm * 10) / 10, say(o)).toBeLessThanOrEqual(NOT_MET_SIP_LEFT_MOST_MM);
    },
    120_000,
  );
});

describe("B2798 (1), B2824: the nights of seeds 2, 1987 and 3 drawn with the mend's term off and on", () => {
  interface Drawn {
    over: number;
    bySeed: string[];
    /** The largest wrist step over the bar from a sip's start to its step START_STEPS, by the sip's start. */
    sipsOver: Map<string, { mm: number; say: string }>;
  }
  interface NightsRead {
    sips: number;
    /** The mend's term off: the guard's side toward the grip in full, as before B2798. */
    without: Drawn;
    /** As the page draws. */
    withIt: Drawn;
  }
  let keptNights: Promise<NightsRead> | null = null;
  const nights = (): Promise<NightsRead> =>
    (keptNights ??= (async (): Promise<NightsRead> => {
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const out: NightsRead = { sips: 0, without: { over: 0, bySeed: [], sipsOver: new Map() }, withIt: { over: 0, bySeed: [], sipsOver: new Map() } };
      for (const seed of NIGHT_SEEDS) {
        const bodies = [
          { man: await joinFromDisk("rough"), options: { sipGuardByShare: false }, into: out.without },
          { man: await joinFromDisk("rough"), options: {}, into: out.withIt },
        ].map((b) => {
          seatSal(b.man, config);
          return {
            ...b,
            hands: { R: b.man.root.getObjectByName("hand_R")!, L: b.man.root.getObjectByName("hand_L")! },
            cur: { R: new THREE.Vector3(), L: new THREE.Vector3() },
            prev: { R: new THREE.Vector3(), L: new THREE.Vector3() },
            over: 0,
          };
        });
        await readTheList();
        const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const world = night.engine.world;
        let has = false;
        let lastAction = "";
        let lastSince = -1;
        let steps = 0;
        while (!world.game.over) {
          night.engine.step(k);
          const s = world.men.Sal;
          if (s.action !== lastAction || s.actionSince !== lastSince) {
            if (s.action === "sip") out.sips++;
            lastAction = s.action;
            lastSince = s.actionSince;
          }
          steps++;
          const step = (world.tick - s.actionSince) / k;
          for (const b of bodies) {
            b.man.drawAt(world, world.tick, b.options);
            for (const h of ["R", "L"] as const) {
              b.hands[h].getWorldPosition(b.cur[h]);
              if (has) {
                const mm = b.cur[h].distanceTo(b.prev[h]) * 1000;
                if (mm > WRIST_MOST_MM) {
                  b.over++;
                  if (s.action === "sip" && step <= START_STEPS) {
                    const name = `seed ${seed} tick ${s.actionSince}`;
                    const had = b.into.sipsOver.get(name);
                    if (!had || mm > had.mm) b.into.sipsOver.set(name, { mm, say: `${name}, hand_${h} ${mm.toFixed(1)} mm in its step ${step}` });
                  }
                }
              }
              b.prev[h].copy(b.cur[h]);
            }
          }
          has = true;
        }
        for (const b of bodies) {
          b.into.over += b.over;
          b.into.bySeed.push(`seed ${seed}: ${b.over} of ${steps} drawn steps`);
          b.man.dispose();
        }
      }
      const said = (d: Drawn): string => `${d.over} drawn steps with a wrist over ${WRIST_MOST_MM} mm (${d.bySeed.join("; ")}), ${d.sipsOver.size} sips with such a step from the start to step ${START_STEPS}: ${[...d.sipsOver.values()].map((o) => o.say).join("; ")}`;
      console.log(`MEASURED the nights of seeds ${NIGHT_SEEDS.join(", ")}, ${out.sips} sips. WITHOUT the mend's term: ${said(out.without)}. WITH it: ${said(out.withIt)}`);
      return out;
    })());

  built(
    `row 3: in the nights of seeds ${NIGHT_SEEDS.join(", ")} a wrist moves over ${WRIST_MOST_MM} mm in no more drawn steps with the mend's term than without it`,
    async () => {
      const n = await nights();
      expect(n.without.over, "drawn steps over the bar without the mend's term: the nights were drawn").toBeGreaterThan(0);
      expect(n.withIt.over, `with: ${n.withIt.bySeed.join("; ")}; without: ${n.without.bySeed.join("; ")}`).toBeLessThanOrEqual(n.without.over);
    },
    480_000,
  );
  built(
    `row 4: in those nights each of his sips with a wrist step over ${WRIST_MOST_MM} mm from the start to step ${START_STEPS} with the mend's term is such a sip without it, and none is larger`,
    async () => {
      const n = await nights();
      expect(n.sips, "his sips in the three nights").toBeGreaterThan(0);
      const notThere = [...n.withIt.sipsOver.entries()].filter(([name]) => !n.without.sipsOver.has(name)).map(([, o]) => o.say);
      expect(notThere, "sips over the bar at their start with the mend's term that are not so without it").toEqual([]);
      for (const [name, o] of n.withIt.sipsOver) expect(Math.round(o.mm * 10) / 10, `${o.say}; without: ${n.without.sipsOver.get(name)!.say}`).toBeLessThanOrEqual(Math.round(n.without.sipsOver.get(name)!.mm * 10) / 10);
    },
    480_000,
  );
});
