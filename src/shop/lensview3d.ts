// THE LENS'S VIEW (the lead's B5574 (5), Dec 9, 2026): "the lens's draw leaves out what stands outside its view by
// sphere or box ...; the proof is the lens's picture the same px for px before and after. ... Shapes hidden behind
// others are not left out by a list." The bars are LV1 to LV5 in kit/notes/shop/PRINT-PICTURE-BARS.md on the
// shop's notes branch; tests/shop.lensview.test.ts holds LV2 and LV3, the picture's own page rows LV1 and LV4.
//
// Many shapes of the room are drawn whether the camera of a draw sees them or not (`frustumCulled` false: the
// skinned shapes, whose own sphere three.js makes once at rest, and the instanced ones), and three.js reads the
// rest by their sphere alone. Here, once, on the snap's frame, each shown shape on the lens's layers is read
// against the lens's six planes:
//   a plain shape   its geometry's sphere, then the eight corners of its geometry's box (a geometry that holds no
//                   sphere or no box is read by the sphere and the box of its own corners, made here and not left
//                   on it: LV2b);
//   a skinned shape is NOT READ and never left out (the lead's B5589 (4): the walk of its corners in the pose it is
//                   drawn in, three.js's own, cost more on the builder's machine than the leaving out saved: the
//                   snap's frame 11.6 ms before and 33.5 ms after, of which the reading 20.9 ms; so it is not
//                   carried, and its sphere at rest says nothing of where it is drawn);
//   an instanced    each drawn instance's sphere and box; outside when every one is.
//   a plain shape of an instanced geometry
//                   is NOT READ and never left out (the lead's B9681, Dec 16, 2026: "Exempt only the shape(s)
//                   where the written bounds do not describe the visible geometry"): its instances are placed by
//                   its own shader, so its geometry's sphere and box say nothing of where it is drawn. Found by
//                   the held print: the room's smoke threads, read by a flat box at the room's middle, were left
//                   out of the lens's draw and stood in the frame the player saw at the same tick.
// A shape is outside only when it lies WHOLLY beyond one plane. Nothing is read by name, and nothing is left out
// for standing behind another shape. A shape with a drawn thing or a light under it in the tree is not left out
// (hiding it would hide them); bones and bare groups under it do not count.
// WHAT IT COSTS: the reading is made here, in the one frame of the snap. Its time is kept (`ms`) for the tools to
// print; what a headset pays for it is UNKNOWN.
import * as THREE from "three";

const frustum = new THREE.Frustum();
const screen = new THREE.Matrix4();
const place = new THREE.Matrix4();
const sphere = new THREE.Sphere();
const ownBox = new THREE.Box3();
const ownSphere = new THREE.Sphere();
const corner = new THREE.Vector3();
const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector3());

/** The sphere, carried by the matrix, lies wholly beyond one plane. A sphere of no size, or of no number, is not outside. */
const sphereOutside = (s: THREE.Sphere, m: THREE.Matrix4): boolean => {
  if (!(s.radius >= 0)) return false;
  sphere.copy(s).applyMatrix4(m);
  if (!Number.isFinite(sphere.radius) || !Number.isFinite(sphere.center.x + sphere.center.y + sphere.center.z)) return false;
  return !frustum.intersectsSphere(sphere);
};

/** All eight corners of the box, carried by the matrix, lie beyond one plane. An empty box, or one of no number, is not outside. */
const boxOutside = (b: THREE.Box3, m: THREE.Matrix4): boolean => {
  if (b.isEmpty()) return false;
  for (let i = 0; i < 8; i++) corners[i].set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m);
  const planes = frustum.planes;
  for (let p = 0; p < 6; p++) {
    let all = true;
    for (let c = 0; c < 8; c++) {
      if (!(planes[p].distanceToPoint(corners[c]) < 0)) { all = false; break; }
    }
    if (all) return true;
  }
  return false;
};

/** The geometry's own box: the one it holds, or one made here from its corners and not left on it; null when it cannot be had. */
const boxOf = (g: THREE.BufferGeometry): THREE.Box3 | null => {
  if (g.boundingBox) return g.boundingBox;
  const at = g.attributes.position as THREE.BufferAttribute | undefined;
  if (!at || g.morphAttributes.position) return null;
  return ownBox.setFromBufferAttribute(at);
};

/**
 * The geometry's own sphere: the one it holds, or one made here as three.js makes it (its middle the middle of the
 * corners' box, its radius the farthest corner's distance) and not left on it; null when it cannot be had.
 */
const sphereOf = (g: THREE.BufferGeometry, box: THREE.Box3 | null): THREE.Sphere | null => {
  if (g.boundingSphere) return g.boundingSphere;
  const at = g.attributes.position as THREE.BufferAttribute | undefined;
  if (!at || g.morphAttributes.position || box === null || box.isEmpty()) return null;
  box.getCenter(ownSphere.center);
  let most = 0;
  for (let i = 0; i < at.count; i++) {
    const d = corner.fromBufferAttribute(at, i).distanceToSquared(ownSphere.center);
    if (d > most) most = d;
  }
  ownSphere.radius = Math.sqrt(most);
  return ownSphere;
};

const outside = (o: THREE.Mesh): boolean => {
  const g = o.geometry;
  if (!g) return false;
  if ((o as THREE.SkinnedMesh).isSkinnedMesh) return false;
  // An instanced geometry on a plain shape: its own shader places its instances, its bounds do not describe it.
  if ((g as THREE.InstancedBufferGeometry).isInstancedBufferGeometry && !(o as THREE.InstancedMesh).isInstancedMesh) return false;
  if ((o as THREE.InstancedMesh).isInstancedMesh) {
    const many = o as THREE.InstancedMesh;
    // None drawn: the draw makes nothing of it, and nothing is touched.
    if (!(many.count > 0)) return false;
    const box = boxOf(g);
    const ball = sphereOf(g, box);
    for (let i = 0; i < many.count; i++) {
      many.getMatrixAt(i, place);
      place.premultiply(o.matrixWorld);
      const out = (ball !== null && sphereOutside(ball, place)) || (box !== null && boxOutside(box, place));
      if (!out) return false;
    }
    return true;
  }
  const box = boxOf(g);
  const ball = sphereOf(g, box);
  if (ball !== null && sphereOutside(ball, o.matrixWorld)) return true;
  return box !== null && boxOutside(box, o.matrixWorld);
};

/** Nothing under it is drawn or lights: bones and bare groups alone. */
const bare = (o: THREE.Object3D): boolean => {
  const kids = o.children;
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i];
    if (!((k as THREE.Bone).isBone || k.type === "Object3D" || k.type === "Group") || !bare(k)) return false;
  }
  return true;
};

const walk = (o: THREE.Object3D, layers: THREE.Layers, out: THREE.Object3D[]): void => {
  if (!o.visible) return;
  if ((o as THREE.Mesh).isMesh && o.layers.test(layers) && bare(o)) {
    if (outside(o as THREE.Mesh)) out.push(o);
    return;
  }
  const kids = o.children;
  for (let i = 0; i < kids.length; i++) walk(kids[i], layers, out);
};

/**
 * Hides every shown shape of the scene that lies outside the lens's view and puts each into `out`; the caller
 * shows them again (`showAgain`) when the lens's draw has ended. The scene's and the lens's matrices are those
 * of the frame in hand. Returns how many were hidden.
 */
export const leaveOutOfView = (scene: THREE.Object3D, lens: THREE.PerspectiveCamera, out: THREE.Object3D[]): number => {
  out.length = 0;
  lens.updateMatrixWorld();
  screen.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse);
  frustum.setFromProjectionMatrix(screen, THREE.WebGLCoordinateSystem, lens.reversedDepth);
  walk(scene, lens.layers, out);
  for (let i = 0; i < out.length; i++) out[i].visible = false;
  return out.length;
};

/** Shows again what `leaveOutOfView` hid. */
export const showAgain = (out: THREE.Object3D[]): void => {
  for (let i = 0; i < out.length; i++) out[i].visible = true;
  out.length = 0;
};
