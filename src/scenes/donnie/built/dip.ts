import { Object3D, Quaternion, Vector3 } from "three";
import type { ManState } from "../../../core/world";
import { bendAt, bentPoint, FOLD } from "../../men/dip";
import { solveArm } from "../../men/reach";

/** Pose is freshly laid on every draw, including a backwards seek. Keep the
 * original wrists before folding him. Letting his arms merely swing with his
 * spine takes his right fingers down through the lip of the table. */
export function makeDip(root: Object3D, k: number) {
  const bone = (name: string) => {
    const o = root.getObjectByProperty("name", name);
    if (!o?.parent) throw new Error("built Donnie: missing " + name);
    return o;
  };
  const trunk = bone("spine_1");
  const turn = new Quaternion(), pose = new Quaternion(), back = new Quaternion();
  const axis = new Vector3(1, 0, 0), pivot = new Vector3();
  const arms = (["R", "L"] as const).map(side => ({
    upper: bone("upper_arm_" + side), fore: bone("forearm_" + side), hand: bone("hand_" + side),
    goal: side === "R" ? new Vector3(0.73, 0.798, -0.404) : new Vector3(0.695, 0.849, -0.098),
    wrist: new Vector3(), q: new Quaternion(),
  }));
  return (s: ManState, tick: number) => {
    const angle = bendAt(s, tick, k);
    if (!angle) return false;
    const share = angle / FOLD;
    for (const a of arms) {
      a.hand.getWorldPosition(a.wrist);
      a.hand.getWorldQuaternion(a.q);
    }
    // Turn in room axes, not the axes of today's clip. No change to legs,
    // the root, either arm length or the position of the player's eyes.
    trunk.getWorldPosition(pivot);
    trunk.getWorldQuaternion(pose);
    turn.setFromAxisAngle(axis, angle);
    trunk.parent!.getWorldQuaternion(back).invert();
    trunk.quaternion.copy(back).multiply(turn).multiply(pose);
    pivot.fromArray(bentPoint(pivot.toArray(), angle));
    trunk.position.copy(trunk.parent!.worldToLocal(pivot));
    trunk.updateMatrixWorld(true);
    for (const a of arms) {
      a.wrist.lerp(a.goal, share);
      a.wrist.y += 0.15 * share * (1 - share);
      solveArm(a.upper, a.fore, a.hand, a.wrist, a.q);
    }
    return true;
  };
}
