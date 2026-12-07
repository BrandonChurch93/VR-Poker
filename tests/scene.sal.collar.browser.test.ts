// B1626 (3): from the seat at rest on both tiers, Sal's tie knot stays visible over a pixel floor
// taken from trial (f)'s stills, and the under-chin gap box has 0 px of the rough salmon wedge
// and 0 px of the film dark-red strip at rest and at tick 124.
//
// Opens headless Chromium via openPage: listed in BROWSER_TESTS in vite.config.ts.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

const EYE = [0, 1.25, 0.90];
const AIM = [0.04, 1.01, -0.58];
const FOV = 18;

// Floors taken from trial (f) seated 512x384 stills (rough rest 4597 px, film rest 1612 px)
const KNOT_FLOOR_PX: Record<"rough" | "film", number> = {
  rough: 2200,
  film: 800,
};

// V1 collar, tie, and vest median CIELAB at rest (D65): MEASURED in B1626 (5) & B1703 (3), ceiling 6
const V1_COLLAR_LAB: readonly [number, number, number] = [82.78, 16.11, 26.12];
const V1_TIE_LAB: readonly [number, number, number] = [25.21, 24.09, 5.78];
const V1_VEST_LAB: readonly [number, number, number] = [16.70, 14.73, 0.47];
// V1 jacket cloth median CIELAB at rest (D65, excluding pinstripes): MEASURED in B1867 (6) on V1
const V1_JACKET_LAB: readonly [number, number, number] = [19.50, 15.82, 2.54];
const MAX_COLLAR_LAB_DIST = 6;
const MAX_JACKET_B_DELTA = 2.5;
const MAX_JACKET_INTER_TIER = 4.0;
// V1 tie specular bar (B1691 (3) & B1712 (1)): p95 luminance <= 135.2, washed (lum>=115 & sat<0.50) <= 6.0%
const MAX_TIE_P95_LUM = 135.2;
const MAX_TIE_WASH_PCT = 6.0;
// V1 tie stripes (B1759 (3) & B1790 (2), MEASURED on /tmp/v1_tie_copy.png):
// blade below dimple: slant ~42-45 deg BL->TR ('/'), ~1.87-2.36 stripes across width, posHpStd=9.914, dirRatio=1.414
// knot box (1340..1398, 710..758): slant=-60 deg TL->BR ('\')
const TIE_STRIPE_MIN_SLANT_DEG = 33;
const TIE_STRIPE_MAX_SLANT_DEG = 57;
const TIE_STRIPE_MIN_COUNT = 1.7;
const TIE_STRIPE_MAX_COUNT = 3.2;
const V1_TIE_STRIPE_POS_HP_STD = 9.914;
const V1_TIE_STRIPE_DIR_RATIO = 1.414;
const TIE_STRIPE_MIN_HP_STD = 4.5;
const TIE_STRIPE_MAX_HP_STD = V1_TIE_STRIPE_POS_HP_STD * 1.5;
const TIE_STRIPE_MIN_DIR_RATIO = 1.35;
const TIE_STRIPE_MAX_DIR_RATIO = V1_TIE_STRIPE_DIR_RATIO * 1.5;
const TIE_STRIPE_MIN_AUTOCORR = 0.30;
const V1_TIE_KNOT_SLANT_DEG = -60;
const TIE_KNOT_SLANT_TOL_DEG = 15;

interface TieStripeMetrics {
  bladeWidthPx: number;
  slantDeg: number;
  posHpStd: number;
  negHpStd: number;
  dirRatio: number;
  perpPeriodPx: number;
  autocorr: number;
  stripesAcrossWidth: number;
  knotSlantDeg: number;
  knotHpStd: number;
}

interface CollarMetrics {
  knotPx: number;
  wedgePx: number;
  stripPx: number;
  collarPx: number;
  collarLab: [number, number, number];
  tiePx: number;
  tieLab: [number, number, number];
  vestPx: number;
  vestLab: [number, number, number];
  jacketPx: number;
  jacketLab: [number, number, number];
  tieBladePx: number;
  tieP95Lum: number;
  tieWashPct: number;
  leftJawRimPx: number;
  rightJawRimPx: number;
  tieStripes: TieStripeMetrics;
}

function labDist(a: readonly [number, number, number], b: readonly [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

async function measureFrame(
  page: { evaluate: <T>(fn: (...args: unknown[]) => T, ...args: unknown[]) => Promise<T> },
  dataUrl: string,
  tieYRange: readonly [number, number] = [0.58, 0.83],
): Promise<CollarMetrics> {
  return page.evaluate(async (arg: unknown) => {
    const [url, y0, y1] = arg as [string, number, number];
    const img = new Image();
    img.src = url;
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("still decode failed"));
    });
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);

    // Tie knot box below collar meeting point: x=[0.38..0.60], y=[0.54..0.82]
    let knotPx = 0;
    for (let y = Math.floor(height * 0.54); y < Math.floor(height * 0.82); y++) {
      for (let x = Math.floor(width * 0.38); x < Math.floor(width * 0.60); x++) {
        const i = (y * width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r >= 75 && r > g * 1.45 && b >= 30) knotPx++;
      }
    }

    // Under-chin center gap box (strictly below chin curve, over the former wedge/strip):
    // x=[0.465..0.525], y=[0.540..0.562]
    let wedgePx = 0;
    let stripPx = 0;
    for (let y = Math.floor(height * 0.540); y < Math.floor(height * 0.562); y++) {
      for (let x = Math.floor(width * 0.465); x < Math.floor(width * 0.525); x++) {
        const i = (y * width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        // Rough salmon wedge (skin-toned neck/throat wedge in the center gap, e.g. [211, 105, 81])
        if (r >= 150 && r <= 235 && g >= 70 && g <= 135 && b >= 50 && b <= 105 && r - g > 60 && g > b) {
          wedgePx++;
        }
        // Film dark-red strip under the chin (e.g. [48, 9, 10])
        if (r >= 35 && r <= 115 && g <= 28 && b <= 32 && r > g * 2.8) {
          stripPx++;
        }
      }
    }

    // Collar wings box at rest: x=[0.35..0.65], y=[0.55..0.72], bright cream/shirt pixels
    const rs: number[] = [];
    const gs: number[] = [];
    const bs: number[] = [];
    for (let y = Math.floor(height * 0.55); y < Math.floor(height * 0.72); y++) {
      for (let x = Math.floor(width * 0.35); x < Math.floor(width * 0.65); x++) {
        const i = (y * width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r >= 165 && g >= 130 && b >= 85 && r > b + 25) {
          rs.push(r);
          gs.push(g);
          bs.push(b);
        }
      }
    }
    // Tie box at rest: x=[0.42..0.52], y=[0.58..0.82], burgundy/wine pixels (excluding cream shirt)
    const trs: number[] = [];
    const tgs: number[] = [];
    const tbs: number[] = [];
    for (let y = Math.floor(height * 0.58); y < Math.floor(height * 0.82); y++) {
      for (let x = Math.floor(width * 0.42); x < Math.floor(width * 0.52); x++) {
        const i = (y * width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r >= 45 && r > g * 1.35 && !(r >= 180 && g >= 145 && b >= 100)) {
          trs.push(r);
          tgs.push(g);
          tbs.push(b);
        }
      }
    }

    // Vest (waistcoat) box at rest: x=[0.50..0.57], y=[0.75..0.95], dark waistcoat cloth
    const vrs: number[] = [];
    const vgs: number[] = [];
    const vbs: number[] = [];
    for (let y = Math.floor(height * 0.75); y < Math.floor(height * 0.95); y++) {
      for (let x = Math.floor(width * 0.50); x < Math.floor(width * 0.57); x++) {
        const i = (y * width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r < 130 && g < 110 && b < 125 && r + g + b >= 20) {
          vrs.push(r);
          vgs.push(g);
          vbs.push(b);
        }
      }
    }

    // B1867 (6): Jacket cloth boxes at rest on 3x (26.3 deg) view: left & right lit shoulders/chest, excluding bright pinstripes
    const jrs: number[] = [];
    const jgs: number[] = [];
    const jbs: number[] = [];
    for (let y = Math.floor(height * 0.55); y < Math.floor(height * 0.80); y++) {
      for (const [xStart, xEnd] of [[0.20, 0.33], [0.65, 0.78]] as const) {
        for (let x = Math.floor(width * xStart); x < Math.floor(width * xEnd); x++) {
          const i = (y * width + x) * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          // Dark jacket cloth (L in [8..38], excluding bright pinstripes)
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          if (lum >= 12 && lum <= 92) {
            jrs.push(r);
            jgs.push(g);
            jbs.push(b);
          }
        }
      }
    }

    const med = (arr: number[]): number => {
      if (arr.length === 0) return 0;
      arr.sort((a, b) => a - b);
      return arr[arr.length >> 1]!;
    };
    const toLin = (u: number): number => {
      const s = u / 255;
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    const toLab = (rr: number[], gg: number[], bb: number[]): [number, number, number] => {
      const rl = toLin(med(rr));
      const gl = toLin(med(gg));
      const bl = toLin(med(bb));
      const X = (0.4124564 * rl + 0.3575761 * gl + 0.1804375 * bl) / 0.95047;
      const Y = (0.2126729 * rl + 0.7151522 * gl + 0.0721750 * bl) / 1.00000;
      const Z = (0.0193339 * rl + 0.1191920 * gl + 0.9503041 * bl) / 1.08883;
      const f = (t: number): number => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
      return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
    };

    // Tie knot + blade specular box: x=[0.39..0.47], y=[y0..y1] per pose, excluding cream collar and dark vest/jacket
    const lums: number[] = [];
    let washN = 0;
    for (let y = Math.floor(height * y0); y < Math.floor(height * y1); y++) {
      for (let x = Math.floor(width * 0.39); x < Math.floor(width * 0.47); x++) {
        const i = (y * width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const isCream = g >= 135 && g - b >= 25;
        const isDark = r < 38 && g < 32 && b < 38;
        if (isCream || isDark || r <= g + 25) continue;
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const mx = Math.max(r, g, b);
        const mn = Math.min(r, g, b);
        const sat = mx > 0 ? (mx - mn) / mx : 0;
        lums.push(lum);
        if (lum >= 115 && sat < 0.50) washN++;
      }
    }
    lums.sort((u, v) => u - v);
    const tieP95Lum = lums.length > 0 ? lums[Math.min(lums.length - 1, Math.floor(lums.length * 0.95))]! : 0;
    const tieWashPct = lums.length > 0 ? (100 * washN) / lums.length : 0;

    // B1712 (6): bright collar-rim strip beside left jaw & specks by right jaw (y=[0.25..0.44])
    let leftJawRimPx = 0;
    let rightJawRimPx = 0;
    for (let y = Math.floor(height * 0.25); y < Math.floor(height * 0.44); y++) {
      for (let x = Math.floor(width * 0.20); x < Math.floor(width * 0.30); x++) {
        const i = (y * width + x) * 4;
        if (data[i] > 210 && data[i + 1] > 195 && data[i + 2] > 175) leftJawRimPx++;
      }
      for (let x = Math.floor(width * 0.60); x < Math.floor(width * 0.68); x++) {
        const i = (y * width + x) * 4;
        if (data[i] > 210 && data[i + 1] > 195 && data[i + 2] > 175) rightJawRimPx++;
      }
    }

    // B1759 (3): diagonal tie stripes on the blade from the seat at rest (x=[0.38..0.48], y=[0.64..0.84])
    const sx0 = Math.floor(width * 0.38);
    const sx1 = Math.floor(width * 0.48);
    const sy0 = Math.floor(height * 0.64);
    const sy1 = Math.floor(height * 0.84);
    const sxs: number[] = [];
    const sys: number[] = [];
    const slums: number[] = [];
    const rowWidths: number[] = [];
    for (let y = sy0; y < sy1; y++) {
      let minX = sx1;
      let maxX = -1;
      let cnt = 0;
      for (let x = sx0; x < sx1; x++) {
        const i = (y * width + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r > g + 15 && r > 45 && g < 135) {
          sxs.push(x - sx0);
          sys.push(y - sy0);
          slums.push(0.299 * r + 0.587 * g + 0.114 * b);
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          cnt++;
        }
      }
      if (cnt >= 12) rowWidths.push(maxX - minX + 1);
    }
    rowWidths.sort((a, b) => a - b);
    const bladeWidthPx = rowWidths.length > 0 ? rowWidths[Math.floor(rowWidths.length / 2)]! : 0;

    const evalStripeAngle = (angDeg: number) => {
      const rad = (angDeg * Math.PI) / 180;
      const sn = Math.sin(rad);
      const cs = Math.cos(rad);
      const bins = new Map<number, [number, number]>();
      for (let k = 0; k < sxs.length; k++) {
        const u = Math.round(sxs[k]! * sn + sys[k]! * cs);
        let e = bins.get(u);
        if (!e) {
          e = [0, 0];
          bins.set(u, e);
        }
        e[0] += slums[k]!;
        e[1]++;
      }
      const keys = [...bins.keys()].sort((a, b) => a - b).filter((u) => bins.get(u)![1] >= 5);
      if (keys.length < 14) return { hpStd: 0, hp: [] as number[] };
      const vals = keys.map((u) => bins.get(u)![0] / bins.get(u)![1]);
      const n = keys.length;
      let sumX = 0, sumY = 0, sumXX = 0, sumXY = 0;
      for (let i = 0; i < n; i++) {
        sumX += keys[i]!;
        sumY += vals[i]!;
        sumXX += keys[i]! * keys[i]!;
        sumXY += keys[i]! * vals[i]!;
      }
      const denom = n * sumXX - sumX * sumX || 1;
      const slope = (n * sumXY - sumX * sumY) / denom;
      const intercept = (sumY - slope * sumX) / n;
      const det = vals.map((v, i) => v - (slope * keys[i]! + intercept));
      const hp: number[] = [];
      let sum2 = 0;
      for (let i = 0; i < n; i++) {
        let avg = 0;
        let cnt = 0;
        for (let j = Math.max(0, i - 7); j <= Math.min(n - 1, i + 7); j++) {
          avg += det[j]!;
          cnt++;
        }
        const v = det[i]! - avg / cnt;
        hp.push(v);
        sum2 += v * v;
      }
      return { hpStd: Math.sqrt(sum2 / n), hp };
    };

    let bestPos = { ang: 0, hpStd: 0, hp: [] as number[] };
    let bestNeg = { ang: 0, hpStd: 0 };
    for (let ang = 15; ang <= 75; ang += 3) {
      const p = evalStripeAngle(ang);
      if (p.hpStd > bestPos.hpStd) bestPos = { ang, hpStd: p.hpStd, hp: p.hp };
      const neg = evalStripeAngle(-ang);
      if (neg.hpStd > bestNeg.hpStd) bestNeg = { ang: -ang, hpStd: neg.hpStd };
    }

    const hp = bestPos.hp;
    const hpN = hp.length;
    const hpMean = hp.reduce((a, b) => a + b, 0) / (hpN || 1);
    const c0 = hp.map((v) => v - hpMean);
    const var0 = c0.reduce((a, v) => a + v * v, 0) / (hpN || 1) || 1;
    const maxLag = Math.min(hpN - 6, Math.round((bladeWidthPx * Math.sin((bestPos.ang * Math.PI) / 180)) / 1.1));
    const corrs: number[] = [];
    for (let lag = 0; lag <= maxLag; lag++) {
      let dot = 0;
      const m = hpN - lag;
      for (let i = 0; i < m; i++) dot += c0[i]! * c0[i + lag]!;
      corrs.push(dot / (m || 1) / var0);
    }
    let bestLag = 0;
    let bestCorr = -1;
    for (let lag = 8; lag < maxLag; lag++) {
      if (corrs[lag]! > corrs[lag - 1]! && corrs[lag]! >= corrs[lag + 1]! && corrs[lag]! > bestCorr) {
        bestCorr = corrs[lag]!;
        bestLag = lag;
        if (bestCorr >= 0.30) break;
      }
    }
    const horizPeriodPx = bestLag > 0 ? bestLag / Math.sin((bestPos.ang * Math.PI) / 180) : 0;
    const stripesAcrossWidth = horizPeriodPx > 0 ? bladeWidthPx / horizPeriodPx : 0;

    // B1790 (2b): knot slant inside knot box (x=[0.39..0.47], y=[0.50..0.63])
    const kx0 = Math.floor(width * 0.39);
    const kx1 = Math.floor(width * 0.47);
    const ky0 = Math.floor(height * 0.50);
    const ky1 = Math.floor(height * 0.63);
    const kxs: number[] = [];
    const kys: number[] = [];
    const klums: number[] = [];
    for (let y = ky0; y < ky1; y++) {
      for (let x = kx0; x < kx1; x++) {
        const i = (y * width + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r > g + 15 && r > 45 && g < 135) {
          kxs.push(x - kx0);
          kys.push(y - ky0);
          klums.push(0.299 * r + 0.587 * g + 0.114 * b);
        }
      }
    }
    const evalKnotAngle = (angDeg: number) => {
      const rad = (angDeg * Math.PI) / 180;
      const sn = Math.sin(rad);
      const cs = Math.cos(rad);
      const bins = new Map<number, [number, number]>();
      for (let k = 0; k < kxs.length; k++) {
        const u = Math.round(kxs[k]! * sn + kys[k]! * cs);
        let e = bins.get(u);
        if (!e) {
          e = [0, 0];
          bins.set(u, e);
        }
        e[0] += klums[k]!;
        e[1]++;
      }
      const keys = [...bins.keys()].sort((a, b) => a - b).filter((u) => bins.get(u)![1] >= 4);
      if (keys.length < 8) return 0;
      const vals = keys.map((u) => bins.get(u)![0] / bins.get(u)![1]);
      const n = keys.length;
      let sumX = 0, sumY = 0, sumXX = 0, sumXY = 0;
      for (let i = 0; i < n; i++) {
        sumX += keys[i]!;
        sumY += vals[i]!;
        sumXX += keys[i]! * keys[i]!;
        sumXY += keys[i]! * vals[i]!;
      }
      const denom = n * sumXX - sumX * sumX || 1;
      const slope = (n * sumXY - sumX * sumY) / denom;
      const intercept = (sumY - slope * sumX) / n;
      const det = vals.map((v, i) => v - (slope * keys[i]! + intercept));
      let sum2 = 0;
      for (let i = 0; i < n; i++) {
        let avg = 0;
        let cnt = 0;
        for (let j = Math.max(0, i - 7); j <= Math.min(n - 1, i + 7); j++) {
          avg += det[j]!;
          cnt++;
        }
        const v = det[i]! - avg / cnt;
        sum2 += v * v;
      }
      return Math.sqrt(sum2 / n);
    };
    let bestKnot = { ang: 0, hpStd: 0 };
    for (let ang = -87; ang <= 90; ang += 3) {
      const std = evalKnotAngle(ang);
      if (std > bestKnot.hpStd) bestKnot = { ang, hpStd: std };
    }

    return {
      knotPx,
      wedgePx,
      stripPx,
      collarPx: rs.length,
      collarLab: toLab(rs, gs, bs),
      tiePx: trs.length,
      tieLab: toLab(trs, tgs, tbs),
      vestPx: vrs.length,
      vestLab: toLab(vrs, vgs, vbs),
      jacketPx: jrs.length,
      jacketLab: toLab(jrs, jgs, jbs),
      tieBladePx: lums.length,
      tieP95Lum,
      tieWashPct,
      leftJawRimPx,
      rightJawRimPx,
      tieStripes: {
        bladeWidthPx,
        slantDeg: bestPos.ang,
        posHpStd: bestPos.hpStd,
        negHpStd: bestNeg.hpStd,
        dirRatio: bestPos.hpStd / Math.max(0.5, bestNeg.hpStd),
        perpPeriodPx: bestLag,
        autocorr: bestCorr,
        stripesAcrossWidth,
        knotSlantDeg: bestKnot.ang,
        knotHpStd: bestKnot.hpStd,
      },
    };
  }, [dataUrl, tieYRange[0], tieYRange[1]]);
}

describe("B1626 (3), B1656 (5), B1703 (3) & B1712 (1)(2): Sal collar, tie, and vest pixels, CIELAB, and film tie specular", () => {
  const restLab: Partial<Record<"rough" | "film", { collar: [number, number, number]; tie: [number, number, number]; vest: [number, number, number]; jacket: [number, number, number] }>> = {};
  const restStripes: Partial<Record<"rough" | "film", TieStripeMetrics>> = {};
  let filmTieSpec: { rest: { p95Lum: number; washPct: number }; t58: { p95Lum: number; washPct: number } } | undefined;
  let roughJawRim: { restLeft: number; restRight: number; t124Left: number; t124Right: number } | undefined;

  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: tie knot stays over floor at rest and under-chin box has 0 wedge / 0 strip px at rest and tick 124`, async () => {
      const { page, close } = await openPage({
        width: 512,
        height: 384,
        tier,
        seed: 1987,
        query: { preset: "night.later", line: "D2.10", captions: "0" },
      });
      try {
        const restUrl = await page.evaluate(([eye, aim, fov]: [number[], number[], number]) => {
          const w = window as unknown as { vrPoker: { setCamera: (e: number[], a: number[], f: number) => void; still: (s: string) => string } };
          w.vrPoker.setCamera(eye, aim, fov);
          return w.vrPoker.still("eyes");
        }, [EYE, AIM, FOV]);
        const rest = await measureFrame(page, restUrl, [0.58, 0.83]);
        const rest3xUrl = await page.evaluate(([eye, aim, fov]: [number[], number[], number]) => {
          const w = window as unknown as { vrPoker: { setCamera: (e: number[], a: number[], f: number) => void; still: (s: string) => string } };
          w.vrPoker.setCamera(eye, aim, fov);
          const u = w.vrPoker.still("eyes");
          w.vrPoker.setCamera([0, 1.25, 0.90], [0.04, 1.01, -0.58], 18);
          return u;
        }, [EYE, [0.0, 1.06, -0.64], 26.3]);
        const rest3x = await measureFrame(page, rest3xUrl, [0.58, 0.83]);
        restLab[tier] = { collar: rest.collarLab, tie: rest.tieLab, vest: rest.vestLab, jacket: rest3x.jacketLab };
        restStripes[tier] = rest.tieStripes;

        const t58Url = await page.evaluate(() => {
          const w = window as unknown as { vrPoker: { step: (n: number) => void; still: (s: string) => string } };
          w.vrPoker.step(58);
          return w.vrPoker.still("eyes");
        });
        if (tier === "rough") {
          const t58Url2 = await page.evaluate(() => {
            const w = window as unknown as { vrPoker: { still: (s: string) => string } };
            return w.vrPoker.still("eyes");
          });
          const detDiff = await page.evaluate(async ([u1, u2]: [string, string]) => {
            const load = (s: string) =>
              new Promise<HTMLImageElement>((r, j) => {
                const im = new Image();
                im.onload = () => r(im);
                im.onerror = j;
                im.src = s;
              });
            const [a, b] = await Promise.all([load(u1), load(u2)]);
            const get = (im: HTMLImageElement) => {
              const c = document.createElement("canvas");
              c.width = im.width;
              c.height = im.height;
              const g = c.getContext("2d")!;
              g.drawImage(im, 0, 0);
              return g.getImageData(0, 0, im.width, im.height).data;
            };
            const d1 = get(a);
            const d2 = get(b);
            let diffPx = 0;
            let maxDelta = 0;
            for (let i = 0; i < d1.length; i += 4) {
              const m = Math.max(Math.abs(d1[i]! - d2[i]!), Math.abs(d1[i + 1]! - d2[i + 1]!), Math.abs(d1[i + 2]! - d2[i + 2]!));
              if (m > 0) {
                diffPx++;
                if (m > maxDelta) maxDelta = m;
              }
            }
            return { diffPx, maxDelta };
          }, [t58Url, t58Url2]);
          console.log(`MEASURED B1790(4) rough t58 two-draw diff: diffPx=${detDiff.diffPx} maxDelta=${detDiff.maxDelta}`);
        }
        const t58 = await measureFrame(page, t58Url, [0.40, 0.72]);
        if (tier === "film") {
          filmTieSpec = {
            rest: { p95Lum: rest.tieP95Lum, washPct: rest.tieWashPct },
            t58: { p95Lum: t58.tieP95Lum, washPct: t58.tieWashPct },
          };
        }

        const t124Url = await page.evaluate(() => {
          const w = window as unknown as { vrPoker: { step: (n: number) => void; still: (s: string) => string } };
          w.vrPoker.step(66);
          return w.vrPoker.still("eyes");
        });
        const t124 = await measureFrame(page, t124Url);
        if (tier === "rough") {
          roughJawRim = {
            restLeft: rest.leftJawRimPx,
            restRight: rest.rightJawRimPx,
            t124Left: t124.leftJawRimPx,
            t124Right: t124.rightJawRimPx,
          };
        }

        console.log(
          `MEASURED B1626 ${tier} pixels: rest(knot=${rest.knotPx}, wedge=${rest.wedgePx}, strip=${rest.stripPx}, collarPx=${rest.collarPx}, tiePx=${rest.tiePx}, vestPx=${rest.vestPx}) t58(tieP95=${t58.tieP95Lum.toFixed(1)}, wash=${t58.tieWashPct.toFixed(1)}%) t124(knot=${t124.knotPx}, wedge=${t124.wedgePx}, strip=${t124.stripPx})`,
        );

        expect(rest.knotPx).toBeGreaterThanOrEqual(KNOT_FLOOR_PX[tier]);
        expect(rest.wedgePx).toBe(0);
        expect(rest.stripPx).toBe(0);
        expect(t124.wedgePx).toBe(0);
        expect(t124.stripPx).toBe(0);
      } finally {
        await close();
      }
    }, 120_000);
  }

  it("B1656 (5): drawn collar at rest stands within 6 CIELAB units of V1 on both tiers and tiers within 6 of each other", () => {
    const rough = restLab.rough?.collar;
    const film = restLab.film?.collar;
    expect(rough).toBeDefined();
    expect(film).toBeDefined();
    const dRoughV1 = labDist(rough!, V1_COLLAR_LAB);
    const dFilmV1 = labDist(film!, V1_COLLAR_LAB);
    const dTiers = labDist(rough!, film!);
    console.log(
      `MEASURED B1656(5) collar Lab: V1=[${V1_COLLAR_LAB.join(", ")}] rough=[${rough!.map((v) => v.toFixed(2)).join(", ")}] (dV1=${dRoughV1.toFixed(2)}) film=[${film!.map((v) => v.toFixed(2)).join(", ")}] (dV1=${dFilmV1.toFixed(2)}) interTier=${dTiers.toFixed(2)}`,
    );
    expect(dRoughV1).toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
    expect(dFilmV1).toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
    expect(dTiers).toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
  });

  it("B1712 (1): film tie blade lies within V1 specular bar (p95Lum <= 135.2, washPct <= 6.0%) at rest and tick 58", () => {
    expect(filmTieSpec).toBeDefined();
    console.log(
      `MEASURED B1712(1) film tie specular: rest(p95Lum=${filmTieSpec!.rest.p95Lum.toFixed(1)}, wash=${filmTieSpec!.rest.washPct.toFixed(1)}%) t58(p95Lum=${filmTieSpec!.t58.p95Lum.toFixed(1)}, wash=${filmTieSpec!.t58.washPct.toFixed(1)}%)`,
    );
    expect(filmTieSpec!.rest.p95Lum).toBeLessThanOrEqual(MAX_TIE_P95_LUM);
    expect(filmTieSpec!.rest.washPct).toBeLessThanOrEqual(MAX_TIE_WASH_PCT);
    expect(filmTieSpec!.t58.p95Lum).toBeLessThanOrEqual(MAX_TIE_P95_LUM);
    expect(filmTieSpec!.t58.washPct).toBeLessThanOrEqual(MAX_TIE_WASH_PCT);
  });

  it("B1703 (3) & B1712 (2): drawn tie at rest stands within 6 CIELAB units of V1 on both tiers and tiers within 6 of each other", () => {
    const rough = restLab.rough?.tie;
    const film = restLab.film?.tie;
    expect(rough).toBeDefined();
    expect(film).toBeDefined();
    const dRoughV1 = labDist(rough!, V1_TIE_LAB);
    const dFilmV1 = labDist(film!, V1_TIE_LAB);
    const dTiers = labDist(rough!, film!);
    console.log(
      `MEASURED B1703(3) tie Lab: V1=[${V1_TIE_LAB.join(", ")}] rough=[${rough!.map((v) => v.toFixed(2)).join(", ")}] (dV1=${dRoughV1.toFixed(2)}) film=[${film!.map((v) => v.toFixed(2)).join(", ")}] (dV1=${dFilmV1.toFixed(2)}) interTier=${dTiers.toFixed(2)}`,
    );
    expect(dRoughV1).toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
    expect(dFilmV1).toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
    expect(dTiers).toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
  });

  it("B1703 (3): drawn vest at rest stands within 6 CIELAB units of V1 on both tiers and tiers within 6 of each other", () => {
    const rough = restLab.rough?.vest;
    const film = restLab.film?.vest;
    expect(rough).toBeDefined();
    expect(film).toBeDefined();
    const dRoughV1 = labDist(rough!, V1_VEST_LAB);
    const dFilmV1 = labDist(film!, V1_VEST_LAB);
    const dTiers = labDist(rough!, film!);
    console.log(
      `MEASURED B1703(3) vest Lab: V1=[${V1_VEST_LAB.join(", ")}] rough=[${rough!.map((v) => v.toFixed(2)).join(", ")}] (dV1=${dRoughV1.toFixed(2)}) film=[${film!.map((v) => v.toFixed(2)).join(", ")}] (dV1=${dFilmV1.toFixed(2)}) interTier=${dTiers.toFixed(2)}`,
    );
    expect(dRoughV1).toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
    expect(dFilmV1).toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
    expect(dTiers).toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
  });

  it("B1712 (6): rough collar-rim strip beside left jaw and specks by right jaw stay tucked at rest and tick 124", () => {
    expect(roughJawRim).toBeDefined();
    console.log(
      `MEASURED B1712(6) rough jaw-rim px: rest(left=${roughJawRim!.restLeft}, right=${roughJawRim!.restRight}) t124(left=${roughJawRim!.t124Left}, right=${roughJawRim!.t124Right})`,
    );
    expect(roughJawRim!.restLeft).toBeLessThanOrEqual(60);
    expect(roughJawRim!.restRight).toBeLessThanOrEqual(50);
    expect(roughJawRim!.t124Left).toBeLessThanOrEqual(70);
    expect(roughJawRim!.t124Right).toBeLessThanOrEqual(80);
  });

  it("B1759 (3) & B1790 (2): built tie at rest shows V1's diagonal stripes within 1.5x V1 contrast and knot wrap within 15 deg of V1 on both tiers", () => {
    for (const tier of ["rough", "film"] as const) {
      const s = restStripes[tier];
      expect(s, `${tier} tieStripes`).toBeDefined();
      console.log(
        `MEASURED B1790(2) ${tier} tie stripes: bladeW=${s!.bladeWidthPx}px slant=${s!.slantDeg}deg posHpStd=${s!.posHpStd.toFixed(2)} negHpStd=${s!.negHpStd.toFixed(2)} dirRatio=${s!.dirRatio.toFixed(2)}x perpPeriod=${s!.perpPeriodPx}px autocorr=${s!.autocorr.toFixed(3)} stripesAcrossW=${s!.stripesAcrossWidth.toFixed(2)} knotSlant=${s!.knotSlantDeg}deg knotHpStd=${s!.knotHpStd.toFixed(2)}`,
      );
      expect(s!.slantDeg, `${tier} slant >= ${TIE_STRIPE_MIN_SLANT_DEG}`).toBeGreaterThanOrEqual(TIE_STRIPE_MIN_SLANT_DEG);
      expect(s!.slantDeg, `${tier} slant <= ${TIE_STRIPE_MAX_SLANT_DEG}`).toBeLessThanOrEqual(TIE_STRIPE_MAX_SLANT_DEG);
      expect(s!.posHpStd, `${tier} posHpStd >= ${TIE_STRIPE_MIN_HP_STD}`).toBeGreaterThanOrEqual(TIE_STRIPE_MIN_HP_STD);
      expect(s!.posHpStd, `${tier} posHpStd <= 1.5x V1 (${TIE_STRIPE_MAX_HP_STD.toFixed(2)})`).toBeLessThanOrEqual(TIE_STRIPE_MAX_HP_STD);
      expect(s!.dirRatio, `${tier} dirRatio >= ${TIE_STRIPE_MIN_DIR_RATIO}`).toBeGreaterThanOrEqual(TIE_STRIPE_MIN_DIR_RATIO);
      expect(s!.dirRatio, `${tier} dirRatio <= 1.5x V1 (${TIE_STRIPE_MAX_DIR_RATIO.toFixed(2)})`).toBeLessThanOrEqual(TIE_STRIPE_MAX_DIR_RATIO);
      expect(s!.autocorr, `${tier} autocorr >= ${TIE_STRIPE_MIN_AUTOCORR}`).toBeGreaterThanOrEqual(TIE_STRIPE_MIN_AUTOCORR);
      expect(s!.stripesAcrossWidth, `${tier} stripesAcrossW >= ${TIE_STRIPE_MIN_COUNT}`).toBeGreaterThanOrEqual(TIE_STRIPE_MIN_COUNT);
      expect(s!.stripesAcrossWidth, `${tier} stripesAcrossW <= ${TIE_STRIPE_MAX_COUNT}`).toBeLessThanOrEqual(TIE_STRIPE_MAX_COUNT);
      expect(
        Math.abs(s!.knotSlantDeg - V1_TIE_KNOT_SLANT_DEG),
        `${tier} knotSlant ${s!.knotSlantDeg}deg within ${TIE_KNOT_SLANT_TOL_DEG}deg of V1 (${V1_TIE_KNOT_SLANT_DEG}deg)`,
      ).toBeLessThanOrEqual(TIE_KNOT_SLANT_TOL_DEG);
    }
  });

  it("B1867 (6): drawn jacket at rest matches V1 (no brown b* cast > 2.5 above V1) on both tiers and tiers within 4 CIELAB", () => {
    const rough = restLab.rough?.jacket;
    const film = restLab.film?.jacket;
    expect(rough).toBeDefined();
    expect(film).toBeDefined();
    const dRoughV1 = labDist(rough!, V1_JACKET_LAB);
    const dFilmV1 = labDist(film!, V1_JACKET_LAB);
    const dTiers = labDist(rough!, film!);
    console.log(
      `MEASURED B1867(6) jacket Lab: V1=[${V1_JACKET_LAB.join(", ")}] rough=[${rough!.map((v) => v.toFixed(2)).join(", ")}] (dV1=${dRoughV1.toFixed(2)}, db=${(rough![2] - V1_JACKET_LAB[2]).toFixed(2)}) film=[${film!.map((v) => v.toFixed(2)).join(", ")}] (dV1=${dFilmV1.toFixed(2)}, db=${(film![2] - V1_JACKET_LAB[2]).toFixed(2)}) interTier=${dTiers.toFixed(2)}`,
    );
    expect(dRoughV1, "rough jacket dE to V1 <= 6").toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
    expect(dFilmV1, "film jacket dE to V1 <= 6").toBeLessThanOrEqual(MAX_COLLAR_LAB_DIST);
    expect(rough![2] - V1_JACKET_LAB[2], "rough jacket b* brownness <= V1 + 2.5").toBeLessThanOrEqual(MAX_JACKET_B_DELTA);
    expect(film![2] - V1_JACKET_LAB[2], "film jacket b* brownness <= V1 + 2.5").toBeLessThanOrEqual(MAX_JACKET_B_DELTA);
    expect(dTiers, "jacket inter-tier dE <= 4").toBeLessThanOrEqual(MAX_JACKET_INTER_TIER);
  });
});
