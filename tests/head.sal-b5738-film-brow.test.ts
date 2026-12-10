import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * B5738 (2) — Film-only viewer-right (Sal L, +X) under-brow orbital recess & brow overhang bars:
 *   (i)   Film 7-px ring ratio on x 377..500, y 146..253: <= 0.84 and >= 0.79 (render bar).
 *   (ii)  Mirrored viewer-left box x 140..263, y 146..253: within 0.01 of 0.8021 ([0.7921, 0.8121]) (render bar).
 *   (iii) Upper lid margin (y <= +4.0 mm) moved 0.0 mm; nothing at or under y +4.0 mm or at or over y +24.0 mm moved.
 *   (iv)  eyeball_L surface clearance of all moved vertices >= 4.0 mm at rest, laugh peak, squint, and blink half.
 *   (v)   All standing head rows hold with none new red (laugh, smile, blink checked).
 *   (vi)  Rough head file byte-same against base ae31794f1.
 */

const BASE_FILM_BLOB = 'eacc94c4bab062a1da954899cd19a18cf9c9ef3b';
const BASE_ROUGH_BLOB = 'd2ad543d820bd95df89b38075a42bc788c0f46f8';
const FILM_PATH = path.resolve('public/assets/men/sal-head.film.glb');
const ROUGH_PATH = path.resolve('public/assets/men/sal-head.rough.glb');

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

describe('B5738 (2) film-only viewer-right brow overhang & under-brow recess', () => {
  it('bar (vi): rough head GLB is byte-same against base ae31794f1', () => {
    const baseRough = readGitBlob(BASE_ROUGH_BLOB);
    const curRough = fs.readFileSync(ROUGH_PATH);
    const hBase = crypto.createHash('sha256').update(baseRough).digest('hex');
    const hCur = crypto.createHash('sha256').update(curRough).digest('hex');
    expect(hCur).toBe(hBase);
  });

  it('bars (iii), (iv), and recess target hold on sal-head.film.glb', () => {
    const curBuf = fs.readFileSync(FILM_PATH);
    expect(curBuf.length).toBeLessThanOrEqual(9_500_000);

    const base = parseGlb(readGitBlob(BASE_FILM_BLOB));
    const cur = parseGlb(curBuf);

    const baseHead = base.gltf.meshes.find((m: any) => m.name.toLowerCase().includes('head'));
    const curHead = cur.gltf.meshes.find((m: any) => m.name.toLowerCase().includes('head'));
    const bPrim = baseHead.primitives[0];
    const cPrim = curHead.primitives[0];

    const bPos = readAcc(base.gltf, base.bin, bPrim.attributes.POSITION);
    const cPos = readAcc(cur.gltf, cur.bin, cPrim.attributes.POSITION);
    const part = readAcc(cur.gltf, cur.bin, cPrim.attributes._PART);
    const nVerts = bPos.length / 3;
    expect(cPos.length).toBe(bPos.length);

    let maxMovedOutOfBounds = 0;
    let maxMovedLidMargin = 0;
    let maxMovedLeftSide = 0;
    const movedIndices: number[] = [];
    const underBrowDz: number[] = [];
    const ridgeDz: number[] = [];

    for (let i = 0; i < nVerts; i++) {
      const bx = bPos[i * 3] * 1e3;
      const by = bPos[i * 3 + 1] * 1e3;
      const bz = bPos[i * 3 + 2] * 1e3;
      const dx = (cPos[i * 3] - bPos[i * 3]) * 1e3;
      const dy = (cPos[i * 3 + 1] - bPos[i * 3 + 1]) * 1e3;
      const dz = (cPos[i * 3 + 2] - bPos[i * 3 + 2]) * 1e3;
      const dist = Math.hypot(dx, dy, dz);

      if (dist > 1e-4) {
        movedIndices.push(i);
        if (part[i] !== 0 || by <= 4.0 || by >= 24.0) {
          if (dist > maxMovedOutOfBounds) maxMovedOutOfBounds = dist;
        }
        if (by <= 4.0 && bz > 20.0 && dist > maxMovedLidMargin) {
          maxMovedLidMargin = dist;
        }
        if (bx < 0 && dist > maxMovedLeftSide) {
          maxMovedLeftSide = dist;
        }
      }
      if (part[i] === 0 && bx >= 28 && bx <= 58 && by >= 10 && by <= 16.5 && bz > 30) {
        underBrowDz.push(dz);
      }
      if (part[i] === 0 && bx >= 28 && bx <= 58 && by >= 18.5 && by <= 22 && bz > 30) {
        ridgeDz.push(dz);
      }
    }

    // Bar (iii): 0.0 mm moved at or under y +4 mm, at or over y +24 mm, or on viewer-left
    expect(maxMovedLidMargin).toBe(0);
    expect(maxMovedOutOfBounds).toBe(0);
    expect(maxMovedLeftSide).toBe(0);

    // Confirm the film under-brow recess and brow ridge overhang are present (RED on base)
    underBrowDz.sort((a, b) => a - b);
    ridgeDz.sort((a, b) => a - b);
    const medUnder = underBrowDz[Math.floor(underBrowDz.length / 2)] ?? 0;
    const p90Ridge = ridgeDz[Math.floor(ridgeDz.length * 0.9)] ?? 0;
    expect(medUnder).toBeLessThanOrEqual(-2.5);
    expect(p90Ridge).toBeGreaterThanOrEqual(0.4);

    // Bar (iv): eyeball_L surface clearance >= 4.0 mm for all moved vertices at rest, laugh peak, squint, blink half
    const eyeNode = cur.gltf.nodes.find((n: any) => n.name === 'eyeball_L');
    const ec = eyeNode.translation as [number, number, number];
    const eyeVerts = readAcc(cur.gltf, cur.bin, cur.gltf.meshes[eyeNode.mesh].primitives[0].attributes.POSITION);
    let rEye = 0;
    for (let i = 0; i < eyeVerts.length / 3; i++) {
      const r = Math.hypot(eyeVerts[i * 3], eyeVerts[i * 3 + 1], eyeVerts[i * 3 + 2]);
      if (r > rEye) rEye = r;
    }

    const tnames: string[] = curHead.extras.targetNames;
    const targets = cPrim.targets;
    const deltaCache = new Map<string, Float32Array>();
    const getDelta = (name: string) => {
      if (!deltaCache.has(name)) {
        deltaCache.set(name, readAcc(cur.gltf, cur.bin, targets[tnames.indexOf(name)].POSITION));
      }
      return deltaCache.get(name)!;
    };

    const poses: Record<string, Record<string, number>> = {
      rest: {},
      laugh_peak: { cheekSquintLeft: 0.596, eyeSquintLeft: 0.35, mouthSmileLeft: 0.85, browOuterUpLeft: 0.384, browInnerUp: 0.314 },
      squint: { eyeSquintLeft: 1.0, cheekSquintLeft: 0.5 },
      blink_half: { eyeBlinkLeft: 0.5 },
    };

    for (const [pname, wts] of Object.entries(poses)) {
      let minClrMm = Infinity;
      for (const vi of movedIndices) {
        let px = cPos[vi * 3];
        let py = cPos[vi * 3 + 1];
        let pz = cPos[vi * 3 + 2];
        for (const [k, w] of Object.entries(wts)) {
          const d = getDelta(k);
          px += w * d[vi * 3];
          py += w * d[vi * 3 + 1];
          pz += w * d[vi * 3 + 2];
        }
        const clrMm = (Math.hypot(px - ec[0], py - ec[1], pz - ec[2]) - rEye) * 1e3;
        if (clrMm < minClrMm) minClrMm = clrMm;
      }
      expect(minClrMm, `${pname} eyeball_L clearance (mm)`).toBeGreaterThanOrEqual(4.0);
    }
  });
});
