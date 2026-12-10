// MEASURES ON THE JOINED MAN, for the tests and the bench (three.js, no drawing): where the cigar's tip is.
import * as THREE from "three";
import type { Head } from "../../../faces/head";

/**
 * The cigar's far end, in the cigar's own axes: the middle of the ember's outer ring, the points of the mesh whose
 * material's name begins `clay_ember` that lie within 0.5 mm of that mesh's far end along the line from the middle of
 * all the cigar's points to the ember points' mean. A head whose own thing has no such mesh keeps the old end: of the
 * two ends of the box's longest side, the one farther from the middle of the head's skin. Read once, with the cigar in
 * the mouth at rest. Null when the head has no own thing.
 */
export const cigarTipOf = (head: Head): THREE.Vector3 | null => cigarEndsOf(head)?.tip ?? null;

/**
 * The cigar's near end, in the cigar's own axes: the other end of its longest side, the one in his mouth (the
 * cigar's root). Read once, with the cigar in the mouth at rest. Null when the head has no own thing.
 */
export const cigarRootOf = (head: Head): THREE.Vector3 | null => cigarEndsOf(head)?.root ?? null;

const cigarEndsOf = (head: Head): { tip: THREE.Vector3; root: THREE.Vector3 } | null => {
  const own = head.own;
  if (!own) return null;
  own.node.updateWorldMatrix(true, true);
  const back = new THREE.Matrix4().copy(own.node.matrixWorld).invert();
  const box = new THREE.Box3();
  const p = new THREE.Vector3();
  own.node.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const at = mesh.geometry.attributes.position!;
    for (let i = 0; i < at.count; i++) box.expandByPoint(p.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(back));
  });
  if (box.isEmpty()) return { tip: new THREE.Vector3(), root: new THREE.Vector3() };
  const size = box.getSize(new THREE.Vector3());
  const axis = size.x >= size.y && size.x >= size.z ? "x" : size.y >= size.z ? "y" : "z";
  const a = box.getCenter(new THREE.Vector3());
  const b = a.clone();
  a[axis] = box.min[axis];
  b[axis] = box.max[axis];
  const skin = head.skins[0]?.mesh;
  const middle = new THREE.Vector3();
  if (skin) {
    skin.geometry.computeBoundingBox();
    skin.geometry.boundingBox!.getCenter(middle);
    skin.localToWorld(middle);
  } else head.root.getWorldPosition(middle);
  const far = (v: THREE.Vector3): number => v.clone().applyMatrix4(own.node.matrixWorld).distanceTo(middle);
  const ends = far(a) >= far(b) ? { tip: a, root: b } : { tip: b, root: a };
  const ring = emberRingOf(own.node);
  return ring ? { tip: ring.applyMatrix4(back), root: ends.root } : ends;
};

/** How deep the ember's outer ring is taken from the ember's far end, in metres of the room. */
const EMBER_RING_DEPTH = 0.0005;

/** The middle of the ember's outer ring in the room, or null when the thing has no mesh of ember. */
const emberRingOf = (node: THREE.Object3D): THREE.Vector3 | null => {
  const all = new THREE.Vector3();
  const mean = new THREE.Vector3();
  const ember: THREE.Vector3[] = [];
  let count = 0;
  node.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const isEmber = mats.some((m) => m.name.startsWith("clay_ember"));
    const at = mesh.geometry.attributes.position!;
    for (let i = 0; i < at.count; i++) {
      const p = new THREE.Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld);
      all.add(p);
      count++;
      if (isEmber) {
        ember.push(p);
        mean.add(p);
      }
    }
  });
  if (ember.length === 0) return null;
  all.divideScalar(count);
  mean.divideScalar(ember.length);
  const line = mean.clone().sub(all);
  if (line.lengthSq() === 0) return null;
  line.normalize();
  const along = ember.map((p) => p.clone().sub(all).dot(line));
  const end = Math.max(...along);
  const ring = new THREE.Vector3();
  let n = 0;
  ember.forEach((p, i) => {
    if (along[i]! > end - EMBER_RING_DEPTH) {
      ring.add(p);
      n++;
    }
  });
  return ring.divideScalar(n);
};

const _tip = new THREE.Vector3();

/** The tip's place in the room now. */
export const cigarTipNow = (head: Head, tip: THREE.Vector3): [number, number, number] => {
  const own = head.own!;
  own.node.updateWorldMatrix(true, false);
  _tip.copy(tip).applyMatrix4(own.node.matrixWorld);
  return [_tip.x, _tip.y, _tip.z];
};
