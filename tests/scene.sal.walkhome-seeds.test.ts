// B3352 (the lead, Dec 8, 2026): row 6 of tests/scene.sal.walkhome-cutters reads its 193 cut points under 11
// cutters in ONE world, emptyWorld(config, 2): seed 2 alone. The draw hands the world's seed to his face and his
// idle (src/scenes/sal/puppet/pose.ts), so a step that stands 0.7 mm inside the bar on seed 2 is not proven on
// another seed. Read on 62f97980 by a scratch with that row's own state and reading, the world's seed 1 to 9 and
// 1987, the sips cut at their steps 1 to 8 under all 11 cutters (2,640 cut points): 5 steps over the bar, all
// under the seventh cutter ("deal the draw", his look on Vince), all hand_L, the cutter's own 0.0 mm:
//   sal.action.sip.1 cut at its step 8, 1 step after the cut: seed 1 63.3 mm, seed 3 63.5 mm, seed 8 66.2 mm,
//   seed 1987 61.6 mm (the other six 59.1 to 59.3 mm);
//   sal.action.sip.3 cut at its step 7, on the step of the cut: seed 8 62.4 mm.
// THIS FILE is that row on the ten seeds, for the sips cut at their steps 1 to 8 (before the state names the
// walk; the lead's B3376), under the same 11 cutters and the SAME BAR, no new number: no wrist (`hand_R`,
// `hand_L`, in the room) moves more than 60 mm in a drawn step, unless it moves no more than 60 mm farther than
// the same state without the cut sip moves that wrist in that step. One row a seed (264 cut points).
// NOT READ HERE, seed by seed: the walks the state names (a sip cut at its step 9 or later) on a seed other
// than 2. Read once, by scratch, on 3b4851e5 (Dec 8, 2026): every cut step of the three sips under the 11
// cutters on the ten seeds (21,230 cut points, 47 minutes): 0 steps over the bar. THE LAST ROW (the lead's
// B3595 (3), B3614 (2), B3626 (1)) holds that read by name inside the unit group's time: it walks the cut
// points of NEAREST, the steps that read nearest the bar, and fails on this file's bar of 60 alone. A step
// that moves and stays under the bar shows in the row's print, beside the mm read on Dec 8; no new bar.
// The state, the cutters and the reading are that file's, copied (a test file cannot be imported without its
// rows running twice): a change of the one is owed to the other.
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
/** The bar of row 6 of tests/scene.sal.walkhome-cutters, the same number. */
const WRIST_MOST_MM = 60;
const BEFORES_STEPS = 9;
const WALK_STEPS = 64;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 1987] as const;
/** The sips' steps they are cut at here: those before the state names the walk. */
const CUT_STEPS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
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
 * The steps nearest the bar in the reads of Dec 8, 2026 on 3b4851e5 (all cut steps, 11 cutters, ten seeds), as
 * mm beyond the cutter's own: the twelve nearest DIFFERENT steps (thirteen: four stand level at 53.7), each at
 * the cutter and seed where it is furthest, and two more by name. `cutter` counts from 1; `was` is the wrist's
 * step and `own` the cutter's own on that read, mm. Different steps: the right hand walking the glass home
 * after a cut moves at the walk's own pace, the cutter's own under 1 mm, on 46 steps of sip.2 (54.8 to 53.6 mm,
 * the same on all 11 cutters and ten seeds) and on 29 of sip.1 (54.5 mm and under); each is named once here.
 */
const NEAREST: readonly { what: string; seed: number; cutter: number; sip: 1 | 2 | 3; cut: number; hand: "R" | "L"; after: number; was: number; own: number }[] = [
  { what: "the right hand's near step that stands (B3456)", seed: 1987, cutter: 4, sip: 3, cut: 8, hand: "R", after: 5, was: 60.9, own: 2.1 },
  { what: "the ninth cutter's", seed: 7, cutter: 9, sip: 2, cut: 8, hand: "L", after: 5, was: 83.7, own: 28.4 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 2, cut: 5, hand: "L", after: 4, was: 96.3, own: 41.4 },
  { what: "a late cut, on the cut's step (stood before 3b4851e5)", seed: 1987, cutter: 7, sip: 3, cut: 57, hand: "L", after: 0, was: 54.8, own: 0.0 },
  { what: "the walk's pace with the glass, sip.2 (all cutters, all seeds)", seed: 1987, cutter: 11, sip: 2, cut: 54, hand: "R", after: 0, was: 54.8, own: 0.0 },
  { what: "the walk's pace with the glass, sip.1", seed: 8, cutter: 11, sip: 1, cut: 25, hand: "R", after: 12, was: 54.5, own: 0.0 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 1, cut: 3, hand: "L", after: 4, was: 95.9, own: 41.4 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 2, cut: 2, hand: "L", after: 4, was: 95.3, own: 41.3 },
  { what: "a late cut, on the cut's step", seed: 3, cutter: 7, sip: 3, cut: 56, hand: "L", after: 0, was: 53.9, own: 0.0 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 3, cut: 1, hand: "L", after: 4, was: 95.0, own: 41.3 },
  { what: "the ninth cutter's", seed: 7, cutter: 9, sip: 2, cut: 7, hand: "L", after: 5, was: 82.1, own: 28.4 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 2, cut: 1, hand: "L", after: 4, was: 95.0, own: 41.3 },
  { what: "the ninth cutter's", seed: 8, cutter: 9, sip: 1, cut: 1, hand: "L", after: 4, was: 95.0, own: 41.3 },
  // Two more by name, not among the nearest: the seventh cutter's nearest at an early cut, and the step that
  // 3b4851e5 mended (66.2 mm on d96bcdaa, the row of seed 8 above).
  { what: "the seventh cutter's nearest at an early cut", seed: 8, cutter: 7, sip: 3, cut: 8, hand: "L", after: 1, was: 52.3, own: 0.0 },
  { what: "the step 3b4851e5 mended (66.2 mm before it)", seed: 8, cutter: 7, sip: 1, cut: 8, hand: "L", after: 1, was: 45.8, own: 0.0 },
];

interface Over {
  ci: number;
  label: string;
  hand: "R" | "L";
  mm: number;
  own: number;
  after: number;
}

describe("B3352: the walk home of Sal's sip cut at its steps 1 to 8 under the 11 cutters, on ten seeds", () => {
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

  const nameOf = (ci: number): string => {
    const cutter = CUTTERS[ci]!;
    return `"${cutter.action}"${cutter.look ? ", his look on Vince" : ""}${cutter.line ? ` as he begins to say ${cutter.line.id}` : ""}`;
  };
  const say = (o: Over): string => `cut by ${nameOf(o.ci)}, ${o.label}, hand_${o.hand} ${o.mm.toFixed(1)} mm (the cutter's own ${o.own.toFixed(1)} mm), ${o.after} steps after the cut`;

  /**
   * The cut points of one seed under all the cutters: the steps over the bar and each wrist's step furthest over
   * the cutter's own. With `only`, those cut points alone (cutter from 0, sip from 0), and every step of them in `steps`.
   */
  const readOf = (seed: number, only?: readonly { ci: number; variant: number; c: number }[]): { cutPoints: number; over: Over[]; furthest: { R: Over | null; L: Over | null }; steps: Over[] } => {
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const over: Over[] = [];
    const furthest: { R: Over | null; L: Over | null } = { R: null, L: null };
    const steps: Over[] = [];
    let cutPoints = 0;
    CUTTERS.forEach((cutter, ci) => {
      if (only && !only.some((p) => p.ci === ci)) return;
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const world = emptyWorld(config, seed);
      const plainWorld = emptyWorld(config, seed);
      tableSystem.init(world, ctx);
      tableSystem.init(plainWorld, ctx);
      expect(world.things.list.some((t) => t.id === "glass.Sal" && t.where === "table"), "the glass stands on the felt").toBe(true);
      const hands = { R: man!.root.getObjectByName("hand_R")!, L: man!.root.getObjectByName("hand_L")! };
      const plainHands = { R: plainMan!.root.getObjectByName("hand_R")!, L: plainMan!.root.getObjectByName("hand_L")! };
      const cur = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      const prev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      const plainCur = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      const plainPrev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
      /** `befores` as the puppet keeps it (the copy of tests/scene.sal.walkhome-cutters). */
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
      for (const variant of [0, 1, 2]) {
        const name = `sal.action.sip.${variant + 1}`;
        const row = GLASS_ROWS[name]!;
        for (const c of only ? only.filter((p) => p.ci === ci && p.variant === variant).map((p) => p.c) : CUT_STEPS) {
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
              const lineSince = cutAt - cutter.line.lead;
              const lineUntil = lineSince + cutter.line.ticks;
              const said = tick < cutAt ? { lineId: null, lineSince: 0, lineUntil: 0, lastLineId: null } : { lineId: tick < lineUntil ? cutter.line.id : null, lineSince, lineUntil, lastLineId: cutter.line.id };
              Object.assign(s, said);
              Object.assign(ps, said);
            }
            man!.drawAt(world, tick);
            plainMan!.drawAt(plainWorld, tick);
            for (const h of ["R", "L"] as const) {
              hands[h].getWorldPosition(cur[h]);
              plainHands[h].getWorldPosition(plainCur[h]);
              if (hasPrev && tick >= cutAt) {
                const mm = cur[h].distanceTo(prev[h]) * 1000;
                const own = tick > cutAt ? plainCur[h].distanceTo(plainPrev[h]) * 1000 : 0;
                const o: Over = { ci, label, hand: h, mm, own, after: (tick - cutAt) / k };
                if (!furthest[h] || mm - own > furthest[h]!.mm - furthest[h]!.own) furthest[h] = o;
                if (mm > WRIST_MOST_MM && mm > own + WRIST_MOST_MM) over.push(o);
                if (only) steps.push(o);
              }
              prev[h].copy(cur[h]);
              plainPrev[h].copy(plainCur[h]);
            }
            hasPrev = true;
          }
        }
      }
    });
    return { cutPoints, over, furthest, steps };
  };

  for (const seed of SEEDS) {
    built(
      `seed ${seed}: at the sips cut at their steps ${CUT_STEPS[0]} to ${CUT_STEPS[CUT_STEPS.length - 1]} under the ${CUTTERS.length} cutters, no wrist moves over ${WRIST_MOST_MM} mm in a drawn step and more than ${WRIST_MOST_MM} mm over the cutter's own, from the cut to ${WALK_STEPS} steps after it`,
      () => {
        const read = readOf(seed);
        const worst = read.over.slice().sort((a, b) => b.mm - b.own - (a.mm - a.own));
        console.log(
          `MEASURED walk home on seed ${seed}, the sips cut at their steps ${CUT_STEPS[0]} to ${CUT_STEPS[CUT_STEPS.length - 1]}: ${read.over.length} drawn steps over the bar at ${read.cutPoints} cut points${worst.length ? `: ${worst.slice(0, 8).map(say).join("; ")}` : ""}. The step furthest over the cutter's own: ${(["R", "L"] as const).map((h) => (read.furthest[h] ? `${say(read.furthest[h]!)}, ${(read.furthest[h]!.mm - read.furthest[h]!.own).toFixed(1)} mm over it` : `hand_${h} none`)).join("; ")}`,
        );
        expect(read.cutPoints).toBe(CUTTERS.length * 3 * CUT_STEPS.length);
        expect(read.over.length, `drawn steps with a wrist over ${WRIST_MOST_MM} mm and more than ${WRIST_MOST_MM} mm over the cutter's own: ${worst.slice(0, 8).map(say).join("; ")}`).toBe(0);
      },
      120_000,
    );
  }

  built(
    `the ${NEAREST.length} cut points of the steps nearest the bar on Dec 8, 2026, walked by name: no wrist moves over ${WRIST_MOST_MM} mm in a drawn step and more than ${WRIST_MOST_MM} mm over the cutter's own (B3595 (3))`,
    () => {
      const lines: string[] = [];
      const over: Over[] = [];
      let cutPoints = 0;
      for (const seed of SEEDS) {
        const named = NEAREST.filter((n) => n.seed === seed);
        if (named.length === 0) continue;
        const points = named.map((n) => ({ ci: n.cutter - 1, variant: n.sip - 1, c: n.cut }));
        const unique = points.filter((p, i) => points.findIndex((q) => q.ci === p.ci && q.variant === p.variant && q.c === p.c) === i);
        const read = readOf(seed, unique);
        cutPoints += read.cutPoints;
        for (const o of read.over) over.push({ ...o, label: `seed ${seed}, ${o.label}` });
        for (const n of named) {
          const label = `sal.action.sip.${n.sip} cut at step ${n.cut}`;
          const step = read.steps.find((o) => o.ci === n.cutter - 1 && o.label === label && o.hand === n.hand && o.after === n.after);
          expect(step, `seed ${seed}, ${label}, hand_${n.hand}, ${n.after} steps after the cut: the step is read`).toBeDefined();
          lines.push(
            `${n.what}: seed ${seed}, cut by ${nameOf(n.cutter - 1)}, ${label}, hand_${n.hand}, ${n.after} steps after the cut: ${step!.mm.toFixed(1)} mm, the cutter's own ${step!.own.toFixed(1)} mm, ${(step!.mm - step!.own).toFixed(1)} mm beyond it (Dec 8: ${n.was.toFixed(1)} mm, own ${n.own.toFixed(1)} mm)`,
          );
        }
      }
      console.log(`MEASURED walk home, the ${NEAREST.length} named steps at ${cutPoints} cut points: ${over.length} drawn steps over the bar\n  ${lines.join("\n  ")}`);
      expect(lines.length).toBe(NEAREST.length);
      expect(over.length, `drawn steps with a wrist over ${WRIST_MOST_MM} mm and more than ${WRIST_MOST_MM} mm over the cutter's own: ${over.slice(0, 8).map(say).join("; ")}`).toBe(0);
    },
    120_000,
  );
});
