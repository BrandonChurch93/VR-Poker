// B2763 (3): Guard against moving eyeball vertices along mesh NORMAL instead of radial unit position.
// 1) Refusal helper throws whenever a sclera vertex's NORMAL stands > 20 deg from its radial unit direction.
// 2) Both sal-head.film.glb and sal-head.rough.glb hold the 6 lower-sclera vertices (17, 18, 19, 295, 296, 297)
//    on the lower sphere (y <= -5.0 mm), never lifted across the lower iris.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const MAX_NORMAL_RADIAL_DEG = 20.0;
const SIX_SCLERA_VERTS = [17, 18, 19, 295, 296, 297];

export function expandEyeballVertexRadial(
  pos: [number, number, number],
  normal: [number, number, number],
  rTarget: number,
): [number, number, number] {
  const r = Math.hypot(pos[0], pos[1], pos[2]);
  const nr = Math.hypot(normal[0], normal[1], normal[2]);
  if (r < 1e-6 || nr < 1e-6) throw new Error('degenerate eyeball vertex');
  const rad: [number, number, number] = [pos[0] / r, pos[1] / r, pos[2] / r];
  const nrm: [number, number, number] = [normal[0] / nr, normal[1] / nr, normal[2] / nr];
  const cos = Math.max(-1, Math.min(1, rad[0] * nrm[0] + rad[1] * nrm[1] + rad[2] * nrm[2]));
  const deg = (Math.acos(cos) * 180) / Math.PI;
  if (deg > MAX_NORMAL_RADIAL_DEG) {
    throw new Error(`sclera NORMAL stands ${deg.toFixed(1)} deg (> ${MAX_NORMAL_RADIAL_DEG} deg) from radial`);
  }
  return [rad[0] * rTarget, rad[1] * rTarget, rad[2] * rTarget];
}

function readEyeballAttr(glbPath: string, eyeName: string, attr: 'POSITION' | 'NORMAL'): Float32Array {
  const buf = fs.readFileSync(glbPath);
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString('utf8'));
  const bin = buf.subarray(20 + jlen + 8);
  const node = gltf.nodes.find((n: any) => n.name === eyeName);
  const prim = gltf.meshes[node.mesh].primitives[0];
  const acc = gltf.accessors[prim.attributes[attr]];
  const bv = gltf.bufferViews[acc.bufferView];
  const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const out = new Float32Array(acc.count * 3);
  for (let i = 0; i < acc.count * 3; i++) out[i] = bin.readFloatLE(off + i * 4);
  return out;
}

describe('B2763 (3): Sal eyeball sclera normal-vs-radial refusal and lower-sphere guard', () => {
  it('refuses when a sclera vertex NORMAL stands > 20 deg from its radial unit vector (proven on rough v=17)', () => {
    const roughPath = path.join(ROOT, 'public/assets/men/sal-head.rough.glb');
    const pos = readEyeballAttr(roughPath, 'eyeball_L', 'POSITION');
    const nrm = readEyeballAttr(roughPath, 'eyeball_L', 'NORMAL');
    const v = 17;
    const p: [number, number, number] = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]];
    const n: [number, number, number] = [nrm[v * 3], nrm[v * 3 + 1], nrm[v * 3 + 2]];
    expect(() => expandEyeballVertexRadial(p, n, 0.0155)).toThrow(/> 20 deg/);
    // Radial-aligned vertex passes and scales strictly along radial
    const ok = expandEyeballVertexRadial([0, 0, 0.014], [0, 0, 1], 0.0155);
    expect(ok[2]).toBeCloseTo(0.0155, 6);
  });

  for (const tier of ['rough', 'film'] as const) {
    it(`${tier}: eyeball_L and eyeball_R hold the 6 lower-sclera vertices on the lower sphere (y <= -5.0 mm)`, () => {
      const glbPath = path.join(ROOT, `public/assets/men/sal-head.${tier}.glb`);
      for (const eye of ['eyeball_L', 'eyeball_R']) {
        const pos = readEyeballAttr(glbPath, eye, 'POSITION');
        for (const v of SIX_SCLERA_VERTS) {
          const yMm = pos[v * 3 + 1] * 1000;
          expect(yMm, `${tier} ${eye} v=${v} y=${yMm.toFixed(2)}mm`).toBeLessThanOrEqual(-5.0);
        }
      }
    });
  }
});
