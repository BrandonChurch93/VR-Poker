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
 * The backing, filling the whole picture: a rounded patch that fades out at its edge, a little
 * uneven like smoke-stained paper under the lamp. "soft" is the one soft backing of the captions,
 * the watch card and the hand's name; "card" is the same lettering's ground on worn card stock.
 * standIn lays the flat warning colour along the edge, the way a stand-in part flags itself.
 */
export const drawBacking = (target: Pixels, kind: BackingKind, capPx: number, standIn = false): void => {
  const b = ui.backing[kind];
  const { width, height, data } = target;
  const feather = Math.max(1, b.feather * capPx);
  const corner = Math.min(b.corner * capPx + feather, width / 2, height / 2);
  const cell = Math.max(2, ui.backing.mottleCell * capPx);
  const salt = kind === "soft" ? 11 : 23;
  const hx = width / 2;
  const hy = height / 2;
  const flag = ui.backing.standIn;
  const flagWidth = Math.max(2, Math.round(capPx * 0.18));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Distance inside a rounded box: 0 at the edge, growing inward.
      const qx = Math.abs(x + 0.5 - hx) - (hx - corner);
      const qy = Math.abs(y + 0.5 - hy) - (hy - corner);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const inside = corner - (Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0));
      let t = inside / feather;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const edge = t * t * (3 - 2 * t);
      const m = (mottleAt(x, y, cell, salt) - 0.5) * 2 * b.mottle + (mottleAt(x, y, cell / 4, salt + 1) - 0.5) * b.mottle * 0.5;
      // Worn card stock is darker toward its edge, where hands have held it.
      const wear = kind === "card" ? 1 - 0.22 * (1 - Math.min(1, inside / (capPx * 1.6))) ** 2 : 1;
      const i = (y * width + x) * 4;
      const band = standIn && inside >= feather * 0.5 && inside < feather * 0.5 + flagWidth;
      data[i] = band ? flag[0] : b.ground[0] * wear * (1 + m);
      data[i + 1] = band ? flag[1] : b.ground[1] * wear * (1 + m);
      data[i + 2] = band ? flag[2] : b.ground[2] * wear * (1 + m);
      data[i + 3] = Math.round(255 * (band ? 1 : b.opacity * edge));
    }
  }
};

/** Lays a round picture (a face picture) over the target, inside a circle. A missing picture is a flagged stand-in disc. */
export const drawRound = (target: Pixels, cx: number, cy: number, radius: number, picture: Pixels | null, rim: Colour): void => {
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const x1 = Math.min(target.width - 1, Math.ceil(cx + radius + 1));
  const y0 = Math.max(0, Math.floor(cy - radius - 1));
  const y1 = Math.min(target.height - 1, Math.ceil(cy + radius + 1));
  const rimWidth = Math.max(1.5, radius * 0.07);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const cover = Math.min(1, Math.max(0, radius + 0.5 - dist));
      if (cover <= 0) continue;
      const i = (y * target.width + x) * 4;
      if (dist > radius - rimWidth) {
        blend(target, i, rim, cover);
        continue;
      }
      if (!picture) {
        blend(target, i, ui.backing.standIn, cover);
        continue;
      }
      const u = Math.min(picture.width - 1, Math.max(0, Math.floor(((dx + radius) / (2 * radius)) * picture.width)));
      const v = Math.min(picture.height - 1, Math.max(0, Math.floor(((dy + radius) / (2 * radius)) * picture.height)));
      const p = (v * picture.width + u) * 4;
      blend(target, i, [picture.data[p], picture.data[p + 1], picture.data[p + 2]], cover * (picture.data[p + 3] / 255));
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
