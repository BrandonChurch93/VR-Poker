import { Object3D, Quaternion, Vector3 } from "three";
import type { ManState } from "../../../core/world";
import { LOSS_TURNS, lossAt } from "../loss";

/** Keep the wrist exactly on its original mark. Its elbow lies on the
 * intersection of two spheres. Choose the outward side of that circle,
 * easing from the original elbow instead of taking the short way through
 * the chest when the bent forearm is nearly parallel to the upper arm. */
function armOf(bone: (name: string) => Object3D, side: string) {
  const upper = bone("upper_arm_" + side), fore = bone("forearm_" + side), hand = bone("hand_" + side);
  const shoulder = new Vector3(), elbow = new Vector3(), wrist = new Vector3(), goal = new Vector3();
  const dir = new Vector3(), pole = new Vector3(), u = new Vector3(), v = new Vector3();
  const outside = side === "L" ? new Vector3(1.8, -1, 1.1) : new Vector3(1.5, -2.5, -0.75);
  const q = new Quaternion(), turn = new Quaternion(), back = new Quaternion();
  const aim = (joint: Object3D, end: Object3D, there: Vector3) => {
    joint.getWorldPosition(u);
    end.getWorldPosition(v).sub(u).normalize();
    u.subVectors(there, u).normalize();
    turn.setFromUnitVectors(v, u);
    joint.parent!.getWorldQuaternion(back);
    turn.multiply(back).premultiply(back.invert());
    joint.quaternion.premultiply(turn);
    joint.updateMatrixWorld(true);
  };
  return {
    save() {
      upper.getWorldPosition(shoulder);
      fore.getWorldPosition(elbow);
      hand.getWorldPosition(wrist);
      hand.getWorldQuaternion(q);
    },
    solve(amount: number) {
      const a = shoulder.distanceTo(elbow), b = elbow.distanceTo(wrist);
      dir.subVectors(wrist, shoulder).normalize();
      pole.subVectors(elbow, shoulder);
      pole.addScaledVector(dir, -dir.dot(pole)).normalize().lerp(outside, amount);
      upper.getWorldPosition(shoulder);
      dir.subVectors(wrist, shoulder);
      const len = Math.max(1e-8, dir.length());
      dir.normalize();
      pole.addScaledVector(dir, -dir.dot(pole)).normalize();
      const along = (a*a - b*b + len*len) / (2*len);
      goal.copy(shoulder).addScaledVector(dir, along).addScaledVector(pole, Math.sqrt(Math.max(0, a*a - along*along)));
      aim(upper, fore, goal);
      aim(fore, hand, wrist);
      hand.parent!.getWorldQuaternion(back);
      hand.quaternion.copy(back.invert()).multiply(q);
      hand.updateMatrixWorld(true);
    },
  };
}

// The rig is freshly posed on every draw. Save BOTH wrists and rotations
// before folding the trunk, including the hand to which a cut has just given
// another job. No second hand target, root motion or changes in limb lengths.
export function makeLoss(root: Object3D, k: number) {
  const bone = (name: string) => {
    const o = root.getObjectByName(name);
    if (!o?.parent) throw new Error("built Donnie: missing " + name);
    return o;
  };
  const chain = ["spine_1", "chest", "neck"].map(bone);
  const axis = new Vector3(0, 0, 1), turn = new Quaternion(), back = new Quaternion();
  const arms = ["R", "L"].map(side => armOf(bone, side));
  return (s: ManState, tick: number) => {
    const amount = lossAt(s, tick, k);
    if (!amount) return false;
    for (const a of arms) a.save();
    chain.forEach((b, i) => {
      b.parent!.getWorldQuaternion(back);
      turn.setFromAxisAngle(axis, amount * LOSS_TURNS[i]);
      turn.multiply(back).premultiply(back.invert());
      b.quaternion.premultiply(turn);
      b.updateMatrixWorld(true);
    });
    for (const a of arms) a.solve(amount);
    return true;
  };
}
