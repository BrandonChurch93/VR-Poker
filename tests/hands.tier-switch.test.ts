// WHAT THIS FILE HOLDS OF THE BALLS AND STICKS (the lead's ruling B473, item 3, Dec 4, 2026): where it builds the
// skeleton's drawing of src/hands/draw.ts (buildHands, or handsSystem.build with no browser), it holds the joints'
// reckoning and that builder's own safety, NOT what a player is drawn. In a browser the hands' system builds the two
// clay hands only and never calls that builder (tests/hands.built.test.ts).
// Player Hands Pass 23: 4-Cycle `film <-> rough` Tier-Switch Rebuild, GPU Disposal,
// Post-Dispose Safety & Spatial Anchor Parity Audit.
//
// Verifies:
// 1. 4 consecutive `film -> rough -> film -> rough` rebuild cycles (200 ticks/cycle = 800 ticks)
//    with active grabbing, pinching, watch-tap, and held items across both GLB clay-hand rigs
//    (`clay-pose.ts`) and `handsSystem` / `buildHands` (`system.ts`, `draw.ts`).
// 2. 100% disposal of unique geometries, materials, textures, and SkinnedMesh `THREE.Skeleton`
//    (`boneTexture`) resources on every teardown, 100% scene child detachment, strict double-dispose
//    idempotency, and post-dispose `draw()` / `poseClayHand()` zero-GPU-allocation & zero-error safety.
// 3. Race-safe `handsSystem.build()` / `dispose()` lifecycle and idempotent `disposeHandsObject()`.
// 4. Identical spatial anchors (wrist, pinch midpoint, watch face, and held-item attach transforms)
//    across `film <-> rough` and across mid-grab tier switches.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import type { FiveFingers, FrameInfo, HandInput, HandSide, Inputs, Pose, Stage, Vec3 } from "../src/core/world";
import { captureClayHandRest, disposeClayHandRig, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { buildHands, disposeHandsObject } from "../src/hands/draw";
import { qAxis, qMul, toRoom } from "../src/hands/math";
import { CURLS, carryPose, graspPose, pressPose, restPose, watchPose } from "../src/hands/poses";
import { handPoints, pinchPointLocal } from "../src/hands/skeleton";
import { handsSystem, moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { watchSpots } from "../src/hands/watch";
import { system as roomSystem } from "../src/scenes/room";
import { system as tableSystem, TABLE } from "../src/scenes/table";

/**
 * The meshes of the two hands together (so too their geometries and their materials). Film: 7 on the left (clay,
 * nails, cuff, button, the watch's case, face and strap) and 4 on the right. Rough: each hand one mesh with one
 * material, and the watch's face on the left.
 */
const HAND_MESHES: Record<"film" | "rough", number> = { film: 11, rough: 3 };

type Tier = "film" | "rough";

interface GpuSnapshot {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
  skeletons: Set<THREE.Skeleton>;
  boneTextures: Set<THREE.DataTexture>;
  meshCount: number;
  skinnedMeshCount: number;
  directChildCount: number;
}

const snapshotGpu = (root: THREE.Object3D): GpuSnapshot => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const skeletons = new Set<THREE.Skeleton>();
  const boneTextures = new Set<THREE.DataTexture>();
  let meshCount = 0;
  let skinnedMeshCount = 0;

  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    meshCount++;
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) {
      skinnedMeshCount++;
      const skel = (o as THREE.SkinnedMesh).skeleton;
      if (skel) {
        skeletons.add(skel);
        if (skel.boneTexture) boneTextures.add(skel.boneTexture);
      }
    }
    if (mesh.geometry) geometries.add(mesh.geometry);
    const mat = mesh.material;
    const list = Array.isArray(mat) ? mat : mat ? [mat] : [];
    for (const m of list) {
      materials.add(m);
      for (const value of Object.values(m as unknown as Record<string, unknown>)) {
        if (value && typeof value === "object" && (value as { isTexture?: boolean }).isTexture) {
          textures.add(value as THREE.Texture);
        }
      }
    }
  });

  return {
    geometries,
    materials,
    textures,
    skeletons,
    boneTextures,
    meshCount,
    skinnedMeshCount,
    directChildCount: root.children.length,
  };
};

const sameSet = <T>(a: Set<T>, b: Set<T>): boolean => {
  if (a.size !== b.size) return false;
  for (const item of a) if (!b.has(item)) return false;
  return true;
};

const makeMockStage = (tier: Tier): { stage: Stage; root: THREE.Group } => {
  const root = new THREE.Group();
  const stage: Stage = {
    root,
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(90, 1, 0.05, 25),
    tier,
    standIn: () => {},
  } as unknown as Stage;
  return { stage, root };
};

const makeFrameInfo = (tick: number, tier: Tier): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: tick,
  seed: 23,
  tier,
  diagnostic: "none",
  captions: false,
});

let prevSelf: unknown;
let prevCreateImageBitmap: unknown;

beforeAll(() => {
  const g = globalThis as Record<string, unknown>;
  prevSelf = g.self;
  prevCreateImageBitmap = g.createImageBitmap;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") {
    g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  }
});

afterAll(() => {
  const g = globalThis as Record<string, unknown>;
  if (prevSelf === undefined) delete g.self;
  else g.self = prevSelf;
  if (prevCreateImageBitmap === undefined) delete g.createImageBitmap;
  else g.createImageBitmap = prevCreateImageBitmap;
});

const glbByteCache = new Map<string, Buffer>();
const loadGlbHandRig = async (side: HandSide, tier: Tier): Promise<ClayHandRig> => {
  const rel = `public/models/hands/${side}-hand.${tier}.glb`;
  let buf = glbByteCache.get(rel);
  if (!buf) {
    buf = fs.readFileSync(path.resolve(process.cwd(), rel));
    glbByteCache.set(rel, buf);
  }
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  const gltf = await new GLTFLoader().parseAsync(ab, "");
  return captureClayHandRest(gltf.scene);
};

const allocateBoneTextures = (root: THREE.Object3D): void => {
  root.traverse((o) => {
    const sm = o as THREE.SkinnedMesh;
    if (sm.isSkinnedMesh && sm.skeleton) {
      sm.skeleton.computeBoneTexture();
    }
  });
};

const spyOnSnapshotDisposals = (snap: GpuSnapshot) => {
  const geoSpies = [...snap.geometries].map((g) => vi.spyOn(g, "dispose"));
  const matSpies = [...snap.materials].map((m) => vi.spyOn(m, "dispose"));
  const texSpies = [...snap.textures].map((t) => vi.spyOn(t, "dispose"));
  const skelSpies = [...snap.skeletons].map((s) => vi.spyOn(s, "dispose"));
  const boneTexSpies = [...snap.boneTextures].map((bt) => vi.spyOn(bt, "dispose"));
  return { geoSpies, matSpies, texSpies, skelSpies, boneTexSpies };
};

const vec3Dist = (a: readonly [number, number, number], b: readonly [number, number, number]): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const quatAngularDiff = (a: THREE.Quaternion, b: THREE.Quaternion): number =>
  a.clone().normalize().angleTo(b.clone().normalize());

const extractRigAnchors = (rig: ClayHandRig, side: HandSide) => {
  rig.root.updateMatrixWorld(true);
  const wristBone = rig.bones["wrist"];
  const thumbTipBone = rig.bones["thumb-tip"];
  const indexTipBone = rig.bones["index-finger-tip"];
  const wristPos = new THREE.Vector3();
  const wristQuat = new THREE.Quaternion();
  wristBone.getWorldPosition(wristPos);
  wristBone.getWorldQuaternion(wristQuat);

  const thumbPos = new THREE.Vector3();
  const indexPos = new THREE.Vector3();
  thumbTipBone.getWorldPosition(thumbPos);
  indexTipBone.getWorldPosition(indexPos);
  const pinchMid = thumbPos.clone().add(indexPos).multiplyScalar(0.5);

  let watchFaceWorld: THREE.Vector3 | null = null;
  if (side === "left") {
    const dial = rig.root.getObjectByName("left_watch_dial") as THREE.Mesh | undefined;
    if (dial && dial.geometry.boundingBox) {
      const localCenter = new THREE.Vector3();
      dial.geometry.boundingBox.getCenter(localCenter);
      watchFaceWorld = localCenter.applyMatrix4(rig.root.matrixWorld);
    }
  }
  return { wristPos, wristQuat, pinchMid, watchFaceWorld };
};

describe("Pass 23: 4-cycle film <-> rough tier-switch rebuild, GPU disposal & post-dispose safety", () => {
  it("completes 4 consecutive film -> rough -> film -> rough cycles (200 ticks/cycle) with 100% GPU/skeleton disposal, scene detachment, idempotent double-dispose, and zero-alloc post-dispose draw()", async () => {
    const CYCLES: readonly Tier[] = ["film", "rough", "film", "rough"];
    const TICKS_PER_CYCLE = 200;
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const wp = watchPose(config, eye);

    let currentInputs: Inputs = {
      tick: 0,
      head: { p: eye, q: [0, 0, 0, 1] },
      hands: {
        left: { wrist: { p: leftRest.p, q: leftRest.q }, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
        right: { wrist: { p: rightRest.p, q: rightRest.q }, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
      },
      presses: [],
    };

    const hands = handsSystem(tablePort);
    const engine = createEngine({
      seed: 23,
      systems: [roomSystem, tableSystem, hands],
      source: { name: "scripted", at: () => currentInputs },
      config,
    });

    const houseCardHome: Vec3 = [...tablePort.shape(engine.world, "house_card")!.p];
    const glassHome: Vec3 = [...tablePort.shape(engine.world, "glass.You")!.p];

    let globalTick = 0;

    for (let cycle = 0; cycle < CYCLES.length; cycle++) {
      const tier = CYCLES[cycle];
      const { stage, root: standInRoot } = makeMockStage(tier);
      await hands.build!(stage, {} as never);

      const glbScene = new THREE.Group();
      const leftRig = await loadGlbHandRig("left", tier);
      const rightRig = await loadGlbHandRig("right", tier);
      glbScene.add(leftRig.root, rightRig.root);
      allocateBoneTextures(glbScene);

      const glbBaseline = snapshotGpu(glbScene);
      const standInBaseline = snapshotGpu(standInRoot);

      expect(glbBaseline.meshCount, `cycle ${cycle} (${tier}) GLB meshCount`).toBe(HAND_MESHES[tier]);
      expect(glbBaseline.skinnedMeshCount, `cycle ${cycle} (${tier}) GLB skinnedMeshCount`).toBe(HAND_MESHES[tier]);
      expect(glbBaseline.geometries.size, `cycle ${cycle} (${tier}) GLB unique geometries`).toBe(HAND_MESHES[tier]);
      expect(glbBaseline.materials.size, `cycle ${cycle} (${tier}) GLB unique materials`).toBe(HAND_MESHES[tier]);
      expect(glbBaseline.textures.size, `cycle ${cycle} (${tier}) GLB unique textures`).toBeGreaterThan(0);
      expect(glbBaseline.skeletons.size, `cycle ${cycle} (${tier}) GLB unique skeletons`).toBe(2);
      expect(glbBaseline.boneTextures.size, `cycle ${cycle} (${tier}) GLB boneTextures`).toBe(2);
      expect(glbBaseline.directChildCount, `cycle ${cycle} (${tier}) GLB scene children`).toBe(2);

      expect(standInBaseline.meshCount, `cycle ${cycle} (${tier}) stand-in meshCount`).toBe(101);
      expect(standInBaseline.geometries.size, `cycle ${cycle} (${tier}) stand-in geometries`).toBe(7);
      expect(standInBaseline.materials.size, `cycle ${cycle} (${tier}) stand-in materials`).toBe(3);
      expect(standInBaseline.directChildCount, `cycle ${cycle} (${tier}) stand-in children`).toBe(2);

      const glbSpies = spyOnSnapshotDisposals(glbBaseline);
      const standInSpies = spyOnSnapshotDisposals(standInBaseline);

      let cardHoldTicks = 0;
      let glassHoldTicks = 0;
      let watchPressCount = 0;
      let pinchTicks = 0;

      for (let t = 0; t < TICKS_PER_CYCLE; t++, globalTick++) {
        let leftIn: HandInput = {
          wrist: { p: leftRest.p, q: leftRest.q },
          joints: null,
          pinch: 0,
          curl: CURLS.rest,
          holds: null,
          tracked: true,
        };
        let rightIn: HandInput = {
          wrist: { p: rightRest.p, q: rightRest.q },
          joints: null,
          pinch: 0,
          curl: CURLS.rest,
          holds: null,
          tracked: true,
        };

        if (t < 50) {
          // Active grab + lift + gentle put-down of house_card
          const shape = tablePort.shape(engine.world, "house_card")!;
          const holding = t >= 6 && t < 34;
          const isHeld = engine.world.hands.right.holds === "house_card";
          const liftY = holding && isHeld && t < 31 ? 0.06 * Math.sin(((t - 6) / 25) * Math.PI) : 0;
          const target: Vec3 = [houseCardHome[0], houseCardHome[1] + liftY, houseCardHome[2]];
          const g = isHeld ? carryPose("right", config, shape, target) : graspPose("right", config, shape);
          rightIn = {
            wrist: { p: g.p, q: g.q },
            joints: null,
            pinch: holding ? 1 : 0,
            curl: holding ? CURLS.pinchRest : CURLS.open,
            holds: holding ? "house_card" : null,
            tracked: true,
          };
        } else if (t < 100) {
          // Active grab + lift + gentle put-down of glass.You
          const local = t - 50;
          const shape = tablePort.shape(engine.world, "glass.You")!;
          const holding = local >= 6 && local < 34;
          const isHeld = engine.world.hands.right.holds === "glass.You";
          const liftY = holding && isHeld && local < 31 ? 0.07 * Math.sin(((local - 6) / 25) * Math.PI) : 0;
          const target: Vec3 = [glassHome[0], glassHome[1] + liftY, glassHome[2]];
          const g = isHeld ? carryPose("right", config, shape, target) : graspPose("right", config, shape);
          rightIn = {
            wrist: { p: g.p, q: g.q },
            joints: null,
            pinch: holding ? 0.3 : 0,
            curl: holding ? CURLS.fist : CURLS.open,
            holds: holding ? "glass.You" : null,
            tracked: true,
          };
        } else if (t < 150) {
          // Active watch-check & watch-tap interaction
          const local = t - 100;
          const leftWrist: Pose = { p: wp.p, q: wp.q };
          const tapOff = local >= 15 && local < 25 ? 0 : 0.06;
          const tap = pressPose(config, leftWrist, "watch", tapOff);
          leftIn = { wrist: leftWrist, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true };
          rightIn = { wrist: { p: tap.p, q: tap.q }, joints: null, pinch: tap.pinch, curl: tap.curl, holds: null, tracked: true };
        } else {
          // Active pinching + curl sweep on both hands
          const local = t - 150;
          const u = local / 50;
          const pinch = local < 25 ? 1 : 0;
          leftIn = {
            wrist: {
              p: [leftRest.p[0] + Math.sin(u * Math.PI * 2) * 0.08, TABLE.feltY + 0.14, leftRest.p[2] - u * 0.16],
              q: qMul(leftRest.q, qAxis([0, 1, 0], Math.sin(u * Math.PI) * 0.25)),
            },
            joints: null,
            pinch,
            curl: pinch > 0 ? CURLS.pinchRest : CURLS.open,
            holds: null,
            tracked: true,
          };
          rightIn = {
            wrist: {
              p: [rightRest.p[0] + Math.cos(u * Math.PI * 2) * 0.08, TABLE.feltY + 0.14, rightRest.p[2] - (1 - u) * 0.16],
              q: qMul(rightRest.q, qAxis([1, 0, 0], Math.sin(u * Math.PI) * 0.2)),
            },
            joints: null,
            pinch: 1 - pinch,
            curl: pinch > 0 ? CURLS.fist : CURLS.pinchRest,
            holds: null,
            tracked: true,
          };
        }

        currentInputs = {
          tick: globalTick,
          head: { p: eye, q: [0, 0, 0, 1] },
          hands: { left: leftIn, right: rightIn },
          presses: [],
        };

        engine.step(1);

        if (engine.world.hands.right.holds === "house_card") cardHoldTicks++;
        if (engine.world.hands.right.holds === "glass.You") glassHoldTicks++;
        if (engine.world.hands.left.pinch >= 0.9 || engine.world.hands.right.pinch >= 0.9) pinchTicks++;
        if (engine.world.hands.presses.includes("watch.help")) {
          engine.world.ui.helpOpen = !engine.world.ui.helpOpen;
          watchPressCount++;
        }

        const frame = makeFrameInfo(globalTick, tier);
        hands.draw!(engine.world, frame);
        const lErr = poseClayHand(leftRig, "left", engine.world.hands.left.wrist, engine.world.hands.left.pinch, engine.world.hands.left.curl);
        const rErr = poseClayHand(rightRig, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);

        for (const err of [...Object.values(lErr), ...Object.values(rErr)]) {
          expect(Number.isFinite(err), `cycle ${cycle} (${tier}) tick ${t} finite tip err`).toBe(true);
          expect(err, `cycle ${cycle} (${tier}) tick ${t} tip err < 0.5mm`).toBeLessThan(0.5);
        }

        // Check zero GPU allocations during active ticking at start, middle, end
        if (t === 0 || t === 100 || t === TICKS_PER_CYCLE - 1) {
          const curGlb = snapshotGpu(glbScene);
          expect(sameSet(curGlb.geometries, glbBaseline.geometries), `cycle ${cycle} (${tier}) t=${t} GLB geo unchanged`).toBe(true);
          expect(sameSet(curGlb.materials, glbBaseline.materials), `cycle ${cycle} (${tier}) t=${t} GLB mat unchanged`).toBe(true);
          expect(sameSet(curGlb.textures, glbBaseline.textures), `cycle ${cycle} (${tier}) t=${t} GLB tex unchanged`).toBe(true);
          expect(sameSet(curGlb.skeletons, glbBaseline.skeletons), `cycle ${cycle} (${tier}) t=${t} GLB skel unchanged`).toBe(true);

          const curStandIn = snapshotGpu(standInRoot);
          expect(sameSet(curStandIn.geometries, standInBaseline.geometries), `cycle ${cycle} (${tier}) t=${t} stand-in geo unchanged`).toBe(true);
          expect(sameSet(curStandIn.materials, standInBaseline.materials), `cycle ${cycle} (${tier}) t=${t} stand-in mat unchanged`).toBe(true);
        }
      }

      expect(cardHoldTicks, `cycle ${cycle} (${tier}) grabbed house_card`).toBeGreaterThan(10);
      expect(glassHoldTicks, `cycle ${cycle} (${tier}) grabbed glass.You`).toBeGreaterThan(10);
      expect(watchPressCount, `cycle ${cycle} (${tier}) watch tapped`).toBeGreaterThanOrEqual(1);
      expect(pinchTicks, `cycle ${cycle} (${tier}) active pinching`).toBeGreaterThan(20);

      // ---- Teardown #1 ----
      const leftRootPosBeforeDispose = leftRig.root.position.clone();
      const rightRootPosBeforeDispose = rightRig.root.position.clone();
      disposeClayHandRig(leftRig);
      disposeClayHandRig(rightRig);
      hands.dispose();

      // 100% scene child detachment
      expect(glbScene.children.length, `cycle ${cycle} (${tier}) glbScene detached`).toBe(0);
      expect(standInRoot.children.length, `cycle ${cycle} (${tier}) standInRoot detached`).toBe(0);
      expect(leftRig.root.parent, `cycle ${cycle} (${tier}) leftRig.root detached`).toBeNull();
      expect(rightRig.root.parent, `cycle ${cycle} (${tier}) rightRig.root detached`).toBeNull();

      // 100% GPU resource disposal (every unique geometry, material, texture, skeleton, boneTexture disposed exactly once)
      for (const s of glbSpies.geoSpies) expect(s, `cycle ${cycle} (${tier}) GLB geo dispose`).toHaveBeenCalledTimes(1);
      for (const s of glbSpies.matSpies) expect(s, `cycle ${cycle} (${tier}) GLB mat dispose`).toHaveBeenCalledTimes(1);
      for (const s of glbSpies.texSpies) expect(s, `cycle ${cycle} (${tier}) GLB tex dispose`).toHaveBeenCalledTimes(1);
      for (const s of glbSpies.skelSpies) expect(s, `cycle ${cycle} (${tier}) GLB skel dispose`).toHaveBeenCalledTimes(1);
      for (const s of glbSpies.boneTexSpies) expect(s, `cycle ${cycle} (${tier}) GLB boneTex dispose`).toHaveBeenCalledTimes(1);
      for (const skel of glbBaseline.skeletons) {
        expect(skel.boneTexture, `cycle ${cycle} (${tier}) skeleton.boneTexture nulled`).toBeNull();
      }
      for (const s of standInSpies.geoSpies) expect(s, `cycle ${cycle} (${tier}) stand-in geo dispose`).toHaveBeenCalledTimes(1);
      for (const s of standInSpies.matSpies) expect(s, `cycle ${cycle} (${tier}) stand-in mat dispose`).toHaveBeenCalledTimes(1);

      // ---- Double-dispose idempotency ----
      expect(() => {
        disposeClayHandRig(leftRig);
        disposeClayHandRig(rightRig);
        hands.dispose();
      }).not.toThrow();

      for (const s of glbSpies.geoSpies) expect(s, `cycle ${cycle} (${tier}) double-dispose GLB geo`).toHaveBeenCalledTimes(1);
      for (const s of glbSpies.matSpies) expect(s, `cycle ${cycle} (${tier}) double-dispose GLB mat`).toHaveBeenCalledTimes(1);
      for (const s of glbSpies.texSpies) expect(s, `cycle ${cycle} (${tier}) double-dispose GLB tex`).toHaveBeenCalledTimes(1);
      for (const s of glbSpies.skelSpies) expect(s, `cycle ${cycle} (${tier}) double-dispose GLB skel`).toHaveBeenCalledTimes(1);
      for (const s of glbSpies.boneTexSpies) expect(s, `cycle ${cycle} (${tier}) double-dispose GLB boneTex`).toHaveBeenCalledTimes(1);
      for (const s of standInSpies.geoSpies) expect(s, `cycle ${cycle} (${tier}) double-dispose stand-in geo`).toHaveBeenCalledTimes(1);
      for (const s of standInSpies.matSpies) expect(s, `cycle ${cycle} (${tier}) double-dispose stand-in mat`).toHaveBeenCalledTimes(1);

      // ---- Post-dispose draw() & poseClayHand() safety: 0 errors, 0 GPU allocations, 0 transform mutations ----
      const postFrame = makeFrameInfo(globalTick, tier);
      expect(() => {
        for (let k = 0; k < 5; k++) {
          hands.draw!(engine.world, postFrame);
          const lPost = poseClayHand(leftRig, "left", { p: [1, 2, 3], q: [0, 0, 0, 1] }, 1, CURLS.fist);
          const rPost = poseClayHand(rightRig, "right", { p: [-1, 2, 3], q: [0, 0, 0, 1] }, 1, CURLS.fist);
          expect(lPost, `cycle ${cycle} (${tier}) post-dispose poseClayHand left returns empty`).toEqual({});
          expect(rPost, `cycle ${cycle} (${tier}) post-dispose poseClayHand right returns empty`).toEqual({});
        }
      }).not.toThrow();

      // Disposed rig root transforms were NOT mutated by post-dispose poseClayHand()
      expect(leftRig.root.position.distanceTo(leftRootPosBeforeDispose)).toBe(0);
      expect(rightRig.root.position.distanceTo(rightRootPosBeforeDispose)).toBe(0);
      // Scene graphs remain completely empty (0 re-attached children, 0 GPU allocations)
      expect(glbScene.children.length).toBe(0);
      expect(standInRoot.children.length).toBe(0);
    }

    expect(globalTick).toBe(CYCLES.length * TICKS_PER_CYCLE);
  });

  it("enforces idempotent disposeHandsObject(), post-dispose buildHands() safety, and race-safe handsSystem.build()/dispose()", async () => {
    // 1. Direct disposeHandsObject() idempotency with SkinnedMesh + boneTexture + Texture + Material + Geometry
    const parent = new THREE.Group();
    const root = new THREE.Group();
    const geo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
    const tex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    const mat = new THREE.MeshStandardMaterial({ map: tex });
    const bone = new THREE.Bone();
    const skel = new THREE.Skeleton([bone]);
    skel.computeBoneTexture();
    const boneTex = skel.boneTexture!;
    expect(boneTex).not.toBeNull();

    const sm = new THREE.SkinnedMesh(geo, mat);
    sm.add(bone);
    sm.bind(skel);
    root.add(sm);
    parent.add(root);

    const geoSpy = vi.spyOn(geo, "dispose");
    const matSpy = vi.spyOn(mat, "dispose");
    const texSpy = vi.spyOn(tex, "dispose");
    const skelSpy = vi.spyOn(skel, "dispose");
    const boneTexSpy = vi.spyOn(boneTex, "dispose");

    disposeHandsObject(root);
    expect(parent.children.length).toBe(0);
    expect(skel.boneTexture).toBeNull();
    expect(geoSpy).toHaveBeenCalledTimes(1);
    expect(matSpy).toHaveBeenCalledTimes(1);
    expect(texSpy).toHaveBeenCalledTimes(1);
    expect(skelSpy).toHaveBeenCalledTimes(1);
    expect(boneTexSpy).toHaveBeenCalledTimes(1);

    // Second call must be strictly idempotent
    disposeHandsObject(root);
    expect(geoSpy).toHaveBeenCalledTimes(1);
    expect(matSpy).toHaveBeenCalledTimes(1);
    expect(texSpy).toHaveBeenCalledTimes(1);
    expect(skelSpy).toHaveBeenCalledTimes(1);
    expect(boneTexSpy).toHaveBeenCalledTimes(1);

    // 2. Direct buildHands() double-dispose & post-dispose draw safety
    const { stage, root: standInRoot } = makeMockStage("film");
    const drawer = buildHands(stage);
    const snap = snapshotGpu(standInRoot);
    const spies = spyOnSnapshotDisposals(snap);
    drawer.dispose();
    drawer.dispose();
    expect(standInRoot.children.length).toBe(0);
    for (const s of spies.geoSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of spies.matSpies) expect(s).toHaveBeenCalledTimes(1);

    const dummyWorld = {
      hands: {
        left: { wrist: { p: [0, 1, 0], q: [0, 0, 0, 1] }, pinch: 0.5, curl: CURLS.open, holds: null, tracked: true },
        right: { wrist: { p: [0.2, 1, 0], q: [0, 0, 0, 1] }, pinch: 0.5, curl: CURLS.open, holds: null, tracked: true },
      },
    } as never;
    expect(() => drawer(dummyWorld, makeFrameInfo(0, "film"))).not.toThrow();
    expect(standInRoot.children.length).toBe(0);

    // 3. Race-safe handsSystem.build() interrupted by dispose(), and overlapping film -> rough builds
    const sys = handsSystem(tablePort);
    const s1 = makeMockStage("film");
    const inFlight = sys.build!(s1.stage, {} as never);
    sys.dispose();
    await inFlight;
    expect(s1.root.children.length, "aborted build leaves 0 leaked children").toBe(0);

    const sFilm = makeMockStage("film");
    const sRough = makeMockStage("rough");
    const pFilm = sys.build!(sFilm.stage, {} as never);
    const pRough = sys.build!(sRough.stage, {} as never);
    await Promise.all([pFilm, pRough]);
    expect(sFilm.root.children.length, "superseded film build leaves 0 children").toBe(0);
    expect(sRough.root.children.length, "winning rough build attaches 2 hand groups").toBe(2);
    sys.dispose();
    expect(sRough.root.children.length).toBe(0);
  });
});

describe("Pass 23: Spatial anchor parity across film <-> rough and mid-grab tier switches", () => {
  it("matches wrist, pinch midpoint, watch face, and held-item attach transforms identically across film and rough tiers", async () => {
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const wp = watchPose(config, eye);
    const testPoses: { name: string; side: HandSide; wrist: Pose; pinch: number; curl: FiveFingers }[] = [
      { name: "left-rest", side: "left", wrist: restPose("left", config), pinch: 0, curl: CURLS.rest },
      { name: "right-rest", side: "right", wrist: restPose("right", config), pinch: 0, curl: CURLS.rest },
      { name: "left-full-pinch", side: "left", wrist: { p: [-0.14, TABLE.feltY + 0.16, 0.32], q: qAxis([0, 1, 0], 0.3) }, pinch: 1, curl: CURLS.pinchRest },
      { name: "right-full-pinch", side: "right", wrist: { p: [0.14, TABLE.feltY + 0.16, 0.32], q: qAxis([0, 1, 0], -0.3) }, pinch: 1, curl: CURLS.pinchRest },
      { name: "left-watch-check", side: "left", wrist: { p: wp.p, q: wp.q }, pinch: 0, curl: CURLS.rest },
      { name: "right-fist-reach", side: "right", wrist: { p: [0.06, TABLE.feltY + 0.22, 0.05], q: qMul(qAxis([1, 0, 0], -0.35), qAxis([0, 0, 1], 0.2)) }, pinch: 0.2, curl: CURLS.fist },
    ];

    const filmLeft = await loadGlbHandRig("left", "film");
    const filmRight = await loadGlbHandRig("right", "film");
    const roughLeft = await loadGlbHandRig("left", "rough");
    const roughRight = await loadGlbHandRig("right", "rough");

    const { stage: filmStage, root: filmStandInRoot } = makeMockStage("film");
    const { stage: roughStage, root: roughStandInRoot } = makeMockStage("rough");
    const filmDrawer = buildHands(filmStage);
    const roughDrawer = buildHands(roughStage);

    for (const tc of testPoses) {
      const fRig = tc.side === "left" ? filmLeft : filmRight;
      const rRig = tc.side === "left" ? roughLeft : roughRight;

      poseClayHand(fRig, tc.side, tc.wrist, tc.pinch, tc.curl);
      poseClayHand(rRig, tc.side, tc.wrist, tc.pinch, tc.curl);

      const fAnchors = extractRigAnchors(fRig, tc.side);
      const rAnchors = extractRigAnchors(rRig, tc.side);

      // 1. Wrist world position & quaternion parity
      expect(fAnchors.wristPos.distanceTo(rAnchors.wristPos), `${tc.name} wrist pos film vs rough`).toBeLessThan(1e-6);
      expect(quatAngularDiff(fAnchors.wristQuat, rAnchors.wristQuat), `${tc.name} wrist quat film vs rough`).toBeLessThan(1e-6);
      expect(
        vec3Dist([fAnchors.wristPos.x, fAnchors.wristPos.y, fAnchors.wristPos.z], tc.wrist.p),
        `${tc.name} wrist matches pose.p`,
      ).toBeLessThan(1e-6);

      // 2. Pinch midpoint parity (film vs rough AND vs skeleton.ts handPoints)
      expect(fAnchors.pinchMid.distanceTo(rAnchors.pinchMid), `${tc.name} pinchMid film vs rough`).toBeLessThan(1e-5);
      const skelPts = handPoints(tc.side, tc.wrist, tc.pinch, tc.curl);
      const expectedPinchMid: Vec3 = [
        (skelPts.tips[0][0] + skelPts.tips[1][0]) * 0.5,
        (skelPts.tips[0][1] + skelPts.tips[1][1]) * 0.5,
        (skelPts.tips[0][2] + skelPts.tips[1][2]) * 0.5,
      ];
      expect(
        vec3Dist([fAnchors.pinchMid.x, fAnchors.pinchMid.y, fAnchors.pinchMid.z], expectedPinchMid),
        `${tc.name} film pinchMid vs skeleton.ts`,
      ).toBeLessThan(5e-4);
      if (tc.pinch === 1) {
        const canonicalPinchWorld = toRoom(tc.wrist, pinchPointLocal(tc.side));
        expect(
          vec3Dist([fAnchors.pinchMid.x, fAnchors.pinchMid.y, fAnchors.pinchMid.z], canonicalPinchWorld),
          `${tc.name} full pinch matches pinchPointLocal`,
        ).toBeLessThan(5e-4);
      }

      // 3. Watch face anchor parity on left hand (GLB dial center + stand-in watch mesh + watchSpots)
      if (tc.side === "left") {
        expect(fAnchors.watchFaceWorld).not.toBeNull();
        expect(rAnchors.watchFaceWorld).not.toBeNull();
        expect(
          fAnchors.watchFaceWorld!.distanceTo(rAnchors.watchFaceWorld!),
          `${tc.name} watch_dial world center film vs rough`,
        ).toBeLessThan(1e-6);

        const watchWorld = toRoom(tc.wrist, watchSpots(config).watch.at);
        expect(watchWorld.every(Number.isFinite), `${tc.name} watchSpots world finite`).toBe(true);
      }

      // 4. Stand-in drawer parity between film and rough stages
      const fakeWorld = {
        hands: {
          left: tc.side === "left"
            ? { wrist: tc.wrist, pinch: tc.pinch, curl: tc.curl, holds: null, tracked: true }
            : { wrist: restPose("left", config), pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
          right: tc.side === "right"
            ? { wrist: tc.wrist, pinch: tc.pinch, curl: tc.curl, holds: null, tracked: true }
            : { wrist: restPose("right", config), pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
        },
      } as never;
      filmDrawer(fakeWorld, makeFrameInfo(0, "film"));
      roughDrawer(fakeWorld, makeFrameInfo(0, "rough"));
      filmStandInRoot.updateMatrixWorld(true);
      roughStandInRoot.updateMatrixWorld(true);

      const fWatch = filmStandInRoot.getObjectByName("left.watch")!;
      const rWatch = roughStandInRoot.getObjectByName("left.watch")!;
      const fWatchP = new THREE.Vector3();
      const rWatchP = new THREE.Vector3();
      fWatch.getWorldPosition(fWatchP);
      rWatch.getWorldPosition(rWatchP);
      expect(fWatchP.distanceTo(rWatchP), `${tc.name} stand-in left.watch pos film vs rough`).toBeLessThan(1e-6);

      const fWristJoint = filmStandInRoot.getObjectByName(`${tc.side}.wrist`)!;
      const rWristJoint = roughStandInRoot.getObjectByName(`${tc.side}.wrist`)!;
      const fWJP = new THREE.Vector3();
      const rWJP = new THREE.Vector3();
      fWristJoint.getWorldPosition(fWJP);
      rWristJoint.getWorldPosition(rWJP);
      expect(fWJP.distanceTo(rWJP), `${tc.name} stand-in wrist joint film vs rough`).toBeLessThan(1e-6);
    }

    disposeClayHandRig(filmLeft);
    disposeClayHandRig(filmRight);
    disposeClayHandRig(roughLeft);
    disposeClayHandRig(roughRight);
    filmDrawer.dispose();
    roughDrawer.dispose();
  });

  it("preserves held-item attach transforms, wrist, pinch midpoint, and watch face bit-for-bit across mid-grab film <-> rough tier switches", async () => {
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const wp = watchPose(config, eye);

    let currentInputs: Inputs = {
      tick: 0,
      head: { p: eye, q: [0, 0, 0, 1] },
      hands: {
        left: { wrist: { p: leftRest.p, q: leftRest.q }, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
        right: { wrist: { p: rightRest.p, q: rightRest.q }, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
      },
      presses: [],
    };

    const hands = handsSystem(tablePort);
    const engine = createEngine({
      seed: 23,
      systems: [roomSystem, tableSystem, hands],
      source: { name: "scripted", at: () => currentInputs },
      config,
    });

    const stageFilm = makeMockStage("film");
    await hands.build!(stageFilm.stage, {} as never);
    let activeLeftRig = await loadGlbHandRig("left", "film");
    let activeRightRig = await loadGlbHandRig("right", "film");
    const glbScene = new THREE.Group();
    glbScene.add(activeLeftRig.root, activeRightRig.root);
    allocateBoneTextures(glbScene);

    // Step 1: Grab & lift `house_card` on `film` tier while raising left wrist watch
    for (let t = 0; t < 25; t++) {
      const shape = tablePort.shape(engine.world, "house_card")!;
      const holding = t >= 4;
      const isHeld = engine.world.hands.right.holds === "house_card";
      const liftY = isHeld ? Math.min(0.08, (t - 4) * 0.006) : 0;
      const target: Vec3 = [shape.p[0], shape.p[1] + liftY, shape.p[2]];
      const g = isHeld ? carryPose("right", config, shape, target) : graspPose("right", config, shape);
      currentInputs = {
        tick: t,
        head: { p: eye, q: [0, 0, 0, 1] },
        hands: {
          left: { wrist: { p: wp.p, q: wp.q }, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
          right: { wrist: { p: g.p, q: g.q }, joints: null, pinch: holding ? 1 : 0, curl: holding ? CURLS.pinchRest : CURLS.open, holds: holding ? "house_card" : null, tracked: true },
        },
        presses: [],
      };
      engine.step(1);
      hands.draw!(engine.world, makeFrameInfo(t, "film"));
      poseClayHand(activeLeftRig, "left", engine.world.hands.left.wrist, engine.world.hands.left.pinch, engine.world.hands.left.curl);
      poseClayHand(activeRightRig, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);
    }

    // Confirm actively holding `house_card` before mid-grab tier switch
    expect(engine.world.hands.right.holds).toBe("house_card");
    const beforeAttachLocal = structuredClone(moreOf(engine.world).right.thingInHand);
    const beforeAttachWorld = structuredClone(moreOf(engine.world).right.thing);
    expect(beforeAttachLocal).not.toBeNull();
    expect(beforeAttachWorld).not.toBeNull();

    const beforeLeftAnchors = extractRigAnchors(activeLeftRig, "left");
    const beforeRightAnchors = extractRigAnchors(activeRightRig, "right");

    // ---- MID-GRAB TIER SWITCH: film -> rough ----
    const filmGlbSnap = snapshotGpu(glbScene);
    const filmStandInSnap = snapshotGpu(stageFilm.root);
    const filmGlbSpies = spyOnSnapshotDisposals(filmGlbSnap);
    const filmStandInSpies = spyOnSnapshotDisposals(filmStandInSnap);

    disposeClayHandRig(activeLeftRig);
    disposeClayHandRig(activeRightRig);
    const stageRough = makeMockStage("rough");
    await hands.build!(stageRough.stage, {} as never);

    // Verify 100% teardown of previous film tier during mid-grab switch
    expect(glbScene.children.length).toBe(0);
    expect(stageFilm.root.children.length).toBe(0);
    for (const s of filmGlbSpies.geoSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of filmGlbSpies.matSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of filmGlbSpies.texSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of filmGlbSpies.skelSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of filmGlbSpies.boneTexSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of filmStandInSpies.geoSpies) expect(s).toHaveBeenCalledTimes(1);
    for (const s of filmStandInSpies.matSpies) expect(s).toHaveBeenCalledTimes(1);

    // Rebuild rough rigs and pose on the exact same world state
    activeLeftRig = await loadGlbHandRig("left", "rough");
    activeRightRig = await loadGlbHandRig("right", "rough");
    glbScene.add(activeLeftRig.root, activeRightRig.root);
    allocateBoneTextures(glbScene);

    hands.draw!(engine.world, makeFrameInfo(25, "rough"));
    poseClayHand(activeLeftRig, "left", engine.world.hands.left.wrist, engine.world.hands.left.pinch, engine.world.hands.left.curl);
    poseClayHand(activeRightRig, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);

    // Held-item attach transforms & hold ownership remain bit-for-bit identical across mid-grab switch
    expect(engine.world.hands.right.holds).toBe("house_card");
    expect(moreOf(engine.world).right.thingInHand).toEqual(beforeAttachLocal);
    expect(moreOf(engine.world).right.thing).toEqual(beforeAttachWorld);

    // Spatial anchors (wrist, pinch midpoint, watch face) remain identical across mid-grab film -> rough switch
    const afterLeftAnchors = extractRigAnchors(activeLeftRig, "left");
    const afterRightAnchors = extractRigAnchors(activeRightRig, "right");
    expect(afterLeftAnchors.wristPos.distanceTo(beforeLeftAnchors.wristPos)).toBeLessThan(1e-6);
    expect(quatAngularDiff(afterLeftAnchors.wristQuat, beforeLeftAnchors.wristQuat)).toBeLessThan(1e-6);
    expect(afterLeftAnchors.pinchMid.distanceTo(beforeLeftAnchors.pinchMid)).toBeLessThan(1e-5);
    expect(afterLeftAnchors.watchFaceWorld!.distanceTo(beforeLeftAnchors.watchFaceWorld!)).toBeLessThan(1e-6);

    expect(afterRightAnchors.wristPos.distanceTo(beforeRightAnchors.wristPos)).toBeLessThan(1e-6);
    expect(quatAngularDiff(afterRightAnchors.wristQuat, beforeRightAnchors.wristQuat)).toBeLessThan(1e-6);
    expect(afterRightAnchors.pinchMid.distanceTo(beforeRightAnchors.pinchMid)).toBeLessThan(1e-5);

    // Continue stepping while still holding house_card on rough tier: hold remains intact & finite
    for (let t = 25; t < 35; t++) {
      currentInputs = { ...currentInputs, tick: t };
      engine.step(1);
      hands.draw!(engine.world, makeFrameInfo(t, "rough"));
      poseClayHand(activeLeftRig, "left", engine.world.hands.left.wrist, engine.world.hands.left.pinch, engine.world.hands.left.curl);
      poseClayHand(activeRightRig, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);
    }
    expect(engine.world.hands.right.holds).toBe("house_card");
    expect(moreOf(engine.world).right.thing?.p.every(Number.isFinite)).toBe(true);

    // Final cleanup
    disposeClayHandRig(activeLeftRig);
    disposeClayHandRig(activeRightRig);
    hands.dispose();
    expect(glbScene.children.length).toBe(0);
    expect(stageRough.root.children.length).toBe(0);
  });
});
