// The hem's edge over the sleeve is an even rim with an even shade under it (ruling B2522, 4: ours has "along the
// seam a rope of even beads with a dark gap line under it that the copy does not have").
//
// The cause, MEASURED Dec 7, 2026 by one-change trials on the rough tier from the seat (seed 1987, frame 30,
// hand.before-draw), each a build with one thing taken out of the cloth's sheets:
//   the pale frayed patches along the hem (colour) out      -> the rope of beads is gone, a saw's teeth of a dark line stay
//   those and the painted groove (colour and height) out    -> no line at all (the mesh's step of 1.6 mm draws none there)
//   the height's ribs flattened at the hem, the rest as was -> the rope stays
// So the rope is the patches (each one to two ribs long, pale on the lit rim), and the teeth are the cloth's pale
// ribs running on through the painted shade at 0.8 of their size on the cuff.
//
// What is read: the cloth's colour picture out of the four hand files, over the columns away from the placket.
//   PATCHES  the luma along the hem's rim (the sheet's v 0.185 to 0.191, averaged across the rim), smoothed over one
//            rib (0.011 of the sheet) so the ribs themselves are out: its sd over its mean. The same on plain cuff
//            (v 0.080 to 0.086) reads 0.023 to 0.029; the rim read 0.056 to 0.058 before this row.
//   RIBS     the sd of the luma along the shade's darkest line (v 0.191 to 0.200), over the mean of the same on the
//            cuff's lines (v 0.08 to 0.12). Before: 0.79 to 0.80. On a /tmp copy of H5 from the picture
//            (pipeline/look/bench/hands_tools/hem_edge.py and the strip it reads): 10 to 13 of 255 in the shade
//            against 24 on the cuff, 0.42 to 0.54.
//   SHADE    that line's median luma over the sleeve's (v 0.215 to 0.25). Before: 0.77 to 0.79. The picture adds the
//            mesh's own turn and the height's groove to this, so the copy's number from the picture (0.45 to 0.47) is
//            not this row's bar; the bar is that the sheet's shade is deeper than it stood and no deeper than the
//            trials from the seat allow (see LEAST_SHADE_OVER_SLEEVE).
import { describe, expect, it } from "vitest";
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

const pictureOf = (file: string, name: string): Picture => {
  const glb = readFileSync(resolve(__dirname, "../public/models/hands", file));
  const jsonLength = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8"));
  const bin = glb.subarray(20 + jsonLength + 8);
  const image = (json.images as { name: string; bufferView: number }[]).find((i) => i.name === name);
  if (!image) throw new Error(`${file} holds no picture named ${name}`);
  const view = json.bufferViews[image.bufferView];
  return decodePng(Buffer.from(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)));
};

/** The columns read: away from the placket and its own rows (u 0.465 to 0.53). */
const READ_U = { from: 0.6, to: 0.95 };
/** The rough tier's one sheet: the denim's tile (ROUGH_SHEET_AT and ROUGH_SHEET_PAD in build_hands.py). */
const ROUGH_DENIM = { x: 736, fromFoot: 528, size: 512 };
/** The sheet's v, from the picture's foot. */
const RIM_V = { from: 0.185, to: 0.191 };
const PLAIN_V = { from: 0.08, to: 0.086 };
const SHADE_V = { from: 0.191, to: 0.2 };
const CUFF_V = { from: 0.08, to: 0.12 };
const SLEEVE_V = { from: 0.215, to: 0.25 };
/** One rib's width along the rim, as a share of the sheet. */
const RIB_OF_SHEET = 0.011;

/** The rim is no patchier than this (its smoothed luma's sd over its mean). */
const MOST_PATCHES = 0.035;
/** The ribs in the shade's darkest line are at most this share of the ribs on the cuff. */
const MOST_RIBS_IN_SHADE = 0.6;
/**
 * The shade's darkest line as a share of the sleeve's luma: deeper than it stood (0.77 to 0.79), and no deeper than
 * the copy's from the seat allows. MEASURED on rough stills from the seat by hem_edge.py: a sheet at 0.53 to 0.55 gave
 * a line at 0.30 of the sleeve's luma in the picture and one at 0.54 to 0.63 gave 0.35, where the copy of H5 has
 * 0.47; a sheet at 0.65 to 0.71 gives 0.41.
 */
const MOST_SHADE_OVER_SLEEVE = 0.74;
/**
 * The floor stood at 0.6 while the shade lay on the face of the hem's step (pass 48), where the picture draws the
 * paint large. Since pass 49 the shade lies on the sleeve's first strip under the hem, where the same paint draws
 * small (MEASURED from the seat, rough tier: a narrow line at 0.51 to 0.57 on the sheet read 0.61 to 0.77 in the
 * picture; as a cast shade from the step's foot, 0.53 to 0.55 on the sheet reads 0.62 on the right cuff and 0.48 on
 * the left, the copy of H5 0.47). The lead had the line beforehand (Dec 7, 2026, 7:43 AM).
 */
const LEAST_SHADE_OVER_SLEEVE = 0.5;

type Tile = { p: Picture; x0: number; yTop: number; size: number };
const tileOf = (side: string, tier: string): Tile => {
  if (tier === "film") {
    const p = pictureOf(`${side}-hand.film.glb`, "denim_color");
    return { p, x0: 0, yTop: 0, size: p.width };
  }
  const p = pictureOf(`${side}-hand.rough.glb`, "rough_sheet_colour");
  return { p, x0: ROUGH_DENIM.x, yTop: p.height - ROUGH_DENIM.fromFoot, size: ROUGH_DENIM.size };
};
const lumaAt = (t: Tile, x: number, y: number): number => {
  const i = (y * t.p.width + x) * 3;
  return 0.2126 * t.p.rgb[i]! + 0.7152 * t.p.rgb[i + 1]! + 0.0722 * t.p.rgb[i + 2]!;
};
/** The picture's line of a v (v from the foot). */
const lineOf = (t: Tile, v: number): number => t.yTop + Math.round((1 - v) * t.size - 0.5);
const columnsOf = (t: Tile): [number, number] => [t.x0 + Math.floor(READ_U.from * t.size), t.x0 + Math.floor(READ_U.to * t.size)];
const lineLuma = (t: Tile, y: number): number[] => {
  const [xa, xb] = columnsOf(t);
  const out: number[] = [];
  for (let x = xa; x < xb; x++) out.push(lumaAt(t, x, y));
  return out;
};
const mean = (a: number[]): number => a.reduce((s, v) => s + v, 0) / a.length;
const sd = (a: number[]): number => {
  const m = mean(a);
  return Math.sqrt(mean(a.map((v) => (v - m) * (v - m))));
};
const median = (a: number[]): number => {
  const s = [...a].sort((x, y) => x - y);
  return s.length % 2 ? s[s.length >> 1]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
};
/** The luma along a band, averaged across it, then smoothed over one rib: its sd over its mean. */
const patchesOf = (t: Tile, band: { from: number; to: number }): number => {
  const [xa, xb] = columnsOf(t);
  const along = new Array<number>(xb - xa).fill(0);
  let lines = 0;
  for (let y = lineOf(t, band.to); y <= lineOf(t, band.from); y++) {
    lineLuma(t, y).forEach((v, i) => (along[i] = along[i]! + v));
    lines++;
  }
  const box = Math.max(3, Math.round(t.size * RIB_OF_SHEET));
  const smooth: number[] = [];
  for (let i = 0; i < along.length; i++) {
    let s = 0;
    for (let k = i - (box >> 1); k < i - (box >> 1) + box; k++) s += along[Math.min(along.length - 1, Math.max(0, k))]! / lines;
    smooth.push(s / box);
  }
  return sd(smooth) / mean(smooth);
};
const allOf = (t: Tile, band: { from: number; to: number }): number[] => {
  const out: number[] = [];
  for (let y = lineOf(t, band.to); y <= lineOf(t, band.from); y++) out.push(...lineLuma(t, y));
  return out;
};

describe("the hem's edge over the sleeve: an even rim, an even shade under it (ruling B2522, 4)", () => {
  for (const side of ["left", "right"]) {
    for (const tier of ["film", "rough"]) {
      it(`${side}, ${tier}: no patches along the rim, the ribs sunk in the shade, the shade deeper than it stood`, () => {
        const t = tileOf(side, tier);
        const patches = patchesOf(t, RIM_V);
        const plain = patchesOf(t, PLAIN_V);
        const cuffSds: number[] = [];
        for (let y = lineOf(t, CUFF_V.to); y <= lineOf(t, CUFF_V.from); y++) cuffSds.push(sd(lineLuma(t, y)));
        let dark = Infinity, darkSd = 0;
        for (let y = lineOf(t, SHADE_V.to); y <= lineOf(t, SHADE_V.from); y++) {
          const l = lineLuma(t, y);
          const m = median(l);
          if (m < dark) [dark, darkSd] = [m, sd(l)];
        }
        const ribs = darkSd / mean(cuffSds);
        const shade = dark / median(allOf(t, SLEEVE_V));
        console.log(`${side} ${tier}: patches along the rim ${patches.toFixed(3)} (plain cuff ${plain.toFixed(3)}); ribs in the shade ${ribs.toFixed(2)} of the cuff's; the shade ${shade.toFixed(2)} of the sleeve's luma (${dark.toFixed(1)})`);
        expect(patches).toBeLessThanOrEqual(MOST_PATCHES);
        expect(ribs).toBeLessThanOrEqual(MOST_RIBS_IN_SHADE);
        expect(shade).toBeLessThanOrEqual(MOST_SHADE_OVER_SLEEVE);
        expect(shade).toBeGreaterThanOrEqual(LEAST_SHADE_OVER_SLEEVE);
      });
    }
  }
});

// The band's edge is thick (ruling B2522, 4: "the copy has a turned-back band with thick edges ... ours has a flat
// band ... a dark gap line under it that the copy does not have"). The mesh's step from the hem down to the sleeve
// has a face (the sheet's v 0.192 to 0.196) that is turned to the player's eyes; the shade was painted ON that face
// (its middle at v 0.1945), so the band's own edge was the dark line and the band read as flat with a gap under it.
// On a /tmp copy of H5 the band's edge is the lightest place (139 against the cuff's 130, hem_edge.py) and the dark
// line lies 4 px past the edge, on the sleeve. So: the face is cloth as light as the cuff's, and the shade's darkest
// line lies past the face, on the sleeve's first strip under the hem (v 0.196 to 0.204).
const FACE_V = { from: 0.1925, to: 0.1955 };
const UNDER_V = { from: 0.196, to: 0.204 };
/** The face's median luma is at least this share of the cuff's. */
const LEAST_FACE_OVER_CUFF = 0.85;
/** The sheet's v of a picture's line (the line's middle). */
const vOf = (t: Tile, y: number): number => 1 - (y - t.yTop + 0.5) / t.size;

describe("the band's edge over the sleeve: its face is lit cloth, the shade lies on the sleeve under it (ruling B2522, 4)", () => {
  for (const side of ["left", "right"]) {
    for (const tier of ["film", "rough"]) {
      it(`${side}, ${tier}: the darkest line lies under the step, and the step's face is as light as the cuff`, () => {
        const t = tileOf(side, tier);
        let dark = Infinity, darkV = 0;
        for (let y = lineOf(t, 0.21); y <= lineOf(t, 0.186); y++) {
          const m = median(lineLuma(t, y));
          if (m < dark) [dark, darkV] = [m, vOf(t, y)];
        }
        const face = median(allOf(t, FACE_V));
        const cuff = median(allOf(t, CUFF_V));
        console.log(`${side} ${tier}: the darkest line at v ${darkV.toFixed(4)} (luma ${dark.toFixed(1)}); the face ${face.toFixed(1)}, ${(face / cuff).toFixed(2)} of the cuff's ${cuff.toFixed(1)}`);
        expect(darkV).toBeGreaterThanOrEqual(UNDER_V.from);
        expect(darkV).toBeLessThanOrEqual(UNDER_V.to);
        expect(face / cuff).toBeGreaterThanOrEqual(LEAST_FACE_OVER_CUFF);
      });
    }
  }
});
