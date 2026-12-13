// Standalone diagnostic script outside tests/ and src/ for B7478 (2)-(3):
// Compares present tests/faces.sheet-reader.ts dMouthOpenIod against the proposed
// x = 0 triangle-interpolated outer-vermilion surface-profile reader on Vince film & rough
// for kind A (BASE 0743e0b4) and kind C (jawOpen 0.32, mouthLowerDown 0.40, mouthUpperUp 0.28),
// decomposing the ~0.028 IOD tier split into reader vertex-subset part vs GLB shape part.
import { resolve } from "node:path";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { SEAT, worldWith } from "../tests/faces.helpers";
import { deformMesh, loadHeadPictureReader, type GlbMesh } from "../tests/faces.sheet-reader";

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
      best = { i0: a, i1: b, i2: c, w0, w1, w2, restY: w0 * ay + w1 * by + w2 * cy };
    }
  }
  return best;
};

const evalSamplesY = (pos: Float32Array, samples: readonly BarySample[]): number => {
  let s = 0;
  for (const p of samples) {
    s += p.w0 * pos[p.i0 * 3 + 1]! + p.w1 * pos[p.i1 * 3 + 1]! + p.w2 * pos[p.i2 * 3 + 1]!;
  }
  return s / samples.length;
};

interface TierOut {
  iodMm: number;
  uOuterCount: number;
  lOuterCount: number;
  uOutRestOffMm: number;
  lOutRestOffMm: number;
  uSamplesCount: number;
  lSamplesCount: number;
  presentA: number;
  presentC: number;
  proposedA: number;
  proposedC: number;
  presDeltaUA_mm: number;
  presDeltaLA_mm: number;
  propDeltaUA_mm: number;
  propDeltaLA_mm: number;
  presDeltaUC_mm: number;
  presDeltaLC_mm: number;
  propDeltaUC_mm: number;
  propDeltaLC_mm: number;
}

const out: Record<"film" | "rough", TierOut> = {} as Record<"film" | "rough", TierOut>;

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
  const uOuter = uFront.filter((i) => head.base[i + 1]! >= uRestY + 0.005 && head.base[i + 1]! <= uRestY + 0.014);
  const lOuter = loSkin.filter((i) => head.base[i + 2]! > lMaxZ - 0.010 && head.base[i + 1]! <= lRestY - 0.005 && head.base[i + 1]! >= lRestY - 0.016);
  const avgY = (arr: Float32Array, indices: number[]) =>
    indices.reduce((s, i) => s + arr[i + 1]!, 0) / indices.length;

  const uOutRest = avgY(head.base, uOuter);
  const lOutRest = avgY(head.base, lOuter);

  const uSamples: BarySample[] = [];
  const lSamples: BarySample[] = [];
  const N = 10;
  for (let k = 0; k < N; k++) {
    const frac = k / (N - 1);
    const uy = uRestY + 0.005 + frac * (0.014 - 0.005);
    const ly = lRestY - 0.005 - frac * (0.016 - 0.005);
    const us = sampleSurfaceX0(head, uy, lMaxZ - 0.015);
    const ls = sampleSurfaceX0(head, ly, lMaxZ - 0.015);
    if (us) uSamples.push(us);
    if (ls) lSamples.push(ls);
  }
  const propURest = evalSamplesY(head.base, uSamples);
  const propLRest = evalSamplesY(head.base, lSamples);

  const posA = deformMesh(head, shapesA);
  const posC = deformMesh(head, shapesC);
  const mA = r.measureMouth(posA);
  const mC = r.measureMouth(posC);

  const presDeltaUA_mm = (avgY(posA, uOuter) - uOutRest) * 1000;
  const presDeltaLA_mm = (lOutRest - avgY(posA, lOuter)) * 1000;
  const presDeltaUC_mm = (avgY(posC, uOuter) - uOutRest) * 1000;
  const presDeltaLC_mm = (lOutRest - avgY(posC, lOuter)) * 1000;

  const propDeltaUA_mm = (evalSamplesY(posA, uSamples) - propURest) * 1000;
  const propDeltaLA_mm = (propLRest - evalSamplesY(posA, lSamples)) * 1000;
  const propDeltaUC_mm = (evalSamplesY(posC, uSamples) - propURest) * 1000;
  const propDeltaLC_mm = (propLRest - evalSamplesY(posC, lSamples)) * 1000;

  const proposedA = (propDeltaUA_mm + propDeltaLA_mm) / r.iodMm;
  const proposedC = (propDeltaUC_mm + propDeltaLC_mm) / r.iodMm;

  out[tier] = {
    iodMm: r.iodMm,
    uOuterCount: uOuter.length,
    lOuterCount: lOuter.length,
    uOutRestOffMm: (uOutRest - uRestY) * 1000,
    lOutRestOffMm: (lRestY - lOutRest) * 1000,
    uSamplesCount: uSamples.length,
    lSamplesCount: lSamples.length,
    presentA: mA.dMouthOpenIod,
    presentC: mC.dMouthOpenIod,
    proposedA,
    proposedC,
    presDeltaUA_mm,
    presDeltaLA_mm,
    propDeltaUA_mm,
    propDeltaLA_mm,
    presDeltaUC_mm,
    presDeltaLC_mm,
    propDeltaUC_mm,
    propDeltaLC_mm,
  };
}

console.log("B7478 READER SPLIT DIAGNOSTIC — VINCE FILM vs ROUGH (KIND A vs KIND C)");
for (const tier of TIERS) {
  const o = out[tier];
  console.log(
    `META ${tier} | iodMm=${o.iodMm.toFixed(3)} | uOuter=${o.uOuterCount} (restOff=+${o.uOutRestOffMm.toFixed(2)}mm) | lOuter=${o.lOuterCount} (restOff=-${o.lOutRestOffMm.toFixed(2)}mm) | x0Samples=${o.uSamplesCount}/${o.lSamplesCount}`,
  );
  console.log(
    `KIND A ${tier} | present=${o.presentA.toFixed(4)} (u=+${o.presDeltaUA_mm.toFixed(2)}mm, l=-${o.presDeltaLA_mm.toFixed(2)}mm) | proposed=${o.proposedA.toFixed(4)} (u=+${o.propDeltaUA_mm.toFixed(2)}mm, l=-${o.propDeltaLA_mm.toFixed(2)}mm)`,
  );
  console.log(
    `KIND C ${tier} | present=${o.presentC.toFixed(4)} (u=+${o.presDeltaUC_mm.toFixed(2)}mm, l=-${o.presDeltaLC_mm.toFixed(2)}mm) | proposed=${o.proposedC.toFixed(4)} (u=+${o.propDeltaUC_mm.toFixed(2)}mm, l=-${o.propDeltaLC_mm.toFixed(2)}mm)`,
  );
}

const splitPresA = out.film.presentA - out.rough.presentA;
const splitPropA = out.film.proposedA - out.rough.proposedA;
const readerPartA = splitPresA - splitPropA;
const splitPresC = out.film.presentC - out.rough.presentC;
const splitPropC = out.film.proposedC - out.rough.proposedC;
const readerPartC = splitPresC - splitPropC;

console.log(
  `SPLIT A (film - rough) | present=${splitPresA.toFixed(4)} | proposed(glb_shape_part)=${splitPropA.toFixed(4)} | reader_rows_part=${readerPartA.toFixed(4)}`,
);
console.log(
  `SPLIT C (film - rough) | present=${splitPresC.toFixed(4)} | proposed(glb_shape_part)=${splitPropC.toFixed(4)} | reader_rows_part=${readerPartC.toFixed(4)}`,
);
console.log(`SCRIPT_ELAPSED_MS=${(performance.now() - tStart).toFixed(1)}`);
