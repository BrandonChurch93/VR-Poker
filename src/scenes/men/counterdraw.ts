import { Object3D, Quaternion, Vector3 } from "three";
import type { ManState } from "../../core/world";
import { counterLean, counterPose, leaned } from "./counter";
import { arm } from "./lineplay";
import { solveArm } from "./reach";

export function makeCounter(root: Object3D, k: number) {
  const reach = { R: arm(root, "R"), L: arm(root, "L") };
  const trunk = root.getObjectByName("spine_1");
  const limb = (end: string) => ({
    upper: root.getObjectByName("upper_arm_" + end),
    fore: root.getObjectByName("forearm_" + end),
    hand: root.getObjectByName("hand_" + end),
  });
  const arms = { L: limb("L"), R: limb("R") };
  const pivot = new Vector3(), wrist = new Vector3();
  const turn = new Quaternion(), pose = new Quaternion(), parent = new Quaternion(), q = new Quaternion();
  return (s: ManState, tick: number): boolean => {
    const p = counterPose(s, tick, k);
    if (!p) return false;
    const put = reach[p.side];
    if (!put) return false;
    const lean = counterLean(s, tick, k);
    if (!lean || !trunk?.parent) {
      put(p);
      return true;
    }
    const other = arms[p.side === "L" ? "R" : "L"];
    other.hand?.getWorldPosition(wrist);
    other.hand?.getWorldQuaternion(q);
    put(p, () => {
      trunk.getWorldPosition(pivot);
      trunk.getWorldQuaternion(pose);
      trunk.parent!.getWorldQuaternion(parent).invert();
      trunk.quaternion.copy(parent).multiply(turn.fromArray(lean.q)).multiply(pose);
      pivot.fromArray(leaned(pivot.toArray(), lean));
      trunk.position.copy(trunk.parent!.worldToLocal(pivot));
      trunk.updateMatrixWorld(true);
    });
    if (other.upper && other.fore && other.hand) solveArm(other.upper, other.fore, other.hand, wrist, q);
    return true;
  };
}
