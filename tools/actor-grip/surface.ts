// B14261. Dimensions and returned coordinates are in millimetres, in the
// prop's local frame. EPS is numerical resolution, not an allowed intrusion.
import { Box3, BufferGeometry, Matrix4, Object3D, Plane, SkinnedMesh, Triangle, Vector3 } from "three";

export const EPS = 0.001;
type Triple = [number, number, number];
type Cut = { start: Vector3; end: Vector3; lengthMm: number };

// The common line of two triangle planes cuts an interval from each face.
// Each face MUST have material strictly on both sides of the other plane,
// and those intervals must overlap for a positive length. AABB overlap,
// point contact, grazing edges and coplanar pads are not evidence of piercing.
function slice(t: Triangle, p: Plane): [Vector3, Vector3] | null {
  const a = p.distanceToPoint(t.a), b = p.distanceToPoint(t.b), c = p.distanceToPoint(t.c);
  if (!(Math.min(a, b, c) < -EPS && Math.max(a, b, c) > EPS)) return null;
  const at = (u: Vector3, v: Vector3, x: number, y: number) =>
    new Vector3().lerpVectors(u, v, x / (x - y));
  // Zero belongs to the positive side. A cut through one vertex still
  // has two distinct endpoints because of the strict straddle above.
  if ((a < 0) === (b < 0)) return [at(t.c, t.a, c, a), at(t.c, t.b, c, b)];
  if ((b < 0) === (c < 0)) return [at(t.a, t.b, a, b), at(t.a, t.c, a, c)];
  return [at(t.b, t.a, b, a), at(t.b, t.c, b, c)];
}

export function transverse(hand: Triangle, prop: Triangle, plane = prop.getPlane(new Plane())): Cut | null {
  const h = slice(hand, plane);
  if (!h) return null;
  const p = slice(prop, hand.getPlane(new Plane()));
  if (!p) return null;
  const axis = new Vector3().subVectors(h[1], h[0]);
  const span = axis.length();
  if (span <= EPS) return null;
  axis.divideScalar(span);
  const from = h[0].dot(axis);
  const u = p[0].dot(axis) - from, v = p[1].dot(axis) - from;
  const lo = Math.max(0, Math.min(u, v)), hi = Math.min(span, Math.max(u, v));
  if (hi - lo <= EPS) return null;
  return { start: h[0].clone().addScaledVector(axis, lo), end: h[0].clone().addScaledVector(axis, hi), lengthMm: hi - lo };
}

function faces(g: BufferGeometry): Triple[] {
  const index = g.index;
  const n = index?.count ?? g.getAttribute("position").count;
  if (!n || n % 3) throw Error("Missing or invalid triangles");
  const out: Triple[] = [];
  for (let i = 0; i < n; i += 3) out.push(index ? [index.getX(i), index.getX(i+1), index.getX(i+2)] : [i, i+1, i+2]);
  return out;
}

function finite(p: Vector3) {
  if (!Number.isFinite(p.x + p.y + p.z)) throw Error("Nonfinite geometry");
  return p;
}

// Table/draw.ts clones the raw geometry for instanced props. It doesn't
// retain the GLB scene placement. Rough glass's doubled back faces describe
// the same surface, so only the original winding is needed.
export function propSurface(g: BufferGeometry) {
  const pos = g.getAttribute("position");
  const xyz = Array.from({ length: pos.count }, (_, i) => finite(new Vector3().fromBufferAttribute(pos, i).multiplyScalar(1000)));
  const bounds = new Box3().setFromPoints(xyz);
  const triangles = faces(g).map(([a, b, c], face) => {
    const tri = new Triangle(xyz[a], xyz[b], xyz[c]);
    const side = tri.a.y === tri.b.y && tri.a.y === tri.c.y ?
      (tri.a.y === bounds.min.y ? -1 : tri.a.y === bounds.max.y ? 1 : 0) : 0;
    return { face, tri, side, plane: tri.getPlane(new Plane()), box: new Box3().setFromPoints([tri.a, tri.b, tri.c]) };
  });
  if (!triangles.some(f => f.tri.getArea() > 0)) throw Error("Empty prop surface");
  return { bounds, triangles };
}
export type Prop = ReturnType<typeof propSurface>;

// Same dominant-weight definition and all-three-corners rule as
// src/scenes/men/holds.tool.ts (B1276). No wrist proxy, centroid or bind pose.
export function skin(root: Object3D, side: "L" | "R") {
  const bone = new RegExp("^(hand|(?:thumb|index|middle|ring|pinky|little)_\\d)_" + side + "$");
  const parts: { mesh: SkinnedMesh; ids: number[]; names: string[]; world: Vector3[]; local: Vector3[]; tris: Triple[] }[] = [];
  root.traverse(o => {
    const mesh = o as SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
    const ids: number[] = [], names: string[] = [], world: Vector3[] = [], local: Vector3[] = [];
    for (let i = 0; i < si.count; i++) {
      let best = 0;
      for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k;
      const name = mesh.skeleton.bones[si.getComponent(i, best)].name;
      if (!bone.test(name)) continue;
      ids.push(i); names[i] = name; world[i] = new Vector3(); local[i] = new Vector3();
    }
    if (!ids.length) return;
    const tris = faces(mesh.geometry).filter(([a,b,c]) => names[a] && names[b] && names[c]);
    parts.push({ mesh, ids, names, world, local, tris });
  });
  if (!parts.some(p => p.tris.length && p.names.some(n => n.includes("_3_")))) throw Error("Missing skinned fingers: " + side);
  const summary = parts.map(p => ({ mesh: p.mesh.name, vertices: p.ids.length, triangles: p.tris.length,
    bones: [...new Set(p.ids.map(i => p.names[i]))].sort() }));
  // Called once per posed hand, after the caller updates root.matrixWorld.
  function pose() {
    for (const p of parts) {
      for (let o: Object3D | null = p.mesh; o; o = o.parent) if (!o.visible) throw Error("Hidden skin: " + p.mesh.name);
      p.mesh.skeleton.update();
      for (const i of p.ids) finite(p.mesh.getVertexPosition(i, p.world[i]).applyMatrix4(p.mesh.matrixWorld));
    }
  }
  const inv = new Matrix4(), box = new Box3();
  // B621/B651 diagnostic only: the nearest distal-bone vertex to the
  // *rules* solid. This is intentionally distinct from the GLB surface:
  // e.g. the card mesh is thicker than the rules box, the tumbler tapers.
  const pad = new Vector3();
  function nearestPad(matrix: Matrix4, size: readonly number[], cylinder: boolean) {
    inv.copy(matrix).invert();
    let min = Infinity;
    for (const p of parts) for (const i of p.ids) {
      if (!p.names[i].includes("_3_")) continue;
      const { x,y,z } = pad.copy(p.world[i]).applyMatrix4(inv);
      const a = (cylinder ? Math.hypot(x,z) : Math.abs(x)) - size[0]/2;
      const b = Math.abs(y) - size[1]/2, c = cylinder ? -Infinity : Math.abs(z) - size[2]/2;
      const d = Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(c,0)) + Math.min(Math.max(a,b,c),0);
      min = Math.min(min,d);
    }
    if (!Number.isFinite(min)) throw Error("No finite pad distance");
    return min * 1000;
  }
  function measure(prop: Prop, matrix: Matrix4, card: boolean) {
    if (!(Math.abs(matrix.determinant()) > 0)) throw Error("Invalid prop transform");
    inv.copy(matrix).invert();
    let first: Witness | null = null;
    for (const p of parts) {
      for (const i of p.ids) finite(p.local[i].copy(p.world[i]).applyMatrix4(inv).multiplyScalar(1000));
      for (const ids of p.tris) {
        const a = p.local[ids[0]], b = p.local[ids[1]], c = p.local[ids[2]];
        box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c);
        if (!box.intersectsBox(prop.bounds)) continue;
        const tri = new Triangle(a,b,c);
        let opposite: Witness | null = null;
        for (const f of prop.triangles) {
          if (!box.intersectsBox(f.box)) continue;
          const cut = transverse(tri, f.tri, f.plane);
          if (!cut) continue;
          const hit: Witness = { mesh: p.mesh.name, ids, bones: ids.map(i => p.names[i]), face: f.face,
            side: f.side, start: cut.start.toArray(), end: cut.end.toArray(), chordMm: cut.lengthMm };
          first ??= hit;
          if (!card) return { hit };
          // The actual rounded card is a convex prism. A single triangle
          // crossing BOTH broad faces gives a full-thickness witness.
          if (f.side && opposite && f.side !== opposite.side) return { hit, opposite };
          if (f.side) opposite = hit;
        }
      }
    }
    return first ? { hit: first } : null;
  }
  return { summary, pose, measure, nearestPad };
}

interface Witness {
  mesh: string; ids: Triple; bones: string[]; face: number; side: number;
  start: number[]; end: number[]; chordMm: number;
}
