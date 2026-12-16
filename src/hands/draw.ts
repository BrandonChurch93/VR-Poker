// THE HANDS' SKELETON DRAWN AS BALLS AND STICKS, FOR TESTS. Each hand is 25 plain balls at its joints, a stick for
// each bone and a slab for the palm. It was the stand-in of the two hands (Phase 2: a blockout) until the clay hands
// took their place in the game (./built.ts). It is no longer built in a browser and no longer flagged as a stand-in
// (B441): the hands' system builds it only where there is no browser, where nothing is ever drawn, so that a test
// can read where the joints and bones are off a scene. Three.js is imported here and in ./built.ts and ./clay-pose.ts:
// the hands' state and rules load in a test with no browser.
//
// Everything is set from the world alone on each draw: nothing of the state lives here.
import * as THREE from "three";
import { HAND_SIDES, type FiveFingers, type FrameInfo, type HandSide, type Pose, type Stage, type Vec3, type World } from "../core/world";
import { clamp01, qSafe } from "./math";
import { JOINT_NAMES, jointsOf } from "./skeleton";

const COLOUR = { left: 0xc9a27c, right: 0xd1ab85, watch: 0x2b2b2b } as const;
export const DRAWN = { jointRadiusM: 0.008, boneRadiusM: 0.006, palmM: [0.075, 0.02, 0.085] as const, palmAtM: [0, -0.012, -0.05] as const, watchM: [0.036, 0.008, 0.036] as const, watchAtM: [0, 0.018, 0.035] as const };

/** The bones: each joint to the one before it on its finger; the five first joints to the wrist. */
export const BONES: readonly (readonly [number, number])[] = JOINT_NAMES.flatMap((name, i): [number, number][] => {
  if (i === 0) return [];
  const first = name === "thumb-metacarpal" || name.endsWith("-finger-metacarpal");
  return [[first ? 0 : i - 1, i]];
});

interface DrawnHand {
  group: THREE.Group;
  joints: THREE.Mesh[];
  bones: THREE.Mesh[];
  palm: THREE.Mesh;
}
const UP = new THREE.Vector3(0, 1, 0);

const makeHand = (side: HandSide): DrawnHand => {
  const group = new THREE.Group();
  group.name = `hands.${side}-hand`;
  const material = new THREE.MeshStandardMaterial({
    color: COLOUR[side],
    roughness: 0.9,
    metalness: 0,
    envMapIntensity: 1,
    emissive: 0x000000,
    emissiveIntensity: 0,
  });
  const ball = new THREE.SphereGeometry(DRAWN.jointRadiusM, 10, 8);
  ball.computeBoundingBox();
  ball.computeBoundingSphere();
  const stick = new THREE.CylinderGeometry(DRAWN.boneRadiusM, DRAWN.boneRadiusM, 1, 8);
  stick.computeBoundingBox();
  stick.computeBoundingSphere();
  const joints = JOINT_NAMES.map((name) => {
    const m = new THREE.Mesh(ball, material);
    m.name = `${side}.${name}`;
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    group.add(m);
    return m;
  });
  const bones = BONES.map(([a, b]) => {
    const m = new THREE.Mesh(stick, material);
    m.name = `${side}.bone.${JOINT_NAMES[a]}.${JOINT_NAMES[b]}`;
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    group.add(m);
    return m;
  });
  const palmGeo = new THREE.BoxGeometry(DRAWN.palmM[0], DRAWN.palmM[1], DRAWN.palmM[2]);
  palmGeo.computeBoundingBox();
  palmGeo.computeBoundingSphere();
  const palm = new THREE.Mesh(palmGeo, material);
  palm.name = `${side}.palm`;
  palm.castShadow = true;
  palm.receiveShadow = true;
  palm.frustumCulled = false;
  group.add(palm);
  if (side === "left") {
    // the watch, on the back of the left wrist: a child of the palm so it turns with the wrist
    const watchGeo = new THREE.BoxGeometry(DRAWN.watchM[0], DRAWN.watchM[1], DRAWN.watchM[2]);
    watchGeo.computeBoundingBox();
    watchGeo.computeBoundingSphere();
    const watchMaterial = new THREE.MeshStandardMaterial({
      color: COLOUR.watch,
      roughness: 0.45,
      metalness: 0.35,
      envMapIntensity: 1,
      emissive: 0x000000,
      emissiveIntensity: 0,
    });
    const watch = new THREE.Mesh(watchGeo, watchMaterial);
    watch.name = "left.watch";
    watch.castShadow = true;
    watch.receiveShadow = true;
    watch.frustumCulled = false;
    watch.position.set(DRAWN.watchAtM[0] - DRAWN.palmAtM[0], DRAWN.watchAtM[1] - DRAWN.palmAtM[1], DRAWN.watchAtM[2] - DRAWN.palmAtM[2]);
    palm.add(watch);
  }
  return { group, joints, bones, palm };
};

const disposedHandsObjects = new WeakSet<THREE.Object3D>();

/** Disposes all unique geometries, materials, textures, and SkinnedMesh skeletons under `root` and removes it from its parent. Idempotent. */
export const disposeHandsObject = (root: THREE.Object3D): void => {
  if (disposedHandsObjects.has(root)) {
    root.parent?.remove(root);
    return;
  }
  disposedHandsObjects.add(root);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const skeletons = new Set<THREE.Skeleton>();
  root.traverse((o) => {
    const skinned = o as THREE.SkinnedMesh;
    if (skinned.isSkinnedMesh && skinned.skeleton) skeletons.add(skinned.skeleton);
    const mesh = o as THREE.Mesh;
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
  for (const skel of skeletons) skel.dispose();
  for (const tex of textures) tex.dispose();
  for (const mat of materials) mat.dispose();
  for (const geo of geometries) geo.dispose();
  root.parent?.remove(root);
};

export type HandsDrawer = ((world: Readonly<World>, frame: FrameInfo) => void) & {
  /** Removes both hand groups from the stage and disposes all geometries, materials, and textures. Idempotent. */
  dispose(): void;
};

/** Builds both hands under the stage's root and gives back the function that sets them from a world (with `.dispose()`). */
export const buildHands = (stage: Stage): HandsDrawer => {
  const left = makeHand("left");
  const right = makeHand("right");
  stage.root.add(left.group, right.group);
  const drawn = { left, right };
  const lastGood: Record<HandSide, { p: Vec3; q: Pose["q"] }> = {
    left: { p: [0, 0, 0], q: [0, 0, 0, 1] },
    right: { p: [0, 0, 0], q: [0, 0, 0, 1] },
  };
  const finiteBounded3 = (v: Vec3 | undefined): v is Vec3 =>
    Array.isArray(v) &&
    Number.isFinite(v[0]) &&
    Number.isFinite(v[1]) &&
    Number.isFinite(v[2]) &&
    Math.abs(v[0]) <= 1e6 &&
    Math.abs(v[1]) <= 1e6 &&
    Math.abs(v[2]) <= 1e6;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  let disposed = false;
  const drawFn = (world: Readonly<World>) => {
    if (disposed) return;
    for (const side of HAND_SIDES) {
      const hand = world.hands[side];
      const d = drawn[side];
      // (a wrist on its way to the lamp's handle, or back from it, is drawn where system.ts says: the drawn wrist)
      const at = world.hands.more?.[side]?.shown ?? hand?.wrist;
      const safeP: Vec3 = finiteBounded3(at?.p) ? [at.p[0], at.p[1], at.p[2]] : lastGood[side].p;
      const safeQ = at?.q ? qSafe(at.q) : lastGood[side].q;
      lastGood[side] = { p: safeP, q: safeQ };
      const safeWrist: Pose = { p: safeP, q: safeQ };
      // (a hand that has the lamp's chain is drawn at its curls on the handle, not at its pinch: system.ts, the chain in the hand)
      const safePinch = world.hands.more?.[side]?.chain ? 0 : clamp01(hand?.pinch ?? 0);
      const safeCurl: FiveFingers = [
        clamp01(hand?.curl?.[0] ?? 0),
        clamp01(hand?.curl?.[1] ?? 0),
        clamp01(hand?.curl?.[2] ?? 0),
        clamp01(hand?.curl?.[3] ?? 0),
        clamp01(hand?.curl?.[4] ?? 0),
      ];
      const around = world.hands.more?.[side]?.around;
      const j = jointsOf(side, safeWrist, safePinch, safeCurl, typeof around === "number" && Number.isFinite(around) ? around : 0);
      d.joints.forEach((m, i) => m.position.set(j[i * 7], j[i * 7 + 1], j[i * 7 + 2]));
      d.bones.forEach((m, i) => {
        const [from, to] = BONES[i];
        a.set(j[from * 7], j[from * 7 + 1], j[from * 7 + 2]);
        b.set(j[to * 7], j[to * 7 + 1], j[to * 7 + 2]);
        m.position.copy(a).add(b).multiplyScalar(0.5);
        const length = a.distanceTo(b);
        m.scale.set(1, Number.isFinite(length) ? Math.max(length, 1e-6) : 1e-6, 1);
        if (Number.isFinite(length) && length > 1e-9) m.quaternion.setFromUnitVectors(UP, b.sub(a).divideScalar(length));
      });
      d.palm.quaternion.set(safeQ[0], safeQ[1], safeQ[2], safeQ[3]);
      d.palm.position.set(DRAWN.palmAtM[0], DRAWN.palmAtM[1], DRAWN.palmAtM[2]).applyQuaternion(d.palm.quaternion);
      d.palm.position.x += safeP[0];
      d.palm.position.y += safeP[1];
      d.palm.position.z += safeP[2];
    }
  };
  return Object.assign(drawFn, {
    dispose() {
      if (disposed) return;
      disposed = true;
      disposeHandsObject(left.group);
      disposeHandsObject(right.group);
    },
  });
};
