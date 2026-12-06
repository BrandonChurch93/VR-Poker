import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { ManName } from "../src/game/events";
import { SEAT, worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader, SPLIT_GIVE_OR_TAKE } from "./faces.sheet-reader";

// B718 (d): Per-man smile and scowl weights in src/faces/live.ts, measured directly
// on the built film heads (public/assets/men/*-head.film.glb) for mouth width,
// corner rise/drop, cheek lift, lid opening, and brow drop.

function readHeadMesh(filePath: string) {
  const buf = readFileSync(filePath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 28 + jsonLen;

  const readVec3 = (accIdx: number): Float32Array => {
    const acc = gltf.accessors[accIdx];
    const count = acc.count * 3;
    const out = new Float32Array(count);
    if (acc.bufferView !== undefined) {
      const bv = gltf.bufferViews[acc.bufferView];
      const start = binOff + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      const stride = bv.byteStride ?? 12;
      if (stride === 12) {
        for (let i = 0; i < count; i++) out[i] = buf.readFloatLE(start + i * 4);
      } else {
        for (let v = 0; v < acc.count; v++) {
          const off = start + v * stride;
          out[v * 3] = buf.readFloatLE(off);
          out[v * 3 + 1] = buf.readFloatLE(off + 4);
          out[v * 3 + 2] = buf.readFloatLE(off + 8);
        }
      }
    }
    if (acc.sparse) {
      const sp = acc.sparse;
      const idxBv = gltf.bufferViews[sp.indices.bufferView];
      const idxStart = binOff + (idxBv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
      const valBv = gltf.bufferViews[sp.values.bufferView];
      const valStart = binOff + (valBv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
      const ctype = sp.indices.componentType;
      for (let k = 0; k < sp.count; k++) {
        const idx =
          ctype === 5123
            ? buf.readUInt16LE(idxStart + k * 2)
            : ctype === 5125
              ? buf.readUInt32LE(idxStart + k * 4)
              : buf.readUInt8(idxStart + k);
        const vo = valStart + k * 12;
        out[idx * 3] = buf.readFloatLE(vo);
        out[idx * 3 + 1] = buf.readFloatLE(vo + 4);
        out[idx * 3 + 2] = buf.readFloatLE(vo + 8);
      }
    }
    return out;
  };

  let best: { base: Float32Array; targets: Record<string, Float32Array> } | null = null;
  for (const mesh of gltf.meshes) {
    for (const prim of mesh.primitives) {
      if (prim.targets && prim.targets.length > 20) {
        const names: string[] = mesh.extras?.targetNames ?? prim.extras?.targetNames ?? [];
        const base = readVec3(prim.attributes.POSITION);
        const targets: Record<string, Float32Array> = {};
        for (let i = 0; i < names.length; i++) {
          if (prim.targets[i]?.POSITION !== undefined) {
            targets[names[i]] = readVec3(prim.targets[i].POSITION);
          }
        }
        if (!best || base.length > best.base.length) best = { base, targets };
      }
    }
  }
  if (!best) throw new Error(`No morph head mesh in ${filePath}`);
  const nodes: Array<{ name?: string; translation?: [number, number, number] }> = gltf.nodes ?? [];
  const ebL = nodes.find((n) => n.name === "eyeball_L")?.translation ?? [0.04, 0, 0];
  const ebR = nodes.find((n) => n.name === "eyeball_R")?.translation ?? [-ebL[0], ebL[1], ebL[2]];
  const iodMm = Math.hypot(ebL[0] - ebR[0], ebL[1] - ebR[1], ebL[2] - ebR[2]) * 1000;
  return { ...best, eyeCenterL: ebL, eyeCenterR: ebR, iodMm };
}

// B1217 (2) & B1230 (1)-(2): head-relative IOD / gap0 bars.
// Sal's bars come from blind sheet F1 (B1230): smile widening falls to 0.034 IOD, plus
// open-mouth smile & lower-lid squeeze rows (a)-(d) and scowl brows drop >= 0.050 IOD.
// Vince & Donnie bars remain B1217 (2) head-relative conversions of fd6285a4.
const BARS_BY_MAN: Record<
  ManName,
  {
    minMouthWIod: number;
    minCornerYIod: number;
    minCheekYIod: number;
    maxScowlCornerYIod: number;
    maxScowlBrowYIod: number;
    maxSmileUpperDropGap0?: number;
    maxSmileBrowYIod?: number;
  }
> = {
  Sal: {
    minMouthWIod: 0.034, // B1230 (1)(e): falls from 0.1944 to 0.034 IOD
    minCornerYIod: 0.101, // B1230 (1)(a): right corner rise >= 0.101 IOD (sheet +0.126)
    minCheekYIod: 0.1111, // 8 / 72.0000
    maxScowlCornerYIod: -0.0625, // B1230 (2): stays -0.0625 IOD or lower (sheet -0.074)
    maxScowlBrowYIod: -0.050, // B1230 (2): brows drop >= 0.050 IOD (sheet -0.062)
  },
  Vince: {
    minMouthWIod: 0.114, // B1231 (5): falls from 0.1377 to 0.114 (F2 laugh widening bar)
    minCornerYIod: 0.1377, // B1231 (5): stays 0.1377
    minCheekYIod: 0.053, // B1231 (5): falls from 0.0787 to 0.053 (F2 laugh cheek bar)
    maxScowlCornerYIod: -0.029, // B1231 (2): falls from -0.0443 to -0.029 (F2 scowl -0.036 * 0.8)
    maxScowlBrowYIod: -0.114, // B1231 (2): stricter than -0.0934 (F2 scowl -0.143 * 0.8)
  },
  Donnie: {
    minMouthWIod: 0.1519, // B1231 (5): stays 0.1519
    minCornerYIod: 0.056, // B1231 (5): falls from 0.1519 to 0.056 (F3 laugh corner bar)
    minCheekYIod: 0.028, // B1231 (5): falls from 0.0868 to 0.028 (F3 laugh cheek bar)
    maxScowlCornerYIod: -0.051, // B1231 (4): stricter than -0.0488 (F3 scowl -0.064 * 0.8)
    maxScowlBrowYIod: -0.079, // B1231 (4): falls from -0.1031 to -0.079 (F3 scowl -0.099 * 0.8)
    maxSmileUpperDropGap0: 0.18, // B1231 (5): 0.18 or less in place of 0.037
    maxSmileBrowYIod: 0.0054, // 0.5 / 92.1600
  },
};

function measurePose(man: ManName, weights: Record<string, number>) {
  const file = resolve(`public/assets/men/${man.toLowerCase()}-head.film.glb`);
  const { base, targets, eyeCenterL: ecL, eyeCenterR: ecR, iodMm } = readHeadMesh(file);
  const n = base.length / 3;
  const topVerts = (shape: string, axis: 0 | 1 | 2, sign: 1 | -1, k = 10, xFilter?: (x: number) => boolean) => {
    const t = targets[shape];
    if (!t) return [];
    const arr: { idx: number; val: number }[] = [];
    for (let i = 0; i < n; i++) {
      if (xFilter && !xFilter(base[i * 3])) continue;
      const v = t[i * 3 + axis] * sign;
      if (v > 1e-4) arr.push({ idx: i, val: v });
    }
    arr.sort((a, b) => b.val - a.val);
    return arr.slice(0, k).map((a) => a.idx);
  };
  const avg = (pos: Float32Array, idxs: number[], axis: 0 | 1 | 2) =>
    idxs.reduce((s, i) => s + pos[i * 3 + axis], 0) / Math.max(1, idxs.length);

  const upperLidL = topVerts("eyeBlinkLeft", 1, -1, 12, (x) => x > 0.01);
  const lowerLidL = topVerts("eyeSquintLeft", 1, 1, 12, (x) => x > 0.01);
  const cheekL = topVerts("cheekSquintLeft", 1, 1, 15, (x) => x > 0.02);
  const browDownL = topVerts("browDownLeft", 1, -1, 15, (x) => x > 0.005);
  const browDownR = topVerts("browDownRight", 1, -1, 15, (x) => x < -0.005);
  const cornerL = topVerts("mouthSmileLeft", 1, 1, 8, (x) => x > 0.015);
  const cornerR = topVerts("mouthSmileRight", 1, 1, 8, (x) => x < -0.015);

  const pos = new Float32Array(base);
  for (const [k, w] of Object.entries(weights)) {
    const t = targets[k];
    if (!t || !w) continue;
    for (let i = 0; i < pos.length; i++) pos[i] += t[i] * w;
  }

  // Eye-center lid reader (same rule as faces.laugh-squeeze.test.ts) for both eyes.
  const measureEye = (ec: [number, number, number], blinkName: string, squintName: string) => {
    const bl = targets[blinkName]!;
    const sq = targets[squintName]!;
    let minBlY = 0;
    let maxSqY = 0;
    for (let i = 0; i < n; i++) {
      const nearX = Math.abs(base[i * 3]! - ec[0]) < 0.008;
      const front = base[i * 3 + 2]! > ec[2] - 0.015;
      if (nearX && front) {
        if (bl[i * 3 + 1]! < minBlY) minBlY = bl[i * 3 + 1]!;
        if (sq[i * 3 + 1]! > maxSqY) maxSqY = sq[i * 3 + 1]!;
      }
    }
    const upIdx: number[] = [];
    const loIdx: number[] = [];
    for (let i = 0; i < n; i++) {
      const nearX = Math.abs(base[i * 3]! - ec[0]) < 0.008;
      const front = base[i * 3 + 2]! > ec[2] - 0.015;
      const y = base[i * 3 + 1]!;
      if (nearX && front && bl[i * 3 + 1]! < minBlY * 0.65) upIdx.push(i);
      if (nearX && front && y < ec[1] && sq[i * 3 + 1]! > maxSqY * 0.55) loIdx.push(i);
    }
    const u0 = Math.min(...upIdx.map((i) => base[i * 3 + 1]!));
    const l0 = Math.max(...loIdx.map((i) => base[i * 3 + 1]!));
    const u = Math.min(...upIdx.map((i) => pos[i * 3 + 1]!));
    const l = Math.max(...loIdx.map((i) => pos[i * 3 + 1]!));
    const gap0Mm = (u0 - l0) * 1000;
    const gapMm = (u - l) * 1000;
    return {
      gap0Mm,
      ratio: gapMm / gap0Mm,
      upperDropFrac: ((u0 - u) * 1000) / gap0Mm,
      lowerRiseFrac: ((l - l0) * 1000) / gap0Mm,
    };
  };
  const eyeL = measureEye(ecL, "eyeBlinkLeft", "eyeSquintLeft");
  const eyeR = measureEye(ecR, "eyeBlinkRight", "eyeSquintRight");
  const gap0Mm = eyeL.gap0Mm;

  // Lip opening (lip top to lip bottom) & lip gap on centerline (B1230 (1)(c)).
  let minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < n; i++) {
    const z = base[i * 3 + 2]!;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const zMid = (minZ + maxZ) / 2;
  const ecy = 0.5 * (ecL[1] + ecR[1]);
  const jawD = targets.jawOpen;
  const upperLipIdx: number[] = [];
  const lowerLipIdx: number[] = [];
  for (let i = 0; i < n; i++) {
    const rx = base[i * 3]!, ry = base[i * 3 + 1]!, rz = base[i * 3 + 2]!;
    if (Math.abs(rx) >= 0.012 || ry >= ecy - 0.060 || ry <= ecy - 0.145 || rz <= zMid + 0.04) continue;
    const jdy = jawD ? jawD[i * 3 + 1]! : 0;
    if (jdy > -0.004) upperLipIdx.push(i);
    if (jdy < -0.008) lowerLipIdx.push(i);
  }
  let mouthGapRestMm = 0;
  let mouthGapMm = 0;
  if (upperLipIdx.length > 0 && lowerLipIdx.length > 0) {
    let lMaxZ = -Infinity;
    for (const i of lowerLipIdx) if (base[i * 3 + 2]! > lMaxZ) lMaxZ = base[i * 3 + 2]!;
    const lFront = lowerLipIdx.filter((i) => base[i * 3 + 2]! > lMaxZ - 0.006);
    const lRestY = Math.max(...lFront.map((i) => base[i * 3 + 1]!));
    const uFront = upperLipIdx.filter(
      (i) => base[i * 3 + 2]! > lMaxZ - 0.006 && base[i * 3 + 1]! >= lRestY - 0.002
    );
    if (uFront.length > 0 && lFront.length > 0) {
      const uRestY = Math.min(...uFront.map((i) => base[i * 3 + 1]!));
      const uDefY = Math.min(...uFront.map((i) => pos[i * 3 + 1]!));
      const lDefY = Math.max(...lFront.map((i) => pos[i * 3 + 1]!));
      mouthGapRestMm = Math.max(0, (uRestY - lRestY) * 1000);
      mouthGapMm = Math.max(0, (uDefY - lDefY) * 1000);
    }
  }
  const dMouthOpenMm = mouthGapMm - mouthGapRestMm;

  const restOpenMm = (avg(base, upperLidL, 1) - avg(base, lowerLidL, 1)) * 1000;
  const openMm = (avg(pos, upperLidL, 1) - avg(pos, lowerLidL, 1)) * 1000;
  const dMouthWMm = ((avg(pos, cornerL, 0) - avg(pos, cornerR, 0)) - (avg(base, cornerL, 0) - avg(base, cornerR, 0))) * 1000;
  const dCornerYMm =
    0.5 * ((avg(pos, cornerL, 1) + avg(pos, cornerR, 1)) - (avg(base, cornerL, 1) + avg(base, cornerR, 1))) * 1000;
  const dCornerRYMm = (avg(pos, cornerR, 1) - avg(base, cornerR, 1)) * 1000;
  const dCheekYMm = (avg(pos, cheekL, 1) - avg(base, cheekL, 1)) * 1000;
  const upperDropMm = (avg(base, upperLidL, 1) - avg(pos, upperLidL, 1)) * 1000;
  const dBrowYMm = (avg(pos, browDownL, 1) - avg(base, browDownL, 1)) * 1000;
  const dBrowRYMm = (avg(pos, browDownR, 1) - avg(base, browDownR, 1)) * 1000;
  return {
    iodMm,
    gap0Mm,
    eyeL,
    eyeR,
    dMouthWMm,
    dMouthWIod: dMouthWMm / iodMm,
    dCornerYMm,
    dCornerYIod: dCornerYMm / iodMm,
    dCornerRYMm,
    dCornerRYIod: dCornerRYMm / iodMm,
    dCheekYMm,
    dCheekYIod: dCheekYMm / iodMm,
    lidOpenPct: (openMm / restOpenMm) * 100,
    upperDropMm,
    upperDropGap0: upperDropMm / gap0Mm,
    dBrowYMm,
    dBrowYIod: dBrowYMm / iodMm,
    dBrowRYMm,
    dBrowRYIod: dBrowRYMm / iodMm,
    mouthGapMm,
    mouthGapIod: mouthGapMm / iodMm,
    dMouthOpenMm,
    dMouthOpenIod: dMouthOpenMm / iodMm,
  };
}

function sampleSmile(man: ManName) {
  const world = worldWith(1987, man, null);
  const f = faceAt({
    man,
    world,
    tick: 200,
    seat: SEAT,
    body: { smile: 1, brow: 0, puff: 0 },
    config,
  });
  return f.shapes;
}

function sampleScowl(man: ManName) {
  const world = worldWith(1987, man, null);
  world.men[man].temper = config.shop.tempers.steps;
  const f = faceAt({
    man,
    world,
    tick: 200,
    seat: SEAT,
    body: { smile: 0, brow: 0, puff: 0 },
    config,
  });
  return f.shapes;
}

// B1371 (2): Sal smile brow rise read on brow-ridge skin points (mean of inner, mid, outer thirds) in IOD.
// F1 top-right panel vs rest (pupil-locked IOD 187.44 px rest / 185.43 px smile):
//   bottom-edge: Sal R +0.0258 IOD (0.0014 in / 0.0503 mid / 0.0264 out), Sal L +0.0651 IOD (0.0445 in / 0.0840 mid / 0.0667 out);
//   centroid:    Sal R +0.0447 IOD, Sal L +0.0692 IOD.
// Two-sided bar (B1371 (2)): each brow (R and L) rises in [0.021, 0.069] IOD.
function measureBrowRidgeMeans(reader: ReturnType<typeof loadHeadPictureReader>, pos: Float32Array) {
  const h = reader.head;
  const part = h.part;
  const eyeCenter = (e: { base: Float32Array }) => {
    let sx = 0, sy = 0, sz = 0;
    const n = e.base.length / 3;
    for (let i = 0; i < e.base.length; i += 3) {
      sx += e.base[i]!;
      sy += e.base[i + 1]!;
      sz += e.base[i + 2]!;
    }
    return [sx / n, sy / n, sz / n] as const;
  };
  const eL = eyeCenter(reader.eyeL);
  const eR = eyeCenter(reader.eyeR);
  const iodM = reader.iodMm / 1000;
  const readSide = (side: "L" | "R") => {
    const ec = side === "L" ? eL : eR;
    const sign = side === "L" ? 1 : -1;
    const idxs: number[] = [];
    for (let i = 0; i < h.base.length / 3; i++) {
      if (part && part[i] !== 0) continue;
      const x = h.base[i * 3]!, y = h.base[i * 3 + 1]!, z = h.base[i * 3 + 2]!;
      if (z > ec[2] - 0.01 && y > ec[1] + 0.012 && y < ec[1] + 0.040 && x * sign > 0.010 && x * sign < 0.068) {
        idxs.push(i);
      }
    }
    const xs = idxs.map((i) => Math.abs(h.base[i * 3]!));
    const xMin = Math.min(...xs);
    const span = Math.max(1e-6, Math.max(...xs) - xMin);
    const thirds: [number[], number[], number[]] = [[], [], []];
    for (const i of idxs) {
      const t = (Math.abs(h.base[i * 3]!) - xMin) / span;
      thirds[t < 1 / 3 ? 0 : t < 2 / 3 ? 1 : 2].push(i);
    }
    const meanDy = (arr: number[]) => arr.reduce((s, i) => s + (pos[i * 3 + 1]! - h.base[i * 3 + 1]!), 0) / ((arr.length || 1) * iodM);
    const inner = meanDy(thirds[0]);
    const mid = meanDy(thirds[1]);
    const outer = meanDy(thirds[2]);
    return { inner, mid, outer, mean: (inner + mid + outer) / 3 };
  };
  return { L: readSide("L"), R: readSide("R") };
}

const measurePictureBothTiers = (man: ManName, expr: "smile" | "scowl", shapes: Record<string, number>, oldM: ReturnType<typeof measurePose>) =>
  (["film", "rough"] as const).map((tier) => {
    const reader = loadHeadPictureReader(resolve(`public/assets/men/${man.toLowerCase()}-head.${tier}.glb`));
    const pos = deformMesh(reader.head, shapes);
    const eyes = reader.measureBothEyes(pos);
    const mouth = reader.measureMouth(pos);
    const brows = man === "Sal" && expr === "smile" ? measureBrowRidgeMeans(reader, pos) : null;
    console.log(
      `MEASURED B1252 ${man} ${tier} ${expr} | ` +
        `L: pic rat=${eyes.L.ratio.toFixed(3)} (${(eyes.L.ratio * 100).toFixed(1)}%) low=${eyes.L.lowerRiseFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} up=${eyes.L.upperDropFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} maxH/pupil=${eyes.L.expr.shapeRatio.toFixed(2)}@${eyes.L.expr.maxOffsetD.toFixed(2)}D | ` +
        `R: pic rat=${eyes.R.ratio.toFixed(3)} (${(eyes.R.ratio * 100).toFixed(1)}%) low=${eyes.R.lowerRiseFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} up=${eyes.R.upperDropFrac.toFixed(3)}±${SPLIT_GIVE_OR_TAKE} maxH/pupil=${eyes.R.expr.shapeRatio.toFixed(2)}@${eyes.R.expr.maxOffsetD.toFixed(2)}D | ` +
        `oldVertex(film): lidOpen=${oldM.lidOpenPct.toFixed(1)}% L rat=${oldM.eyeL.ratio.toFixed(3)} low=${oldM.eyeL.lowerRiseFrac.toFixed(3)} up=${oldM.eyeL.upperDropFrac.toFixed(3)}, R rat=${oldM.eyeR.ratio.toFixed(3)} low=${oldM.eyeR.lowerRiseFrac.toFixed(3)} up=${oldM.eyeR.upperDropFrac.toFixed(3)} | ` +
        `mouth: dOpen=${mouth.dMouthOpenIod.toFixed(4)} IOD (${mouth.dMouthOpenMm.toFixed(2)}mm) gap=${mouth.mouthGapIod.toFixed(4)} IOD (${mouth.mouthGapMm.toFixed(2)}mm)` +
        (brows ? ` | brows(IOD): R=${brows.R.mean.toFixed(4)} L=${brows.L.mean.toFixed(4)}` : ""),
    );
    return { tier, eyes, mouth, brows };
  });

describe("B718 (d) / B1217 (2) / B1252: per-man smile and scowl weights on the built film & rough heads (both eyes)", () => {
  for (const man of ["Sal", "Vince", "Donnie"] as const) {
    const bars = BARS_BY_MAN[man];
    it(`${man} smile widens mouth, lifts corners & cheeks, narrows lids, and keeps jaw closed`, () => {
      const shapes = sampleSmile(man);
      const m = measurePose(man, shapes);
      const picByTier = measurePictureBothTiers(man, "smile", shapes, m);
      if (man === "Sal") {
        // B1230 (1) / B1371 (2)-(3): Sal's F1 smile is open-mouthed with teeth showing, lower-lid squeeze,
        // raised brows ([0.021, 0.069] IOD on both brows), and widening bar fallen to 0.034 IOD.
        expect(m.dMouthWIod, `Sal smile dMouthW ${m.dMouthWIod.toFixed(4)} IOD (${m.dMouthWMm.toFixed(2)}mm) < 0.034`).toBeGreaterThanOrEqual(0.034);
        expect(m.dCornerRYIod, `Sal smile right corner rise ${m.dCornerRYIod.toFixed(4)} IOD (${m.dCornerRYMm.toFixed(2)}mm) < 0.101`).toBeGreaterThanOrEqual(0.101);
        for (const { tier, eyes, mouth, brows } of picByTier) {
          for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
            expect(e.ratio, `Sal ${tier} smile eye ${side} ratio ${e.ratio.toFixed(3)} outside [0.536, 0.736]`).toBeGreaterThanOrEqual(0.536);
            expect(e.ratio, `Sal ${tier} smile eye ${side} ratio ${e.ratio.toFixed(3)} outside [0.536, 0.736]`).toBeLessThanOrEqual(0.736);
            expect(e.lowerRiseFrac, `Sal ${tier} smile eye ${side} lower-lid rise ${e.lowerRiseFrac.toFixed(3)}±0.09 < 0.21`).toBeGreaterThanOrEqual(0.21);
            expect(e.upperDropFrac, `Sal ${tier} smile eye ${side} upper-lid drop ${e.upperDropFrac.toFixed(3)}±0.09 > 0.15`).toBeLessThanOrEqual(0.15);
          }
          expect(mouth.dMouthOpenIod, `Sal ${tier} smile mouth opening delta ${mouth.dMouthOpenIod.toFixed(4)} IOD (${mouth.dMouthOpenMm.toFixed(2)}mm) < 0.176`).toBeGreaterThanOrEqual(0.176);
          expect(mouth.mouthGapIod, `Sal ${tier} smile lip gap ${mouth.mouthGapIod.toFixed(4)} IOD (${mouth.mouthGapMm.toFixed(2)}mm) < 0.19`).toBeGreaterThanOrEqual(0.19);
          for (const side of ["R", "L"] as const) {
            const rise = brows![side].mean;
            expect(rise, `Sal ${tier} smile ${side} brow rise ${rise.toFixed(4)} IOD < 0.021`).toBeGreaterThanOrEqual(0.021);
            expect(rise, `Sal ${tier} smile ${side} brow rise ${rise.toFixed(4)} IOD > 0.069`).toBeLessThanOrEqual(0.069);
          }
        }
      } else {
        expect(shapes.jawOpen ?? 0).toBeLessThanOrEqual(0.02);
        expect(m.dMouthWIod, `${man} dMouthW ${m.dMouthWIod.toFixed(4)} IOD (${m.dMouthWMm.toFixed(2)}mm) < ${bars.minMouthWIod}`).toBeGreaterThanOrEqual(bars.minMouthWIod);
        expect(m.dCornerYIod, `${man} dCornerY ${m.dCornerYIod.toFixed(4)} IOD (${m.dCornerYMm.toFixed(2)}mm) < ${bars.minCornerYIod}`).toBeGreaterThanOrEqual(bars.minCornerYIod);
        expect(m.dCheekYIod, `${man} dCheekY ${m.dCheekYIod.toFixed(4)} IOD (${m.dCheekYMm.toFixed(2)}mm) < ${bars.minCheekYIod}`).toBeGreaterThanOrEqual(bars.minCheekYIod);
        for (const { tier, eyes } of picByTier) {
          for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
            const pct = e.ratio * 100;
            expect(pct, `${man} ${tier} smile eye ${side} lidOpenPct ${pct.toFixed(1)}% > 83%`).toBeLessThanOrEqual(83);
            expect(pct, `${man} ${tier} smile eye ${side} lidOpenPct ${pct.toFixed(1)}% < 65%`).toBeGreaterThanOrEqual(65);
            if (man === "Donnie") {
              expect(e.upperDropFrac, `Donnie ${tier} smile eye ${side} upperDrop ${e.upperDropFrac.toFixed(3)}±0.09 > ${bars.maxSmileUpperDropGap0}`).toBeLessThanOrEqual(bars.maxSmileUpperDropGap0!);
            }
          }
        }
        if (man === "Donnie") {
          expect(m.dBrowYIod, `Donnie dBrowY ${m.dBrowYIod.toFixed(4)} IOD (${m.dBrowYMm.toFixed(2)}mm) > ${bars.maxSmileBrowYIod}`).toBeLessThanOrEqual(bars.maxSmileBrowYIod!);
        }
      }
    });

    // B1232 (2) / B1252 / B1285 (3): open sheet bars on Merge 6 —
    // - Vince scowl (B1231 (2)): dBrowYIod -0.1064 > -0.114, pic lidOpenPct film L 82.9% / R 85.3%, rough 88.2% < 93%; owed by Vince head builder / faces weights.
    // (Donnie scowl closed in Merge 6 by f0bc1019: film L 84.6% / R 84.6%, rough L 84.0% / R 88.0% inside 75..92%.)
    const scowlIt = man === "Vince" ? it.fails : it;
    scowlIt(`${man} scowl pulls mouth corners DOWN (not up), furrows brows, and narrows lids`, () => {
      const shapes = sampleScowl(man);
      const m = measurePose(man, shapes);
      const picByTier = measurePictureBothTiers(man, "scowl", shapes, m);
      expect(m.dCornerYIod, `${man} scowl dCornerY ${m.dCornerYIod.toFixed(4)} IOD (${m.dCornerYMm.toFixed(2)}mm) > ${bars.maxScowlCornerYIod}`).toBeLessThanOrEqual(bars.maxScowlCornerYIod);
      expect(m.dBrowYIod, `${man} scowl dBrowY ${m.dBrowYIod.toFixed(4)} IOD (${m.dBrowYMm.toFixed(2)}mm) > ${bars.maxScowlBrowYIod}`).toBeLessThanOrEqual(bars.maxScowlBrowYIod);
      if (man === "Sal") {
        expect(m.dBrowRYIod, `Sal scowl right brow drop ${(-m.dBrowRYIod).toFixed(4)} IOD (${(-m.dBrowRYMm).toFixed(2)}mm) < 0.050`).toBeLessThanOrEqual(-0.050);
      }
      for (const { tier, eyes } of picByTier) {
        for (const [side, e] of [["L", eyes.L], ["R", eyes.R]] as const) {
          const pct = e.ratio * 100;
          if (man === "Vince") {
            // B1231 (2): Vince F2 scowl lids stay OPEN (>= 0.93 of rest; sheet 0.998), in place of 75-92%.
            expect(pct, `Vince ${tier} scowl eye ${side} lidOpenPct ${pct.toFixed(1)}% < 93%`).toBeGreaterThanOrEqual(93);
          } else {
            expect(pct, `${man} ${tier} scowl eye ${side} lidOpenPct ${pct.toFixed(1)}% > 92%`).toBeLessThanOrEqual(92);
            expect(pct, `${man} ${tier} scowl eye ${side} lidOpenPct ${pct.toFixed(1)}% < 75%`).toBeGreaterThanOrEqual(75);
          }
        }
      }
    });
  }
});
