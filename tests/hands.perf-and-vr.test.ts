// WHAT THIS FILE HOLDS OF THE BALLS AND STICKS (the lead's ruling B473, item 3, Dec 4, 2026): where it builds the
// skeleton's drawing of src/hands/draw.ts (buildHands, or handsSystem.build with no browser), it holds the joints'
// reckoning and that builder's own safety, NOT what a player is drawn. In a browser the hands' system builds the two
// clay hands only and never calls that builder (tests/hands.built.test.ts).
// Player Hands Pass 18 regression suite:
// 1. 1,000-tick zero-GPU-allocation stability across both `film` and `rough` GLB hand rigs and the
//    stand-in hands drawer (exercising open/pinch/fist/fan/card/chip/knock grips, watch raise/tap
//    updates, and both hands moving across the table) with strictly bounded draw-call counts.
// 2. Repeated `film -> rough -> film -> rough` build -> animate -> dispose rebuild cycles verifying
//    clean scene detachment and zero GPU resource leaks (allocated === disposed, including SkinnedMesh
//    skeleton boneTextures).
// 3. 360-degree VR frustum-culling safety across 72 yaw/pitch camera headings and 4 gameplay poses
//    (rest, reach-to-pot, watch-check, knock), verifying finite boundingBox/boundingSphere and
//    `frustumCulled = false` on all SkinnedMeshes so neither hand nor the wrist watch ever falsely
//    pops out of view in VR.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import type { FiveFingers, FrameInfo, HandInput, HandSide, Inputs, Pose, Stage, Vec3 } from "../src/core/world";
import { HAND_PART, captureClayHandRest, disposeClayHandRig, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { buildHands } from "../src/hands/draw";
import { gripFor } from "../src/hands/grips";
import { qAxis, qMul } from "../src/hands/math";
import { CURLS, pressPose, restPose, watchPose } from "../src/hands/poses";
import { handsSystem } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { TABLE } from "../src/scenes/table/layout";

type Tier = "film" | "rough";
/**
 * The meshes of the two hands together (so too their geometries and their materials). Film: 7 on the left (clay,
 * nails, cuff, button, the watch's case, face and strap) and 4 on the right. Rough: each hand one mesh with one
 * material, and the watch's face on the left.
 */
const HAND_MESHES: Record<Tier, number> = { film: 11, rough: 3 };

interface GpuSnapshot {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
  skeletons: Set<THREE.Skeleton>;
  meshCount: number;
  skinnedMeshCount: number;
}

const collectGpuResources = (root: THREE.Object3D): GpuSnapshot => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const skeletons = new Set<THREE.Skeleton>();
  let meshCount = 0;
  let skinnedMeshCount = 0;

  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      meshCount++;
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) {
        skinnedMeshCount++;
        const skel = (o as THREE.SkinnedMesh).skeleton;
        if (skel) {
          skeletons.add(skel);
          if (skel.boneTexture) textures.add(skel.boneTexture);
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
    }
  });

  return { geometries, materials, textures, skeletons, meshCount, skinnedMeshCount };
};

const sameSet = <T>(a: Set<T>, b: Set<T>): boolean => {
  if (a.size !== b.size) return false;
  for (const item of a) if (!b.has(item)) return false;
  return true;
};

const makeMockStage = (): { stage: Stage; root: THREE.Group } => {
  const root = new THREE.Group();
  const stage: Stage = {
    root,
    standIn: () => {},
  } as unknown as Stage;
  return { stage, root };
};

// Node environment shims so Three.js GLTFLoader can parse embedded GLB textures cleanly in Vitest.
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

// Cache raw GLB bytes on disk so repeated parseAsync calls across cycles stay fast while still
// creating brand-new Three.js scene graphs, geometries, materials, textures, and skeletons each load.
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

interface ScriptedGrip {
  name: string;
  pinch: number;
  curl: FiveFingers;
}

const buildGripCycle = (side: HandSide): ScriptedGrip[] => {
  const fanGrip = gripFor(side, { id: "f1", kind: "fan", where: "table", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true });
  const cardGrip = gripFor(side, { id: "c1", kind: "card", where: "table", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.044, halfHeight: 0.0005, flat: true });
  const chipGrip = gripFor(side, { id: "ch1", kind: "chip", where: "table", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.02, halfHeight: 0.0017, flat: true });
  return [
    { name: "open", pinch: 0, curl: CURLS.open },
    { name: "rest", pinch: 0, curl: CURLS.rest },
    { name: "pinch", pinch: 1, curl: CURLS.pinchRest },
    { name: "fist", pinch: 0, curl: CURLS.fist },
    { name: "fan", pinch: fanGrip.pinch, curl: fanGrip.curl },
    { name: "card", pinch: cardGrip.pinch, curl: cardGrip.curl },
    { name: "chip", pinch: chipGrip.pinch, curl: chipGrip.curl },
    { name: "knock", pinch: 0, curl: [0.65, 0.85, 0.9, 0.92, 0.92] },
  ];
};

const watchCheckPose = (eye: Vec3): Pose => {
  const wp = watchPose(config, eye);
  return { p: wp.p, q: wp.q };
};

const reachToPotPose = (side: HandSide): Pose => ({
  p: [side === "left" ? -0.11 : 0.11, TABLE.feltY + 0.14, 0.08],
  q: qAxis([1, 0, 0], -0.22),
});

const knockOverFeltPose = (side: HandSide): Pose => ({
  p: [side === "left" ? -0.16 : 0.16, TABLE.feltY + 0.095, 0.34],
  q: qAxis([1, 0, 0], -0.18),
});

const isFiniteBox = (box: THREE.Box3 | null): boolean => {
  if (!box || box.isEmpty()) return false;
  return (
    Number.isFinite(box.min.x) &&
    Number.isFinite(box.min.y) &&
    Number.isFinite(box.min.z) &&
    Number.isFinite(box.max.x) &&
    Number.isFinite(box.max.y) &&
    Number.isFinite(box.max.z)
  );
};

const isFiniteSphere = (sphere: THREE.Sphere | null): boolean => {
  if (!sphere) return false;
  return (
    Number.isFinite(sphere.center.x) &&
    Number.isFinite(sphere.center.y) &&
    Number.isFinite(sphere.center.z) &&
    Number.isFinite(sphere.radius) &&
    sphere.radius > 0
  );
};

describe("Pass 18: 1,000-tick zero-GPU-allocation stability", () => {
  it("runs 1,000 consecutive update/draw ticks across film & rough GLB rigs and stand-in drawer with zero new GPU allocations and bounded draw calls", async () => {
    const TICKS = 1000;
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const leftGrips = buildGripCycle("left");
    const rightGrips = buildGripCycle("right");

    let currentInputs: Inputs = {
      tick: 0,
      head: { p: eye, q: [0, 0, 0, 1] },
      hands: {
        left: { wrist: { p: leftRest.p, q: leftRest.q }, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
        right: { wrist: { p: rightRest.p, q: rightRest.q }, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
      },
      presses: [],
    };
    const { stage, root: standInRoot } = makeMockStage();
    const system = handsSystem(tablePort);
    const engine = createEngine({
      seed: 18,
      systems: [system],
      source: { name: "scripted", at: () => currentInputs },
      config,
    });
    await system.build!(stage, {} as never);

    // Load both film and rough GLB hand pairs into dedicated scene roots.
    const tierRigs: Record<Tier, { scene: THREE.Group; left: ClayHandRig; right: ClayHandRig; baseline: GpuSnapshot }> = {} as never;
    for (const tier of ["film", "rough"] as const) {
      const scene = new THREE.Group();
      const left = await loadGlbHandRig("left", tier);
      const right = await loadGlbHandRig("right", tier);
      scene.add(left.root, right.root);
      const baseline = collectGpuResources(scene);
      // Film: 7 skinned meshes on left (clay, nails, cuff, button, watch case/dial/strap) + 4 on right = 11 draw calls.
      // Rough: each hand one mesh with one material, and the watch's face on the left = 3.
      expect(baseline.meshCount, `${tier} GLB mesh count`).toBe(HAND_MESHES[tier]);
      expect(baseline.skinnedMeshCount, `${tier} GLB skinned mesh count`).toBe(HAND_MESHES[tier]);
      expect(baseline.geometries.size, `${tier} unique geometries`).toBe(HAND_MESHES[tier]);
      expect(baseline.materials.size, `${tier} unique materials`).toBe(HAND_MESHES[tier]);
      tierRigs[tier] = { scene, left, right, baseline };
    }

    const standInBaseline = collectGpuResources(standInRoot);
    expect(standInBaseline.meshCount).toBe(101); // 51 left (25 joints + 24 bones + palm + watch) + 50 right
    expect(standInBaseline.geometries.size).toBe(7);
    expect(standInBaseline.materials.size).toBe(3);

    let watchUpTicks = 0;
    let watchPresses = 0;

    // Spy on BufferGeometry, Material, and Texture constructors indirectly via scene graph identity +
    // verify zero resource growth across all 1,000 ticks.
    for (let t = 0; t < TICKS; t++) {
      const phase = Math.floor(t / 125) % 8;
      const u = (t % 125) / 125;
      const lg = leftGrips[phase];
      const rg = rightGrips[(phase + 3) % rightGrips.length];

      // Smoothly sweep both hands across rest, reach-to-pot, watch-check, and knock zones.
      const watchWindow = phase === 2 || phase === 6;
      const leftWrist: Pose = watchWindow
        ? watchCheckPose(eye)
        : {
            p: [
              leftRest.p[0] + Math.sin(t * 0.07) * 0.14,
              TABLE.feltY + 0.11 + Math.abs(Math.sin(t * 0.05)) * 0.16,
              leftRest.p[2] - u * 0.36,
            ],
            q: qMul(leftRest.q, qAxis([0, 1, 0], Math.sin(t * 0.04) * 0.35)),
          };

      const tapOff = t % 40 >= 10 && t % 40 < 20 ? 0 : 0.06;
      const tapHand = watchWindow ? pressPose(config, leftWrist, "watch", tapOff) : null;
      const rightWrist: Pose = tapHand
        ? { p: tapHand.p, q: tapHand.q }
        : {
            p: [
              rightRest.p[0] + Math.cos(t * 0.06) * 0.15,
              TABLE.feltY + 0.1 + (phase === 7 ? Math.abs(Math.sin(t * 0.3)) * 0.08 : Math.abs(Math.cos(t * 0.05)) * 0.16),
              rightRest.p[2] - (1 - u) * 0.36,
            ],
            q: qMul(rightRest.q, qAxis([1, 0, 0], Math.sin(t * 0.05) * 0.25)),
          };

      const leftIn: HandInput = { wrist: leftWrist, joints: null, pinch: lg.pinch, curl: lg.curl, holds: null, tracked: true };
      const rightIn: HandInput = {
        wrist: rightWrist,
        joints: null,
        pinch: tapHand ? tapHand.pinch : rg.pinch,
        curl: tapHand ? tapHand.curl : rg.curl,
        holds: null,
        tracked: true,
      };
      currentInputs = {
        tick: t,
        head: { p: eye, q: [0, 0, 0, 1] },
        hands: { left: leftIn, right: rightIn },
        presses: [],
      };

      engine.step(1);
      if (engine.world.hands.presses.includes("watch.help")) {
        engine.world.ui.helpOpen = !engine.world.ui.helpOpen;
        watchPresses++;
      }
      if (engine.world.hands.more.watch.up) watchUpTicks++;

      system.draw!(engine.world, { tick: t, diagnostic: "none" } as unknown as FrameInfo);

      for (const tier of ["film", "rough"] as const) {
        const pair = tierRigs[tier];
        const lErr = poseClayHand(pair.left, "left", engine.world.hands.left.wrist, engine.world.hands.left.pinch, engine.world.hands.left.curl);
        const rErr = poseClayHand(pair.right, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);

        // Spot-check tip accuracy and GPU resource invariance every 50 ticks plus first & last tick.
        if (t === 0 || t === TICKS - 1 || t % 50 === 0) {
          for (const err of [...Object.values(lErr), ...Object.values(rErr)]) {
            expect(Number.isFinite(err)).toBe(true);
            expect(err).toBeLessThan(0.5);
          }
          const cur = collectGpuResources(pair.scene);
          expect(cur.meshCount).toBe(pair.baseline.meshCount);
          expect(sameSet(cur.geometries, pair.baseline.geometries), `${tier} tick ${t} geometries unchanged`).toBe(true);
          expect(sameSet(cur.materials, pair.baseline.materials), `${tier} tick ${t} materials unchanged`).toBe(true);
          expect(sameSet(cur.textures, pair.baseline.textures), `${tier} tick ${t} textures unchanged`).toBe(true);
          expect(sameSet(cur.skeletons, pair.baseline.skeletons), `${tier} tick ${t} skeletons unchanged`).toBe(true);
        }
      }

      if (t === 0 || t === TICKS - 1 || t % 50 === 0) {
        const curStandIn = collectGpuResources(standInRoot);
        expect(curStandIn.meshCount).toBe(standInBaseline.meshCount);
        expect(sameSet(curStandIn.geometries, standInBaseline.geometries), `stand-in tick ${t} geometries unchanged`).toBe(true);
        expect(sameSet(curStandIn.materials, standInBaseline.materials), `stand-in tick ${t} materials unchanged`).toBe(true);
        expect(sameSet(curStandIn.textures, standInBaseline.textures), `stand-in tick ${t} textures unchanged`).toBe(true);
      }
    }

    expect(watchUpTicks).toBeGreaterThan(100);
    expect(watchPresses).toBeGreaterThan(0);

    // Clean teardown
    for (const tier of ["film", "rough"] as const) {
      disposeClayHandRig(tierRigs[tier].left);
      disposeClayHandRig(tierRigs[tier].right);
      expect(tierRigs[tier].scene.children.length).toBe(0);
    }
    system.dispose();
    expect(standInRoot.children.length).toBe(0);
  });
});

describe("Pass 18: Repeated film <-> rough tier-switch build -> animate -> dispose cycles", () => {
  it("detaches all scene children and disposes every owned GPU resource (allocated === disposed, zero leaks) across film -> rough -> film -> rough cycles", async () => {
    const cycleOrder: Tier[] = ["film", "rough", "film", "rough"];
    const scene = new THREE.Group();
    const grips = buildGripCycle("left");

    let totalAllocatedGeo = 0;
    let totalDisposedGeo = 0;
    let totalAllocatedMat = 0;
    let totalDisposedMat = 0;
    let totalAllocatedTex = 0;
    let totalDisposedTex = 0;
    let totalAllocatedSkel = 0;
    let totalDisposedSkel = 0;

    for (let c = 0; c < cycleOrder.length; c++) {
      const tier = cycleOrder[c];
      const left = await loadGlbHandRig("left", tier);
      const right = await loadGlbHandRig("right", tier);
      scene.add(left.root, right.root);
      expect(scene.children.length).toBe(2);

      // Simulate WebGL skinning allocating GPU boneTextures on every SkinnedMesh skeleton.
      scene.traverse((o) => {
        if ((o as THREE.SkinnedMesh).isSkinnedMesh) {
          const skel = (o as THREE.SkinnedMesh).skeleton;
          if (skel && !skel.boneTexture) skel.computeBoneTexture();
        }
      });

      // Animate across multiple grips before disposing.
      for (let step = 0; step < grips.length; step++) {
        const g = grips[step];
        const lErr = poseClayHand(left, "left", reachToPotPose("left"), g.pinch, g.curl);
        const rErr = poseClayHand(right, "right", reachToPotPose("right"), g.pinch, g.curl);
        expect(Object.values(lErr).every(Number.isFinite)).toBe(true);
        expect(Object.values(rErr).every(Number.isFinite)).toBe(true);
      }

      const snap = collectGpuResources(scene);
      expect(snap.geometries.size).toBe(HAND_MESHES[tier]);
      expect(snap.materials.size).toBe(HAND_MESHES[tier]);
      expect(snap.skeletons.size).toBeGreaterThan(0);
      expect(snap.textures.size).toBeGreaterThan(0);

      totalAllocatedGeo += snap.geometries.size;
      totalAllocatedMat += snap.materials.size;
      totalAllocatedTex += snap.textures.size;
      totalAllocatedSkel += snap.skeletons.size;

      const geoSpies = [...snap.geometries].map((g) => vi.spyOn(g, "dispose"));
      const matSpies = [...snap.materials].map((m) => vi.spyOn(m, "dispose"));
      const texSpies = [...snap.textures].map((tx) => vi.spyOn(tx, "dispose"));
      const skelSpies = [...snap.skeletons].map((sk) => vi.spyOn(sk, "dispose"));

      disposeClayHandRig(left);
      disposeClayHandRig(right);

      // Scene cleanly detached and rig references cleared.
      expect(scene.children.length, `cycle ${c} (${tier}) scene detached`).toBe(0);
      expect(Object.keys(left.bones).length).toBe(0);
      expect(Object.keys(right.bones).length).toBe(0);
      expect(Object.keys(left.restQ).length).toBe(0);
      expect(Object.keys(right.restQ).length).toBe(0);

      // Every resource disposed exactly once.
      for (const s of geoSpies) {
        expect(s).toHaveBeenCalledTimes(1);
        totalDisposedGeo += s.mock.calls.length;
      }
      for (const s of matSpies) {
        expect(s).toHaveBeenCalledTimes(1);
        totalDisposedMat += s.mock.calls.length;
      }
      for (const s of texSpies) {
        expect(s).toHaveBeenCalledTimes(1);
        totalDisposedTex += s.mock.calls.length;
      }
      for (const s of skelSpies) {
        expect(s).toHaveBeenCalledTimes(1);
        totalDisposedSkel += s.mock.calls.length;
      }

      // Repeat dispose is strictly idempotent.
      disposeClayHandRig(left);
      disposeClayHandRig(right);
      for (const s of [...geoSpies, ...matSpies, ...texSpies, ...skelSpies]) {
        expect(s).toHaveBeenCalledTimes(1);
      }
    }

    expect(totalDisposedGeo).toBe(totalAllocatedGeo);
    expect(totalDisposedMat).toBe(totalAllocatedMat);
    expect(totalDisposedTex).toBe(totalAllocatedTex);
    expect(totalDisposedSkel).toBe(totalAllocatedSkel);
  });

  it("cleanly disposes all stand-in hands GPU resources across 4 consecutive build -> draw -> dispose rebuild cycles", async () => {
    const { stage, root } = makeMockStage();
    const system = handsSystem(tablePort);
    const engine = createEngine({ seed: 18, systems: [system], config });

    let allocatedGeo = 0;
    let disposedGeo = 0;
    let allocatedMat = 0;
    let disposedMat = 0;

    for (let cycle = 0; cycle < 4; cycle++) {
      await system.build!(stage, {} as never);
      expect(root.children.length).toBe(2);

      const snap = collectGpuResources(root);
      allocatedGeo += snap.geometries.size;
      allocatedMat += snap.materials.size;
      const geoSpies = [...snap.geometries].map((g) => vi.spyOn(g, "dispose"));
      const matSpies = [...snap.materials].map((m) => vi.spyOn(m, "dispose"));

      for (let t = 0; t < 10; t++) {
        engine.step(1);
        system.draw!(engine.world, { tick: cycle * 10 + t, diagnostic: "none" } as unknown as FrameInfo);
      }

      system.dispose();
      expect(root.children.length).toBe(0);
      for (const s of geoSpies) {
        expect(s).toHaveBeenCalledTimes(1);
        disposedGeo += s.mock.calls.length;
      }
      for (const s of matSpies) {
        expect(s).toHaveBeenCalledTimes(1);
        disposedMat += s.mock.calls.length;
      }
    }

    expect(disposedGeo).toBe(allocatedGeo);
    expect(disposedMat).toBe(allocatedMat);
  });
});

describe("Pass 18: 360-degree VR frustum-culling safety (72 yaw/pitch headings x 4 poses)", () => {
  const YAW_STEPS = 24; // every 15 degrees across 360 degrees
  const PITCH_DEGREES = [-35, 0, 35] as const; // 24 * 3 = 72 VR camera headings

  it("guarantees finite boundingBox/boundingSphere and frustumCulled=false on every film & rough SkinnedMesh across 72 VR headings and 4 gameplay poses", async () => {
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const poses: Array<{ name: string; left: Pose; right: Pose; pinch: number; curl: FiveFingers }> = [
      { name: "rest", left: restPose("left", config), right: restPose("right", config), pinch: 0, curl: CURLS.rest },
      { name: "reach-to-pot", left: reachToPotPose("left"), right: reachToPotPose("right"), pinch: 1, curl: CURLS.pinchRest },
      { name: "watch-check", left: watchCheckPose(eye), right: reachToPotPose("right"), pinch: 0, curl: CURLS.open },
      { name: "knock", left: restPose("left", config), right: knockOverFeltPose("right"), pinch: 0, curl: CURLS.fist },
    ];

    const camera = new THREE.PerspectiveCamera(90, 1, 0.05, 25);
    camera.position.set(eye[0], eye[1], eye[2]);
    const projScreenMatrix = new THREE.Matrix4();
    const frustum = new THREE.Frustum();
    const euler = new THREE.Euler(0, 0, 0, "YXZ");

    for (const tier of ["film", "rough"] as const) {
      const scene = new THREE.Group();
      const left = await loadGlbHandRig("left", tier);
      const right = await loadGlbHandRig("right", tier);
      scene.add(left.root, right.root);

      const skinnedMeshes: THREE.SkinnedMesh[] = [];
      scene.traverse((o) => {
        if ((o as THREE.SkinnedMesh).isSkinnedMesh) skinnedMeshes.push(o as THREE.SkinnedMesh);
      });
      expect(skinnedMeshes.length, `${tier} total skinned meshes (hand + nails + cuff + button + watch)`).toBe(HAND_MESHES[tier]);

      // Verify the watch and the cuffs are present: meshes of their own on the film tier, parts of the hand's one
      // mesh on the rough tier (each vertex says its part in `_part`), where the watch's face is still its own mesh.
      const names = skinnedMeshes.map((m) => m.name);
      expect(names).toContain("left_watch_dial");
      if (tier === "film") {
        expect(names).toContain("left_watch_case");
        expect(names).toContain("left_watch_strap");
        expect(names).toContain("left_denim_cuff");
        expect(names).toContain("right_denim_cuff");
      } else {
        const partsOf = (name: string): number[] => {
          const part = skinnedMeshes.find((m) => m.name === name)!.geometry.getAttribute("_part");
          const seen = new Set<number>();
          for (let i = 0; i < part.count; i++) seen.add(Math.round(part.getX(i)));
          return [...seen].sort();
        };
        expect(partsOf("left_hand")).toEqual([HAND_PART.clay, HAND_PART.cuff, HAND_PART.nails, HAND_PART.button, HAND_PART.strap, HAND_PART.case]);
        expect(partsOf("right_hand")).toEqual([HAND_PART.clay, HAND_PART.cuff, HAND_PART.nails, HAND_PART.button]);
      }

      for (const p of poses) {
        poseClayHand(left, "left", p.left, p.pinch, p.curl);
        poseClayHand(right, "right", p.right, p.pinch, p.curl);
        scene.updateMatrixWorld(true);

        // Every SkinnedMesh must have finite geometry bounds AND frustumCulled === false so VR
        // never falsely culls bone-deformed fingers, cuffs, or the wrist watch.
        for (const sm of skinnedMeshes) {
          expect(sm.frustumCulled, `${tier} ${p.name} ${sm.name} frustumCulled=false`).toBe(false);
          expect(isFiniteBox(sm.geometry.boundingBox), `${tier} ${p.name} ${sm.name} finite boundingBox`).toBe(true);
          expect(isFiniteSphere(sm.geometry.boundingSphere), `${tier} ${p.name} ${sm.name} finite boundingSphere`).toBe(true);
        }

        // Sweep all 72 VR camera headings: verify Three.js render-eligibility check (!mesh.frustumCulled || frustum.intersectsObject(mesh))
        // never falsely culls any hand, watch, or cuff mesh.
        let headingCount = 0;
        for (let yi = 0; yi < YAW_STEPS; yi++) {
          const yawRad = (yi * 2 * Math.PI) / YAW_STEPS;
          for (const pitchDeg of PITCH_DEGREES) {
            headingCount++;
            euler.set((pitchDeg * Math.PI) / 180, yawRad, 0, "YXZ");
            camera.quaternion.setFromEuler(euler);
            camera.updateMatrixWorld(true);
            camera.updateProjectionMatrix();
            projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
            frustum.setFromProjectionMatrix(projScreenMatrix);

            for (const sm of skinnedMeshes) {
              const wouldRender = !sm.frustumCulled || frustum.intersectsObject(sm);
              expect(wouldRender, `${tier} ${p.name} heading#${headingCount} ${sm.name}`).toBe(true);
            }
          }
        }
        expect(headingCount).toBe(72);
      }

      disposeClayHandRig(left);
      disposeClayHandRig(right);
      expect(scene.children.length).toBe(0);
    }
  });

  it("never falsely frustum-culls any in-view stand-in hand or watch mesh across 72 VR headings and 4 gameplay poses", () => {
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const { stage, root } = makeMockStage();
    const drawer = buildHands(stage);
    const engine = createEngine({ seed: 18, systems: [handsSystem(tablePort)], config });

    const poses: Array<{ name: string; left: Pose; right: Pose; pinch: number; curl: FiveFingers }> = [
      { name: "rest", left: restPose("left", config), right: restPose("right", config), pinch: 0, curl: CURLS.rest },
      { name: "reach-to-pot", left: reachToPotPose("left"), right: reachToPotPose("right"), pinch: 1, curl: CURLS.pinchRest },
      { name: "watch-check", left: watchCheckPose(eye), right: reachToPotPose("right"), pinch: 0, curl: CURLS.open },
      { name: "knock", left: restPose("left", config), right: knockOverFeltPose("right"), pinch: 0, curl: CURLS.fist },
    ];

    const meshes: THREE.Mesh[] = [];
    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
    });
    expect(meshes.length).toBe(101);
    expect(meshes.some((m) => m.name === "left.watch")).toBe(true);

    // Eager finite bounds immediately after buildHands.
    for (const m of meshes) {
      expect(isFiniteBox(m.geometry.boundingBox), `stand-in ${m.name} finite boundingBox`).toBe(true);
      expect(isFiniteSphere(m.geometry.boundingSphere), `stand-in ${m.name} finite boundingSphere`).toBe(true);
    }

    const camera = new THREE.PerspectiveCamera(90, 1, 0.05, 25);
    camera.position.set(eye[0], eye[1], eye[2]);
    const projScreenMatrix = new THREE.Matrix4();
    const frustum = new THREE.Frustum();
    const euler = new THREE.Euler(0, 0, 0, "YXZ");
    const worldCenter = new THREE.Vector3();

    let inViewChecks = 0;
    for (const p of poses) {
      engine.world.hands.left.wrist = p.left;
      engine.world.hands.left.pinch = p.pinch;
      engine.world.hands.left.curl = p.curl;
      engine.world.hands.right.wrist = p.right;
      engine.world.hands.right.pinch = p.pinch;
      engine.world.hands.right.curl = p.curl;
      drawer(engine.world, { tick: 0, diagnostic: "none" } as unknown as FrameInfo);
      root.updateMatrixWorld(true);

      for (let yi = 0; yi < YAW_STEPS; yi++) {
        const yawRad = (yi * 2 * Math.PI) / YAW_STEPS;
        for (const pitchDeg of PITCH_DEGREES) {
          euler.set((pitchDeg * Math.PI) / 180, yawRad, 0, "YXZ");
          camera.quaternion.setFromEuler(euler);
          camera.updateMatrixWorld(true);
          camera.updateProjectionMatrix();
          projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
          frustum.setFromProjectionMatrix(projScreenMatrix);

          for (const m of meshes) {
            m.getWorldPosition(worldCenter);
            if (frustum.containsPoint(worldCenter)) {
              inViewChecks++;
              expect(!m.frustumCulled || frustum.intersectsObject(m), `stand-in ${p.name} ${m.name} never falsely culled`).toBe(true);
            }
          }
        }
      }
    }

    expect(inViewChecks).toBeGreaterThan(500);
    drawer.dispose();
    expect(root.children.length).toBe(0);
  });
});
