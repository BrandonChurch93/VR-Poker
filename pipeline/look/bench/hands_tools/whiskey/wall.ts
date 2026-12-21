// Millimetres. Work with the exported facets, not an ideal squircle or the
// game's 46 mm disc. Verify the prism assumptions before any fitting.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Triangle, Vector3 as V } from "three";
import { readGlb } from "../../../../../src/faces/glb";

export type Tier = "rough" | "film";
export type Edge = { x: number; z: number; nx: number; nz: number; b: number };
export type Wall = ReturnType<typeof readWall>;
export const rad = Math.PI / 180;
const eps = 0.0001;

/** Positive outside; exactly minus depth inside a convex polygon. */
export function plane(edges: Edge[], x: number, z: number) {
  let best = edges[0], gap = -Infinity;
  for (const e of edges) {
    const d = e.nx*x + e.nz*z - e.b;
    if (d > gap) { best = e; gap = d; }
  }
  return { gap, nx: best.nx, nz: best.nz, b: best.b };
}

/** Exterior sphere distance uses the closest point on a segment, including
 * a corner's normal cone. Return a supporting plane for the interval check. */
export function separator(edges: Edge[], x: number, z: number) {
  const line = plane(edges, x, z);
  if (line.gap <= 0) return line;
  let min = Infinity, dx = 0, dz = 0;
  for (let i = 0; i < edges.length; i++) {
    const a = edges[i], b = edges[(i+1) % edges.length];
    const u = b.x - a.x, v = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((x-a.x)*u + (z-a.z)*v) / (u*u + v*v)));
    const p = x - a.x - t*u, q = z - a.z - t*v, r = p*p + q*q;
    if (r < min) { min = r; dx = p; dz = q; }
  }
  const d = Math.sqrt(min);
  if (d < 1e-10) return line;
  const nx = dx/d, nz = dz/d;
  let b = -Infinity;
  for (const e of edges) b = Math.max(b, nx*e.x + nz*e.z);
  return { gap: x*nx + z*nz - b, nx, nz, b };
}

export function readWall(tier: Tier) {
  const bytes = readFileSync("public/models/table/table_props." + tier + ".glb");
  const part = readGlb(bytes).parts.get("table.thing.whiskey-bottle")!;
  const faces: Triangle[] = [], ring: V[] = [];
  for (const g of part.primitives) {
    const at = (j: number) => new V().fromArray(g.positions, g.indices[j]*3).multiplyScalar(1000);
    for (let j = 0; j < g.indices.length; j += 3) {
      const f = new Triangle(at(j), at(j+1), at(j+2));
      assert(f.getArea() > 0);
      faces.push(f);
      for (const p of [f.a, f.b, f.c])
        if (Math.abs(p.y-38) < eps && !ring.some(v => v.distanceTo(p) < eps)) ring.push(p);
    }
  }
  assert.equal(ring.length, tier === "rough" ? 24 : 36);
  assert.equal(faces.length, tier === "rough" ? 768 : 1152);
  ring.sort((a,b) => Math.atan2(a.z,a.x) - Math.atan2(b.z,b.x));
  const edges: Edge[] = ring.map(({x,z},i) => {
    const next = ring[(i+1) % ring.length];
    const d = Math.hypot(next.x-x, next.z-z);
    const nx = (next.z-z)/d, nz = (x-next.x)/d;
    return { x, z, nx, nz, b: x*nx + z*nz };
  });
  // All triangles stay inside the prism, even at the shoulder and heel.
  // Check the two broad triangles actually span each wall rectangle.
  for (const f of faces) for (const p of [f.a,f.b,f.c])
    assert(plane(edges,p.x,p.z).gap < eps && Math.hypot(p.x,p.z) < 52);
  for (const [i,e] of edges.entries()) {
    const a = ring[i], b = ring[(i+1) % ring.length];
    assert(e.b > 44);
    const corners = [a,b,a.clone().setY(-132),b.clone().setY(-132)];
    const patch = faces.map(f => [f.a,f.b,f.c].map(p => corners.findIndex(c => p.distanceTo(c) < eps)))
      .filter(t => t.every(j => j >= 0));
    assert.equal(patch.length,2);
    assert.equal(new Set(patch.flat()).size,4);
    const common = patch[0].filter(j => patch[1].includes(j));
    assert(common.length === 2 && common[0]+common[1] === 3);
    // Every quarter-turn and both mirror signs must coincide to this tolerance.
    for (const x of [-a.x,a.x]) for (const z of [-a.z,a.z])
      for (const [u,v] of [[x,z],[z,x]]) assert(ring.some(p => Math.hypot(p.x-u,p.z-v) < eps));
  }
  return { edges, faces };
}

/** Independent nearest triangle & solid-angle winding for a knot witness,
 * in the actual non-folded bottle coordinates. Never used by the fit. */
export function signedTriangle(wall: Wall, p: V) {
  const a = new V(), b = new V(), c = new V(), tmp = new V();
  let sum = 0, best = Infinity, face = -1;
  wall.faces.forEach((f,i) => {
    const d = f.closestPointToPoint(p,tmp).distanceTo(p);
    if (d < best) { best = d; face = i; }
    a.subVectors(f.a,p).normalize(); b.subVectors(f.b,p).normalize(); c.subVectors(f.c,p).normalize();
    sum += 2*Math.atan2(a.dot(tmp.crossVectors(b,c)),1+a.dot(b)+b.dot(c)+c.dot(a));
  });
  const winding = Math.abs(sum/(4*Math.PI));
  assert(Number.isFinite(best) && Math.min(winding,Math.abs(winding-1)) < 1e-5);
  return { distance: winding > .5 ? -best : best, face };
}
