// FOR SAL'S TESTS, in Node: what an eye sees first of the built Sal, px by px, with no light and no browser.
// A depth pass over his meshes as posed (shapes and bones applied to every point), each px keeping the mesh, the
// triangle and the side of the triangle it meets first, and whether any triangle at all lies on the ray (so a px
// where the eye passes through him between culled sides can be told from the room beside him).
// Not a test file itself (no row here); tests/scene.sal.shirt-under.test.ts reads it.
import * as THREE from "three";
import type { BuiltSal } from "../src/scenes/sal/built/man";

/** What a triangle is, as the reader of a picture would name it. */
export const KIND = { none: 0, head: 1, onHead: 2, shirt: 3, tie: 4, vest: 5, coat: 6, skin: 7, other: 8 } as const;
export type Kind = (typeof KIND)[keyof typeof KIND];
export const KIND_NAMES = ["none", "head", "onHead", "shirt", "tie", "vest", "coat", "skin", "other"] as const;

export interface SeenMesh {
  mesh: THREE.Mesh;
  /** Drawn on its front side only (as the page draws it): triangles turned away are passed through. */
  frontOnly: boolean;
  /** Each triangle's kind. */
  kinds: Uint8Array;
  /** His cloth at the neck (shirt, vest, coat): the box of a view is laid round its points. */
  cloth: boolean;
}

export interface Seen {
  w: number;
  h: number;
  /** Per px: the kind met first (KIND.none: nothing of him drawn there). */
  kind: Uint8Array;
  /** Per px: 1 the front of the triangle met first, -1 its back, 0 nothing. */
  face: Int8Array;
  /** Per px: 1 when any triangle of him lies on the ray, drawn or passed through. */
  covered: Uint8Array;
  /** Per px: the index of the mesh met first in the list given, and its triangle; -1 nothing. */
  mesh: Int16Array;
  tri: Int32Array;
}

// The sides the page draws (MEASURED on the bench page, Dec 7: film sal_jacket, sal_trousers and the head are
// front-sided, the film shirt, vest, tie and sal_body two-sided; on rough the head, sal_jacket and sal_body are
// front-sided). Read here from each mesh's own material, so a change of a side is followed.
const frontOnlyOf = (m: THREE.Mesh): boolean => {
  const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material | undefined;
  return !mat || mat.side === THREE.FrontSide;
};

/** The rough body's kinds by the colour its build painted on the corners (b13717c7's palette, linear). */
const roughKind = (r: number, g: number, b: number): Kind => {
  if (r < 0.2 && b > r && b > 0.1) return KIND.vest;
  if (r > 0.2 && r < 0.45 && b > g + 0.06) return KIND.tie;
  if (r > 0.2 && r < 0.5 && g < 0.2 && b < 0.2) return KIND.skin; // the hands' colour
  if (r > 0.35 && g > 0.25 && r - b >= 0.15 && r >= g && g >= b && b < 0.5) return KIND.shirt;
  return KIND.other;
};

/** Sal's meshes with each triangle's kind, in the order the scene holds them. */
export function seenMeshes(man: BuiltSal, tier: "film" | "rough"): SeenMesh[] {
  const out: SeenMesh[] = [];
  man.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    let underHead = false;
    for (let p: THREE.Object3D | null = m; p; p = p.parent) if (p.name === "sal_head_mount") underHead = true;
    const idx = m.geometry.index;
    const pos = m.geometry.getAttribute("position");
    const nT = (idx ? idx.count : pos.count) / 3;
    const kinds = new Uint8Array(nT);
    const col = m.geometry.getAttribute("color");
    let whole: Kind = KIND.other;
    if (underHead) whole = m.name === "head" ? KIND.head : KIND.onHead;
    else if (m.name === "sal_shirt") whole = KIND.shirt;
    else if (m.name === "sal_tie") whole = KIND.tie;
    else if (m.name === "sal_waistcoat") whole = KIND.vest;
    else if (m.name === "sal_jacket") whole = KIND.coat;
    else if (m.name === "sal_body" && tier === "film") whole = KIND.skin;
    kinds.fill(whole);
    if (!underHead && tier === "rough" && m.name === "sal_body" && col) {
      for (let t = 0; t < nT; t++) {
        let r = 0, g = 0, b = 0;
        for (let k = 0; k < 3; k++) { const i = idx ? idx.getX(t * 3 + k) : t * 3 + k; r += col.getX(i) / 3; g += col.getY(i) / 3; b += col.getZ(i) / 3; }
        kinds[t] = roughKind(r, g, b);
      }
    }
    const cloth = !underHead && (m.name === "sal_shirt" || m.name === "sal_waistcoat" || m.name === "sal_jacket" || (tier === "rough" && m.name === "sal_body"));
    out.push({ mesh: m, frontOnly: frontOnlyOf(m), kinds, cloth });
  });
  return out;
}

/** Every point of a mesh where the pose puts it (its shapes, then its bones, then its place in the room). */
export function posedPoints(m: THREE.Mesh, zeroShapes: boolean): Float32Array {
  const pos = m.geometry.getAttribute("position");
  const n = pos.count;
  const out = new Float32Array(n * 3);
  const sk = (m as THREE.SkinnedMesh).isSkinnedMesh ? (m as THREE.SkinnedMesh) : null;
  if (sk) sk.skeleton.update();
  const mp = m.geometry.morphAttributes.position;
  const infl = m.morphTargetInfluences;
  const act: { a: THREE.BufferAttribute; w: number }[] = [];
  if (mp && infl && !(zeroShapes && m.name.startsWith("sal_"))) {
    for (let k = 0; k < mp.length; k++) if (Math.abs(infl[k] ?? 0) > 1e-6) act.push({ a: mp[k] as THREE.BufferAttribute, w: infl[k]! });
  }
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i);
    for (const am of act) { v.x += am.a.getX(i) * am.w; v.y += am.a.getY(i) * am.w; v.z += am.a.getZ(i) * am.w; }
    if (sk) sk.applyBoneTransform(i, v);
    v.applyMatrix4(m.matrixWorld);
    out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z;
  }
  return out;
}

export interface Box { x0: number; y0: number; x1: number; y1: number }

/**
 * The picture of him from `cam`, w by h px. `zeroShapes`: his body's shapes (the yields) left at 0, the pose kept.
 * `boxOf`, when given, says which points at rest belong to a box; the px rectangle round them is returned.
 */
export function seeSal(
  meshes: readonly SeenMesh[], cam: THREE.PerspectiveCamera, w: number, h: number, zeroShapes: boolean,
  boxOf?: (x: number, y: number, z: number) => boolean,
): { seen: Seen; box: Box | null } {
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  const e = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
  const depth = new Float32Array(w * h).fill(Infinity);
  const seen: Seen = { w, h, kind: new Uint8Array(w * h), face: new Int8Array(w * h), covered: new Uint8Array(w * h), mesh: new Int16Array(w * h).fill(-1), tri: new Int32Array(w * h).fill(-1) };
  let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
  meshes.forEach((x, mi) => {
    const v = posedPoints(x.mesh, zeroShapes);
    const n = v.length / 3;
    const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), ok = new Uint8Array(n);
    const rest = x.mesh.geometry.getAttribute("position");
    for (let i = 0; i < n; i++) {
      const X = v[i * 3]!, Y = v[i * 3 + 1]!, Z = v[i * 3 + 2]!;
      const ww = e[3]! * X + e[7]! * Y + e[11]! * Z + e[15]!;
      if (ww <= 1e-6) continue;
      ok[i] = 1;
      sx[i] = ((e[0]! * X + e[4]! * Y + e[8]! * Z + e[12]!) / ww + 1) / 2 * w;
      sy[i] = (1 - (e[1]! * X + e[5]! * Y + e[9]! * Z + e[13]!) / ww) / 2 * h;
      sz[i] = (e[2]! * X + e[6]! * Y + e[10]! * Z + e[14]!) / ww;
      if (boxOf && x.cloth && boxOf(rest.getX(i), rest.getY(i), rest.getZ(i))) {
        if (sx[i]! < bx0) bx0 = sx[i]!; if (sx[i]! > bx1) bx1 = sx[i]!; if (sy[i]! < by0) by0 = sy[i]!; if (sy[i]! > by1) by1 = sy[i]!;
      }
    }
    const idx = x.mesh.geometry.index;
    const nT = idx ? idx.count / 3 : n / 3;
    for (let t = 0; t < nT; t++) {
      const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      if (!ok[a] || !ok[b] || !ok[c]) continue;
      const ax = sx[a]!, ay = sy[a]!, bx = sx[b]!, by = sy[b]!, cx = sx[c]!, cy = sy[c]!;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (area === 0) continue;
      const front = area < 0; // the picture's y runs down: a triangle wound counter-clockwise as seen has a negative area here
      const drawn = front || !x.frontOnly;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy)));
      if (x0 > x1 || y0 > y1) continue;
      const inv = 1 / area;
      const kind = x.kinds[t]!;
      for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
        const qx = px + 0.5, qy = py + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) * inv, w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) * inv, w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * sz[a]! + w1 * sz[b]! + w2 * sz[c]!;
        if (z < -1 || z > 1) continue;
        const p = py * w + px;
        seen.covered[p] = 1;
        if (drawn && z < depth[p]!) { depth[p] = z; seen.kind[p] = kind; seen.face[p] = front ? 1 : -1; seen.mesh[p] = mi; seen.tri[p] = t; }
      }
    }
  });
  const box = boxOf && bx1 >= bx0 ? { x0: Math.max(0, Math.floor(bx0)), y0: Math.max(0, Math.floor(by0)), x1: Math.min(w - 1, Math.ceil(bx1)), y1: Math.min(h - 1, Math.ceil(by1)) } : null;
  return { seen, box };
}
