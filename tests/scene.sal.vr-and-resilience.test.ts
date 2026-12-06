// Call 261: 360-Degree VR Skinned-Mesh Frustum-Culling & NaN/Infinity Input Resilience Audit.
// Verifies across both `film` and `rough` tiers:
//   1. 360-degree VR frustum-culling audit: 72 yaw/pitch camera headings (24 yaws x 3 pitches) across
//      rest and extreme animated poses (`deal`, `sip`, `fold`, `push the pot`, `puff his cigar`, `laugh`)
//      confirm every `SkinnedMesh`, morph-target head mesh, rigid dynamic mesh (eyes, cigar), and
//      smoke mesh has valid finite bounds or `frustumCulled = false` where deformation moves geometry
//      outside bind-pose bounds, with strictly 0 false frustum culls.
//   2. NaN / Infinity / out-of-range input resilience on `BuiltSal` and `Smoke`: adversarial `tick`,
//      `play.step`, `seed`, `gaze` targets, `viseme` weights, `mood`/expression weights, `eyes`/`head`/
//      `shoulders`/`breath`, unknown/corrupt action names (including prototype keys), and bad smoke
//      lighting/timing produce 0 NaN/Infinity propagation and recover cleanly to exact baseline on the
//      next valid tick.
//   3. NaN / Infinity / corrupt action resilience on `makeManSystem`: bad ticks, bad player hand/head
//      tracking, corrupt `s.action` / `s.inbox` / look vectors never throw or poison state/transforms
//      and self-heal on subsequent valid ticks.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Vec3, type World } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import type { Face } from "../src/faces/types";
import { builtSal } from "../src/scenes/sal/built";
import { builtPuffAt, lookWeight, rideWeight, seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { actFor, HOME_PERFORMANCE, performanceAt, playedFor } from "../src/scenes/sal/built/played";
import { boneNumbers, joinFromDisk, type FileSet } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { buildSmoke, smokeSeconds } from "../src/world/smoke";

type LightsNow = Parameters<ReturnType<typeof buildSmoke>["set"]>[0];

const TIERS: readonly FileSet[] = ["film", "rough"];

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

const makeFrame = (tick: number, tier: FileSet, seed = 2, shutter = 0): FrameInfo => ({
  tick,
  shutter,
  next: null,
  frame: tick,
  seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const lightsFull: LightsNow = {
  lamp: 1,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.3, 0],
};

const isFiniteVec3 = (v: readonly number[] | null | undefined): boolean =>
  !!v && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

const assertAllSalOutputsFinite = (
  man: BuiltSal,
  tip: THREE.Vector3 | null,
  label: string,
): void => {
  const maxShape = config.faces.checks.maxShapeValue;
  for (const b of man.bones) {
    expect(Number.isFinite(b.position.x), `${label} bone ${b.name} pos.x`).toBe(true);
    expect(Number.isFinite(b.position.y), `${label} bone ${b.name} pos.y`).toBe(true);
    expect(Number.isFinite(b.position.z), `${label} bone ${b.name} pos.z`).toBe(true);
    expect(Number.isFinite(b.quaternion.x), `${label} bone ${b.name} quat.x`).toBe(true);
    expect(Number.isFinite(b.quaternion.y), `${label} bone ${b.name} quat.y`).toBe(true);
    expect(Number.isFinite(b.quaternion.z), `${label} bone ${b.name} quat.z`).toBe(true);
    expect(Number.isFinite(b.quaternion.w), `${label} bone ${b.name} quat.w`).toBe(true);
    expect(Math.abs(b.quaternion.length() - 1), `${label} bone ${b.name} unit quat`).toBeLessThan(1e-3);
    expect(Number.isFinite(b.scale.x), `${label} bone ${b.name} scale.x`).toBe(true);
    expect(Number.isFinite(b.scale.y), `${label} bone ${b.name} scale.y`).toBe(true);
    expect(Number.isFinite(b.scale.z), `${label} bone ${b.name} scale.z`).toBe(true);
  }
  for (const { mesh } of man.head.skins) {
    const inf = mesh.morphTargetInfluences ?? [];
    for (let i = 0; i < inf.length; i++) {
      const v = inf[i]!;
      expect(Number.isFinite(v), `${label} morph[${i}] finite`).toBe(true);
      expect(v, `${label} morph[${i}] >= 0`).toBeGreaterThanOrEqual(0);
      expect(v, `${label} morph[${i}] <= maxShape`).toBeLessThanOrEqual(maxShape + 1e-6);
    }
  }
  for (const side of ["left", "right"] as const) {
    const eye = man.head.eyes[side];
    if (!eye) continue;
    expect(Number.isFinite(eye.quaternion.x), `${label} eye.${side} quat.x`).toBe(true);
    expect(Number.isFinite(eye.quaternion.y), `${label} eye.${side} quat.y`).toBe(true);
    expect(Number.isFinite(eye.quaternion.z), `${label} eye.${side} quat.z`).toBe(true);
    expect(Number.isFinite(eye.quaternion.w), `${label} eye.${side} quat.w`).toBe(true);
    expect(Math.abs(eye.quaternion.length() - 1), `${label} eye.${side} unit quat`).toBeLessThan(1e-3);
  }
  if (man.head.own) {
    const n = man.head.own.node;
    expect(Number.isFinite(n.position.x) && Number.isFinite(n.position.y) && Number.isFinite(n.position.z), `${label} cigar pos`).toBe(true);
    expect(Number.isFinite(n.quaternion.x) && Number.isFinite(n.quaternion.y) && Number.isFinite(n.quaternion.z) && Number.isFinite(n.quaternion.w), `${label} cigar quat`).toBe(true);
    expect(Number.isFinite(n.scale.x) && Number.isFinite(n.scale.y) && Number.isFinite(n.scale.z), `${label} cigar scale`).toBe(true);
    if (tip) {
      const worldTip = cigarTipNow(man.head, tip);
      expect(isFiniteVec3(worldTip), `${label} cigarTipNow`).toBe(true);
    }
    n.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.emissive) {
          expect(Number.isFinite(std.emissive.r) && Number.isFinite(std.emissive.g) && Number.isFinite(std.emissive.b), `${label} ember emissive`).toBe(true);
          expect(Number.isFinite(std.emissiveIntensity), `${label} ember emissiveIntensity`).toBe(true);
        }
      }
    });
  }
};

const assertSmokeFinite = (smoke: ReturnType<typeof buildSmoke>, label: string): void => {
  for (const name of ["world.smoke.sheets", "world.smoke.threads"] as const) {
    const mesh = smoke.group.getObjectByName(name) as THREE.Mesh;
    expect(mesh, `${label} ${name} exists`).toBeTruthy();
    const uniforms = (mesh.material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
    for (const [key, u] of Object.entries(uniforms)) {
      const val = u?.value;
      if (typeof val === "number") {
        expect(Number.isFinite(val), `${label} ${name}.uniforms.${key}`).toBe(true);
      } else if (val instanceof THREE.Vector3) {
        expect(Number.isFinite(val.x) && Number.isFinite(val.y) && Number.isFinite(val.z), `${label} ${name}.uniforms.${key}`).toBe(true);
      } else if (val instanceof THREE.Vector4) {
        expect(
          Number.isFinite(val.x) && Number.isFinite(val.y) && Number.isFinite(val.z) && Number.isFinite(val.w),
          `${label} ${name}.uniforms.${key}`,
        ).toBe(true);
      } else if (val instanceof THREE.Color) {
        expect(Number.isFinite(val.r) && Number.isFinite(val.g) && Number.isFinite(val.b), `${label} ${name}.uniforms.${key}`).toBe(true);
      }
    }
  }
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const startAttr = threads.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  for (let i = 0; i < startAttr.count; i++) {
    expect(
      Number.isFinite(startAttr.getX(i)) && Number.isFinite(startAttr.getY(i)) && Number.isFinite(startAttr.getZ(i)),
      `${label} aStart[${i}]`,
    ).toBe(true);
  }
};

describe("Call 261: 360-Degree VR Skinned-Mesh Frustum-Culling & NaN/Infinity Input Resilience Audit", () => {
  it("passes 360-degree VR frustum-culling audit across 72 yaw/pitch headings and rest + 6 extreme poses on film and rough", async () => {
    await withPublicMen(async () => {
      const poses: readonly { label: string; clip: string; step: number }[] = [
        { label: "rest", clip: HOME_PERFORMANCE, step: 0 },
        { label: "deal", clip: "sal.action.deal.1", step: 15 },
        { label: "sip", clip: "sal.action.sip.3", step: 16 },
        { label: "fold", clip: "sal.action.fold.1", step: 10 },
        { label: "push the pot", clip: "sal.action.push-the-pot.1", step: 12 },
        { label: "puff his cigar", clip: "sal.action.idle-at-the-table.4", step: 16 },
        { label: "laugh", clip: "sal.action.laugh.1", step: 10 },
      ];

      // 24 yaw angles (0..345 deg in 15 deg steps) x 3 pitch angles (-25, 0, +25 deg) = 72 VR headings
      const yaws = Array.from({ length: 24 }, (_, i) => (i * 15 * Math.PI) / 180);
      const pitches = [(-25 * Math.PI) / 180, 0, (25 * Math.PI) / 180];
      expect(yaws.length * pitches.length).toBe(72);

      for (const tier of TIERS) {
        const man = await joinFromDisk(tier);
        seatSal(man, config);
        const scene = new THREE.Scene();
        scene.add(man.root);
        const smoke = buildSmoke(scene, tier, [0, 0, 0], [0, 1.8, -1.8]);
        const tip = cigarTipOf(man.head);
        const world = emptyWorld(config, 2);

        // 1. Structural frustum-culling invariants on all meshes (body, head, eyes, cigar, smoke)
        let skinnedCount = 0;
        let morphCount = 0;
        let rigidCount = 0;
        const rigidMeshes: THREE.Mesh[] = [];

        man.root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const isSkinned = !!(mesh as THREE.SkinnedMesh).isSkinnedMesh;
          const hasMorphs = !!(mesh.morphTargetInfluences && mesh.morphTargetInfluences.length > 0);
          if (isSkinned) {
            skinnedCount++;
            expect(mesh.frustumCulled, `${tier} SkinnedMesh ${mesh.name} must disable bind-pose frustum culling`).toBe(false);
          } else if (hasMorphs) {
            morphCount++;
            expect(mesh.frustumCulled, `${tier} morph-target Mesh ${mesh.name} must disable rest-pose frustum culling`).toBe(false);
          } else {
            rigidCount++;
            rigidMeshes.push(mesh);
            expect(mesh.geometry.boundingSphere, `${tier} rigid mesh ${mesh.name} has boundingSphere`).toBeTruthy();
            const bs = mesh.geometry.boundingSphere!;
            expect(Number.isFinite(bs.radius) && bs.radius > 0, `${tier} rigid mesh ${mesh.name} finite positive radius`).toBe(true);
            expect(
              Number.isFinite(bs.center.x) && Number.isFinite(bs.center.y) && Number.isFinite(bs.center.z),
              `${tier} rigid mesh ${mesh.name} finite center`,
            ).toBe(true);
          }
        });

        expect(skinnedCount, `${tier} skinned mesh count`).toBeGreaterThanOrEqual(tier === "rough" ? 2 : 10);
        expect(morphCount, `${tier} morph-target head mesh count`).toBeGreaterThanOrEqual(1);
        // B1220 (2): each eyeball is its own node that gaze turns, and the cigar is its own node carried by jaw clench.
        expect(rigidCount, `${tier} rigid eye+cigar mesh count`).toBeGreaterThanOrEqual(3);
        const eyeL = man.head.eyes.left;
        const eyeR = man.head.eyes.right;
        const cigarNode = man.head.own?.node ?? null;
        expect(eyeL, `${tier} left eyeball node`).toBeTruthy();
        expect(eyeR, `${tier} right eyeball node`).toBeTruthy();
        expect(cigarNode, `${tier} cigar node`).toBeTruthy();
        expect(eyeL, `${tier} distinct eyeballs`).not.toBe(eyeR);
        expect(cigarNode, `${tier} cigar distinct from eyes`).not.toBe(eyeL);
        expect(cigarNode, `${tier} cigar distinct from eyes`).not.toBe(eyeR);
        const baseFace = structuredClone(man.drawAt(world, 0).face);
        baseFace.head = { yaw: 0, pitch: 0, roll: 0 };
        baseFace.eyes = { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } };
        baseFace.shapes = {};
        man.drawAt(world, 0, { face: baseFace });
        man.root.updateMatrixWorld(true);
        const qL0 = eyeL!.quaternion.clone();
        const qR0 = eyeR!.quaternion.clone();
        const pC0 = new THREE.Vector3();
        cigarNode!.getWorldPosition(pC0);
        const gazeFace = structuredClone(baseFace);
        gazeFace.eyes = { left: { yaw: 0.25, pitch: 0.1 }, right: { yaw: 0.25, pitch: 0.1 } };
        man.drawAt(world, 0, { face: gazeFace });
        expect(qL0.angleTo(eyeL!.quaternion), `${tier} gaze turns left eyeball`).toBeGreaterThan(0.1);
        expect(qR0.angleTo(eyeR!.quaternion), `${tier} gaze turns right eyeball`).toBeGreaterThan(0.1);
        const clenchFace = structuredClone(baseFace);
        clenchFace.shapes = { jawOpen: 0.6, mouthClose: 0.5 };
        man.drawAt(world, 0, { face: clenchFace });
        man.root.updateMatrixWorld(true);
        const pC1 = new THREE.Vector3();
        cigarNode!.getWorldPosition(pC1);
        expect(pC0.distanceTo(pC1), `${tier} jaw clench carries cigar node`).toBeGreaterThan(0.001);

        const smokeSheets = smoke.group.getObjectByName("world.smoke.sheets") as THREE.Mesh;
        const smokeThreads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
        expect(smokeSheets.frustumCulled, `${tier} smoke sheets frustumCulled=false`).toBe(false);
        expect(smokeThreads.frustumCulled, `${tier} smoke threads frustumCulled=false`).toBe(false);

        // 2. 72-heading x 7-pose VR frustum-culling sweep around Sal's seat
        const camera = new THREE.PerspectiveCamera(100, 1.0, 0.05, 25);
        const frustum = new THREE.Frustum();
        const projScreen = new THREE.Matrix4();
        const salPivot = new THREE.Vector3(man.root.position.x, 1.05, man.root.position.z);
        const radius = 1.45;
        const vWorld = new THREE.Vector3();

        let headingsChecked = 0;
        let falseCulls = 0;
        let visibleRigidChecks = 0;

        for (const p of poses) {
          expect(man.clips.has(p.clip), `${tier} clip ${p.clip} exists`).toBe(true);
          const clipStep = Math.min(p.step, (man.clips.get(p.clip)?.steps ?? 1) - 1);
          man.drawAt(world, clipStep * 4, { play: { name: p.clip, step: clipStep } });
          man.root.updateMatrixWorld(true);
          const liveTip = tip ? cigarTipNow(man.head, tip) : null;
          smoke.set(lightsFull, makeFrame(clipStep * 4, tier), config.clock.tickHz, liveTip);

          for (const yaw of yaws) {
            for (const pitch of pitches) {
              headingsChecked++;
              const cx = salPivot.x + Math.sin(yaw) * Math.cos(pitch) * radius;
              const cy = salPivot.y + Math.sin(pitch) * radius;
              const cz = salPivot.z + Math.cos(yaw) * Math.cos(pitch) * radius;
              camera.position.set(cx, cy, cz);
              // Offset look target slightly off-center so Sal's limbs/cigar/eyes also cross frustum edges
              camera.lookAt(salPivot.x + Math.cos(yaw) * 0.25, salPivot.y + 0.05, salPivot.z - Math.sin(yaw) * 0.25);
              camera.updateMatrixWorld(true);
              projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
              frustum.setFromProjectionMatrix(projScreen);

              for (const mesh of rigidMeshes) {
                if (!mesh.frustumCulled) continue;
                const pos = mesh.geometry.attributes.position!;
                const stride = Math.max(1, Math.floor(pos.count / 32));
                let anyVertInFrustum = false;
                for (let vi = 0; vi < pos.count; vi += stride) {
                  vWorld.fromBufferAttribute(pos, vi).applyMatrix4(mesh.matrixWorld);
                  if (frustum.containsPoint(vWorld)) {
                    anyVertInFrustum = true;
                    break;
                  }
                }
                if (anyVertInFrustum) {
                  visibleRigidChecks++;
                  if (!frustum.intersectsObject(mesh)) {
                    falseCulls++;
                  }
                }
              }
            }
          }
        }

        expect(headingsChecked).toBe(72 * poses.length);
        expect(visibleRigidChecks).toBeGreaterThan(0);
        expect(falseCulls, `${tier} false frustum culls across 72 VR headings x ${poses.length} poses`).toBe(0);
        console.log(
          `MEASURED Call 261 VR frustum audit (${tier}): headings=${headingsChecked} skinned=${skinnedCount} morph=${morphCount} rigid=${rigidCount} visibleRigidChecks=${visibleRigidChecks} falseCulls=${falseCulls}`,
        );

        smoke.dispose();
        man.dispose();
      }
    });
  }, 30000);

  it("resists NaN, Infinity, -Infinity, out-of-range gaze/visemes/mood/tick/action on BuiltSal & Smoke and recovers cleanly on next valid tick", async () => {
    await withPublicMen(async () => {
      const k = clockNumbers(config).tickHz / clockNumbers(config).puppetStepHz;
      const validTick = 120;

      for (const tier of TIERS) {
        const man = await joinFromDisk(tier);
        const baseline = await joinFromDisk(tier);
        seatSal(man, config);
        seatSal(baseline, config);
        const tip = cigarTipOf(man.head);
        const baseTip = cigarTipOf(baseline.head);

        const scene = new THREE.Scene();
        scene.add(man.root);
        const smoke = buildSmoke(scene, tier, [0, 0, 0], [0, 1.8, -1.8]);
        const baseScene = new THREE.Scene();
        baseScene.add(baseline.root);
        const baseSmoke = buildSmoke(baseScene, tier, [0, 0, 0], [0, 1.8, -1.8]);

        // Helper pure functions under NaN/Infinity/corrupt action names
        expect(builtPuffAt({ name: "sal.action.idle-at-the-table.1", step: Number.NaN, as: "PLAYS" })).toBe(0);
        expect(lookWeight(Number.NaN, { hand: "R", out: 5, back: 20, steps: 30 })).toBe(1);
        expect(rideWeight(Number.NaN, { hand: "R", out: 5, back: 20, steps: 30 })).toBe(0);
        for (const badAction of ["__unknown_action__", "", "toString", "constructor", "__proto__"]) {
          expect(playedFor(badAction, Number.NaN, man.names).name).toBeNull();
          expect(
            actFor({ action: badAction, actionSince: Number.NaN, lineId: "E8.06", lineSince: Number.NaN, lastLineId: null }, k, man.names),
          ).toBeNull();
        }
        expect(Number.isFinite(smokeSeconds(Number.NaN, Number.POSITIVE_INFINITY, 0))).toBe(true);
        expect(Number.isFinite(smokeSeconds(Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -60))).toBe(true);

        // 1. Adversarial tick / play.step / pose calls
        const badTicks = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -10000, 1e18, -1e18];
        for (const bt of badTicks) {
          const w = emptyWorld(config, 2);
          w.men.Sal.action = "deal";
          w.men.Sal.actionSince = 0;
          w.men.Sal.actionUntil = 200;
          man.pose("sal.action.deal.1", bt);
          man.pose("__nonexistent_clip__", bt);
          man.drawAt(w, bt);
          assertAllSalOutputsFinite(man, tip, `${tier} badTick=${bt}`);
          man.drawAt(w, bt, { play: { name: "sal.action.sip.3", step: bt } });
          assertAllSalOutputsFinite(man, tip, `${tier} badPlayStep=${bt}`);
        }

        // 2. Adversarial world state: NaN/Inf gaze targets, seed, timestamps, befores, corrupt action names
        const corruptActions = ["__corrupt_action__", "", "toString", "constructor", "__proto__", "sal.invalid.99"];
        for (const badAction of corruptActions) {
          const w = emptyWorld(config, Number.NaN);
          w.men.Sal.action = badAction;
          w.men.Sal.variant = Number.NaN;
          w.men.Sal.actionSince = Number.NaN;
          w.men.Sal.actionUntil = Number.POSITIVE_INFINITY;
          w.men.Sal.lookSince = Number.NEGATIVE_INFINITY;
          w.men.Sal.lookUntil = Number.NaN;
          w.men.Sal.lineSince = Number.NaN;
          w.men.Sal.lineUntil = Number.POSITIVE_INFINITY;
          w.men.Sal.startledAt = Number.NaN;
          w.men.Sal.lookPoint = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
          w.men.Sal.lookFromPoint = [Number.POSITIVE_INFINITY, Number.NaN, 1e308];
          w.men.Sal.lookFromEyes = [Number.NEGATIVE_INFINITY, Number.NaN, Number.NaN];
          w.men.Sal.lookFromShoulders = [Number.NaN, Number.NaN, Number.NaN];
          w.men.Sal.lookFromStand = [1e308, -1e308, Number.NaN];
          w.men.Sal.before = { action: badAction, variant: Number.POSITIVE_INFINITY, since: Number.NaN, line: null, lineSince: Number.NaN };
          w.men.Sal.befores = [w.men.Sal.before];
          const nowRes = performanceAt(w.men.Sal, Number.NaN, k, man.names);
          expect(Number.isFinite(nowRes.step)).toBe(true);
          man.drawAt(w, validTick);
          assertAllSalOutputsFinite(man, tip, `${tier} corruptWorld action=${badAction}`);
        }

        // 3. Adversarial viseme weights, mood/expression weights, eyes, head, shoulders, breath via o.face
        const cleanWorld = emptyWorld(config, 2);
        const seedFace = faceAt({
          man: "Sal",
          world: cleanWorld,
          tick: 0,
          config,
          performance: null,
          lastPerformance: null,
          seat: { eyes: [0, 1.2, 0.9], forward: [0, 0, -1], up: [0, 1, 0] },
          stepped: true,
          head: man.head.numbers,
        });
        const poisonedFace: Face = {
          ...seedFace,
          shapes: {
            ...seedFace.shapes,
            jawOpen: Number.NaN,
            mouthPucker: Number.POSITIVE_INFINITY,
            mouthFunnel: Number.NEGATIVE_INFINITY,
            mouthSmileLeft: 9999,
            mouthSmileRight: -9999,
            browInnerUp: Number.NaN,
            browDownLeft: Number.POSITIVE_INFINITY,
            cheekSquintLeft: Number.NEGATIVE_INFINITY,
            eyeBlinkLeft: Number.NaN,
            eyeBlinkRight: 500,
          },
          eyes: {
            left: { yaw: Number.NaN, pitch: Number.POSITIVE_INFINITY },
            right: { yaw: Number.NEGATIVE_INFINITY, pitch: Number.NaN },
          },
          head: { yaw: Number.NaN, pitch: Number.POSITIVE_INFINITY, roll: Number.NEGATIVE_INFINITY },
          shoulders: { yaw: Number.NaN },
          breath: { chest: Number.NaN, depth: Number.POSITIVE_INFINITY, beat: Number.NEGATIVE_INFINITY },
        };
        man.drawAt(cleanWorld, validTick, { play: { name: "sal.action.sip.3", step: 16 }, face: poisonedFace });
        assertAllSalOutputsFinite(man, tip, `${tier} poisonedFace`);

        // 4. Adversarial Smoke inputs: bad tick, shutter, tickHz, lights, bulb===pivot, bad cigarTip
        const badLights: readonly LightsNow[] = [
          { lamp: Number.NaN, neon: Number.POSITIVE_INFINITY, bulb: [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY], pivot: [0, Number.NaN, 0] },
          { lamp: -5, neon: Number.NEGATIVE_INFINITY, bulb: [0, 1.61, 0], pivot: [0, 1.61, 0] },
          { lamp: 1e308, neon: 1e308, bulb: [1e308, -1e308, 0], pivot: [0, 0, 0] },
        ];
        for (const bl of badLights) {
          for (const bt of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -9999, 1e308]) {
            smoke.set(bl, makeFrame(bt, tier, Number.NaN, Number.NaN), 0, [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]);
            assertSmokeFinite(smoke, `${tier} badSmoke tick=${bt}`);
            smoke.set(bl, makeFrame(bt, tier, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY), Number.NaN, [Number.NEGATIVE_INFINITY, 0, 0]);
            assertSmokeFinite(smoke, `${tier} badSmoke hz=NaN tick=${bt}`);
          }
        }

        // 5. Recovery on the very next valid tick matches fresh clean baseline identically
        const recoveryWorld = emptyWorld(config, 2);
        recoveryWorld.men.Sal.action = "deal";
        recoveryWorld.men.Sal.variant = 0;
        recoveryWorld.men.Sal.actionSince = 60;
        recoveryWorld.men.Sal.actionUntil = 300;
        man.drawAt(recoveryWorld, validTick);
        baseline.drawAt(recoveryWorld, validTick);
        assertAllSalOutputsFinite(man, tip, `${tier} recovery`);

        const recoveredBones = boneNumbers(man);
        const baselineBones = boneNumbers(baseline);
        expect(recoveredBones.length).toBe(baselineBones.length);
        let maxBoneDiff = 0;
        for (let i = 0; i < recoveredBones.length; i++) {
          const d = Math.abs(recoveredBones[i]! - baselineBones[i]!);
          if (d > maxBoneDiff) maxBoneDiff = d;
        }
        expect(maxBoneDiff, `${tier} bone recovery diff vs fresh baseline`).toBeLessThan(1e-6);

        const recTip = tip ? cigarTipNow(man.head, tip) : [0, 0, 0];
        const bTip = baseTip ? cigarTipNow(baseline.head, baseTip) : [0, 0, 0];
        const tipDiff = Math.hypot(recTip[0] - bTip[0], recTip[1] - bTip[1], recTip[2] - bTip[2]);
        expect(tipDiff, `${tier} cigar tip recovery diff`).toBeLessThan(1e-6);

        smoke.set(lightsFull, makeFrame(validTick, tier), config.clock.tickHz, recTip as [number, number, number]);
        baseSmoke.set(lightsFull, makeFrame(validTick, tier), config.clock.tickHz, bTip as [number, number, number]);
        assertSmokeFinite(smoke, `${tier} smoke recovery`);
        const smokeSheetsA = smoke.group.getObjectByName("world.smoke.sheets") as THREE.Mesh;
        const smokeSheetsB = baseSmoke.group.getObjectByName("world.smoke.sheets") as THREE.Mesh;
        const uTimeA = (smokeSheetsA.material as unknown as { uniforms: { uTime: { value: THREE.Vector4 } } }).uniforms.uTime.value;
        const uTimeB = (smokeSheetsB.material as unknown as { uniforms: { uTime: { value: THREE.Vector4 } } }).uniforms.uTime.value;
        const uTimeDiff = Math.hypot(uTimeA.x - uTimeB.x, uTimeA.y - uTimeB.y, uTimeA.z - uTimeB.z, uTimeA.w - uTimeB.w);
        expect(uTimeDiff, `${tier} smoke uTime recovery diff`).toBeLessThan(1e-6);

        console.log(
          `MEASURED Call 261 NaN/Inf resilience (${tier}): maxBoneRecoveryDiff=${maxBoneDiff.toExponential(2)} cigarTipDiff=${tipDiff.toExponential(2)}`,
        );

        smoke.dispose();
        baseSmoke.dispose();
        man.dispose();
        baseline.dispose();
      }
    });
  }, 30000);

  it("resists bad ticks, non-finite player gaze/hands, and corrupt actions in makeManSystem and self-heals on valid ticks (film & rough)", async () => {
    await withPublicMen(async () => {
      for (const tier of TIERS) {
        const root = new THREE.Group();
        const scene = new THREE.Scene();
        scene.add(root);
        const stage: Stage = {
          scene,
          root,
          camera: new THREE.PerspectiveCamera(60, 1, 0.1, 20),
          tier,
          standIn: () => {},
        };
        const ctx: Ctx = {
          config,
          clock: clockNumbers(config),
          random: createRandom(7),
        };
        let loadedMan: BuiltSal | null = null;
        const sys = makeManSystem(SAL, {
          drawer: builtSal({
            files: { body: "sal-body", head: "sal-head" },
            load: async () => {
              loadedMan = await joinFromDisk(tier);
              return loadedMan;
            },
          }),
        });
        const world: World = emptyWorld(config, 7);
        sys.init?.(world, ctx);
        await sys.build?.(stage, ctx);
        expect(loadedMan, `${tier} built Sal mounted`).toBeTruthy();
        const tip = cigarTipOf(loadedMan!.head);

        // Corrupt player tracking, state fields, inbox, and step with bad ticks
        world.hands.head.p = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY] as Vec3;
        world.hands.left.wrist.p = [Number.POSITIVE_INFINITY, Number.NaN, 0] as Vec3;
        world.hands.right.wrist.p = [0, Number.NEGATIVE_INFINITY, Number.NaN] as Vec3;
        world.men.Sal.action = "__corrupt_system_action__";
        world.men.Sal.actionSince = Number.NaN;
        world.men.Sal.actionUntil = Number.POSITIVE_INFINITY;
        world.men.Sal.lookSince = Number.NaN;
        world.men.Sal.lookUntil = Number.NaN;
        world.men.Sal.nextBusinessAt = Number.NaN;
        world.men.Sal.lookPoint = [Number.NaN, Number.NaN, Number.NaN];
        world.men.Sal.lookFromPoint = [Number.POSITIVE_INFINITY, 0, 0];
        world.men.Sal.lookFromEyes = [0, Number.NEGATIVE_INFINITY, 0];
        world.men.Sal.lookFromShoulders = [0, 0, Number.NaN];
        world.men.Sal.lookFromStand = [Number.NaN, Number.POSITIVE_INFINITY, 0];
        world.men.Sal.inbox.push({ action: "constructor", must: true });
        world.men.Sal.inbox.push({ action: "__unknown_react__" });

        const inputs = {} as Parameters<NonNullable<typeof sys.step>>[1];
        for (const badTick of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -4, 1e18]) {
          expect(() => sys.step?.(world, inputs, badTick, ctx)).not.toThrow();
          expect(() => sys.draw?.(world, makeFrame(badTick, tier, Number.NaN))).not.toThrow();
          assertAllSalOutputsFinite(loadedMan!, tip, `${tier} system badTick=${badTick}`);
        }

        // Restore valid player head/hands and run 24 valid ticks; verify complete self-healing
        world.hands.head.p = [0, 1.25, 0.9];
        world.hands.left.wrist.p = [-0.25, 0.88, 0.65];
        world.hands.right.wrist.p = [0.25, 0.88, 0.65];
        for (let t = 0; t < 24; t++) {
          world.tick = t;
          expect(() => sys.step?.(world, inputs, t, ctx)).not.toThrow();
          expect(() => sys.draw?.(world, makeFrame(t, tier, 7))).not.toThrow();
          assertAllSalOutputsFinite(loadedMan!, tip, `${tier} system recovery tick=${t}`);
        }

        const sal = world.men.Sal;
        expect(Number.isFinite(sal.actionSince) && Number.isFinite(sal.actionUntil)).toBe(true);
        expect(Number.isFinite(sal.lookSince) && Number.isFinite(sal.lookUntil)).toBe(true);
        expect(isFiniteVec3(sal.lookPoint)).toBe(true);
        expect(isFiniteVec3(sal.lookFromPoint)).toBe(true);
        expect(isFiniteVec3(sal.lookFromEyes)).toBe(true);
        expect(isFiniteVec3(sal.lookFromShoulders)).toBe(true);
        expect(isFiniteVec3(sal.head)).toBe(true);
        expect(isFiniteVec3(sal.mouth)).toBe(true);
        expect(isFiniteVec3(sal.handL)).toBe(true);
        expect(isFiniteVec3(sal.handR)).toBe(true);

        loadedMan!.dispose();
      }
    });
  }, 30000);
});
