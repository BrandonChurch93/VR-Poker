// ANATOMICAL WRIST GUARD AND HAND-TO-HAND CLEARANCE FOR THE BUILT SAL (Call 252 / M162 pt 8(b)).
//
// In some body performances (most visibly `sal.action.deal.3` at steps 22-24, where `hand_R` reaches
// +79.6 deg ulnar deviation), extreme radial/ulnar wrist bend folds the ulnar or radial edge of the
// palm up to 5.4 cm proximal to the wrist pivot, swallowing the fist into the shirt cuff (-7 mm) and
// jacket cuff (-21 mm).
//
// Two-stage pure-rotation guard (zero bone stretching, zero frame-to-frame history):
//   1. Clamp `hand_R` and `hand_L` local rotation in intrinsic `YXZ` order (axial forearm twist Y
//      preserved; flexion/extension X clamped to +/-45 deg; radial deviation toward thumb clamped
//      to 15 deg; ulnar deviation toward pinky clamped to 35.5 deg, preserving the home pose's
//      35.2 deg ulnar rest to 0.000 mm).
//   2. When a wrist was clamped AND the left and right hand bone chains come within collision range
//      (`handClearanceM`), transfer the minimal fraction alpha in (0, 1] of the clamped excess
//      rotation (`qExcess = qRaw * qClamped^-1`) onto the parent forearm bone so the two hands clear
//      each other while preserving the hand's world aiming direction and bone lengths.
import * as THREE from "three";

const DEG = Math.PI / 180;

export const WRIST_LIMITS = {
  /** Max palmar flexion / dorsal extension around local X (YXZ order), degrees. */
  flexMaxDeg: 45,
  /** Max radial deviation toward the thumb (-Z on hand_R, +Z on hand_L), degrees. */
  radialMaxDeg: 15,
  /** Max ulnar deviation toward the pinky (+Z on hand_R, -Z on hand_L), degrees. Home pose is 35.2 deg. */
  ulnarMaxDeg: 35.5,
  /** Minimum world-space distance (m) between left and right hand joints/fingertips before forearm swing-clear engages. */
  handClearanceM: 0.06,
  /** Approximate distal phalanx length (m) along local +Y to sample fingertips past `*_3_*` bone origins. */
  fingertipOffsetM: 0.035,
  /** Discrete transfer steps for forearm swing-clear (1/steps .. 1). */
  clearSteps: 8,
} as const;

export interface WristGuard {
  /** Applies the anatomical wrist clamp and (when needed) forearm hand-clearance transfer. */
  apply(): void;
}

const collectHandBones = (hand: THREE.Object3D): THREE.Object3D[] => {
  const out: THREE.Object3D[] = [];
  hand.traverse((o) => {
    if ((o as THREE.Bone).isBone) out.push(o);
  });
  return out;
};

export const makeWristGuard = (root: THREE.Object3D): WristGuard => {
  const forearmR = root.getObjectByName("forearm_R");
  const handR = root.getObjectByName("hand_R");
  const forearmL = root.getObjectByName("forearm_L");
  const handL = root.getObjectByName("hand_L");
  if (!forearmR || !handR || !forearmL || !handL) return { apply: () => {} };

  const bonesR = collectHandBones(handR);
  const bonesL = collectHandBones(handL);
  const tipsR = bonesR.filter((b) => /_3_R$/.test(b.name));
  const tipsL = bonesL.filter((b) => /_3_L$/.test(b.name));

  const flexMax = WRIST_LIMITS.flexMaxDeg * DEG;
  const radialMax = WRIST_LIMITS.radialMaxDeg * DEG;
  const ulnarMax = WRIST_LIMITS.ulnarMaxDeg * DEG;
  const clearM = WRIST_LIMITS.handClearanceM;
  const clearSq = clearM * clearM;
  const tipOffset = WRIST_LIMITS.fingertipOffsetM;

  const euler = new THREE.Euler(0, 0, 0, "YXZ");
  const qRaw = new THREE.Quaternion();
  const qClamped = new THREE.Quaternion();
  const qExR = new THREE.Quaternion();
  const qExL = new THREE.Quaternion();
  const qBaseForeR = new THREE.Quaternion();
  const qBaseForeL = new THREE.Quaternion();
  const qStep = new THREE.Quaternion();
  const qId = new THREE.Quaternion();
  const boxR = new THREE.Box3();
  const boxL = new THREE.Box3();
  const ptsR = Array.from({ length: bonesR.length + tipsR.length }, () => new THREE.Vector3());
  const ptsL = Array.from({ length: bonesL.length + tipsL.length }, () => new THREE.Vector3());

  const sampleHand = (bones: THREE.Object3D[], tips: THREE.Object3D[], pts: THREE.Vector3[], box: THREE.Box3): void => {
    box.makeEmpty();
    let k = 0;
    for (let i = 0; i < bones.length; i++) {
      const p = pts[k++]!;
      bones[i]!.getWorldPosition(p);
      box.expandByPoint(p);
    }
    for (let i = 0; i < tips.length; i++) {
      const p = pts[k++]!.set(0, tipOffset, 0).applyMatrix4(tips[i]!.matrixWorld);
      box.expandByPoint(p);
    }
    box.expandByScalar(clearM * 0.5);
  };

  const clampWrist = (hand: THREE.Object3D, isRight: boolean, outExcess: THREE.Quaternion): boolean => {
    qRaw.copy(hand.quaternion);
    euler.setFromQuaternion(qRaw, "YXZ");
    const cx = THREE.MathUtils.clamp(euler.x, -flexMax, flexMax);
    const cz = isRight
      ? THREE.MathUtils.clamp(euler.z, -radialMax, ulnarMax)
      : THREE.MathUtils.clamp(euler.z, -ulnarMax, radialMax);
    if (cx === euler.x && cz === euler.z) return false;
    euler.x = cx;
    euler.z = cz;
    qClamped.setFromEuler(euler);
    hand.quaternion.copy(qClamped);
    // qRaw = qExcess * qClamped  =>  qExcess = qRaw * qClamped^-1
    outExcess.copy(qClamped).invert().premultiply(qRaw);
    return true;
  };

  const handsTooClose = (): boolean => {
    sampleHand(bonesR, tipsR, ptsR, boxR);
    sampleHand(bonesL, tipsL, ptsL, boxL);
    if (!boxR.intersectsBox(boxL)) return false;
    for (let i = 0; i < ptsR.length; i++) {
      const a = ptsR[i]!;
      for (let j = 0; j < ptsL.length; j++) {
        if (a.distanceToSquared(ptsL[j]!) < clearSq) return true;
      }
    }
    return false;
  };

  const apply = (): void => {
    const clampedR = clampWrist(handR, true, qExR);
    const clampedL = clampWrist(handL, false, qExL);
    if (!clampedR && !clampedL) return;

    root.updateMatrixWorld(true);
    if (!handsTooClose()) return;

    qBaseForeR.copy(forearmR.quaternion);
    qBaseForeL.copy(forearmL.quaternion);
    for (let step = 1; step <= WRIST_LIMITS.clearSteps; step++) {
      const alpha = step / WRIST_LIMITS.clearSteps;
      if (clampedR) {
        qStep.copy(qId).slerp(qExR, alpha);
        forearmR.quaternion.copy(qBaseForeR).multiply(qStep);
      }
      if (clampedL) {
        qStep.copy(qId).slerp(qExL, alpha);
        forearmL.quaternion.copy(qBaseForeL).multiply(qStep);
      }
      root.updateMatrixWorld(true);
      if (!handsTooClose()) return;
    }
  };

  return { apply };
};
