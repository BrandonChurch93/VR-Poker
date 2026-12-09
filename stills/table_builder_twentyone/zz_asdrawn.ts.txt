// HOW A THING OF THE TABLE IS READ AS IT IS DRAWN, seen from above (the lead's B4819 (1), B4843 (1), B4880 (3)).
// Moved here word for word from tests/table.dartflights.test.ts, so that tests/table.serve.promises.test.ts
// measures the darts as that file does and nothing is said twice. The shop's own drawer (`buildShopScene`, as
// tests/shop.things3d.test.ts uses it) draws; every triangle of each drawn model is read in the room. Seen from
// above, the outline of a drawn thing is its triangles themselves (no hull). No browser.
import * as THREE from "three";
import { config } from "../src/core/config";
import type { Ctx, FrameInfo, Stage } from "../src/core/world";
import type { HouseCardState } from "../src/shop/menu";

export const makeStage = (tier: "rough" | "film"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier, standIn: () => {} } as unknown as Stage;
};
export const ctx = { config } as unknown as Ctx;
export const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
export const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };

export type P2 = [number, number];
export type Tri = [P2, P2, P2];
export interface Seen { tris: Tri[]; box: [number, number, number, number][] }
/** Every triangle of a model as drawn, seen from above, in the room. */
export const seenFromAbove = (model: THREE.Object3D): Seen => {
  model.updateMatrixWorld(true);
  const tris: Tri[] = [];
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const at = mesh.geometry.getAttribute("position");
    const index = mesh.geometry.getIndex();
    const n = index ? index.count : at.count;
    for (let i = 0; i + 2 < n; i += 3) {
      tris.push([0, 1, 2].map((k) => {
        const v = new THREE.Vector3().fromBufferAttribute(at, index ? index.getX(i + k) : i + k).applyMatrix4(mesh.matrixWorld);
        return [v.x, v.z] as P2;
      }) as Tri);
    }
  });
  return { tris, box: tris.map((t) => [Math.min(t[0][0], t[1][0], t[2][0]), Math.min(t[0][1], t[1][1], t[2][1]), Math.max(t[0][0], t[1][0], t[2][0]), Math.max(t[0][1], t[1][1], t[2][1])]) };
};
const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const pointToEdge = (p: P2, a: P2, b: P2): number => {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
};
const edgeToEdge = (a: P2, b: P2, c: P2, d: P2): number => {
  const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
  return Math.min(pointToEdge(a, c, d), pointToEdge(b, c, d), pointToEdge(c, a, b), pointToEdge(d, a, b));
};
const inside = (p: P2, t: Tri): boolean => {
  const area = cross(t[0], t[1], t[2]);
  if (Math.abs(area) < 1e-14) return false;
  const s = Math.sign(area);
  return s * cross(t[0], t[1], p) >= 0 && s * cross(t[1], t[2], p) >= 0 && s * cross(t[2], t[0], p) >= 0;
};
const betweenTriangles = (a: Tri, b: Tri): number => {
  let least = Infinity;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) least = Math.min(least, edgeToEdge(a[i], a[(i + 1) % 3], b[j], b[(j + 1) % 3]));
  return least > 0 && (inside(a[0], b) || inside(b[0], a)) ? 0 : least;
};
/** The least distance, seen from above, between two drawn models: over every pair of their triangles (0: one is in the other). */
export const apart = (a: Seen, b: Seen): number => {
  let best = Infinity;
  for (let i = 0; i < a.tris.length; i++) {
    const x = a.box[i];
    for (let j = 0; j < b.tris.length; j++) {
      const y = b.box[j];
      if (Math.hypot(Math.max(0, y[0] - x[2], x[0] - y[2]), Math.max(0, y[1] - x[3], x[1] - y[3])) >= best) continue;
      best = Math.min(best, betweenTriangles(a.tris[i], b.tris[j]));
      if (best === 0) return 0;
    }
  }
  return best;
};
