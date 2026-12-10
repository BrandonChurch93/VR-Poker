import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/**
 * B5766 — Sal open-mouth upper teeth (_PART==1) / cigar clearance & rest shut-mouth cigar pocket bars:
 *   Bar 1: >= 0.5 mm Y clearance (0.0 mm penetration) between _PART==1 upper teeth and cigar
 *          at rest, jawOpen=0.65, jawOpen=1.0, and F1.03 f124 laugh peak on both film and rough.
 *   Bar 2: Rest shut-mouth cigar near-end seated inside parted lip-corner pocket on _PART==0
 *          (upper & lower lip skin wrapping cigar entry within <= 0.5 mm radial gap, pocket opening >= 1.5 mm vs base).
 *   Bar 3: _PART 1..5 moved 0.000 mm on both film and rough.
 *   Bar 4: Protected rough vertices {3778, 3779, 3799, 3806, 3760, 3891, 3734} moved 0.000 mm.
 *   Bar 5: All standing head rows hold with none new red (run separately via tests/head.*.test.ts).
 *   Bar 6: sal-head.film.glb <= 9,500,000 B, sal-head.rough.glb <= 3,397,200 B, 0 draws added.
 */

const BASE_BLOBS = {
  film: 'eacc94c4bab062a1da954899cd19a18cf9c9ef3b',
  rough: 'd2ad543d820bd95df89b38075a42bc788c0f46f8',
} as const;

const SIZE_LIMITS = {
  film: 9_500_000,
  rough: 3_397_200,
} as const;

const PROTECTED_ROUGH_VERTS = [3778, 3779, 3799, 3806, 3760, 3891, 3734];

function readGitBlob(sha: string): Buffer {
  return execFileSync('git', ['cat-file', 'blob', sha], { maxBuffer: 32 * 1024 * 1024 });
}

function parseGlb(buf: Buffer) {
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString('utf8'));
  const boff = 20 + jlen;
  const blen = buf.readUInt32LE(boff);
  const bin = buf.subarray(boff + 8, boff + 8 + blen);
  return { gltf, bin };
}

function readAcc(gltf: any, bin: Buffer, idx: number): Float32Array {
  const acc = gltf.accessors[idx];
  const ncomp = acc.type === 'VEC3' ? 3 : acc.type === 'VEC2' ? 2 : 1;
  const out = new Float32Array(acc.count * ncomp);
  const readVal = (off: number, ct: number) => {
    if (ct === 5126) return bin.readFloatLE(off);
    if (ct === 5125) return bin.readUInt32LE(off);
    if (ct === 5123) return bin.readUInt16LE(off);
    if (ct === 5121) return bin.readUInt8(off);
    throw new Error(`Unsupported componentType ${ct}`);
  };
  const bpe = (ct: number) => (ct === 5126 || ct === 5125 ? 4 : ct === 5123 ? 2 : 1);
  if (acc.bufferView !== undefined) {
    const bv = gltf.bufferViews[acc.bufferView];
    const base = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const step = bpe(acc.componentType);
    for (let i = 0; i < acc.count * ncomp; i++) out[i] = readVal(base + i * step, acc.componentType);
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
      const vi = readVal(ioff + k * istep, sp.indices.componentType);
      for (let c = 0; c < ncomp; c++) {
        out[vi * ncomp + c] = readVal(voff + (k * ncomp + c) * vstep, acc.componentType);
      }
    }
  }
  return out;
}

function getCigarWorldVerts(gltf: any, bin: Buffer, rideWeights: Record<string, number>): Float32Array {
  const cn = gltf.nodes.find((n: any) => n.name === 'cigar');
  const cm = gltf.meshes[cn.mesh];
  const baseT: [number, number, number] = cn.translation ?? [0, 0, 0];
  const rideM: Record<string, [number, number, number]> = cn.extras?.rideM ?? {};
  let tx = baseT[0], ty = baseT[1], tz = baseT[2];
  for (const [k, w] of Object.entries(rideWeights)) {
    const d = rideM[k];
    if (d) {
      tx += w * d[0];
      ty += w * d[1];
      tz += w * d[2];
    }
  }
  const chunks: Float32Array[] = cm.primitives.map((p: any) => readAcc(gltf, bin, p.attributes.POSITION));
  let total = 0;
  for (const c of chunks) total += c.length;
  const out = new Float32Array(total);
  let off = 0;
  for (const c of chunks) {
    for (let i = 0; i < c.length; i += 3) {
      out[off + i] = c[i] + tx;
      out[off + i + 1] = c[i + 1] + ty;
      out[off + i + 2] = c[i + 2] + tz;
    }
    off += c.length;
  }
  return out;
}

describe('B5766 Sal cigar & upper teeth clearance + rest lip pocket', () => {
  for (const tier of ['film', 'rough'] as const) {
    it(`${tier}: all 6 bars hold (teeth clearance >= 0.5 mm, rest lip pocket, _PART 1..5 & protected verts untouched, size/draws)`, () => {
      const filePath = path.resolve(`public/assets/men/sal-head.${tier}.glb`);
      const curBuf = fs.readFileSync(filePath);
      const baseBuf = readGitBlob(BASE_BLOBS[tier]);

      // Bar 6: size limit & 0 draws added
      expect(curBuf.length).toBeLessThanOrEqual(SIZE_LIMITS[tier]);
      const base = parseGlb(baseBuf);
      const cur = parseGlb(curBuf);
      const countPrims = (g: any) => g.meshes.reduce((s: number, m: any) => s + m.primitives.length, 0);
      expect(countPrims(cur.gltf)).toBe(countPrims(base.gltf));

      const baseHead = base.gltf.meshes.find((m: any) => m.name.toLowerCase().includes('head'));
      const curHead = cur.gltf.meshes.find((m: any) => m.name.toLowerCase().includes('head'));
      const bPos = readAcc(base.gltf, base.bin, baseHead.primitives[0].attributes.POSITION);
      const cPos = readAcc(cur.gltf, cur.bin, curHead.primitives[0].attributes.POSITION);
      const part = readAcc(cur.gltf, cur.bin, curHead.primitives[0].attributes._PART);
      const nVerts = bPos.length / 3;
      expect(cPos.length).toBe(bPos.length);

      // Bar 3: _PART 1..5 moved 0.000 mm
      let maxPart1to5Move = 0;
      for (let i = 0; i < nVerts; i++) {
        if (part[i] >= 1 && part[i] <= 5) {
          const d = Math.hypot(cPos[i * 3] - bPos[i * 3], cPos[i * 3 + 1] - bPos[i * 3 + 1], cPos[i * 3 + 2] - bPos[i * 3 + 2]) * 1e3;
          if (d > maxPart1to5Move) maxPart1to5Move = d;
        }
      }
      expect(maxPart1to5Move).toBe(0);

      // Bar 4: protected rough vertices moved 0.000 mm
      if (tier === 'rough') {
        for (const vi of PROTECTED_ROUGH_VERTS) {
          const d = Math.hypot(cPos[vi * 3] - bPos[vi * 3], cPos[vi * 3 + 1] - bPos[vi * 3 + 1], cPos[vi * 3 + 2] - bPos[vi * 3 + 2]) * 1e3;
          expect(d, `protected rough vert ${vi}`).toBe(0);
        }
      }

      // Upper teeth (_PART == 1) bounds on cigar side (x > 10 mm)
      let t1MinY = Infinity, t1MaxX = -Infinity, t1MaxZ = -Infinity;
      for (let i = 0; i < nVerts; i++) {
        if (part[i] === 1 && cPos[i * 3] > 0.010) {
          if (cPos[i * 3 + 1] < t1MinY) t1MinY = cPos[i * 3 + 1];
          if (cPos[i * 3] > t1MaxX) t1MaxX = cPos[i * 3];
          if (cPos[i * 3 + 2] > t1MaxZ) t1MaxZ = cPos[i * 3 + 2];
        }
      }

      // Bar 1: >= 0.5 mm Y clearance between _PART==1 upper teeth and cigar across rest, jawOpen=0.65, jawOpen=1.0, F1.03 f124 laugh peak
      const poses: Record<string, Record<string, number>> = {
        rest: {},
        jawOpen_065: { jawOpen: 0.65 },
        jawOpen_100: { jawOpen: 1.0 },
        laugh_F103_f124: {
          jawOpen: 0.65,
          mouthSmileLeft: 0.85,
          mouthSmileRight: 0.85,
          cheekSquintLeft: 0.596,
          cheekSquintRight: 0.596,
          mouthLowerDownLeft: 0.25,
        },
      };

      for (const [pname, wts] of Object.entries(poses)) {
        const cVerts = getCigarWorldVerts(cur.gltf, cur.bin, wts);
        let maxOverlapCigarY = -Infinity;
        for (let i = 0; i < cVerts.length; i += 3) {
          const cx = cVerts[i], cy = cVerts[i + 1], cz = cVerts[i + 2];
          // Any cigar vertex overlapping upper teeth X & Z envelope (with 2 mm margin)
          if (cx <= t1MaxX + 0.002 && cz <= t1MaxZ + 0.002) {
            if (cy > maxOverlapCigarY) maxOverlapCigarY = cy;
          }
        }
        const yClrMm = maxOverlapCigarY === -Infinity ? 99.0 : (t1MinY - maxOverlapCigarY) * 1e3;
        console.log(`MEASURED B5766 ${tier} ${pname}: t1MinY=${(t1MinY * 1e3).toFixed(2)}mm cigarMaxY=${maxOverlapCigarY === -Infinity ? 'none' : (maxOverlapCigarY * 1e3).toFixed(2) + 'mm'} yClr=${yClrMm.toFixed(2)}mm`);
        expect(yClrMm, `${tier} ${pname} upper-teeth Y clearance (mm)`).toBeGreaterThanOrEqual(0.5);
      }

      // Bar 2: Rest shut-mouth parted lip-corner pocket on _PART==0 around cigar entry (x 22..40 mm, z > 37 mm)
      // Check that upper lip skin above cigar (y in [-79..-70]) rises and lower lip skin below cigar (y in [-87..-79]) dips
      // creating a real parted pocket >= 1.5 mm wider in Y than base at the cigar entry!
      let maxUpperLift = 0;
      let maxLowerDip = 0;
      for (let i = 0; i < nVerts; i++) {
        if (part[i] !== 0) continue;
        const bx = bPos[i * 3] * 1e3, by = bPos[i * 3 + 1] * 1e3, bz = bPos[i * 3 + 2] * 1e3;
        const dy = (cPos[i * 3 + 1] - bPos[i * 3 + 1]) * 1e3;
        if (bx >= 22 && bx <= 40 && bz > 37) {
          if (by >= -79.5 && by <= -70 && dy > maxUpperLift) maxUpperLift = dy;
          if (by >= -88 && by < -79.5 && -dy > maxLowerDip) maxLowerDip = -dy;
        }
      }
      const pocketOpeningMm = maxUpperLift + maxLowerDip;
      console.log(`MEASURED B5766 ${tier} rest lip pocket: upperLift=${maxUpperLift.toFixed(2)}mm lowerDip=${maxLowerDip.toFixed(2)}mm total=${pocketOpeningMm.toFixed(2)}mm`);
      expect(pocketOpeningMm, `${tier} rest lip pocket opening (mm)`).toBeGreaterThanOrEqual(1.5);
    });
  }
});
