import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// B2611 (1) & (2): Brow-shell surface clearance against nearest forehead skin triangle
// Bar: rest inner >= 0.30 mm; all 15 motion shapes at w=1 + F1.03 f124 + D2.10 f70 inner >= 0.20 mm.
const BASE_DIR = process.env.SAL_HEAD_DIR ?? path.resolve('public/assets/men');

const SHAPES_15 = [
  'browDownLeft', 'browDownRight', 'browInnerUp', 'browOuterUpLeft', 'browOuterUpRight',
  'eyeBlinkLeft', 'eyeBlinkRight', 'eyeSquintLeft', 'eyeSquintRight',
  'cheekSquintLeft', 'cheekSquintRight', 'noseSneerLeft', 'noseSneerRight',
  'eyeWideLeft', 'eyeWideRight',
] as const;

const POSED_FRAMES: Record<string, Record<string, number>> = {
  F1_03_f124: {
    cheekSquintLeft: 0.596, cheekSquintRight: 0.596,
    eyeSquintLeft: 0.35, eyeSquintRight: 0.35,
    browOuterUpLeft: 0.384, browOuterUpRight: 0.384, browInnerUp: 0.314,
  },
  D2_10_f70: {
    browInnerUp: 0.90, browOuterUpLeft: 0.65, browOuterUpRight: 0.65,
    eyeSquintLeft: 0.35, eyeSquintRight: 0.35,
    cheekSquintLeft: 0.45, cheekSquintRight: 0.45,
  },
};

function loadGlb(filePath: string) {
  const buf = fs.readFileSync(filePath);
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString('utf8'));
  const boff = 20 + jlen;
  const blen = buf.readUInt32LE(boff);
  const bin = buf.subarray(boff + 8, boff + 8 + blen);
  return { gltf, bin };
}

function readAcc(gltf: any, bin: Buffer, idx: number): Float32Array | Uint32Array {
  const acc = gltf.accessors[idx];
  const ncomp = acc.type === 'VEC3' ? 3 : 1;
  const isFloat = acc.componentType === 5126;
  const out = isFloat ? new Float32Array(acc.count * ncomp) : new Uint32Array(acc.count * ncomp);
  const readScalar = (b: Buffer, off: number, ct: number) => {
    if (ct === 5126) return b.readFloatLE(off);
    if (ct === 5125) return b.readUInt32LE(off);
    if (ct === 5123) return b.readUInt16LE(off);
    if (ct === 5121) return b.readUInt8(off);
    throw new Error('unsupported ct ' + ct);
  };
  const bpe = (ct: number) => (ct === 5126 || ct === 5125 ? 4 : ct === 5123 ? 2 : 1);
  if (acc.bufferView !== undefined) {
    const bv = gltf.bufferViews[acc.bufferView];
    const base = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const step = bpe(acc.componentType);
    for (let i = 0; i < acc.count * ncomp; i++) out[i] = readScalar(bin, base + i * step, acc.componentType);
  }
  if (acc.sparse) {
    const sp = acc.sparse;
    const ibv = gltf.bufferViews[sp.indices.bufferView];
    const ioff = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
    const istep = bpe(sp.indices.componentType);
    const vbv = gltf.bufferViews[sp.values.bufferView];
    const voff = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
    const vstep = bpe(acc.componentType);
    for (let k = 0; k < sp.count; k++) {
      const vi = readScalar(bin, ioff + k * istep, sp.indices.componentType);
      for (let c = 0; c < ncomp; c++) {
        out[vi * ncomp + c] = readScalar(bin, voff + (k * ncomp + c) * vstep, acc.componentType);
      }
    }
  }
  return out;
}

function closestPointOnTri(
  px: number, py: number, pz: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  cx: number, cy: number, cz: number,
): [number, number, number] {
  const abx = bx - ax, aby = by - ay, abz = bz - az;
  const acx = cx - ax, acy = cy - ay, acz = cz - az;
  const apx = px - ax, apy = py - ay, apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) return [ax, ay, az];
  const bpx = px - bx, bpy = py - by, bpz = pz - bz;
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) return [bx, by, bz];
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const v = d1 / (d1 - d3);
    return [ax + v * abx, ay + v * aby, az + v * abz];
  }
  const cpx = px - cx, cpy = py - cy, cpz = pz - cz;
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) return [cx, cy, cz];
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const w = d2 / (d2 - d6);
    return [ax + w * acx, ay + w * acy, az + w * acz];
  }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const w = (d4 - d3) / ((d4 - d3) + (d5 - d6));
    return [bx + w * (cx - bx), by + w * (cy - by), bz + w * (cz - bz)];
  }
  const denom = 1 / (va + vb + vc);
  const v = vb * denom, w = vc * denom;
  return [ax + abx * v + acx * w, ay + aby * v + acy * w, az + abz * v + acz * w];
}

function measureMinInnerClearanceMm(
  posMm: Float32Array,
  innerBrowVs: number[],
  skinTris: number[],
): { minMm: number; minV: number; below030: number; below020: number } {
  const nTri = skinTris.length / 3;
  const triN = new Float32Array(nTri * 3);
  for (let t = 0; t < nTri; t++) {
    const ia = skinTris[t * 3] * 3, ib = skinTris[t * 3 + 1] * 3, ic = skinTris[t * 3 + 2] * 3;
    const ax = posMm[ia], ay = posMm[ia + 1], az = posMm[ia + 2];
    const abx = posMm[ib] - ax, aby = posMm[ib + 1] - ay, abz = posMm[ib + 2] - az;
    const acx = posMm[ic] - ax, acy = posMm[ic + 1] - ay, acz = posMm[ic + 2] - az;
    let nx = aby * acz - abz * acy;
    let ny = abz * acx - abx * acz;
    let nz = abx * acy - aby * acx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const cx = (ax + posMm[ib] + posMm[ic]) / 3;
    const cy = (ay + posMm[ib + 1] + posMm[ic + 1]) / 3;
    const cz = (az + posMm[ib + 2] + posMm[ic + 2]) / 3 + 30;
    if (nx * cx + ny * cy + nz * cz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    triN[t * 3] = nx; triN[t * 3 + 1] = ny; triN[t * 3 + 2] = nz;
  }
  let minMm = Infinity, minV = -1, below030 = 0, below020 = 0;
  for (const v of innerBrowVs) {
    const px = posMm[v * 3], py = posMm[v * 3 + 1], pz = posMm[v * 3 + 2];
    let bestD2 = Infinity, bestC = 0;
    for (let t = 0; t < nTri; t++) {
      const ia = skinTris[t * 3] * 3, ib = skinTris[t * 3 + 1] * 3, ic = skinTris[t * 3 + 2] * 3;
      const [qx, qy, qz] = closestPointOnTri(
        px, py, pz,
        posMm[ia], posMm[ia + 1], posMm[ia + 2],
        posMm[ib], posMm[ib + 1], posMm[ib + 2],
        posMm[ic], posMm[ic + 1], posMm[ic + 2],
      );
      const dx = px - qx, dy = py - qy, dz = pz - qz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestC = dx * triN[t * 3] + dy * triN[t * 3 + 1] + dz * triN[t * 3 + 2];
      }
    }
    if (bestC < minMm) { minMm = bestC; minV = v; }
    if (bestC < 0.30) below030++;
    if (bestC < 0.20) below020++;
  }
  return { minMm, minV, below030, below020 };
}

for (const tier of ['film', 'rough'] as const) {
  describe(`sal brow-shell surface clearance (${tier})`, () => {
    it('inner brow vertices stand >=0.30mm at rest and >=0.20mm across all 15 shapes and both posed frames', () => {
      const { gltf, bin } = loadGlb(path.join(BASE_DIR, `sal-head.${tier}.glb`));
      const mesh = gltf.meshes.find((m: any) => m.primitives[0].attributes._PART !== undefined);
      const prim = mesh.primitives[0];
      const posM = readAcc(gltf, bin, prim.attributes.POSITION) as Float32Array;
      const posMm = Float32Array.from(posM, (x) => x * 1000);
      const part = readAcc(gltf, bin, prim.attributes._PART) as Uint32Array;
      const indices = readAcc(gltf, bin, prim.indices) as Uint32Array;
      const n = posMm.length / 3;
      const parent = Int32Array.from({ length: n }, (_, i) => i);
      const find = (x: number) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
      for (let t = 0; t < indices.length; t += 3) {
        const ra = find(indices[t]), rb = find(indices[t + 1]), rc = find(indices[t + 2]);
        if (ra !== rb) parent[rb] = ra;
        if (ra !== rc) parent[rc] = ra;
      }
      const compCount = new Map<number, number>();
      const compSumY = new Map<number, number>();
      const compSumZ = new Map<number, number>();
      for (let i = 0; i < n; i++) {
        const r = find(i);
        compCount.set(r, (compCount.get(r) ?? 0) + 1);
        compSumY.set(r, (compSumY.get(r) ?? 0) + posMm[i * 3 + 1]);
        compSumZ.set(r, (compSumZ.get(r) ?? 0) + posMm[i * 3 + 2]);
      }
      const browRoots = new Set<number>();
      for (const [r, c] of compCount.entries()) {
        if (c >= 150 && c <= 500 && compSumY.get(r)! / c > 10 && compSumY.get(r)! / c < 35 && compSumZ.get(r)! / c > 20) {
          browRoots.add(r);
        }
      }
      const isBrow = new Uint8Array(n);
      const browVs: number[] = [];
      for (let i = 0; i < n; i++) if (browRoots.has(find(i))) { isBrow[i] = 1; browVs.push(i); }
      const edgeCnt = new Map<string, number>();
      const skinTris: number[] = [];
      for (let t = 0; t < indices.length; t += 3) {
        const a = indices[t], b = indices[t + 1], c = indices[t + 2];
        if (isBrow[a] && isBrow[b] && isBrow[c]) {
          for (const [u, v] of [[a, b], [b, c], [c, a]]) {
            const k = u < v ? `${u}_${v}` : `${v}_${u}`;
            edgeCnt.set(k, (edgeCnt.get(k) ?? 0) + 1);
          }
        } else if (!isBrow[a] && !isBrow[b] && !isBrow[c] && part[a] === 0 && part[b] === 0 && part[c] === 0) {
          const ok = (i: number) => posMm[i * 3 + 1] > -5 && posMm[i * 3 + 1] < 55 && posMm[i * 3 + 2] > 0;
          if (ok(a) && ok(b) && ok(c)) skinTris.push(a, b, c);
        }
      }
      const borderSet = new Set<number>();
      for (const [k, cnt] of edgeCnt.entries()) if (cnt === 1) {
        const [u, v] = k.split('_').map(Number);
        borderSet.add(u); borderSet.add(v);
      }
      const innerBrowVs = browVs.filter((v) => !borderSet.has(v));
      const names: string[] = mesh.extras.targetNames;
      const targets = new Map<string, Float32Array>();
      for (const shp of SHAPES_15) {
        const arr = readAcc(gltf, bin, prim.targets[names.indexOf(shp)].POSITION) as Float32Array;
        targets.set(shp, Float32Array.from(arr, (x) => x * 1000));
      }

      const rest = measureMinInnerClearanceMm(posMm, innerBrowVs, skinTris);
      const failures: string[] = [];
      if (rest.minMm < 0.30) failures.push(`REST min=${rest.minMm.toFixed(3)}mm v=${rest.minV} (<0.30=${rest.below030}) [inner=${innerBrowVs.length} border=${borderSet.size} skinTris=${skinTris.length/3}]`);
      const posed = new Float32Array(posMm.length);
      for (const shp of SHAPES_15) {
        const d = targets.get(shp)!;
        for (let i = 0; i < posMm.length; i++) posed[i] = posMm[i] + d[i];
        const r = measureMinInnerClearanceMm(posed, innerBrowVs, skinTris);
        if (r.minMm < 0.20) failures.push(`${shp} min=${r.minMm.toFixed(3)}mm (<0.20=${r.below020})`);
      }
      for (const [fname, weights] of Object.entries(POSED_FRAMES)) {
        posed.set(posMm);
        for (const [shp, w] of Object.entries(weights)) {
          const d = targets.get(shp)!;
          for (let i = 0; i < posMm.length; i++) posed[i] += d[i] * w;
        }
        const r = measureMinInnerClearanceMm(posed, innerBrowVs, skinTris);
        if (r.minMm < 0.20) failures.push(`${fname} min=${r.minMm.toFixed(3)}mm (<0.20=${r.below020})`);
      }
      expect(failures, `${tier} brow-shell surface clearance failures`).toEqual([]);
    });
  });
}
