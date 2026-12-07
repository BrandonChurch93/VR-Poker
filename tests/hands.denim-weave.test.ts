// The denim of his sleeves reads as woven cloth, as on H3, H4 and H5 (ruling B2060, 7).
//
// What is read: the denim's colour sheet out of the four hand files, above the cuff's band. The luma's fine part (what
// a Gaussian blur of 0.03 of the sleeve's width takes away) has a standard deviation; over the median of the smooth
// part, that is how strongly the weave reads. pipeline/look/bench/hands_tools/weave_measure.py does the same sums on
// a picture, and by it the approved pictures' sleeves read 0.330 (H5), 0.374 and 0.378 (H3) and 0.360 (H4), from
// copies in /tmp. Before this row the sheets read 0.149 on both tiers. The smooth part's median is held where it
// stood (86.6), so the sleeve is no lighter or darker for the weave: its light is src/world's, not the hands'.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";

type Picture = { width: number; height: number; rgb: Uint8Array };

const decodePng = (buf: Buffer): Picture => {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8;
  let width = 0;
  let height = 0;
  let colourType = 6;
  let depth = 8;
  const idat: Buffer[] = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString("ascii");
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      colourType = data[9];
      if (data[12] !== 0) throw new Error("an interlaced PNG is not read");
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  const bpp = colourType === 6 ? 4 : colourType === 2 ? 3 : 0;
  if (bpp === 0 || depth !== 8)
    throw new Error(
      `PNG colour type ${colourType}, depth ${depth} is not read`,
    );
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const rows = new Uint8Array(height * stride);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const at = y * stride;
    const from = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const v = raw[from + x];
      const a = x >= bpp ? rows[at + x - bpp] : 0;
      const b = y > 0 ? rows[at - stride + x] : 0;
      const c = x >= bpp && y > 0 ? rows[at - stride + x - bpp] : 0;
      rows[at + x] =
        filter === 1
          ? (v + a) & 255
          : filter === 2
            ? (v + b) & 255
            : filter === 3
              ? (v + ((a + b) >> 1)) & 255
              : filter === 4
                ? (v + paeth(a, b, c)) & 255
                : v;
    }
  }
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++)
    for (let k = 0; k < 3; k++) rgb[i * 3 + k] = rows[i * bpp + k];
  return { width, height, rgb };
};

/** One named picture out of a hand's file. */
const pictureOf = (file: string, name: string): Picture => {
  const glb = readFileSync(resolve(__dirname, "../public/models/hands", file));
  const jsonLength = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8"));
  const bin = glb.subarray(20 + jsonLength + 8);
  const image = (json.images as { name: string; bufferView: number }[]).find(
    (i) => i.name === name,
  );
  if (!image) throw new Error(`${file} holds no picture named ${name}`);
  const view = json.bufferViews[image.bufferView];
  return decodePng(
    Buffer.from(
      bin.subarray(
        view.byteOffset ?? 0,
        (view.byteOffset ?? 0) + view.byteLength,
      ),
    ),
  );
};

/** A Gaussian blur of a w by h field, its edge held. */
const blur = (
  field: Float64Array,
  w: number,
  h: number,
  sigma: number,
): Float64Array => {
  const r = Math.ceil(3 * sigma);
  const kernel = new Float64Array(2 * r + 1);
  let sum = 0;
  for (let i = -r; i <= r; i++)
    sum += kernel[i + r] = Math.exp(-0.5 * (i / sigma) ** 2);
  for (let i = 0; i < kernel.length; i++) kernel[i] /= sum;
  const across = new Float64Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let i = -r; i <= r; i++)
        s += kernel[i + r] * field[y * w + Math.min(w - 1, Math.max(0, x + i))];
      across[y * w + x] = s;
    }
  const out = new Float64Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let i = -r; i <= r; i++)
        s +=
          kernel[i + r] * across[Math.min(h - 1, Math.max(0, y + i)) * w + x];
      out[y * w + x] = s;
    }
  return out;
};

/** The weave of a box of a picture: the fine part's standard deviation over the smooth part's median, and that median. */
const weaveOf = (
  p: Picture,
  x0: number,
  y0: number,
  w: number,
  h: number,
  sleeveWidthPx: number,
): { fine: number; smooth: number } => {
  const luma = new Float64Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * p.width + x0 + x) * 3;
      luma[y * w + x] =
        0.2126 * p.rgb[i] + 0.7152 * p.rgb[i + 1] + 0.0722 * p.rgb[i + 2];
    }
  const sigma = 0.03 * sleeveWidthPx;
  const smooth = blur(luma, w, h, sigma);
  const k = Math.ceil(3 * sigma);
  const fine: number[] = [];
  const mids: number[] = [];
  for (let y = k; y < h - k; y++)
    for (let x = k; x < w - k; x++) {
      fine.push(luma[y * w + x] - smooth[y * w + x]);
      mids.push(smooth[y * w + x]);
    }
  const mean = fine.reduce((a, b) => a + b, 0) / fine.length;
  const sd = Math.sqrt(
    fine.reduce((a, b) => a + (b - mean) ** 2, 0) / fine.length,
  );
  mids.sort((a, b) => a - b);
  const mid = (mids[(mids.length - 1) >> 1] + mids[mids.length >> 1]) / 2;
  return { fine: sd / mid, smooth: mid };
};

// The approved pictures' least and most, by weave_measure.py (H5 0.330, H3 0.378).
const FINE_LEAST = 0.33;
const FINE_MOST = 0.38;
// The smooth part's median as it stood before the weave was strengthened, and how far it may move.
const SMOOTH_WAS = 86.6;
const SMOOTH_WITHIN = 0.03;

// The rough tier's one sheet: the denim's place on it (pipeline/blender/hands/build_hands.py, ROUGH_SHEET_AT and
// ROUGH_SHEET_PAD): a 544 px square at (720, 0) counted from the sheet's foot, with 16 px of padding, so the tile
// itself is 512 px at x 736 and, from the picture's top, at its height less 528.
const ROUGH_DENIM = { x: 736, fromFoot: 528, size: 512 };

describe("the denim of his sleeves reads as woven cloth", () => {
  const rows: string[] = [];
  for (const side of ["left", "right"] as const) {
    it(`${side}, film: the weave's fine part is within the approved pictures' and the smooth part stays`, () => {
      const p = pictureOf(`${side}-hand.film.glb`, "denim_color");
      // The sleeve above the cuff's band: the sheet's upper 0.78 (the band lies below v = 0.2, the sheet's foot).
      const got = weaveOf(
        p,
        0,
        0,
        p.width,
        Math.floor(p.height * 0.78),
        p.width / Math.PI,
      );
      rows.push(
        `${side} film: fine ${got.fine.toFixed(3)}, smooth ${got.smooth.toFixed(1)}`,
      );
      console.log(rows[rows.length - 1]);
      expect(got.fine).toBeGreaterThanOrEqual(FINE_LEAST);
      expect(got.fine).toBeLessThanOrEqual(FINE_MOST);
      expect(
        Math.abs(got.smooth - SMOOTH_WAS) / SMOOTH_WAS,
      ).toBeLessThanOrEqual(SMOOTH_WITHIN);
    });
    it(`${side}, rough: the weave's fine part is within the approved pictures' and the smooth part stays`, () => {
      const p = pictureOf(`${side}-hand.rough.glb`, "rough_sheet_colour");
      const { x, fromFoot, size } = ROUGH_DENIM;
      const got = weaveOf(
        p,
        x,
        p.height - fromFoot,
        size,
        Math.floor(size * 0.78),
        size / Math.PI,
      );
      rows.push(
        `${side} rough: fine ${got.fine.toFixed(3)}, smooth ${got.smooth.toFixed(1)}`,
      );
      console.log(rows[rows.length - 1]);
      expect(got.fine).toBeGreaterThanOrEqual(FINE_LEAST);
      expect(got.fine).toBeLessThanOrEqual(FINE_MOST);
      expect(
        Math.abs(got.smooth - SMOOTH_WAS) / SMOOTH_WAS,
      ).toBeLessThanOrEqual(SMOOTH_WITHIN);
    });
  }
});
