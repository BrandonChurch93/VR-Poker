import * as THREE from "three";

// A late arm pose can put the cuff into a standing stack after the usual money solve.
// Keep the hold fixed. First swivel about the shoulder-wrist line and restore the
// hand's turn in the room. If the hand itself is caught, the second axis goes through
// the hold instead: the hand can turn about its grip but cannot move the grip.
export const clearAtGrip = (upper: THREE.Object3D, hand: THREE.Object3D, hold: THREE.Object3D, depth: () => number): void => {
  if (!upper.parent || !hand.parent) return;
  let best = depth();
  if (best <= 0) return;
  const shoulder = upper.getWorldPosition(new THREE.Vector3());
  const wrist = hand.getWorldPosition(new THREE.Vector3());
  const grip = hold.getWorldPosition(new THREE.Vector3());
  const upperTurn = upper.getWorldQuaternion(new THREE.Quaternion());
  const handTurn = hand.getWorldQuaternion(new THREE.Quaternion());
  const parentInv = upper.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
  const originalHand = hand.quaternion.clone();
  const bestUpper = upper.quaternion.clone(), bestHand = originalHand.clone();
  const q = new THREE.Quaternion();
  const axes = [wrist.sub(shoulder).normalize(), grip.sub(shoulder).normalize()];
  // Prefer keeping the wrist and every finger in place over turning the grip.
  for (const axis of axes) {
    for (let degree = 1; degree <= 25; degree++) {
      for (const sign of [1, -1]) {
        q.setFromAxisAngle(axis, sign * degree * Math.PI / 180);
        upper.quaternion.copy(parentInv).multiply(q).multiply(upperTurn);
        hand.quaternion.copy(originalHand);
        upper.updateMatrixWorld(true);
        if (axis === axes[0]) {
          hand.quaternion.copy(hand.parent.getWorldQuaternion(q).invert()).multiply(handTurn);
          hand.updateMatrixWorld(true);
        }
        const next = depth();
        if (next <= 0) return;
        if (next < best) {
          best = next;
          bestUpper.copy(upper.quaternion);
          bestHand.copy(hand.quaternion);
        }
      }
    }
  }
  upper.quaternion.copy(bestUpper);
  hand.quaternion.copy(bestHand);
  upper.updateMatrixWorld(true);
};
