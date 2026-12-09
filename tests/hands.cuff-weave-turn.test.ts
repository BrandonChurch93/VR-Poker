// The cuff's weave is turned a quarter against the sleeve's (ruling B5038: the quarter is the kind).
//
// On H3, H4 and H5 the cuff is cut across the cloth: its ribs run the other way from the body's. The picture's
// cuff rows (under v 0.196: the band, the hem and the hem's step) carry 125 ribs round the arm, running the other
// way, and 128 along it; the sleeve keeps 120 and 134 (pipeline/blender/hands/build_hands.py, cuff_weave_place).
//
// Two things are read on the four hand files:
//   1. the pictures themselves: on the cuff's rows the colour picture's light and dark runs with 125 round (the
//      other way) and 128 along, not with the sleeve's 120 and 134; on the sleeve's rows it is the reverse.
//   2. the cloth's own metres: on each face the rib's line is laid by its counts, its angle taken from the way
//      round the arm, and the cuff's mean set against the sleeve's (its nearer and its farther part).
//
// The bar of 81 to 90 degrees is the one the row was first written with (report of Dec 9, 2026); it is not taken
// from an approved picture, on which no tool here reads the two ways yet.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

const SIDES = ["left", "right"] as const;
const TIERS = ["rough", "film"] as const;
type Side = (typeof SIDES)[number];
type Tier = (typeof TIERS)[number];

/** The ribs the picture draws round the arm and along it: on the sleeve, and on the cuff's rows (round: the other way). */
const SLEEVE_RIBS: [number, number] = [120, 134];
const CUFF_RIBS: [number, number] = [-125, 128];
/** The picture's rows that are read (v): the cuff's band, clear of its lip and its hem; the sleeve's two parts. */
const CUFF_V: [number, number] = [0.03, 0.17];
const SLEEVE_NEAR_V: [number, number] = [0.21, 0.6];
const SLEEVE_FAR_V: [number, number] = [0.6, 1];
/** The cuff's ribs against the sleeve's, in degrees. */
const TURN_LEAST_DEG = 81;
const TURN_MOST_DEG = 90;
/** How many times the light and dark of a part's own ribs must stand over that of the other part's ribs. */
const OWN_RIBS_TIMES = 4;
/** Where the denim's own sheet lies on the rough tier's one sheet, in its pixels (x from the left, y from the foot). */
const ROUGH_DENIM = { x: 736, fromFoot: 528, size: 512 };
/** The rough tier's one mesh says which part each vertex is in `_PART`; the cloth is 1. */
const PART_CLOTH = 1;

type Gltf = {
  accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[];
  bufferViews: { byteOffset?: number; byteLength: number; byteStride?: number }[];
  meshes: { name: string; primitives: { attributes: Record<string, number>; indices: number }[] }[];
  images?: { name?: string; bufferView?: number }[];
};

const readGlb = (side: Side, tier: Tier): { json: Gltf; bin: Buffer } => {
  const buf = readFileSync(resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error("not a GLB");
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8")) as Gltf;
  const binAt = 20 + jsonLen;
  return { json, bin: buf.subarray(binAt + 8, binAt + 8 + buf.readUInt32LE(binAt)) };
};

const WIDTH: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

const numbersOf = (json: Gltf, bin: Buffer, index: number): { n: number; width: number; at: (i: number, k: number) => number } => {
  const a = json.accessors[index];
  const view = json.bufferViews[a.bufferView];
  const width = WIDTH[a.type];
  const size = a.componentType === 5126 || a.componentType === 5125 ? 4 : a.componentType === 5123 ? 2 : 1;
  const stride = view.byteStride ?? width * size;
  const base = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const one = (off: number): number =>
    a.componentType === 5126 ? bin.readFloatLE(off) : a.componentType === 5125 ? bin.readUInt32LE(off) : a.componentType === 5123 ? bin.readUInt16LE(off) : bin.readUInt8(off);
  return { n: a.count, width, at: (i, k) => one(base + i * stride + k * size) };
};

const pngSize = (bin: Buffer, view: { byteOffset?: number }): [number, number] => {
  const at = view.byteOffset ?? 0;
  if (bin.readUInt32BE(at) !== 0x89504e47) throw new Error("the rough tier's colour sheet is not a PNG");
  return [bin.readUInt32BE(at + 16), bin.readUInt32BE(at + 20)];
};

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


const pictureOf = (json: Gltf, bin: Buffer, name: string): Picture => {
  const image = json.images?.find((i) => i.name === name);
  if (!image || image.bufferView === undefined) throw new Error(`no picture named ${name}`);
  const view = json.bufferViews[image.bufferView];
  return decodePng(Buffer.from(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)));
};

/** The denim's own square of the colour picture as luma, row 0 at v = 1: its size and its values. */
const denimLuma = (side: Side, tier: Tier): { size: number; luma: Float64Array } => {
  const { json, bin } = readGlb(side, tier);
  const pic = pictureOf(json, bin, tier === "film" ? "denim_color" : "rough_sheet_colour");
  const size = tier === "film" ? pic.width : ROUGH_DENIM.size;
  const x0 = tier === "film" ? 0 : ROUGH_DENIM.x;
  const y0 = tier === "film" ? 0 : pic.height - ROUGH_DENIM.fromFoot;
  const luma = new Float64Array(size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const at = ((y0 + y) * pic.width + x0 + x) * 3;
      luma[y * size + x] = 0.2126 * pic.rgb[at] + 0.7152 * pic.rgb[at + 1] + 0.0722 * pic.rgb[at + 2];
    }
  return { size, luma };
};

/** How strongly the rows between two v run light and dark with the given ribs round and along (mean square, of 255). */
const ribStrength = (size: number, luma: Float64Array, span: [number, number], ribs: [number, number]): number => {
  let re = 0;
  let im = 0;
  let n = 0;
  let mean = 0;
  const rows: number[] = [];
  for (let y = 0; y < size; y++) {
    const v = 1 - y / size;
    if (v > span[0] && v < span[1]) rows.push(y);
  }
  for (const y of rows) for (let x = 0; x < size; x++) mean += luma[y * size + x];
  mean /= rows.length * size;
  for (const y of rows) {
    const v = 1 - y / size;
    for (let x = 0; x < size; x++) {
      const phase = 2 * Math.PI * ((x / size) * ribs[0] + v * ribs[1]);
      const l = luma[y * size + x] - mean;
      re += l * Math.cos(phase);
      im -= l * Math.sin(phase);
      n++;
    }
  }
  return (re * re + im * im) / (n * n);
};

type Vec = [number, number, number];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * The mean way of the rib's line on the cloth's faces between two v, in degrees from the way round the arm
 * (0 to 180, a line has no head), each face weighed by its area; and how many faces were read.
 */
const ribWay = (side: Side, tier: Tier, span: [number, number], ribs: [number, number]): { faces: number; deg: number } => {
  const { json, bin } = readGlb(side, tier);
  const mesh = json.meshes.find((m) => (tier === "film" ? /denim/.test(m.name) : m.name.endsWith("_hand_mesh")));
  if (!mesh || mesh.primitives.length !== 1) throw new Error(`${side} ${tier}: the cloth's mesh is not found`);
  const prim = mesh.primitives[0];
  const pos = numbersOf(json, bin, prim.attributes.POSITION);
  const tex = numbersOf(json, bin, prim.attributes.TEXCOORD_0);
  const idx = numbersOf(json, bin, prim.indices);
  const part = tier === "rough" ? numbersOf(json, bin, prim.attributes._PART) : null;
  let sheet: [number, number] = [1, 1];
  if (tier === "rough") {
    const image = json.images?.find((i) => i.name === "rough_sheet_colour");
    if (!image || image.bufferView === undefined) throw new Error(`${side} rough: no colour sheet`);
    sheet = pngSize(bin, json.bufferViews[image.bufferView]);
  }
  const p = (i: number): Vec => [pos.at(i, 0), pos.at(i, 1), pos.at(i, 2)];
  const uv = (i: number): [number, number] =>
    tier === "film"
      ? [tex.at(i, 0), 1 - tex.at(i, 1)]
      : [(tex.at(i, 0) * sheet[0] - ROUGH_DENIM.x) / ROUGH_DENIM.size, 1 - (tex.at(i, 1) * sheet[1] - (sheet[1] - ROUGH_DENIM.fromFoot)) / ROUGH_DENIM.size];
  let faces = 0;
  let c2 = 0;
  let s2 = 0;
  for (let t = 0; t < idx.n / 3; t++) {
    const tri = [idx.at(3 * t, 0), idx.at(3 * t + 1, 0), idx.at(3 * t + 2, 0)];
    if (part && !tri.every((i) => Math.round(part.at(i, 0)) === PART_CLOTH)) continue;
    const uvs = tri.map(uv);
    if (!uvs.every(([, v]) => v > span[0] && v < span[1])) continue;
    const e1 = sub(p(tri[1]), p(tri[0]));
    const e2 = sub(p(tri[2]), p(tri[0]));
    const d1 = [uvs[1][0] - uvs[0][0], uvs[1][1] - uvs[0][1]];
    const d2 = [uvs[2][0] - uvs[0][0], uvs[2][1] - uvs[0][1]];
    const det = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(det) < 1e-12) continue;
    // The cloth's metres for one step of u (round the arm) and for one of v (along it), on this face.
    const round = [0, 1, 2].map((k) => (e1[k] * d2[1] - e2[k] * d1[1]) / det) as Vec;
    const along = [0, 1, 2].map((k) => (-e1[k] * d2[0] + e2[k] * d1[0]) / det) as Vec;
    // The line on which ribs[0] u + ribs[1] v stands still: along u by ribs[1] and against v by ribs[0].
    const rib = [0, 1, 2].map((k) => round[k] * ribs[1] - along[k] * ribs[0]) as Vec;
    const roundLen = Math.hypot(round[0], round[1], round[2]);
    if (roundLen < 1e-12) continue;
    const x = dot(rib, round) / roundLen;
    // What is left of the rib's line and of the way along the arm, once the way round is taken out of each.
    const off = [0, 1, 2].map((k) => rib[k] - (x * round[k]) / roundLen) as Vec;
    const up = [0, 1, 2].map((k) => along[k] - (dot(along, round) / (roundLen * roundLen)) * round[k]) as Vec;
    const y = Math.hypot(off[0], off[1], off[2]) * Math.sign(dot(off, up) || 1);
    const area = 0.5 * Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]);
    const angle = Math.atan2(y, x);
    c2 += area * Math.cos(2 * angle);
    s2 += area * Math.sin(2 * angle);
    faces++;
  }
  const deg = ((Math.atan2(s2, c2) / 2) * 180) / Math.PI;
  return { faces, deg: (deg + 180) % 180 };
};

/** The angle between two lines given by their ways, 0 to 90 degrees. */
const between = (a: number, b: number): number => {
  const d = Math.abs(a - b) % 180;
  return d > 90 ? 180 - d : d;
};

describe("the cuff's weave is turned a quarter against the sleeve's", () => {
  for (const tier of TIERS) {
    for (const side of SIDES) {
      it(`${side} hand, ${tier} tier: the picture's cuff rows run with the cuff's ribs and its sleeve rows with the sleeve's`, () => {
        const { size, luma } = denimLuma(side, tier);
        const cuffOwn = ribStrength(size, luma, CUFF_V, CUFF_RIBS);
        const cuffOther = ribStrength(size, luma, CUFF_V, SLEEVE_RIBS);
        const sleeveOwn = ribStrength(size, luma, SLEEVE_NEAR_V, SLEEVE_RIBS);
        const sleeveOther = ribStrength(size, luma, SLEEVE_NEAR_V, CUFF_RIBS);
        console.log(
          `${side} ${tier}: cuff rows ${cuffOwn.toFixed(2)} with the cuff's ribs, ${cuffOther.toFixed(4)} with the sleeve's; ` +
            `sleeve rows ${sleeveOwn.toFixed(2)} with the sleeve's, ${sleeveOther.toFixed(4)} with the cuff's`,
        );
        expect(cuffOwn, "the cuff's rows with the cuff's own ribs, against the sleeve's ribs there").toBeGreaterThan(OWN_RIBS_TIMES * cuffOther);
        expect(sleeveOwn, "the sleeve's rows with the sleeve's own ribs, against the cuff's ribs there").toBeGreaterThan(OWN_RIBS_TIMES * sleeveOther);
      });

      it(`${side} hand, ${tier} tier: the cuff's ribs stand ${TURN_LEAST_DEG} to ${TURN_MOST_DEG} degrees off the sleeve's, near and far`, () => {
        const cuff = ribWay(side, tier, CUFF_V, CUFF_RIBS);
        const near = ribWay(side, tier, SLEEVE_NEAR_V, SLEEVE_RIBS);
        const far = ribWay(side, tier, SLEEVE_FAR_V, SLEEVE_RIBS);
        expect(cuff.faces, "faces of the cuff that were read").toBeGreaterThan(20);
        expect(near.faces, "faces of the sleeve's nearer part that were read").toBeGreaterThan(100);
        expect(far.faces, "faces of the sleeve's farther part that were read").toBeGreaterThan(100);
        const toNear = between(cuff.deg, near.deg);
        const toFar = between(cuff.deg, far.deg);
        console.log(
          `${side} ${tier}: the cuff's ribs ${cuff.deg.toFixed(2)} degrees from the way round (${cuff.faces} faces), the sleeve's ${near.deg.toFixed(2)} near ` +
            `(${near.faces}) and ${far.deg.toFixed(2)} far (${far.faces}): ${toNear.toFixed(2)} and ${toFar.toFixed(2)} degrees between`,
        );
        for (const [name, turn] of [["nearer", toNear], ["farther", toFar]] as const) {
          expect(turn, `the cuff's ribs against the sleeve's ${name} part`).toBeGreaterThanOrEqual(TURN_LEAST_DEG);
          expect(turn, `the cuff's ribs against the sleeve's ${name} part`).toBeLessThanOrEqual(TURN_MOST_DEG);
        }
      });
    }
  }
});
