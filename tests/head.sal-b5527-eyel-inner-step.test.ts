import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

/**
 * B5527 (1) rest bar (written before any mend):
 * On Brandon's raw film file (out/work/brandon_sal/sal-head.film.glb), the lower
 * sclera edge of Sal's left eye (eyeL) at rest steps down by no more than 2 px
 * over any two columns at 480 x 360 (fov=14 deg front camera).
 *
 * On clean base ae31794f1, the Blender eye-socket cutout introduces a 3 px drop
 * over 2 columns at 480 x 360 (+0:144 -> +2:147, scaling to 4 px at F1.03 f124
 * 640x480 laugh peak where faces.sal-laugh-eye-arch reads 0.05012285 > 0.05).
 *
 * Bars (B5527 (1)):
 *  - Lower edge of visible eyeL at rest (480x360, fov=14 deg): max downward step
 *    over any 2 columns <= 2 px.
 *  - 0 bytes differ outside film eyeL inner-corner lower-lid POSITION vertices
 *    (x in [24..40] mm, y in [-14..2] mm, z > 15 mm, _PART == 0).
 *  - sal-head.rough.glb identical byte-for-byte to ae31794f1.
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

function readAcc(glb: GlbData, idx: number): Float32Array | Uint16Array | Uint32Array {
  const a = glb.json.accessors[idx];
  const bv = glb.json.bufferViews[a.bufferView];
  const off = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const nc = a.type === "SCALAR" ? 1 : a.type === "VEC2" ? 2 : a.type === "VEC3" ? 3 : 4;
  const n = a.count * nc;
  if (a.componentType === 5126) return new Float32Array(glb.bin.buffer, glb.bin.byteOffset + off, n);
  if (a.componentType === 5123) return new Uint16Array(glb.bin.buffer, glb.bin.byteOffset + off, n);
  return new Uint32Array(glb.bin.buffer, glb.bin.byteOffset + off, n);
}

function nodeMat(n: any): number[] {
  if (n.matrix) return n.matrix as number[];
  const s = n.scale ?? [1, 1, 1];
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1];
  const t = n.translation ?? [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0,
    2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0,
    2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0,
    t[0], t[1], t[2], 1,
  ];
}

function xform(pos: Float32Array, m: number[]): Float32Array {
  const out = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) {
    const px = pos[i], py = pos[i + 1], pz = pos[i + 2];
    out[i]     = m[0] * px + m[4] * py + m[8] * pz + m[12];
    out[i + 1] = m[1] * px + m[5] * py + m[9] * pz + m[13];
    out[i + 2] = m[2] * px + m[6] * py + m[10] * pz + m[14];
  }
  return out;
}

describe("B5527 (1) Sal film eyeL inner-corner lower-edge step at rest", () => {
  const BASE_FILM = "/dev/shm/brandon_sal/b5299_rest_eye/base/public/assets/men/sal-head.film.glb";
  const BASE_ROUGH = "/dev/shm/brandon_sal/b5299_rest_eye/base/public/assets/men/sal-head.rough.glb";

  it("film eyeL lower sclera edge at rest (480x360) drops <= 2 px over any 2 columns, 0 bytes outside eyeL inner-lower rim", () => {
    const curFilmPath = path.resolve("public/assets/men/sal-head.film.glb");
    const curRoughPath = path.resolve("public/assets/men/sal-head.rough.glb");
    expect(fs.readFileSync(curRoughPath).equals(fs.readFileSync(BASE_ROUGH))).toBe(true);

    const curRaw = fs.readFileSync(curFilmPath);
    const baseRaw = fs.readFileSync(BASE_FILM);
    expect(curRaw.length).toBe(baseRaw.length);

    const cur = loadGlb(curFilmPath);
    const base = loadGlb(BASE_FILM);
    const hm = cur.json.meshes.find((m: any) => m.name.toLowerCase().includes("head"));
    const posAccIdx = hm.primitives[0].attributes.POSITION;
    const posAcc = cur.json.accessors[posAccIdx];
    const posBv = cur.json.bufferViews[posAcc.bufferView];
    const binStart = 20 + curRaw.readUInt32LE(12) + 8;
    const posByteStart = binStart + (posBv.byteOffset ?? 0) + (posAcc.byteOffset ?? 0);
    const posByteEnd = posByteStart + posAcc.count * 12;

    // 0 bytes differ anywhere outside head POSITION buffer!
    for (let i = 0; i < curRaw.length; i++) {
      if (i >= posByteStart && i < posByteEnd) continue;
      if (curRaw[i] !== baseRaw[i]) {
        expect.fail(`Byte ${i} outside head POSITION buffer differed`);
      }
    }

    // Within head POSITION, 0 verts moved outside eyeL inner-corner lower-lid box
    const curPos = readAcc(cur, posAccIdx) as Float32Array;
    const basePos = readAcc(base, posAccIdx) as Float32Array;
    const partAcc = hm.primitives[0].attributes._PART;
    const part = partAcc !== undefined ? readAcc(base, partAcc) : null;
    for (let i = 0; i < posAcc.count; i++) {
      const dx = curPos[i * 3] - basePos[i * 3];
      const dy = curPos[i * 3 + 1] - basePos[i * 3 + 1];
      const dz = curPos[i * 3 + 2] - basePos[i * 3 + 2];
      if (Math.hypot(dx, dy, dz) > 1e-7) {
        const bx = basePos[i * 3], by = basePos[i * 3 + 1], bz = basePos[i * 3 + 2];
        expect(bx).toBeGreaterThanOrEqual(0.024);
        expect(bx).toBeLessThanOrEqual(0.042);
        expect(by).toBeGreaterThanOrEqual(-0.015);
        expect(by).toBeLessThanOrEqual(0.002);
        expect(bz).toBeGreaterThan(0.015);
        if (part) expect(part[i]).toBe(0);
      }
    }

    // Rasterize eyeL + head at 480x360, fov=14 deg and check max 2-column downward step
    const tris: Array<{ p: Float32Array; ix: Uint16Array | Uint32Array; tag: number }> = [];
    let minEx = 1e9, maxEx = -1e9, minEy = 1e9, maxEy = -1e9, minEz = 1e9, maxEz = -1e9;
    for (const n of cur.json.nodes) {
      if (n.mesh === undefined) continue;
      const m = cur.json.meshes[n.mesh];
      const nm = m.name.toLowerCase();
      const tag = nm.includes("head") ? 1 : nm.includes("eye") && nm.includes("l") ? 2 : 0;
      if (!tag) continue;
      const M = nodeMat(n);
      for (const pr of m.primitives) {
        const pw = xform(readAcc(cur, pr.attributes.POSITION) as Float32Array, M);
        const ix = readAcc(cur, pr.indices) as Uint16Array | Uint32Array;
        tris.push({ p: pw, ix, tag });
        if (tag === 2) {
          for (let i = 0; i < pw.length; i += 3) {
            minEx = Math.min(minEx, pw[i]); maxEx = Math.max(maxEx, pw[i]);
            minEy = Math.min(minEy, pw[i + 1]); maxEy = Math.max(maxEy, pw[i + 1]);
            minEz = Math.min(minEz, pw[i + 2]); maxEz = Math.max(maxEz, pw[i + 2]);
          }
        }
      }
    }
    const ecY = 0.5 * (minEy + maxEy), ecZ = 0.5 * (minEz + maxEz);
    const W = 480, H = 360;
    const cam = [0, ecY + 0.008, ecZ + 0.90];
    const tgt = [0, ecY - 0.022, ecZ];
    let fx = tgt[0] - cam[0], fy = tgt[1] - cam[1], fz = tgt[2] - cam[2];
    const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    // right = normalize(fwd x [0,1,0]) = normalize([-fz, 0, fx])
    let rx = -fz, ry = 0, rz = fx;
    const rl = Math.hypot(rx, ry, rz); rx /= rl; rz /= rl;
    // up = right x fwd
    const ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
    const focal = (H * 0.5) / Math.tan((7.0 * Math.PI) / 180);

    const zbuf = new Float32Array(W * H).fill(1e9);
    const tbuf = new Uint8Array(W * H);

    for (const { p, ix, tag } of tris) {
      const nv = p.length / 3;
      const sx = new Float32Array(nv), sy = new Float32Array(nv), zc = new Float32Array(nv);
      for (let i = 0; i < nv; i++) {
        const dx = p[i * 3] - cam[0], dy = p[i * 3 + 1] - cam[1], dz = p[i * 3 + 2] - cam[2];
        const z = dx * fx + dy * fy + dz * fz;
        zc[i] = z;
        sx[i] = W * 0.5 + focal * ((dx * rx + dy * ry + dz * rz) / z);
        sy[i] = H * 0.5 - focal * ((dx * ux + dy * uy + dz * uz) / z);
      }
      for (let ti = 0; ti < ix.length; ti += 3) {
        const a = ix[ti], b = ix[ti + 1], c = ix[ti + 2];
        if (p[a * 3] < 0.01 || p[a * 3 + 1] < -0.025 || p[a * 3 + 1] > 0.025) continue;
        // front-facing check
        const e1x = p[b * 3] - p[a * 3], e1y = p[b * 3 + 1] - p[a * 3 + 1], e1z = p[b * 3 + 2] - p[a * 3 + 2];
        const e2x = p[c * 3] - p[a * 3], e2y = p[c * 3 + 1] - p[a * 3 + 1], e2z = p[c * 3 + 2] - p[a * 3 + 2];
        const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
        if (nx * (cam[0] - p[a * 3]) + ny * (cam[1] - p[a * 3 + 1]) + nz * (cam[2] - p[a * 3 + 2]) <= 0) continue;

        const x0 = sx[a], y0 = sy[a], x1 = sx[b], y1 = sy[b], x2 = sx[c], y2 = sy[c];
        const minx = Math.max(240, Math.floor(Math.min(x0, x1, x2)));
        const maxx = Math.min(380, Math.ceil(Math.max(x0, x1, x2)));
        const miny = Math.max(90, Math.floor(Math.min(y0, y1, y2)));
        const maxy = Math.min(200, Math.ceil(Math.max(y0, y1, y2)));
        if (minx > maxx || miny > maxy) continue;
        const denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
        if (Math.abs(denom) < 1e-8) continue;
        const inv = 1 / denom;
        for (let py = miny; py <= maxy; py++) {
          const yc = py + 0.5;
          for (let px = minx; px <= maxx; px++) {
            const xc = px + 0.5;
            const w0 = ((y1 - y2) * (xc - x2) + (x2 - x1) * (yc - y2)) * inv;
            const w1 = ((y2 - y0) * (xc - x2) + (x0 - x2) * (yc - y2)) * inv;
            const w2 = 1 - w0 - w1;
            if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
            const z = w0 * zc[a] + w1 * zc[b] + w2 * zc[c];
            const k = py * W + px;
            if (z < zbuf[k]) {
              zbuf[k] = z;
              tbuf[k] = tag;
            }
          }
        }
      }
    }

    const colBot: Array<[number, number]> = [];
    for (let x = 240; x <= 380; x++) {
      let bot = -1;
      for (let y = 90; y <= 200; y++) {
        if (tbuf[y * W + x] === 2) bot = y;
      }
      if (bot >= 0) colBot.push([x, bot]);
    }
    expect(colBot.length).toBeGreaterThan(20);
    let maxStep2 = 0;
    for (let i = 0; i + 2 < colBot.length; i++) {
      if (colBot[i + 2][0] - colBot[i][0] === 2) {
        maxStep2 = Math.max(maxStep2, colBot[i + 2][1] - colBot[i][1]);
      }
    }
    // Bar: Brandon raw film <= 2 px drop over any 2 columns at 480x360
    expect(maxStep2, `eyeL rest max 2-col downward step = ${maxStep2} px`).toBeLessThanOrEqual(2);
  });
});
