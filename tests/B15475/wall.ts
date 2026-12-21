// Numeric primitives retained from 18b97b6:tests/B15442/{geometry,evaluate}.ts.
// The current measurement uses no old poses, stations, optimizer or tests.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Box3, BufferGeometry, DoubleSide, Float32BufferAttribute, Ray, Triangle, Vector3 as V } from "three";
import { MeshBVH } from "three-mesh-bvh";
import { readGlb } from "../../src/faces/glb";
const rad = Math.PI / 180;
type Tier = "rough" | "film";
export function surface(tier: Tier) {
  const file = readFileSync("public/models/table/table_props." + tier + ".glb");
  const part = readGlb(new Uint8Array(file)).parts.get("table.thing.whiskey-bottle")!;
  const positions: number[] = [], faces: Triangle[] = [], box = new Box3();
  let outer = 0;
  for (const g of part.primitives) {
    const at = (i: number) => new V().fromArray(g.positions, 3 * g.indices[i]!);
    for (let j = 0; j < g.indices.length; j += 3) {
      const f = new Triangle(at(j), at(j+1), at(j+2));
      assert(f.getArea() > 0);
      faces.push(f);
      for (const v of [f.a,f.b,f.c]) {
        positions.push(v.x,v.y,v.z);
        outer = Math.max(outer, 1000 * Math.hypot(v.x, v.z));
        box.expandByPoint(v);
      }
    }
  }
  // Preserve the native Float32 metre coordinates and original triangle order.
  const geometry = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(positions, 3));
  const bvh = new MeshBVH(geometry, { indirect: true });
  const ray = new Ray(new V(), new V(1, Math.SQRT2, Math.sqrt(3)).normalize());
  const hit = { point: new V(), distance: 0, faceIndex: -1 };
  const p = new V();
  function query(mm: V) {
    p.copy(mm).multiplyScalar(.001);
    const near = bvh.closestPointToPoint(p, hit);
    assert(near);
    ray.origin.copy(p);
    const sign = box.containsPoint(p) && bvh.raycast(ray, DoubleSide).length % 2 ? -1 : 1;
    return { s: sign * 1000 * near.distance, n: p.clone().sub(near.point).normalize().multiplyScalar(sign) };
  }
  // Independently exhaust the original triangles and wind for recorded witnesses.
  function witness(mm: V, signed: number) {
    const pt = mm.clone().multiplyScalar(.001), a = new V(), b = new V(), c = new V(), near = new V(), tmp = new V();
    let sum = 0, best = Infinity, face = -1;
    faces.forEach((f, j) => {
      const d = f.closestPointToPoint(pt, tmp).distanceTo(pt);
      if (d < best) { face = j; best = d; near.copy(tmp); }
      a.subVectors(f.a,pt).normalize(); b.subVectors(f.b,pt).normalize(); c.subVectors(f.c,pt).normalize();
      sum += 2 * Math.atan2(a.dot(tmp.crossVectors(b,c)), 1 + a.dot(b) + b.dot(c) + c.dot(a));
    });
    const winding = Math.abs(sum / (4 * Math.PI));
    assert(Math.abs(winding - Math.round(winding)) < 1e-5);
    const s = (winding > .5 ? -1000 : 1000) * best;
    assert(Math.abs(signed - s) < 1e-6, "BVH/sign disagreement");
    return { face, signedMm: s, vertexMm: mm.toArray(), nearestMm: near.multiplyScalar(1000).toArray() };
  }
  return { query, witness, outer, triangles: faces.length };
}
// Bottle-local mm at the static place in layout.ts. This is a surrounding
// obstacle comparison, not a generated world or the moving B15218 table.
const cylinder = (r:number,h:number) => Math.hypot(Math.max(0,r),Math.max(0,h)) + Math.min(0,Math.max(r,h));
function box(x:number,y:number,z:number,hx:number,hy:number,hz:number,yaw:number) {
  const s = Math.sin(yaw*rad), c = Math.cos(yaw*rad);
  return (p:V) => {
    const a = Math.abs((p.x-x)*c-(p.z-z)*s)-hx, b = Math.abs(p.y-y)-hy, d = Math.abs((p.x-x)*s+(p.z-z)*c)-hz;
    return Math.hypot(Math.max(0,a),Math.max(0,b),Math.max(0,d)) + Math.min(0,Math.max(a,b,d));
  };
}
export const nearby = {
  felt:(p:V)=>p.y+140,
  glass:(p:V)=>cylinder(Math.hypot(p.x+90,p.z-129)-39, Math.abs(p.y+97.5)-42.5),
  lighter:box(80,-105.3,65,34.2,34.7,6.5,17),
  leftPile:box(5.5,-116,-125,67,24,31.5,90),
  rightPile:box(79,-119,-115,67,21,31.5,93),
  die0:box(-240,-132,-41,8,8,8,-10),
  die1:box(-197,-132,-54,8,8,8,20),
};

export const round = (p:V) => cylinder(Math.hypot(p.x,p.z)-46,Math.abs(p.y)-140);
