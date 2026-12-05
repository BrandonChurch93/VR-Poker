// B707 + B703 (2): Sal's sip look-ease (head/neck/shoulders eased out over grab-6..grab, nil grab..back,
// eased in over back..back+6; eyes keep their share), cut-sip carry-home in hand, and <= 0.30 rad/step
// head-turn cap across three whole nights (seeds 1987, 2, 3) with Sal and the table drawn.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { clockNumbers } from "../src/core/config";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { seatSal, SIP_LOOK_EASE_STEPS, sipLookWeight, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { placeOf, TABLE } from "../src/scenes/table/layout";
import { kindOf } from "../src/scenes/table/kinds";
import { system as tableSystem } from "../src/scenes/table";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { createRandom } from "../src/core/random";
import { faceAt } from "../src/faces/face";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);

const GLASS_ROWS = glassSteps.performances as Readonly<
  Record<string, { grab: number; back: number; steps: number }>
>;

const frameAt = (tick: number): FrameInfo => ({
  tick,
  dt: 1 / config.clock.tickHz,
  tier: "rough",
  view: "seat",
  camera: { position: [0, 1.35, 1.05], target: [0, 1.0, -0.45] },
  vr: false,
  sizes: { width: 640, height: 360 },
} as unknown as FrameInfo);

describe("B707 + B703 (2): Sal sip look-ease, cut-sip carry-home, and <= 0.30 rad head turn", () => {
  built("eases look out over grab-6..grab, holds nil on grab..back, eases in over back..back+6, and keeps eyes on target", async () => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
    const w = emptyWorld(config, 2);
    const wide = structuredClone(faceAt({ man: "Sal", world: w, tick: 0, config }));
    wide.head = { yaw: (28 * Math.PI) / 180, pitch: (14 * Math.PI) / 180, roll: 0 };
    wide.shoulders = { yaw: (12 * Math.PI) / 180 };

    for (const [name, row] of Object.entries(GLASS_ROWS)) {
      expect(sipLookWeight(row.grab - SIP_LOOK_EASE_STEPS, row)).toBe(1);
      expect(sipLookWeight(row.grab - 3, row)).toBeGreaterThan(0);
      expect(sipLookWeight(row.grab - 3, row)).toBeLessThan(1);
      for (let s = row.grab; s <= row.back; s++) {
        expect(sipLookWeight(s, row), `${name}@${s}`).toBe(0);
      }
      expect(sipLookWeight(row.back + 3, row)).toBeGreaterThan(0);
      expect(sipLookWeight(row.back + 3, row)).toBeLessThan(1);
      expect(sipLookWeight(row.back + SIP_LOOK_EASE_STEPS, row)).toBe(1);

      const mid = Math.floor((row.grab + row.back) / 2);
      const shown = man.drawAt(w, 0, { play: { name, step: mid }, face: wide });
      expect(shown.look).toBe(0);
      expect(Math.abs(shown.face.eyes.left.yaw)).toBeGreaterThan(0.1);
    }
    man.dispose();
  });

  for (const seed of [1987, 2, 3]) {
    built(
      `whole night seed ${seed} (Sal + table drawn): hold <= 5 mm / 1 deg, mouth <= 2 mm, cut speed <= whole sip, max head step <= 0.30 rad`,
      async () => {
        const man: BuiltSal = await joinFromDisk("rough");
        seatSal(man, config);
        const clipMan: BuiltSal = await joinFromDisk("rough");
        seatSal(clipMan, config);

        const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
        const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const world = night.engine.world;

        // Draw table alongside Sal at sip ticks to confirm tableSystem.draw runs cleanly with Sal seated.
        const tableScene = new THREE.Scene();
        const tableRoot = new THREE.Group();
        tableScene.add(tableRoot);
        tableScene.add(man.root);
        const ctx: Ctx = { config, random: createRandom(seed), clock: clockNumbers(config) };
        const stage = {
          root: tableRoot,
          scene: tableScene,
          camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
          tier: "rough",
          standIn: (_id: string, o: THREE.Object3D) => o,
        } as Stage;
        await tableSystem.build!(stage, ctx);
        const gAt = placeOf("glass.Sal").at;
        const gKind = kindOf("glass");
        const coasterRest = new THREE.Vector3(gAt[0], TABLE.feltY + gKind.size[1] / 2, gAt[1]);

        const prevHeadQ = new THREE.Quaternion();
        const curHeadQ = new THREE.Quaternion();
        const drawnHoldP = new THREE.Vector3();
        const drawnHoldQ = new THREE.Quaternion();
        const clipHoldP = new THREE.Vector3();
        const clipHoldQ = new THREE.Quaternion();
        const drawnMouth = new THREE.Vector3();
        const clipMouth = new THREE.Vector3();
        const prevGlassP = new THREE.Vector3();
        const curGlassP = new THREE.Vector3();

        let hasPrevHead = false;
        let hasPrevGlass = false;
        let maxHeadRad = 0;
        let maxHoldMm = 0;
        let maxHoldDeg = 0;
        let maxMouthMm = 0;
        let maxWholeSipStepMm = 0;
        let maxCutStepMm = 0;
        let holdSamples = 0;
        let boundarySamples = 0;
        let cutHoldSamples = 0;
        let tableDraws = 0;

        while (!world.game.over && world.tick < 400_000) {
          night.engine.step(k);
          const shown = man.drawAt(world, world.tick);
          man.root.updateMatrixWorld(true);
          man.head.root.getWorldQuaternion(curHeadQ);

          if (hasPrevHead) {
            const ang = prevHeadQ.angleTo(curHeadQ);
            if (ang > maxHeadRad) maxHeadRad = ang;
          }
          prevHeadQ.copy(curHeadQ);
          hasPrevHead = true;

          const row = shown.now.as === "PLAYS" ? GLASS_ROWS[shown.now.name] : undefined;
          const isHeld = Boolean(row && shown.now.step > row.grab && shown.now.step < row.back);
          const isBoundary = Boolean(row && (shown.now.step === row.grab || shown.now.step === row.back));
          const isCut = isHeld && world.men.Sal.action !== "sip";

          if (isHeld || isBoundary) {
            man.body.holds.L.getWorldPosition(drawnHoldP);
            man.body.holds.L.getWorldQuaternion(drawnHoldQ);
            clipMan.pose(shown.now.name, shown.now.step);
            clipMan.root.updateMatrixWorld(true);
            clipMan.body.holds.L.getWorldPosition(clipHoldP);
            clipMan.body.holds.L.getWorldQuaternion(clipHoldQ);

            const holdMm = drawnHoldP.distanceTo(clipHoldP) * 1000;
            const holdDeg = (drawnHoldQ.angleTo(clipHoldQ) * 180) / Math.PI;
            if (isBoundary) {
              boundarySamples++;
              if (holdMm > maxHoldMm) maxHoldMm = holdMm;
              if (holdDeg > maxHoldDeg) maxHoldDeg = holdDeg;
            }
            if (isHeld) {
              holdSamples++;
              if (isCut) cutHoldSamples++;
              // Compare mouth position (head.root + local mouth offset) against clip alone
              drawnMouth.set(0, -0.055, 0.085).applyMatrix4(man.head.root.matrixWorld);
              clipMouth.set(0, -0.055, 0.085).applyMatrix4(clipMan.head.root.matrixWorld);
              const mouthMm = drawnMouth.distanceTo(clipMouth) * 1000;
              if (mouthMm > maxMouthMm) maxMouthMm = mouthMm;
            }
            // Exercise tableSystem.draw on first 10 sip boundary/cut ticks to verify table integration
            if (tableDraws < 10) {
              tableSystem.draw!(world, frameAt(world.tick));
              tableDraws++;
            }
          }

          // Glass world position driven by shown.now (matches carryGlass contract)
          if (isHeld) {
            man.body.holds.L.getWorldPosition(curGlassP);
          } else {
            curGlassP.copy(coasterRest);
          }
          if (hasPrevGlass) {
            const stepMm = prevGlassP.distanceTo(curGlassP) * 1000;
            if (isCut) {
              if (stepMm > maxCutStepMm) maxCutStepMm = stepMm;
            } else if (isHeld) {
              if (stepMm > maxWholeSipStepMm) maxWholeSipStepMm = stepMm;
            }
          }
          prevGlassP.copy(curGlassP);
          hasPrevGlass = true;
        }

        console.log(
          `MEASURED seed=${seed}: maxHeadRad=${maxHeadRad.toFixed(4)} maxHoldMm=${maxHoldMm.toFixed(3)} maxHoldDeg=${maxHoldDeg.toFixed(3)} maxMouthMm=${maxMouthMm.toFixed(3)} maxCutStepMm=${maxCutStepMm.toFixed(2)} maxWholeSipStepMm=${maxWholeSipStepMm.toFixed(2)} (hold=${holdSamples} boundary=${boundarySamples} cut=${cutHoldSamples})`,
        );

        expect(maxHeadRad, `seed ${seed} max head turn per step (rad)`).toBeLessThanOrEqual(0.3);
        expect(maxHoldMm, `seed ${seed} max pick-up/set-down hold pos error (mm)`).toBeLessThanOrEqual(5);
        expect(maxHoldDeg, `seed ${seed} max pick-up/set-down hold angle error (deg)`).toBeLessThanOrEqual(1);
        expect(maxMouthMm, `seed ${seed} max held-step mouth pos error (mm)`).toBeLessThanOrEqual(2);
        if (cutHoldSamples > 0 && maxWholeSipStepMm > 0) {
          expect(maxCutStepMm, `seed ${seed} cut glass step <= fastest whole-sip tick`).toBeLessThanOrEqual(
            maxWholeSipStepMm + 1e-6,
          );
        }

        man.dispose();
        clipMan.dispose();
      },
      60_000,
    );
  }
});
