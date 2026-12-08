// THE FORM OF world.men.<man>.headDrawn HELD AGAINST A HEAD AS IT IS DRAWN (the lead's B2948, Dec 7, 2026:
// "p within 15 mm of the middle of the drawn skin's box on every tick; the ellipsoid's surface within 20 mm of the
// drawn skin at the crown, both temples, the brow and the nape at ticks 0, 58, 124 and 324; the largest one-tick
// move of p no more than the drawn head's own"). Not a test file: the rows of Sal's slice
// (tests/scene.sal.head-slice.test.ts) and of the other two men's read it, so that the three slices are held by
// one measure.
//
// WHAT IS MEASURED. The head's own axes are those of the node the head's file hangs on (the mount), its scale
// left out: +z his forward, +y up, +x his left. The drawn skin is the mesh of the head's file that carries the
// shapes, as it stands after a draw (its shapes laid), the neck's skirt left out where the caller names one.
//
// THE FIVE PLACES, in the slice's own axes from its p, by its halfM (h): each is a straight line, and the number
// is how far along it the slice's ellipsoid ends beyond the outermost drawn skin on it (below 0: the skin stands
// outside the ellipsoid).
//   crown        from the middle, straight up
//   brow         from 0.45 h.y above the middle, straight forward
//   temple, his left and right   from 0.45 h.y above the middle and 0.25 h.z in front of it, straight to the side
//   nape         from 0.15 h.y below the middle, straight back
// MEASURED on Sal's film head (sal-head.film.glb, Dec 7, 2026; the skin's points in bands of height): his eyes
// stand 0.31 h.y above the box's middle, so 0.45 h.y is 33 mm above them, where the skin is 0.097 wide a side
// against 0.107 at the ears below; 0.15 h.y below the middle is the height of his mouth, the skull's foot behind.
import * as THREE from "three";

export interface DrawnHead {
  /** The man's root: its world matrices are made new before a read. */
  root: THREE.Object3D;
  /** The mesh of the head's file that carries the shapes. */
  skin: THREE.Mesh;
  /** The node the head's file hangs on. */
  axes: THREE.Object3D;
  /** Points of the skin below this height of its own are the neck's skirt and are left out; -Infinity for none. */
  skirtBelowY: number;
}
export interface OwnBox {
  middle: THREE.Vector3;
  half: THREE.Vector3;
}
export interface SliceRead {
  p: readonly number[];
  q: readonly number[];
  halfM: readonly number[];
}

const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _back = new THREE.Quaternion();

/** The box of the skin as it is drawn now, in the head's own axes (metres of the room; the mount's scale left out). */
export const ownBoxOf = (d: DrawnHead): OwnBox => {
  d.root.updateMatrixWorld(true);
  d.axes.matrixWorld.decompose(_p, _q, _s);
  _back.copy(_q).invert();
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  const count = d.skin.geometry.attributes.position!.count;
  for (let i = 0; i < count; i++) {
    d.skin.getVertexPosition(i, v);
    if (v.y < d.skirtBelowY) continue;
    v.applyMatrix4(d.skin.matrixWorld).sub(_p).applyQuaternion(_back);
    box.expandByPoint(v);
  }
  return {
    middle: box.getCenter(new THREE.Vector3()),
    half: box.getSize(new THREE.Vector3()).multiplyScalar(0.5),
  };
};

/** A point of the head's own axes where it stands in the room now. */
export const inRoomOf = (
  d: DrawnHead,
  own: THREE.Vector3,
  out = new THREE.Vector3(),
): THREE.Vector3 => {
  d.root.updateMatrixWorld(true);
  d.axes.matrixWorld.decompose(_p, _q, _s);
  return out.copy(own).applyQuaternion(_q).add(_p);
};
/** The drawn head's turn in the room now. */
export const turnInRoomOf = (
  d: DrawnHead,
  out = new THREE.Quaternion(),
): THREE.Quaternion => {
  d.root.updateMatrixWorld(true);
  d.axes.matrixWorld.decompose(_p, out, _s);
  return out;
};

export interface HeadPlace {
  name: string;
  /** Where the line starts, in shares of the three half sizes from the middle. */
  from: readonly [number, number, number];
  /** The way it goes, in the head's own axes. */
  way: readonly [number, number, number];
}
export const HEAD_PLACES: readonly HeadPlace[] = [
  { name: "crown", from: [0, 0, 0], way: [0, 1, 0] },
  { name: "brow", from: [0, 0.45, 0], way: [0, 0, 1] },
  { name: "temple, his left", from: [0, 0.45, 0.25], way: [1, 0, 0] },
  { name: "temple, his right", from: [0, 0.45, 0.25], way: [-1, 0, 0] },
  { name: "nape", from: [0, -0.15, 0], way: [0, 0, -1] },
];

export interface PlaceRead {
  name: string;
  /** Along the place's line from its start: where the slice's ellipsoid ends, metres. */
  ellipsoidM: number;
  /** Along the same line: the outermost drawn skin, metres; null where the line meets no skin. */
  skinM: number | null;
  /** ellipsoidM less skinM: over 0 the ellipsoid stands outside the skin. */
  offM: number | null;
}

/** How far out the ray is started from, to come back on the outermost skin: further than any head is wide. */
const FAR_M = 1;
const _ray = new THREE.Raycaster();

/** The slice's ellipsoid against the skin as it is drawn now, at one place. */
export const placeReadOf = (
  d: DrawnHead,
  s: SliceRead,
  place: HeadPlace,
): PlaceRead => {
  const h = s.halfM;
  const o = [
    place.from[0] * h[0]!,
    place.from[1] * h[1]!,
    place.from[2] * h[2]!,
  ];
  const w = place.way;
  // |((o + t w) / h)|^2 = 1, the root ahead.
  let a = 0;
  let b = 0;
  let c = -1;
  for (let i = 0; i < 3; i++) {
    a += (w[i]! * w[i]!) / (h[i]! * h[i]!);
    b += (2 * o[i]! * w[i]!) / (h[i]! * h[i]!);
    c += (o[i]! * o[i]!) / (h[i]! * h[i]!);
  }
  const ellipsoidM = (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
  const q = new THREE.Quaternion(s.q[0], s.q[1], s.q[2], s.q[3]);
  const way = new THREE.Vector3(w[0], w[1], w[2]).applyQuaternion(q);
  const start = new THREE.Vector3(o[0], o[1], o[2])
    .applyQuaternion(q)
    .add(new THREE.Vector3(s.p[0], s.p[1], s.p[2]));
  d.root.updateMatrixWorld(true);
  // From far out, back along the line: the first skin met is the outermost on it.
  _ray.set(start.clone().addScaledVector(way, FAR_M), way.clone().negate());
  _ray.near = 0;
  _ray.far = FAR_M;
  const hit = _ray
    .intersectObject(d.skin, false)
    .find((x) => d.skin.worldToLocal(x.point.clone()).y >= d.skirtBelowY);
  const skinM = hit ? FAR_M - hit.distance : null;
  return {
    name: place.name,
    ellipsoidM,
    skinM,
    offM: skinM === null ? null : ellipsoidM - skinM,
  };
};
export const placesReadOf = (d: DrawnHead, s: SliceRead): PlaceRead[] =>
  HEAD_PLACES.map((place) => placeReadOf(d, s, place));
