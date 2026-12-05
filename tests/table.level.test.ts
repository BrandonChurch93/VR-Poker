// THE WHISKEY OF A CARRIED GLASS, ITS TOP LEVEL IN THE ROOM (the lead's ruling B651, point 3, Dec 5, 2026):
// `levelLiquidOf` (src/scenes/table/level.ts), the shape alone, with no drawer. At every tilt, about every
// way of leaning, at three fills: the top is level, nothing is outside the wall, under the base or over the
// rim, the shape is closed, and it holds what the glass holds until the top meets the rim.
import { describe, expect, it } from "vitest";
import type { Quat, Vec3 } from "../src/core/world";
import { kindOf, qTurn } from "../src/scenes/table/kinds";
import { levelLiquidOf, levelLiquidRoom } from "../src/scenes/table/level";

const GLASS = kindOf("glass");
const TALL = GLASS.size[1];
const RADIUS = GLASS.size[0] * 0.41;
const BASE_LIFT = 0.0155;
const SIDES = 20;
const AT: Vec3 = [0.4, 0.9, -0.14];

/** A turn of `angle` about the level axis that stands `heading` round from +x. */
const lean = (angle: number, heading: number): Quat => {
  const s = Math.sin(angle / 2);
  return [Math.cos(heading) * s, 0, Math.sin(heading) * s, Math.cos(angle / 2)];
};
type Tri = [Vec3, Vec3, Vec3];
const trianglesOf = (positions: number[]): Tri[] => {
  const out: Tri[] = [];
  for (let i = 0; i < positions.length; i += 9) out.push([positions.slice(i, i + 3) as Vec3, positions.slice(i + 3, i + 6) as Vec3, positions.slice(i + 6, i + 9) as Vec3]);
  return out;
};
const key = (v: Vec3): string => v.map((x) => Math.round(x * 1e8)).join(",");

describe("levelLiquidOf: a carried glass's whiskey, cut level", () => {
  it("at every tilt and heading: the top is level, nothing is outside the glass, the shape is closed and faces out", () => {
    let shapes = 0;
    let most = 0;
    const firstCross: Record<string, number> = {};
    for (const fill of [0.2, 0.5, 0.9]) {
      for (let deg = 0; deg <= 130; deg += 2.5) {
        for (const heading of [0.3, 1.9, 4.1]) {
          const q = lean((deg * Math.PI) / 180, heading);
          const l = levelLiquidOf(AT, q, { tall: TALL, baseLift: BASE_LIFT, radius: RADIUS, fill, sides: SIDES });
          const where = `fill ${fill}, ${deg} degrees, heading ${heading}`;
          expect((l.tilt * 180) / Math.PI, where).toBeCloseTo(deg, 6);
          const u = qTurn(q, [0, 1, 0]);
          const af = -TALL / 2 + TALL * fill;
          // The top with all of the fill is over the rim's lowest point past this tilt, and only past it.
          const holds = Math.tan((deg * Math.PI) / 180) <= (TALL / 2 - af) / RADIUS && deg < 90;
          expect(l.crossesRim, where).toBe(!holds);
          if (l.crossesRim && firstCross[fill] === undefined) firstCross[fill] = deg;
          if (l.positions.length === 0) {
            // Nothing is drawn only from a quarter turn on: the rim is then no higher than the base, and nothing
            // of the inside is under the rim's lowest point.
            expect(deg, where).toBeGreaterThanOrEqual(90);
            continue;
          }
          shapes += 1;
          most = Math.max(most, l.positions.length / 3);
          expect(l.topY, where).toBeCloseTo(Math.min(l.nominalTopY, l.rimLowY), 12);
          const tris = trianglesOf(l.positions);
          const edges = new Map<string, number>();
          let volume = 0;
          let levelArea = 0;
          for (let t = 0; t < tris.length; t++) {
            const [a, b, c] = tris[t]!;
            for (const v of [a, b, c]) {
              // Under the level top, inside the wall, over the base, under the rim.
              expect(v[1], where).toBeLessThanOrEqual(l.topY! + 1e-12);
              const d: Vec3 = [v[0] - AT[0], v[1] - AT[1], v[2] - AT[2]];
              const along = d[0] * u[0] + d[1] * u[1] + d[2] * u[2];
              expect(Math.hypot(d[0] - u[0] * along, d[1] - u[1] * along, d[2] - u[2] * along), where).toBeLessThanOrEqual(RADIUS + 1e-9);
              expect(along, where).toBeGreaterThanOrEqual(-TALL / 2 + BASE_LIFT - 1e-9);
              expect(along, where).toBeLessThanOrEqual(TALL / 2 + 1e-9);
            }
            const n = [l.normals[t * 9]!, l.normals[t * 9 + 1]!, l.normals[t * 9 + 2]!];
            const ab: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
            const ac: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const cr: Vec3 = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
            // The top's own face: its normal is straight up, and every corner of it is at the top's height.
            if (n[0] === 0 && n[1] === 1 && n[2] === 0) {
              for (const v of [a, b, c]) expect(v[1], where).toBe(l.topY);
              levelArea += Math.hypot(cr[0], cr[1], cr[2]) / 2;
            }
            volume += (a[0] * cr[0] + a[1] * cr[1] + a[2] * cr[2]) / 6 - ((AT[0] * cr[0] + AT[1] * cr[1] + AT[2] * cr[2]) / 6);
            for (const [x, y] of [[a, b], [b, c], [c, a]] as [Vec3, Vec3][]) {
              const k = [key(x), key(y)].sort().join("|");
              edges.set(k, (edges.get(k) ?? 0) + 1);
            }
          }
          expect(levelArea, `${where}: the level top has an area`).toBeGreaterThan(0);
          // Closed: every edge is shared by two triangles (edges of no length aside).
          for (const [k, n] of edges) if (k.split("|")[0] !== k.split("|")[1]) expect(n, `${where}: edge ${k}`).toBe(2);
          // Facing out: the volume is positive; and until the top meets the rim or the base it is all of the fill.
          expect(volume, where).toBeGreaterThan(0);
          const ngon = (SIDES / 2) * RADIUS * RADIUS * Math.sin((2 * Math.PI) / SIDES);
          const meetsBase = Math.tan((deg * Math.PI) / 180) * RADIUS > af - (-TALL / 2 + BASE_LIFT);
          if (!l.crossesRim && !meetsBase) expect(volume, `${where}: all of the fill`).toBeCloseTo(ngon * (af - (-TALL / 2 + BASE_LIFT)), 9);
          else expect(volume, where).toBeLessThanOrEqual(ngon * (TALL - BASE_LIFT) + 1e-12);
        }
      }
    }
    console.log(`MEASURED: ${shapes} shapes; the most corners in one ${most} (room for ${levelLiquidRoom(SIDES)}); the top with all of the fill first stands over the rim's lowest point at ${JSON.stringify(firstCross)} degrees (fill: degrees, steps of 2.5)`);
    expect(most).toBeLessThanOrEqual(levelLiquidRoom(SIDES));
  });

  it("an upright glass: the column from over the base to the fill, its top the table's own", () => {
    const l = levelLiquidOf(AT, [0, 0, 0, 1], { tall: TALL, baseLift: BASE_LIFT, radius: RADIUS, fill: 0.5 });
    expect(l.topY).toBeCloseTo(AT[1], 12);
    expect(l.crossesRim).toBe(false);
    expect(Math.min(...trianglesOf(l.positions).flat().map((v) => v[1]))).toBeCloseTo(AT[1] - TALL / 2 + BASE_LIFT, 12);
  });

  it("an empty glass, and a fill under the thick base: nothing", () => {
    expect(levelLiquidOf(AT, [0, 0, 0, 1], { tall: TALL, baseLift: BASE_LIFT, radius: RADIUS, fill: 0 }).positions).toEqual([]);
    expect(levelLiquidOf(AT, [0, 0, 0, 1], { tall: TALL, baseLift: BASE_LIFT, radius: RADIUS, fill: 0.1 }).positions).toEqual([]);
  });
});
