// AT A TOP UP NO HAND IS UNDER THE TABLE'S TOP (the lead's B8024 (4)(i), Dec 15, 2026: "the hands under the table
// top at a top up").
//
// What it reads: Vince and Donnie on both tiers, seated with the reach as on the page, every step of every top-up
// clip drawn by the man's own `drawAt` (src/scenes/men/topuphands.tool.ts, `readClipSteps`). Every vertex weighted
// most to a joint of a hand is set against the table as tests/men.resthands.test.ts reads it: the felt's top
// inside TABLE.feltRadius, the rail's top from there to TABLE.radius, no table outside it.
//
// It fails before the guard (MEASURED at 07307998 by the same reader, rough): Vince's right hand under the top on
// 16 of 26 steps (to 41.1 mm, 321 of 722 points), Donnie's on 15 of 21 (to 199.4 mm, all 591 points on two).
// The row "the file alone" keeps that read: the files still hold the hand in the table, and what keeps it out is
// src/scenes/men/tableguard.ts.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { seatThree, type Man, type SeatedMen, type Tier } from "../src/scenes/men/nightwrists.tool";
import { makeGuard } from "../src/scenes/men/tableguard";
import { TABLE_GUARD_ROWS } from "../src/scenes/men/tableguard.rows";
import { readClipSteps } from "../src/scenes/men/topuphands.tool";

type Two = Exclude<Man, "Sal">;
const MEN: readonly Two[] = ["Vince", "Donnie"];
const CLIP: Record<Two, string> = { Vince: "vince.action.top-up-his-money.1", Donnie: "donnie.action.top-up-his-money.1" };
/** The bar of a wrist's step (tests/men.wriststeps.test.ts), metres. */
const BAR_M = 0.06;

type Posed = { root: THREE.Object3D; pose(name: string, step: number): void; bones: readonly THREE.Object3D[] };

for (const tier of ["rough", "film"] as const satisfies readonly Tier[]) {
  describe(`the men's hands at a top up, ${tier}`, () => {
    let seated: SeatedMen | null = null;
    const get = async (): Promise<SeatedMen> => (seated ??= await seatThree(tier));

    for (const m of MEN) {
      it(`${m}: no point of either hand is under the table's top on any step, as drawn`, async () => {
        // Drawn at ticks through his breath (the breath and the look's turn of the shoulders lie on the chest, which
        // carries the arm: a moved step is set from the pose alone, src/scenes/men/tableguard.ts, `mark`).
        const under: string[] = [];
        let read = 0, lowest = Infinity, endsLowest = Infinity;
        const steps = (await get()).steps;
        for (const tick of [0, 37, 101, 163, 222, 290]) {
          for (const r of readClipSteps(await get(), m, ".top-up-his-money", 2, "drawn", tick)) {
            read++;
            // The clip's two ends are his rest, which the guard does not move: read at tick 0 as the men's rest is read
            // (tests/men.resthands.test.ts); with his breath they are printed as a measure and are not this row's.
            const end = r.step === 0 || r.step === steps[r.clip]! - 1;
            if (end && tick !== 0) { if (r.lowestMm !== null) endsLowest = Math.min(endsLowest, r.lowestMm); continue; }
            if (r.lowestMm !== null && !end) lowest = Math.min(lowest, r.lowestMm);
            if (r.under > 0) under.push(`tick ${tick} ${r.clip} step ${r.step} ${r.side}: ${r.under} of ${r.of}, to ${r.lowestMm?.toFixed(1)} mm`);
          }
        }
        expect(read).toBeGreaterThan(0);
        console.log(`${m} ${tier}, drawn at 6 ticks of his breath: ${read} hand reads; between the clip's ends the lowest point of a hand ${lowest.toFixed(1)} mm over the top; at its ends (his rest, not moved) ${endsLowest.toFixed(1)} mm`);
        expect(under).toEqual([]);
      }, 120_000);

      it(`${m}: the moved wrist takes no step over 60 mm that the file does not take`, async () => {
        const s = await get();
        const man = s.men[m] as unknown as Posed;
        const guard = makeGuard(man, new Set(Object.keys(s.steps)))!;
        expect(guard.clips).toContain(CLIP[m]);
        const n = s.steps[CLIP[m]]!;
        const hand = man.bones.find((o) => o.name === "hand_R")!;
        const file: THREE.Vector3[] = [], moved: THREE.Vector3[] = [];
        for (let step = 0; step < n; step++) {
          man.pose(CLIP[m], step);
          man.root.updateMatrixWorld(true);
          file.push(hand.getWorldPosition(new THREE.Vector3()));
          guard.apply({ name: CLIP[m], step, as: CLIP[m] } as Parameters<typeof guard.apply>[0]);
          man.root.updateMatrixWorld(true);
          moved.push(hand.getWorldPosition(new THREE.Vector3()));
        }
        // The clip is come into and left as the file has it.
        expect(moved[0]!.distanceTo(file[0]!)).toBeLessThan(1e-6);
        expect(moved[n - 1]!.distanceTo(file[n - 1]!)).toBeLessThan(1e-6);
        const over: string[] = [];
        for (let k = 1; k < n; k++) {
          const own = file[k]!.distanceTo(file[k - 1]!), now = moved[k]!.distanceTo(moved[k - 1]!);
          if (now > Math.max(BAR_M, own) + 1e-4) over.push(`step ${k - 1} to ${k}: ${(now * 1000).toFixed(1)} mm (the file's ${(own * 1000).toFixed(1)} mm)`);
        }
        expect(over).toEqual([]);
      }, 120_000);

      it(`${m}: the file alone still has the right hand under the top (what the guard is for)`, async () => {
        const s = await get();
        const man = s.men[m] as unknown as Posed;
        const row = TABLE_GUARD_ROWS[CLIP[m]]!;
        expect(row.side).toBe("R");
        expect(row.steps.length).toBe(s.steps[CLIP[m]]);
        expect(row.steps[0]).toEqual([0, 0, 0]);
        expect(row.steps[row.steps.length - 1]).toEqual([0, 0, 0]);
        // The file's own steps, read by the same reader: the right hand is under the top on some, the left on none.
        const file = readClipSteps(s, m, ".top-up-his-money", 2, "file");
        const underR = file.filter((r) => r.side === "R" && r.under > 0);
        console.log(`${m} ${tier}, the file alone: the right hand under the top on ${underR.length} of ${row.steps.length} steps, to ${Math.min(...underR.map((r) => r.lowestMm ?? 0)).toFixed(1)} mm`);
        expect(underR.length).toBeGreaterThanOrEqual(10);
        expect(file.filter((r) => r.side === "L" && r.under > 0).length).toBe(0);
        void man;
      }, 120_000);
    }
  });
}
