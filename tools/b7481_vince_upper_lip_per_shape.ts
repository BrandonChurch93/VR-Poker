// Standalone diagnostic script outside tests/ and src/ for B7485 (3)-(4):
// Prints each non-zero shape's linear contribution (mm) to the 10 x = 0 upper-lip
// samples on Vince film vs rough at A and at C, verifies the sum against +1.84 / +1.89 mm,
// and prints each tier's ecy, uRestY, lRestY, and 10 upper-lip sample (y, z) coordinates.
import { resolve } from "node:path";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { SEAT, worldWith } from "../tests/faces.helpers";
import { loadHeadPictureReader, type GlbMesh } from "../tests/faces.sheet-reader";

const tStart = performance.now();
const TIERS = ["film", "rough"] as const;

const peakVinceShapesA = (): Record<string, number> => {
  const world = worldWith(1987, "Vince", null, 100);
  world.talk.speaking.push({
    speaker: "Vince",
    lineId: "F1.03",
    startTick: 100,
    endTick: 220,
    cutTick: null,
    what: "sound",
    momentId: null,
  });
  const peakSound: LaughSound = {
    seconds: 4.0,
    bursts: [[0.2, 1.5]],
    level30: new Array(120).fill(-8),
  };
  return faceAt({
    man: "Vince",
    tick: 124,
    world,
    config,
    seat: SEAT,
    stepped: false,
    laughSound: peakSound,
  }).shapes;
};

const shapesA = peakVinceShapesA();
const shapesC: Record<string, number> = {
  ...shapesA,
  jawOpen: 0.32,
  mouthLowerDownLeft: 0.40,
  mouthLowerDownRight: 0.40,
  mouthUpperUpLeft: 0.28,
  mouthUpperUpRight: 0.28,
};

interface BarySample {
  i0: number;
  i1: number;
  i2: number;
  w0: number;
  w1: number;
  w2: number;
  restY: number;
  restZ: number;
}

const eyeCenterY = (eye: GlbMesh): number => {
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < eye.base.length; i += 3) {
    const y = eye.base[i + 1]!;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return (minY + maxY) / 2;
};

const sampleSurfaceX0 = (
  head: GlbMesh,
  yTarget: number,
  zFloor: number,
): BarySample | null => {
  const base = head.base;
  const idx = head.indices;
  const part = head.part;
  let bestZ = -Infinity;
  let best: BarySample | null = null;
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t]!;
    const b = idx[t + 1]!;
    const c = idx[t + 2]!;
    if (part && (part[a] !== 0 || part[b] !== 0 || part[c] !== 0)) continue;
    const ax = base[a * 3]!, ay = base[a * 3 + 1]!, az = base[a * 3 + 2]!;
    const bx = base[b * 3]!, by = base[b * 3 + 1]!, bz = base[b * 3 + 2]!;
    const cx = base[c * 3]!, cy = base[c * 3 + 1]!, cz = base[c * 3 + 2]!;
    if (az < zFloor && bz < zFloor && cz < zFloor) continue;
    if ((ax < 0 && bx < 0 && cx < 0) || (ax > 0 && bx > 0 && cx > 0)) continue;
    if ((ay < yTarget && by < yTarget && cy < yTarget) || (ay > yTarget && by > yTarget && cy > yTarget)) continue;
    const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(det) < 1e-12) continue;
    const w0 = ((by - cy) * (0 - cx) + (cx - bx) * (yTarget - cy)) / det;
    const w1 = ((cy - ay) * (0 - cx) + (ax - cx) * (yTarget - cy)) / det;
    const w2 = 1 - w0 - w1;
    if (w0 < -1e-5 || w1 < -1e-5 || w2 < -1e-5) continue;
    const z = w0 * az + w1 * bz + w2 * cz;
    if (z > bestZ) {
      bestZ = z;
      best = {
        i0: a,
        i1: b,
        i2: c,
        w0,
        w1,
        w2,
        restY: w0 * ay + w1 * by + w2 * cy,
        restZ: z,
      };
    }
  }
  return best;
};

const evalDeltaYmm = (target: Float32Array | undefined, weight: number, samples: readonly BarySample[]): number => {
  if (!target || weight === 0 || samples.length === 0) return 0;
  let s = 0;
  for (const p of samples) {
    s += p.w0 * target[p.i0 * 3 + 1]! + p.w1 * target[p.i1 * 3 + 1]! + p.w2 * target[p.i2 * 3 + 1]!;
  }
  return (weight * s * 1000) / samples.length;
};

interface TierData {
  head: GlbMesh;
  iodMm: number;
  ecy: number;
  uRestY: number;
  lRestY: number;
  lMaxZ: number;
  uSamples: BarySample[];
}

const data: Record<"film" | "rough", TierData> = {} as Record<"film" | "rough", TierData>;

for (const tier of TIERS) {
  const r = loadHeadPictureReader(resolve(`public/assets/men/vince-head.${tier}.glb`));
  const head = r.head;
  const ecy = (eyeCenterY(r.eyeL) + eyeCenterY(r.eyeR)) / 2;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < head.base.length; i += 3) {
    const z = head.base[i + 2]!;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const zMid = (minZ + maxZ) / 2;
  const jawD = head.targets.get("jawOpen");
  const upSkin: number[] = [];
  const loSkin: number[] = [];
  for (let i = 0; i < head.base.length; i += 3) {
    const rx = head.base[i]!, ry = head.base[i + 1]!, rz = head.base[i + 2]!;
    if (Math.abs(rx) >= 0.008 || ry >= ecy - 0.045 || ry <= ecy - 0.145 || rz <= zMid + 0.04) continue;
    if (head.part && head.part[i / 3] !== 0) continue;
    const jdy = jawD ? jawD[i + 1]! : 0;
    if (jdy > -0.004) upSkin.push(i);
    if (jdy < -0.008) loSkin.push(i);
  }
  const uSeam = upSkin.filter((i) => head.base[i + 1]! < ecy - 0.060);
  let lMaxZ = -Infinity;
  for (const i of loSkin) if (head.base[i + 2]! > lMaxZ) lMaxZ = head.base[i + 2]!;
  const lFront = loSkin.filter((i) => head.base[i + 2]! > lMaxZ - 0.006);
  const lRestY = Math.max(...lFront.map((i) => head.base[i + 1]!));
  const uFront = uSeam.filter((i) => head.base[i + 2]! > lMaxZ - 0.006 && head.base[i + 1]! >= lRestY - 0.002);
  const uRestY = Math.min(...uFront.map((i) => head.base[i + 1]!));

  const uSamples: BarySample[] = [];
  for (let k = 0; k < 10; k++) {
    const uy = uRestY + 0.005 + (k / 9) * (0.014 - 0.005);
    const us = sampleSurfaceX0(head, uy, lMaxZ - 0.015);
    if (us) uSamples.push(us);
  }
  data[tier] = { head, iodMm: r.iodMm, ecy, uRestY, lRestY, lMaxZ, uSamples };
}

console.log("B7485 VINCE UPPER-LIP SAMPLE PLACES (mm)");
for (const tier of TIERS) {
  const d = data[tier];
  console.log(
    `TIER ${tier} | iodMm=${d.iodMm.toFixed(3)} | ecy=${(d.ecy * 1000).toFixed(3)} | uRestY=${(d.uRestY * 1000).toFixed(3)} (uRestY-ecy=${((d.uRestY - d.ecy) * 1000).toFixed(3)}) | lRestY=${(d.lRestY * 1000).toFixed(3)} | samples=${d.uSamples.length}`,
  );
  const ys = d.uSamples.map((p) => (p.restY * 1000).toFixed(2)).join(",");
  const zs = d.uSamples.map((p) => (p.restZ * 1000).toFixed(2)).join(",");
  console.log(`  y_mm=[${ys}]`);
  console.log(`  z_mm=[${zs}]`);
}
const duRestMm = (data.film.uRestY - data.rough.uRestY) * 1000;
const decyMm = (data.film.ecy - data.rough.ecy) * 1000;
console.log(
  `PLACE_DIFF (film - rough) | d_ecy=${decyMm.toFixed(3)}mm | d_uRestY=${duRestMm.toFixed(3)}mm | d_(uRestY-ecy)=${(duRestMm - decyMm).toFixed(3)}mm`,
);

// Cross-check rough sampled at film's exact 10 restY heights:
const roughAtFilmY: BarySample[] = [];
for (const p of data.film.uSamples) {
  const s = sampleSurfaceX0(data.rough.head, p.restY, data.rough.lMaxZ - 0.015);
  if (s) roughAtFilmY.push(s);
}

const activeNames = Array.from(
  new Set([...Object.keys(shapesA), ...Object.keys(shapesC)]),
).filter((k) => (shapesA[k] ?? 0) !== 0 || (shapesC[k] ?? 0) !== 0);

console.log("\nB7485 PER-SHAPE UPPER-LIP CONTRIBUTION (mm)");
console.log("shape | wA | wC | A_film | A_rough | A_share | C_film | C_rough | C_share | A_rough_at_filmY");

let sumAf = 0, sumAr = 0, sumCf = 0, sumCr = 0, sumArFilmY = 0;
for (const name of activeNames) {
  const wA = shapesA[name] ?? 0;
  const wC = shapesC[name] ?? 0;
  const tF = data.film.head.targets.get(name);
  const tR = data.rough.head.targets.get(name);
  const aF = evalDeltaYmm(tF, wA, data.film.uSamples);
  const aR = evalDeltaYmm(tR, wA, data.rough.uSamples);
  const cF = evalDeltaYmm(tF, wC, data.film.uSamples);
  const cR = evalDeltaYmm(tR, wC, data.rough.uSamples);
  const aRfY = evalDeltaYmm(tR, wA, roughAtFilmY);
  sumAf += aF;
  sumAr += aR;
  sumCf += cF;
  sumCr += cR;
  sumArFilmY += aRfY;
  console.log(
    `${name} | ${wA.toFixed(4)} | ${wC.toFixed(4)} | ${aF.toFixed(3)} | ${aR.toFixed(3)} | ${(aF - aR).toFixed(3)} | ${cF.toFixed(3)} | ${cR.toFixed(3)} | ${(cF - cR).toFixed(3)} | ${aRfY.toFixed(3)}`,
  );
}

console.log(
  `SUM | - | - | ${sumAf.toFixed(3)} | ${sumAr.toFixed(3)} | ${(sumAf - sumAr).toFixed(3)} | ${sumCf.toFixed(3)} | ${sumCr.toFixed(3)} | ${(sumCf - sumCr).toFixed(3)} | ${sumArFilmY.toFixed(3)} (split_at_filmY=${(sumAf - sumArFilmY).toFixed(3)})`,
);
console.log(`SCRIPT_ELAPSED_MS=${(performance.now() - tStart).toFixed(1)}`);
