import { Box3, Ray, Triangle, Vector3 } from "three";

// In metres. Roundoff guard for plane/interval predicates only, NOT a
// tolerated penetration depth. A point touch, a coincident edge or coplanar
// contact is not evidence of one surface passing through another.
const EPS = 1e-10;

export interface Crossing {
  pointM: number[];
  segmentM: number;
}

/** Clip t against the infinite plane of p. Require vertices strictly on
 * BOTH sides, not merely a projected overlap or the sign of one depth. */
function section(t: Triangle, p: Triangle) {
  const n = p.getNormal(new Vector3());
  const points = [t.a, t.b, t.c];
  const d = points.map(v => n.dot(v.clone().sub(p.a)));
  if (Math.min(...d) >= -EPS || Math.max(...d) <= EPS) return;
  const ends: Vector3[] = [];
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    if (d[i] === 0) ends.push(points[i]);
    else if (d[i] * d[j] < 0) ends.push(points[i].clone().lerp(points[j], d[i] / (d[i] - d[j])));
  }
  return ends;
}

/** Both cut segments lie on the same line. A positive-length overlap
 * witnesses points in the relative interiors of BOTH non-parallel faces. */
export function transverse(a: Triangle, b: Triangle): Crossing | undefined {
  const u = section(a, b);
  if (!u) return;
  const v = section(b, a);
  if (!v) return;
  const axis = u[1].clone().sub(u[0]);
  const len = axis.length();
  if (len <= EPS) return;
  axis.divideScalar(len);
  const t = v.map(point => axis.dot(point.clone().sub(u[0])));
  const low = Math.max(0, Math.min(...t));
  const high = Math.min(len, Math.max(...t));
  if (high - low <= EPS) return;
  return { pointM: u[0].clone().addScaledVector(axis, (low + high) / 2).toArray(), segmentM: high - low };
}

export interface Facet {
  tri: Triangle;
  // Original indexed primitive's triangle ordinal, NOT the index in a subset.
  id: number;
  box: Box3;
}

function bounds(f: Facet) {
  return f.box.makeEmpty().expandByPoint(f.tri.a).expandByPoint(f.tri.b).expandByPoint(f.tri.c);
}

export function facet(tri: Triangle, id: number): Facet {
  const f = { tri, id, box: new Box3() };
  bounds(f);
  return f;
}

/** Split on the widest rest axis once. All boxes are refit on every pose;
 * no triangle is culled just because it started outside a guessed region. */
export class Tree {
  readonly box = new Box3();
  readonly count: number;
  private readonly leaves?: Facet[];
  private readonly children?: [Tree, Tree];

  constructor(faces: Facet[]) {
    if (!faces.length) throw new Error("Empty triangle set");
    this.count = faces.length;
    for (const f of faces) this.box.union(f.box);
    if (faces.length <= 8) this.leaves = faces;
    else {
      const { x, y, z } = this.box.getSize(new Vector3());
      const k = x >= y && x >= z ? "x" : y >= z ? "y" : "z";
      faces.sort((a, b) => (a.box.min[k] + a.box.max[k]) - (b.box.min[k] + b.box.max[k]));
      const mid = faces.length >> 1;
      this.children = [new Tree(faces.slice(0, mid)), new Tree(faces.slice(mid))];
    }
  }

  refit(): Box3 {
    this.box.makeEmpty();
    if (this.children) for (const child of this.children) this.box.union(child.refit());
    else for (const f of this.leaves!) this.box.union(bounds(f));
    return this.box;
  }

  /** Secondary check only: is the intersection on the exterior envelope?
   * The ray is double-sided and starts at a proven 3D crossing, not a pixel. */
  blocks(ray: Ray, except: Facet): boolean {
    if (!ray.intersectsBox(this.box)) return false;
    if (this.children) return this.children[0].blocks(ray, except) || this.children[1].blocks(ray, except);
    const point = new Vector3();
    for (const f of this.leaves!) {
      if (f === except || !ray.intersectsBox(f.box)) continue;
      const { a, b, c } = f.tri;
      if (ray.intersectTriangle(a, b, c, false, point)) return true;
    }
    return false;
  }

  crosses(other: Tree, hit: (a: Facet, b: Facet, result: Crossing) => void): void {
    if (!this.box.intersectsBox(other.box)) return;
    if (this.children && this.count >= other.count) {
      for (const child of this.children) child.crosses(other, hit);
    } else if (other.children) {
      for (const child of other.children) this.crosses(child, hit);
    } else {
      for (const a of this.leaves!) {
        if (!a.box.intersectsBox(other.box)) continue;
        for (const b of other.leaves!) {
          if (!a.box.intersectsBox(b.box)) continue;
          const result = transverse(a.tri, b.tri);
          if (result) hit(a, b, result);
        }
      }
    }
  }
}
