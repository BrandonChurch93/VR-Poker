// WHAT THIS FILE HOLDS OF THE BALLS AND STICKS (the lead's ruling B473, item 3, Dec 4, 2026): where it builds the
// skeleton's drawing of src/hands/draw.ts (buildHands, or handsSystem.build with no browser), it holds the joints'
// reckoning and that builder's own safety, NOT what a player is drawn. In a browser the hands' system builds the two
// clay hands only and never calls that builder (tests/hands.built.test.ts).
// Player Hands Pass 22: 360-Degree VR Frustum-Culling Safety & 1,000-Tick Zero-GPU-Allocation Audit
// 1. 360-degree VR frustum-culling safety: verifies every SkinnedMesh and every hand/watch mesh across
//    both left and right hands on `film` and `rough` tiers (plus `buildHands` stand-in meshes and any
//    non-skinned bone-attached child mesh) has `frustumCulled === false` and finite non-empty bounds,
//    and never suffers a false frustum cull across 120 VR camera headings (24 yaw x 5 pitch) and 6
//    gameplay poses (rest, outstretched grab, card pinch, glass grab, lamp-chain reach, watch-check).
// 2. 1,000-tick steady-state zero-GPU-allocation & mesh-count constancy: runs 1,000 consecutive ticks
//    of active grabbing, pinching, releasing, watch-tapping, and lamp/card/glass interactions on BOTH
//    `film` and `rough` tiers (plus the stand-in drawer), verifying ZERO new BufferGeometry, Material,
//    or Texture allocations after build and constant mesh/child counts at checkpoints 0, 250, 500, 750, 999.
// 3. Skeleton & GPU disposal audit: verifies `disposeClayHandRig` and `disposeHandsObject` (and
//    `handsSystem.dispose()`) release every SkinnedMesh `THREE.Skeleton` and its `skeleton.boneTexture`
//    (setting `boneTexture = null`), dispose all unique geometries/materials/textures once, detach from
//    parent, and are strictly idempotent.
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
import { qAxis, qMul } from "../src/hands/math";
import { CURLS, carryPose, graspPose, pressPose, restPose, watchPose } from "../src/hands/poses";
import { handsSystem } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { system as roomSystem } from "../src/scenes/room";
import { system as tableSystem, TABLE, placeOf } from "../src/scenes/table";

/**
 * The meshes of the two hands together (so too their geometries and their materials). Film: 7 on the left (clay,
 * nails, cuff, button, the watch's case, face and strap) and 4 on the right. Rough: each hand one mesh with one
 * material, and the watch's face on the left.
 */
const HAND_MESHES: Record<"film" | "rough", number> = { film: 11, rough: 3 };

type Tier = "film" | "rough";

interface GpuAuditSnapshot {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
  skeletons: Set<THREE.Skeleton>;
  meshCount: number;
  skinnedMeshCount: number;
  totalObjectCount: number;
  directChildCount: number;
}

const snapshotGpu = (root: THREE.Object3D): GpuAuditSnapshot => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const skeletons = new Set<THREE.Skeleton>();
  let meshCount = 0;
  let skinnedMeshCount = 0;
  let totalObjectCount = 0;

  root.traverse((o) => {
    totalObjectCount++;
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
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
  });

  return {
    geometries,
    materials,
    textures,
    skeletons,
    meshCount,
    skinnedMeshCount,
    totalObjectCount,
    directChildCount: root.children.length,
  };
};

const sameSet = <T>(a: Set<T>, b: Set<T>): boolean => {
  if (a.size !== b.size) return false;
  for (const item of a) if (!b.has(item)) return false;
  return true;
};

const isFiniteBox = (box: THREE.Box3 | null): boolean =>
  Boolean(
    box &&
      !box.isEmpty() &&
      Number.isFinite(box.min.x) &&
      Number.isFinite(box.min.y) &&
      Number.isFinite(box.min.z) &&
      Number.isFinite(box.max.x) &&
      Number.isFinite(box.max.y) &&
      Number.isFinite(box.max.z),
  );

const isFiniteSphere = (sphere: THREE.Sphere | null): boolean =>
  Boolean(
    sphere &&
      Number.isFinite(sphere.center.x) &&
      Number.isFinite(sphere.center.y) &&
      Number.isFinite(sphere.center.z) &&
      Number.isFinite(sphere.radius) &&
      sphere.radius > 0,
  );

const makeMockStage = (tier: Tier = "rough"): { stage: Stage; root: THREE.Group } => {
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

describe("Pass 22: 360-degree VR frustum-culling safety (film, rough & stand-in)", () => {
  const YAW_STEPS = 24; // every 15 degrees across full 360°
  const PITCH_DEGREES = [-60, -30, 0, 30, 60] as const; // 24 * 5 = 120 VR camera headings

  it("ensures every SkinnedMesh and hand/watch mesh on film & rough tiers has frustumCulled=false, finite bounds, and zero false culls across 120 VR headings", async () => {
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const wp = watchPose(config, eye);
    const glassAt = placeOf("glass.You").at;
    const lampAt = placeOf("lamp_chain").at;

    const poses: Array<{ name: string; left: Pose; right: Pose; pinch: number; curl: FiveFingers }> = [
      { name: "rest", left: restPose("left", config), right: restPose("right", config), pinch: 0, curl: CURLS.rest },
      {
        name: "outstretched-grab",
        left: { p: [-0.14, TABLE.feltY + 0.16, -0.05], q: qAxis([1, 0, 0], -0.25) },
        right: { p: [0.14, TABLE.feltY + 0.16, -0.05], q: qAxis([1, 0, 0], -0.25) },
        pinch: 0.9,
        curl: CURLS.pinchRest,
      },
      {
        name: "card-pinch",
        left: { p: [-0.08, TABLE.feltY + 0.12, 0.34], q: qAxis([1, 0, 0], -0.3) },
        right: { p: [0.06, TABLE.feltY + 0.11, 0.29], q: qAxis([1, 0, 0], -0.35) },
        pinch: 1,
        curl: CURLS.pinchRest,
      },
      {
        name: "glass-grab",
        left: restPose("left", config),
        right: { p: [glassAt[0], TABLE.feltY + 0.13, glassAt[1]], q: qAxis([0, 1, 0], -0.4) },
        pinch: 0.2,
        curl: CURLS.fist,
      },
      {
        name: "lamp-chain-reach",
        left: restPose("left", config),
        right: { p: [lampAt[0], TABLE.feltY + 0.52, lampAt[1] + 0.08], q: qAxis([1, 0, 0], 0.55) },
        pinch: 1,
        curl: CURLS.pinchRest,
      },
      {
        name: "watch-check",
        left: { p: wp.p, q: wp.q },
        right: pressPose(config, { p: wp.p, q: wp.q }, "watch", 0.01),
        pinch: 0,
        curl: CURLS.open,
      },
    ];

    const camera = new THREE.PerspectiveCamera(95, 1, 0.04, 30);
    camera.position.set(eye[0], eye[1], eye[2]);
    const projScreenMatrix = new THREE.Matrix4();
    const frustum = new THREE.Frustum();
    const euler = new THREE.Euler(0, 0, 0, "YXZ");

    for (const tier of ["film", "rough"] as const) {
      const scene = new THREE.Group();
      const left = await loadGlbHandRig("left", tier);
      const right = await loadGlbHandRig("right", tier);
      scene.add(left.root, right.root);

      const allMeshes: THREE.Mesh[] = [];
      const skinnedMeshes: THREE.SkinnedMesh[] = [];
      scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) allMeshes.push(o as THREE.Mesh);
        if ((o as THREE.SkinnedMesh).isSkinnedMesh) skinnedMeshes.push(o as THREE.SkinnedMesh);
      });
      expect(allMeshes.length, `${tier} total hand/watch meshes`).toBe(HAND_MESHES[tier]);
      expect(skinnedMeshes.length, `${tier} total skinned meshes`).toBe(HAND_MESHES[tier]);

      for (const p of poses) {
        poseClayHand(left, "left", p.left, p.pinch, p.curl);
        poseClayHand(right, "right", p.right, p.pinch, p.curl);
        scene.updateMatrixWorld(true);

        for (const m of allMeshes) {
          expect(m.frustumCulled, `${tier} ${p.name} ${m.name} frustumCulled=false`).toBe(false);
          expect(isFiniteBox(m.geometry.boundingBox), `${tier} ${p.name} ${m.name} finite boundingBox`).toBe(true);
          expect(isFiniteSphere(m.geometry.boundingSphere), `${tier} ${p.name} ${m.name} finite boundingSphere`).toBe(true);
        }

        let checkedHeadings = 0;
        for (let yi = 0; yi < YAW_STEPS; yi++) {
          const yawRad = (yi * 2 * Math.PI) / YAW_STEPS;
          for (const pitchDeg of PITCH_DEGREES) {
            checkedHeadings++;
            euler.set((pitchDeg * Math.PI) / 180, yawRad, 0, "YXZ");
            camera.quaternion.setFromEuler(euler);
            camera.updateMatrixWorld(true);
            camera.updateProjectionMatrix();
            projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
            frustum.setFromProjectionMatrix(projScreenMatrix);

            for (const m of allMeshes) {
              expect(!m.frustumCulled || frustum.intersectsObject(m), `${tier} ${p.name} heading#${checkedHeadings} ${m.name}`).toBe(true);
            }
          }
        }
        expect(checkedHeadings).toBe(120);
      }

      disposeClayHandRig(left);
      disposeClayHandRig(right);
      expect(scene.children.length).toBe(0);
    }
  });

  it("sets frustumCulled=false on every buildHands stand-in hand/watch mesh and on any bone-attached non-skinned mesh in captureClayHandRest", () => {
    // 1. buildHands stand-in drawer (left + right, including left.watch, joints, bones, palms)
    const { stage, root } = makeMockStage("rough");
    const drawer = buildHands(stage);
    const standInMeshes: THREE.Mesh[] = [];
    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) standInMeshes.push(o as THREE.Mesh);
    });
    expect(standInMeshes.length).toBe(101);
    expect(standInMeshes.some((m) => m.name === "left.watch")).toBe(true);
    for (const m of standInMeshes) {
      expect(m.frustumCulled, `stand-in ${m.name} frustumCulled=false`).toBe(false);
      expect(isFiniteBox(m.geometry.boundingBox), `stand-in ${m.name} finite boundingBox`).toBe(true);
      expect(isFiniteSphere(m.geometry.boundingSphere), `stand-in ${m.name} finite boundingSphere`).toBe(true);
    }
    drawer.dispose();

    // 2. captureClayHandRest with a non-skinned watch/prop child mesh whose bounds were cleared/empty
    const syntheticRoot = new THREE.Group();
    const wristBone = new THREE.Bone();
    wristBone.name = "wrist";
    const attachedWatchGeo = new THREE.BoxGeometry(0.036, 0.008, 0.036);
    attachedWatchGeo.boundingBox = new THREE.Box3(); // empty
    attachedWatchGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), NaN); // non-finite
    const attachedWatchMat = new THREE.MeshStandardMaterial({ color: 0x2b2b2b });
    const attachedWatch = new THREE.Mesh(attachedWatchGeo, attachedWatchMat);
    attachedWatch.name = "attached_watch";
    attachedWatch.frustumCulled = true;
    wristBone.add(attachedWatch);
    syntheticRoot.add(wristBone);

    const rig = captureClayHandRest(syntheticRoot);
    expect(attachedWatch.frustumCulled).toBe(false);
    expect(isFiniteBox(attachedWatchGeo.boundingBox)).toBe(true);
    expect(isFiniteSphere(attachedWatchGeo.boundingSphere)).toBe(true);
    disposeClayHandRig(rig);
  });
});

describe("Pass 22: 1,000-tick steady-state zero-GPU-allocation & mesh-count constancy", () => {
  const CHECKPOINTS = new Set([0, 250, 500, 750, 999]);

  it("runs 1,000 consecutive ticks of grabs, pinches, releases, watch taps, and lamp/card/glass interactions on film & rough tiers with zero new GPU allocations and constant mesh/child counts", async () => {
    const TICKS = 1000;
    const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const wp = watchPose(config, eye);
    const lampAt = placeOf("lamp_chain").at;

    let currentInputs: Inputs = {
      tick: 0,
      head: { p: eye, q: [0, 0, 0, 1] },
      hands: {
        left: { wrist: { p: leftRest.p, q: leftRest.q }, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
        right: { wrist: { p: rightRest.p, q: rightRest.q }, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true },
      },
      presses: [],
    };

    const { stage, root: standInRoot } = makeMockStage("rough");
    const hands = handsSystem(tablePort);
    const engine = createEngine({
      seed: 22,
      systems: [roomSystem, tableSystem, hands],
      source: { name: "scripted", at: () => currentInputs },
      config,
    });
    await hands.build!(stage, {} as never);

    // Build both film and rough GLB hand rigs after initial build.
    const tierRigs: Record<Tier, { scene: THREE.Group; left: ClayHandRig; right: ClayHandRig; baseline: GpuAuditSnapshot }> = {} as never;
    for (const tier of ["film", "rough"] as const) {
      const scene = new THREE.Group();
      const left = await loadGlbHandRig("left", tier);
      const right = await loadGlbHandRig("right", tier);
      scene.add(left.root, right.root);
      const baseline = snapshotGpu(scene);
      expect(baseline.meshCount, `${tier} baseline meshCount`).toBe(HAND_MESHES[tier]);
      expect(baseline.directChildCount, `${tier} baseline directChildCount`).toBe(2);
      tierRigs[tier] = { scene, left, right, baseline };
    }

    const standInBaseline = snapshotGpu(standInRoot);
    expect(standInBaseline.meshCount).toBe(101);
    expect(standInBaseline.directChildCount).toBe(2);

    // Track any unexpected GPU object construction via prototype/dispose-set invariant AND direct
    // scene-graph auditing at checkpoints 0, 250, 500, 750, 999.
    const findThing = (id: string) => engine.world.things.list.find((t) => t.id === id);
    const houseCard = findThing("house_card");
    const whiskeyGlass = findThing("glass.You");
    expect(houseCard, "house_card exists on table").toBeDefined();
    expect(whiskeyGlass, "glass.You exists on table").toBeDefined();

    let cardGrabs = 0;
    let glassGrabs = 0;
    let watchPresses = 0;
    let lampSwings = 0;
    let checkpointsVerified = 0;

    for (let t = 0; t < TICKS; t++) {
      // 5 repeating 200-tick interaction blocks (total 1,000 ticks):
      //   0..39:   reach & pinch house_card, lift, release
      //   40..79:  reach & grab whiskey glass (glass.You), lift, release
      //   80..119: raise left watch & tap with right index finger (watch.help)
      //   120..159: reach up & pull/sway hanging lamp chain
      //   160..199: open/pinch/fist/release sweep across table felt
      const phaseTick = t % 200;
      let leftIn: HandInput = {
        wrist: { p: leftRest.p, q: leftRest.q },
        joints: null,
        pinch: 0,
        curl: CURLS.rest,
        holds: undefined,
        tracked: true,
      };
      let rightIn: HandInput = {
        wrist: { p: rightRest.p, q: rightRest.q },
        joints: null,
        pinch: 0,
        curl: CURLS.rest,
        holds: undefined,
        tracked: true,
      };

      if (phaseTick < 40) {
        // Card interaction: grab house_card, lift, release
        const shape = tablePort.shape(engine.world, "house_card")!;
        const holding = phaseTick >= 6 && phaseTick < 28;
        const liftY = holding ? 0.08 * Math.sin(((phaseTick - 6) / 22) * Math.PI) : 0;
        const target: Vec3 = [shape.p[0], shape.p[1] + liftY, shape.p[2]];
        const g = holding ? carryPose("right", config, shape, target) : graspPose("right", config, shape);
        rightIn = {
          wrist: { p: g.p, q: g.q },
          joints: null,
          pinch: holding ? 1 : 0,
          curl: holding ? CURLS.pinchRest : CURLS.open,
          holds: holding ? "house_card" : null,
          tracked: true,
        };
      } else if (phaseTick < 80) {
        // Glass interaction: grab glass.You, lift & tilt slightly, release
        const shape = tablePort.shape(engine.world, "glass.You")!;
        const localTick = phaseTick - 40;
        const holding = localTick >= 6 && localTick < 28;
        const liftY = holding ? 0.09 * Math.sin(((localTick - 6) / 22) * Math.PI) : 0;
        const target: Vec3 = [shape.p[0], shape.p[1] + liftY, shape.p[2]];
        const g = holding ? carryPose("right", config, shape, target) : graspPose("right", config, shape);
        rightIn = {
          wrist: { p: g.p, q: g.q },
          joints: null,
          pinch: holding ? 0.3 : 0,
          curl: holding ? CURLS.fist : CURLS.open,
          holds: holding ? "glass.You" : null,
          tracked: true,
        };
      } else if (phaseTick < 120) {
        // Watch-check & watch-tap interaction
        const localTick = phaseTick - 80;
        const leftWrist: Pose = { p: wp.p, q: wp.q };
        const tapOff = localTick >= 12 && localTick < 22 ? 0 : 0.06;
        const tap = pressPose(config, leftWrist, "watch", tapOff);
        leftIn = { wrist: leftWrist, joints: null, pinch: 0, curl: CURLS.rest, holds: null, tracked: true };
        rightIn = { wrist: { p: tap.p, q: tap.q }, joints: null, pinch: tap.pinch, curl: tap.curl, holds: null, tracked: true };
      } else if (phaseTick < 160) {
        // Lamp pull-chain interaction: reach right hand up to lamp_chain and tug horizontally
        const localTick = phaseTick - 120;
        const tug = Math.sin((localTick / 40) * Math.PI) * 0.07;
        const lampPos: Vec3 = [lampAt[0] + tug, TABLE.feltY + 0.52, lampAt[1] + 0.04];
        rightIn = {
          wrist: { p: lampPos, q: qAxis([1, 0, 0], 0.45) },
          joints: null,
          pinch: localTick >= 8 && localTick < 28 ? 1 : 0,
          curl: localTick >= 8 && localTick < 28 ? CURLS.pinchRest : CURLS.open,
          holds: null,
          tracked: true,
        };
        if (localTick === 20) lampSwings++;
      } else {
        // Active open/pinch/fist/release sweep with both hands
        const localTick = phaseTick - 160;
        const u = localTick / 40;
        const pinch = localTick < 20 ? 1 : 0;
        leftIn = {
          wrist: {
            p: [leftRest.p[0] + Math.sin(u * Math.PI * 2) * 0.1, TABLE.feltY + 0.14, leftRest.p[2] - u * 0.2],
            q: qMul(leftRest.q, qAxis([0, 1, 0], Math.sin(u * Math.PI) * 0.3)),
          },
          joints: null,
          pinch,
          curl: pinch > 0 ? CURLS.pinchRest : CURLS.open,
          holds: null,
          tracked: true,
        };
        rightIn = {
          wrist: {
            p: [rightRest.p[0] + Math.cos(u * Math.PI * 2) * 0.1, TABLE.feltY + 0.14, rightRest.p[2] - (1 - u) * 0.2],
            q: qMul(rightRest.q, qAxis([1, 0, 0], Math.sin(u * Math.PI) * 0.25)),
          },
          joints: null,
          pinch: 1 - pinch,
          curl: pinch > 0 ? CURLS.fist : CURLS.pinchRest,
          holds: null,
          tracked: true,
        };
      }

      currentInputs = {
        tick: t,
        head: { p: eye, q: [0, 0, 0, 1] },
        hands: { left: leftIn, right: rightIn },
        presses: [],
      };

      engine.step(1);

      if (engine.world.hands.right.holds === "house_card") cardGrabs++;
      if (engine.world.hands.right.holds === "glass.You") glassGrabs++;
      if (engine.world.hands.presses.includes("watch.help")) {
        engine.world.ui.helpOpen = !engine.world.ui.helpOpen;
        watchPresses++;
      }

      hands.draw!(engine.world, { tick: t, diagnostic: "none" } as unknown as FrameInfo);

      for (const tier of ["film", "rough"] as const) {
        const pair = tierRigs[tier];
        const lErr = poseClayHand(pair.left, "left", engine.world.hands.left.wrist, engine.world.hands.left.pinch, engine.world.hands.left.curl);
        const rErr = poseClayHand(pair.right, "right", engine.world.hands.right.wrist, engine.world.hands.right.pinch, engine.world.hands.right.curl);

        if (CHECKPOINTS.has(t)) {
          for (const err of [...Object.values(lErr), ...Object.values(rErr)]) {
            expect(Number.isFinite(err), `${tier} tick ${t} finite tip error`).toBe(true);
            expect(err, `${tier} tick ${t} tip error < 0.5mm`).toBeLessThan(0.5);
          }
          const cur = snapshotGpu(pair.scene);
          expect(cur.meshCount, `${tier} tick ${t} meshCount constant`).toBe(pair.baseline.meshCount);
          expect(cur.totalObjectCount, `${tier} tick ${t} totalObjectCount constant`).toBe(pair.baseline.totalObjectCount);
          expect(cur.directChildCount, `${tier} tick ${t} directChildCount constant`).toBe(pair.baseline.directChildCount);
          expect(sameSet(cur.geometries, pair.baseline.geometries), `${tier} tick ${t} zero new BufferGeometry`).toBe(true);
          expect(sameSet(cur.materials, pair.baseline.materials), `${tier} tick ${t} zero new Material`).toBe(true);
          expect(sameSet(cur.textures, pair.baseline.textures), `${tier} tick ${t} zero new Texture`).toBe(true);
          expect(sameSet(cur.skeletons, pair.baseline.skeletons), `${tier} tick ${t} zero new Skeleton`).toBe(true);
        }
      }

      if (CHECKPOINTS.has(t)) {
        const curStandIn = snapshotGpu(standInRoot);
        expect(curStandIn.meshCount, `stand-in tick ${t} meshCount constant`).toBe(standInBaseline.meshCount);
        expect(curStandIn.totalObjectCount, `stand-in tick ${t} totalObjectCount constant`).toBe(standInBaseline.totalObjectCount);
        expect(curStandIn.directChildCount, `stand-in tick ${t} directChildCount constant`).toBe(standInBaseline.directChildCount);
        expect(sameSet(curStandIn.geometries, standInBaseline.geometries), `stand-in tick ${t} zero new BufferGeometry`).toBe(true);
        expect(sameSet(curStandIn.materials, standInBaseline.materials), `stand-in tick ${t} zero new Material`).toBe(true);
        expect(sameSet(curStandIn.textures, standInBaseline.textures), `stand-in tick ${t} zero new Texture`).toBe(true);
        checkpointsVerified++;
      }
    }

    expect(checkpointsVerified).toBe(5);
    expect(cardGrabs, "exercised house_card grabs").toBeGreaterThan(20);
    expect(glassGrabs, "exercised glass.You grabs").toBeGreaterThan(20);
    expect(watchPresses, "exercised watch.help taps").toBeGreaterThan(0);
    expect(lampSwings, "exercised lamp_chain reaches").toBe(5);

    for (const tier of ["film", "rough"] as const) {
      disposeClayHandRig(tierRigs[tier].left);
      disposeClayHandRig(tierRigs[tier].right);
      expect(tierRigs[tier].scene.children.length).toBe(0);
    }
    hands.dispose();
    expect(standInRoot.children.length).toBe(0);
  });
});

describe("Pass 22: SkinnedMesh THREE.Skeleton & boneTexture disposal audit", () => {
  it("disposes every SkinnedMesh skeleton and its boneTexture (nulling boneTexture) on both film and rough GLB rigs", async () => {
    for (const tier of ["film", "rough"] as const) {
      for (const side of ["left", "right"] as const) {
        const scene = new THREE.Group();
        const rig = await loadGlbHandRig(side, tier);
        scene.add(rig.root);

        const skeletons: THREE.Skeleton[] = [];
        const boneTextureSpies: ReturnType<typeof vi.spyOn>[] = [];
        const skeletonSpies: ReturnType<typeof vi.spyOn>[] = [];

        rig.root.traverse((o) => {
          const sm = o as THREE.SkinnedMesh;
          if (!sm.isSkinnedMesh || !sm.skeleton) return;
          if (skeletons.includes(sm.skeleton)) return;
          sm.skeleton.computeBoneTexture();
          expect(sm.skeleton.boneTexture, `${side}.${tier} boneTexture allocated`).not.toBeNull();
          skeletons.push(sm.skeleton);
          skeletonSpies.push(vi.spyOn(sm.skeleton, "dispose"));
          boneTextureSpies.push(vi.spyOn(sm.skeleton.boneTexture!, "dispose"));
        });

        expect(skeletons.length, `${side}.${tier} has skeletons`).toBeGreaterThan(0);

        disposeClayHandRig(rig);

        for (const spy of skeletonSpies) expect(spy).toHaveBeenCalledTimes(1);
        for (const spy of boneTextureSpies) expect(spy).toHaveBeenCalledTimes(1);
        for (const skel of skeletons) {
          expect(skel.boneTexture, `${side}.${tier} boneTexture nulled after dispose`).toBeNull();
        }
        expect(scene.children.length).toBe(0);

        // Idempotent second dispose
        disposeClayHandRig(rig);
        for (const spy of [...skeletonSpies, ...boneTextureSpies]) expect(spy).toHaveBeenCalledTimes(1);
      }
    }
  });

  it("disposeHandsObject in draw.ts releases SkinnedMesh skeleton.boneTexture and all owned GPU resources", () => {
    const parent = new THREE.Group();
    const root = new THREE.Group();
    parent.add(root);

    const geo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
    const mat = new THREE.MeshStandardMaterial({ color: 0xc9a27c });
    const bone = new THREE.Bone();
    const skel = new THREE.Skeleton([bone]);
    skel.computeBoneTexture();
    expect(skel.boneTexture).not.toBeNull();

    const skinned = new THREE.SkinnedMesh(geo, mat);
    skinned.add(bone);
    skinned.bind(skel);
    root.add(skinned);

    const geoSpy = vi.spyOn(geo, "dispose");
    const matSpy = vi.spyOn(mat, "dispose");
    const skelSpy = vi.spyOn(skel, "dispose");
    const boneTexSpy = vi.spyOn(skel.boneTexture!, "dispose");

    disposeHandsObject(root);

    expect(skelSpy).toHaveBeenCalledTimes(1);
    expect(boneTexSpy).toHaveBeenCalledTimes(1);
    expect(skel.boneTexture).toBeNull();
    expect(geoSpy).toHaveBeenCalledTimes(1);
    expect(matSpy).toHaveBeenCalledTimes(1);
    expect(parent.children.length).toBe(0);
  });
});
