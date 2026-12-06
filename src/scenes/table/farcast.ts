// ONE CASTER AND KINDS THAT CAST NOTHING AT REST (the lead's rulings B886 and B967, Dec 5, 2026; written by the
// table's packer into the table's builder's unit under B967 (5)). Rough tier only; on unless asked off:
//
//   The shapes of the table that never move (the table's own file, and the beer case and the ashtray's body while
//   they stand at rest) are drawn into the lamp's shadow map as ONE shape, `table.caster`, in one draw, and cast
//   none of their own. The shape holds only places (no normals, no UVs, no picture) and is not drawn in the main
//   pass. Off with ?tableOneCaster=0 (or VITE_TABLE_ONE_CASTER=0 when the page is built).
//
//   A cap, the matchbook, the bottle opener, the cigar cutter, and by B1045 (1) a peanut bowl and the cigar box,
//   cast no shadow while every thing of the kind lies at rest; while one of a kind is in a hand, in the air, with
//   a man or on a man's move, the kind's one shape casts as before (the switch is the shape's, so all of the kind
//   cast then). Another list with
//   ?tableRestNoShadow=cap,matchbook (or VITE_TABLE_REST_NO_SHADOW); none with ?tableRestNoShadow=none.
//
//   By the lead's B1295 (2), step (b), Dec 5, 2026 (the table's builder): the money in banded stacks and in rolls,
//   the keys, the lighter and the dice, each kind drawn in instances from one shape, cast through the caster too
//   while EVERY thing drawn from the kind's shape lies at rest: each one's corners are written into the caster at
//   its place, and the kind's own shape casts nothing then. While one of the kind is in a hand, in the air, with a
//   man, on a man's move or moved by the world, the kind's shape casts by itself as before, one draw, and is out
//   of the caster. Another list with ?tableRestInCaster=stack,roll (or VITE_TABLE_REST_IN_CASTER); none with
//   ?tableRestInCaster=none. The caster is written again only from the first shape that changed on: the table's
//   own shapes come first and are written once.
//
// How the one caster is kept out of the main pass: three.js (0.185) asks a shape's material, not the shape, whether
// to draw it, and tests layers with the main camera in both passes, so a shape cannot be told "shadow pass only"
// by either. Its geometry's draw range is therefore set past the end of its index outside the shadow pass
// (WebGLRenderer.renderBufferDirect returns before the draw when the count is under 0) and to the triangles in use
// between onBeforeShadow and onAfterShadow. The main pass still looks its program up; it makes no draw.
//
// What is the same as before: the triangles, their places, and the side they are drawn from in the shadow pass
// (the table's opaque materials say shadowSide DoubleSide: outerSideOnly in draw.ts; a shape whose material says
// another side, has a depth material of its own, or tests alpha, is left to cast as it did). What differs: the lamp's
// frustum is not asked shape by shape, the caster is drawn whole.
import * as THREE from "three";

const asked = (query: string, env: string): string | null => {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location?.search ?? "").get(query) ?? (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[env] ?? null;
};
const list = (s: string): ReadonlySet<string> => new Set(s.split(",").map((x) => x.trim()).filter((x) => x.length > 0 && x !== "none"));
/**
 * The kinds that cast nothing at rest unless another list is asked (B967, 2b: each read 0 pixels at 3x from the seat;
 * B1045 (1), Dec 5, 2026: the peanut bowl and the cigar box, the seat's three views at 3x the same bytes with
 * theirs off).
 */
export const REST_NO_SHADOW_KINDS = "cap,matchbook,bottle_opener,cigar_cutter,peanut_bowl,cigar_box";

/** The kinds drawn in instances that cast through the caster while every thing of the kind's shape lies at rest (B1295 (2), step b). */
export const REST_IN_CASTER_KINDS = "stack,roll,keys,lighter,die";

const restNoShadow = list(asked("tableRestNoShadow", "VITE_TABLE_REST_NO_SHADOW") ?? REST_NO_SHADOW_KINDS);

export const FAR = {
  /** One caster for what never moves. */
  oneCaster: asked("tableOneCaster", "VITE_TABLE_ONE_CASTER") !== "0",
  /** Kinds that cast no shadow while all of the kind are at rest. */
  restNoShadow,
  /** Kinds drawn in instances whose shadows are the caster's while all of the kind are at rest (a kind that casts none at rest is not one). */
  restInCaster: new Set([...list(asked("tableRestInCaster", "VITE_TABLE_REST_IN_CASTER") ?? REST_IN_CASTER_KINDS)].filter((k) => !restNoShadow.has(k))) as ReadonlySet<string>,
  /** The kinds drawn alone (a group) whose casting shapes join the caster while the thing is at rest. */
  stillKinds: new Set(["beer_case", "ashtray"]) as ReadonlySet<string>,
} as const;

/** The caster's name, and what a member says in `userData.castsThrough` while its shadow is the caster's. */
export const CASTER_NAME = "table.caster";

export interface OneCaster {
  mesh: THREE.Mesh;
  /** The shapes that cast through the caster this frame (meshes, or groups whose meshes are taken). Cheap when nothing moved. */
  set(members: readonly THREE.Object3D[]): void;
  /** How often the caster's places were written again. */
  written(): number;
}

/** How many of a shape are drawn: the rows of a shape drawn in instances, one for any other. */
const rowsOf = (m: THREE.Mesh): number => ((m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh).count : 1);

const eligible = (m: THREE.Mesh): boolean => {
  if ((m as unknown as { isSkinnedMesh?: boolean }).isSkinnedMesh || m.customDepthMaterial || rowsOf(m) < 1) return false;
  for (const one of [m.material].flat()) {
    if (!one || one.transparent || one.alphaTest > 0 || one.shadowSide !== THREE.DoubleSide || !one.visible) return false;
  }
  return m.geometry.getAttribute("position") !== undefined;
};
const meshesOf = (o: THREE.Object3D, out: THREE.Mesh[]): void => {
  o.traverse((c) => {
    if (c instanceof THREE.Mesh && c.visible) out.push(c);
  });
};

/**
 * Makes the caster under `parent`, with room for every shape in `candidates` (so no buffer is made after this).
 * `owner`, where given, is the group the shapes belong to: the caster casts only while it is shown.
 * `more`, where given, is room for shapes drawn in instances that are made later: for each, its geometry and how
 * many of it there is room for (a shape with more rows than there is room for casts by itself).
 * A shape is a member only while it is handed to set(); a member's own castShadow is false, and is put back to
 * what it was when the shape is no longer handed over.
 */
export const makeOneCaster = (parent: THREE.Object3D, candidates: readonly THREE.Object3D[], owner?: THREE.Object3D, more: readonly { geometry: THREE.BufferGeometry; room: number }[] = []): OneCaster => {
  const all: THREE.Mesh[] = [];
  for (const c of candidates) meshesOf(c, all);
  let corners = 0;
  let indices = 0;
  for (const m of all) {
    const g = m.geometry;
    const n = g.getAttribute("position")?.count ?? 0;
    corners += n;
    indices += g.index ? g.index.count : n;
  }
  for (const one of more) {
    const n = one.geometry.getAttribute("position")?.count ?? 0;
    corners += n * one.room;
    indices += (one.geometry.index ? one.geometry.index.count : n) * one.room;
  }
  const position = new THREE.BufferAttribute(new Float32Array(Math.max(1, corners) * 3), 3);
  const index = new THREE.BufferAttribute(new Uint32Array(Math.max(3, indices)), 1);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", position);
  geometry.setIndex(index);
  const HIDDEN = index.count + 3;
  geometry.setDrawRange(HIDDEN, 0);
  // A plain material: it is never drawn with (the main pass makes no draw), so it leaves the card's state as any other.
  const material = new THREE.MeshBasicMaterial();
  material.shadowSide = THREE.DoubleSide;
  material.name = "table.caster.mat";
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = CASTER_NAME;
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  mesh.visible = false;
  let used = 0;
  // With an owner (the group whose shapes these are, where the caster hangs beside it): nothing is cast while the
  // owner or one above it is not shown, as when the caster hung inside it.
  const ownerShown = (): boolean => {
    for (let o: THREE.Object3D | null = owner ?? null; o; o = o.parent) if (!o.visible) return false;
    return true;
  };
  mesh.onBeforeShadow = () => (ownerShown() ? geometry.setDrawRange(0, used) : geometry.setDrawRange(HIDDEN, 0));
  mesh.onAfterShadow = () => geometry.setDrawRange(HIDDEN, 0);
  parent.add(mesh);

  const cast = new Map<THREE.Mesh, boolean>(); // what each member's own castShadow was
  // The key of what is written: for each member in turn its id, its rows (-1 for a shape drawn alone), where it
  // stands under the world, and for a shape drawn in instances each row's place (three.js's own instanceMatrix,
  // the numbers its shadow was drawn from before). `keyEnd`, `cornerEnd`, `indexEnd`: where each member's part ends.
  let key = new Float64Array(0);
  let keyN = -1;
  let scratch = new Float64Array(18 * Math.max(1, all.length));
  let keyEnd: number[] = [];
  let scratchEnd: number[] = [];
  const cornerEnd: number[] = [];
  const indexEnd: number[] = [];
  /** Each member's box under the caster's parent, six numbers: the caster's bounds are their sum. */
  let boxes = new Float64Array(6 * Math.max(1, all.length));
  let writes = 0;
  const now: THREE.Mesh[] = [];
  const toParent = new THREE.Matrix4();
  const m4 = new THREE.Matrix4();
  const row4 = new THREE.Matrix4();
  const v = new THREE.Vector3();

  const set = (members: readonly THREE.Object3D[]): void => {
    now.length = 0;
    for (const o of members) meshesOf(o, now);
    // Members: what would cast by itself, can be merged, and has room.
    let n = 0;
    let roomCorners = 0;
    let roomIndices = 0;
    for (const m of now) {
      const wasCast = cast.has(m) ? (cast.get(m) as boolean) : m.castShadow;
      if (!wasCast || !eligible(m)) continue;
      const g = m.geometry;
      const rows = rowsOf(m);
      const c = g.getAttribute("position").count * rows;
      const i = (g.index ? g.index.count : g.getAttribute("position").count) * rows;
      if (roomCorners + c > position.count || roomIndices + i > index.count) continue;
      roomCorners += c;
      roomIndices += i;
      now[n++] = m;
    }
    now.length = n;
    // Who left: its own shadow back.
    for (const [m, was] of cast) {
      if (!now.includes(m)) {
        m.castShadow = was;
        delete m.userData.castsThrough;
        cast.delete(m);
      }
    }
    for (const m of now) {
      if (!cast.has(m)) cast.set(m, m.castShadow);
      m.castShadow = false;
      // Said on the member, for whoever asks whether a shape has a shadow: it has, through the caster.
      m.userData.castsThrough = CASTER_NAME;
    }
    // The key: which shapes, where each stands under the world, and each row of a shape drawn in instances.
    parent.updateWorldMatrix(true, false);
    toParent.copy(parent.matrixWorld).invert();
    let kn = 0;
    scratchEnd.length = 0;
    for (let k = 0; k < n; k++) {
      const m = now[k];
      m.updateWorldMatrix(true, false);
      const inst = (m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh) : null;
      const rows = inst ? inst.count : 0;
      if (kn + 18 + rows * 16 > scratch.length) {
        const grown = new Float64Array(Math.max(scratch.length * 2, kn + 18 + rows * 16));
        grown.set(scratch.subarray(0, kn));
        scratch = grown;
      }
      scratch[kn++] = m.id;
      scratch[kn++] = inst ? rows : -1;
      const e = m.matrixWorld.elements;
      for (let j = 0; j < 16; j++) scratch[kn++] = e[j];
      if (inst) {
        const a = inst.instanceMatrix.array;
        for (let j = 0; j < rows * 16; j++) scratch[kn++] = a[j];
      }
      scratchEnd.push(kn);
    }
    mesh.visible = n > 0;
    // The first member whose part of the key differs: all before it stand written as they are.
    let first = 0;
    for (; first < n && first < keyN; first++) {
      if (scratchEnd[first] !== keyEnd[first]) break;
      let same = true;
      for (let j = first === 0 ? 0 : keyEnd[first - 1]; j < keyEnd[first]; j++) if (scratch[j] !== key[j]) { same = false; break; }
      if (!same) break;
    }
    if (first === n && n === keyN) return;
    if (key.length < kn) key = new Float64Array(scratch.length);
    key.set(scratch.subarray(0, kn));
    keyN = n;
    [keyEnd, scratchEnd] = [scratchEnd, keyEnd];
    // Written again from that member on: each one's corners carried under the caster's parent.
    const P = position.array as Float32Array;
    const I = index.array as Uint32Array;
    let c0 = first === 0 ? 0 : cornerEnd[first - 1];
    let i0 = first === 0 ? 0 : indexEnd[first - 1];
    if (boxes.length < 6 * n) {
      const grown = new Float64Array(6 * n);
      grown.set(boxes);
      boxes = grown;
    }
    for (let k = first; k < n; k++) {
      const m = now[k];
      const g = m.geometry;
      const p = g.getAttribute("position");
      const gi = g.index;
      const inst = (m as THREE.InstancedMesh).isInstancedMesh ? (m as THREE.InstancedMesh) : null;
      const rows = inst ? inst.count : 1;
      let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      m4.multiplyMatrices(toParent, m.matrixWorld);
      for (let r = 0; r < rows; r++) {
        if (inst) row4.fromArray(inst.instanceMatrix.array, r * 16).premultiply(m4);
        else row4.copy(m4);
        for (let j = 0; j < p.count; j++) {
          v.fromBufferAttribute(p, j).applyMatrix4(row4);
          // As the buffer keeps them (32-bit), so that the box is of what is drawn.
          const at = (c0 + j) * 3;
          P[at] = v.x;
          P[at + 1] = v.y;
          P[at + 2] = v.z;
          const x = P[at];
          const y = P[at + 1];
          const z = P[at + 2];
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
          if (z < z0) z0 = z;
          if (z > z1) z1 = z;
        }
        if (gi) for (let j = 0; j < gi.count; j++) I[i0 + j] = c0 + gi.getX(j);
        else for (let j = 0; j < p.count; j++) I[i0 + j] = c0 + j;
        c0 += p.count;
        i0 += gi ? gi.count : p.count;
      }
      cornerEnd[k] = c0;
      indexEnd[k] = i0;
      boxes[k * 6] = x0;
      boxes[k * 6 + 1] = y0;
      boxes[k * 6 + 2] = z0;
      boxes[k * 6 + 3] = x1;
      boxes[k * 6 + 4] = y1;
      boxes[k * 6 + 5] = z1;
    }
    cornerEnd.length = n;
    indexEnd.length = n;
    used = i0;
    position.needsUpdate = true;
    index.needsUpdate = true;
    // The caster is never culled (frustumCulled false); its bounds are kept true all the same, for whoever reads
    // them: the box of the corners in use (the members' boxes summed), and the ball around that box.
    const box = geometry.boundingBox ?? (geometry.boundingBox = new THREE.Box3());
    const ball = geometry.boundingSphere ?? (geometry.boundingSphere = new THREE.Sphere());
    box.makeEmpty();
    for (let k = 0; k < n; k++) {
      if (boxes[k * 6] > boxes[k * 6 + 3]) continue;
      box.min.x = Math.min(box.min.x, boxes[k * 6]);
      box.min.y = Math.min(box.min.y, boxes[k * 6 + 1]);
      box.min.z = Math.min(box.min.z, boxes[k * 6 + 2]);
      box.max.x = Math.max(box.max.x, boxes[k * 6 + 3]);
      box.max.y = Math.max(box.max.y, boxes[k * 6 + 4]);
      box.max.z = Math.max(box.max.z, boxes[k * 6 + 5]);
    }
    if (box.isEmpty()) ball.set(v.set(0, 0, 0), 0);
    else box.getBoundingSphere(ball);
    writes++;
  };
  return { mesh, set, written: () => writes };
};
