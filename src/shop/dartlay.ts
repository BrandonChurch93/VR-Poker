// THE DART AS IT LIES: ON TWO FINS (the lead's B4430, B4576 (3), B4730 (1) and B4744 (1), Dec 8, 2026).
//
// FOUND by the readers of the things' sheet and of the darts' sheet (m365): the three darts' flights read as one
// flat red band, each dart standing on a single fin, "a lie that darts put down on a table could not hold". The
// dart's maker (src/shop/props3d.ts) builds its flights as a cross seen as a plus: one plate level, one upright.
//
// WHAT THIS DOES, in the shop's drawing alone: every dart is rolled an eighth of a turn about its own length, so
// it rests on two fins as a dart put down does (a cross seen as an X). From tip to tip a flight is what its maker
// made it (22.0 mm); the box of the dart as it lies is 17.0 mm across and up where the plus was 22.0, and from
// above its flights are 17.0 mm across. No place, turn or size of the table's moves; the thing is where the table
// has it. The flights are not made narrower, and no turn or slide of a dart's own goes into its shape (B4744 (2)).
// WHAT IS NOT KEPT: the roll is in the dart's shape, so a dart in the hand or in the air carries it too.
import * as THREE from "three";

/** An eighth of a turn about the dart's length: the lay on two fins, and no other roll (B4744 (1)). */
export const DART_ROLL_RAD = Math.PI / 4;

/**
 * Rolls the dart's shapes within its model: `model` is the dart as its maker builds it, its length along z and
 * its foot at its box's foot. The roll is about the middle of its box; the foot stays the foot.
 */
export const layDart = (model: THREE.Group): void => {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  if (box.isEmpty()) return;
  const centre = box.getCenter(new THREE.Vector3());
  const roll = new THREE.Matrix4()
    .makeTranslation(centre.x, centre.y, centre.z)
    .multiply(new THREE.Matrix4().makeRotationZ(DART_ROLL_RAD))
    .multiply(new THREE.Matrix4().makeTranslation(-centre.x, -centre.y, -centre.z));
  // The roll goes into the shapes' own corners, and each shape stays where it hung: a box read of the model then
  // is the box of what is drawn (a rolled shape's own box, rolled again, is wider than the shape).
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
  put(roll);
  const laid = new THREE.Box3().setFromObject(model, true);
  put(new THREE.Matrix4().makeTranslation(0, box.min.y - laid.min.y, 0));
};
