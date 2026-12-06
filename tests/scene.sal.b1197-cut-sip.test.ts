// B1197 (1) & B1162 (5)(b): Sal's cut-sip carry-home must finish setting `glass.Sal` down on the felt
// before a follow-up action can evict the cut sip from `s.befores`, keeping every glass step <= 60 mm
// and <= 15 deg across the cut (reproduces seed 2 tick 68788: sip.3 cut at step 24 evicted after 9 steps,
// and seed 5 tick 50472: sip.1 cut at step 27 evicted after 13 steps).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { salSipGlassRow } from "../src/scenes/table/glass";
import { kindOf } from "../src/scenes/table/kinds";
import { placeOf, TABLE } from "../src/scenes/table/layout";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);

const EVICTION_CASES = [
  // Seed 2 tick 68788: sal.action.sip.3 (variant 2) cut after step 24 (prev.step=24, dist=11 to grab=13), evicted after 9 steps.
  { label: "seed 2 tick 68788 (sip.3 prev=24, evicted after 9 steps)", variant: 2, cutAtStep: 25, evictAfterSteps: 9 },
  // Seed 5 tick 50472: sal.action.sip.1 (variant 0) cut after step 27 (prev.step=27, dist=15 to grab=12), evicted after 13 steps.
  { label: "seed 5 tick 50472 (sip.1 prev=27, evicted after 13 steps)", variant: 0, cutAtStep: 28, evictAfterSteps: 13 },
] as const;

describe("B1197 (1): Sal cut-sip carry-home sets glass.Sal down before eviction (<= 60 mm, <= 15 deg)", () => {
  let sal: BuiltSal;
  let grabSal: BuiltSal;

  beforeAll(async () => {
    if (!there) return;
    sal = await joinFromDisk("rough");
    grabSal = await joinFromDisk("rough");
    seatSal(sal, config);
    seatSal(grabSal, config);
  });

  afterAll(() => {
    sal?.dispose?.();
    grabSal?.dispose?.();
  });

  for (const c of EVICTION_CASES) {
    built(`${c.label}: glass.Sal step <= 60 mm and <= 15 deg`, () => {
      const world = emptyWorld(config, 2);
      const gAt = placeOf("glass.Sal").at;
      const gKind = kindOf("glass");
      const restP = new THREE.Vector3(gAt[0], TABLE.feltY + gKind.size[1] / 2, gAt[1]);
      const restQ = new THREE.Quaternion();
      const grabCache = new Map<string, { p: THREE.Vector3; qInv: THREE.Quaternion }>();
      const holdP = new THREE.Vector3();
      const holdQ = new THREE.Quaternion();
      const curP = new THREE.Vector3();
      const curQ = new THREE.Quaternion();
      const prevP = new THREE.Vector3();
      const prevQ = new THREE.Quaternion();
      const rel = new THREE.Vector3();

      const sipStart = 100;
      const cutTick = sipStart + c.cutAtStep * 4;
      const evictTick = cutTick + c.evictAfterSteps * 4;
      const endTick = evictTick + 40;

      let hasPrev = false;
      let maxMm = 0;
      let maxDeg = 0;
      let maxMmTick = -1;
      let maxDegTick = -1;

      for (let tick = sipStart; tick <= endTick; tick += 4) {
        world.tick = tick;
        const s = world.men.Sal;
        if (tick < cutTick) {
          s.action = "sip";
          s.variant = c.variant;
          s.actionSince = sipStart;
          s.actionUntil = sipStart + 400;
          s.cut = false;
          s.cutOf = null;
          s.befores = [];
        } else if (tick < evictTick) {
          // Cut by a follow-up action; sip sits in s.befores[0].
          s.action = "lean forward";
          s.variant = 0;
          s.actionSince = cutTick;
          s.actionUntil = evictTick + 40;
          s.cut = true;
          s.cutOf = { action: "sip", variant: c.variant, since: sipStart, line: null, lineSince: -1 };
          s.befores = [
            { action: "sip", variant: c.variant, since: sipStart, line: null, lineSince: -1, cutAt: cutTick },
          ];
        } else {
          // Follow-up action finishes / is replaced, evicting sip from s.befores.
          s.action = "idle";
          s.variant = 0;
          s.actionSince = evictTick;
          s.actionUntil = endTick + 40;
          s.cut = false;
          s.cutOf = null;
          s.befores = [
            { action: "lean forward", variant: 0, since: cutTick, line: null, lineSince: -1, cutAt: evictTick },
          ];
        }

        const shown = sal.drawAt(world, tick);
        sal.root.updateMatrixWorld(true);
        const clipSteps = sal.clips.get(shown.now.name)?.steps;
        const row = shown.now.as === "PLAYS" ? salSipGlassRow(shown.now, clipSteps) : null;
        const isHeld = Boolean(row && shown.now.step > row.grab && shown.now.step < row.back);
        if (isHeld && row) {
          let gc = grabCache.get(shown.now.name);
          if (!gc) {
            grabSal.pose(shown.now.name, row.grab);
            grabSal.root.updateMatrixWorld(true);
            const gp = new THREE.Vector3();
            const gq = new THREE.Quaternion();
            grabSal.body.holds.L.getWorldPosition(gp);
            grabSal.body.holds.L.getWorldQuaternion(gq);
            gc = { p: gp, qInv: gq.clone().invert() };
            grabCache.set(shown.now.name, gc);
          }
          sal.body.holds.L.getWorldPosition(holdP);
          sal.body.holds.L.getWorldQuaternion(holdQ);
          curQ.copy(holdQ).multiply(gc.qInv);
          rel.copy(restP).sub(gc.p).applyQuaternion(curQ);
          curP.copy(holdP).add(rel);
        } else {
          curP.copy(restP);
          curQ.copy(restQ);
        }
        if (hasPrev) {
          const mm = curP.distanceTo(prevP) * 1000;
          const deg = (prevQ.angleTo(curQ) * 180) / Math.PI;
          if (mm > maxMm) {
            maxMm = mm;
            maxMmTick = tick;
          }
          if (deg > maxDeg) {
            maxDeg = deg;
            maxDegTick = tick;
          }
        }
        prevP.copy(curP);
        prevQ.copy(curQ);
        hasPrev = true;
      }
      console.log(
        `MEASURED B1197(1) ${c.label}: maxGlassMm=${maxMm.toFixed(2)}mm@${maxMmTick}, maxGlassDeg=${maxDeg.toFixed(2)}deg@${maxDegTick}`,
      );
      expect(maxMm, `${c.label}: glass jump > 60 mm at tick ${maxMmTick}`).toBeLessThanOrEqual(60);
      expect(maxDeg, `${c.label}: glass turn > 15 deg at tick ${maxDegTick}`).toBeLessThanOrEqual(15);
    });
  }
});
