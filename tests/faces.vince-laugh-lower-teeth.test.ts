import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readGlb } from "../src/faces/glb";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";

// B3234 (1) / B3469: Row-red-first contract for Vince's lower teeth at laugh peak on both tiers.
// Orthographic front z-buffer over Vince's mouth box [-60, 60] x [-160, -60] mm (0.5 mm/px) using
// GLB `_PART` (1 = upper teeth, 2 = lower teeth, 0 = skin/lips):
//   - Bars: lower/upper visible teeth pixel ratio >= 0.25 and lower/upper visible column width >= 0.55
//     on both film and rough (F2 laughing face shows a clear lower teeth row above the lower lip).
//   - Built on 0257ef0e6 at LAUGH_MIX_BY_MAN.Vince (jawOpen 0.50, mouthLowerDown 0.50):
//       film:  lo/up px = 0.123 (417 / 3390 px),  lo/up width = 0.403 (35.5 / 88.0 mm) — RED
//       rough: lo/up px = 0.167 (581 / 3469 px),  lo/up width = 0.489 (43.0 / 88.0 mm) — RED
//   - Attribution: faces' owner (`mouthLowerDownLeft/Right = 0.50` hides 534 px film / 363 px rough
//     behind the lower lip; raising `mouthLowerDown` to 0.75 lifts both tiers green to 0.300/0.319
//     px ratio and 0.676/0.619 width ratio, at both jawOpen 0.50 and 0.36). Held as `it.fails`
//     until two readers pass a blind sheet on the weight trial.

const LOWER_OVER_UPPER_PX_BAR = 0.25;
const LOWER_OVER_UPPER_WIDTH_BAR = 0.55;

function vincePeakLaughWeights(): Record<string, number> {
  const out: Record<string, number> = { ...LAUGH_MIX_BY_MAN.Vince.hold };
  for (const [k, v] of Object.entries(LAUGH_MIX_BY_MAN.Vince.pulse)) {
    out[k] = (out[k] ?? 0) + v;
  }
  return out;
}

function measureFrontTeethVisibility(tier: "film" | "rough", shapes: Record<string, number>) {
  const glb = readGlb(readFileSync(resolve(`public/assets/men/vince-head.${tier}.glb`)));
  const head = glb.parts.get("head");
  if (!head || head.primitives.length === 0) throw new Error(`vince-head.${tier}.glb missing head primitive`);
  const prim = head.primitives[0];
  const part = prim.partOfPoint;
  if (!part) throw new Error(`vince-head.${tier}.glb missing _PART attribute`);

  const pos = new Float32Array(prim.positions);
  for (const [k, w] of Object.entries(shapes)) {
    if (!w) continue;
    const d = prim.shapes.get(k);
    if (!d) continue;
    for (let i = 0; i < pos.length; i++) pos[i] += w * d[i];
  }

  const index = prim.indices;
  const W = 240;
  const H = 200;
  const x0 = -0.06;
  const x1 = 0.06;
  const y0 = -0.16;
  const y1 = -0.06;
  const zbuf = new Float32Array(W * H).fill(-1e9);
  const pbuf = new Int16Array(W * H).fill(-1);

  for (let t = 0; t < index.length; t += 3) {
    const i0 = index[t];
    const i1 = index[t + 1];
    const i2 = index[t + 2];
    const az = pos[i0 * 3 + 2];
    const bz = pos[i1 * 3 + 2];
    const cz = pos[i2 * 3 + 2];
    if (Math.max(az, bz, cz) <= 0.01) continue;

    const ax = ((pos[i0 * 3] - x0) / (x1 - x0)) * W;
    const ay = ((y1 - pos[i0 * 3 + 1]) / (y1 - y0)) * H;
    const bx = ((pos[i1 * 3] - x0) / (x1 - x0)) * W;
    const by = ((y1 - pos[i1 * 3 + 1]) / (y1 - y0)) * H;
    const cx = ((pos[i2 * 3] - x0) / (x1 - x0)) * W;
    const cy = ((y1 - pos[i2 * 3 + 1]) / (y1 - y0)) * H;

    const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
    const maxX = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
    const minY = Math.max(0, Math.floor(Math.min(ay, by, cy)));
    const maxY = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
    if (minX > maxX || minY > maxY) continue;

    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) continue;
    const tp = part[i0];

    for (let py = minY; py <= maxY; py++) {
      const gy = py + 0.5;
      for (let px = minX; px <= maxX; px++) {
        const gx = px + 0.5;
        const w0 = ((bx - gx) * (cy - gy) - (by - gy) * (cx - gx)) / area;
        if (w0 < -1e-5) continue;
        const w1 = ((cx - gx) * (ay - gy) - (cy - gy) * (ax - gx)) / area;
        if (w1 < -1e-5) continue;
        const w2 = 1 - w0 - w1;
        if (w2 < -1e-5) continue;
        const zz = w0 * az + w1 * bz + w2 * cz;
        const cell = py * W + px;
        if (zz > zbuf[cell]) {
          zbuf[cell] = zz;
          pbuf[cell] = tp;
        }
      }
    }
  }

  let upperPx = 0;
  let lowerPx = 0;
  let upperCols = 0;
  let lowerCols = 0;
  for (let x = 0; x < W; x++) {
    let hasU = false;
    let hasL = false;
    for (let y = 0; y < H; y++) {
      const p = pbuf[y * W + x];
      if (p === 1) {
        upperPx++;
        hasU = true;
      } else if (p === 2) {
        lowerPx++;
        hasL = true;
      }
    }
    if (hasU) upperCols++;
    if (hasL) lowerCols++;
  }

  return {
    upperPx,
    lowerPx,
    upperWidthMm: upperCols * 0.5,
    lowerWidthMm: lowerCols * 0.5,
    pxRatio: lowerPx / Math.max(1, upperPx),
    widthRatio: lowerCols / Math.max(1, upperCols),
  };
}

describe("B3234 (1): Vince lower teeth visibility at laugh peak (film & rough)", () => {
  // B3234 (1): built on 0257ef0e6 at LAUGH_MIX_BY_MAN.Vince (mouthLowerDown 0.50):
  //   film lo/up px 0.123 (< 0.25), width 0.403 (< 0.55); rough lo/up px 0.167 (< 0.25), width 0.489 (< 0.55).
  //   Owed by faces' owner (pending two-reader blind sheet on mouthLowerDown weight trial).
  it.fails("Vince's lower teeth row shows >= 0.25 of upper teeth area and >= 0.55 of upper width on both tiers", () => {
    const shapes = vincePeakLaughWeights();
    for (const tier of ["film", "rough"] as const) {
      const m = measureFrontTeethVisibility(tier, shapes);
      console.log(
        `MEASURED B3234 Vince ${tier} laugh (jawOpen=${shapes.jawOpen}, mouthLowerDown=${shapes.mouthLowerDownLeft}): ` +
          `upper=${m.upperPx} px (${m.upperWidthMm.toFixed(1)} mm), lower=${m.lowerPx} px (${m.lowerWidthMm.toFixed(1)} mm), ` +
          `lo/up px=${m.pxRatio.toFixed(3)} (bar ${LOWER_OVER_UPPER_PX_BAR}), lo/up width=${m.widthRatio.toFixed(3)} (bar ${LOWER_OVER_UPPER_WIDTH_BAR})`,
      );
      expect(m.pxRatio, `Vince ${tier} lower/upper teeth px ${m.pxRatio.toFixed(3)} < ${LOWER_OVER_UPPER_PX_BAR}`).toBeGreaterThanOrEqual(
        LOWER_OVER_UPPER_PX_BAR,
      );
      expect(
        m.widthRatio,
        `Vince ${tier} lower/upper teeth width ${m.widthRatio.toFixed(3)} < ${LOWER_OVER_UPPER_WIDTH_BAR}`,
      ).toBeGreaterThanOrEqual(LOWER_OVER_UPPER_WIDTH_BAR);
    }
  });
});
