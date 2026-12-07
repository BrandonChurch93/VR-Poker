import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const L72_PX_PER_MM = 166.25 / 82.64; // ~2.0117 px/mm (560x320 crop @ 13.3 deg)
// d568e754a baseline lower-lid corner mean y (m) at F1.03 f124
const BASE_END_Y_M: Record<'film' | 'rough', Record<'R' | 'L', { lo: number; hi: number }>> = {
  film:  { R: { lo: -0.003269, hi: -0.002059 }, L: { lo: -0.001691, hi: -0.003477 } },
  rough: { R: { lo: -0.002931, hi: -0.001659 }, L: { lo: -0.001611, hi: -0.003389 } },
};

interface GlbData { gltf: any; bin: Buffer; }

function readGlb(filePath: string): GlbData {
  const buf = fs.readFileSync(filePath);
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString('utf8'));
  const blen = buf.readUInt32LE(20 + jlen);
  const bin = buf.subarray(28 + jlen, 28 + jlen + blen);
  return { gltf, bin };
}

function readAccessor(data: GlbData, accIdx: number): Float32Array | Uint32Array | Uint16Array {
  const acc = data.gltf.accessors[accIdx];
  const comps = ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 } as Record<string, number>)[acc.type];
  const n = acc.count * comps;
  const isFloat = acc.componentType === 5126;
  const isU16 = acc.componentType === 5123;
  const out = isFloat ? new Float32Array(n) : isU16 ? new Uint16Array(n) : new Uint32Array(n);
  if (acc.bufferView !== undefined) {
    const bv = data.gltf.bufferViews[acc.bufferView];
    const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const bytes = data.bin.subarray(off, off + out.byteLength);
    Buffer.from(out.buffer, out.byteOffset, out.byteLength).set(bytes);
  }
  if (acc.sparse && isFloat) {
    const sp = acc.sparse;
    const ibv = data.gltf.bufferViews[sp.indices.bufferView];
    const ioff = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
    const vbv = data.gltf.bufferViews[sp.values.bufferView];
    const voff = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
    const vals = new Float32Array(sp.count * comps);
    Buffer.from(vals.buffer).set(data.bin.subarray(voff, voff + vals.byteLength));
    const fOut = out as Float32Array;
    for (let i = 0; i < sp.count; i++) {
      const vi = sp.indices.componentType === 5123
        ? data.bin.readUInt16LE(ioff + i * 2)
        : sp.indices.componentType === 5125
          ? data.bin.readUInt32LE(ioff + i * 4)
          : data.bin.readUInt8(ioff + i);
      for (let c = 0; c < comps; c++) fOut[vi * comps + c] = vals[i * comps + c];
    }
  }
  return out;
}

function loadHead(filePath: string) {
  const data = readGlb(filePath);
  const hnode = data.gltf.nodes.find((n: any) => n.name === 'head');
  const hm = data.gltf.meshes[hnode.mesh];
  const prim = hm.primitives[0];
  const pos = readAccessor(data, prim.attributes.POSITION) as Float32Array;
  const tris = readAccessor(data, prim.indices);
  const names: string[] = hm.extras.targetNames;
  const tidx = new Map<string, number>(names.map((n, i) => [n, i]));

  const eb: Record<'R' | 'L', [number, number, number]> = { R: [0, 0, 0], L: [0, 0, 0] };
  for (const n of data.gltf.nodes) {
    if (n.name?.toLowerCase().includes('eye') && n.mesh !== undefined) {
      const ep = readAccessor(data, data.gltf.meshes[n.mesh].primitives[0].attributes.POSITION) as Float32Array;
      const cnt = ep.length / 3;
      let sx = 0, sy = 0, sz = 0;
      for (let i = 0; i < cnt; i++) { sx += ep[i * 3]; sy += ep[i * 3 + 1]; sz += ep[i * 3 + 2]; }
      const t = n.translation ?? [0, 0, 0];
      const c: [number, number, number] = [sx / cnt + t[0], sy / cnt + t[1], sz / cnt + t[2]];
      eb[c[0] > 0 ? 'L' : 'R'] = c;
    }
  }

  const edgeCounts = new Map<number, number>();
  const vertCount = pos.length / 3;
  const key = (a: number, b: number) => (a < b ? a * vertCount + b : b * vertCount + a);
  for (let i = 0; i < tris.length; i += 3) {
    const a = tris[i], b = tris[i + 1], c = tris[i + 2];
    for (const [u, v] of [[a, b], [b, c], [c, a]]) {
      const k = key(u, v);
      edgeCounts.set(k, (edgeCounts.get(k) ?? 0) + 1);
    }
  }
  const bverts = new Set<number>();
  for (const [k, cnt] of edgeCounts.entries()) {
    if (cnt === 1) {
      const u = Math.floor(k / vertCount);
      const v = k % vertCount;
      bverts.add(u);
      bverts.add(v);
    }
  }

  function deform(weights: Record<string, number>): Float32Array {
    const p = new Float32Array(pos);
    for (const [k, w] of Object.entries(weights)) {
      const ti = tidx.get(k);
      if (ti === undefined || !w) continue;
      const d = readAccessor(data, prim.targets[ti].POSITION) as Float32Array;
      for (let i = 0; i < p.length; i++) p[i] += w * d[i];
    }
    return p;
  }

  return { pos, eb, bverts: [...bverts], deform };
}

function meanY(p: Float32Array, vs: number[]): number {
  const arr = vs.map((v) => p[v * 3 + 1]).sort((a, b) => a - b);
  const m = Math.floor(arr.length / 2);
  return arr.length % 2 ? arr[m] : 0.5 * (arr[m - 1] + arr[m]);
}

const F103_W = { mouthSmileLeft: 0.78, mouthSmileRight: 0.78, cheekSquintLeft: 0.60, cheekSquintRight: 0.60 };
const D210_W = {
  mouthSmileLeft: 0.78, mouthSmileRight: 0.78,
  cheekSquintLeft: 1.00, cheekSquintRight: 1.00,
  eyeSquintLeft: 0.39, eyeSquintRight: 0.39,
  eyeBlinkLeft: 0.20, eyeBlinkRight: 0.20,
};

describe('B2814 (1) & B2844: Sal l75_new open-eye vs squeeze lower-lid split', () => {
  for (const tier of ['film', 'rough'] as const) {
    const glb = path.resolve(process.cwd(), `public/assets/men/sal-head.${tier}.glb`);
    const head = loadHead(glb);
    const pF103 = head.deform(F103_W);
    const pD210 = head.deform(D210_W);

    it(`${tier}: F1.03 open-eye lower lid stays in [-1.0, +0.5] px arch and corners within 1.0 px of d568e754a`, () => {
      for (const side of ['R', 'L'] as const) {
        const ec = head.eb[side];
        const lowRim = head.bverts.filter((v) =>
          Math.abs(head.pos[v * 3] - ec[0]) < 0.022 &&
          head.pos[v * 3 + 1] > ec[1] - 0.015 &&
          head.pos[v * 3 + 1] < ec[1] - 0.0005 &&
          head.pos[v * 3 + 2] > ec[2],
        );
        const midVs = lowRim.filter((v) => Math.abs(head.pos[v * 3] - ec[0]) < 0.0045);
        const endLo = lowRim.filter((v) => head.pos[v * 3] - ec[0] < -0.011);
        const endHi = lowRim.filter((v) => head.pos[v * 3] - ec[0] >  0.011);

        const ym = meanY(pF103, midVs);
        const ylo = meanY(pF103, endLo);
        const yhi = meanY(pF103, endHi);
        const ye = 0.5 * (ylo + yhi);
        const archPx = (ym - ye) * 1000 * L72_PX_PER_MM;

        const base = BASE_END_Y_M[tier][side];
        const cornerDropPx = Math.min(ylo - base.lo, yhi - base.hi) * 1000 * L72_PX_PER_MM;

        expect(archPx, `${tier} ${side} F1.03 archPx`).toBeGreaterThanOrEqual(-1.0);
        expect(archPx, `${tier} ${side} F1.03 archPx`).toBeLessThanOrEqual(0.5);
        expect(cornerDropPx, `${tier} ${side} F1.03 cornerDropPx`).toBeGreaterThanOrEqual(-1.0);
      }
    });

    it(`${tier}: D2.10 f35 squeeze holds >= 9.5 px 3D rim gap (>= 5 px rendered disc)`, () => {
      for (const side of ['R', 'L'] as const) {
        const ec = head.eb[side];
        const lowRim = head.bverts.filter((v) =>
          Math.abs(head.pos[v * 3] - ec[0]) < 0.022 &&
          head.pos[v * 3 + 1] > ec[1] - 0.015 &&
          head.pos[v * 3 + 1] < ec[1] - 0.0005 &&
          head.pos[v * 3 + 2] > ec[2],
        );
        const upRim = head.bverts.filter((v) =>
          Math.abs(head.pos[v * 3] - ec[0]) < 0.022 &&
          head.pos[v * 3 + 1] >= ec[1] - 0.0005 &&
          head.pos[v * 3 + 1] < ec[1] + 0.015 &&
          head.pos[v * 3 + 2] > ec[2],
        );
        const midLow = lowRim.filter((v) => Math.abs(head.pos[v * 3] - ec[0]) < 0.0045);
        const midUp  = upRim.filter((v)  => Math.abs(head.pos[v * 3] - ec[0]) < 0.0045);
        const openGapPx = (meanY(pD210, midUp) - meanY(pD210, midLow)) * 1000 * L72_PX_PER_MM;
        expect(openGapPx, `${tier} ${side} D2.10 openGapPx`).toBeGreaterThanOrEqual(9.5);
      }
    });
  }

  it.fails(
    'NOT MET (B2844): at F1.03 frame 124 on film the lower lid line at each eye spreads no more than 0.60 px about its own straight (readers measured 1.42 px at viewer-left eye)',
    () => {
      const glb = path.resolve(process.cwd(), 'public/assets/men/sal-head.film.glb');
      const head = loadHead(glb);
      const pF103 = head.deform(F103_W);
      for (const side of ['R', 'L'] as const) {
        const ec = head.eb[side];
        const lowRim = head.bverts
          .filter((v) =>
            Math.abs(head.pos[v * 3] - ec[0]) < 0.016 &&
            head.pos[v * 3 + 1] > ec[1] - 0.015 &&
            head.pos[v * 3 + 1] < ec[1] - 0.0005 &&
            head.pos[v * 3 + 2] > ec[2],
          )
          .sort((a, b) => pF103[a * 3] - pF103[b * 3]);
        const v0 = lowRim[0], v1 = lowRim[lowRim.length - 1];
        const x0 = pF103[v0 * 3], y0 = pF103[v0 * 3 + 1];
        const x1 = pF103[v1 * 3], y1 = pF103[v1 * 3 + 1];
        let sumSq = 0;
        for (const v of lowRim) {
          const t = (pF103[v * 3] - x0) / Math.max(1e-6, x1 - x0);
          const yLine = y0 + t * (y1 - y0);
          const dPx = (pF103[v * 3 + 1] - yLine) * 1000 * L72_PX_PER_MM;
          sumSq += dPx * dPx;
        }
        const spreadPx = Math.sqrt(sumSq / lowRim.length);
        expect(spreadPx, `film ${side} F1.03 lower-lid spreadPx`).toBeLessThanOrEqual(0.60);
      }
    },
  );
});
