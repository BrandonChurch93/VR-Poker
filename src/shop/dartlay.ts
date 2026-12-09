// TRIAL (the lead's B4430 and B4576 (3), Dec 8, 2026): THE DARTS OF ONE ORDER, LAID APART AS DRAWN.
//
// FOUND by the readers of the things' sheet: the three darts' flights read as one red band. PRINTED (the shop,
// Mail 124): a dart is drawn 22.0 mm across its flights; the three of an order lie in one turn, 20 mm from middle
// to middle (the kind's 12 mm and the table's 8 mm beside), so the flights overlap by 2.0 mm.
//
// WHAT THIS DOES, in the shop's drawing alone: no place, turn or size of the table's moves; the thing is where the
// table has it, and only the shape drawn for it is laid within it.
//   (i) EVERY dart is rolled an eighth of a turn about its own length: it rests on two fins, as a dart thrown down
//       does, and seen from above its flights are 15.6 mm across where they were 22.0 (a cross seen as an X).
//   (ii) EACH of the three takes a small turn and a small slide along its length of its own, none the same.
// The flights are not made narrower (their width from corner to corner is the maker's).
// THE BOUND (tests/shop.dartsapart.browser.test.ts): no corner of a dart as drawn lies further out of the order's
// outline than a corner of the maker's dart as the table lays it (5.0 mm).
// WHAT IS NOT KEPT: the lay is in the dart's shape, so a dart in the hand or in the air carries it too.
import * as THREE from "three";

/** An eighth of a turn about the dart's length. */
export const DART_ROLL_RAD = Math.PI / 4;

/**
 * The lay of the order's first, second and third dart: its turn seen from above, in degrees (over 0 its tail goes
 * toward the thing's own -x), and its slide along its length in metres (over 0 toward its point). TRIAL numbers.
 */
export const DART_LAYS: readonly { turnDeg: number; alongM: number }[] = [
  { turnDeg: 1.9, alongM: 0.003 },
  { turnDeg: -0.6, alongM: -0.0045 },
  { turnDeg: -1.5, alongM: 0.001 },
];

/** Which of its order's darts a thing is, by its id: 0 for `<uid>`, 1 for `<uid>.2`, 2 for `<uid>.3`. */
export const dartNumberOf = (thingId: string): number => {
  const m = /^bought\.\d+(?:\.(\d+))?$/.exec(thingId);
  return m && m[1] ? Math.max(0, Number(m[1]) - 1) : 0;
};

/**
 * Lays the dart's shapes within its model: `model` is the dart as its maker builds it, not yet scaled, its length
 * along z and its foot at the box's foot; `scale` is the scale it will be drawn at. The foot stays the foot.
 */
export const layDart = (model: THREE.Group, n: number, scale: number): void => {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  if (box.isEmpty() || !(scale > 0)) return;
  const lay = DART_LAYS[n % DART_LAYS.length];
  const roll = DART_ROLL_RAD;
  const centre = box.getCenter(new THREE.Vector3());
  const toAxis = new THREE.Matrix4().makeTranslation(-centre.x, -centre.y, -centre.z);
  const back = new THREE.Matrix4().makeTranslation(centre.x, centre.y, centre.z + lay.alongM / scale);
  const m = new THREE.Matrix4()
    .multiply(back)
    .multiply(new THREE.Matrix4().makeRotationY(THREE.MathUtils.degToRad(lay.turnDeg)))
    .multiply(new THREE.Matrix4().makeRotationZ(roll))
    .multiply(toAxis);
  // The lay goes into the shapes' own corners, and each shape stays where it hung: a box read of the model then
  // is the box of what is drawn (a turned shape's own box, turned again, is wider than the shape).
  const put = (by: THREE.Matrix4): void => {
    model.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const hung = mesh.matrixWorld.clone();
      mesh.geometry.applyMatrix4(new THREE.Matrix4().copy(hung).invert().multiply(by).multiply(hung));
      mesh.geometry.computeBoundingBox();
      mesh.geometry.computeBoundingSphere();
    });
  };
  put(m);
  const laid = new THREE.Box3().setFromObject(model, true);
  put(new THREE.Matrix4().makeTranslation(0, box.min.y - laid.min.y, 0));
};
