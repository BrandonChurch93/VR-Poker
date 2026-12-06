import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

function extractPngFromGlb(glbPath: string, imageName: string): { width: number; height: number; rgb: Uint8Array } {
  const buf = fs.readFileSync(glbPath);
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
  const boff = 20 + jlen;
  const blen = buf.readUInt32LE(boff);
  const bin = buf.subarray(boff + 8, boff + 8 + blen);

  const img = gltf.images.find((i: any) => i.name === imageName);
  expect(img, `image ${imageName} present in ${path.basename(glbPath)}`).toBeTruthy();
  const bv = gltf.bufferViews[img.bufferView];
  const png = bin.subarray(bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength);

  // Minimal PNG decoder for 8-bit RGB/RGBA non-interlaced PNGs
  let pos = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idats: Buffer[] = [];
  while (pos < png.length) {
    const len = png.readUInt32BE(pos);
    const type = png.subarray(pos + 4, pos + 8).toString("ascii");
    const data = png.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idats.push(data);
    } else if (type === "IEND") {
      break;
    }
    pos += 12 + len;
  }
  expect(bitDepth).toBe(8);
  const bpp = colorType === 2 ? 3 : colorType === 6 ? 4 : 0;
  expect(bpp).toBeGreaterThan(0);

  const raw = zlib.inflateSync(Buffer.concat(idats));
  const stride = width * bpp;
  const recon = new Uint8Array(height * stride);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const rowIn = y * (stride + 1) + 1;
    const rowOut = y * stride;
    for (let x = 0; x < stride; x++) {
      const xVal = raw[rowIn + x];
      const a = x >= bpp ? recon[rowOut + x - bpp] : 0;
      const b = y > 0 ? recon[rowOut - stride + x] : 0;
      const c = x >= bpp && y > 0 ? recon[rowOut - stride + x - bpp] : 0;
      let v = xVal;
      if (f === 1) v = (xVal + a) & 0xff;
      else if (f === 2) v = (xVal + b) & 0xff;
      else if (f === 3) v = (xVal + ((a + b) >> 1)) & 0xff;
      else if (f === 4) v = (xVal + paeth(a, b, c)) & 0xff;
      recon[rowOut + x] = v;
    }
  }
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    rgb[i * 3] = recon[i * bpp];
    rgb[i * 3 + 1] = recon[i * bpp + 1];
    rgb[i * 3 + 2] = recon[i * bpp + 2];
  }
  return { width, height, rgb };
}

function srgbToLab(r: number, g: number, b: number): [number, number, number] {
  const lin = (u: number) => {
    const c = u / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const lr = lin(r), lg = lin(g), lb = lin(b);
  const X = 0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb;
  const Y = 0.2126729 * lr + 0.7151522 * lg + 0.0721750 * lb;
  const Z = 0.0193339 * lr + 0.1191920 * lg + 0.9503041 * lb;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(X / 0.95047), fy = f(Y / 1.0), fz = f(Z / 1.08883);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function measureEyeL(glbPath: string, imageName: string) {
  const { width, height, rgb } = extractPngFromGlb(glbPath, imageName);
  const cx = width / 2, cy = height / 2;
  let coreSum = 0, coreN = 0;
  let discSum = 0, discN = 0;
  let ringL = 0, ringA = 0, ringB = 0, ringN = 0;
  let sclL = 0, sclA = 0, sclB = 0, sclN = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const r = Math.hypot(x - cx, y - cy);
      const i = (y * width + x) * 3;
      const [L, a, b] = srgbToLab(rgb[i], rgb[i + 1], rgb[i + 2]);
      if (r < 12) { coreSum += L; coreN++; }
      if (r < 14) { discSum += L; discN++; }
      if (r >= 20 && r < 34) { ringL += L; ringA += a; ringB += b; ringN++; }
      if (r >= 52 && r < 110) { sclL += L; sclA += a; sclB += b; sclN++; }
    }
  }
  const ma = ringA / ringN, mb = ringB / ringN;
  const sa = sclA / sclN, sb = sclB / sclN;
  return {
    pupilCoreL: Number((coreSum / coreN).toFixed(2)),
    pupilDiscL: Number((discSum / discN).toFixed(2)),
    irisRingL: Number((ringL / ringN).toFixed(2)),
    irisRingA: Number(ma.toFixed(2)),
    irisRingB: Number(mb.toFixed(2)),
    irisRingChroma: Number(Math.hypot(ma, mb).toFixed(2)),
    scleraL: Number((sclL / sclN).toFixed(2)),
    scleraA: Number(sa.toFixed(2)),
    scleraB: Number(sb.toFixed(2)),
    scleraChroma: Number(Math.hypot(sa, sb).toFixed(2)),
  };
}

describe("B1721 (5): Sal pupil darkened by 2 to 6 L on film and rough while iris ring L holds", () => {
  const root = path.resolve(process.cwd(), "public/assets/men");

  it("film: pupil core L* <= 0.50 (was 3.13) and pupil disc L* <= 1.50 (was 4.36) while iris ring L* holds within 48.0..50.5", () => {
    const m = measureEyeL(path.join(root, "sal-head.film.glb"), "eye_film");
    console.log("MEASURED B1721 (5) film:", m);
    expect(m.pupilCoreL).toBeLessThanOrEqual(0.5);
    expect(m.pupilDiscL).toBeLessThanOrEqual(1.5);
    expect(m.irisRingL).toBeGreaterThanOrEqual(48.0);
    expect(m.irisRingL).toBeLessThanOrEqual(50.5);
  });

  it("rough: pupil core L* <= 0.50 (was 3.13) and pupil disc L* <= 1.50 (was 4.23) while iris ring L* holds within 43.5..46.0", () => {
    const m = measureEyeL(path.join(root, "sal-head.rough.glb"), "eye_rough");
    console.log("MEASURED B1721 (5) rough:", m);
    expect(m.pupilCoreL).toBeLessThanOrEqual(0.5);
    expect(m.pupilDiscL).toBeLessThanOrEqual(1.5);
    expect(m.irisRingL).toBeGreaterThanOrEqual(43.5);
    expect(m.irisRingL).toBeLessThanOrEqual(46.0);
  });
});


describe("B1714 (6): Sal iris ring hue set to halfway chroma on both tiers while ring L* holds", () => {
  const root = path.resolve(process.cwd(), "public/assets/men");

  it("film: iris ring chroma within [11.0, 17.5] (halfway down from 31.0) and irisRingL holds within 48.0..50.5", () => {
    const m = measureEyeL(path.join(root, "sal-head.film.glb"), "eye_film");
    console.log("MEASURED B1714 (6) film:", m);
    expect(m.irisRingChroma).toBeGreaterThanOrEqual(11.0);
    expect(m.irisRingChroma).toBeLessThanOrEqual(17.5);
    expect(m.irisRingL).toBeGreaterThanOrEqual(48.0);
    expect(m.irisRingL).toBeLessThanOrEqual(50.5);
  });

  it("rough: iris ring chroma within [9.0, 15.0] (halfway down from 24.4) and irisRingL holds within 43.5..46.0", () => {
    const m = measureEyeL(path.join(root, "sal-head.rough.glb"), "eye_rough");
    console.log("MEASURED B1714 (6) rough:", m);
    expect(m.irisRingChroma).toBeGreaterThanOrEqual(9.0);
    expect(m.irisRingChroma).toBeLessThanOrEqual(15.0);
    expect(m.irisRingL).toBeGreaterThanOrEqual(43.5);
    expect(m.irisRingL).toBeLessThanOrEqual(46.0);
  });
});


function readGlbAccessor(gltf: any, bin: Buffer, accIdx: number): Float32Array {
  const acc = gltf.accessors[accIdx];
  const bv = gltf.bufferViews[acc.bufferView];
  const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const nc = acc.type === "VEC3" ? 3 : acc.type === "VEC2" ? 2 : 1;
  return new Float32Array(bin.buffer, bin.byteOffset + off, acc.count * nc);
}

function measureRestEyeOpeningsMm(glbPath: string) {
  const buf = fs.readFileSync(glbPath);
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
  const boff = 20 + jlen;
  const blen = buf.readUInt32LE(boff);
  const bin = buf.subarray(boff + 8, boff + 8 + blen);

  const getWorldPos = (nameSub: string) => {
    const nd = gltf.nodes.find((n: any) => n.mesh !== undefined && (n.name ?? "").toLowerCase().includes(nameSub));
    expect(nd, `node matching ${nameSub}`).toBeTruthy();
    const mesh = gltf.meshes[nd.mesh];
    const pos = readGlbAccessor(gltf, bin, mesh.primitives[0].attributes.POSITION);
    const t = nd.translation ?? [0, 0, 0];
    const sc = nd.scale ?? [1, 1, 1];
    const out = new Float32Array(pos.length);
    for (let i = 0; i < pos.length; i += 3) {
      out[i] = pos[i] * sc[0] + t[0];
      out[i + 1] = pos[i + 1] * sc[1] + t[1];
      out[i + 2] = pos[i + 2] * sc[2] + t[2];
    }
    return out;
  };

  const hpos = getWorldPos("head");
  const measureEye = (nameSub: string, sgn: number) => {
    const epos = getWorldPos(nameSub);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < epos.length; i += 3) {
      if (epos[i] < minX) minX = epos[i]; if (epos[i] > maxX) maxX = epos[i];
      if (epos[i + 1] < minY) minY = epos[i + 1]; if (epos[i + 1] > maxY) maxY = epos[i + 1];
      if (epos[i + 2] < minZ) minZ = epos[i + 2]; if (epos[i + 2] > maxZ) maxZ = epos[i + 2];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5, cz = (minZ + maxZ) * 0.5;
    const cols = [-4, 0, 4];
    const heights: number[] = [];
    for (const u0 of cols) {
      let upMin = Infinity, loMax = -Infinity;
      for (let i = 0; i < hpos.length; i += 3) {
        const u = (hpos[i] - cx) * sgn * 1000;
        const dy = (hpos[i + 1] - cy) * 1000;
        const dz = (hpos[i + 2] - cz) * 1000;
        if (u >= u0 - 2 && u < u0 + 2 && dz > 4) {
          if (dy > 0 && dy < 18 && dy < upMin) upMin = dy;
          if (dy < 0 && dy > -18 && dy > loMax) loMax = dy;
        }
      }
      heights.push(Number((upMin - loMax).toFixed(2)));
    }
    return heights;
  };

  const hR = measureEye("eyeball_r", -1);
  const hL = measureEye("eyeball_l", 1);
  const diffs = hR.map((v, idx) => Number(Math.abs(v - hL[idx]).toFixed(2)));
  const maxDiffMm = Math.max(...diffs);
  // At seat 3x (~1.5 px/mm), 1 px corresponds to ~0.67 mm; enforce <= 0.65 mm across center columns (-4, 0, +4 mm)
  return { hR_mm: hR, hL_mm: hL, diffs_mm: diffs, maxDiffMm, estDiffPx3x: Number((maxDiffMm * 1.5).toFixed(2)) };
}

describe("B1751 (3): Sal rest eye openings L vs R within 1 px (<= 0.65 mm across u = -4, 0, +4 mm) on both tiers", () => {
  const root = path.resolve(process.cwd(), "public/assets/men");

  it("film: L and R rest eye openings match within 0.65 mm (<= 1 px at seat 3x)", () => {
    const m = measureRestEyeOpeningsMm(path.join(root, "sal-head.film.glb"));
    console.log("MEASURED B1751 (3) film:", m);
    expect(m.maxDiffMm).toBeLessThanOrEqual(0.65);
  });

  it("rough: L and R rest eye openings match within 0.65 mm (<= 1 px at seat 3x)", () => {
    const m = measureRestEyeOpeningsMm(path.join(root, "sal-head.rough.glb"));
    console.log("MEASURED B1751 (3) rough:", m);
    expect(m.maxDiffMm).toBeLessThanOrEqual(0.65);
  });
});

describe("B1751 (3) whites: Sal sclera grey-brown and darker than lower lid rim (<= 55.0 L*, warm b* >= 5.0) on both tiers", () => {
  const root = path.resolve(process.cwd(), "public/assets/men");

  it("film: sclera is warm grey-brown (L* in [48.0, 55.0], b* >= 5.0, chroma in [5.5, 14.0]) and darker than lower-lid rim (58.05 L*)", () => {
    const m = measureEyeL(path.join(root, "sal-head.film.glb"), "eye_film");
    console.log("MEASURED B1751 (3) whites film:", m);
    expect(m.scleraL).toBeGreaterThanOrEqual(48.0);
    expect(m.scleraL).toBeLessThanOrEqual(55.0);
    expect(m.scleraB).toBeGreaterThanOrEqual(5.0);
    expect(m.scleraChroma).toBeGreaterThanOrEqual(5.5);
    expect(m.scleraChroma).toBeLessThanOrEqual(14.0);
  });

  it("rough: sclera is warm grey-brown (L* in [48.0, 55.0], b* >= 5.0, chroma in [5.5, 14.0]) and darker than lower-lid rim (57.49 L*)", () => {
    const m = measureEyeL(path.join(root, "sal-head.rough.glb"), "eye_rough");
    console.log("MEASURED B1751 (3) whites rough:", m);
    expect(m.scleraL).toBeGreaterThanOrEqual(48.0);
    expect(m.scleraL).toBeLessThanOrEqual(55.0);
    expect(m.scleraB).toBeGreaterThanOrEqual(5.0);
    expect(m.scleraChroma).toBeGreaterThanOrEqual(5.5);
    expect(m.scleraChroma).toBeLessThanOrEqual(14.0);
  });
});
