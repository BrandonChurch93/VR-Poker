// MANY OF ONE SHAPE IN ONE DRAW (the lead's ruling B109: things that share a shape are drawn in instances,
// and cutting draws changes nothing that is seen).
//
// three.js's own instancing puts each one's place into the vertex program as a second matrix, and the
// graphics card multiplies the two in 32-bit numbers. A shape drawn alone has that product made here, in
// 64-bit numbers, and handed over once rounded. The two can differ in the last bit, and a corner can land
// on the other side of a pixel's middle. So here each one's whole matrix (the camera's view times its
// place) is made the way three.js makes it for a shape drawn alone: the same numbers in the same order,
// rounded the same way. The vertex program then does the same sum as for a shape drawn alone, and the
// pixels are the same bytes (MEASURED by `npm run draws`, with stills before and after; the software
// drawing of the cloud's desktop browser, not a headset).
//
// Two eyes (a headset session) have two views: each one's matrix is kept for both, and the program picks
// by which eye is being drawn. Nothing here has run on a headset.
//
// A view that swaps its own material in (the `standins` and `normals` views) asks for a copy of it here
// too. The `normals` view also needs each one's matrix for its normals, made as three.js makes it for a
// shape drawn alone: those rows are filled only while that view asks (`normalRows`), and for one camera
// only (a tool's view of the desktop page; with two eyes both would be drawn as the first eye sees it: a
// program has room for 16 rows of this kind, MEASURED "Too many attributes" with both eyes' places and the
// normals). three.js's own instance matrix is kept filled as well, for any other material.
import * as THREE from "three";
import { sendIfChanged } from "./sendonce";

/** The words that replace three.js's own in a material's vertex program. */
const DECLARED = "attribute mat4 placeForEyeA;\nattribute mat4 placeForEyeB;\nuniform float placeEye;\nvoid main() {";
const DECLARED_ONE = "attribute mat4 placeForEyeA;\nattribute mat3 normalForView;\nvoid main() {";
const PROJECTED_ONE = "vec4 mvPosition = vec4( transformed, 1.0 );\nmvPosition = placeForEyeA * mvPosition;\ngl_Position = projectionMatrix * mvPosition;";
const NORMAL = "vec3 transformedNormal = normalForView * objectNormal;\n#ifdef FLIP_SIDED\n\ttransformedNormal = - transformedNormal;\n#endif";
const PROJECTED = "vec4 mvPosition = vec4( transformed, 1.0 );\nmvPosition = ( placeEye > 0.5 ? placeForEyeB : placeForEyeA ) * mvPosition;\ngl_Position = projectionMatrix * mvPosition;";

/** The name of the row a geometry carries when its mesh is one of these. */
export const INSTANCES_ROW = "placeForEyeA";

/** Which eye is being drawn: one number for every material here, set before each draw. */
const eye = { value: 0 };

/** Whether the rows for normals are filled: only a view that shows normals asks, and stops asking after. */
let normalsAsked = false;
export const normalRows = (on: boolean): void => void (normalsAsked = on);

/**
 * A copy of a plain material whose vertex program takes each one's whole matrix from its row. With
 * `normals`, its normals too (a material that shows them, and has no tangents; one camera only): ask
 * `normalRows(true)` while it draws.
 */
export const forInstances = <M extends THREE.Material>(material: M, normals = false): M => {
  const copy = material.clone() as M;
  copy.onBeforeCompile = (shader) => {
    const read = shader.vertexShader.includes("void main() {") && shader.vertexShader.includes("#include <project_vertex>") && (!normals || shader.vertexShader.includes("#include <defaultnormal_vertex>"));
    if (!read) throw new Error("instances: three.js's vertex program is not as it was read (r185); the rows cannot be put in.");
    shader.uniforms.placeEye = eye;
    shader.vertexShader = shader.vertexShader.replace("void main() {", normals ? DECLARED_ONE : DECLARED).replace("#include <project_vertex>", normals ? PROJECTED_ONE : PROJECTED);
    if (normals) shader.vertexShader = shader.vertexShader.replace("#include <defaultnormal_vertex>", NORMAL);
  };
  copy.customProgramCacheKey = () => (normals ? "instances/whole-matrix-and-normals" : "instances/whole-matrix");
  return copy;
};

export interface Instances {
  readonly mesh: THREE.InstancedMesh;
  /** Starts a frame over: nothing of it is drawn until `put`. */
  clear(): void;
  /** One more of the shape, at a place under the mesh's parent. Gives back its row. */
  put(p: readonly number[], q: readonly number[], scale?: readonly [number, number, number]): number;
  /** How many are drawn this frame. */
  count(): number;
  /** The place of a row under the mesh's parent: its matrix, 16 numbers, as they were made (64-bit). */
  place(row: number): number[];
}

interface Kept {
  mesh: THREE.InstancedMesh;
  /** Each one's place under the parent, in 64-bit numbers, as a shape drawn alone keeps its own. */
  places: Float64Array;
  a: THREE.InstancedBufferAttribute;
  b: THREE.InstancedBufferAttribute;
  /** The rows for normals, for the one camera of a tool's view: made the first time a view asks for them. */
  normals?: THREE.InstancedBufferAttribute;
  room: number;
  /** A row of three.js's own was written since they were last held against what the drawer has (B4797 (3), a trial). */
  written: boolean;
}
const keptOf = new WeakMap<THREE.Scene, Kept[]>();

const local = new THREE.Matrix4();
const world = new THREE.Matrix4();
const view = new THREE.Matrix4();
const normal = new THREE.Matrix3();
const position = new THREE.Vector3();
const quaternion = new THREE.Quaternion();
const size = new THREE.Vector3();
const ONE: readonly [number, number, number] = [1, 1, 1];

/** Before the scene is drawn: every row's matrix for the camera, or for each of a headset's two. */
const fill = (scene: THREE.Scene, camera: THREE.Camera): void => {
  const array = camera as THREE.ArrayCamera;
  const eyes: THREE.Camera[] = array.isArrayCamera && array.cameras.length > 0 ? array.cameras : [camera];
  for (const k of keptOf.get(scene) ?? []) {
    if (k.mesh.count === 0 || !k.mesh.parent) continue;
    const parent = k.mesh.parent.matrixWorld;
    if (normalsAsked && !k.normals) {
      k.normals = new THREE.InstancedBufferAttribute(new Float32Array(k.room * 9), 9).setUsage(THREE.DynamicDrawUsage);
      k.mesh.geometry.setAttribute("normalForView", k.normals);
    }
    const normals = normalsAsked ? k.normals : undefined;
    for (let i = 0; i < k.mesh.count; i++) {
      // As three.js does for a shape drawn alone: the parent's place times its own, then the view times that.
      local.fromArray(k.places, i * 16);
      world.multiplyMatrices(parent, local);
      view.multiplyMatrices(eyes[0].matrixWorldInverse, world).toArray(k.a.array, i * 16);
      if (normals) normal.getNormalMatrix(view).toArray(normals.array, i * 9);
      if (eyes.length > 1) view.multiplyMatrices(eyes[1].matrixWorldInverse, world).toArray(k.b.array, i * 16);
    }
    // B4797 (3), a trial: sent only when they are not the bytes last sent (the film tier fills them before each
    // of a frame's 16 samples; where the camera and the things stood still the rows are the same bytes).
    sendIfChanged(k.a);
    if (eyes.length > 1) sendIfChanged(k.b);
    if (normals) sendIfChanged(normals);
    if (k.written) {
      k.written = false;
      sendIfChanged(k.mesh.instanceMatrix);
    }
    k.mesh.userData.eyes = eyes;
  }
};

/**
 * Up to `room` of one shape, drawn in one draw for each material of the list. The geometry must be this
 * mesh's own, and every material one made by `forInstances`. The mesh must stay unmoved under its parent.
 */
export const instancesOf = (o: { name: string; geometry: THREE.BufferGeometry; material: THREE.Material | THREE.Material[]; room: number; scene: THREE.Scene }): Instances => {
  let room = Math.max(1, o.room);
  const rows = (): THREE.InstancedBufferAttribute => {
    const attribute = new THREE.InstancedBufferAttribute(new Float32Array(room * 16), 16);
    attribute.setUsage(THREE.DynamicDrawUsage);
    return attribute;
  };
  const mesh = new THREE.InstancedMesh(o.geometry, o.material, room);
  const k: Kept = { mesh, places: new Float64Array(room * 16), a: rows(), b: rows(), room, written: false };
  o.geometry.setAttribute("placeForEyeA", k.a);
  o.geometry.setAttribute("placeForEyeB", k.b);
  mesh.name = o.name;
  mesh.count = 0;
  // Each one is somewhere of its own: the mesh as a whole is never left out for being out of the picture.
  mesh.frustumCulled = false;
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    const eyes = mesh.userData.eyes as THREE.Camera[] | undefined;
    eye.value = eyes && eyes.length > 1 && camera === eyes[1] ? 1 : 0;
  };
  let kept = keptOf.get(o.scene);
  if (!kept) {
    keptOf.set(o.scene, (kept = []));
    const before = o.scene.onBeforeRender;
    o.scene.onBeforeRender = (...given) => {
      before.apply(o.scene, given);
      fill(o.scene, given[2]);
    };
  }
  kept.push(k);
  /** More room: twice as much, the rows so far kept. */
  const grow = (): void => {
    room *= 2;
    k.room = room;
    // The rows for normals are made again, with the new room, the next time a view asks.
    if (k.normals) {
      o.geometry.deleteAttribute("normalForView");
      k.normals = undefined;
    }
    const places = new Float64Array(room * 16);
    places.set(k.places);
    k.places = places;
    k.a = rows();
    k.b = rows();
    o.geometry.setAttribute("placeForEyeA", k.a);
    o.geometry.setAttribute("placeForEyeB", k.b);
    const own = rows();
    (own.array as Float32Array).set(mesh.instanceMatrix.array);
    mesh.instanceMatrix = own;
  };
  return {
    mesh,
    clear: () => void (mesh.count = 0),
    put(p, q, scale = ONE) {
      const row = mesh.count;
      if (row >= room) grow();
      position.set(p[0], p[1], p[2]);
      quaternion.set(q[0], q[1], q[2], q[3]);
      size.set(scale[0], scale[1], scale[2]);
      local.compose(position, quaternion, size).toArray(k.places, row * 16);
      // three.js's own row, rounded: for a material that is not one of these (the diagnostic views).
      local.toArray(mesh.instanceMatrix.array, row * 16);
      // Held against what the drawer has once, before the scene is drawn (`fill`), not at each row.
      k.written = true;
      mesh.count = row + 1;
      return row;
    },
    count: () => mesh.count,
    place: (row) => Array.from(k.places.subarray(row * 16, row * 16 + 16)),
  };
};
