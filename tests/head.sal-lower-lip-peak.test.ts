import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * B4570 (1) / B4597: Lower-lip peak across the cigar's lower edge on both tiers
 * over the carried pair (36c4d519 film + 70424906a rough with upper-lip flap).
 *
 * Pre-mend RED on 70424906a:
 *   film:  peakRiseMm = 6.539 mm (v=6885/6048/6348/6349 peak at close x=291..297, y=306..315)
 *   rough: peakRiseMm = 1.483 mm (v=3091/3080 three-cornered peak at close x=290..295, y=305..312)
 *
 * Bar:
 *   - peakRiseMm <= 0.40 mm on both tiers (measured on F1.03 f124 laugh pose)
 *   - upper-lip stub minimum Y >= -64.5 mm (film) / -64.5 mm (rough) so no skin dips onto the stub's top.
 */

const WEIGHTS: Record<string, number> = {
  jawOpen: 0.2957,
  mouthSmileLeft: 0.78,
  mouthSmileRight: 0.78,
  mouthFrownLeft: 0.4,
  mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
  mouthLowerDownLeft: 0.0788,
  mouthLowerDownRight: 0.0788,
  mouthUpperUpLeft: 0.1183,
  mouthUpperUpRight: 0.1183,
  cheekSquintLeft: 0.6,
  cheekSquintRight: 0.6,
  noseSneerLeft: 0.14,
  noseSneerRight: 0.14,
  sal_cigarClench: 1.0,
  sal_laughUpperLip: 0.9949,
};

function readAccessor(gltf: any, bin: Buffer, idx: number): Float32Array {
  const acc = gltf.accessors[idx];
  const nc = acc.type === "SCALAR" ? 1 : acc.type === "VEC2" ? 2 : acc.type === "VEC3" ? 3 : 4;
  const out = new Float32Array(acc.count * nc);
  if (acc.bufferView !== undefined) {
    const bv = gltf.bufferViews[acc.bufferView];
    const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    if (acc.componentType === 5126) {
      out.set(new Float32Array(bin.buffer, bin.byteOffset + off, acc.count * nc));
    } else if (acc.componentType === 5121) {
      for (let i = 0; i < acc.count * nc; i++) out[i] = bin[off + i];
    } else if (acc.componentType === 5123) {
      const u16 = new Uint16Array(bin.buffer, bin.byteOffset + off, acc.count * nc);
      for (let i = 0; i < u16.length; i++) out[i] = u16[i];
    } else if (acc.componentType === 5125) {
      const u32 = new Uint32Array(bin.buffer, bin.byteOffset + off, acc.count * nc);
      for (let i = 0; i < u32.length; i++) out[i] = u32[i];
    }
  }
  if (acc.sparse) {
    const sp = acc.sparse;
    const ibv = gltf.bufferViews[sp.indices.bufferView];
    const ioff = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
    const vbv = gltf.bufferViews[sp.values.bufferView];
    const voff = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
    const vals = new Float32Array(bin.buffer, bin.byteOffset + voff, sp.count * nc);
    for (let k = 0; k < sp.count; k++) {
      let vi = 0;
      if (sp.indices.componentType === 5123) vi = bin.readUInt16LE(ioff + k * 2);
      else if (sp.indices.componentType === 5125) vi = bin.readUInt32LE(ioff + k * 4);
      else vi = bin[ioff + k];
      for (let c = 0; c < nc; c++) out[vi * nc + c] = vals[k * nc + c];
    }
  }
  return out;
}

function measureLowerLipPeak(glbPath: string) {
  const buf = readFileSync(glbPath);
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
  const blen = buf.readUInt32LE(20 + jlen);
  const bin = buf.subarray(28 + jlen, 28 + jlen + blen);
  const mesh = gltf.meshes.find((m: any) => m.extras?.targetNames?.includes("sal_cigarClench"));
  const names: string[] = mesh.extras.targetNames;
  const prim = mesh.primitives.find((p: any) => p.attributes._PART !== undefined);
  const pos = readAccessor(gltf, bin, prim.attributes.POSITION);
  const part = readAccessor(gltf, bin, prim.attributes._PART);
  const posed = new Float32Array(pos);
  for (const [k, w] of Object.entries(WEIGHTS)) {
    const ti = names.indexOf(k);
    if (ti < 0) continue;
    const d = readAccessor(gltf, bin, prim.targets[ti].POSITION);
    for (let i = 0; i < posed.length; i++) posed[i] += w * d[i];
  }
  let baseMax = -1e9;
  let peakMax = -1e9;
  let stubMinY = 1e9;
  const n = pos.length / 3;
  for (let v = 0; v < n; v++) {
    if (Math.round(part[v]) !== 0) continue;
    const rx = pos[v * 3] * 1000;
    const ry = pos[v * 3 + 1] * 1000;
    const rz = pos[v * 3 + 2] * 1000;
    const px = posed[v * 3] * 1000;
    const py = posed[v * 3 + 1] * 1000;
    const pz = posed[v * 3 + 2] * 1000;
    // Lower-lip baseline left of the peak (px 30..36.5 mm, pz >= 36 mm)
    if (ry < -80.5 && px >= 30.0 && px <= 36.5 && pz >= 36.0 && py >= -94.0 && py <= -84.0) {
      if (py > baseMax) baseMax = py;
    }
    // Lower-lip peak zone under/across cigar lower edge (px 36.8..43.0 mm, pz >= 33.0 mm)
    if (ry <= -78.0 && px >= 36.8 && px <= 43.0 && pz >= 33.0 && py >= -94.0 && py <= -80.0) {
      if (py > peakMax) peakMax = py;
    }
    // Upper-lip stub guard (no skin dipping onto stub top)
    if (ry >= -79.5 && ry <= -72.0 && rz >= 37.0 && rx >= 20.0 && rx <= 36.0 && px >= 30.0 && px <= 39.5 && pz >= 30.0 && py >= -76.0 && py <= -58.0) {
      if (py < stubMinY) stubMinY = py;
    }
  }
  return {
    baseMaxMm: Number(baseMax.toFixed(3)),
    peakMaxMm: Number(peakMax.toFixed(3)),
    peakRiseMm: Number((peakMax - baseMax).toFixed(3)),
    stubMinYmm: Number(stubMinY.toFixed(3)),
  };
}

describe("B4570(1) / B4597: Sal lower-lip peak across cigar lower edge (over carried pair)", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: lower-lip peakRiseMm <= 0.40 mm and upper-lip stub line held (>= -64.5 mm)`, () => {
      const m = measureLowerLipPeak(resolve(process.cwd(), `public/assets/men/sal-head.${tier}.glb`));
      console.log(`MEASURED B4570(1) ${tier}:`, m);
      expect(m.peakRiseMm).toBeLessThanOrEqual(0.4);
      expect(m.stubMinYmm).toBeGreaterThanOrEqual(-64.5);
    });
  }
});
