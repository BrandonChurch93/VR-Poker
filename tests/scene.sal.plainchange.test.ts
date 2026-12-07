// B2193 (1): the plain change of action, with no sip in it. Found under row 6 of
// tests/scene.sal.walkhome-cutters (Dec 6, 2026): where "deal", variant 1, ends and the idle begins, his left
// wrist is drawn 75.1 mm in the idle's step 5, with no sip before it and none cut; the idle alone moves that
// wrist 0.8 mm there. In the nights of seeds 2, 1987 and 3 his wrists move over 60 mm in 222 drawn steps
// inside the first 9 steps of an idle (hand_L in its step 5: 134 of them). Read by prints: the mix of the two
// poses is a mix of joint turns, which carries the wrist along a bow and his fingers down through the felt;
// the lift out of the felt (liftBlendClearance) then raises the wrist 9, 46, 70, 64, 31 and 4 mm over the
// change's steps 1 to 6, and the guard of the standing glass lays 45 mm on the ended action's last pose.
//   Row 7. For every action that ends into the idle in those three nights (ENDED: action, variant and the
//          steps it ran, as the puppet wrote them; the nights' own counts beside each), with the glass
//          standing on the felt: at every drawn step from the action's last to CHANGE_STEPS into the idle,
//          no wrist (`hand_R`, `hand_L`, in the room) moves more than 60 mm, unless it moves no more than
//          60 mm farther than the idle begun from nothing moves that wrist in that step (drawn on a second
//          body at the same ticks). The bar is row 6's (B2170 (1)); no new number.
// The state is written as the puppet writes it: `before` and `befores` name the ended action.
// B2231 (1), Dec 7, 2026: the row is read for each wrist apart, from one run. A wrist that is over the bar is
// NOT MET, an expected failure said by name with its count of endings (NOT_MET), and a row beside it binds
// that count; a mend that brings a wrist's count to 0 turns its row plain. Read on the drawer of d491aac11
// (and the same on the base 4a9d9ac8): 15 of 55 endings, 207 of 901 changes; the right wrist in 2 endings
// ("call" variant 1, 111.7 mm, and "pull in the pot" variant 1, 75.9 mm, both in the idle's step 0), the left
// wrist in 13 (the worst "push the pot", 80.0 mm in the idle's step 5).
// The mends since, each in its own commit, with the count it leaves:
//   - the right wrist 2 -> 1: "call" variant 1 (sal.action.call.2, a squeezed performance: it was drawn in its
//     step 24 on its last step and mixed into the idle from its step 12), 111.7 -> 4.0 mm.
//   - the right wrist 1 -> 0, its row plain from here: "pull in the pot" variant 1 (his money's guard stood on
//     in full on the idle's step 0, at a share of 0.022 of the mix), 75.9 -> 2.2 mm.
//   - the left wrist 13 -> 2: the glass guard. Each pose of a plain mix is kept out of the standing glass before
//     it is mixed, and what the guard moves the wrist at the mix's half is laid on over the mix's steps by the
//     bell 4 w (1 - w). Left: "fold" variants 1 and 2 (67.5 mm in the idle's step 6, 62.8 mm in its step 5),
//     the lift out of the felt.
//   - the left wrist 2 -> 0, its row plain from here: the fold's lift. The lift out of the felt is read at the
//     same half of the mix and laid on by the same bell. Row 7 reads 0 of 55 endings, 0 of 901 changes.
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);
const WRIST_MOST_MM = 60;
/** Drawn steps of the idle after the change: the mix's 9 and 3 more. */
const CHANGE_STEPS = 12;
/** NOT MET (B2231 (1)): the ended actions of ENDED after which each wrist is over the bar, as read on Dec 7, 2026. */
const NOT_MET: Readonly<Record<"R" | "L", number>> = { R: 0, L: 0 };
/** Every action that ends into the idle in the nights of seeds 2, 1987 and 3: how long it ran (puppet steps, the longest read), how many times, and where first. */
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
  hand: "R" | "L";
  mm: number;
  own: number;
  step: number;
}

describe("B2193 (1): the plain change of action into the idle, the glass standing on the felt", () => {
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

  /** One run of every ending, read by the rows of both wrists. */
  interface Read {
    over: Over[];
    endings: Record<"R" | "L", number>;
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
      const changes = new Set<string>();
      let timesOver = 0;
      for (const ended of ENDED) {
        const since = 2000;
        const idleAt = since + ended.steps * k;
        const endedB: Before = { action: ended.action, variant: ended.variant, since, line: null, lineSince: -1 };
        const label = `"${ended.action}" variant ${ended.variant} (${ended.steps} steps, ${ended.times} times)`;
        let hasPrev = false;
        for (let tick = idleAt - k; tick <= idleAt + CHANGE_STEPS * k; tick += k) {
          world.tick = tick;
          plainWorld.tick = tick;
          const s = world.men.Sal as unknown as Record<string, unknown>;
          const ps = plainWorld.men.Sal as unknown as Record<string, unknown>;
          if (tick < idleAt) {
            Object.assign(s, { action: ended.action, variant: ended.variant, actionSince: since, actionUntil: idleAt, cut: false, cutOf: null, before: null, befores: [], homing: null });
          } else {
            Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: endedB, befores: [endedB], homing: null });
          }
          Object.assign(ps, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: null, befores: [], homing: null });
          man!.drawAt(world, tick);
          plainMan!.drawAt(plainWorld, tick);
          for (const h of ["R", "L"] as const) {
            hands[h].getWorldPosition(cur[h]);
            plainHands[h].getWorldPosition(plainCur[h]);
            if (hasPrev) {
              const mm = cur[h].distanceTo(prev[h]) * 1000;
              const own = tick > idleAt ? plainCur[h].distanceTo(plainPrev[h]) * 1000 : 0;
              if (mm > WRIST_MOST_MM && mm > own + WRIST_MOST_MM) {
                over.push({ label, hand: h, mm, own, step: (tick - idleAt) / k });
                if (!changes.has(label)) timesOver += ended.times;
                changes.add(label);
              }
            }
            prev[h].copy(cur[h]);
            plainPrev[h].copy(plainCur[h]);
          }
          hasPrev = true;
        }
      }
      const sorted = over.slice().sort((a, b) => b.mm - b.own - (a.mm - a.own));
      const endings = { R: new Set(over.filter((o) => o.hand === "R").map((o) => o.label)).size, L: new Set(over.filter((o) => o.hand === "L").map((o) => o.label)).size };
      console.log(
        `MEASURED plain change into the idle: ${changes.size} of ${ENDED.length} ended actions (${timesOver} of ${ENDED.reduce((n, e) => n + e.times, 0)} changes in the three nights) with a wrist step over ${WRIST_MOST_MM} mm that is more than ${WRIST_MOST_MM} mm over the idle's own (${over.length} steps; the right wrist in ${endings.R} endings, the left in ${endings.L})${sorted.length ? `: ${sorted.map(say).join("; ")}` : ""}`,
      );
      return { over: sorted, endings };
    })();
    return kept;
  };
  const say = (o: Over): string => `${o.label}, hand_${o.hand} ${o.mm.toFixed(1)} mm (the idle's own ${o.own.toFixed(1)} mm) in the idle's step ${o.step}`;
  const worstOf = (hand: "R" | "L"): string => read().over.filter((o) => o.hand === hand).slice(0, 8).map(say).join("; ");

  for (const hand of ["R", "L"] as const) {
    const wrist = hand === "R" ? "right" : "left";
    // NOT MET, marked by hand (B2231 (1)): the count read stands in the row's name and is bound by the row after it.
    (there ? (NOT_MET[hand] > 0 ? it.fails : it) : it.skip)(
      `row 7, his ${wrist} wrist${NOT_MET[hand] > 0 ? `: NOT MET (B2231), over the bar after ${NOT_MET[hand]} of ${ENDED.length} ended actions` : ""}: where an action ends and the idle begins, it does not move over ${WRIST_MOST_MM} mm in a drawn step and more than ${WRIST_MOST_MM} mm over the idle's own`,
      () => {
        expect(read().endings[hand], `ended actions with a step of hand_${hand} over ${WRIST_MOST_MM} mm and more than ${WRIST_MOST_MM} mm over the idle's own: ${worstOf(hand)}`).toBe(0);
      },
      120_000,
    );
    built(
      `row 7, his ${wrist} wrist: the count in the name of the row marked NOT MET (B2231) is the one read, ${NOT_MET[hand]} of ${ENDED.length} ended actions`,
      () => {
        expect(read().endings[hand], worstOf(hand)).toBe(NOT_MET[hand]);
      },
      120_000,
    );
  }
});
