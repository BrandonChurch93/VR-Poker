import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import { readGlb } from "../src/faces/glb";
import { SEAT, worldWith } from "./faces.helpers";

// B3449 (1) / B3469: Row-red-first contract for Sal's Kind A smile left-corner mouth flap
// (picture's left = Sal's right, x in [-45, -15] mm, y in [-98, -58] mm, z >= 20 mm, _PART 0 skin).
//   - Bars: 0 severely inverted skin triangles (dot(n_cur, n_rest) < -0.30) and max edge stretch <= 2.20x
//     in the left mouth corner at Kind A (`SMILE_MIX_BY_MAN.Sal`) on both film and rough.
//   - Built on 0257ef0e6 (and 5b5c4448c):
//       film:  43 severely inverted tris (57 total dot<0), maxStretch 3.03x (14 tris > 2x) — RED
//       rough: 15 severely inverted tris (22 total dot<0), maxStretch 3.38x (16 tris > 2x) — RED
//   - Attribution: Sal's head's builder (`sal-head.{film,rough}.glb` shape targets `jawOpen` and
//     `mouthSmileRight` each independently invert 11..33 skin triangles at the left corner; even
//     cutting jawOpen 0.43 -> 0.24 or mouthSmile 0.70 -> 0.45 still leaves 34..39 severe inversions
//     on film and 10..13 on rough).

const MAX_SEVERE_INVERTED_BAR = 0;
const MAX_EDGE_STRETCH_BAR = 2.2;

function salKindASmileShapes(): Record<string, number> {
  const world = worldWith(1987, "Sal", null, 100);
  return faceAt({
    man: "Sal",
    tick: 124,
    world,
    config,
    seat: SEAT,
    stepped: false,
    body: { puff: 0, smile: 1, brow: 0 },
  }).shapes;
}

function measureLeftCornerFlap(tier: "film" | "rough", shapes: Record<string, number>) {
  const glb = readGlb(readFileSync(resolve(`public/assets/men/sal-head.${tier}.glb`)));
  const head = glb.parts.get("head");
  if (!head || head.primitives.length === 0) throw new Error(`sal-head.${tier}.glb missing head primitive`);
  const prim = head.primitives[0];
  const part = prim.partOfPoint;
  if (!part) throw new Error(`sal-head.${tier}.glb missing _PART attribute`);

  const base = prim.positions;
  const cur = new Float32Array(base);
  for (const [k, w] of Object.entries(shapes)) {
    if (!w) continue;
    const d = prim.shapes.get(k);
    if (!d) continue;
    for (let i = 0; i < cur.length; i++) cur[i] += w * d[i];
  }
  const index = prim.indices;

  let flipped = 0;
  let severeFlipped = 0;
  let stretchedOver2x = 0;
  let maxStretch = 1;
  let maxEdgeMm = 0;

  for (let t = 0; t < index.length; t += 3) {
    const i0 = index[t];
    const i1 = index[t + 1];
    const i2 = index[t + 2];
    if (part[i0] !== 0 || part[i1] !== 0 || part[i2] !== 0) continue;

    const cx = (base[i0 * 3] + base[i1 * 3] + base[i2 * 3]) / 3;
    const cy = (base[i0 * 3 + 1] + base[i1 * 3 + 1] + base[i2 * 3 + 1]) / 3;
    const cz = (base[i0 * 3 + 2] + base[i1 * 3 + 2] + base[i2 * 3 + 2]) / 3;
    if (cx < -0.045 || cx > -0.015 || cy < -0.098 || cy > -0.058 || cz < 0.02) continue;

    const edgeMax = (arr: Float32Array) => {
      const e0 = Math.hypot(arr[i1 * 3] - arr[i0 * 3], arr[i1 * 3 + 1] - arr[i0 * 3 + 1], arr[i1 * 3 + 2] - arr[i0 * 3 + 2]);
      const e1 = Math.hypot(arr[i2 * 3] - arr[i1 * 3], arr[i2 * 3 + 1] - arr[i1 * 3 + 1], arr[i2 * 3 + 2] - arr[i1 * 3 + 2]);
      const e2 = Math.hypot(arr[i0 * 3] - arr[i2 * 3], arr[i0 * 3 + 1] - arr[i2 * 3 + 1], arr[i0 * 3 + 2] - arr[i2 * 3 + 2]);
      return Math.max(e0, e1, e2);
    };
    const norm = (arr: Float32Array) => {
      const ux = arr[i1 * 3] - arr[i0 * 3], uy = arr[i1 * 3 + 1] - arr[i0 * 3 + 1], uz = arr[i1 * 3 + 2] - arr[i0 * 3 + 2];
      const vx = arr[i2 * 3] - arr[i0 * 3], vy = arr[i2 * 3 + 1] - arr[i0 * 3 + 1], vz = arr[i2 * 3 + 2] - arr[i0 * 3 + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const len = Math.hypot(nx, ny, nz) || 1;
      return [nx / len, ny / len, nz / len] as const;
    };

    const re = edgeMax(base);
    const ce = edgeMax(cur);
    const stretch = ce / Math.max(re, 1e-6);
    if (stretch > maxStretch) maxStretch = stretch;
    if (ce * 1000 > maxEdgeMm) maxEdgeMm = ce * 1000;
    if (stretch > 2.0) stretchedOver2x++;

    const rn = norm(base);
    const cn = norm(cur);
    const dot = rn[0] * cn[0] + rn[1] * cn[1] + rn[2] * cn[2];
    if (dot < 0) flipped++;
    if (dot < -0.3) severeFlipped++;
  }

  return { flipped, severeFlipped, stretchedOver2x, maxStretch, maxEdgeMm };
}

describe("B3449 (1): Sal Kind A smile left-corner mouth flap (film & rough)", () => {
  // B3449 (1): built on 0257ef0e6 (and 5b5c4448c):
  //   film: 43 severe inverted skin tris (57 dot<0), maxStretch 3.03x (5b5c4448c: 48 severe, 3.12x);
  //   rough: 15 severe inverted skin tris (22 dot<0), maxStretch 3.38x (5b5c4448c: 16 severe, 3.38x).
  //   Owed by Sal's head's builder (shape targets jawOpen + mouthSmileRight invert the corner skin).
  it.fails("Sal's left mouth corner (picture's left) has 0 severely inverted skin tris and <= 2.20x stretch at Kind A on both tiers", () => {
    const shapes = salKindASmileShapes();
    for (const tier of ["film", "rough"] as const) {
      const m = measureLeftCornerFlap(tier, shapes);
      console.log(
        `MEASURED B3449(1) Sal ${tier} Kind A left corner: flipped=${m.flipped}, severe(<-0.3)=${m.severeFlipped} (bar ${MAX_SEVERE_INVERTED_BAR}), ` +
          `maxStretch=${m.maxStretch.toFixed(2)}x (bar ${MAX_EDGE_STRETCH_BAR}x), >2x=${m.stretchedOver2x}, maxEdge=${m.maxEdgeMm.toFixed(2)} mm`,
      );
      expect(m.severeFlipped, `Sal ${tier} Kind A left corner has ${m.severeFlipped} severely inverted tris`).toBeLessThanOrEqual(
        MAX_SEVERE_INVERTED_BAR,
      );
      expect(m.maxStretch, `Sal ${tier} Kind A left corner maxStretch ${m.maxStretch.toFixed(2)}x > ${MAX_EDGE_STRETCH_BAR}x`).toBeLessThanOrEqual(
        MAX_EDGE_STRETCH_BAR,
      );
    }
  });
});
