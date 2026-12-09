// The denim of his sleeves reads as woven cloth, as on H3, H4 and H5 (ruling B2060, 7).
//
// What is read: the denim's colour sheet out of the four hand files, above the cuff's band. The luma's fine part (what
// a Gaussian blur of 0.03 of the sleeve's width takes away) has a standard deviation; over the median of the smooth
// part, that is how strongly the weave reads. pipeline/look/bench/hands_tools/weave_measure.py does the same sums on
// a picture, and by it the approved pictures' sleeves read 0.330 (H5), 0.374 and 0.378 (H3) and 0.360 (H4), from
// copies in /tmp. Before this row the sheets read 0.149 on both tiers.
//
// The sheet's colour is held too, so the sleeve is no lighter, darker, bluer or greyer for the weave: its light is
// src/world's, not the hands'. What is held is the sheet's mean in linear light, written as sRGB: what a picture
// smaller than the sheet shows of it. MEASURED on stills from the eyes at rest (rough tier, hand.before-draw, seed
// 1987, frame 30, the left sleeve's box of weave_measure.py's head): with the old sheet (64.9, 90.6, 127.5) the box's
// mean was (101.9, 128.0, 148.4); with a sheet whose luma alone was held, (79.3, 95.4, 118.7), it was (113.3, 125.7,
// 131.3), blue over red 1.16 against 1.46 before and 1.37 to 1.49 in the approved pictures; with the sheet held
// here it is (103.6, 127.8, 147.9), blue over red 1.43. The sheet's own mean stands above the old one because a
// weave that reads stronger loses more light in the picture's tone curve.
//
// The sleeve's broad light and dark (ruling B2256, 5): the luma's coarse part (the smooth part less a blur four times
// as wide) has a standard deviation too; over the same median, by weave_measure.py the approved pictures' sleeves
// read 0.064 (H4), 0.074 (H5), 0.081 and 0.087 (H3). MEASURED on stills from the eyes at rest (hand.before-draw, seed
// 1987, frame 30, the two sleeves' boxes of weave_measure.py's head): with the sheets at 0.018 the sleeves read 0.055
// and 0.027 on the rough tier and 0.049 and 0.040 on film; with a trial sheet at 0.042 they read 0.087, 0.086, 0.072
// and 0.085, and at 0.059, 0.107, 0.122, 0.090 and 0.114. The sheets stand at 0.039 (film) and 0.038 (rough), under
// the first trial's, and are held within 0.005 of that.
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

const toLinear = (v: number): number =>
  v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4;
const toSrgb = (v: number): number =>
  255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/**
 * The weave of a box of a picture: the fine part's standard deviation over the smooth part's median, and the box's
 * mean in linear light, as sRGB.
 */
const weaveOf = (
  p: Picture,
  x0: number,
  y0: number,
  w: number,
  h: number,
  sleeveWidthPx: number,
): { fine: number; coarse: number; light: number[] } => {
  const luma = new Float64Array(w * h);
  const sum = [0, 0, 0];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * p.width + x0 + x) * 3;
      for (let c = 0; c < 3; c++) sum[c] += toLinear(p.rgb[i + c]);
      luma[y * w + x] =
        0.2126 * p.rgb[i] + 0.7152 * p.rgb[i + 1] + 0.0722 * p.rgb[i + 2];
    }
  const sigma = 0.03 * sleeveWidthPx;
  const smooth = blur(luma, w, h, sigma);
  const wide = blur(luma, w, h, sigma * 4);
  const k = Math.ceil(3 * sigma);
  const fine: number[] = [];
  const coarse: number[] = [];
  const mids: number[] = [];
  for (let y = k; y < h - k; y++)
    for (let x = k; x < w - k; x++) {
      fine.push(luma[y * w + x] - smooth[y * w + x]);
      coarse.push(smooth[y * w + x] - wide[y * w + x]);
      mids.push(smooth[y * w + x]);
    }
  const sdOf = (v: number[]): number => {
    const mean = v.reduce((a, b) => a + b, 0) / v.length;
    return Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length);
  };
  mids.sort((a, b) => a - b);
  const mid = (mids[(mids.length - 1) >> 1] + mids[mids.length >> 1]) / 2;
  return {
    fine: sdOf(fine) / mid,
    coarse: sdOf(coarse) / mid,
    light: sum.map((v) => toSrgb(v / (w * h))),
  };
};

// The approved pictures' least and most, by weave_measure.py (H5 0.330, H3 0.378).
const FINE_LEAST = 0.33;
const FINE_MOST = 0.38;
// The film's sheet stands in the upper part of that bar: the film's page draws a pixel from 16 samples, which
// average a thread about 4 px across. MEASURED from the seat, eyes at rest, film, with the lens at 0 (Dec 7, 2026):
// a sheet that reads 0.346 gives 0.311 on the left sleeve and 0.252 on the right; one that reads 0.377 gives 0.330
// and 0.265. (With the lens as config/look.json has it, 0.0015 m, the 0.346 sheet gives 0.156 and 0.103.)
const FILM_FINE_LEAST = 0.365;
// The sheet's mean in linear light, as sRGB, that keeps the sleeve's colour from the eyes, and how far a channel may
// stand from it.
const LIGHT_HELD = [68.8, 97.6, 137.5];
const LIGHT_WITHIN = 3;
// The sheet's coarse part: 0.039 as built, and 0.005 either way.
const BROAD_LEAST = 0.034;
const BROAD_MOST = 0.044;

// The rough tier's one sheet: the denim's place on it (pipeline/blender/hands/build_hands.py, ROUGH_SHEET_AT and
// ROUGH_SHEET_PAD): a 544 px square at (720, 0) counted from the sheet's foot, with 16 px of padding, so the tile
// itself is 512 px at x 736 and, from the picture's top, at its height less 528.
const ROUGH_DENIM = { x: 736, fromFoot: 528, size: 512 };

describe("the denim of his sleeves reads as woven cloth", () => {
  const rows: string[] = [];
  for (const side of ["left", "right"] as const) {
    it(`${side}, film: the weave's fine part is within the approved pictures', its coarse part is held and the sheet's colour is held`, () => {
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
        `${side} film: fine ${got.fine.toFixed(3)}, coarse ${got.coarse.toFixed(3)}, light ${got.light.map((v) => v.toFixed(1)).join(", ")}`,
      );
      console.log(rows[rows.length - 1]);
      expect(got.fine).toBeGreaterThanOrEqual(FILM_FINE_LEAST);
      expect(got.fine).toBeLessThanOrEqual(FINE_MOST);
      expect(got.coarse).toBeGreaterThanOrEqual(BROAD_LEAST);
      expect(got.coarse).toBeLessThanOrEqual(BROAD_MOST);
      for (let c = 0; c < 3; c++)
        expect(Math.abs(got.light[c] - LIGHT_HELD[c])).toBeLessThanOrEqual(
          LIGHT_WITHIN,
        );
    });
    it(`${side}, rough: the weave's fine part is within the approved pictures', its coarse part is held and the sheet's colour is held`, () => {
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
        `${side} rough: fine ${got.fine.toFixed(3)}, coarse ${got.coarse.toFixed(3)}, light ${got.light.map((v) => v.toFixed(1)).join(", ")}`,
      );
      console.log(rows[rows.length - 1]);
      expect(got.fine).toBeGreaterThanOrEqual(FINE_LEAST);
      expect(got.fine).toBeLessThanOrEqual(FINE_MOST);
      expect(got.coarse).toBeGreaterThanOrEqual(BROAD_LEAST);
      expect(got.coarse).toBeLessThanOrEqual(BROAD_MOST);
      for (let c = 0; c < 3; c++)
        expect(Math.abs(got.light[c] - LIGHT_HELD[c])).toBeLessThanOrEqual(
          LIGHT_WITHIN,
        );
    });
  }
});

// The sleeve's normal picture carries the weave, the seams and the stitches and nothing else. A fine ripple stood in it
// (0.14 of a noise of 28 cells in the height): from the eyes at rest it moved no pixel of the film's sleeves by more than
// 4 of 255, and two blind readers could not part the rough tier's stills with and without it at 1x or at 2x (sheet k36,
// ruling B2417, Dec 7, 2026). It broke the weave's repeat, which is what a PNG packs: with it the film's picture was
// 1,839,477 bytes and the rough tier's sheet 923,025; without it 1,004,581 and 602,835.
const NORMAL_BYTES_MOST = { film: 1_100_000, rough: 700_000 };

const pictureBytes = (file: string, name: string): number => {
  const glb = readFileSync(resolve(__dirname, "../public/models/hands", file));
  const jsonLength = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8"));
  const image = (json.images as { name: string; bufferView: number }[]).find((i) => i.name === name);
  if (!image) throw new Error(`${file} holds no picture named ${name}`);
  return json.bufferViews[image.bufferView].byteLength as number;
};

describe("the sleeve's normal picture holds no ripple that nobody sees", () => {
  for (const side of ["left", "right"] as const) {
    it(`${side}: the film's normal picture and the rough tier's normal sheet pack as a weave does`, () => {
      const film = pictureBytes(`${side}-hand.film.glb`, "denim_normal");
      const rough = pictureBytes(`${side}-hand.rough.glb`, "rough_sheet_normal");
      console.log(`${side}: denim_normal ${film} bytes, rough_sheet_normal ${rough} bytes`);
      expect(film).toBeLessThanOrEqual(NORMAL_BYTES_MOST.film);
      expect(rough).toBeLessThanOrEqual(NORMAL_BYTES_MOST.rough);
    });
  }
});

// The sleeve's cloth holds no spots (ruling B2366, 3 and 4: "dark mottle 5 to 30 px across under the seam in every row,
// read as stains or a print. The copy has none"). What is read: the same colour sheets above the cuff's band, the luma
// between a blur of 3 texels of the film's sheet (which takes the ribs out) and one of 15 (which takes the broad light
// and dark out), over the wider blur: its standard deviation, and the share of the texels that stand 0.05 or more
// under. The rough tier's tile is half the film's sheet across, so its blurs are half as wide.
const spotsOf = (
  p: Picture,
  x0: number,
  y0: number,
  w: number,
  h: number,
  texel: number,
): { mottle: number; dark: number } => {
  const luma = new Float64Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = ((y0 + y) * p.width + x0 + x) * 3;
      luma[y * w + x] =
        0.2126 * p.rgb[i] + 0.7152 * p.rgb[i + 1] + 0.0722 * p.rgb[i + 2];
    }
  const near = blur(luma, w, h, 3 * texel);
  const wide = blur(luma, w, h, 15 * texel);
  const k = Math.ceil(45 * texel);
  let n = 0;
  let sum = 0;
  let squares = 0;
  let dark = 0;
  for (let y = k; y < h - k; y++)
    for (let x = k; x < w - k; x++) {
      const v =
        (near[y * w + x] - wide[y * w + x]) / Math.max(1, wide[y * w + x]);
      n++;
      sum += v;
      squares += v * v;
      if (v <= -0.05) dark++;
    }
  return {
    mottle: Math.sqrt(squares / n - (sum / n) ** 2),
    dark: dark / n,
  };
};

// MEASURED on the sheets (Dec 7, 2026). With each stretch of a rib taking its paleness from a noise field, whose
// neighbours agree: film 0.0395 and 11.51 %, rough 0.0430 and 13.51 %; from the seat the left and right forearms' luma
// between blurs of 2 and 6 px stood at 0.047 and 0.047 of the local luma. With each float its own and every three in a
// row holding a low, a middle and a high one (float_paleness in pipeline/blender/hands/build_hands.py): film 0.0197
// and 0.66 %, rough 0.0239 and 2.14 %.
const SPOTS_MOST = {
  film: { mottle: 0.023, dark: 0.015 },
  rough: { mottle: 0.027, dark: 0.03 },
};

describe("the sleeve's cloth holds no spots", () => {
  for (const side of ["left", "right"] as const) {
    it(`${side}: between the ribs and the broad light and dark the colour sheet lies even, on film and on the rough tier`, () => {
      const film = pictureOf(`${side}-hand.film.glb`, "denim_color");
      const a = spotsOf(
        film,
        0,
        0,
        film.width,
        Math.floor(film.height * 0.74),
        film.width / 1024,
      );
      const rough = pictureOf(`${side}-hand.rough.glb`, "rough_sheet_colour");
      const { x, fromFoot, size } = ROUGH_DENIM;
      const b = spotsOf(
        rough,
        x,
        rough.height - fromFoot,
        size,
        Math.floor(size * 0.74),
        size / 1024,
      );
      console.log(
        `${side}: film mottle ${a.mottle.toFixed(4)}, dark ${(100 * a.dark).toFixed(2)} %; rough mottle ${b.mottle.toFixed(4)}, dark ${(100 * b.dark).toFixed(2)} %`,
      );
      expect(a.mottle).toBeLessThanOrEqual(SPOTS_MOST.film.mottle);
      expect(a.dark).toBeLessThanOrEqual(SPOTS_MOST.film.dark);
      expect(b.mottle).toBeLessThanOrEqual(SPOTS_MOST.rough.mottle);
      expect(b.dark).toBeLessThanOrEqual(SPOTS_MOST.rough.dark);
    });
  }
});

/**
 * Ruling B2522 (5): the ribs counted across the cuff, in H5's copy and in ours.
 *
 * MEASURED on a /tmp copy of H5 (pipeline/look/bench/hands_tools/rib_count.py, a box of plain cloth on the right
 * cuff, x 2025 to 2100, y 1290 to 1420): a line from the wrist's edge to the hem's edge (163 px) crosses 23.6 ribs,
 * and a line as long laid round the arm crosses 23.9: the copy's twill runs at 45 degrees on the cuff.
 * MEASURED on our mesh (right film file, the cuff's band): the sheet's whole u is 241.3 mm round the arm and its whole
 * v would be 265.1 mm along it; the cuff from the lip (v 0.008) to the hem's edge (v 0.188) is 47.7 mm, 0.180 of v
 * and 0.1977 of u. Before this row the sheet held 94 ribs round and 134 along: 18.6 ribs round the arm in one cuff's
 * length against the copy's 23.9, and 24.1 along against 23.6.
 *
 * What is read: the cloth's colour picture. On each line of the cuff's plain band (v 0.09 to 0.13) the luma's Fourier
 * terms round the whole of u: the strongest one from 60 to 200 turns is the ribs round the arm (a whole number, the
 * sheet wraps). The same term's phase steps from line to line by the ribs along the arm.
 */
const CUFF_OF_U = 0.1977;
const CUFF_OF_V = 0.18;
const RIBS_ROUND_H5 = 23.9;
const RIBS_ALONG_H5 = 23.6;
const RIBS_WITHIN = 1.2; // one rib either way: what a count on a box 75 px by 130 px can tell

const ribsOf = (p: Picture, x0: number, yTop: number, size: number): { round: number; along: number } => {
  const yA = Math.round(yTop + (1 - 0.13) * size), yB = Math.round(yTop + (1 - 0.09) * size);
  const lines: Float64Array[] = [];
  for (let y = yA; y < yB; y++) {
    const l = new Float64Array(size);
    for (let x = 0; x < size; x++) {
      const i = (y * p.width + x0 + x) * 3;
      l[x] = 0.2126 * p.rgb[i]! + 0.7152 * p.rgb[i + 1]! + 0.0722 * p.rgb[i + 2]!;
    }
    lines.push(l);
  }
  const term = (l: Float64Array, k: number): [number, number] => {
    let re = 0, im = 0;
    for (let x = 0; x < size; x++) {
      const a = (2 * Math.PI * k * x) / size;
      re += l[x]! * Math.cos(a);
      im -= l[x]! * Math.sin(a);
    }
    return [re, im];
  };
  let best = 0, bestPower = -1;
  for (let k = 60; k <= 200; k++) {
    let power = 0;
    for (let n = 0; n < lines.length; n += 4) {
      const [re, im] = term(lines[n]!, k);
      power += re * re + im * im;
    }
    if (power > bestPower) [best, bestPower] = [k, power];
  }
  // the phase's step from one line to the next: 2 pi * (ribs along the whole of v) / size
  let sre = 0, sim = 0, before = term(lines[0]!, best);
  for (let n = 1; n < lines.length; n++) {
    const now = term(lines[n]!, best);
    sre += now[0] * before[0] + now[1] * before[1];
    sim += now[1] * before[0] - now[0] * before[1];
    before = now;
  }
  const alongWhole = (Math.abs(Math.atan2(sim, sre)) * size) / (2 * Math.PI);
  return { round: best * CUFF_OF_U, along: alongWhole * CUFF_OF_V };
};

describe("the cuff's ribs are as many across it as the copy's (ruling B2522, 5)", () => {
  for (const side of ["left", "right"] as const) {
    for (const tier of ["film", "rough"] as const) {
      it(`${side}, ${tier}: the ribs crossed along the cuff and round the arm in one cuff's length`, () => {
        const p = tier === "film" ? pictureOf(`${side}-hand.film.glb`, "denim_color") : pictureOf(`${side}-hand.rough.glb`, "rough_sheet_colour");
        const got = tier === "film" ? ribsOf(p, 0, 0, p.width) : ribsOf(p, ROUGH_DENIM.x, p.height - ROUGH_DENIM.fromFoot, ROUGH_DENIM.size);
        console.log(`${side} ${tier}: ${got.round.toFixed(1)} ribs round the arm in one cuff's length (H5 ${RIBS_ROUND_H5}), ${got.along.toFixed(1)} along the cuff (H5 ${RIBS_ALONG_H5})`);
        expect(Math.abs(got.round - RIBS_ROUND_H5)).toBeLessThanOrEqual(RIBS_WITHIN);
        expect(Math.abs(got.along - RIBS_ALONG_H5)).toBeLessThanOrEqual(RIBS_WITHIN);
      });
    }
  }
});
