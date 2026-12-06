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

function srgbToLabL(r: number, g: number, b: number): number {
  const lin = (u: number) => {
    const c = u / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const Y = 0.2126729 * lin(r) + 0.7151522 * lin(g) + 0.0721750 * lin(b);
  const fy = Y > 0.008856 ? Math.cbrt(Y) : 7.787 * Y + 16 / 116;
  return 116 * fy - 16;
}

function measureEyeL(glbPath: string, imageName: string) {
  const { width, height, rgb } = extractPngFromGlb(glbPath, imageName);
  const cx = width / 2, cy = height / 2;
  let coreSum = 0, coreN = 0;
  let discSum = 0, discN = 0;
  let ringSum = 0, ringN = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const r = Math.hypot(x - cx, y - cy);
      const i = (y * width + x) * 3;
      const L = srgbToLabL(rgb[i], rgb[i + 1], rgb[i + 2]);
      if (r < 12) { coreSum += L; coreN++; }
      if (r < 14) { discSum += L; discN++; }
      if (r >= 20 && r < 34) { ringSum += L; ringN++; }
    }
  }
  return {
    pupilCoreL: Number((coreSum / coreN).toFixed(2)),
    pupilDiscL: Number((discSum / discN).toFixed(2)),
    irisRingL: Number((ringSum / ringN).toFixed(2)),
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
