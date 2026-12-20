import * as THREE from "three";
import type { ManState } from "../../../core/world";
import { TABLE } from "../../table/layout";
import { CIGAR_RETURN as move } from "./knock";
import { smoothstep01 } from "./plan";

// One existing cigar and its ember, never a second mesh or a table object.
// All points are world-space, except the two local ends supplied by the rig.
export function carryCigar(
  row: NonNullable<ManState["replacingCigar"]>, tick: number, k: number,
  node: THREE.Object3D, inner: THREE.Vector3, tip: THREE.Vector3,
  grip: THREE.Object3D, wrist: THREE.Object3D, reach: (at: THREE.Vector3) => void,
) {
  const step = row.since == null ? -1 : Math.floor((tick - row.since) / k);
  const fall = Math.max(0, Math.min(1, (tick - row.lost - 1) / (move.fall * k)));
  const lift = smoothstep01((step - move.reach) / (move.seat - move.reach));
  const share = smoothstep01(step / move.reach) * (1 - smoothstep01((step - move.seat) / (move.end - move.seat)));
  node.updateWorldMatrix(true, false);
  const mouth = inner.clone().applyMatrix4(node.matrixWorld);
  const axis = tip.clone().applyMatrix4(node.matrixWorld).sub(mouth);
  if (!row.seated && node.parent) {
    // Fall onto his own rail, clear of the cards. Keep the cigar level
    // there even if he turns to talk. End the lift at the live lip pose.
    const rail = new THREE.Vector3(-0.14, TABLE.feltY + TABLE.railRise + 0.012, -(TABLE.feltRadius + TABLE.radius) / 2);
    const at = new THREE.Vector3(...row.from).lerp(rail, fall);
    at.y = row.from[1] + (rail.y - row.from[1]) * fall * fall;
    at.lerp(mouth, lift);
    at.z += 0.09 * Math.sin(lift * Math.PI);
    const q = new THREE.Quaternion().setFromUnitVectors(axis.normalize(), new THREE.Vector3(1, 0, 0));
    q.slerp(new THREE.Quaternion(), 1 - fall * (1 - lift));
    const m = new THREE.Matrix4().makeRotationFromQuaternion(q);
    m.setPosition(at.sub(mouth.applyQuaternion(q)));
    m.multiply(node.matrixWorld).premultiply(node.parent.matrixWorld.clone().invert());
    m.decompose(node.position, node.quaternion, node.scale);
    node.updateMatrixWorld(true);
  }
  if (share <= 0) return;
  const target = inner.clone().lerp(tip, 0.42).applyMatrix4(node.matrixWorld);
  const here = grip.getWorldPosition(new THREE.Vector3());
  target.lerp(here, 1 - share);
  // Reach with the right arm alone. Correct for the moving hold-to-wrist
  // offset as the elbow bends, keeping the authored chest and left arm.
  const aim = new THREE.Vector3();
  for (let i = 0; i < 4; i++) {
    reach(wrist.getWorldPosition(aim).sub(here).add(target));
    grip.getWorldPosition(here);
  }
}
