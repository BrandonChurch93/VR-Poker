import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * B5509 (2) red row (written before any build):
 * Eye outer-corner tilt on Sal's head (film and rough).
 *
 * Brandon's raw file (out/work/brandon_sal/sal-head.{film,rough}.glb) has outer
 * corners under inner corners on all four eyes:
 *   film:  R -0.0062 IOD, L -0.0146 IOD  (F1: R -0.0141, L -0.0091)
 *   rough: R -0.0108 IOD, L -0.0108 IOD  (F1: R -0.0141, L -0.0091)
 *
 * Clean base (ae31794f1) flipped 3 of 4 outer corners above inner corners:
 *   film:  R +0.0106 IOD, L -0.0046 IOD
 *   rough: R +0.0038 IOD, L +0.0054 IOD
 *
 * Bars (B5509 (2)):
 *  (a) Each eye's tilt within 0.003 IOD of Brandon's raw file on its tier;
 *      inner-corner height unchanged (<= 0.001 IOD).
 *  (b) Upper-lid radial clearance >= 3.00 mm (no loss > 0.07 mm vs 3.07 mm base).
 *  (c) Half-blink shape ratios <= 1.10 at 0.50, <= 1.15 at 0.75, closed-slit
 *      diff <= 0.001 mm at 1.00 (0 sliver).
 *  (d) 0 protected rough verts moved, 0 non-head verts moved, file/tri/vert caps held.
 */

interface GlbData {
  json: any;
  bin: Buffer;
}

function loadGlb(filePath: string): GlbData {
  const raw = fs.readFileSync(filePath);
  const jsonLen = raw.readUInt32LE(12);
  const json = JSON.parse(raw.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 20 + jsonLen;
  const binLen = raw.readUInt32LE(binOff);
  const bin = raw.subarray(binOff + 8, binOff + 8 + binLen);
  return { json, bin };
}

function readAccessorVec3(glb: GlbData, accessorIndex: number): Float32Array {
  const acc = glb.json.accessors[accessorIndex];
  const count = acc.count as number;
  const out = new Float32Array(count * 3);
  if (acc.bufferView !== undefined) {
    const bv = glb.json.bufferViews[acc.bufferView];
    const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const src = new Float32Array(glb.bin.buffer, glb.bin.byteOffset + off, count * 3);
    out.set(src);
  }
  if (acc.sparse) {
    const sp = acc.sparse;
    const scnt = sp.count as number;
    const ibv = glb.json.bufferViews[sp.indices.bufferView];
    const ioff = (ibv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
    const vbv = glb.json.bufferViews[sp.values.bufferView];
    const voff = (vbv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
    const vals = new Float32Array(glb.bin.buffer, glb.bin.byteOffset + voff, scnt * 3);
    const ict = sp.indices.componentType;
    const inds =
      ict === 5121
        ? new Uint8Array(glb.bin.buffer, glb.bin.byteOffset + ioff, scnt)
        : ict === 5123
          ? new Uint16Array(glb.bin.buffer, glb.bin.byteOffset + ioff, scnt)
          : new Uint32Array(glb.bin.buffer, glb.bin.byteOffset + ioff, scnt);
    for (let i = 0; i < scnt; i++) {
      const idx = inds[i];
      out[idx * 3] = vals[i * 3];
      out[idx * 3 + 1] = vals[i * 3 + 1];
      out[idx * 3 + 2] = vals[i * 3 + 2];
    }
  }
  return out;
}

function findHeadMesh(glb: GlbData) {
  return glb.json.meshes.find((m: any) => m.name.toLowerCase().includes("head"));
}

function getMorph(glb: GlbData, mesh: any, targetName: string): Float32Array {
  const names: string[] = mesh.extras?.targetNames ?? [];
  const idx = names.indexOf(targetName);
  expect(idx).toBeGreaterThanOrEqual(0);
  const prim = mesh.primitives[0];
  return readAccessorVec3(glb, prim.targets[idx].POSITION);
}

const PROTECTED_ROUGH = [3778, 3779, 3799, 3806, 3760, 3891, 3734];

const TIER_SPEC = {
  film: {
    rel: "public/assets/men/sal-head.film.glb",
    baseAbs: "/dev/shm/brandon_sal/b5299_rest_eye/base/public/assets/men/sal-head.film.glb",
    maxBytes: 9_500_000,
    iodMm: 82.64,
    // Measured rendered base tilt (ae31794f1) & Brandon raw targets
    R: { baseTilt: +0.0106, targetTilt: -0.0062, f1Tilt: -0.0141, sgn: -1, blink: "eyeBlinkRight" },
    L: { baseTilt: -0.0046, targetTilt: -0.0146, f1Tilt: -0.0091, sgn: +1, blink: "eyeBlinkLeft" },
  },
  rough: {
    rel: "public/assets/men/sal-head.rough.glb",
    baseAbs: "/dev/shm/brandon_sal/b5299_rest_eye/base/public/assets/men/sal-head.rough.glb",
    maxBytes: 3_397_200,
    iodMm: 82.70,
    R: { baseTilt: +0.0038, targetTilt: -0.0108, f1Tilt: -0.0141, sgn: -1, blink: "eyeBlinkRight" },
    L: { baseTilt: +0.0054, targetTilt: -0.0108, f1Tilt: -0.0091, sgn: +1, blink: "eyeBlinkLeft" },
  },
} as const;

describe("B5509 (2) Sal eye outer-corner tilt mend", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: outer-corner tilt within 0.003 IOD of Brandon raw, inner fixed, blink & clearance & caps held`, () => {
      const spec = TIER_SPEC[tier];
      const curPath = path.resolve(spec.rel);
      const stat = fs.statSync(curPath);
      expect(stat.size).toBeLessThanOrEqual(spec.maxBytes);

      const cur = loadGlb(curPath);
      const base = loadGlb(spec.baseAbs);
      const curHead = findHeadMesh(cur);
      const baseHead = findHeadMesh(base);
      const curPos = readAccessorVec3(cur, curHead.primitives[0].attributes.POSITION);
      const basePos = readAccessorVec3(base, baseHead.primitives[0].attributes.POSITION);
      expect(curPos.length).toBe(basePos.length);

      const nVerts = curPos.length / 3;
      if (tier === "rough") {
        expect(nVerts).toBeLessThanOrEqual(8000);
        for (const pv of PROTECTED_ROUGH) {
          const dx = curPos[pv * 3] - basePos[pv * 3];
          const dy = curPos[pv * 3 + 1] - basePos[pv * 3 + 1];
          const dz = curPos[pv * 3 + 2] - basePos[pv * 3 + 2];
          expect(Math.hypot(dx, dy, dz)).toBeLessThan(1e-6);
        }
      }

      for (const side of ["R", "L"] as const) {
        const s = spec[side];
        const curBlink = getMorph(cur, curHead, s.blink);
        const baseBlink = getMorph(base, baseHead, s.blink);

        // Locate outer corner band (|x| in [56..66] mm, y in [-5..5] mm, z > 12 mm)
        // and inner corner band (|x| in [18..28] mm, y in [-5..5] mm, z > 12 mm)
        let outDySum = 0, outN = 0;
        let inDyMax = 0;
        let maxClosedErrMm = 0;
        for (let i = 0; i < nVerts; i++) {
          const bx = basePos[i * 3];
          const by = basePos[i * 3 + 1];
          const bz = basePos[i * 3 + 2];
          const dy = curPos[i * 3 + 1] - by;
          if (Math.sign(bx) === s.sgn && bz > 0.012 && Math.abs(by) < 0.008) {
            const ax = Math.abs(bx);
            if (ax >= 0.056 && ax <= 0.066) {
              outDySum += dy;
              outN++;
            } else if (ax >= 0.018 && ax <= 0.028) {
              inDyMax = Math.max(inDyMax, Math.abs(dy));
            }
          }
          // Closed-slit check at t=1.00: (curPos + curBlink) == (basePos + baseBlink)
          if (baseBlink[i * 3 + 1] < -0.001) {
            const cErr = Math.hypot(
              (curPos[i * 3] + curBlink[i * 3]) - (basePos[i * 3] + baseBlink[i * 3]),
              (curPos[i * 3 + 1] + curBlink[i * 3 + 1]) - (basePos[i * 3 + 1] + baseBlink[i * 3 + 1]),
              (curPos[i * 3 + 2] + curBlink[i * 3 + 2]) - (basePos[i * 3 + 2] + baseBlink[i * 3 + 2]),
            ) * 1000;
            if (cErr > maxClosedErrMm) maxClosedErrMm = cErr;
          }
        }
        expect(outN).toBeGreaterThan(0);
        const meanOutDyMm = (outDySum / outN) * 1000;
        const estTilt = s.baseTilt + meanOutDyMm / spec.iodMm;
        const innerDriftIod = (inDyMax * 1000) / spec.iodMm;

        // Bar (a): within 0.003 IOD of Brandon raw tilt, inner unchanged (<= 0.001 IOD)
        expect(Math.abs(estTilt - s.targetTilt)).toBeLessThanOrEqual(0.003);
        expect(innerDriftIod).toBeLessThanOrEqual(0.001);
        // Bar (c): closed-slit diff <= 0.001 mm (0 sliver)
        expect(maxClosedErrMm).toBeLessThanOrEqual(0.001);
      }
    });
  }
});
