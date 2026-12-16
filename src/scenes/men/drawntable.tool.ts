// THE TABLE AS DRAWN, read for the tests of a man's body against it (the reader of glassnight.tool.ts, the
// lead's B1006 (2), on its own so a test may ask it): public/models/table/table.<tier>.glb, whose metres are
// the world's. Its top over a place x, z is the highest point of the meshes `table.felt` and `table.rail`
// there; its underside the lowest point of those two and of `table.table` there.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { parseGlb } from "../sal/built/testing";

const CELL_M = 0.002;
const HALF_M = 0.8;
const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

export interface DrawnTable {
  file: string;
  /** The table over the place: its top and its underside, metres; null where no part of it is. */
  at(x: number, z: number): { top: number; low: number } | null;
  /**
   * How far inside the table a point is, metres: the least of its way up to the top, down to the underside
   * and outward (from the table's centre) to where the table is no more over or under it. 0 when outside.
   */
  inside(x: number, y: number, z: number): number;
}

export const drawnTableOf = async (tier: "rough" | "film"): Promise<DrawnTable> => {
  const file = join(repo, "public", "models", "table", `table.${tier}.glb`);
  const glb = await parseGlb(file);
  glb.scene.updateMatrixWorld(true);
  const n = Math.round((2 * HALF_M) / CELL_M);
  const top = new Float32Array(n * n).fill(-Infinity);
  const low = new Float32Array(n * n).fill(Infinity);
  const partOf = (o: THREE.Object3D | null): "top" | "body" | null => {
    for (let at = o; at; at = at.parent) {
      // The loader strips the dots of a node's name (`table.felt` arrives as `tablefelt`).
      const name = at.name.replace(/\./g, "");
      if (name === "tablefelt" || name === "tablerail") return "top";
      if (name === "tabletable") return "body";
    }
    return null;
  };
  const found = new Set<string>();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  glb.scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const part = partOf(mesh);
    if (!part) return;
    found.add(part);
    const at = mesh.geometry.attributes.position!;
    const index = mesh.geometry.index;
    const count = index ? index.count : at.count;
    for (let t = 0; t + 2 < count; t += 3) {
      a.fromBufferAttribute(at, index ? index.getX(t) : t).applyMatrix4(mesh.matrixWorld);
      b.fromBufferAttribute(at, index ? index.getX(t + 1) : t + 1).applyMatrix4(mesh.matrixWorld);
      c.fromBufferAttribute(at, index ? index.getX(t + 2) : t + 2).applyMatrix4(mesh.matrixWorld);
      const det = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z);
      if (Math.abs(det) < 1e-12) continue;
      const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) + HALF_M) / CELL_M));
      const i1 = Math.min(n - 1, Math.floor((Math.max(a.x, b.x, c.x) + HALF_M) / CELL_M));
      const k0 = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) + HALF_M) / CELL_M));
      const k1 = Math.min(n - 1, Math.floor((Math.max(a.z, b.z, c.z) + HALF_M) / CELL_M));
      for (let k = k0; k <= k1; k++) {
        const z = (k + 0.5) * CELL_M - HALF_M;
        for (let i = i0; i <= i1; i++) {
          const x = (i + 0.5) * CELL_M - HALF_M;
          const wa = ((b.z - c.z) * (x - c.x) + (c.x - b.x) * (z - c.z)) / det;
          const wb = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / det;
          const wc = 1 - wa - wb;
          if (wa < -1e-9 || wb < -1e-9 || wc < -1e-9) continue;
          const y = wa * a.y + wb * b.y + wc * c.y;
          const cell = k * n + i;
          if (y < low[cell]!) low[cell] = y;
          if (part === "top" && y > top[cell]!) top[cell] = y;
        }
      }
    }
  });
  for (const part of ["top", "body"]) if (!found.has(part)) throw new Error(`${file} holds no mesh of the table's ${part}`);
  const at = (x: number, z: number): { top: number; low: number } | null => {
    const i = Math.floor((x + HALF_M) / CELL_M);
    const k = Math.floor((z + HALF_M) / CELL_M);
    if (i < 0 || k < 0 || i >= n || k >= n) return null;
    const cell = k * n + i;
    return top[cell]! === -Infinity ? null : { top: top[cell]!, low: low[cell]! };
  };
  const inside = (x: number, y: number, z: number): number => {
    const here = at(x, z);
    if (!here || y >= here.top || y <= here.low) return 0;
    let d = Math.min(here.top - y, y - here.low);
    const r = Math.hypot(x, z);
    if (r < 1e-6) return d;
    for (let out = CELL_M; out < d; out += CELL_M) {
      const c2 = at((x * (r + out)) / r, (z * (r + out)) / r);
      if (!c2 || y >= c2.top || y <= c2.low) {
        d = out;
        break;
      }
    }
    return d;
  };
  return { file: `public/models/table/table.${tier}.glb`, at, inside };
};
