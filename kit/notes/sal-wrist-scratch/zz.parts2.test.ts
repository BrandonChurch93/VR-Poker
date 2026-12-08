import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";

const GLASS_ROWS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
const WRIST_MOST_MM = 60;
const BEFORES_STEPS = 9;
const WALK_STEPS = 64;
const FIRST = { action: "deal", variant: 1, steps: 72 };
const SEEDS = (process.env.SEEDS ?? "1,2,3,4,5,6,7,8,9,1987").split(",").map(Number);
const CUT_LO = Number(process.env.CUT_LO ?? 8);
const CUT_HI = Number(process.env.CUT_HI ?? 8);
const ONLY = process.env.ONLY ? process.env.ONLY.split(",").map(Number) : null;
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

interface Over { seed: number; ci: number; cut: number; label: string; hand: "R" | "L"; mm: number; own: number; after: number }

describe("zz seeds: the sips cut at their steps " + CUT_LO + " to " + CUT_HI + " on seeds " + SEEDS.join(", "), () => {
  let man: BuiltSal | null = null;
  let plainMan: BuiltSal | null = null;
  beforeAll(async () => {
    man = await joinFromDisk("rough");
    plainMan = await joinFromDisk("rough");
    seatSal(man, config);
    seatSal(plainMan, config);
  });
  afterAll(() => { man?.dispose(); plainMan?.dispose(); });
  const say = (o: Over): string => `${o.label}, hand_${o.hand} ${o.mm.toFixed(1)} mm (own ${o.own.toFixed(1)}), ${o.after} after, ${(o.mm - o.own).toFixed(1)} over`;
  it("read", () => {
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const allOver: Over[] = [];
    for (const seed of SEEDS) {
      CUTTERS.forEach((cutter, ci) => {
        if (ONLY && !ONLY.includes(ci)) return;
        const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
        const world = emptyWorld(config, seed);
        const plainWorld = emptyWorld(config, seed);
        tableSystem.init(world, ctx);
        tableSystem.init(plainWorld, ctx);
        const hands = { R: man!.root.getObjectByName("hand_R")!, L: man!.root.getObjectByName("hand_L")! };
        const plainHands = { R: plainMan!.root.getObjectByName("hand_R")!, L: plainMan!.root.getObjectByName("hand_L")! };
        const cur = { R: new THREE.Vector3(), L: new THREE.Vector3() };
        const prev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
        const plainCur = { R: new THREE.Vector3(), L: new THREE.Vector3() };
        const plainPrev = { R: new THREE.Vector3(), L: new THREE.Vector3() };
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
        const largest: { R: Over | null; L: Over | null } = { R: null, L: null };
        const furthest: { R: Over | null; L: Over | null } = { R: null, L: null };
        let overN = 0;
        const perSip: string[] = [];
        for (const variant of [0, 1, 2]) {
          const name = `sal.action.sip.${variant + 1}`;
          const row = GLASS_ROWS[name]!;
          for (let c = Math.max(1, CUT_LO); c < row.steps && c <= CUT_HI; c++) {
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
            const sipMost: { R: Over | null; L: Over | null } = { R: null, L: null };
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
              const zzOn = tick <= cutAt + 3 * k && (process.env.SIPS ?? "0:8").split(",").includes(`${variant}:${c}`);
              (globalThis as any).__zzH = zzOn ? [] : undefined;
              (globalThis as any).__zzG = zzOn ? [] : undefined;
              man!.drawAt(world, tick);
              const zzH = (globalThis as any).__zzH as any[] | undefined;
              const zzG = (globalThis as any).__zzG as any[] | undefined;
              (globalThis as any).__zzH = undefined;
              (globalThis as any).__zzG = undefined;
              plainMan!.drawAt(plainWorld, tick);
              if (zzOn && zzH) {
                const f = (v: number[]): string => v.map((x) => (x * 1000).toFixed(1)).join(" ");
                const b = zzH.find((h) => h.at === "before the guard");
                const a2 = zzH.find((h) => h.at === "after the guard");
                const moved = b && a2 ? Math.hypot(a2.p[0] - b.p[0], a2.p[1] - b.p[1], a2.p[2] - b.p[2]) * 1000 : NaN;
                hands.L.getWorldPosition(cur.L);
                console.log(`PART seed ${seed} ${label} | ${(tick - cutAt) / k} after | hand_L at ${f(cur.L.toArray())}${hasPrev ? `, step ${(cur.L.distanceTo(prev.L) * 1000).toFixed(1)} mm` : ""} | before the final guard ${b ? f(b.p) : "-"}; after ${a2 ? f(a2.p) : "-"}; the guard moved it ${moved.toFixed(1)} mm | towardGrip ${b ? (typeof b.towardGrip === "number" ? b.towardGrip.toFixed(3) : b.towardGrip) : "-"} | carry ${b ? f(b.carry) : "-"} | now ${b?.now} chain ${b?.chain?.join(", ")} base ${b?.base} mixTop ${b?.mixTopElapsed}/${b?.mixTopSteps} | stages ${JSON.stringify(zzG).replace(/(\d+\.\d{3})\d+/g, "$1")}`);
              }
              for (const h of ["R", "L"] as const) {
                hands[h].getWorldPosition(cur[h]);
                plainHands[h].getWorldPosition(plainCur[h]);
                if (hasPrev && tick >= cutAt) {
                  const mm = cur[h].distanceTo(prev[h]) * 1000;
                  const own = tick > cutAt ? plainCur[h].distanceTo(plainPrev[h]) * 1000 : 0;
                  const o: Over = { seed, ci, cut: c, label, hand: h, mm, own, after: (tick - cutAt) / k };
                  if (!largest[h] || mm > largest[h]!.mm) largest[h] = o;
                  if (!furthest[h] || mm - own > furthest[h]!.mm - furthest[h]!.own) furthest[h] = o;
                  if (!sipMost[h] || mm - own > sipMost[h]!.mm - sipMost[h]!.own) sipMost[h] = o;
                  if (mm > WRIST_MOST_MM && mm > own + WRIST_MOST_MM) { overN++; allOver.push(o); }
                }
                prev[h].copy(cur[h]);
                plainPrev[h].copy(plainCur[h]);
              }
              hasPrev = true;
            }
            if (CUT_LO === CUT_HI) perSip.push(`sip.${variant + 1}: R ${sipMost.R!.mm.toFixed(1)} (own ${sipMost.R!.own.toFixed(1)}, ${sipMost.R!.after} after), L ${sipMost.L!.mm.toFixed(1)} (own ${sipMost.L!.own.toFixed(1)}, ${sipMost.L!.after} after)`);
          }
        }
        const name = `"${cutter.action}"${cutter.look ? ", look on Vince" : ""}${cutter.line ? ` saying ${cutter.line.id}` : ""}`;
        console.log(`SEEDS8 seed ${seed} | cutter ${ci} ${name} | over the bar ${overN} | furthest over own: R ${say(furthest.R!)}; L ${say(furthest.L!)} | largest: R ${say(largest.R!)}; L ${say(largest.L!)}${perSip.length ? " | each sip's step furthest over own: " + perSip.join("; ") : ""}`);
      });
    }
    console.log(`SEEDS8 TOTAL over the bar: ${allOver.length} steps${allOver.length ? ": " + allOver.slice(0, 40).map((o) => `seed ${o.seed} cutter ${o.ci} ${say(o)}`).join(" || ") : ""}`);
    expect(true).toBe(true);
  }, 3_000_000);
});
