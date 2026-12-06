import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { captionCard, captionSize } from "../src/ui/cards.js";

const MEN = ["sal", "vince", "donnie"] as const;
const sha256Of = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");

/** Minimal zero-dependency 8-bit RGB/RGBA PNG decoder for portrait framing checks (B779 7). */
const decodePng = (buf: Buffer): { width: number; height: number; data: Uint8Array } => {
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const colorType = buf[25];
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 4;
  const idat: Buffer[] = [];
  let off = 8;
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString("ascii");
    if (type === "IDAT") idat.push(buf.subarray(off + 8, off + 8 + len));
    off += 12 + len;
    if (type === "IEND") break;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const out = new Uint8Array(width * height * 4);
  const prev = new Uint8Array(stride);
  const curr = new Uint8Array(stride);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowOff = y * (stride + 1) + 1;
    for (let i = 0; i < stride; i++) {
      const x = raw[rowOff + i];
      const a = i >= bpp ? curr[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      curr[i] =
        (filter === 0
          ? x
          : filter === 1
            ? x + a
            : filter === 2
              ? x + b
              : filter === 3
                ? x + ((a + b) >> 1)
                : x + paeth(a, b, c)) & 0xff;
    }
    for (let x = 0; x < width; x++) {
      const oi = (y * width + x) * 4;
      const si = x * bpp;
      out[oi] = curr[si];
      out[oi + 1] = curr[si + 1];
      out[oi + 2] = curr[si + 2];
      out[oi + 3] = bpp === 4 ? curr[si + 3] : 255;
    }
    prev.set(curr);
  }
  return { width, height, data: out };
};

/** Studio backdrop radial gradient used by tools/render-portraits.mjs (#7c624d -> #654f3d -> #4e3c2e). */
const studioBgAt = (x: number, y: number): [number, number, number] => {
  const dist = Math.hypot(x - 256, y - 220);
  const t = Math.max(0, Math.min(1, (dist - 24) / (290 - 24)));
  const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
  if (t <= 0.62) {
    const u = t / 0.62;
    return [lerp(0x7c, 0x65, u), lerp(0x62, 0x4f, u), lerp(0x4d, 0x3d, u)];
  }
  const u = (t - 0.62) / 0.38;
  return [lerp(0x65, 0x4e, u), lerp(0x4f, 0x3c, u), lerp(0x3d, 0x2e, u)];
};

interface SourceRow {
  file: string;
  sha256: string;
}
interface PortraitRow {
  file: string;
  sha256: string;
  sources?: SourceRow[];
}

describe("face pictures (B555 (2), B560)", () => {
  it("lists every source file drawn from (head and body) with matching sha256 in portraits.json", () => {
    const manifest = JSON.parse(readFileSync("public/assets/ui/portraits.json", "utf8")) as {
      heads: Record<string, PortraitRow>;
    };
    for (const man of MEN) {
      const row = manifest.heads[man];
      expect(row, man).toBeDefined();
      expect(existsSync(`public/assets/ui/${row.file}`), row.file).toBe(true);
      expect(Array.isArray(row.sources), `${man}.sources`).toBe(true);
      const files = (row.sources ?? []).map((s) => s.file);
      expect(files).toContain(`public/assets/men/${man}-head.film.glb`);
      expect(files).toContain(`public/assets/men/${man}-body.film.glb`);
      for (const s of row.sources ?? []) {
        expect(existsSync(s.file), s.file).toBe(true);
        expect(s.sha256, s.file).toBe(sha256Of(s.file));
      }
    }
  });

  it("draws the portrait ring round within 3% with the plate square to the eye", () => {
    const rows = ["There he is!"];
    const sz = captionSize(rows);
    const card = captionCard({ rows, face: null, speaker: "Sal", capPx: 48 });
    const texAspect = card.pixels.width / card.pixels.height;
    const sizeAspect = sz.widthCaps / sz.heightCaps;
    expect(Math.abs(texAspect / sizeAspect - 1)).toBeLessThanOrEqual(0.03);

    // Measure the brass ring's bounding box directly in the drawn caption texture.
    const { width, height, data } = card.pixels;
    let minX = width;
    let maxX = -1;
    let minY = height;
    let maxY = -1;
    // Left square of card holds the portrait ring; detect warm brass rim pixels (R > 130, R > G > B).
    const ringScanX = Math.min(width, Math.round(height * 1.15));
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < ringScanX; x++) {
        const i = (y * width + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r > 130 && r - b > 45 && g > b + 15) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const ringW = maxX - minX + 1;
    const ringH = maxY - minY + 1;
    expect(ringW).toBeGreaterThan(40);
    expect(Math.abs(ringH / ringW - 1)).toBeLessThanOrEqual(0.03);
  });

  it("frames every man's head at >= 55% of the 512 px portrait with clean headroom (B779 7)", () => {
    for (const man of MEN) {
      const png = decodePng(readFileSync(`public/assets/ui/portrait-${man}.png`));
      expect(png.width, `${man} width`).toBe(512);
      expect(png.height, `${man} height`).toBe(512);
      const isFg = (x: number, y: number) => {
        const i = (y * 512 + x) * 4;
        const [br, bg, bb] = studioBgAt(x, y);
        return Math.abs(png.data[i] - br) + Math.abs(png.data[i + 1] - bg) + Math.abs(png.data[i + 2] - bb) > 28;
      };
      let topY = 512;
      for (let y = 0; y < 400; y++) {
        let count = 0;
        for (let x = 32; x < 480; x++) if (isFg(x, y)) count++;
        if (count >= 16) {
          topY = y;
          break;
        }
      }
      const widths: number[] = [];
      for (let y = Math.min(480, topY + 30); y <= Math.min(480, topY + 190); y++) {
        let lx = 512;
        let rx = -1;
        for (let x = 0; x < 512; x++) {
          if (isFg(x, y)) {
            if (x < lx) lx = x;
            if (x > rx) rx = x;
          }
        }
        if (rx > lx) widths.push(rx - lx + 1);
      }
      widths.sort((a, b) => a - b);
      const headWidthPx = widths.length ? widths[Math.min(widths.length - 1, Math.floor(widths.length * 0.85))] : 0;
      const headFrac = headWidthPx / 512;
      expect(headFrac, `${man} head width ${headWidthPx}/512`).toBeGreaterThanOrEqual(0.55);
      expect(headFrac, `${man} head width ${headWidthPx}/512`).toBeLessThanOrEqual(0.8);
      expect(topY, `${man} crown topY`).toBeGreaterThanOrEqual(16);
      expect(topY, `${man} crown topY`).toBeLessThanOrEqual(96);
    }
  });
});
