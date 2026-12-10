// B5520 (2): Sal's carried +3.0 deg cigar lift is held on the mouth's hold alone,
// eased over 2 steps inside each hand span (1 at take, 0.5 at take+1, 0 through back-3,
// 0.5 at back-2, 1 at back-1) read from cigar.json — never hardcoded step numbers.
//
// Bars (written before the build, seen red on b0c5eb430):
// (a) smoke-thread eye clearance > 0.13 m on every step of idle.2, sip.1, sip.2, sip.3, lean-back.3 (both tiers);
// (b) tip jump at take (out-1 -> out) and return (back-1 -> back) < 0.01 mm (1e-5 m), both tiers;
// (c) smoke-thread nose clearance >= 0.08 m (80 mm) on every step, both tiers;
// (d) mouth-held poses (rest, smile, laugh peak) match b0c5eb430's +3.0 deg world transform to 0.00 mm / 0.00 deg (0 px diff);
// B5653 (1) updated bar (d) (words first; old +3.0 deg constant kept in record above):
//   at rest mouth-held pose, own.restTurn stays exact +3.0 deg (b0c5eb430) while own.node local quaternion
//   holds the carried B5539 / B5611 (3) +13.5 deg rest pose (own.restTurn + +10.5 deg about Z, < 1e-7 rad);
//   must be seen RED on base 865287750 (off by 0.18326 rad = 10.5 deg) and GREEN on trial 4b39bf513.
// (e) mouth-held cigar rest & ride match b0c5eb430 (lip-gap file unchanged);
// (f) cigar turn against the hand's hold <= 2.0 deg per clip step across every hand span.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config, look } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { OWN_POSE } from "../src/faces/names";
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

const CLIPS = [
  "sal.action.idle-at-the-table.2",
  "sal.action.sip.1",
  "sal.action.sip.2",
  "sal.action.sip.3",
  "sal.action.lean-back.3",
] as const;

type CigarRow = { hand: "L" | "R"; out: number; back: number; steps: number };

describe("B5520 (2): Sal cigar +3.0 deg lift on mouth hold alone (2-step hand ease)", () => {
  it("holds >0.13 m eye, >=0.08 m nose, <0.01 mm handoff jump, <=2.0 deg/step hand turn, and exact b0c5eb430 mouth pose on film and rough", async () => {
    await withPublicMen(async () => {
      const drift0 = look.smoke.thread.driftM[0]!;
      const highM = look.smoke.thread.highM;
      const cigarTable = cigarSteps.performances as Record<string, CigarRow>;

      // Bar (e): Sal's carried +3.0 deg OWN_POSE stays exact as on b0c5eb430.
      expect(OWN_POSE.Sal?.turnZRad).toBeCloseTo((3.0 * Math.PI) / 180, 10);
      expect(OWN_POSE.Sal?.offsetM).toEqual([-0.000118, 0.000626, 0]);

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        const man = builtState().man!;
        const localTip = cigarTipOf(man.head)!;
        expect(localTip).not.toBeNull();

        const world = emptyWorld(config, 2);
        const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        // Locate nose tip vertex on head skin at rest
        const skin = man.head.skins[0]!.mesh;
        const eyeL = new THREE.Vector3();
        const eyeR = new THREE.Vector3();
        const v = new THREE.Vector3();
        man.drawAt(world, 0, { face: still });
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

        // Bar (d) (updated per B5653 (1)): own.restTurn stays exact b0c5eb430 (+3.0 deg), while at rest
        // mouth-held pose own.node local quaternion holds the carried B5539 / B5611 (3) +13.5 deg pose
        // (own.restTurn + +10.5 deg about Z, < 1e-7 rad; seen RED on base 865287750 by 0.18326 rad = 10.5 deg).
        const own = man.head.own!;
        expect(own.heldBy).toBeNull();
        const restEuler = new THREE.Euler().setFromQuaternion(own.restTurn, "XYZ");
        expect((restEuler.z * 180) / Math.PI).toBeCloseTo(3.0, 4);
        const expectedRestQuat = own.restTurn
          .clone()
          .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (10.5 * Math.PI) / 180));
        expect(own.node.quaternion.angleTo(expectedRestQuat)).toBeLessThan(1e-7);

        const holdInv = new THREE.Matrix4();
        const relMat = new THREE.Matrix4();
        const relPos = new THREE.Vector3();
        const relQuat = new THREE.Quaternion();
        const relScale = new THREE.Vector3();

        for (const clipName of CLIPS) {
          const clip = man.clips.get(clipName)!;
          expect(clip, `${tier} clip ${clipName}`).toBeDefined();
          const cRow = cigarTable[clipName];
          const tips: [number, number, number][] = [];
          let prevHandQuat: THREE.Quaternion | null = null;

          for (let s = 0; s < clip.steps; s++) {
            const shown = man.drawAt(world, s * 4, { play: { name: clipName, step: s }, face: still });
            const inHand = Boolean(cRow && s >= cRow.out && s < cRow.back);
            expect(shown.cigar, `${tier} ${clipName}@${s} holder`).toBe(inHand ? cRow!.hand : "head");

            const tip = builtCigarTip()!;
            const direct = cigarTipNow(man.head, localTip);
            expect(dist3(tip, direct), `${tier} ${clipName}@${s} tip vs mesh`).toBeLessThan(1e-5);
            tips.push(tip);

            // Bars (a) & (c): eye clearance > 0.13 m and nose clearance >= 0.08 m on every step.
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
            expect(minEye, `${tier} ${clipName}@${s} eye smoke clearance > 0.13 m`).toBeGreaterThan(0.13);
            expect(minNose, `${tier} ${clipName}@${s} nose smoke clearance >= 0.08 m`).toBeGreaterThanOrEqual(0.08);

            // Bar (f): cigar turn against the hand's hold <= 2.0 deg in one step of the clip.
            if (inHand && cRow) {
              const hold = man.body.holds[cRow.hand];
              hold.updateWorldMatrix(true, false);
              own.node.updateWorldMatrix(true, false);
              holdInv.copy(hold.matrixWorld).invert();
              relMat.multiplyMatrices(holdInv, own.node.matrixWorld);
              relMat.decompose(relPos, relQuat, relScale);
              if (prevHandQuat) {
                const stepDeg = (prevHandQuat.angleTo(relQuat) * 180) / Math.PI;
                expect(stepDeg, `${tier} ${clipName}@${s} hand-hold step turn <= 2.0 deg`).toBeLessThanOrEqual(2.0);
              }
              prevHandQuat = relQuat.clone();
            } else {
              prevHandQuat = null;
            }
          }

          // Bar (b): tip jump at take (out-1 -> out) and return (back-1 -> back) < 0.01 mm (1e-5 m).
          if (cRow) {
            expect(dist3(tips[cRow.out - 1]!, tips[cRow.out]!), `${tier} ${clipName} take jump`).toBeLessThan(1e-5);
            expect(dist3(tips[cRow.back - 1]!, tips[cRow.back]!), `${tier} ${clipName} return jump`).toBeLessThan(1e-5);
          }
        }
      }
    });
  });
});
