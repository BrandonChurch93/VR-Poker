// Poses a built man's bones for what is drawn of him on a tick: one performance's step, or the going-over
// from the pose he was in (src/scenes/men/drawn.ts; the lead's rulings B520 (2) and B843 (2)). three.js is used here.
import * as THREE from "three";
import { AHEAD_BONES, type Drawn } from "./drawn";

/**
 * `pose(name, step)` writes every bone from rest and then the performance's step. The poser given back
 * writes a going-over: the new performance's step, and on every bone what is left (`1 - mix`) of the gap
 * between the pose he was in (itself a going-over, where he was in one when the new one began) and the new
 * performance's pose on the step the going-over began. Places and sizes go straight, turns the short way. On
 * that first step it is `mix` of the new pose over the old one; after it the performance's own steps go
 * through whole and only the gap fades. An arm ahead (`Drawn.ahead`): nothing is laid on its bones.
 */
export const makePoser = (bones: readonly THREE.Object3D[], pose: (name: string, step: number) => void): ((d: Readonly<Drawn>) => void) => {
  const fromP = bones.map(() => new THREE.Vector3());
  const fromQ = bones.map(() => new THREE.Quaternion());
  const fromS = bones.map(() => new THREE.Vector3());
  const overP = bones.map(() => new THREE.Vector3());
  const overQ = bones.map(() => new THREE.Quaternion());
  const overS = bones.map(() => new THREE.Vector3());
  const q = new THREE.Quaternion();
  const none = new THREE.Quaternion();
  const aheadL = bones.map((o) => AHEAD_BONES.L.includes(o.name));
  const aheadR = bones.map((o) => AHEAD_BONES.R.includes(o.name));
  const restP = bones.map(() => new THREE.Vector3());
  const restQ = bones.map(() => new THREE.Quaternion());
  const restS = bones.map(() => new THREE.Vector3());
  const poser = (d: Readonly<Drawn>): void => {
    under(d);
    if (!d.arm) return;
    // An arm that stands in another performance's step whole: the rest of him is kept, that step written, and the rest put back.
    const its = d.arm.side === "L" ? aheadL : aheadR;
    for (let i = 0; i < bones.length; i++) {
      if (its[i]) continue;
      const o = bones[i]!;
      restP[i]!.copy(o.position);
      restQ[i]!.copy(o.quaternion);
      restS[i]!.copy(o.scale);
    }
    pose(d.arm.name, d.arm.step);
    for (let i = 0; i < bones.length; i++) {
      if (its[i]) continue;
      const o = bones[i]!;
      o.position.copy(restP[i]!);
      o.quaternion.copy(restQ[i]!);
      o.scale.copy(restS[i]!);
    }
  };
  const under = (d: Readonly<Drawn>): void => {
    if (!d.from || d.mix === undefined || d.mix >= 1) {
      pose(d.name, d.step);
      return;
    }
    poser(d.from);
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      fromP[i]!.copy(o.position);
      fromQ[i]!.copy(o.quaternion);
      fromS[i]!.copy(o.scale);
    }
    const left = 1 - Math.max(0, d.mix);
    const over = d.over ?? d;
    const ahead = d.ahead === "L" ? aheadL : d.ahead === "R" ? aheadR : null;
    if (over.name === d.name && over.step === d.step) {
      // The step the going-over began on: the new pose, the old one laid over it by what is left.
      pose(d.name, d.step);
      for (let i = 0; i < bones.length; i++) {
        if (ahead?.[i]) continue;
        const o = bones[i]!;
        o.position.lerp(fromP[i]!, left);
        o.quaternion.slerp(fromQ[i]!, left);
        o.scale.lerp(fromS[i]!, left);
      }
      return;
    }
    pose(over.name, over.step);
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      overP[i]!.copy(o.position);
      overQ[i]!.copy(o.quaternion);
      overS[i]!.copy(o.scale);
    }
    pose(d.name, d.step);
    for (let i = 0; i < bones.length; i++) {
      if (ahead?.[i]) continue;
      const o = bones[i]!;
      o.position.addScaledVector(fromP[i]!.sub(overP[i]!), left);
      // The turn from the first pose to the old one, in the parent's frame, by what is left, before the step's own.
      q.copy(fromQ[i]!).multiply(overQ[i]!.invert());
      o.quaternion.premultiply(none.identity().slerp(q, left));
      o.scale.addScaledVector(fromS[i]!.sub(overS[i]!), left);
    }
  };
  return poser;
};
