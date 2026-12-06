// Built-head face picture tests (B401 item 2, Faults 9, 18, 19):
// Sal, Vince, and Donnie are rendered by one studio script (tools/render-portraits.mjs)
// with the same ground, same framing, same light, and zero second grading.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";

interface RawPng {
  width: number;
  height: number;
  rgba: Uint8Array;
}

const decodePng = (buf: Buffer): RawPng => {
  // Minimal standard 8-bit RGB/RGBA PNG decoder using Node built-in zlib.
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buf.subarray(0, 8).equals(sig)) throw new Error("Not a PNG");
  let off = 8;
  let width = 0;
  let height = 0;
  let colorType = 6;
  const idat: Buffer[] = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString("ascii");
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    off += 12 + len;
  }
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
  if (bpp === 0) throw new Error(`Unsupported PNG colorType ${colorType}`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const recon = new Uint8Array(height * stride);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowOff = y * stride;
    const srcOff = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const v = raw[srcOff + x];
      const a = x >= bpp ? recon[rowOff + x - bpp] : 0;
      const b = y > 0 ? recon[rowOff - stride + x] : 0;
      const c = x >= bpp && y > 0 ? recon[rowOff - stride + x - bpp] : 0;
      let out = v;
      if (filter === 1) out = (v + a) & 0xff;
      else if (filter === 2) out = (v + b) & 0xff;
      else if (filter === 3) out = (v + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) out = (v + paeth(a, b, c)) & 0xff;
      recon[rowOff + x] = out;
    }
  }
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0, j = 0; i < width * height; i++) {
    rgba[i * 4] = recon[j++];
    rgba[i * 4 + 1] = recon[j++];
    rgba[i * 4 + 2] = recon[j++];
    rgba[i * 4 + 3] = bpp === 4 ? recon[j++] : 255;
  }
  return { width, height, rgba };
};

const pixelAt = (png: RawPng, x: number, y: number): [number, number, number] => {
  const i = (y * png.width + x) * 4;
  return [png.rgba[i], png.rgba[i + 1], png.rgba[i + 2]];
};

describe("built-head caption face pictures (B401 item 2)", () => {
  const names = ["sal", "vince", "donnie"] as const;
  const loaded = names.map((name) => ({
    name,
    png: decodePng(readFileSync(resolve(process.cwd(), `public/assets/ui/portrait-${name}.png`))),
  }));

  it("renders all three men at 512x512 on the exact same studio ground", () => {
    for (const { png } of loaded) {
      expect(png.width).toBe(512);
      expect(png.height).toBe(512);
    }
    const baseCorner = pixelAt(loaded[0].png, 16, 16);
    for (const { png } of loaded) {
      const c = pixelAt(png, 16, 16);
      expect(Math.abs(c[0] - baseCorner[0])).toBeLessThanOrEqual(3);
      expect(Math.abs(c[1] - baseCorner[1])).toBeLessThanOrEqual(3);
      expect(Math.abs(c[2] - baseCorner[2])).toBeLessThanOrEqual(3);
    }
  });

  it("produces three distinct faces with clean headroom and no red second-grading cast", () => {
    // Distinct faces in center region
    for (let a = 0; a < loaded.length; a++) {
      for (let b = a + 1; b < loaded.length; b++) {
        let sum = 0;
        let n = 0;
        for (let y = 140; y < 340; y += 4) {
          for (let x = 160; x < 350; x += 4) {
            const pa = pixelAt(loaded[a].png, x, y);
            const pb = pixelAt(loaded[b].png, x, y);
            sum += Math.abs(pa[0] - pb[0]) + Math.abs(pa[1] - pb[1]) + Math.abs(pa[2] - pb[2]);
            n++;
          }
        }
        expect(sum / (n * 3)).toBeGreaterThan(6);
      }
    }

    // No red second-grading cast (old plate cheek was 173,21,26 -> R/G > 8; real clay is ~1.3-1.8)
    for (const { png } of loaded) {
      let rSum = 0;
      let gSum = 0;
      let n = 0;
      for (let y = 210; y < 290; y += 4) {
        for (let x = 210; x < 300; x += 4) {
          const [r, g] = pixelAt(png, x, y);
          if (r > 90) {
            rSum += r;
            gSum += g;
            n++;
          }
        }
      }
      expect(n).toBeGreaterThan(20);
      expect(rSum / Math.max(1, gSum)).toBeLessThan(2.2);

      // Headroom: top 10% center stays studio ground (nothing cut by ring top)
      const topCenter = pixelAt(png, 256, 24);
      const topCorner = pixelAt(png, 24, 24);
      expect(Math.abs(topCenter[0] - topCorner[0])).toBeLessThan(25);
    }
  });

  it("wires all three built-head portraits into words3d.ts", () => {
    const src = readFileSync(resolve(process.cwd(), "src/ui/words3d.ts"), "utf8");
    expect(src).toContain("/assets/ui/portrait-sal.png");
    expect(src).toContain("/assets/ui/portrait-vince.png");
    expect(src).toContain("/assets/ui/portrait-donnie.png");
  });
});
