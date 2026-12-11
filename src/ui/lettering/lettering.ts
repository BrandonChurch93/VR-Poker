// Draws the room's lettering and its soft backing into pixels, the same way every time
// (kit/03-METHOD.md, Words in the world; The interface). No font file, no canvas text, no clock and
// no random number: the same words at the same size are the same bytes on every machine, in a
// browser and in a test. Nothing here needs a page, so a capture never waits on a font.
import { valueAt } from "../../core/random";
import { ui, type BackingKind } from "../tuning";
import { CAP, glyphOf, type Glyph } from "./glyphs";

/** A picture as bytes: red, green, blue and alpha for each pixel, top row first, alpha not multiplied in. */
export interface Pixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
export type Colour = readonly [number, number, number];

export const makePixels = (width: number, height: number): Pixels => ({ width, height, data: new Uint8ClampedArray(width * height * 4) });

interface Bitmap {
  /** Offset of the bitmap's left edge from the pen, and of its top edge above the baseline, in pixels. */
  left: number;
  top: number;
  width: number;
  height: number;
  alpha: Uint8Array;
}

const bitmaps = new Map<string, Bitmap>();
const L = ui.lettering;

/**
 * Pixels in one glyph unit, across and up, for a capital whose INK is capPx pixels high. A capital's strokes
 * run from the baseline (0) to CAP glyph units up along their middles, and the round pen adds half a stroke
 * below and half above: the ink of a capital is CAP + strokeUnits glyph units high, and that is what capPx
 * measures. (Until Dec 2, 2026 the middles alone were capPx apart, so a drawn capital stood
 * (CAP + strokeUnits) / CAP = 1.13 times capPx high: MEASURED on drawn frames by the tools' owner.)
 */
export const INK_UNITS = CAP + L.strokeUnits;
const scaleY = (capPx: number) => capPx / INK_UNITS;
const scaleX = (capPx: number) => (capPx / INK_UNITS) * L.condense;
/** How far a stroke's middle is lifted so the pen's lower edge, not its middle, rests on the baseline: in glyph units. */
const PEN_LIFT = L.strokeUnits / 2;

/** One drawing of a letter. variant picks which of the slightly different drawings. */
const bitmapOf = (ch: string, capPx: number, variant: number): Bitmap => {
  const key = `${ch}|${capPx}|${variant}`;
  const kept = bitmaps.get(key);
  if (kept) return kept;
  const glyph: Glyph = glyphOf(ch);
  const sx = scaleX(capPx);
  const sy = scaleY(capPx);
  const half = (L.strokeUnits * sy) / 2;
  const code = ch.codePointAt(0) ?? 0;
  // Hand-made: every point is moved a little, by an amount that depends only on the letter, the
  // drawing and the point, so a letter's drawing never changes between runs.
  const segs: number[] = [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  glyph.strokes.forEach((stroke, si) => {
    const pts: number[] = [];
    const closed = stroke.length >= 6 && stroke[0] === stroke[stroke.length - 2] && stroke[1] === stroke[stroke.length - 1];
    const count = stroke.length / 2;
    // The two ends of a stroke are moved a little and the points between follow evenly, so a stroke
    // leans and stretches like a hand's but its curve stays smooth. A closed stroke moves as a whole.
    const at = (end: number, axis: number) => (valueAt(code, variant, si, closed ? 0 : end, axis) - 0.5) * 2 * L.wobbleUnits;
    for (let p = 0; p < count; p++) {
      const share = count > 1 ? p / (count - 1) : 0;
      const dx = at(0, 1) + (at(1, 1) - at(0, 1)) * share;
      const dy = at(0, 2) + (at(1, 2) - at(0, 2)) * share;
      const x = (stroke[p * 2] + dx) * sx;
      const y = -(stroke[p * 2 + 1] + dy + PEN_LIFT) * sy;
      pts.push(x, y);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    for (let p = 0; p + 1 < count; p++) segs.push(pts[p * 2], pts[p * 2 + 1], pts[p * 2 + 2], pts[p * 2 + 3]);
  });
  if (!segs.length) {
    const empty: Bitmap = { left: 0, top: 0, width: 0, height: 0, alpha: new Uint8Array(0) };
    bitmaps.set(key, empty);
    return empty;
  }
  const left = Math.floor(minX - half - 1);
  const top = Math.floor(minY - half - 1);
  const width = Math.ceil(maxX + half + 1) - left + 1;
  const height = Math.ceil(maxY + half + 1) - top + 1;
  const alpha = new Uint8Array(width * height);
  for (let s = 0; s < segs.length; s += 4) {
    const ax = segs[s];
    const ay = segs[s + 1];
    const bx = segs[s + 2];
    const by = segs[s + 3];
    const ex = bx - ax;
    const ey = by - ay;
    const len2 = ex * ex + ey * ey;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - half - 1) - left);
    const x1 = Math.min(width - 1, Math.ceil(Math.max(ax, bx) + half + 1) - left);
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - half - 1) - top);
    const y1 = Math.min(height - 1, Math.ceil(Math.max(ay, by) + half + 1) - top);
    for (let y = y0; y <= y1; y++) {
      const py = y + top + 0.5 - ay;
      for (let x = x0; x <= x1; x++) {
        const px = x + left + 0.5 - ax;
        let t = len2 > 0 ? (px * ex + py * ey) / len2 : 0;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = px - t * ex;
        const qy = py - t * ey;
        const cover = half + 0.5 - Math.sqrt(qx * qx + qy * qy);
        if (cover <= 0) continue;
        const a = cover >= 1 ? 255 : Math.round(cover * 255);
        const i = y * width + x;
        if (a > alpha[i]) alpha[i] = a;
      }
    }
  }
  const made: Bitmap = { left, top, width, height, alpha };
  bitmaps.set(key, made);
  return made;
};

/** How far the pen moves for a character, in pixels. */
const advance = (ch: string, capPx: number) => (glyphOf(ch).width + L.trackingUnits) * scaleX(capPx);

/** The width of one row of words, in pixels. */
export const measureText = (text: string, capPx: number): number => {
  let w = 0;
  for (const ch of text) w += advance(ch, capPx);
  return Math.max(0, w - L.trackingUnits * scaleX(capPx));
};

/** From one baseline to the next, in pixels. */
export const linePitchPx = (capPx: number) => Math.round(capPx * L.linePitch);

/**
 * Draws one row of words with its left edge at x and its baseline at baselineY.
 * The colour is laid over what is there; strength 1 is solid ink.
 */
export const drawText = (target: Pixels, text: string, x: number, baselineY: number, capPx: number, colour: Colour, strength = 1): void => {
  let pen = x;
  let index = 0;
  const hash = textHash(text);
  for (const ch of text) {
    const variant = Math.floor(valueAt(hash, index, 3) * L.variants);
    const lift = Math.round((valueAt(hash, index, 4) - 0.5) * 2 * L.baselineWobbleUnits * scaleY(capPx));
    const b = bitmapOf(ch, capPx, variant);
    const ox = Math.round(pen) + b.left;
    const oy = Math.round(baselineY) + lift + b.top;
    for (let y = 0; y < b.height; y++) {
      const ty = oy + y;
      if (ty < 0 || ty >= target.height) continue;
      for (let bx = 0; bx < b.width; bx++) {
        const a = b.alpha[y * b.width + bx];
        if (!a) continue;
        const tx = ox + bx;
        if (tx < 0 || tx >= target.width) continue;
        blend(target, (ty * target.width + tx) * 4, colour, (a / 255) * strength);
      }
    }
    pen += advance(ch, capPx);
    index++;
  }
};

const textHash = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h | 0;
};

/** Lays a colour over one pixel: the usual "over", on bytes whose alpha is not multiplied in. */
const blend = (target: Pixels, i: number, colour: Colour, a: number): void => {
  if (a <= 0) return;
  const d = target.data;
  const da = d[i + 3] / 255;
  const out = a + da * (1 - a);
  if (out <= 0) return;
  d[i] = Math.round((colour[0] * a + d[i] * da * (1 - a)) / out);
  d[i + 1] = Math.round((colour[1] * a + d[i + 1] * da * (1 - a)) / out);
  d[i + 2] = Math.round((colour[2] * a + d[i + 2] * da * (1 - a)) / out);
  d[i + 3] = Math.round(out * 255);
};

/** Smooth value noise from whole-number corners: no state, the same everywhere. */
const mottleAt = (x: number, y: number, cell: number, salt: number): number => {
  const gx = x / cell;
  const gy = y / cell;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = valueAt(salt, ix, iy);
  const b = valueAt(salt, ix + 1, iy);
  const c = valueAt(salt, ix, iy + 1);
  const d = valueAt(salt, ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
};

/**
 * Draws one row of words with a crisp 1px dark-ink backing behind light lettering
 * on dark film-caption strips (no blurry SaaS drop-shadow halo).
 */
export const drawTextShadowed = (
  target: Pixels,
  text: string,
  x: number,
  baselineY: number,
  capPx: number,
  colour: Colour,
  strength = 1,
  shadow: Colour = [14, 10, 8],
  shadowStrength = 0.55,
): void => {
  const d = Math.max(1, Math.round(capPx * 0.032));
  drawText(target, text, x + d, baselineY + d, capPx, shadow, shadowStrength * strength);
  drawText(target, text, x, baselineY, capPx, colour, strength);
};

const clampByte = (v: number): number => {
  const r = Math.round(v);
  return r < 1 ? 1 : r > 254 ? 254 : r;
};

/**
 * The backing, filling the whole picture: a rounded patch that fades out at its edge, a little
 * uneven like matte paper or dark felt under the lamp. "soft" is an understated warm-dark matte
 * film-caption strip (no glossy pill chrome or gold hairline border); "card" is worn 1980s cream
 * card stock with uneven organic scuffing and asymmetric thumb-wear ("nothing is evenly dirty").
 */
export const drawBacking = (target: Pixels, kind: BackingKind, capPx: number, standIn = false, groundOverride?: Colour): void => {
  const b = ui.backing[kind];
  const ground = groundOverride ?? b.ground;
  const { width, height, data } = target;
  const feather = Math.max(1, b.feather * capPx);
  const corner = Math.min(b.corner * capPx + feather, width / 2, height / 2);
  const cell = Math.max(2, ui.backing.mottleCell * capPx);
  const salt = kind === "soft" ? 11 : 23;
  const hx = width / 2;
  const hy = height / 2;
  const flag = ui.backing.standIn;
  const flagWidth = Math.max(2, Math.round(capPx * 0.18));

  // Single understated vintage printed sepia border hairline on worn cardstock.
  const cardBorderAt = feather + Math.max(3, capPx * 0.24);
  const cardBorderW = Math.max(1.2, capPx * 0.045);

  for (let y = 0; y < height; y++) {
    const ny = height > 1 ? y / (height - 1) : 0.5;
    const fiberY = Math.sin(y * 1.35) * 0.008;
    for (let x = 0; x < width; x++) {
      const nx = width > 1 ? x / (width - 1) : 0.5;
      const qx = Math.abs(x + 0.5 - hx) - (hx - corner);
      const qy = Math.abs(y + 0.5 - hy) - (hy - corner);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const inside = corner - (Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0));
      let t = inside / feather;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const edge = t * t * (3 - 2 * t);
      const m = (mottleAt(x, y, cell, salt) - 0.5) * 2 * b.mottle + (mottleAt(x, y, cell / 4, salt + 1) - 0.5) * b.mottle * 0.5;

      let r: number;
      let g: number;
      let bl: number;

      if (kind === "soft") {
        // Opaque warm-dark matte card stock (B401 1a, Faults 1 & 20): even ground under the words (spread <= 3 sRGB units).
        const weave = Math.sin(x * 1.65) * 0.008 + Math.sin(y * 1.65) * 0.008;
        const fine = (valueAt(salt + 7, x >> 1, y >> 1) - 0.5) * 0.015;
        const edgeN = 0.7 + mottleAt(x, y, cell * 1.1, salt + 3) * 0.6;
        const edgeWear = 1 - 0.08 * edgeN * (1 - Math.min(1, inside / (capPx * 0.45))) ** 2;
        const mul = edgeWear * (1.01 - ny * 0.02) * (1 + m * 0.55 + weave + fine);
        r = ground[0] * mul;
        g = ground[1] * mul;
        bl = ground[2] * mul;
        // B690 (2)(d): one clean warm-brass hairline inside all four edges of every speaking & refusal plate
        // so both rough and film keep identical, unbroken four-sided edges with the lamp on or out.
        const softRimAt = feather + Math.max(2, capPx * 0.08);
        const softRimW = Math.max(1.6, capPx * 0.048);
        const dRim = Math.abs(inside - softRimAt);
        if (dRim < softRimW) {
          const a = (1 - dRim / softRimW) * 0.58;
          r = r + (128 - r) * a;
          g = g + (104 - g) * a;
          bl = bl + (76 - bl) * a;
        }
      } else {
        // Worn 1980s cardstock: weathered edges & subtle perimeter thumb-wear, keeping the word interior clean & even.
        const fiber = fiberY + Math.sin(x * 1.35) * 0.008;
        const perim = Math.pow(1 - Math.min(1, inside / (capPx * 1.15)), 1.7);
        // Organic edge darkening modulated by noise so wear is uneven around the perimeter only.
        const edgeN = 0.55 + mottleAt(x, y, cell * 1.3, salt + 5) * 0.9;
        const edgeWear = 1 - 0.16 * edgeN * perim;
        // Asymmetric thumb-smudge strictly along the outer margin (never behind words).
        const thumbR = Math.exp(-(((nx - 0.96) / 0.14) ** 2 + ((ny - 0.86) / 0.18) ** 2)) * perim;
        const thumbL = Math.exp(-(((nx - 0.03) / 0.10) ** 2 + ((ny - 0.24) / 0.16) ** 2)) * 0.45 * perim;
        const smudgeN = 0.65 + mottleAt(x, y, cell * 0.7, salt + 13) * 0.7;
        const thumbWear = 1 - (thumbR + thumbL) * smudgeN * 0.09;
        // Subtle edge scuffing (zero dark blotches on the text interior).
        const scuff = mottleAt(x, y, cell * 0.55, salt + 29);
        const dryPatch = scuff < 0.24 ? 1 - (0.24 - scuff) * 0.18 * perim : 1;
        const speck = valueAt(salt + 19, x >> 1, y >> 1) > 0.996 ? 0.93 : 1;
        const mul = edgeWear * thumbWear * dryPatch * speck * (1 + m * 0.55 + fiber);
        r = ground[0] * mul;
        g = ground[1] * mul * 0.992;
        bl = ground[2] * mul * 0.978;

        // Single understated printed sepia border hairline (slightly weathered by edge noise).
        const dBorder = Math.abs(inside - cardBorderAt);
        if (dBorder < cardBorderW) {
          const wear = 0.7 + mottleAt(x, y, cell * 0.6, salt + 31) * 0.35;
          const a = (1 - dBorder / cardBorderW) * 0.52 * wear;
          r = r + (78 - r) * a;
          g = g + (60 - g) * a;
          bl = bl + (44 - bl) * a;
        }
      }

      const i = (y * width + x) * 4;
      const band = standIn && inside >= feather * 0.5 && inside < feather * 0.5 + flagWidth;
      data[i] = band ? flag[0] : clampByte(r);
      data[i + 1] = band ? flag[1] : clampByte(g);
      data[i + 2] = band ? flag[2] : clampByte(bl);
      data[i + 3] = Math.round(255 * (band ? 1 : b.opacity * edge));
    }
  }
};

/** Bilinear sample of a Pixels buffer at floating coordinates (u, v) in [0, 1]. */
const samplePicture = (picture: Pixels, u: number, v: number): [number, number, number, number] => {
  const fx = Math.min(picture.width - 1, Math.max(0, u * (picture.width - 1)));
  const fy = Math.min(picture.height - 1, Math.max(0, v * (picture.height - 1)));
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const x1 = Math.min(picture.width - 1, x0 + 1);
  const y1 = Math.min(picture.height - 1, y0 + 1);
  const tx = fx - x0;
  const ty = fy - y0;
  const d = picture.data;
  const p00 = (y0 * picture.width + x0) * 4;
  const p10 = (y0 * picture.width + x1) * 4;
  const p01 = (y1 * picture.width + x0) * 4;
  const p11 = (y1 * picture.width + x1) * 4;
  const ch = (o: number) => {
    const top = d[p00 + o] + (d[p10 + o] - d[p00 + o]) * tx;
    const bot = d[p01 + o] + (d[p11 + o] - d[p01 + o]) * tx;
    return top + (bot - top) * ty;
  };
  return [ch(0), ch(1), ch(2), ch(3) / 255];
};

/**
 * Lays a round picture (a speaker face portrait) inside a plain, matte, understated warm-dark rim
 * that belongs in a 1980s stop-motion puppet film (no glossy gold casino bezel).
 * A null picture draws a flagged stand-in disc.
 */
export const drawRound = (target: Pixels, cx: number, cy: number, radius: number, picture: Pixels | null, rim: Colour): void => {
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const x1 = Math.min(target.width - 1, Math.ceil(cx + radius + 1));
  const y0 = Math.max(0, Math.floor(cy - radius - 1));
  const y1 = Math.min(target.height - 1, Math.ceil(cy + radius + 1));
  const rimWidth = Math.max(2.2, radius * 0.068);
  const innerR = radius - rimWidth;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const cover = Math.min(1, Math.max(0, radius + 0.5 - dist));
      if (cover <= 0) continue;
      const i = (y * target.width + x) * 4;
      if (dist > innerR) {
        // Plain matte warm-dark rim (slightly darker at bottom-right, zero metallic specular).
        const shade = 0.92 + ((-dx - dy) / Math.max(1, dist)) * 0.06;
        const matte: Colour = [
          clampByte(rim[0] * shade),
          clampByte(rim[1] * shade),
          clampByte(rim[2] * shade),
        ];
        blend(target, i, matte, cover);
        continue;
      }
      if (!picture) {
        blend(target, i, ui.backing.standIn, cover);
        continue;
      }
      const u = (dx + innerR) / (2 * innerR);
      const v = (dy + innerR) / (2 * innerR);
      const [pr, pg, pb, pa] = samplePicture(picture, u, v);
      const edgeDist = innerR - dist;
      const innerShadow = edgeDist < rimWidth * 1.1 ? 1 - (1 - edgeDist / (rimWidth * 1.1)) * 0.16 : 1;
      blend(target, i, [clampByte(pr * innerShadow), clampByte(pg * innerShadow), clampByte(pb * innerShadow)], cover * pa);
    }
  }
};

/**
 * B6359 (3), a scratch trial: what drawRound would blend for one disc, kept. For every pixel of the disc's box (clipped to a
 * picture `width` by `height`) the colour's three bytes and the cover, the very numbers drawRound hands to blend. The arithmetic is
 * drawRound's own, line for line; nothing is laid here.
 */
export interface KeptRound {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  rgb: Uint8Array;
  cover: Float64Array;
}
export const makeRound = (width: number, height: number, cx: number, cy: number, radius: number, picture: Pixels, rim: Colour): KeptRound => {
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const x1 = Math.min(width - 1, Math.ceil(cx + radius + 1));
  const y0 = Math.max(0, Math.floor(cy - radius - 1));
  const y1 = Math.min(height - 1, Math.ceil(cy + radius + 1));
  const count = Math.max(0, x1 - x0 + 1) * Math.max(0, y1 - y0 + 1);
  const rgb = new Uint8Array(count * 3);
  const covers = new Float64Array(count);
  const rimWidth = Math.max(2.2, radius * 0.068);
  const innerR = radius - rimWidth;
  let k = -1;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      k++;
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const cover = Math.min(1, Math.max(0, radius + 0.5 - dist));
      if (cover <= 0) continue;
      if (dist > innerR) {
        const shade = 0.92 + ((-dx - dy) / Math.max(1, dist)) * 0.06;
        rgb[k * 3] = clampByte(rim[0] * shade);
        rgb[k * 3 + 1] = clampByte(rim[1] * shade);
        rgb[k * 3 + 2] = clampByte(rim[2] * shade);
        covers[k] = cover;
        continue;
      }
      const u = (dx + innerR) / (2 * innerR);
      const v = (dy + innerR) / (2 * innerR);
      const [pr, pg, pb, pa] = samplePicture(picture, u, v);
      const edgeDist = innerR - dist;
      const innerShadow = edgeDist < rimWidth * 1.1 ? 1 - (1 - edgeDist / (rimWidth * 1.1)) * 0.16 : 1;
      rgb[k * 3] = clampByte(pr * innerShadow);
      rgb[k * 3 + 1] = clampByte(pg * innerShadow);
      rgb[k * 3 + 2] = clampByte(pb * innerShadow);
      covers[k] = cover * pa;
    }
  }
  return { x0, y0, x1, y1, rgb, cover: covers };
};

/** B6359 (3), a scratch trial: lays a kept disc on a picture by the same blend drawRound uses, pixel by pixel, in drawRound's order. */
export const layRound = (target: Pixels, kept: KeptRound): void => {
  let k = -1;
  for (let y = kept.y0; y <= kept.y1; y++) {
    for (let x = kept.x0; x <= kept.x1; x++) {
      k++;
      const a = kept.cover[k];
      if (a <= 0) continue;
      blend(target, (y * target.width + x) * 4, [kept.rgb[k * 3], kept.rgb[k * 3 + 1], kept.rgb[k * 3 + 2]], a);
    }
  }
};

/** A rounded recessed well or highlighted button box with optional border, for tactile watch controls. */
export const drawRoundedBox = (
  target: Pixels,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fill: Colour,
  fillAlpha: number,
  border?: Colour,
  borderAlpha = 0.7,
  borderPx = 1.5,
): void => {
  const x0 = Math.max(0, Math.floor(x));
  const x1 = Math.min(target.width - 1, Math.ceil(x + w));
  const y0 = Math.max(0, Math.floor(y));
  const y1 = Math.min(target.height - 1, Math.ceil(y + h));
  const hx = w / 2;
  const hy = h / 2;
  const cx = x + hx;
  const cy = y + hy;
  const r = Math.min(radius, hx, hy);
  for (let yy = y0; yy <= y1; yy++) {
    for (let xx = x0; xx <= x1; xx++) {
      const qx = Math.abs(xx + 0.5 - cx) - (hx - r);
      const qy = Math.abs(yy + 0.5 - cy) - (hy - r);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const inside = r - (Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0));
      if (inside <= -0.5) continue;
      const cov = Math.min(1, inside + 0.5);
      const idx = (yy * target.width + xx) * 4;
      if (fillAlpha > 0) blend(target, idx, fill, fillAlpha * cov);
      if (border && inside < borderPx) {
        const ba = Math.min(1, (borderPx - Math.max(0, inside)) / Math.max(1, borderPx * 0.6)) * borderAlpha * cov;
        blend(target, idx, border, ba);
      }
    }
  }
};

/** A straight rule or a filled bar, for a card's dividing line and for a press-and-hold item's fill. */
export const drawBar = (target: Pixels, x: number, y: number, w: number, h: number, colour: Colour, strength = 1): void => {
  const x0 = Math.max(0, Math.round(x));
  const x1 = Math.min(target.width, Math.round(x + w));
  const y0 = Math.max(0, Math.round(y));
  const y1 = Math.min(target.height, Math.round(y + h));
  for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) blend(target, (yy * target.width + xx) * 4, colour, strength);
};

/** Breaks words into rows of at most `width` characters, at spaces. A longer word gets a row of its own. */
export const wrapWords = (text: string, width: number): string[] => {
  const rows: string[] = [];
  let row = "";
  for (const word of text.split(" ").filter(Boolean)) {
    if (row && row.length + 1 + word.length > width) {
      rows.push(row);
      row = word;
    } else row = row ? `${row} ${word}` : word;
  }
  if (row) rows.push(row);
  return rows;
};

/** For tests and the reading check: how many letter drawings are kept. */
export const keptBitmaps = () => bitmaps.size;
