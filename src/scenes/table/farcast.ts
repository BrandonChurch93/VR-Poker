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

export const FAR = {
  /** One caster for what never moves. */
  oneCaster: asked("tableOneCaster", "VITE_TABLE_ONE_CASTER") !== "0",
  /** Kinds that cast no shadow while all of the kind are at rest. */
  restNoShadow: list(asked("tableRestNoShadow", "VITE_TABLE_REST_NO_SHADOW") ?? REST_NO_SHADOW_KINDS),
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

const eligible = (m: THREE.Mesh): boolean => {
  if ((m as unknown as { isInstancedMesh?: boolean }).isInstancedMesh || (m as unknown as { isSkinnedMesh?: boolean }).isSkinnedMesh || m.customDepthMaterial) return false;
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
 * A shape is a member only while it is handed to set(); a member's own castShadow is false, and is put back to
 * what it was when the shape is no longer handed over.
 */
export const makeOneCaster = (parent: THREE.Object3D, candidates: readonly THREE.Object3D[], owner?: THREE.Object3D): OneCaster => {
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
  let key = new Float64Array(0);
  let keyUsed = -1;
  let scratch = new Float64Array(17 * Math.max(1, all.length));
  let writes = 0;
  const now: THREE.Mesh[] = [];
  const toParent = new THREE.Matrix4();
  const m4 = new THREE.Matrix4();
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
      const c = g.getAttribute("position").count;
      const i = g.index ? g.index.count : c;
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
    // The key: which shapes, and where each stands under the caster's parent.
    parent.updateWorldMatrix(true, false);
    toParent.copy(parent.matrixWorld).invert();
    if (scratch.length < 17 * n) scratch = new Float64Array(17 * n);
    let same = keyUsed === n;
    for (let k = 0; k < n; k++) {
      const m = now[k];
      m.updateWorldMatrix(true, false);
      scratch[k * 17] = m.id;
      const e = m.matrixWorld.elements;
      for (let j = 0; j < 16; j++) scratch[k * 17 + 1 + j] = e[j];
    }
    if (same) for (let k = 0; k < 17 * n; k++) if (scratch[k] !== key[k]) { same = false; break; }
    mesh.visible = n > 0;
    if (same) return;
    if (key.length < 17 * n) key = new Float64Array(scratch.length);
    key.set(scratch.subarray(0, 17 * n));
    keyUsed = n;
    // Written again: every member's corners carried under the caster's parent.
    const P = position.array as Float32Array;
    const I = index.array as Uint32Array;
    let c0 = 0;
    let i0 = 0;
    for (const m of now) {
      const g = m.geometry;
      const p = g.getAttribute("position");
      m4.multiplyMatrices(toParent, m.matrixWorld);
      for (let k = 0; k < p.count; k++) {
        v.fromBufferAttribute(p, k).applyMatrix4(m4);
        P[(c0 + k) * 3] = v.x;
        P[(c0 + k) * 3 + 1] = v.y;
        P[(c0 + k) * 3 + 2] = v.z;
      }
      if (g.index) for (let k = 0; k < g.index.count; k++) I[i0 + k] = c0 + g.index.getX(k);
      else for (let k = 0; k < p.count; k++) I[i0 + k] = c0 + k;
      c0 += p.count;
      i0 += g.index ? g.index.count : p.count;
    }
    used = i0;
    position.needsUpdate = true;
    index.needsUpdate = true;
    // The caster is never culled (frustumCulled false); its bounds are kept true all the same, for whoever reads them.
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    writes++;
  };
  return { mesh, set, written: () => writes };
};
