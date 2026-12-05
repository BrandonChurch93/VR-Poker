// Poses a built man's bones for what is drawn of him on a tick: one performance's step, or the going-over
// from the pose he was in (src/scenes/men/drawn.ts; the lead's ruling B520 (2)). three.js is used here.
import * as THREE from "three";
import type { Drawn } from "./drawn";

/**
 * `pose(name, step)` writes every bone from rest and then the performance's step. The poser given back
 * writes the mix: the pose he was in first (itself a mix, where he was going over when the new one began),
 * then the new performance's step over it by its weight. Places and sizes go straight, turns the short way.
 */
export const makePoser = (bones: readonly THREE.Object3D[], pose: (name: string, step: number) => void): ((d: Readonly<Drawn>) => void) => {
  const fromP = bones.map(() => new THREE.Vector3());
  const fromQ = bones.map(() => new THREE.Quaternion());
  const fromS = bones.map(() => new THREE.Vector3());
  const q = new THREE.Quaternion();
  const poser = (d: Readonly<Drawn>): void => {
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
    pose(d.name, d.step);
    const w = Math.max(0, d.mix);
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      o.position.lerpVectors(fromP[i]!, o.position, w);
      q.copy(o.quaternion);
      o.quaternion.slerpQuaternions(fromQ[i]!, q, w);
      o.scale.lerpVectors(fromS[i]!, o.scale, w);
    }
  };
  return poser;
};
