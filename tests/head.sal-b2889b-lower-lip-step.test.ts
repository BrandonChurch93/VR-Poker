import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Accessor = {
  bufferView?: number;
  byteOffset?: number;
  componentType: number;
  count: number;
  type: string;
  sparse?: {
    count: number;
    indices: { bufferView: number; byteOffset?: number; componentType: number };
    values: { bufferView: number; byteOffset?: number };
  };
};

function parseGlb(filePath: string) {
  const buf = readFileSync(filePath);
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString('utf8'));
  const bin = buf.subarray(28 + jlen);
  return { gltf, bin };
}

function readAcc(gltf: any, bin: Buffer, idx: number): Float32Array {
  const acc: Accessor = gltf.accessors[idx];
  const comps = ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 } as Record<string, number>)[acc.type];
  const out = new Float32Array(acc.count * comps);
  if (acc.bufferView !== undefined) {
    const bv = gltf.bufferViews[acc.bufferView];
    const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    if (acc.componentType === 5126) {
      for (let i = 0; i < acc.count * comps; i++) out[i] = bin.readFloatLE(off + i * 4);
    } else if (acc.componentType === 5121) {
      for (let i = 0; i < acc.count * comps; i++) out[i] = bin.readUInt8(off + i);
    } else if (acc.componentType === 5123) {
      for (let i = 0; i < acc.count * comps; i++) out[i] = bin.readUInt16LE(off + i * 2);
    }
  }
  if (acc.sparse) {
    const sp = acc.sparse;
    const ibv = gltf.bufferViews[sp.indices.bufferView];
    const ioff = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
    const vbv = gltf.bufferViews[sp.values.bufferView];
    const voff = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
    for (let k = 0; k < sp.count; k++) {
      const vi =
        sp.indices.componentType === 5125
          ? bin.readUInt32LE(ioff + k * 4)
          : sp.indices.componentType === 5123
            ? bin.readUInt16LE(ioff + k * 2)
            : bin.readUInt8(ioff + k);
      for (let c = 0; c < comps; c++) {
        out[vi * comps + c] = bin.readFloatLE(voff + (k * comps + c) * 4);
      }
    }
  }
  return out;
}

const SMILE_WEIGHTS: Record<string, number> = {
  mouthSmileLeft: 0.7,
  mouthSmileRight: 0.7,
  jawOpen: 0.43,
  cheekSquintLeft: 0.35,
  cheekSquintRight: 0.35,
};

function measureLowerLipMaxStep(tier: 'film' | 'rough') {
  const filePath = join(process.cwd(), 'public/assets/men', `sal-head.${tier}.glb`);
  const { gltf, bin } = parseGlb(filePath);
  for (const m of gltf.meshes) {
    const names: string[] = m.extras?.targetNames ?? [];
    if (!names.includes('jawOpen')) continue;
    for (const p of m.primitives) {
      const matName: string = gltf.materials[p.material]?.name ?? '';
      if (!matName.includes('clay_head')) continue;
      const pos = readAcc(gltf, bin, p.attributes.POSITION);
      const part = p.attributes._PART !== undefined ? readAcc(gltf, bin, p.attributes._PART) : new Float32Array(pos.length / 3);
      const targs: Record<string, Float32Array> = {};
      for (const k of Object.keys(SMILE_WEIGHTS)) {
        const ti = names.indexOf(k);
        if (ti >= 0) targs[k] = readAcc(gltf, bin, p.targets[ti].POSITION);
      }
      const jo = targs.jawOpen;
      const n = pos.length / 3;

      const bins: Array<{ x0: number; ySmMm: number }> = [];
      for (let x0 = -24; x0 < 24; x0 += 3) {
        let bestIdx = -1;
        let bestRestY = -Infinity;
        for (let i = 0; i < n; i++) {
          if (part[i] !== 0) continue;
          const x = pos[i * 3];
          const y = pos[i * 3 + 1];
          const z = pos[i * 3 + 2];
          const joy = jo[i * 3 + 1];
          if (z > 0.035 && joy < -0.012 && y > -0.096 && y < -0.074 && x >= x0 / 1000 && x < (x0 + 3) / 1000) {
            if (y > bestRestY) {
              bestRestY = y;
              bestIdx = i;
            }
          }
        }
        if (bestIdx >= 0) {
          let ySm = pos[bestIdx * 3 + 1];
          for (const [k, wt] of Object.entries(SMILE_WEIGHTS)) {
            if (targs[k]) ySm += wt * targs[k][bestIdx * 3 + 1];
          }
          bins.push({ x0, ySmMm: ySm * 1000 });
        }
      }

      let maxStepMm = 0;
      let maxFrom = 0;
      let maxTo = 0;
      for (let i = 0; i < bins.length - 1; i++) {
        const step = Math.abs(bins[i + 1].ySmMm - bins[i].ySmMm);
        if (step > maxStepMm) {
          maxStepMm = step;
          maxFrom = bins[i].x0;
          maxTo = bins[i + 1].x0;
        }
      }
      return { maxStepMm, maxFrom, maxTo, binCount: bins.length };
    }
  }
  throw new Error(`clay_head primitive not found on ${tier}`);
}

describe('B2889 (b) / B2916 (4): Sal lower-lip smile line step <= rough 2.07 mm', () => {
  for (const tier of ['film', 'rough'] as const) {
    it(`${tier}: largest adjacent 3 mm-bin step along the lower lip at smile <= 2.07 mm`, () => {
      const m = measureLowerLipMaxStep(tier);
      console.log(
        `MEASURED B2889(b) ${tier} lower-lip smile maxStep=${m.maxStepMm.toFixed(2)}mm at x=${m.maxFrom}..${m.maxTo}mm (bins=${m.binCount})`
      );
      expect(m.binCount).toBeGreaterThanOrEqual(12);
      expect(m.maxStepMm, `${tier} lower-lip max step (mm)`).toBeLessThanOrEqual(2.07);
    });
  }
});
