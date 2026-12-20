// Same independent flat-box and interval oracle as men.reserve-payment.test.ts.
// Keep that control file intact, including its own historical action pins.
import * as THREE from "three";
import type { Thing } from "../../src/core/world";
import { kindOf } from "../../src/scenes/table/kinds";
import { halfOf, tipped } from "../../src/scenes/table/things";

export type Box = { id: string; center: THREE.Vector3; turn: THREE.Quaternion };
const [width, height, depth] = kindOf("stack").size;

// Flat stack boxes: shared vertical axis and both horizontal axes of
// each box. Faces touching exactly are not a volume intersection.
const outlinesMeet = (a: Box, b: Box, otherWidth = width, otherDepth = depth) => {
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

export const propContact = (a: Box, b: Box, o: Thing) => {
  if (Math.abs(a.center.y - b.center.y) >= height / 2 + halfOf(o) - 1e-9) return false;
  const { shape, size } = kindOf(o.kind);
  if (shape !== "disc" && !tipped(o)) return outlinesMeet(a, b, size[0], size[2]);
  const local = b.center.clone().sub(a.center).applyQuaternion(a.turn.clone().invert());
  const radial = Math.hypot(Math.max(0, Math.abs(local.x) - width / 2), Math.max(0, Math.abs(local.z) - depth / 2));
  return radial < (tipped(o) ? Math.hypot(size[1], size[2]) : size[0]) / 2 - 1e-9;
};
