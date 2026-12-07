import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

type Acc = {
  bufferView?: number;
  byteOffset?: number;
  count: number;
  componentType: number;
  type: string;
  sparse?: {
    count: number;
    indices: { bufferView: number; byteOffset?: number; componentType: number };
    values: { bufferView: number; byteOffset?: number };
  };
};

function readGlb(glbPath: string) {
  const buf = fs.readFileSync(glbPath);
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
  const boff = 20 + jlen;
  const blen = buf.readUInt32LE(boff);
  const blob = buf.subarray(boff + 8, boff + 8 + blen);

  const compCount = (t: string) => (t === "SCALAR" ? 1 : t === "VEC2" ? 2 : t === "VEC3" ? 3 : 4);
  const compBytes = (c: number) => (c === 5126 || c === 5125 ? 4 : 2);

  function readRaw(bvIdx: number, byteOff: number, count: number, ctype: number, nc: number): Float32Array | Uint32Array | Uint16Array {
    const bv = gltf.bufferViews[bvIdx];
    const off = (bv.byteOffset ?? 0) + byteOff;
    const elemSize = compBytes(ctype) * nc;
    const stride = bv.byteStride && bv.byteStride !== elemSize ? bv.byteStride : elemSize;
    const out =
      ctype === 5126
        ? new Float32Array(count * nc)
        : ctype === 5125
          ? new Uint32Array(count * nc)
          : new Uint16Array(count * nc);
    for (let i = 0; i < count; i++) {
      const base = off + i * stride;
      for (let k = 0; k < nc; k++) {
        const p = base + k * compBytes(ctype);
        out[i * nc + k] =
          ctype === 5126 ? blob.readFloatLE(p) : ctype === 5125 ? blob.readUInt32LE(p) : blob.readUInt16LE(p);
      }
    }
    return out;
  }

  function readAcc(idx: number): Float32Array {
    const acc: Acc = gltf.accessors[idx];
    const nc = compCount(acc.type);
    const arr =
      acc.bufferView !== undefined
        ? new Float32Array(readRaw(acc.bufferView, acc.byteOffset ?? 0, acc.count, acc.componentType, nc))
        : new Float32Array(acc.count * nc);
    if (acc.sparse) {
      const sp = acc.sparse;
      const si = readRaw(sp.indices.bufferView, sp.indices.byteOffset ?? 0, sp.count, sp.indices.componentType, 1);
      const sv = readRaw(sp.values.bufferView, sp.values.byteOffset ?? 0, sp.count, acc.componentType, nc);
      for (let i = 0; i < sp.count; i++) {
        const vi = si[i];
        for (let k = 0; k < nc; k++) arr[vi * nc + k] = sv[i * nc + k];
      }
    }
    return arr;
  }

  const balls: Record<string, [number, number, number]> = {};
  for (const n of gltf.nodes ?? []) {
    if (n.name === "eyeball_L" || n.name === "eyeball_R") {
      const p = readAcc(gltf.meshes[n.mesh].primitives[0].attributes.POSITION);
      const t = n.translation ?? [0, 0, 0];
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i] + t[0], y = p[i + 1] + t[1], z = p[i + 2] + t[2];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
      balls[n.name] = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5];
    }
  }

  for (const m of gltf.meshes ?? []) {
    const names: string[] = m.extras?.targetNames ?? [];
    const iL = names.indexOf("eyeBlinkLeft");
    const iR = names.indexOf("eyeBlinkRight");
    if (iL < 0 || iR < 0) continue;
    const prim = m.primitives[0];
    return {
      pos: readAcc(prim.attributes.POSITION),
      dL: readAcc(prim.targets[iL].POSITION),
      dR: readAcc(prim.targets[iR].POSITION),
      balls,
    };
  }
  throw new Error(`No blink mesh in ${glbPath}`);
}

function measureWholeBlinkGapMm(pos: Float32Array, delta: Float32Array, center: [number, number, number]) {
  let upMin = Infinity;
  let loMax = -Infinity;
  const n = pos.length / 3;
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3];
    const y = pos[i * 3 + 1];
    const z = pos[i * 3 + 2];
    const dy = delta[i * 3 + 1];
    if (Math.abs(x - center[0]) >= 0.010) continue;
    const y1 = y + dy;
    if (dy < -0.004 && z > center[2]) {
      if (y1 < upMin) upMin = y1;
    }
    if (dy >= -0.001 && z > center[2] + 0.010 && y < center[1] && y > center[1] - 0.015) {
      if (y1 > loMax) loMax = y1;
    }
  }
  const gapMm = (upMin - loMax) * 1000;
  return { gapMm, crossMm: Math.max(0, -gapMm) };
}

describe("Sal whole blink (w=1.0) lid crossing and closure", () => {
  const root = path.resolve(import.meta.dirname, "..");
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: upper lid shuts cleanly at w=1.0 without crossing lower lid rim by > 0.50 mm`, () => {
      const glb = readGlb(path.join(root, `public/assets/men/sal-head.${tier}.glb`));
      const eyeL = measureWholeBlinkGapMm(glb.pos, glb.dL, glb.balls.eyeball_L);
      const eyeR = measureWholeBlinkGapMm(glb.pos, glb.dR, glb.balls.eyeball_R);
      expect(eyeL.crossMm, `${tier} eyeL crossMm`).toBeLessThanOrEqual(0.5);
      expect(eyeR.crossMm, `${tier} eyeR crossMm`).toBeLessThanOrEqual(0.5);
      expect(eyeL.gapMm, `${tier} eyeL gapMm`).toBeLessThanOrEqual(0.5);
      expect(eyeR.gapMm, `${tier} eyeR gapMm`).toBeLessThanOrEqual(0.5);
    });
  }
});
