// B2105 (3) + B2108, the rows of tests/scene.sal.walkhome made as wide as a played night (found by the
// count of the nights of seeds 2, 1987 and 3, Dec 6, 2026: a wrist step of 266.5 mm on the first step of the
// idle after "deal the draw" had cut a sip, 183.8 mm on the step "look at his cards" cut a sip that was 3
// steps old, 107.7 mm where an idle cut a sip and the glass was set down). Three things that row 1 of
// tests/scene.sal.walkhome does not have:
//   - the glass stands on the felt (the table's things are in the world), so the clearing of his empty left
//     hand over the standing glass runs, as it does in a night;
//   - the sip began where another action ended ("deal", variant 1, run whole), so a sip cut in its first
//     steps is cut inside its own ease out of that action;
//   - the action that cuts the sip has a performance of its own, or is the idle itself.
// The state is written as the puppet writes it: `cut`, `cutOf`, `before`, `befores` (every start whose
// `since` is less than 9 puppet steps before `actionSince`, and the one before those) and `homing`.
//   Row 6. At every cut point of the three sips (193) under each cutter, at every drawn step from the cut
//          to WALK_STEPS after it, no wrist (`hand_R`, `hand_L`, in the room) moves more than 60 mm, unless
//          it moves no more than 60 mm farther than the same state without the cut sip moves that wrist in
//          that step (the cutter begun from nothing, drawn on a second body at the same ticks). B2170 (1):
//          the walk home's own step is held to 60 mm on a still wrist (rows 1 to 4 of
//          tests/scene.sal.walkhome), so on a wrist the cutter moves the bar is the cutter's own step and 60
//          mm; no new number. The first writing of this row allowed 5 mm over the cutter's own step, which no
//          ease can meet: the drawn pose is a mix of the sip's last pose and the moving cutter.
//   A PIN beside it, not a bar (B2170 (2)): on the walks the state names (a sip cut at its step 9 or later),
//          the largest excess of a drawn step over 60 mm above the cutter's own step. It read 42.6 mm on Dec
//          6, 2026 (cut by "deal the draw", hand_L 61.6 mm where the cutter's own is 19.0 mm) and was held at
//          45.0 mm. B2220 (3), Dec 7, 2026: with the wrist carried straight on a named walk the largest read
//          is 24.0 mm (cut by "deal the draw"), and the pin is 30.0 mm: no more than a quarter over what was
//          read, so that a mover is seen.
//   Row 8 (B2517 (4), B2589 (6)), under the ninth cutter, "push the pot", from the same run: push the pot is
//          his left hand's; his right comes down from the sip to stand over his money, held over it by the
//          lift of his money's box (on, never switched off for this action). On every drawn step from the cut
//          to WALK_STEPS after it, at all 193 cut points, no joint of his right forearm, hand and fingers
//          (17), no fingertip (5, 35 mm beyond the last joint, as the lift reads it) and no point at a
//          quarter, a half and three quarters of his forearm (the sleeve) stands under the piles' top inside
//          his money's box: 0 mm. Points, not the skin: the thickness of his hand and sleeve is not read.
//   The tenth and the eleventh cutter (B2610 (1)) are the idle that cuts the sip as he begins to say a row
//          (A3.07, E1.07), the row in the state from the step of the cut on, in the cutter's own body too.
//          Beside the wrists the hold of his left hand, where a carried glass rides, is read and its largest
//          drawn step printed (MEASURED, no bar of this file's: the carried glass's bar is the holds').
// B2220 (2), Dec 7, 2026: the row is read in two parts for each cutter, from one run of the cut points.
//   - The walks the state names (a sip cut at its step 9 or later, 166 cut points): 0 over the bar, and the pin.
//   - The sips cut before their step 9 (27 cut points), which the state does not name and which leave by the
//     plain mix of two actions: NOT MET, an expected failure said by name with the count read (EARLY_NOT_MET).
//     A mend that brings a cutter's count to 0 turns that row plain. The fault under them is the plain change
//     of action itself (row 7, tests/scene.sal.plainchange).
//     B2231 (3), Dec 7, 2026: with row 7's third mend (the glass guard lets go over the mix's steps) the counts
//     read 0, 0, 0, 0, 0, 0 and 2 where 6, 4, 6, 5, 6, 4 and 2 stood: six rows run plain, the seventh cutter's
//     stays NOT MET at 2 (the worst sal.action.sip.1 cut at step 8, hand_L 81.9 mm on the step of the cut).
//     B2362 (2), Dec 7, 2026: the seventh cutter's row runs plain too, the bar the same as the other six
//     (it read 2: sal.action.sip.1 cut at step 8, hand_L 83.1 mm, and sal.action.sip.3 cut at step 8, hand_L
//     67.0 mm, both on the step of the cut, where the glass's guard changed its side of the glass in one step).
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);
const GLASS_ROWS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
const WRIST_MOST_MM = 60;
/** A PIN, not a bar: the most a drawn step over 60 mm exceeds the cutter's own step on a named walk (mm). */
const NAMED_EXCESS_PIN_MM = 30.0;
const BEFORES_STEPS = 9;
/**
 * A PRINT, no bar (the lead's B3321 (2), Dec 8, 2026): under the first cutter ("call for the cards", who moves a
 * wrist under 1 mm a step of his own) the row's own numbers for the sips cut at their steps 1 and 2, the first
 * 10 drawn steps from the cut, right and left; so that the day's read stands beside the scratch logs of Dec 7,
 * 2026, 2:44 PM MT (2.3 and 6.9 mm on one build; 167.8 mm right and 203.5 or 194.1 mm left for sip.1 and sip.3
 * on two builds no longer named).
 * A SECOND PRINT, no bar (the lead's B3336, Dec 8, 2026), under each of the 11 cutters, over all its cut points
 * from the cut on: each wrist's largest drawn step with the cutter's own step on that tick and the difference,
 * and the step furthest over the cutter's own (what the bar reads: 60 mm, and 60 mm over the cutter's own).
 */
const PRINT_CUTTER = 0;
const PRINT_CUT_STEPS = 2;
const PRINT_DRAWN_STEPS = 10;
const WALK_STEPS = 64;
/** The action the sip began after, run whole, and its length in puppet steps (seed 2, tick 4,484). */
const FIRST = { action: "deal", variant: 1, steps: 72 };
/** The actions that cut the sip; `steps` null is the idle itself, which runs on. Lengths as in the nights. */
/** `earlyNotMet`: NOT MET (B2220 (2)), the cut points before the sip's step 9 that are over the bar, as read on Dec 7, 2026. */
/** `money`: row 8 is read under this cutter (his right hand over his money, B2517 (4), B2589 (6)). */
/** `line`: he begins to say this row `lead` ticks before the cut and says it for `ticks` (the cutter's own body says it too). */
const CUTTERS: readonly { action: string; variant: number; steps: number | null; earlyNotMet: number; look?: readonly [number, number, number]; first?: { action: string; variant: number; steps: number }; money?: true; line?: { id: string; lead: number; ticks: number } }[] = [
  { action: "call for the cards", variant: 0, steps: 13, earlyNotMet: 0 },
  { action: "deal the draw", variant: 0, steps: 20, earlyNotMet: 0 },
  { action: "ante", variant: 2, steps: 13, earlyNotMet: 0 },
  { action: "look at his cards", variant: 1, steps: 20, earlyNotMet: 0 },
  { action: "idle", variant: 0, steps: null, earlyNotMet: 0 },
  // B2185 (3): a shuffle, run whole (sal.action.shuffle.1, 60 steps): seed 1987, tick 81,348, hand_L 60.5 mm
  // on the shuffle's step 25 where the shuffle alone draws 0.7 mm.
  { action: "shuffle", variant: 0, steps: 60, earlyNotMet: 0 },
  // B2185 (2): the same deal of the draw with his look on Vince from before the sip (`lookPoint` as the night
  // wrote it; the other six look nowhere): seed 1987, tick 77,284, sip.3 cut at its step 11, hand_L 60.8 mm on
  // the cutter's step 6 where the cutter alone draws 0.6 mm. Without the look that step draws 49.1 mm.
  { action: "deal the draw", variant: 0, steps: 20, earlyNotMet: 0, look: [-0.8591, 1.341, -0.0018] },
  // An eighth cutter, one that is over before the 9 steps of the mix are (the only such cutter of a sip in the
  // nights of seeds 2, 1987 and 3): "call the ante", variant 0, 6 steps, then the idle. Seed 3, tick 11,396:
  // a sip (variant 1) cut at its step 3, the idle begun 6 steps after the cut, hand_L 107.0 mm on the idle's
  // first step where the same state without the cut sip draws 0.3 mm.
  { action: "call the ante", variant: 0, steps: 6, earlyNotMet: 0 },
  // A ninth cutter (B2470 (5)): "push the pot", variant 0, 34 steps, cutting a sip that began after "show his
  // cards" (variant 0, 18 steps; `first`, the others begin after the deal), as the nights with the list read
  // have it twice: seed 1987, tick 72,856, sip.3 cut at its step 4, hand_L 134.7 mm on the cutter's step 4
  // where the same state without the cut sip draws 41.3 mm; seed 3, tick 97,632, sip.2 cut at its step 4,
  // hand_L 124.4 mm (41.1 mm).
  // Its row of the walks the state names was held back by name till its own mend (B2517 (3)); it is made
  // since B2576 (2). Read on Dec 7, 2026 before that mend: 2 of 193 cut points, hand_R 61.1 mm (sip.1 cut at
  // its step 48, 12 steps after the cut, the cutter's own 0.8 mm) and 60.4 mm (sip.1 cut at its step 21, 21
  // steps after, own 0.3 mm), against the pin of 30.0 mm. Push the pot is his left hand's; his right comes
  // down from the sip to stand over his money, and the lift that keeps it over his money's box came on in
  // full on one step (67 mm, then 27 mm) as the point beyond his little finger crossed the box's corner.
  { action: "push the pot", variant: 0, steps: 34, earlyNotMet: 0, first: { action: "show his cards", variant: 0, steps: 18 }, money: true },
  // A tenth and an eleventh cutter (B2610 (1)): the idle that cuts a sip because he begins to speak, the glass
  // in his hand on its way to his lips. The other nine say nothing. As the nights have it: seed 2, tick
  // 53,620, row A3.07 begun 3 ticks before the cut (59 ticks long), sip.3 cut at its step 29, hand_L 62.3 mm on
  // the step of the cut and 67.5 mm two steps on, where the idle alone draws 0.5 and 0.6 mm; seed 3, tick
  // 1,072, row E1.07 begun 5 ticks before the cut (149 ticks long), sip.3 cut at its step 27, hand_L 52.3 mm
  // and the hold of his left hand 63.6 mm (the holds' builder's read, Dec 7, 2026). The rim of the glass is
  // aimed at his lips as the head file's shapes have them on that step, and the line moves them.
  { action: "idle", variant: 0, steps: null, earlyNotMet: 0, line: { id: "A3.07", lead: 3, ticks: 59 } },
  { action: "idle", variant: 0, steps: null, earlyNotMet: 0, line: { id: "E1.07", lead: 5, ticks: 149 } },
];
/**
 * Row 8's own copy of the rule of his money's box (src/scenes/sal/built/man.ts): the stacks, the roll and the
 * bills on the table inside these bounds on the felt are his money; the piles' top is the highest of them
 * (a stack's and a bill's place and 32 mm, the roll's and 52 mm).
 */
const MONEY_BOX = { x0: -0.45, x1: -0.04, z0: -0.46, z1: -0.12 };
/** How far beyond a finger's last joint its tip is read (m), as the lift reads it. */
const FINGERTIP_M = 0.035;

interface Over {
  /** The sip's step it was cut at. */
  cut: number;
  label: string;
  hand: "R" | "L";
  mm: number;
  own: number;
  after: number;
}

describe("B2105 (3) + B2108: the walk home of Sal's cut sip under cutters with performances, the glass standing on the felt", () => {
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

  /** One run of the 193 cut points under a cutter, read by that cutter's rows. */
  interface Read {
    cutPoints: number;
    named: Over[];
    namedPoints: number;
    early: Over[];
    earlyPoints: number;
    namedExcess: number;
    namedWorst: Over | null;
    /** Row 8, where the cutter has it: the drawn steps read, those with a point under the piles' top inside the box, the deepest. */
    money: { top: number; things: number; points: number; steps: number; under: number; deepestMm: number; deepest: string } | null;
  }
  const reads = new Map<number, Read>();
  const readOf = (ci: number): Read => {
    const kept = reads.get(ci);
    if (kept) return kept;
    const cutter = CUTTERS[ci]!;
    const read = ((): Read => {
        const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
        const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
        const world = emptyWorld(config, 2);
        const plainWorld = emptyWorld(config, 2);
        tableSystem.init(world, ctx);
        tableSystem.init(plainWorld, ctx);
        expect(world.things.list.some((t) => t.id === "glass.Sal" && t.where === "table"), "the glass stands on the felt").toBe(true);
        const hands = { R: man!.root.getObjectByName("hand_R")!, L: man!.root.getObjectByName("hand_L")! };
        const plainHands = { R: plainMan!.root.getObjectByName("hand_R")!, L: plainMan!.root.getObjectByName("hand_L")! };
        // The hold of his left hand (where a carried glass rides), read beside his wrists: its largest step.
        const holdL = man!.body.holds.L;
        const holdCur = new THREE.Vector3();
        const holdPrev = new THREE.Vector3();
        let holdMost = 0;
        let holdAt = "";
        const cur = { R: new THREE.Vector3(), L: new THREE.Vector3() };
        const prev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
        const plainCur = { R: new THREE.Vector3(), L: new THREE.Vector3() };
        const plainPrev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
        /**
         * `befores` as the puppet keeps it, in this row's own copy of the rule: the starts before `actionSince`,
         * newest first, each for as long as the start over it began before its own mix was whole. The list
         * goes down until a start that had run 9 puppet steps or more when the next one began (the newest: by
         * `actionSince`); that one is kept and there it ends. (Till the eighth cutter the copy read "every
         * start under 9 steps before `actionSince`, and the one before those", the puppet's rule then.)
         */
        const beforesOf = (starts: readonly Before[], actionSince: number): Before[] => {
          const out: Before[] = [];
          let nextBegan = actionSince;
          for (const st of starts) {
            out.push(st);
            if ((nextBegan - st.since) / k >= BEFORES_STEPS) break;
            nextBegan = st.since;
          }
          return out;
        };
        // Row 8: every joint of his right forearm, hand and fingers, each fingertip, and three points along
        // his forearm (the sleeve), read on every drawn step from the cut on.
        const moneyThings = world.things.list.filter(
          (t) => t.where === "table" && (t.kind === "stack" || t.kind === "roll" || t.kind === "bill") && t.p[0] >= MONEY_BOX.x0 && t.p[0] <= MONEY_BOX.x1 && t.p[2] >= MONEY_BOX.z0 && t.p[2] <= MONEY_BOX.z1,
        );
        const moneyTop = moneyThings.reduce((top, t) => Math.max(top, t.p[1] + (t.kind === "roll" ? 0.052 : 0.032)), 0);
        const rightJoints: THREE.Object3D[] = [];
        man!.root.traverse((o) => {
          if (/^(?:forearm|hand|(?:index|middle|ring|little|thumb)_[123])_R$/.test(o.name)) rightJoints.push(o);
        });
        const rightTips = rightJoints.filter((o) => /_3_R$/.test(o.name));
        const foreR = man!.root.getObjectByName("forearm_R")!;
        const money = cutter.money ? { top: moneyTop, things: moneyThings.length, points: rightJoints.length + rightTips.length + 3, steps: 0, under: 0, deepestMm: 0, deepest: "" } : null;
        const mp = new THREE.Vector3();
        const mq = new THREE.Vector3();
        const readMoney = (label: string, after: number): void => {
          if (!money) return;
          let most = 0;
          const note = (what: string): void => {
            if (mp.x < MONEY_BOX.x0 || mp.x > MONEY_BOX.x1 || mp.z < MONEY_BOX.z0 || mp.z > MONEY_BOX.z1 || mp.y >= money.top) return;
            const mm = (money.top - mp.y) * 1000;
            if (mm > most) most = mm;
            if (mm > money.deepestMm) {
              money.deepestMm = mm;
              money.deepest = `${what} at (${mp.x.toFixed(3)}, ${mp.y.toFixed(3)}, ${mp.z.toFixed(3)}), ${label}, ${after} steps after the cut`;
            }
          };
          for (const o of rightJoints) {
            o.getWorldPosition(mp);
            note(o.name);
          }
          for (const o of rightTips) {
            mp.set(0, FINGERTIP_M, 0).applyMatrix4(o.matrixWorld);
            note(`the tip of ${o.name}`);
          }
          foreR.getWorldPosition(mq);
          for (const share of [0.25, 0.5, 0.75]) {
            hands.R.getWorldPosition(mp).lerp(mq, 1 - share);
            note(`his forearm at ${share} of its length`);
          }
          money.steps += 1;
          if (most > 0) money.under += 1;
        };
        const largest: { R: Over | null; L: Over | null } = { R: null, L: null };
        const furthest: { R: Over | null; L: Over | null } = { R: null, L: null };
        const over: Over[] = [];
        const points = new Set<string>();
        let cutPoints = 0;
        let worst: Over | null = null;
        let namedWorst: Over | null = null;
        for (const variant of [0, 1, 2]) {
          const name = `sal.action.sip.${variant + 1}`;
          const row = GLASS_ROWS[name]!;
          for (let c = 1; c < row.steps; c++) {
            cutPoints += 1;
            const sipSince = 2000;
            const first = cutter.first ?? FIRST;
            const firstSince = sipSince - first.steps * k;
            const cutAt = sipSince + c * k;
            const idleAt = cutter.steps === null ? Infinity : cutAt + cutter.steps * k;
            const firstB: Before = { action: first.action, variant: first.variant, since: firstSince, line: null, lineSince: -1 };
            const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
            const cutterB: Before = { action: cutter.action, variant: cutter.variant, since: cutAt, line: null, lineSince: -1 };
            const homing = { ...sipB, cutAt };
            const label = `${name} cut at step ${c}`;
            let hasPrev = false;
            const shown = ci === PRINT_CUTTER && c <= PRINT_CUT_STEPS ? { R: [] as string[], L: [] as string[], ownR: [] as string[], ownL: [] as string[] } : null;
            for (let tick = cutAt - k; tick <= cutAt + WALK_STEPS * k; tick += k) {
              world.tick = tick;
              plainWorld.tick = tick;
              const s = world.men.Sal as unknown as Record<string, unknown>;
              const ps = plainWorld.men.Sal as unknown as Record<string, unknown>;
              if (tick < cutAt) {
                const st = { action: "sip", variant, actionSince: sipSince, actionUntil: sipSince + row.steps * k, cut: false, cutOf: null, before: firstB, befores: beforesOf([firstB], sipSince), homing: null };
                Object.assign(s, st);
                Object.assign(ps, st);
              } else if (tick < idleAt) {
                const until = cutter.steps === null ? cutAt + 4000 : idleAt;
                Object.assign(s, { action: cutter.action, variant: cutter.variant, actionSince: cutAt, actionUntil: until, cut: true, cutOf: sipB, before: sipB, befores: beforesOf([sipB, firstB], cutAt), homing });
                Object.assign(ps, { action: cutter.action, variant: cutter.variant, actionSince: cutAt, actionUntil: until, cut: false, cutOf: null, before: null, befores: [], homing: null });
              } else {
                Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: beforesOf([cutterB, sipB, firstB], idleAt), homing });
                Object.assign(ps, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: [cutterB], homing: null });
              }
              if (cutter.look) {
                s.lookPoint = [...cutter.look];
                ps.lookPoint = [...cutter.look];
              }
              if (cutter.line) {
                // As the nights' state has a line: none on the sip's last step (seed 3, tick 1,068: `lineId` null),
                // on the step of the cut the row with its `lineSince` some ticks before (tick 1,072: 1,067), said
                // up to `lineUntil`, then the last one said.
                const lineSince = cutAt - cutter.line.lead;
                const lineUntil = lineSince + cutter.line.ticks;
                const said = tick < cutAt ? { lineId: null, lineSince: 0, lineUntil: 0, lastLineId: null } : { lineId: tick < lineUntil ? cutter.line.id : null, lineSince, lineUntil, lastLineId: cutter.line.id };
                Object.assign(s, said);
                Object.assign(ps, said);
              }
              man!.drawAt(world, tick);
              plainMan!.drawAt(plainWorld, tick);
              if (tick >= cutAt) readMoney(label, (tick - cutAt) / k);
              holdL.getWorldPosition(holdCur);
              if (hasPrev && holdCur.distanceTo(holdPrev) * 1000 > holdMost) {
                holdMost = holdCur.distanceTo(holdPrev) * 1000;
                holdAt = `${label}, ${(tick - cutAt) / k} steps after the cut`;
              }
              holdPrev.copy(holdCur);
              for (const h of ["R", "L"] as const) {
                hands[h].getWorldPosition(cur[h]);
                plainHands[h].getWorldPosition(plainCur[h]);
                if (hasPrev) {
                  const mm = cur[h].distanceTo(prev[h]) * 1000;
                  const own = tick > cutAt ? plainCur[h].distanceTo(plainPrev[h]) * 1000 : 0;
                  const o: Over = { cut: c, label, hand: h, mm, own, after: (tick - cutAt) / k };
                  if (tick >= cutAt) {
                    if (shown && shown[h].length < PRINT_DRAWN_STEPS) {
                      shown[h].push(mm.toFixed(1));
                      shown[`own${h}`].push(own.toFixed(1));
                    }
                    if (!largest[h] || mm > largest[h]!.mm) largest[h] = o;
                    if (!furthest[h] || mm - own > furthest[h]!.mm - furthest[h]!.own) furthest[h] = o;
                  }
                  if (mm > WRIST_MOST_MM && c >= BEFORES_STEPS && (!namedWorst || mm - own > namedWorst.mm - namedWorst.own)) namedWorst = o;
                  if (mm > WRIST_MOST_MM && mm > own + WRIST_MOST_MM) {
                    over.push(o);
                    points.add(label);
                    if (!worst || mm - own > worst.mm - worst.own) worst = o;
                  }
                }
                prev[h].copy(cur[h]);
                plainPrev[h].copy(plainCur[h]);
              }
              hasPrev = true;
            }
            if (shown) console.log(`CUT POINT, cut by "${cutter.action}" | ${label} | the first ${PRINT_DRAWN_STEPS} drawn steps from the cut, mm | R ${shown.R.join(" ")} | the cutter's own R ${shown.ownR.join(" ")} | L ${shown.L.join(" ")} | the cutter's own L ${shown.ownL.join(" ")}`);
          }
        }
        const sayOver = (o: Over | null, h: "R" | "L"): string => (o ? `${say(o)}, ${(o.mm - o.own).toFixed(1)} mm over it` : `hand_${h} none`);
        console.log(
          `CUT POINTS, cut by "${cutter.action}"${cutter.look ? ", his look on Vince" : ""}${cutter.line ? ` as he begins to say ${cutter.line.id}` : ""}, over all ${cutPoints} cut points, from the cut on: the largest drawn step of each wrist: ${(["R", "L"] as const).map((h) => sayOver(largest[h], h)).join("; ")}. The step furthest over the cutter's own: ${(["R", "L"] as const).map((h) => sayOver(furthest[h], h)).join("; ")}`,
        );
        const namedExcess = namedWorst ? (namedWorst as Over).mm - (namedWorst as Over).own : 0;
        const named = over.filter((o) => o.cut >= BEFORES_STEPS);
        const early = over.filter((o) => o.cut < BEFORES_STEPS);
        const namedPoints = new Set(named.map((o) => o.label)).size;
        const earlyPoints = new Set(early.map((o) => o.label)).size;
        console.log(
          `MEASURED walk home, cut by "${cutter.action}"${cutter.look ? ", his look on Vince" : ""}${cutter.line ? ` as he begins to say ${cutter.line.id}` : ""}: ${points.size} of ${cutPoints} cut points with a wrist step over ${WRIST_MOST_MM} mm that is more than ${WRIST_MOST_MM} mm over the cutter's own (${over.length} steps): ${namedPoints} on the walks the state names (the sip cut at its step ${BEFORES_STEPS} or later), ${earlyPoints} on sips cut before that${worst ? `; the worst ${say(worst)}` : ""}. PIN, the named walks' largest excess of a step over ${WRIST_MOST_MM} mm above the cutter's own: ${namedExcess.toFixed(1)} mm${namedWorst ? ` (${say(namedWorst)})` : ""}, held at ${NAMED_EXCESS_PIN_MM.toFixed(1)} mm`,
        );
        if (cutter.line) console.log(`MEASURED walk home, cut by "${cutter.action}" as he begins to say ${cutter.line.id}, the hold of his left hand: its largest drawn step ${holdMost.toFixed(1)} mm (${holdAt})`);
        if (money) {
          console.log(
            `MEASURED walk home, cut by "${cutter.action}", his right hand over his money: ${money.under} of ${money.steps} drawn steps (the cut to ${WALK_STEPS} steps after it, ${cutPoints} cut points) with a point under the piles' top (${money.top.toFixed(3)} m, ${money.things} things) inside his money's box, of ${money.points} points read on each (${rightJoints.length} joints of his right forearm, hand and fingers, ${rightTips.length} fingertips, 3 along his forearm); the deepest ${money.deepestMm.toFixed(1)} mm${money.deepest ? `: ${money.deepest}` : ""}`,
          );
        }
        return { cutPoints, named, namedPoints, early, earlyPoints, namedExcess, namedWorst, money };
    })();
    reads.set(ci, read);
    return read;
  };
  const say = (o: Over): string => `${o.label}, hand_${o.hand} ${o.mm.toFixed(1)} mm (the cutter's own ${o.own.toFixed(1)} mm), ${o.after} steps after the cut`;
  const worstOf = (list: readonly Over[]): string => list.slice().sort((a, b) => b.mm - b.own - (a.mm - a.own)).slice(0, 8).map(say).join("; ");

  CUTTERS.forEach((cutter, ci) => {
    const by = `cut by "${cutter.action}"${cutter.look ? ", his look on Vince" : ""}${cutter.line ? ` as he begins to say ${cutter.line.id}` : ""}`;
    built(
      `row 6, ${by}, the walks the state names (a sip cut at its step ${BEFORES_STEPS} or later): no wrist moves over ${WRIST_MOST_MM} mm in a drawn step and more than ${WRIST_MOST_MM} mm over the cutter's own, from the cut to idle; the pin of the largest excess is no more than ${NAMED_EXCESS_PIN_MM.toFixed(1)} mm`,
      () => {
        const read = readOf(ci);
        expect(read.cutPoints).toBe(193);
        expect(read.namedPoints, `cut points with a wrist step over ${WRIST_MOST_MM} mm and more than ${WRIST_MOST_MM} mm over the cutter's own: ${worstOf(read.named)}`).toBe(0);
        expect(read.namedExcess, `PIN (not a bar): a step over ${WRIST_MOST_MM} mm on a named walk home exceeds the cutter's own by more than ${NAMED_EXCESS_PIN_MM} mm: ${read.namedWorst ? say(read.namedWorst) : ""}`).toBeLessThanOrEqual(NAMED_EXCESS_PIN_MM);
      },
      120_000,
    );
    // NOT MET, marked by hand (B2220 (2)): the count read stands in the row's name and is bound by the row after it.
    (there ? (cutter.earlyNotMet > 0 ? it.fails : it) : it.skip)(
      `row 6, ${by}, the sips cut before their step ${BEFORES_STEPS}${cutter.earlyNotMet > 0 ? `: NOT MET (B2220), ${cutter.earlyNotMet} of 193 cut points over the bar` : ""}: no wrist moves over ${WRIST_MOST_MM} mm in a drawn step and more than ${WRIST_MOST_MM} mm over the cutter's own, from the cut to idle`,
      () => {
        const read = readOf(ci);
        expect(read.earlyPoints, `cut points with a wrist step over ${WRIST_MOST_MM} mm and more than ${WRIST_MOST_MM} mm over the cutter's own: ${worstOf(read.early)}`).toBe(0);
      },
      120_000,
    );
    built(
      `row 6, ${by}: the count in the name of the row marked NOT MET (B2220) is the one read, ${cutter.earlyNotMet} of 193 cut points, each a sip cut before its step ${BEFORES_STEPS}`,
      () => {
        const read = readOf(ci);
        expect(read.earlyPoints, worstOf(read.early)).toBe(cutter.earlyNotMet);
        expect(read.early.every((o) => o.cut < BEFORES_STEPS)).toBe(true);
      },
      120_000,
    );
    if (cutter.money) {
      built(
        `row 8, ${by}: on every drawn step from the cut to idle, no joint or fingertip of his right hand and no point of his right forearm stands under his piles' top inside his money's box (0 mm)`,
        () => {
          const read = readOf(ci);
          const money = read.money!;
          expect(money.things, "his money stands on the felt").toBeGreaterThan(0);
          expect(money.points).toBe(25);
          expect(money.steps).toBe(193 * (WALK_STEPS + 1));
          expect(money.under, `drawn steps with a point under the piles' top inside his money's box; the deepest ${money.deepestMm.toFixed(1)} mm: ${money.deepest}`).toBe(0);
          expect(money.deepestMm).toBe(0);
        },
        120_000,
      );
    }
  });
});
