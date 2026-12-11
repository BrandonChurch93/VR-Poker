// The cuff's stitch rows lie as the approved pictures have them (ruling B2479, 3: the stitch rows read thin and
// close: "7 px apart and 1 px wide against about 12 and 2 at the same scale").
//
// MEASURED on /tmp copies of H3 and H4, where the cuffs are seen square-on (columns through seven cuffs; the rows are
// where red less blue stands over the cloth's): ONE row near the wrist's edge, 0.06 to 0.07 of the cuff's length in;
// TWIN rows near the seam at 0.745 to 0.76 and 0.89 to 0.905 of it, 21 to 22 px apart on cuffs 147 to 153 px long
// (0.143 to 0.150; the copy of H5's right cuff, seen aslant: 0.155); each row 3 to 4 px wide (0.020 to 0.027).
// Before this row the sheets held twin rows at BOTH ends (0.076, 0.152, 0.837 and 0.913 of the cuff), the twins
// 0.076 of the cuff apart and each row 0.010 wide: half as far apart and half as wide, with one row too many.
//
// What is read: the cloth's colour picture out of the four hand files. The cuff's band is the sheet's v 0.008 (the
// wrist's lip) to 0.192 (the seam), v counted from the picture's foot (pipeline/blender/hands/build_hands.py). Over
// the columns away from the placket (u 0.60 to 0.95) the mean of red less blue is taken for every line of the band:
// stitches and the gaps between them average along the row. A row is a peak that stands ROW_OVER or more over the
// cloth's median; its width is taken at half its height. Along the seam's far row the stitches are counted too. pipeline/look/bench/hands_tools/stitch_measure.py reads the
// same from a picture.
// sheet_rows harness: tests/hands.cuff-stitch.test.ts of the standing commit, word for word, with two things put in its place: vitest's
// describe, it and expect by the small ones below (they print each row's name and PASS or FAIL with the value), and pictureOf by a read
// of a picture fed from a folder (FED_FILM/denim_color.png, FED_ROUGH/rough_sheet_colour.png). No test is run; nothing in the tree is read.
let fails = 0, rowsRun = 0;
// every line of a row is read, not the first that fails alone: a line that fails is kept and the row goes on. SHOW=1 prints every value.
let lines: string[] = [], shown: string[] = [];
const describe = (name: string, fn: () => void) => { console.log("# " + name); fn(); };
const it = (name: string, fn: () => void) => {
  rowsRun++; lines = []; shown = [];
  try { fn(); } catch (e) { lines.push("threw " + String((e as Error).message)); }
  if (lines.length) fails++;
  console.log((lines.length ? "FAIL  " : "PASS  ") + name + (lines.length ? " :: " + lines.join(", ") : ""));
  if (process.env.SHOW) console.log("      " + shown.join(" "));
};
const expect = (v: number, said = "") => {
  const line = (ok: boolean, how: string, w: number) => { shown.push(`${v.toFixed(4)}${how}${w}`); if (!ok) lines.push(`${said} ${v.toFixed(4)} not ${how} ${w}`.trim()); };
  return {
    toBe: (w: number) => line(v === w, "=", w),
    toBeGreaterThanOrEqual: (w: number) => line(v >= w, ">=", w),
    toBeLessThanOrEqual: (w: number) => line(v <= w, "<=", w),
  };
};
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";

type Picture = { width: number; height: number; rgb: Uint8Array };

const decodePng = (buf: Buffer): Picture => {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8, width = 0, height = 0, colourType = 6, depth = 8;
  const idat: Buffer[] = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString("ascii");
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8]!;
      colourType = data[9]!;
      if (data[12] !== 0) throw new Error("an interlaced PNG is not read");
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  const bpp = colourType === 6 ? 4 : colourType === 2 ? 3 : 0;
  if (bpp === 0 || depth !== 8) throw new Error(`PNG colour type ${colourType}, depth ${depth} is not read`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const rows = new Uint8Array(height * stride);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const at = y * stride;
    const from = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const v = raw[from + x]!;
      const a = x >= bpp ? rows[at + x - bpp]! : 0;
      const b = y > 0 ? rows[at - stride + x]! : 0;
      const c = x >= bpp && y > 0 ? rows[at - stride + x - bpp]! : 0;
      rows[at + x] = filter === 1 ? (v + a) & 255 : filter === 2 ? (v + b) & 255 : filter === 3 ? (v + ((a + b) >> 1)) & 255 : filter === 4 ? (v + paeth(a, b, c)) & 255 : v;
    }
  }
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) for (let k = 0; k < 3; k++) rgb[i * 3 + k] = rows[i * bpp + k]!;
  return { width, height, rgb };
};

const pictureOf = (_file: string, name: string): Picture =>
  decodePng(readFileSync(resolve(name === "denim_color" ? process.env.FED_FILM! : process.env.FED_ROUGH!, name + ".png")));

/** The cuff's band on the cloth's sheet, v from the picture's foot: the wrist's lip to the seam. */
const CUFF_V = { lip: 0.008, seam: 0.192 };
/** The columns read: away from the placket and its own rows (u 0.465 to 0.53). */
const READ_U = { from: 0.6, to: 0.95 };
/** A row stands this far or more over the cloth's median of red less blue (of 255), averaged along the row. */
const ROW_OVER = 12;
/** The rough tier's one sheet: the denim's tile (ROUGH_SHEET_AT and ROUGH_SHEET_PAD in build_hands.py). */
const ROUGH_DENIM = { x: 736, fromFoot: 528, size: 512 };

// The copy's numbers, as shares of the cuff's length, with what they are held within.
const WRIST_ROW = { least: 0.05, most: 0.08 };
const TWIN_NEAR = { least: 0.735, most: 0.77 };
const TWIN_FAR = { least: 0.88, most: 0.915 };
const TWIN_APART = { least: 0.138, most: 0.16 };
const ROW_WIDE = { least: 0.019, most: 0.028 };
// A stitch's length along its row, as a share of the cuff's length: the copy has one every 10 to 13 px on cuffs 147
// to 153 px long (0.068 to 0.088, by the row's own repeat). Before this row the sheets held 0.040.
const STITCH_LONG = { least: 0.065, most: 0.09 };
// The sheet's u is longer on the cuff than its v. MEASURED on the left film cuff's mesh: 310 to 316 mm for the whole of
// u round the cuff, 290 mm for the whole of v along it. A length along a row is read in v's measure by this.
const U_OVER_V = 1.08;

/** The rows of the cuff's band in a tile of a picture: where (share of the cuff's length from the lip) and how wide. */
const rowsOf = (p: Picture, x0: number, yTop: number, size: number): { at: number; wide: number; over: number }[] => {
  const xa = x0 + Math.round(READ_U.from * size), xb = x0 + Math.round(READ_U.to * size);
  // lines from the lip to the seam: v from the foot, so the lip is the lower line of the picture
  const yLip = yTop + (1 - CUFF_V.lip) * size, ySeam = yTop + (1 - CUFF_V.seam) * size;
  const n = Math.round(yLip - ySeam);
  const prof: number[] = [];
  for (let k = 0; k < n; k++) {
    const y = Math.min(p.height - 1, Math.round(yLip - 0.5 - k));
    let s = 0;
    for (let x = xa; x < xb; x++) s += p.rgb[(y * p.width + x) * 3]! - p.rgb[(y * p.width + x) * 3 + 2]!;
    prof.push(s / (xb - xa));
  }
  const sorted = [...prof].sort((a, b) => a - b);
  const base = sorted[sorted.length >> 1]!;
  const rows: { at: number; wide: number; over: number }[] = [];
  for (let i = 1; i < n - 1; i++) {
    const v = prof[i]!;
    if (v < base + ROW_OVER || v < prof[i - 1]! || v <= prof[i + 1]!) continue;
    const half = base + 0.5 * (v - base);
    // where the profile crosses half its height on each side, between lines
    let l = i;
    while (l > 0 && prof[l - 1]! > half) l--;
    let r = i;
    while (r < n - 1 && prof[r + 1]! > half) r++;
    const left = l > 0 ? l - (prof[l]! - half) / (prof[l]! - prof[l - 1]!) : l;
    const right = r < n - 1 ? r + (prof[r]! - half) / (prof[r]! - prof[r + 1]!) : r;
    // one row for one hill: a second peak on the same hill is not a row of its own
    if (rows.length && (left + right) / 2 / n - rows[rows.length - 1]!.at < 0.02) continue;
    rows.push({ at: ((left + right) / 2 + 0.5) / n, wide: (right - left) / n, over: v - base });
  }
  return rows;
};

/** How long one stitch with its gap is along the row at `at` (a share of the cuff's length), as a share of the cuff's length. */
const stitchOf = (p: Picture, x0: number, yTop: number, size: number, at: number): number => {
  const xa = x0 + Math.round(READ_U.from * size), xb = x0 + Math.round(READ_U.to * size);
  const yLip = yTop + (1 - CUFF_V.lip) * size, ySeam = yTop + (1 - CUFF_V.seam) * size;
  const n = Math.round(yLip - ySeam);
  const y = Math.round(yLip - 0.5 - (at * n - 0.5));
  const along: number[] = [];
  for (let x = xa; x < xb; x++) along.push(p.rgb[(y * p.width + x) * 3]! - p.rgb[(y * p.width + x) * 3 + 2]!);
  const sorted = [...along].sort((a, b) => a - b);
  const mid = (sorted[Math.floor(sorted.length * 0.1)]! + sorted[Math.floor(sorted.length * 0.9)]!) / 2;
  const begun: number[] = [];
  for (let i = 1; i < along.length; i++) if (along[i - 1]! <= mid && along[i]! > mid) begun.push(i);
  return begun.length > 1 ? ((begun[begun.length - 1]! - begun[0]!) / (begun.length - 1) / n) * U_OVER_V : 0;
};

describe("the cuff's stitch rows lie as the approved pictures have them (ruling B2479, 3)", () => {
  for (const side of ["left", "right"] as const) {
    for (const tier of ["film", "rough"] as const) {
      it(`${side}, ${tier}: one row at the wrist's edge and twin rows at the seam, as far apart and as wide as the copy's`, () => {
        const p = tier === "film" ? pictureOf(`${side}-hand.film.glb`, "denim_color") : pictureOf(`${side}-hand.rough.glb`, "rough_sheet_colour");
        const rows = tier === "film" ? rowsOf(p, 0, 0, p.width) : rowsOf(p, ROUGH_DENIM.x, p.height - ROUGH_DENIM.fromFoot, ROUGH_DENIM.size);
        console.log(`${side} ${tier}: rows at ${rows.map((r) => r.at.toFixed(3)).join(", ")} of the cuff; wide ${rows.map((r) => r.wide.toFixed(4)).join(", ")}; over the cloth ${rows.map((r) => r.over.toFixed(0)).join(", ")}`);
        expect(rows.length, "rows on the cuff's band").toBe(3);
        const [wrist, near, far] = rows as [(typeof rows)[0], (typeof rows)[0], (typeof rows)[0]];
        expect(wrist.at).toBeGreaterThanOrEqual(WRIST_ROW.least);
        expect(wrist.at).toBeLessThanOrEqual(WRIST_ROW.most);
        expect(near.at).toBeGreaterThanOrEqual(TWIN_NEAR.least);
        expect(near.at).toBeLessThanOrEqual(TWIN_NEAR.most);
        expect(far.at).toBeGreaterThanOrEqual(TWIN_FAR.least);
        expect(far.at).toBeLessThanOrEqual(TWIN_FAR.most);
        expect(far.at - near.at).toBeGreaterThanOrEqual(TWIN_APART.least);
        expect(far.at - near.at).toBeLessThanOrEqual(TWIN_APART.most);
        for (const r of rows) {
          expect(r.wide).toBeGreaterThanOrEqual(ROW_WIDE.least);
          expect(r.wide).toBeLessThanOrEqual(ROW_WIDE.most);
        }
        const long = tier === "film" ? stitchOf(p, 0, 0, p.width, far.at) : stitchOf(p, ROUGH_DENIM.x, p.height - ROUGH_DENIM.fromFoot, ROUGH_DENIM.size, far.at);
        console.log(`${side} ${tier}: a stitch is ${long.toFixed(4)} of the cuff long`);
        expect(long).toBeGreaterThanOrEqual(STITCH_LONG.least);
        expect(long).toBeLessThanOrEqual(STITCH_LONG.most);
      });
    }
  }
});

/**
 * Ruling B2565 (5): the twin rows as H5's copy has them. MEASURED on a /tmp copy of H5 at two heights of the cuff
 * (y 1320 and 1340, the cuff 161.5 and 164.5 px long there): the twins 0.134 to 0.139 of the cuff apart, the far one
 * 0.121 to 0.131 short of the hem's edge. Ours stood 0.146 apart with the far one 0.102 short of the seam.
 * The bars above stay as they are (the far twin no nearer the wrist than 0.88, the twins no closer than 0.138): these
 * two only close the room above them towards H5's reading.
 */
const TWIN_FAR_MOST_H5 = 0.887;
const TWIN_APART_MOST_H5 = 0.142;

describe("the twin rows stand off the hem and from each other as H5's copy has them (ruling B2565, 5)", () => {
  for (const side of ["left", "right"] as const) {
    for (const tier of ["film", "rough"] as const) {
      it(`${side}, ${tier}: the far twin no nearer the seam than H5's, the twins no wider apart`, () => {
        const p = tier === "film" ? pictureOf(`${side}-hand.film.glb`, "denim_color") : pictureOf(`${side}-hand.rough.glb`, "rough_sheet_colour");
        const rows = tier === "film" ? rowsOf(p, 0, 0, p.width) : rowsOf(p, ROUGH_DENIM.x, p.height - ROUGH_DENIM.fromFoot, ROUGH_DENIM.size);
        expect(rows.length, "rows on the cuff's band").toBe(3);
        const near = rows[1]!, far = rows[2]!;
        console.log(`${side} ${tier}: twins at ${near.at.toFixed(3)} and ${far.at.toFixed(3)}, ${(far.at - near.at).toFixed(3)} apart, the far one ${(1 - far.at).toFixed(3)} short of the seam`);
        expect(far.at).toBeLessThanOrEqual(TWIN_FAR_MOST_H5);
        expect(far.at - near.at).toBeLessThanOrEqual(TWIN_APART_MOST_H5);
      });
    }
  }
});

/**
 * Ruling B2366: the thread's colour. MEASURED on a /tmp copy of H5 with pipeline/look/bench/hands_tools/
 * thread_colour.py (the stitches' middle px along the twin rows of both cuffs and along the right cuff's wrist row):
 * thread 133 to 134, 95 to 97, 94 (the wrist row, in shade, 93, 64, 67): red over green 1.38 to 1.45, green over blue
 * 0.96 to 1.03, its luma 1.41 to 1.62 of the cloth's beside it. A pale salmon thread. Ours from the seat stood at red
 * over green 1.99 and green over blue 1.66 on the rough tier (166, 83, 50; 1.32 of the cloth's luma) and 1.68 and 1.22
 * on film (158, 94, 77; 1.12 of the cloth's): a deep orange, and on film hardly paler than the cloth.
 *
 * The sheet's thread is now 172, 122, 120 on film and 125, 100, 106 on rough; from the seat that reads red over
 * green 1.37 to 1.39 and green over blue 1.05 to 1.06 on both tiers, 1.41 to 1.43 of the cloth's luma. The bars
 * are on the sheet, round those two colours; the deep orange (1.94 and 2.79 to 3.38 on the sheet) fails both.
 *
 * What is read: the colour sheet along the far twin's middle line, the half of its texels with the higher red less
 * blue (the stitches, not the gaps): their median colour.
 */
const threadOf = (p: Picture, x0: number, yTop: number, size: number, at: number): [number, number, number] => {
  const xa = x0 + Math.round(READ_U.from * size), xb = x0 + Math.round(READ_U.to * size);
  const yLip = yTop + (1 - CUFF_V.lip) * size, ySeam = yTop + (1 - CUFF_V.seam) * size;
  const n = Math.round(yLip - ySeam);
  const y = Math.round(yLip - 0.5 - (at * n - 0.5));
  const px: [number, number, number][] = [];
  for (let x = xa; x < xb; x++) {
    const i = (y * p.width + x) * 3;
    px.push([p.rgb[i]!, p.rgb[i + 1]!, p.rgb[i + 2]!]);
  }
  px.sort((a, b) => a[0] - a[2] - (b[0] - b[2]));
  const top = px.slice(px.length >> 1);
  const mid = (k: 0 | 1 | 2): number => [...top.map((c) => c[k])].sort((a, b) => a - b)[top.length >> 1]!;
  return [mid(0), mid(1), mid(2)];
};

const THREAD_RED_OVER_GREEN = { least: 1.2, most: 1.5 };
const THREAD_GREEN_OVER_BLUE = { least: 0.9, most: 1.15 };

describe("the thread is the pale salmon of the copy's, not a deep orange (ruling B2366)", () => {
  for (const side of ["left", "right"] as const) {
    for (const tier of ["film", "rough"] as const) {
      it(`${side}, ${tier}: the far twin's stitches, red over green and green over blue on the sheet`, () => {
        const p = tier === "film" ? pictureOf(`${side}-hand.film.glb`, "denim_color") : pictureOf(`${side}-hand.rough.glb`, "rough_sheet_colour");
        const [x0, yTop, size] = tier === "film" ? [0, 0, p.width] : [ROUGH_DENIM.x, p.height - ROUGH_DENIM.fromFoot, ROUGH_DENIM.size];
        const rows = rowsOf(p, x0, yTop, size);
        expect(rows.length, "rows on the cuff's band").toBe(3);
        const [r, g, b] = threadOf(p, x0, yTop, size, rows[2]!.at);
        console.log(`${side} ${tier}: thread ${r}, ${g}, ${b} on the sheet; red over green ${(r / g).toFixed(2)}, green over blue ${(g / b).toFixed(2)}`);
        expect(r / g).toBeGreaterThanOrEqual(THREAD_RED_OVER_GREEN.least);
        expect(r / g).toBeLessThanOrEqual(THREAD_RED_OVER_GREEN.most);
        expect(g / b).toBeGreaterThanOrEqual(THREAD_GREEN_OVER_BLUE.least);
        expect(g / b).toBeLessThanOrEqual(THREAD_GREEN_OVER_BLUE.most);
      });
    }
  }
});

console.log(`rows run ${rowsRun}, failed ${fails}`);
