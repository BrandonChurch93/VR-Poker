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
  /** Max ulnar deviation toward the pinky (+Z on hand_R, -Z on hand_L), degrees. */
  ulnarMaxDeg: 32.5,
  /** Minimum world-space distance (m) between left and right hand joints/fingertips before forearm swing-clear engages. */
  handClearanceM: 0.076,
  /** Approximate distal phalanx length (m) along local +Y to sample fingertips past `*_3_*` bone origins. */
  fingertipOffsetM: 0.035,
  /** Discrete transfer steps for forearm swing-clear (1/steps .. 1). */
  clearSteps: 8,
} as const;

/** The side the guard swung the forearms to: 1 the excess's own way, -1 the other way, 0 neither. */
export type WristWay = 1 | -1 | 0;

/**
 * B5748 (2): where no try reaches the clearance, a side handed in is kept unless the other side's best is
 * better by more than this (m). Worded from the count on 3216b9ca: of 101 such steps with a side on the step
 * before, the other side's best was the better on 10, by 0.00 to 2.42 mm, and by more on none.
 */
export const WRIST_KEEP_MARGIN_M = 0.003;

export interface WristGuard {
  /**
   * Applies the anatomical wrist clamp and (when needed) forearm hand-clearance transfer, and says the side
   * it swung the forearms to. `keep` is a side taken before (by the caller's own read in the same draw:
   * the guard keeps nothing): it is looked at only where no try reaches the clearance.
   */
  apply(keep?: WristWay): WristWay;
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
  if (!forearmR || !handR || !forearmL || !handL) return { apply: () => 0 };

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
  const qExRInv = new THREE.Quaternion();
  const qExLInv = new THREE.Quaternion();
  const qBaseForeR = new THREE.Quaternion();
  const qBaseForeL = new THREE.Quaternion();
  const qStep = new THREE.Quaternion();
  const qId = new THREE.Quaternion();
  const boxR = new THREE.Box3();
  const boxL = new THREE.Box3();
  const ptsR = Array.from({ length: bonesR.length + tipsR.length }, () => new THREE.Vector3());
  const ptsL = Array.from({ length: bonesL.length + tipsL.length }, () => new THREE.Vector3());

  // The parent of each hand bone where that parent is a hand bone read before it (the hand's own entry: null).
  // `collectHandBones` walks parent before child, so by the time such a bone is read its parent's world matrix
  // has been made current in this same reading.
  const parentsRead = (bones: THREE.Object3D[]): (THREE.Object3D | null)[] =>
    bones.map((b, i) => {
      const at = b.parent ? bones.indexOf(b.parent) : -1;
      return at >= 0 && at < i ? b.parent : null;
    });
  const readR = parentsRead(bonesR);
  const readL = parentsRead(bonesL);

  const sampleHand = (bones: THREE.Object3D[], read: (THREE.Object3D | null)[], tips: THREE.Object3D[], pts: THREE.Vector3[], box: THREE.Box3): void => {
    box.makeEmpty();
    let k = 0;
    for (let i = 0; i < bones.length; i++) {
      const p = pts[k++]!;
      const b = bones[i]!;
      // `getWorldPosition` walks up every parent to the top and builds each one's matrix again before it builds
      // the bone's own: for the 20-odd bones of a hand that is the same walk 20-odd times, and this reading is
      // made up to 17 times in one call of the guard (the lead's B3371, B3712: 0.887 of the guard's 1.104 ms a
      // draw in the dearest 1,000 ticks of seed 2's night). The hand itself is still read that way, which makes
      // its parents current. A bone whose parent was read before it in this reading builds its own matrix from
      // that parent's alone: the same arithmetic on the same numbers, once. Nothing is kept from one reading
      // to the next.
      if (read[i] !== null && b.parent === read[i]) {
        b.updateWorldMatrix(false, false);
        p.setFromMatrixPosition(b.matrixWorld);
      } else {
        b.getWorldPosition(p);
      }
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

  const minHandDistSq = (): number => {
    sampleHand(bonesR, readR, tipsR, ptsR, boxR);
    sampleHand(bonesL, readL, tipsL, ptsL, boxL);
    if (!boxR.intersectsBox(boxL)) return Infinity;
    let best = Infinity;
    for (let i = 0; i < ptsR.length; i++) {
      const a = ptsR[i]!;
      for (let j = 0; j < ptsL.length; j++) {
        const d2 = a.distanceToSquared(ptsL[j]!);
        if (d2 < best) best = d2;
      }
    }
    return best;
  };

  const applyForearmTransfer = (clampedR: boolean, clampedL: boolean, alpha: number, invert: boolean): number => {
    if (clampedR) {
      qStep.copy(qId).slerp(invert ? qExRInv : qExR, alpha);
      forearmR.quaternion.copy(qBaseForeR).multiply(qStep);
    }
    if (clampedL) {
      qStep.copy(qId).slerp(invert ? qExLInv : qExL, alpha);
      forearmL.quaternion.copy(qBaseForeL).multiply(qStep);
    }
    // Only the forearms were turned since the guard's own build of the whole body (in `apply`, before the first
    // reading), so only the turned forearms' own subtrees are built again: the same arithmetic on the same
    // numbers for every object under them, and no other object's numbers have changed. The whole body was built
    // here for each of up to 17 tries (the lead's B4187: 54.58 builds a draw on the draws of "shuffle (cut in)"
    // in the dearest 1,000 ticks of seed 2's night, film, 0.709 of the guard's 1.358 ms a draw there).
    if (clampedR) forearmR.updateMatrixWorld(true);
    if (clampedL) forearmL.updateMatrixWorld(true);
    return minHandDistSq();
  };

  const apply = (keep: WristWay = 0): WristWay => {
    const clampedR = clampWrist(handR, true, qExR);
    const clampedL = clampWrist(handL, false, qExL);
    if (!clampedR && !clampedL) return 0;

    root.updateMatrixWorld(true);
    const d0 = minHandDistSq();
    if (d0 >= clearSq) return 0;

    qBaseForeR.copy(forearmR.quaternion);
    qBaseForeL.copy(forearmL.quaternion);
    if (clampedR) qExRInv.copy(qExR).invert();
    if (clampedL) qExLInv.copy(qExL).invert();

    // Try the natural excess-transfer direction (+qExcess) first so hand world orientation is preserved
    // whenever it separates the hands (e.g. deal.3). Only if +qExcess drives the hands closer than d0
    // (e.g. deal.1 steps 16-19) fall back to the opposite swing (-qExcess), and never leave them closer than d0.
    let bestPosDistSq = d0;
    let bestPosAlpha = 0;
    for (let step = 1; step <= WRIST_LIMITS.clearSteps; step++) {
      const alpha = step / WRIST_LIMITS.clearSteps;
      const d = applyForearmTransfer(clampedR, clampedL, alpha, false);
      if (d > bestPosDistSq) {
        bestPosDistSq = d;
        bestPosAlpha = alpha;
      }
      if (d >= clearSq) return 1;
    }
    let bestNegDistSq = d0;
    let bestNegAlpha = 0;
    for (let step = 1; step <= WRIST_LIMITS.clearSteps; step++) {
      const alpha = step / WRIST_LIMITS.clearSteps;
      const d = applyForearmTransfer(clampedR, clampedL, alpha, true);
      if (d > bestNegDistSq) {
        bestNegDistSq = d;
        bestNegAlpha = alpha;
      }
      if (d >= clearSq) return -1;
    }
    // B5748 (2): no try reached the clearance. The side handed in is kept, at its own best share, unless the
    // other side's best is better by more than the margin (the side changed between two steps next to one
    // another on a 0.8 mm difference between the two bests: 64.9 mm of his left wrist in the step after a cut).
    if (keep === 1 && bestPosAlpha > 0 && Math.sqrt(bestNegDistSq) - Math.sqrt(bestPosDistSq) <= WRIST_KEEP_MARGIN_M) {
      applyForearmTransfer(clampedR, clampedL, bestPosAlpha, false);
      return 1;
    }
    if (keep === -1 && bestNegAlpha > 0 && Math.sqrt(bestPosDistSq) - Math.sqrt(bestNegDistSq) <= WRIST_KEEP_MARGIN_M) {
      applyForearmTransfer(clampedR, clampedL, bestNegAlpha, true);
      return -1;
    }
    if (bestPosDistSq >= bestNegDistSq && bestPosAlpha > 0) {
      applyForearmTransfer(clampedR, clampedL, bestPosAlpha, false);
      return 1;
    } else if (bestNegAlpha > 0) {
      applyForearmTransfer(clampedR, clampedL, bestNegAlpha, true);
      return -1;
    } else {
      forearmR.quaternion.copy(qBaseForeR);
      forearmL.quaternion.copy(qBaseForeL);
      // Both forearms put back as they came: their subtrees alone, as in a try.
      forearmR.updateMatrixWorld(true);
      forearmL.updateMatrixWorld(true);
      return 0;
    }
  };

  return { apply };
};
