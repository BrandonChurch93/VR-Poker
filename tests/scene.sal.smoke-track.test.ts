// Call 252 (M160 Call 251 standing order): continuous `builtCigarTip()` and live smoke-thread
// tracking across every step of `sal.action.sip.3` (steps 0..41, covering hand-held take at s10
// and mouth return at s26) and `sal.action.lean-back.3` (steps 0..43, peak lean-back at s11),
// verifying 0.00 mm take/return discontinuity, zero smoke-origin lag, ashtray anchor stability,
// viewer-right drift, and eye/nose clearance on both film and rough tiers.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config, look } from "../src/core/config";
import { emptyWorld, type FrameInfo } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import salPlaces from "../src/scenes/sal/built/places.json";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { buildSmoke, type LightsNow } from "../src/world";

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

const frame = (tick: number, tier: "film" | "rough"): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: 0,
  seed: 2,
  tier,
  diagnostic: "none",
  captions: false,
});

const lightsNow: LightsNow = {
  lamp: 1,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.3, 0],
};

const dist3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const readStart = (smoke: ReturnType<typeof buildSmoke>, index: number): [number, number, number] => {
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const attr = threads.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  return [attr.getX(index), attr.getY(index), attr.getZ(index)];
};

describe("Call 252 (M160): Sal cigar-smoke continuity across sip.3 (0..41) and lean-back.3 (0..43)", () => {
  it("tracks builtCigarTip() with 0.00 mm take/return discontinuity, zero smoke lag, and eye/nose clearance on film and rough", async () => {
    await withPublicMen(async () => {
      const drift0 = look.smoke.thread.driftM[0]!;
      const highM = look.smoke.thread.highM;
      const ashtray1 = look.smoke.thread.starts[1]!;

      for (const tier of ["film", "rough"] as const) {
        const root = new THREE.Group();
        await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier),
        })(SAL, { tier, root } as never, { config } as never);

        expect(builtState().drawn).toBe("built");
        const man = builtState().man!;
        const localTip = cigarTipOf(man.head)!;
        expect(localTip).not.toBeNull();

        const world = emptyWorld(config, 2);
        const still = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
        still.head = { yaw: 0, pitch: 0, roll: 0 };
        still.shoulders = { yaw: 0 };
        still.breath = { ...still.breath, chest: 0 };

        const smoke = buildSmoke(new THREE.Group(), tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());
        const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
        const driftAttr = threads.geometry.getAttribute("aDrift") as THREE.InstancedBufferAttribute;
        expect(driftAttr.getX(0), `${tier} viewer-right drift`).toBeGreaterThan(0.15);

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

        // 1. sal.action.sip.3 (steps 0..41): cigar in mouth 0..9, in hand R 10..25, returned to mouth 26..41
        const sipClip = man.clips.get("sal.action.sip.3")!;
        expect(sipClip.steps).toBe(42);
        const sipTips: [number, number, number][] = [];

        for (let s = 0; s < sipClip.steps; s++) {
          const shown = man.drawAt(world, s * 4, { play: { name: "sal.action.sip.3", step: s }, face: still });
          const expectedCigar = s >= 10 && s < 26 ? "R" : "head";
          expect(shown.cigar, `${tier} sip.3@${s} cigar holder`).toBe(expectedCigar);

          const tip = builtCigarTip()!;
          const direct = cigarTipNow(man.head, localTip);
          expect(tip.every(Number.isFinite), `${tier} sip.3@${s} finite tip`).toBe(true);
          expect(dist3(tip, direct), `${tier} sip.3@${s} tip vs mesh`).toBeLessThan(1e-4);

          smoke.set(lightsNow, frame(100 + s * 4, tier), config.clock.tickHz, tip);
          expect(dist3(readStart(smoke, 0), tip), `${tier} sip.3@${s} smoke origin lag`).toBeLessThan(1e-5);
          expect(dist3(readStart(smoke, 1), ashtray1), `${tier} sip.3@${s} ashtray anchor`).toBeLessThan(1e-5);

          // Smoke centerline clears eyes and nose across every step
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
            minEye = Math.min(minEye, Math.hypot(x - eyeL.x, y - eyeL.y, z - eyeL.z), Math.hypot(x - eyeR.x, y - eyeR.y, z - eyeR.z));
            minNose = Math.min(minNose, Math.hypot(x - v.x, y - v.y, z - v.z));
          }
          expect(minEye, `${tier} sip.3@${s} eye clearance`).toBeGreaterThan(0.1);
          expect(minNose, `${tier} sip.3@${s} nose clearance`).toBeGreaterThan(0.08);
          sipTips.push(tip);
        }

        // 0.00 mm discontinuity at take (s9 -> s10) and return (s25 -> s26)
        expect(dist3(sipTips[9]!, sipTips[10]!), `${tier} sip.3 take jump (s9->s10)`).toBeLessThan(1e-5);
        expect(dist3(sipTips[25]!, sipTips[26]!), `${tier} sip.3 return jump (s25->s26)`).toBeLessThan(1e-5);
        // Starts and ends cleanly at rest cigar tip
        expect(dist3(sipTips[0]!, salPlaces.cigarTip), `${tier} sip.3@0 rest`).toBeLessThan(1e-3);
        expect(dist3(sipTips[41]!, salPlaces.cigarTip), `${tier} sip.3@41 rest`).toBeLessThan(1e-3);
        // Step 16 is clearly held away from mouth in right hand
        expect(dist3(sipTips[16]!, sipTips[0]!), `${tier} sip.3@16 hand excursion`).toBeGreaterThan(0.25);

        // 2. sal.action.lean-back.3 (steps 0..43): cigar stays in mouth throughout, peak lean-back at s11
        const leanClip = man.clips.get("sal.action.lean-back.3")!;
        expect(leanClip.steps).toBe(44);
        const leanTips: [number, number, number][] = [];

        for (let s = 0; s < leanClip.steps; s++) {
          const shown = man.drawAt(world, s * 4, { play: { name: "sal.action.lean-back.3", step: s }, face: still });
          expect(shown.cigar, `${tier} lean-back.3@${s} cigar holder`).toBe("head");

          const tip = builtCigarTip()!;
          const direct = cigarTipNow(man.head, localTip);
          expect(tip.every(Number.isFinite), `${tier} lean-back.3@${s} finite tip`).toBe(true);
          expect(dist3(tip, direct), `${tier} lean-back.3@${s} tip vs mesh`).toBeLessThan(1e-4);

          smoke.set(lightsNow, frame(400 + s * 4, tier), config.clock.tickHz, tip);
          expect(dist3(readStart(smoke, 0), tip), `${tier} lean-back.3@${s} smoke origin lag`).toBeLessThan(1e-5);
          expect(dist3(readStart(smoke, 1), ashtray1), `${tier} lean-back.3@${s} ashtray anchor`).toBeLessThan(1e-5);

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
            minEye = Math.min(minEye, Math.hypot(x - eyeL.x, y - eyeL.y, z - eyeL.z), Math.hypot(x - eyeR.x, y - eyeR.y, z - eyeR.z));
            minNose = Math.min(minNose, Math.hypot(x - v.x, y - v.y, z - v.z));
          }
          expect(minEye, `${tier} lean-back.3@${s} eye clearance`).toBeGreaterThan(0.1);
          expect(minNose, `${tier} lean-back.3@${s} nose clearance`).toBeGreaterThan(0.08);
          leanTips.push(tip);
        }

        // Peak lean-back at s11 moves cigar tip cleanly back (-Z) and up (+Y) from rest
        expect(leanTips[0]![2] - leanTips[11]![2], `${tier} lean-back.3@11 lean-back -Z`).toBeGreaterThan(0.12);
        expect(leanTips[11]![1] - leanTips[0]![1], `${tier} lean-back.3@11 rise +Y`).toBeGreaterThan(0.05);
        expect(dist3(leanTips[0]!, salPlaces.cigarTip), `${tier} lean-back.3@0 rest`).toBeLessThan(1e-3);
        expect(dist3(leanTips[43]!, salPlaces.cigarTip), `${tier} lean-back.3@43 rest`).toBeLessThan(1e-3);
      }
    });
  });

  it("maintains smooth take/return continuity on sip.3 under live faceAt (breathing + gaze)", async () => {
    await withPublicMen(async () => {
      const root = new THREE.Group();
      await builtSal({
        site: "/",
        files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
        load: () => joinFromDisk("film"),
      })(SAL, { tier: "film", root } as never, { config } as never);

      const man = builtState().man!;
      const world = emptyWorld(config, 2);

      // Evaluate s9->s10 (take) and s25->s26 (return) at the SAME tick so breath is held constant,
      // confirming LOOK_STILL + RIDE_IN_HAND preserve 0.00 mm handoff discontinuity under live faceAt.
      man.drawAt(world, 40, { play: { name: "sal.action.sip.3", step: 9 } });
      const tipTakeBefore = builtCigarTip()!;
      man.drawAt(world, 40, { play: { name: "sal.action.sip.3", step: 10 } });
      const tipTakeAfter = builtCigarTip()!;
      expect(dist3(tipTakeBefore, tipTakeAfter)).toBeLessThan(1e-4);

      man.drawAt(world, 104, { play: { name: "sal.action.sip.3", step: 25 } });
      const tipReturnBefore = builtCigarTip()!;
      man.drawAt(world, 104, { play: { name: "sal.action.sip.3", step: 26 } });
      const tipReturnAfter = builtCigarTip()!;
      expect(dist3(tipReturnBefore, tipReturnAfter)).toBeLessThan(1e-4);
    });
  });
});
