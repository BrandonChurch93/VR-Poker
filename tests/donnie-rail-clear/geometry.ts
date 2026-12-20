// Adapted from the independent B14778 observer at a48c92cca.
// Geometric predicates from men.reserve-payment.test.ts (B8993/B9004).
// Keep this probe independent of the original suite's pinned action times.
import * as THREE from "three";
import { kindOf } from "../../src/scenes/table/kinds";

export const skinOf = (root: THREE.Object3D, all = false) => {
  const pads: { mesh: THREE.SkinnedMesh; i: number }[] = [];
  root.traverse(o => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const indices = mesh.geometry.getAttribute("skinIndex");
    const weights = mesh.geometry.getAttribute("skinWeight");
    for (let i = 0; i < indices.count; i++) {
      let best = 0;
      for (let j = 1; j < 4; j++) if (weights.getComponent(i, j) > weights.getComponent(i, best)) best = j;
      const bone = mesh.skeleton.bones[indices.getComponent(i, best)]!;
      const pattern = all ? /^(hand|(?:thumb|index|middle|ring|little|pinky)_\d+)_R$/ : /^(thumb|index|middle|ring|little|pinky)_3_R$/;
      if (pattern.test(bone.name)) pads.push({ mesh, i });
    }
  });
  const skeletons = new Set(pads.map(p => p.mesh.skeleton));
  return () => {
    for (const skeleton of skeletons) skeleton.update();
    return pads.map(({ mesh, i }) => mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
  };
};

export type Box = { id: string; center: THREE.Vector3; turn: THREE.Quaternion };
export const [width, height, depth] = kindOf("stack").size;

// Flat stack boxes: shared vertical axis and both horizontal axes of
// each box. Faces touching exactly are not a volume intersection.
export const outlinesMeet = (a: Box, b: Box, otherWidth = width, otherDepth = depth) => {
  const delta = a.center.clone().sub(b.center);
  const axes = [a, b].map(o => [
    new THREE.Vector3(1, 0, 0).applyQuaternion(o.turn),
    new THREE.Vector3(0, 0, 1).applyQuaternion(o.turn),
  ] as const);
  return axes.flat().every(v => {
    const span = axes.reduce((sum, [x, z], i) => sum + ((i ? otherWidth : width) * Math.abs(v.dot(x)) + (i ? otherDepth : depth) * Math.abs(v.dot(z))) / 2, 0);
    return Math.abs(delta.dot(v)) < span - 1e-9;
  });
};
export const overlap = (a: Box, b: Box) => Math.abs(a.center.y - b.center.y) < height - 1e-9 && outlinesMeet(a, b);

// Certify separation over the entire tick, not only its endpoints. Use
// a fixed horizontal axis and bound every turning corner's travel by its
// arc length. Linear centre travel has its minimum at one of the endpoints.
export const clearThrough = (a: Box, b: Box, nextA: Box, nextB: Box, depthLeft = 8): boolean => {
  const y = a.center.y - b.center.y, nextY = nextA.center.y - nextB.center.y;
  if (Math.min(y, nextY) >= height - 1e-9 || Math.max(y, nextY) <= -height + 1e-9) return true;
  const turn = Math.hypot(width, depth) / 2 * (a.turn.angleTo(nextA.turn) + b.turn.angleTo(nextB.turn));
  const axes = [a, b].map(o => [new THREE.Vector3(1, 0, 0).applyQuaternion(o.turn), new THREE.Vector3(0, 0, 1).applyQuaternion(o.turn)] as const);
  if (axes.flat().some(axis => {
    const span = axes.reduce((sum, [x, z]) => sum + (width * Math.abs(axis.dot(x)) + depth * Math.abs(axis.dot(z))) / 2, turn);
    const from = axis.dot(a.center) - axis.dot(b.center), to = axis.dot(nextA.center) - axis.dot(nextB.center);
    return Math.min(from, to) > span || Math.max(from, to) < -span;
  })) return true;
  if (!depthLeft) return false;
  const middle = (p: Box, q: Box) => ({ id: p.id, center: p.center.clone().lerp(q.center, 0.5), turn: p.turn.clone().slerp(q.turn, 0.5) });
  const midA = middle(a, nextA), midB = middle(b, nextB);
  return clearThrough(a, b, midA, midB, depthLeft - 1) && clearThrough(midA, midB, nextA, nextB, depthLeft - 1);
};

// Independent upright glass vs flat stack witness. Positive values are
// separations; both must be negative for volume intersection. Project the
// stack onto its own horizontal axes, not onto the glass's bounding square.
const [diameter, tall] = kindOf("glass").size;
export function glassGap(stack: Box, glass: Box) {
  const d = glass.center.clone().sub(stack.center);
  const x = new THREE.Vector3(1, 0, 0).applyQuaternion(stack.turn);
  const z = new THREE.Vector3(0, 0, 1).applyQuaternion(stack.turn);
  const radial = Math.hypot(Math.max(Math.abs(d.dot(x)) - width / 2, 0),
    Math.max(Math.abs(d.dot(z)) - depth / 2, 0)) - diameter / 2;
  const vertical = Math.abs(d.y) - (height + tall) / 2;
  return { radial, vertical, hit: radial < -1e-9 && vertical < -1e-9 };
}

// Linear centre travel and shortest-arc rotation. A witnessed penetration
// is distinct from an interval we cannot certify before subdivision stops.
// The bound covers both relative centre travel and the stack corner arc.
export function glassSweep(a: Box, g: Box, b: Box, h: Box) {
  const at = (p: Box, q: Box, u: number) => ({
    id: p.id, center: p.center.clone().lerp(q.center, u), turn: p.turn.clone().slerp(q.turn, u),
  });
  const delta = b.center.clone().sub(a.center).sub(h.center).add(g.center);
  const speed = Math.hypot(delta.x, delta.z) + Math.hypot(width, depth) / 2 * a.turn.angleTo(b.turn);
  function visit(lo: number, hi: number, depthLeft: number): "clear" | "unresolved" | number {
    const mid = (lo + hi) / 2, half = (hi - lo) / 2;
    const gap = glassGap(at(a, b, mid), at(g, h, mid));
    if (gap.hit) return mid;
    if (gap.radial > speed * half || gap.vertical > Math.abs(delta.y) * half) return "clear";
    if (!depthLeft) return "unresolved";
    const left = visit(lo, mid, depthLeft - 1);
    if (typeof left === "number") return left;
    const right = visit(mid, hi, depthLeft - 1);
    return right === "clear" ? left : right;
  }
  return visit(0, 1, 12);
}
