// THE WHISKEY OF A CARRIED GLASS, ITS TOP LEVEL IN THE ROOM (the lead's ruling B651, point 3, Dec 5, 2026).
// A glass a man lifts is drawn turned with his hand (`carryGlass`, draw.ts). Its whiskey is the inside of the
// glass (a round column on the glass's own axis, from over the thick base to the rim) cut by a level plane: so
// the top is level whatever the tilt, and nothing of it is outside the wall. The plane stands where the middle
// of the top lies on the glass's axis, `fill` of the way up it (as `liquidOf`, glass.ts), and never higher than
// the lowest point of the rim: past that tilt the whiskey would run over the rim, and what is drawn is what the
// glass still holds (`crossesRim` says so; the same volume is not kept). Past a quarter turn nothing is left.
// Pure: no three.js; the drawer puts the corners into one mesh.
import type { Quat, Vec3 } from "../../core/world";
import { qTurn } from "./kinds";
import { hyp2, hyp3 } from "./hyp";
import { acosOf, atan2Of, cosOf, sinOf } from "./trig";

export interface LevelLiquid {
  /** The corners of its triangles, three numbers a corner, in the space of the glass's pose; empty with nothing to draw. */
  positions: number[];
  /** A normal for every corner: out of the wall on the wall, down the axis on the base, straight up on the top. */
  normals: number[];
  /** The height of the level top; null with nothing to draw. */
  topY: number | null;
  /** The height the top would have with all of `fill` in the glass. */
  nominalTopY: number;
  /** The height of the rim's lowest point. */
  rimLowY: number;
  /** True where the top with all of `fill` would stand over the rim's lowest point: the tilt is past what the glass holds. */
  crossesRim: boolean;
  /** The glass's axis from upright, radians. */
  tilt: number;
  /** The middle of what is drawn (the mean of its corners); null with nothing to draw. */
  middle: Vec3 | null;
}

export interface LevelLiquidOptions {
  /** The glass's height, and how far over its bottom the whiskey starts (the thick base). */
  tall: number;
  baseLift: number;
  /** The column's radius: inside the wall. */
  radius: number;
  /** How full, 0 to 1 of the glass's height. */
  fill: number;
  /** Sides of the column (default 20, as the table's own liquid shape). */
  sides?: number;
}

type P3 = [number, number, number];
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: P3, b: P3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The whiskey of a glass at the pose `p`, `q`: the column inside it, cut by the level plane of its top. */
export const levelLiquidOf = (p: Readonly<Vec3>, q: Readonly<Quat>, o: LevelLiquidOptions): LevelLiquid => {
  const sides = Math.max(6, Math.floor(o.sides ?? 20));
  const u = qTurn(q as Quat, [0, 1, 0]) as P3;
  const e1 = qTurn(q as Quat, [1, 0, 0]) as P3;
  const e2 = qTurn(q as Quat, [0, 0, 1]) as P3;
  const a0 = -o.tall / 2 + o.baseLift;
  const a1 = o.tall / 2;
  const af = Math.min(a1, -o.tall / 2 + o.tall * o.fill);
  const tilt = acosOf(Math.max(-1, Math.min(1, u[1])));
  const nominalTopY = p[1] + u[1] * af;
  const rimLowY = p[1] + u[1] * a1 - o.radius * hyp2(e1[1], e2[1]);
  const none: LevelLiquid = { positions: [], normals: [], topY: null, nominalTopY, rimLowY, crossesRim: nominalTopY > rimLowY + 1e-9, tilt, middle: null };
  if (!(o.fill > 0) || af <= a0 || !Number.isFinite(nominalTopY)) return none;
  const top = Math.min(nominalTopY, rimLowY);

  const at = (axial: number, i: number): P3 => {
    const phi = (i / sides) * Math.PI * 2;
    const c = cosOf(phi) * o.radius;
    const s = sinOf(phi) * o.radius;
    return [p[0] + u[0] * axial + e1[0] * c + e2[0] * s, p[1] + u[1] * axial + e1[1] * c + e2[1] * s, p[2] + u[2] * axial + e1[2] * c + e2[2] * s];
  };
  const positions: number[] = [];
  const normals: number[] = [];
  const cut: P3[] = [];
  /** What of a flat face lies under the top; where an edge crosses the top, its point is kept for the top's own face. */
  const under = (face: P3[]): P3[] => {
    const out: P3[] = [];
    for (let i = 0; i < face.length; i++) {
      const a = face[i]!;
      const b = face[(i + 1) % face.length]!;
      const aIn = a[1] <= top;
      const bIn = b[1] <= top;
      if (aIn) out.push(a);
      if (aIn !== bIn) {
        const t = (top - a[1]) / (b[1] - a[1]);
        const x: P3 = [a[0] + (b[0] - a[0]) * t, top, a[2] + (b[2] - a[2]) * t];
        out.push(x);
        cut.push(x);
      }
    }
    return out;
  };
  /** A flat face as a fan of triangles facing `n`; `normalAt` gives each corner its normal. */
  const put = (face: P3[], n: P3, normalAt: (v: P3) => P3): void => {
    for (let i = 1; i + 1 < face.length; i++) {
      const a = face[0]!;
      let b = face[i]!;
      let c = face[i + 1]!;
      if (dot(cross(sub(b, a), sub(c, a)), n) < 0) [b, c] = [c, b];
      for (const v of [a, b, c]) {
        positions.push(v[0], v[1], v[2]);
        const m = normalAt(v);
        normals.push(m[0], m[1], m[2]);
      }
    }
  };
  const outOfWall = (v: P3): P3 => {
    const d = sub(v, [p[0], p[1], p[2]]);
    const along = dot(d, u);
    const r: P3 = [d[0] - u[0] * along, d[1] - u[1] * along, d[2] - u[2] * along];
    const len = hyp3(r[0], r[1], r[2]) || 1;
    return [r[0] / len, r[1] / len, r[2] / len];
  };
  const down: P3 = [-u[0], -u[1], -u[2]];
  for (let i = 0; i < sides; i++) {
    const wall = under([at(a0, i), at(a0, i + 1), at(a1, i + 1), at(a1, i)]);
    if (wall.length >= 3) put(wall, outOfWall(at((a0 + a1) / 2, i + 0.5)), outOfWall);
  }
  const base = under(Array.from({ length: sides }, (_, i) => at(a0, i)));
  if (base.length >= 3) put(base, down, () => down);
  const rim = under(Array.from({ length: sides }, (_, i) => at(a1, i)));
  if (rim.length >= 3) put(rim, u, () => u);
  // The top's own face: the points where the faces' edges cross it, once each, in order round their middle.
  const seen = new Set<string>();
  const ring = cut.filter((v) => {
    const key = `${Math.round(v[0] * 1e7)},${Math.round(v[2] * 1e7)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (ring.length >= 3) {
    const mx = ring.reduce((s, v) => s + v[0], 0) / ring.length;
    const mz = ring.reduce((s, v) => s + v[2], 0) / ring.length;
    ring.sort((a, b) => atan2Of(a[2] - mz, a[0] - mx) - atan2Of(b[2] - mz, b[0] - mx));
    put(ring, [0, 1, 0], () => [0, 1, 0]);
  }
  if (positions.length === 0) return none;
  const middle: Vec3 = [0, 0, 0];
  for (let i = 0; i < positions.length; i += 3) {
    middle[0] += positions[i]!;
    middle[1] += positions[i + 1]!;
    middle[2] += positions[i + 2]!;
  }
  const corners = positions.length / 3;
  return { positions, normals, topY: top, nominalTopY, rimLowY, crossesRim: none.crossesRim, tilt, middle: [middle[0] / corners, middle[1] / corners, middle[2] / corners] };
};

/** The most corners `levelLiquidOf` can give for a column of `sides`: the room one glass needs in the drawer's mesh. */
export const levelLiquidRoom = (sides = 20): number => 3 * (sides * 3 + (sides - 1) + (sides - 1) + 2 * sides);
