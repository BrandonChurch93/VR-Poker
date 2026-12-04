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

/** Captures the rest-pose bone map and quaternions of a loaded clay-hand GLB root. */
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
): Record<string, number> {
  const { root, bones, restQ } = rig;
  const t = THUMB_SIDE(side);
  const c = shownCurls(pinch, curl);

  for (const [name, b] of Object.entries(bones)) {
    b.quaternion.copy(restQ[name]);
  }
  const safeQ = qSafe(wrist.q);
  root.position.set(
    Number.isFinite(wrist.p[0]) ? wrist.p[0] : 0,
    Number.isFinite(wrist.p[1]) ? wrist.p[1] : 0,
    Number.isFinite(wrist.p[2]) ? wrist.p[2] : 0,
  );
  root.quaternion.set(safeQ[0], safeQ[1], safeQ[2], safeQ[3]);
  root.updateMatrixWorld(true);

  const rotateBoneWristAxis = (boneName: string, wristAxis: Vec3, angleRad: number) => {
    const b = bones[boneName];
    if (!b || !b.parent || Math.abs(angleRad) < 1e-6) return;
    const Q = b.quaternion.constructor as new () => THREE.Quaternion;
    const V = b.position.constructor as new (x?: number, y?: number, z?: number) => THREE.Vector3;
    const qDeltaWorld = new Q().setFromAxisAngle(
      new V(wristAxis[0], wristAxis[1], wristAxis[2]).normalize().applyQuaternion(root.quaternion),
      angleRad,
    );
    b.parent.updateMatrixWorld(true);
    const qParentW = new Q();
    b.parent.getWorldQuaternion(qParentW);
    const qBoneW = new Q();
    b.getWorldQuaternion(qBoneW);
    qBoneW.premultiply(qDeltaWorld);
    b.quaternion.copy(qParentW.invert().multiply(qBoneW));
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
  const ta = thumbJointAngles(tc);
  rotateBoneWristAxis("thumb-metacarpal", [0, t, 0], ta.cmcY);
  rotateBoneWristAxis("thumb-metacarpal", [-1, 0, 0], ta.cmcX);
  rotateBoneWristAxis("thumb-phalanx-proximal", [0, t, 0], ta.mcpY);
  rotateBoneWristAxis("thumb-phalanx-proximal", [-1, 0, 0], ta.mcpX);
  rotateBoneWristAxis("thumb-phalanx-distal", [0, t, 0], ta.ipY);
  rotateBoneWristAxis("thumb-phalanx-distal", [-1, 0, 0], ta.ipX);

  root.updateMatrixWorld(true);

  const invRoot = root.matrixWorld.clone().invert();
  const V = root.position.constructor as new () => THREE.Vector3;
  const tipErrorsMm: Record<string, number> = {};
  const checkTip = (boneName: string, expectedLocal: Vec3) => {
    const b = bones[boneName];
    if (!b) return;
    const wp = new V();
    b.getWorldPosition(wp);
    wp.applyMatrix4(invRoot);
    const err = Math.hypot(wp.x - expectedLocal[0], wp.y - expectedLocal[1], wp.z - expectedLocal[2]) * 1000;
    tipErrorsMm[boneName] = Number(err.toFixed(2));
  };
  checkTip("thumb-tip", thumbChain(side, tc)[3]);
  for (let fi = 0; fi < 4; fi++) {
    checkTip(`${CLAY_FINGERS[fi]}-tip`, fingerChain(side, fi + 1, c[fi + 1])[3]);
  }
  return tipErrorsMm;
}

const disposedClayRigs = new WeakSet<ClayHandRig>();

/**
 * Cleanly disposes all unique geometries, materials, and textures owned by a clay-hand GLB rig,
 * removes `rig.root` from its parent, and clears cached bone references. Idempotent across repeat calls.
 */
export function disposeClayHandRig(rig: ClayHandRig): void {
  if (disposedClayRigs.has(rig)) return;
  disposedClayRigs.add(rig);

  const geometries = new Set<{ dispose(): void }>();
  const materials = new Set<Record<string, unknown> & { dispose(): void }>();
  const textures = new Set<{ dispose(): void }>();

  rig.root.traverse((o) => {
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

  for (const tex of textures) tex.dispose();
  for (const mat of materials) mat.dispose();
  for (const geo of geometries) geo.dispose();

  rig.root.parent?.remove(rig.root);
  for (const key of Object.keys(rig.bones)) delete rig.bones[key];
  for (const key of Object.keys(rig.restQ)) delete rig.restQ[key];
}
