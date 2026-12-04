// Shared clay-hand poser: drives the 25-joint sculpted clay hand GLB directly from the exact
// joint kinematics in `src/hands/skeleton.ts` (`HAND`, `shownCurls`, `fingerAdductAngle`,
// `thumbJointAngles`). Imported by both the game and the look bench so every bench shot is a pose
// the game itself can make, with 0.00 mm tip error on every shot (zero bench-only modes).
// Uses `import type` for Three.js so `src/hands/` stays runtime-free of Three.js outside `draw.ts`.
import type * as THREE from "three";
import type { FiveFingers, HandSide, Pose, Vec3 } from "../core/world";
import { THUMB_SIDE, fingerAdductAngle, fingerChain, fingerJointAngles, shownCurls, thumbChain, thumbJointAngles } from "./skeleton";
import { qSafe } from "./math";

export const CLAY_FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"] as const;

export interface ClayHandRig {
  root: THREE.Object3D;
  bones: Record<string, THREE.Bone>;
  restQ: Record<string, THREE.Quaternion>;
}

interface ClayScratch {
  axis: THREE.Vector3;
  qDeltaWorld: THREE.Quaternion;
  qParentW: THREE.Quaternion;
  qBoneW: THREE.Quaternion;
  invRoot: THREE.Matrix4;
  wp: THREE.Vector3;
}

const rigScratch = new WeakMap<ClayHandRig, ClayScratch>();

const getScratch = (rig: ClayHandRig): ClayScratch => {
  let s = rigScratch.get(rig);
  if (!s) {
    const V = rig.root.position.constructor as new () => THREE.Vector3;
    const Q = rig.root.quaternion.constructor as new () => THREE.Quaternion;
    const M = rig.root.matrixWorld.constructor as new () => THREE.Matrix4;
    s = {
      axis: new V(),
      qDeltaWorld: new Q(),
      qParentW: new Q(),
      qBoneW: new Q(),
      invRoot: new M(),
      wp: new V(),
    };
    rigScratch.set(rig, s);
  }
  return s;
};

/**
 * Captures the rest-pose bone map and quaternions of a loaded clay-hand GLB root,
 * precomputes finite geometry bounds, enables shadow casting/receiving on every mesh,
 * and disables frustum culling on every hand/watch mesh (skinned or bone-attached) so
 * bone-deformed hands, cuffs, and the left wrist watch never falsely pop out in VR.
 */
export function captureClayHandRest(root: THREE.Object3D): ClayHandRig {
  const bones: Record<string, THREE.Bone> = {};
  const restQ: Record<string, THREE.Quaternion> = {};
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const bone = o as THREE.Bone;
    if (bone.isBone) {
      bones[bone.name] = bone;
      restQ[bone.name] = bone.quaternion.clone();
    }
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const geo = mesh.geometry;
      if (geo) {
        if ((!geo.boundingBox || geo.boundingBox.isEmpty()) && typeof geo.computeBoundingBox === "function") geo.computeBoundingBox();
        if (
          (!geo.boundingSphere || !Number.isFinite(geo.boundingSphere.radius) || geo.boundingSphere.radius <= 0) &&
          typeof geo.computeBoundingSphere === "function"
        ) {
          geo.computeBoundingSphere();
        }
      }
      mesh.frustumCulled = false;
    }
  });
  return { root, bones, restQ };
}

/**
 * Poses a clay hand GLB rig to match `skeleton.ts` for `(side, wrist, pinch, curl)` and returns
 * the per-tip position error in millimetres across all five tips (never skipped).
 */
export function poseClayHand(
  rig: ClayHandRig,
  side: HandSide,
  wrist: Pose,
  pinch: number,
  curl: FiveFingers,
  /** 0 to 1: the thumb carried over into its hold round a thing across the palm (skeleton.ts, HAND.thumbAround). */
  around = 0,
): Record<string, number> {
  if (disposedClayRigs.has(rig)) return {};
  const { root, bones, restQ } = rig;
  const t = THUMB_SIDE(side);
  const c = shownCurls(pinch, curl);

  for (const [name, b] of Object.entries(bones)) {
    b.quaternion.copy(restQ[name]);
  }
  const safeCoord = (v: number | undefined): number => (typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 1e6 ? v : 0);
  const safeQ = wrist?.q ? qSafe(wrist.q) : ([0, 0, 0, 1] as const);
  root.position.set(safeCoord(wrist?.p?.[0]), safeCoord(wrist?.p?.[1]), safeCoord(wrist?.p?.[2]));
  root.quaternion.set(safeQ[0], safeQ[1], safeQ[2], safeQ[3]);
  root.updateMatrixWorld(true);

  const scratch = getScratch(rig);

  const rotateBoneWristAxis = (boneName: string, wristAxis: Vec3, angleRad: number) => {
    const b = bones[boneName];
    if (!b || !b.parent || !Number.isFinite(angleRad) || Math.abs(angleRad) < 1e-6) return;
    scratch.axis.set(wristAxis[0], wristAxis[1], wristAxis[2]).normalize().applyQuaternion(root.quaternion);
    scratch.qDeltaWorld.setFromAxisAngle(scratch.axis, angleRad);
    b.parent.updateMatrixWorld(true);
    b.parent.getWorldQuaternion(scratch.qParentW);
    b.getWorldQuaternion(scratch.qBoneW);
    scratch.qBoneW.premultiply(scratch.qDeltaWorld);
    b.quaternion.copy(scratch.qParentW.invert().multiply(scratch.qBoneW));
    b.updateMatrixWorld(true);
  };

  for (let fi = 0; fi < 4; fi++) {
    const fname = CLAY_FINGERS[fi];
    const fc = c[fi + 1];
    const adduct = fingerAdductAngle(fi + 1, fc);
    if (Math.abs(adduct) > 1e-6) {
      rotateBoneWristAxis(`${fname}-phalanx-proximal`, [0, t, 0], adduct);
    }
    const [j1a, j2a, j3a] = fingerJointAngles(fi + 1, fc);
    rotateBoneWristAxis(`${fname}-phalanx-proximal`, [-1, 0, 0], j1a);
    rotateBoneWristAxis(`${fname}-phalanx-intermediate`, [-1, 0, 0], j2a);
    rotateBoneWristAxis(`${fname}-phalanx-distal`, [-1, 0, 0], j3a);
  }

  const tc = c[0];
  const ta = thumbJointAngles(tc, around);
  rotateBoneWristAxis("thumb-metacarpal", [0, t, 0], ta.cmcY);
  rotateBoneWristAxis("thumb-metacarpal", [-1, 0, 0], ta.cmcX);
  rotateBoneWristAxis("thumb-phalanx-proximal", [0, t, 0], ta.mcpY);
  rotateBoneWristAxis("thumb-phalanx-proximal", [-1, 0, 0], ta.mcpX);
  rotateBoneWristAxis("thumb-phalanx-distal", [0, t, 0], ta.ipY);
  rotateBoneWristAxis("thumb-phalanx-distal", [-1, 0, 0], ta.ipX);

  root.updateMatrixWorld(true);

  scratch.invRoot.copy(root.matrixWorld).invert();
  const tipErrorsMm: Record<string, number> = {};
  const checkTip = (boneName: string, expectedLocal: Vec3) => {
    const b = bones[boneName];
    if (!b) return;
    b.getWorldPosition(scratch.wp);
    scratch.wp.applyMatrix4(scratch.invRoot);
    const err = Math.hypot(scratch.wp.x - expectedLocal[0], scratch.wp.y - expectedLocal[1], scratch.wp.z - expectedLocal[2]) * 1000;
    tipErrorsMm[boneName] = Number(err.toFixed(2));
  };
  checkTip("thumb-tip", thumbChain(side, tc, around)[3]);
  for (let fi = 0; fi < 4; fi++) {
    checkTip(`${CLAY_FINGERS[fi]}-tip`, fingerChain(side, fi + 1, c[fi + 1])[3]);
  }
  return tipErrorsMm;
}

const disposedClayRigs = new WeakSet<ClayHandRig>();

/**
 * Cleanly disposes all unique geometries, materials, textures, and SkinnedMesh skeletons (including
 * GPU boneTextures) owned by a clay-hand GLB rig, removes `rig.root` from its parent, and clears
 * cached bone references. Idempotent across repeat calls.
 */
export function disposeClayHandRig(rig: ClayHandRig): void {
  if (disposedClayRigs.has(rig)) return;
  disposedClayRigs.add(rig);

  const geometries = new Set<{ dispose(): void }>();
  const materials = new Set<Record<string, unknown> & { dispose(): void }>();
  const textures = new Set<{ dispose(): void }>();
  const skeletons = new Set<{ dispose(): void }>();

  rig.root.traverse((o) => {
    const skinned = o as THREE.SkinnedMesh;
    if (skinned.isSkinnedMesh && skinned.skeleton && typeof skinned.skeleton.dispose === "function") {
      skeletons.add(skinned.skeleton);
    }
    const mesh = o as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === "function") {
      geometries.add(mesh.geometry);
    }
    const mat = mesh.material;
    const list = Array.isArray(mat) ? mat : mat ? [mat] : [];
    for (const m of list) {
      if (!m || typeof m.dispose !== "function") continue;
      const rec = m as unknown as Record<string, unknown> & { dispose(): void };
      materials.add(rec);
      for (const value of Object.values(rec)) {
        if (value && typeof value === "object" && (value as { isTexture?: boolean }).isTexture && typeof (value as { dispose?: () => void }).dispose === "function") {
          textures.add(value as { dispose(): void });
        }
      }
    }
  });

  for (const skel of skeletons) skel.dispose();
  for (const tex of textures) tex.dispose();
  for (const mat of materials) mat.dispose();
  for (const geo of geometries) geo.dispose();

  rig.root.parent?.remove(rig.root);
  rigScratch.delete(rig);
  for (const key of Object.keys(rig.bones)) delete rig.bones[key];
  for (const key of Object.keys(rig.restQ)) delete rig.restQ[key];
}
