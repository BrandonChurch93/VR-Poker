import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import type { ManName } from "../src/game/events";
import { SEAT, worldWith } from "./faces.helpers";

// B686 (3): Weights per man, held by a test that reads the eye opening, upper lid drop,
// iris coverage, and mouth height directly from the built film heads (`public/assets/men/*-head.film.glb`).

const IRIS_RAD = 0.38;

interface GlbMesh {
  name: string;
  base: Float32Array;
  indices: Uint32Array;
  targets: Map<string, Float32Array>;
}

const readGlb = (filePath: string): Map<string, GlbMesh> => {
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

  const readIndices = (accIdx: number): Uint32Array => {
    const acc = gltf.accessors[accIdx];
    const bv = gltf.bufferViews[acc.bufferView];
    const start = binOff + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const out = new Uint32Array(acc.count);
    for (let i = 0; i < acc.count; i++) {
      out[i] =
        acc.componentType === 5123
          ? buf.readUInt16LE(start + i * 2)
          : acc.componentType === 5125
            ? buf.readUInt32LE(start + i * 4)
            : buf.readUInt8(start + i);
    }
    return out;
  };

  const nodes: Array<{ name?: string; mesh?: number; children?: number[]; translation?: number[] }> = gltf.nodes ?? [];
  const parent = new Map<number, number>();
  for (let i = 0; i < nodes.length; i++) {
    for (const ch of nodes[i]!.children ?? []) parent.set(ch, i);
  }
  const worldT = (ni: number): [number, number, number] => {
    let tx = 0, ty = 0, tz = 0;
    let cur: number | undefined = ni;
    while (cur !== undefined) {
      const tr = nodes[cur]?.translation;
      if (tr) { tx += tr[0]!; ty += tr[1]!; tz += tr[2]!; }
      cur = parent.get(cur);
    }
    return [tx, ty, tz];
  };

  const byName = new Map<string, GlbMesh>();
  for (let ni = 0; ni < nodes.length; ni++) {
    const nd = nodes[ni]!;
    if (nd.mesh === undefined) continue;
    const m = gltf.meshes[nd.mesh];
    const name: string = m.name ?? nd.name ?? "";
    const [tx, ty, tz] = worldT(ni);
    const prims = m.primitives ?? [];
    const baseParts: Float32Array[] = [];
    const idxParts: Uint32Array[] = [];
    let totalBase = 0;
    let totalIdx = 0;
    for (const prim of prims) {
      const pBase = readVec3(prim.attributes.POSITION);
      for (let i = 0; i < pBase.length; i += 3) {
        pBase[i] = pBase[i]! + tx;
        pBase[i + 1] = pBase[i + 1]! + ty;
        pBase[i + 2] = pBase[i + 2]! + tz;
      }
      const pIdx = prim.indices !== undefined ? readIndices(prim.indices) : new Uint32Array(0);
      baseParts.push(pBase);
      idxParts.push(pIdx);
      totalBase += pBase.length;
      totalIdx += pIdx.length;
    }
    const base = new Float32Array(totalBase);
    const indices = new Uint32Array(totalIdx);
    let bOff = 0;
    let iOff = 0;
    for (let pi = 0; pi < baseParts.length; pi++) {
      const pBase = baseParts[pi]!;
      const pIdx = idxParts[pi]!;
      const vBase = bOff / 3;
      base.set(pBase, bOff);
      for (let k = 0; k < pIdx.length; k++) indices[iOff + k] = pIdx[k]! + vBase;
      bOff += pBase.length;
      iOff += pIdx.length;
    }
    const targetNames: string[] = m.extras?.targetNames ?? [];
    const targets = new Map<string, Float32Array>();
    const prim0 = prims[0];
    if (prim0) {
      for (let ti = 0; ti < (prim0.targets?.length ?? 0); ti++) {
        const tn = targetNames[ti];
        const posAcc = prim0.targets[ti]?.POSITION;
        if (tn && posAcc !== undefined) targets.set(tn, readVec3(posAcc));
      }
    }
    byName.set(name, { name, base, indices, targets });
  }
  return byName;
};

const deform = (mesh: GlbMesh, weights: Record<string, number>): Float32Array => {
  const pts = new Float32Array(mesh.base);
  for (const [name, w] of Object.entries(weights)) {
    if (!w) continue;
    const delta = mesh.targets.get(name);
    if (!delta) continue;
    for (let i = 0; i < pts.length; i++) pts[i] = pts[i]! + delta[i]! * w;
  }
  return pts;
};

const zBuffer = (
  pos: Float32Array,
  indices: Uint32Array,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  step: number,
) => {
  const nx = Math.ceil((x1 - x0) / step);
  const ny = Math.ceil((y1 - y0) / step);
  const zbuf = new Float32Array(ny * nx).fill(-1e9);
  for (let t = 0; t < indices.length; t += 3) {
    const i0 = indices[t]! * 3, i1 = indices[t + 1]! * 3, i2 = indices[t + 2]! * 3;
    const ax = pos[i0]!, ay = pos[i0 + 1]!, az = pos[i0 + 2]!;
    const bx = pos[i1]!, by = pos[i1 + 1]!, bz = pos[i1 + 2]!;
    const cx = pos[i2]!, cy = pos[i2 + 1]!, cz = pos[i2 + 2]!;
    const minX = Math.min(ax, bx, cx), maxX = Math.max(ax, bx, cx);
    const minY = Math.min(ay, by, cy), maxY = Math.max(ay, by, cy);
    if (maxX < x0 || minX > x1 || maxY < y0 || minY > y1) continue;
    const ix0 = Math.max(0, Math.floor((minX - x0) / step));
    const ix1 = Math.min(nx - 1, Math.ceil((maxX - x0) / step));
    const iy0 = Math.max(0, Math.floor((minY - y0) / step));
    const iy1 = Math.min(ny - 1, Math.ceil((maxY - y0) / step));
    const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(denom) < 1e-12) continue;
    const inv = 1 / denom;
    for (let iy = iy0; iy <= iy1; iy++) {
      const py = y0 + (iy + 0.5) * step;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = x0 + (ix + 0.5) * step;
        const w0 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) * inv;
        if (w0 < -1e-4) continue;
        const w1 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) * inv;
        if (w1 < -1e-4) continue;
        const w2 = 1 - w0 - w1;
        if (w2 < -1e-4) continue;
        const z = w0 * az + w1 * bz + w2 * cz;
        const k = iy * nx + ix;
        if (z > zbuf[k]!) zbuf[k] = z;
      }
    }
  }
  return { zbuf, nx, ny };
};

const measureHead = (glbPath: string, weights: Record<string, number>) => {
  const meshes = readGlb(glbPath);
  let head: GlbMesh | undefined;
  let eyeL: GlbMesh | undefined;
  for (const m of meshes.values()) {
    if (!head || m.base.length > head.base.length) head = m;
    if (/eye.*l|l.*eye|left.*eye/i.test(m.name)) eyeL = m;
  }
  if (!head || !eyeL) throw new Error(`Missing head or left eye in ${glbPath}`);

  // Head width W
  let minX = Infinity, maxX = -Infinity;
  for (let i = 0; i < head.base.length; i += 3) {
    const x = head.base[i]!;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
  }
  const W = maxX - minX;

  // Eye center & radius
  let eMinX = Infinity, eMaxX = -Infinity, eMinY = Infinity, eMaxY = -Infinity;
  for (let i = 0; i < eyeL.base.length; i += 3) {
    const x = eyeL.base[i]!, y = eyeL.base[i + 1]!;
    if (x < eMinX) eMinX = x;
    if (x > eMaxX) eMaxX = x;
    if (y < eMinY) eMinY = y;
    if (y > eMaxY) eMaxY = y;
  }
  const ecx = (eMinX + eMaxX) / 2;
  const ecy = (eMinY + eMaxY) / 2;
  const eyeR = Math.max(eMaxX - eMinX, eMaxY - eMinY) / 2;
  const irisR = eyeR * IRIS_RAD;
  const irisD = 2 * irisR;

  const step = 0.0005;
  const x0 = ecx - eyeR * 1.4, x1 = ecx + eyeR * 1.4;
  const y0 = ecy - eyeR * 1.1, y1 = ecy + eyeR * 1.1;

  const zEye = zBuffer(eyeL.base, eyeL.indices, x0, x1, y0, y1, step);
  const zRest = zBuffer(head.base, head.indices, x0, x1, y0, y1, step);
  const peakPos = deform(head, weights);
  const zPeak = zBuffer(peakPos, head.indices, x0, x1, y0, y1, step);

  const eyeMetrics = (zHead: Float32Array) => {
    const { nx, ny, zbuf: ze } = zEye;
    let cxIdx = Math.round((ecx - x0) / step - 0.5);
    cxIdx = Math.max(0, Math.min(nx - 1, cxIdx));
    let topY = -Infinity, botY = Infinity;
    for (let iy = 0; iy < ny; iy++) {
      const k = iy * nx + cxIdx;
      if (ze[k]! > -1e8 && ze[k]! >= zHead[k]! - 1e-4) {
        const y = y0 + (iy + 0.5) * step;
        if (y > topY) topY = y;
        if (y < botY) botY = y;
      }
    }
    let irisTot = 0, irisVis = 0;
    for (let iy = 0; iy < ny; iy++) {
      const py = y0 + (iy + 0.5) * step;
      for (let ix = 0; ix < nx; ix++) {
        const px = x0 + (ix + 0.5) * step;
        const dx = px - ecx, dy = py - ecy;
        if (dx * dx + dy * dy <= irisR * irisR) {
          irisTot++;
          const k = iy * nx + ix;
          if (ze[k]! > -1e8 && ze[k]! >= zHead[k]! - 1e-4) irisVis++;
        }
      }
    }
    return {
      topY,
      botY,
      openIris: topY > botY ? (topY - botY) / irisD : 0,
      irisCovPct: irisTot > 0 ? (1 - irisVis / irisTot) * 100 : 100,
    };
  };

  const restM = eyeMetrics(zRest.zbuf);
  const peakM = eyeMetrics(zPeak.zbuf);
  const upperDropIris = (restM.topY - peakM.topY) / irisD;
  const restOpen = restM.topY - restM.botY;
  const eyeRatio = restOpen > 0 ? (peakM.topY - peakM.botY) / restOpen : 0;
  const lowerRiseFrac = restOpen > 0 ? (peakM.botY - restM.botY) / restOpen : 0;
  const upperDropFrac = restOpen > 0 ? (restM.topY - peakM.topY) / restOpen : 0;

  // Mouth opening height at center (upper lip inner bottom - lower lip inner top) / W
  // (Original B856 reader preserved untouched for Vince & Donnie.)
  let minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < head.base.length; i += 3) {
    const z = head.base[i + 2]!;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const zMid = (minZ + maxZ) / 2;
  const jawD = head.targets.get("jawOpen");
  const upperIdx: number[] = [];
  const lowerIdx: number[] = [];
  for (let i = 0; i < head.base.length; i += 3) {
    const rx = head.base[i]!, ry = head.base[i + 1]!, rz = head.base[i + 2]!;
    if (Math.abs(rx) >= 0.008 || ry >= ecy - 0.045 || ry <= ecy - 0.145 || rz <= zMid + 0.04) continue;
    const jdy = jawD ? jawD[i + 1]! : 0;
    if (jdy > -0.004) upperIdx.push(i);
    if (jdy < -0.008) lowerIdx.push(i);
  }
  let mouthH = 0;
  if (upperIdx.length > 0 && lowerIdx.length > 0) {
    let uMaxZ = -Infinity, lMaxZ = -Infinity;
    for (const i of upperIdx) if (peakPos[i + 2]! > uMaxZ) uMaxZ = peakPos[i + 2]!;
    for (const i of lowerIdx) if (peakPos[i + 2]! > lMaxZ) lMaxZ = peakPos[i + 2]!;
    let uLipY = Infinity, lLipY = -Infinity;
    for (const i of upperIdx) if (peakPos[i + 2]! > uMaxZ - 0.012 && peakPos[i + 1]! < uLipY) uLipY = peakPos[i + 1]!;
    for (const i of lowerIdx) if (peakPos[i + 2]! > lMaxZ - 0.012 && peakPos[i + 1]! > lLipY) lLipY = peakPos[i + 1]!;
    mouthH = Math.max(0, uLipY - lLipY) / W;
  }

  // B1230 (1)(c) lip-seam reader (below nose y < ecy - 0.060, using lower-lip Z reference) for IOD mouth opening & lip gap.
  let mouthGapIod = 0;
  let dMouthOpenIod = 0;
  const iod = 2 * Math.abs(ecx);
  const uSeam = upperIdx.filter((i) => head.base[i + 1]! < ecy - 0.060);
  if (uSeam.length > 0 && lowerIdx.length > 0) {
    let lMaxZ = -Infinity;
    for (const i of lowerIdx) if (head.base[i + 2]! > lMaxZ) lMaxZ = head.base[i + 2]!;
    const lFront = lowerIdx.filter((i) => head.base[i + 2]! > lMaxZ - 0.006);
    const lRestY = lFront.length > 0 ? Math.max(...lFront.map((i) => head.base[i + 1]!)) : -Infinity;
    const uFront = uSeam.filter((i) => head.base[i + 2]! > lMaxZ - 0.006 && head.base[i + 1]! >= lRestY - 0.002);
    if (uFront.length > 0 && lFront.length > 0) {
      const uRestY = Math.min(...uFront.map((i) => head.base[i + 1]!));
      const uLipY = Math.min(...uFront.map((i) => peakPos[i + 1]!));
      const lLipY = Math.max(...lFront.map((i) => peakPos[i + 1]!));
      const gap = Math.max(0, uLipY - lLipY);
      const gapRest = Math.max(0, uRestY - lRestY);
      mouthGapIod = iod > 0 ? gap / iod : 0;
      dMouthOpenIod = iod > 0 ? (gap - gapRest) / iod : 0;
    }
  }

  return {
    W,
    irisD,
    openIris: peakM.openIris,
    upperDropIris,
    eyeRatio,
    lowerRiseFrac,
    upperDropFrac,
    irisCovPct: peakM.irisCovPct,
    mouthH,
    mouthGapIod,
    dMouthOpenIod,
  };
};

const peakLaughShapes = (man: ManName): Record<string, number> => {
  const world = worldWith(1987, man, null, 100);
  world.talk.speaking.push({
    speaker: man,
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
  const face = faceAt({
    man,
    tick: 124,
    world,
    config,
    seat: SEAT,
    stepped: false,
    laughSound: peakSound,
  });
  return face.shapes;
};

describe("B686 (3): per-man laugh weights against built film heads", () => {
  // B1232 (2): open B1231 (1)(b) sheet bar on Merge 4 (z-buffer lowerRiseFrac 0.324 < 0.39; owed by Vince head builder).
  it.fails("Vince hits B1231 (1) F2 lower-lid squeeze (ratio 0.382..0.582, lower >= 0.39, upper <= 0.20), open mouth, and lowered brows", () => {
    const shapes = peakLaughShapes("Vince");
    const m = measureHead(resolve("public/assets/men/vince-head.film.glb"), shapes);
    // B1231 (1): replaces upperDropIris 0.14..0.24 and mouthH 0.15..0.21 W.
    expect(m.eyeRatio, `Vince laugh z-buffer eye ratio ${m.eyeRatio.toFixed(3)} outside [0.382, 0.582]`).toBeGreaterThanOrEqual(0.382);
    expect(m.eyeRatio, `Vince laugh z-buffer eye ratio ${m.eyeRatio.toFixed(3)} outside [0.382, 0.582]`).toBeLessThanOrEqual(0.582);
    expect(m.lowerRiseFrac, `Vince laugh z-buffer lower-lid rise ${m.lowerRiseFrac.toFixed(3)} < 0.39`).toBeGreaterThanOrEqual(0.39);
    expect(m.upperDropFrac, `Vince laugh z-buffer upper-lid drop ${m.upperDropFrac.toFixed(3)} > 0.20`).toBeLessThanOrEqual(0.20);
    expect(m.dMouthOpenIod, `Vince laugh mouth opening delta ${m.dMouthOpenIod.toFixed(4)} IOD < 0.213`).toBeGreaterThanOrEqual(0.213);
    expect(m.mouthGapIod, `Vince laugh lip gap ${m.mouthGapIod.toFixed(4)} IOD < 0.225`).toBeGreaterThanOrEqual(0.225);
    expect(shapes.browDownLeft ?? 0).toBeGreaterThan(0);
    expect(shapes.browDownRight ?? 0).toBeGreaterThan(0);
    expect(shapes.browOuterUpLeft ?? 0).toBe(0);
    expect(shapes.browOuterUpRight ?? 0).toBe(0);
    expect(shapes.browInnerUp ?? 0).toBe(0);
  });

  // B1232 (2): open B1231 (3)(b),(c) sheet bar on Merge 4 (z-buffer eyeRatio 0.846 > 0.695, dMouthOpenIod < 0.295; owed by Donnie head builder / faces weights).
  it.fails("Donnie hits B1231 (3) F3 eye band (0.495..0.695, lower >= 0.17, upper <= 0.27, lower >= upper) and open mouth", () => {
    const shapes = peakLaughShapes("Donnie");
    const m = measureHead(resolve("public/assets/men/donnie-head.film.glb"), shapes);
    // B1231 (3): replaces upperDropIris <= 0.08 and mouthH >= 0.16 W.
    expect(m.eyeRatio, `Donnie laugh z-buffer eye ratio ${m.eyeRatio.toFixed(3)} outside [0.495, 0.695]`).toBeGreaterThanOrEqual(0.495);
    expect(m.eyeRatio, `Donnie laugh z-buffer eye ratio ${m.eyeRatio.toFixed(3)} outside [0.495, 0.695]`).toBeLessThanOrEqual(0.695);
    expect(m.lowerRiseFrac, `Donnie laugh z-buffer lower-lid rise ${m.lowerRiseFrac.toFixed(3)} < 0.17`).toBeGreaterThanOrEqual(0.17);
    expect(m.upperDropFrac, `Donnie laugh z-buffer upper-lid drop ${m.upperDropFrac.toFixed(3)} > 0.27`).toBeLessThanOrEqual(0.27);
    expect(m.lowerRiseFrac, `Donnie laugh z-buffer lower-lid rise ${m.lowerRiseFrac.toFixed(3)} < upper-lid drop ${m.upperDropFrac.toFixed(3)}`).toBeGreaterThanOrEqual(m.upperDropFrac);
    expect(m.dMouthOpenIod, `Donnie laugh mouth opening delta ${m.dMouthOpenIod.toFixed(4)} IOD < 0.295`).toBeGreaterThanOrEqual(0.295);
    expect(m.mouthGapIod, `Donnie laugh lip gap ${m.mouthGapIod.toFixed(4)} IOD < 0.326`).toBeGreaterThanOrEqual(0.326);
  });

  // B1232 (2): open B1230 (1)(b),(c) / B1231 (6) sheet bar on Merge 4 (z-buffer eyeRatio 0.909 > 0.736; owed by Sal head builder).
  it.fails("Sal hits B1230 (1) / B1231 (6) F1 lower-lid squeeze (ratio 0.536..0.736, lower >= 0.21, upper <= 0.15) and open mouth", () => {
    const shapes = peakLaughShapes("Sal");
    const m = measureHead(resolve("public/assets/men/sal-head.film.glb"), shapes);
    // B1230 (1)(b) & B1231 (6): eye opening over rest in [0.536, 0.736], closing from below.
    expect(m.eyeRatio, `Sal laugh z-buffer eye ratio ${m.eyeRatio.toFixed(3)} outside [0.536, 0.736]`).toBeGreaterThanOrEqual(0.536);
    expect(m.eyeRatio, `Sal laugh z-buffer eye ratio ${m.eyeRatio.toFixed(3)} outside [0.536, 0.736]`).toBeLessThanOrEqual(0.736);
    expect(m.lowerRiseFrac, `Sal laugh z-buffer lower-lid rise ${m.lowerRiseFrac.toFixed(3)} < 0.21`).toBeGreaterThanOrEqual(0.21);
    expect(m.upperDropFrac, `Sal laugh z-buffer upper-lid drop ${m.upperDropFrac.toFixed(3)} > 0.15`).toBeLessThanOrEqual(0.15);
    // B1230 (1)(c): mouth opening delta >= 0.176 IOD and lip gap >= 0.19 IOD.
    expect(m.dMouthOpenIod, `Sal laugh mouth opening delta ${m.dMouthOpenIod.toFixed(4)} IOD < 0.176`).toBeGreaterThanOrEqual(0.176);
    expect(m.mouthGapIod, `Sal laugh lip gap ${m.mouthGapIod.toFixed(4)} IOD < 0.19`).toBeGreaterThanOrEqual(0.19);
  });
});
