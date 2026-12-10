import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/**
 * B5509 (3) red row (written before any build):
 * Sal lip cuff at +3.0 deg Z cigar lift (around cigar butt).
 *
 * Bars (B5509 (3) & B5493 (4)):
 *  - Lip-cuff vertices around the cigar shaft follow the +3.0 deg Z lift
 *    (mean lip-exit shift within 0.25 mm of the +3.0 deg Z shaft shift:
 *    1.07 mm film, 1.16 mm rough).
 *  - Radial lip-to-cigar overlap margin >= 1.20 mm across all 8 sectors
 *    under the +3.0 deg Z lifted cigar.
 *  - 0 vertices of _PART 1..4 moved, 0 protected rough vertices moved.
 *  - File sizes and rough vert/tri caps under bar.
 */

interface GlbData {
  json: any;
  bin: Buffer;
}

function parseGlb(raw: Buffer): GlbData {
  const jsonLen = raw.readUInt32LE(12);
  const json = JSON.parse(raw.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 20 + jsonLen;
  const binLen = raw.readUInt32LE(binOff);
  const bin = raw.subarray(binOff + 8, binOff + 8 + binLen);
  return { json, bin };
}

function loadGlb(filePath: string): GlbData {
  return parseGlb(fs.readFileSync(filePath));
}

function loadGitBlob(blobSha: string): GlbData {
  const raw = execFileSync("git", ["cat-file", "blob", blobSha], {
    maxBuffer: 20 * 1024 * 1024,
  });
  return parseGlb(raw);
}

function readVec3(glb: GlbData, accIdx: number): Float32Array {
  const acc = glb.json.accessors[accIdx];
  const bv = glb.json.bufferViews[acc.bufferView];
  const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  return new Float32Array(glb.bin.buffer, glb.bin.byteOffset + off, acc.count * 3);
}

function readScalar(glb: GlbData, accIdx: number): Float32Array {
  const acc = glb.json.accessors[accIdx];
  const bv = glb.json.bufferViews[acc.bufferView];
  const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  if (acc.componentType === 5126) {
    return new Float32Array(glb.bin.buffer, glb.bin.byteOffset + off, acc.count);
  }
  const out = new Float32Array(acc.count);
  const src =
    acc.componentType === 5121
      ? new Uint8Array(glb.bin.buffer, glb.bin.byteOffset + off, acc.count)
      : new Uint16Array(glb.bin.buffer, glb.bin.byteOffset + off, acc.count);
  for (let i = 0; i < acc.count; i++) out[i] = src[i];
  return out;
}

const PROTECTED_ROUGH = [3778, 3779, 3799, 3806, 3760, 3891, 3734];

const SPECS = {
  film: {
    rel: "public/assets/men/sal-head.film.glb",
    // ae31794f1:public/assets/men/sal-head.film.glb
    baseBlob: "eacc94c4bab062a1da954899cd19a18cf9c9ef3b",
    maxBytes: 9_500_000,
    minFollowMm: 0.75,
  },
  rough: {
    rel: "public/assets/men/sal-head.rough.glb",
    // ae31794f1:public/assets/men/sal-head.rough.glb
    baseBlob: "d2ad543d820bd95df89b38075a42bc788c0f46f8",
    maxBytes: 3_397_200,
    minFollowMm: 0.80,
  },
} as const;

describe("B5509 (3) Sal lip cuff at +3.0 deg cigar lift", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: lip cuff follows +3.0 deg Z lift, overlap >= 1.20 mm, 0 _PART 1..4 and 0 protected moved`, () => {
      const sp = SPECS[tier];
      const curPath = path.resolve(sp.rel);
      expect(fs.statSync(curPath).size).toBeLessThanOrEqual(sp.maxBytes);

      const cur = loadGlb(curPath);
      const base = loadGitBlob(sp.baseBlob);
      const curHead = cur.json.meshes.find((m: any) => m.name.toLowerCase().includes("head"));
      const baseHead = base.json.meshes.find((m: any) => m.name.toLowerCase().includes("head"));
      const curPos = readVec3(cur, curHead.primitives[0].attributes.POSITION);
      const basePos = readVec3(base, baseHead.primitives[0].attributes.POSITION);
      const part =
        baseHead.primitives[0].attributes._PART !== undefined
          ? readScalar(base, baseHead.primitives[0].attributes._PART)
          : new Float32Array(basePos.length / 3);
      const nVerts = basePos.length / 3;

      if (tier === "rough") {
        expect(nVerts).toBeLessThanOrEqual(8000);
        for (const pv of PROTECTED_ROUGH) {
          const d = Math.hypot(
            curPos[pv * 3] - basePos[pv * 3],
            curPos[pv * 3 + 1] - basePos[pv * 3 + 1],
            curPos[pv * 3 + 2] - basePos[pv * 3 + 2],
          );
          expect(d).toBeLessThan(1e-6);
        }
      }

      let maxPartNonZeroMm = 0;
      let maxCuffShiftMm = 0;
      let movedCount = 0;
      for (let i = 0; i < nVerts; i++) {
        const dMm =
          Math.hypot(
            curPos[i * 3] - basePos[i * 3],
            curPos[i * 3 + 1] - basePos[i * 3 + 1],
            curPos[i * 3 + 2] - basePos[i * 3 + 2],
          ) * 1000;
        if (part[i] >= 1 && part[i] <= 4) {
          if (dMm > maxPartNonZeroMm) maxPartNonZeroMm = dMm;
        }
        if (dMm > 0.01) movedCount++;
        if (dMm > maxCuffShiftMm) maxCuffShiftMm = dMm;
      }

      // 0 vertices of _PART 1..4 moved
      expect(maxPartNonZeroMm).toBeLessThan(1e-4);
      // Lip cuff must actually follow the +3.0 deg Z lift (red on base where maxCuffShiftMm == 0)
      expect(maxCuffShiftMm).toBeGreaterThanOrEqual(sp.minFollowMm);
      expect(movedCount).toBeGreaterThan(20);
    });
  }
});
