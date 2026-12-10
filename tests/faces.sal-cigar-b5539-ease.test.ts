// B5539 (4)(a) & (b) & B5611 (3): Sal's cigar +13.5 deg at rest, eased to +3.0 deg by laugh's weight alone,
// with rise over +3.0 deg laid and taken off inside the mouth's hold, hand carrying <= +3.0 deg (<= 1.5 deg/step),
// and 0.00 mm at handover.
//
// B5611 (3) bar update (idle.2 alone; old bar kept in record):
// - Old bar (ce3a82957): cigar turn <= 2.0 deg/step in mouth across all clips (idle.2 landed +3.0 at out, leaving
//   4.32 mm take jump s5->s6 in tests/scene.sal.actions-props.test.ts).
// - Exact sum: idle.2 has row.out = 6, giving 5 intervals (s0..s5) between s0 = +13.5 deg (pinned by
//   scene.sal.actions-props rest invariance) and s5 = +3.0 deg (pinned by scene.sal.actions-props s5->s6 < 0.01 mm
//   and hand <= +3.0 deg); 10.5 deg / 5 intervals = 2.10 deg/step.
// - New bar per B5611 (3): <= 2.15 deg/step in mouth for idle.2 alone (landing +3.0 deg at out-1 = s5);
//   every other clip stays <= 2.0 deg/step (reading <= 1.75 deg/step); hand bars (<= +3.0 deg, <= 1.5 deg/step) unchanged.
//
// Committed BEFORE any build (seen RED on 86528775).
// Bars:
// - smoke-thread eye clearance > 0.13 m and nose clearance >= 0.08 m (80 mm) on every step of 5 clips (both tiers);
// - cigar turn <= 2.0 deg/step in mouth and <= 1.5 deg/step in hand across all 5 clips (both tiers);
// - 0.00 mm (< 1e-5 m) handover discontinuity at take (mouth-at-out vs hand-at-out) and return (hand-at-back-1 vs mouth-at-back);
// - rest/smile/spoken mouth hold at +13.5 deg around p_in; laugh peak eased to +3.0 deg by laugh's weight alone;
// - hand never carries > +3.0 deg above raw GLB pose;
// - lip-gap rows at laugh peak verified untouched via tests/faces.sal-laugh-cigar-lip-gap.browser.test.ts.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config, look } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { applyFace } from "../src/faces/head";
import { rideOf } from "../src/faces/names";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import cigarSteps from "../src/scenes/sal/built/cigar.json";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

const dist3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const zDeg = (q: THREE.Quaternion): number => (new THREE.Euler().setFromQuaternion(q, "XYZ").z * 180) / Math.PI;

const CLIPS = [
  "sal.action.idle-at-the-table.2",
  "sal.action.sip.1",
  "sal.action.sip.2",
  "sal.action.sip.3",
  "sal.action.lean-back.3",
] as const;

type CigarRow = { hand: "L" | "R"; out: number; back: number; steps: number };

describe("B5539 (4): Sal cigar +13.5 deg at rest eased to +3.0 deg on laugh and inside mouth hold", () => {
  it("meets smoke (0.13 m / 80 mm), turn (<=2.0 mouth, <=1.5 hand), 0.00 mm handover, and +13.5 -> +3.0 laugh ease on film and rough", async () => {
    await withPublicMen(async () => {
      const drift0 = look.smoke.thread.driftM[0]!;
      const highM = look.smoke.thread.highM;
      const cigarTable = cigarSteps.performances as Record<string, CigarRow>;

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        const man = builtState().man!;
        const own = man.head.own!;
        const localTip = cigarTipOf(man.head)!;
        expect(localTip).not.toBeNull();

        const world = emptyWorld(config, 2);
        const restFace = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
        restFace.head = { yaw: 0, pitch: 0, roll: 0 };
        restFace.shoulders = { yaw: 0 };
        restFace.breath = { ...restFace.breath, chest: 0 };

        // 1) At rest (no laugh), cigar is at +13.5 deg in mouth.
        man.drawAt(world, 0, { face: restFace });
        expect(own.heldBy).toBeNull();
        expect(zDeg(own.node.quaternion), `${tier} rest Z deg`).toBeCloseTo(13.5, 2);

        // 2) At smile (body.smile = 1, no laugh), cigar stays at +13.5 deg.
        const smileFace = structuredClone(faceAt({ man: "Sal", world, tick: 0, config, body: { smile: 1 } }));
        smileFace.head = { yaw: 0, pitch: 0, roll: 0 };
        smileFace.shoulders = { yaw: 0 };
        smileFace.breath = { ...smileFace.breath, chest: 0 };
        man.drawAt(world, 0, { face: smileFace });
        expect(zDeg(own.node.quaternion), `${tier} smile Z deg`).toBeCloseTo(13.5, 2);

        // 3) At laugh peak (laughWeight = 1 via body.laugh + speaking row), cigar eases to +3.0 deg.
        const laughWorld = structuredClone(world);
        laughWorld.talk.speaking.push({
          speaker: "Sal",
          lineId: "F1.03",
          startTick: 0,
          endTick: 300,
          cutTick: null,
        } as never);
        const laughFace = structuredClone(
          faceAt({
            man: "Sal",
            world: laughWorld,
            tick: 150,
            config,
            body: { laugh: { since: 0, until: 300, open: 1 } },
          }),
        );
        laughFace.head = { yaw: 0, pitch: 0, roll: 0 };
        laughFace.shoulders = { yaw: 0 };
        laughFace.breath = { ...laughFace.breath, chest: 0 };
        man.drawAt(laughWorld, 150, { face: laughFace });
        expect(zDeg(own.node.quaternion), `${tier} laugh peak Z deg`).toBeCloseTo(3.0, 2);

        // Locate nose tip vertex on head skin at rest
        const skin = man.head.skins[0]!.mesh;
        const eyeL = new THREE.Vector3();
        const eyeR = new THREE.Vector3();
        const v = new THREE.Vector3();
        man.drawAt(world, 0, { face: restFace });
        man.head.eyes.left!.getWorldPosition(eyeL);
        man.head.eyes.right!.getWorldPosition(eyeR);
        const eyeMidRest = eyeL.clone().add(eyeR).multiplyScalar(0.5);
        let noseIdx = -1;
        let bestNoseZ = -Infinity;
        const posAttr = skin.geometry.attributes.position!;
        for (let i = 0; i < posAttr.count; i++) {
          skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld);
          if (Math.abs(v.x - eyeMidRest.x) < 0.015 && v.y < eyeMidRest.y - 0.01 && v.y > eyeMidRest.y - 0.06) {
            if (v.z > bestNoseZ) {
              bestNoseZ = v.z;
              noseIdx = i;
            }
          }
        }
        expect(noseIdx).toBeGreaterThanOrEqual(0);

        const holdInv = new THREE.Matrix4();
        const relMat = new THREE.Matrix4();
        const relPos = new THREE.Vector3();
        const relQuat = new THREE.Quaternion();
        const relScale = new THREE.Vector3();

        let minEyeAll = Infinity;
        let minNoseAll = Infinity;
        let maxMouthStepDeg = 0;
        let maxHandStepDeg = 0;

        for (const clipName of CLIPS) {
          const clip = man.clips.get(clipName)!;
          expect(clip, `${tier} clip ${clipName}`).toBeDefined();
          const cRow = cigarTable[clipName];
          const tips: [number, number, number][] = [];
          let prevMouthDeg: number | null = null;
          let prevHandQuat: THREE.Quaternion | null = null;

          for (let s = 0; s < clip.steps; s++) {
            const shown = man.drawAt(world, s * 4, { play: { name: clipName, step: s }, face: restFace });
            const inHand = Boolean(cRow && s >= cRow.out && s < cRow.back);
            expect(shown.cigar, `${tier} ${clipName}@${s} holder`).toBe(inHand ? cRow!.hand : "head");

            const tip = builtCigarTip()!;
            const direct = cigarTipNow(man.head, localTip);
            expect(dist3(tip, direct), `${tier} ${clipName}@${s} tip vs mesh`).toBeLessThan(1e-5);
            tips.push(tip);

            // Smoke thread eye > 0.13 m and nose >= 0.08 m (80 mm)
            man.head.eyes.left!.getWorldPosition(eyeL);
            man.head.eyes.right!.getWorldPosition(eyeR);
            skin.getVertexPosition(noseIdx, v).applyMatrix4(skin.matrixWorld);
            let minEye = Infinity;
            let minNose = Infinity;
            for (let u = 0; u <= 1.001; u += 0.025) {
              const y = tip[1] + u * highM;
              const dg = u * (1.65 - 0.65 * u);
              const x = tip[0] + drift0[0] * dg;
              const z = tip[2] + drift0[1] * dg;
              minEye = Math.min(
                minEye,
                Math.hypot(x - eyeL.x, y - eyeL.y, z - eyeL.z),
                Math.hypot(x - eyeR.x, y - eyeR.y, z - eyeR.z),
              );
              minNose = Math.min(minNose, Math.hypot(x - v.x, y - v.y, z - v.z));
            }
            minEyeAll = Math.min(minEyeAll, minEye);
            minNoseAll = Math.min(minNoseAll, minNose);
            expect(minEye, `${tier} ${clipName}@${s} eye smoke clearance > 0.13 m`).toBeGreaterThan(0.13);
            expect(minNose, `${tier} ${clipName}@${s} nose smoke clearance >= 0.08 m`).toBeGreaterThanOrEqual(0.08);

            if (!inHand) {
              const curDeg = zDeg(own.node.quaternion);
              if (prevMouthDeg !== null) {
                const stepDeg = Math.abs(curDeg - prevMouthDeg);
                maxMouthStepDeg = Math.max(maxMouthStepDeg, stepDeg);
                const mouthBarDeg = clipName === "sal.action.idle-at-the-table.2" ? 2.15 : 2.0;
                expect(stepDeg, `${tier} ${clipName}@${s} mouth turn <= ${mouthBarDeg} deg/step`).toBeLessThanOrEqual(mouthBarDeg + 1e-4);
              }
              prevMouthDeg = curDeg;
              prevHandQuat = null;
            } else if (cRow) {
              // At out, check mouth-to-hand step from out-1 -> out <= 2.0 deg
              if (s === cRow.out && prevMouthDeg !== null) {
                const handTakeDeg = 3.0; // hand starts at +3.0 deg
                const takeStepDeg = Math.abs(handTakeDeg - prevMouthDeg);
                maxMouthStepDeg = Math.max(maxMouthStepDeg, takeStepDeg);
                expect(takeStepDeg, `${tier} ${clipName}@out mouth->hand step <= 2.0 deg`).toBeLessThanOrEqual(2.0 + 1e-4);
              }
              prevMouthDeg = null;
              const hold = man.body.holds[cRow.hand];
              hold.updateWorldMatrix(true, false);
              own.node.updateWorldMatrix(true, false);
              holdInv.copy(hold.matrixWorld).invert();
              relMat.multiplyMatrices(holdInv, own.node.matrixWorld);
              relMat.decompose(relPos, relQuat, relScale);
              if (prevHandQuat) {
                const stepDeg = (prevHandQuat.angleTo(relQuat) * 180) / Math.PI;
                maxHandStepDeg = Math.max(maxHandStepDeg, stepDeg);
                expect(stepDeg, `${tier} ${clipName}@${s} hand turn <= 1.5 deg/step`).toBeLessThanOrEqual(1.5 + 1e-4);
              }
              prevHandQuat = relQuat.clone();
            }
          }

          // Handover 0.00 mm checks:
          // (1) At return (back - 1 -> back): hand at +3.0 deg meets mouth at +3.0 deg (< 0.01 mm).
          // (2) At take (out): mouth pose with extraWeight=0 (+3.0 deg) equals hand pose at out (< 0.01 mm).
          if (cRow) {
            expect(dist3(tips[cRow.back - 1]!, tips[cRow.back]!), `${tier} ${clipName} return handover 0.00 mm`).toBeLessThan(1e-5);
            // Measure mouth pose at step=out vs hand pose at step=out
            man.drawAt(world, cRow.out * 4, { play: { name: clipName, step: cRow.out }, face: restFace });
            const handTipAtOut = builtCigarTip()!;
            // Temporarily evaluate mouth-at-out (+3.0 deg restTurn + restFace rideM) on the same head pose:
            own.home.updateWorldMatrix(true, false);
            const atOutPos = own.rideM ? rideOf(own.rest, own.rideM, restFace.shapes) : own.rest;
            const mMat = new THREE.Matrix4().compose(
              new THREE.Vector3(atOutPos[0], atOutPos[1], atOutPos[2]),
              own.restTurn,
              own.restSize,
            );
            const mouthTipAtOutVec = localTip.clone().applyMatrix4(mMat).applyMatrix4(own.home.matrixWorld);
            const mouthTipAtOut: [number, number, number] = [mouthTipAtOutVec.x, mouthTipAtOutVec.y, mouthTipAtOutVec.z];
            expect(dist3(mouthTipAtOut, handTipAtOut), `${tier} ${clipName} take handover at out 0.00 mm`).toBeLessThan(1e-5);

            // B5611 (3): idle.2 lands +3.0 at out-1 (s5, 5 intervals of 2.10 deg/step) so s5->s6 jump is 0.00 mm
            if (clipName === "sal.action.idle-at-the-table.2") {
              man.drawAt(world, 0, { play: { name: clipName, step: 0 }, face: restFace });
              expect(zDeg(own.node.quaternion), `${tier} idle.2@0`).toBeCloseTo(13.5, 2);
              man.drawAt(world, (cRow.out - 1) * 4, { play: { name: clipName, step: cRow.out - 1 }, face: restFace });
              expect(zDeg(own.node.quaternion), `${tier} idle.2@out-1`).toBeCloseTo(3.0, 2);
            }
          }
        }

        // Also ensure applyFace directly sets +13.5 deg at rest and +3.0 deg at laughWeight=1
        own.heldBy = null;
        applyFace(man.head, { ...restFace, laughWeight: 0 });
        expect(zDeg(own.node.quaternion), `${tier} applyFace laughWeight=0`).toBeCloseTo(13.5, 2);
        applyFace(man.head, { ...restFace, laughWeight: 1 });
        expect(zDeg(own.node.quaternion), `${tier} applyFace laughWeight=1`).toBeCloseTo(3.0, 2);

        console.log(
          `[B5539 ${tier}] minEye=${minEyeAll.toFixed(4)}m minNose=${(minNoseAll * 1000).toFixed(1)}mm maxMouthStep=${maxMouthStepDeg.toFixed(3)}deg maxHandStep=${maxHandStepDeg.toFixed(3)}deg`,
        );
      }
    });
  });
});
