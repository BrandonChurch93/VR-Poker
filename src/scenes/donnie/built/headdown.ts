import { Object3D, Quaternion, Vector3 } from "three";
import type { ManState } from "../../../core/world";
import { HEAD_DOWN_WRISTS, headDownAt, headDownTurn } from "../../men/headdown";
import { solveArm } from "../../men/reach";

/** Donnie's head down to the table (the script's F1.41; the numbers and the why: ../../men/headdown.ts).
 * The pose is freshly laid on every draw, a backwards seek too: nothing is kept here between draws.
 * Four bones are turned about the room's z, each where it is jointed and with all above it: a turn alone,
 * no bone is moved from its parent. His wrists are kept: where the clip has them, moved to their rest on the rail by the share his head is down,
 * so no hand is carried through the table or his chest by the turn of his trunk. */
export function makeHeadDown(root: Object3D, k: number) {
  const bone = (name: string) => {
    const o = root.getObjectByProperty("name", name);
    if (!o?.parent) throw new Error("built Donnie: missing " + name);
    return o;
  };
  const chain = ["spine_1", "chest", "neck", "head"].map((name) => ({ bone: bone(name), q: new Quaternion() }));
  const turn = new Quaternion(), back = new Quaternion();
  const axis = new Vector3(0, 0, 1);
  const arms = (["R", "L"] as const).map((side) => ({
    upper: bone("upper_arm_" + side), fore: bone("forearm_" + side), hand: bone("hand_" + side),
    goal: new Vector3().fromArray(HEAD_DOWN_WRISTS[side]), wrist: new Vector3(), q: new Quaternion(),
  }));
  return (s: ManState, tick: number): boolean => {
    const share = headDownAt(s, tick, k);
    if (!share) return false;
    for (const a of arms) {
      a.hand.getWorldPosition(a.wrist);
      a.hand.getWorldQuaternion(a.q);
    }
    // Every bone as the clip has it, read before one is moved.
    for (const c of chain) c.bone.getWorldQuaternion(c.q);
    chain.forEach((c, i) => {
      turn.setFromAxisAngle(axis, headDownTurn(share, i));
      c.bone.parent!.getWorldQuaternion(back).invert();
      c.bone.quaternion.copy(back).multiply(turn).multiply(c.q);
      c.bone.updateMatrixWorld(true);
    });
    for (const a of arms) {
      a.wrist.lerp(a.goal, share);
      solveArm(a.upper, a.fore, a.hand, a.wrist, a.q);
    }
    return true;
  };
}
