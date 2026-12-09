// The room past the far end of his sleeve's picture runs with the sleeve's weave (rough tier).
//
// The rough tier's one sheet keeps 16 px of room round every picture, filled with the picture going on, so that a
// blurred read near an edge never takes its neighbour (pipeline/blender/hands/build_hands.py, _sheet_fill). The
// denim's picture comes round: past its far row (v 1, the ring at the elbow) the room held its first rows again,
// which are the cuff's. Since the cuff's weave is turned a quarter against the sleeve's (ruling B5038,
// tests/hands.cuff-weave-turn.test.ts), a read at the far ring took turned ribs from that room, and from the seat a
// 1 px line of the cuff's weave stood across the sleeve at the ring.
//
// What is read: the colour sheet of the two rough files, the 16 rows of room past the denim's far row (the sheet's
// rows 224 to 239 from the top, the denim's own 512 px of width). They run light and dark with the sleeve's ribs
// (120 round, 134 along), not with the cuff's (125 round the other way, 128 along).
//
// The bend sheet's far row itself (the sheet's row 240) is made from the heights on both sides of it, and one of
// those sides is the cuff's first row: its up-and-down part held the cuff's ribs as strongly as the sleeve's. That
// one row is read too, across the arm (120 ribs against 125).
//
// The film tier has no room: its denim picture is read as a tile, and at the far ring a read goes over into the
// rows at v 0. That line is not held here (NOT MET, by name, in the hands' reports).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

const SIDES = ["left", "right"] as const;
type Side = (typeof SIDES)[number];
type Tier = "rough" | "film";

/** The ribs the picture draws round the arm and along it: on the sleeve, and on the cuff's rows (round: the other way). */
const SLEEVE_RIBS: [number, number] = [120, 134];
const CUFF_RIBS: [number, number] = [-125, 128];
/** Where the denim's own sheet lies on the rough tier's one sheet, in its pixels (x from the left, y from the foot). */
const ROUGH_DENIM = { x: 736, fromFoot: 528, size: 512 };
/** The room kept round each picture on the sheet, in pixels. */
const ROOM = 16;
/** How many times the light and dark of the sleeve's ribs must stand over that of the cuff's ribs in the room. */
const OWN_RIBS_TIMES = 4;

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


/**
 * How strongly the room's rows past the denim's far row run light and dark with the given ribs (mean square, of 255).
 * Row 0 of the room is the one next to the far row; v goes on past 1 as the picture's own rows would.
 */
const roomRibStrength = (side: Side, ribs: [number, number]): number => {
  const { json, bin } = readGlb(side, "rough");
  const pic = pictureOf(json, bin, "rough_sheet_colour");
  const size = ROUGH_DENIM.size;
  const farRow = pic.height - ROUGH_DENIM.fromFoot; // the sheet's row, from the top, that holds v = 1
  const luma = (x: number, row: number): number => {
    const at = (row * pic.width + ROUGH_DENIM.x + x) * 3;
    return 0.2126 * pic.rgb[at] + 0.7152 * pic.rgb[at + 1] + 0.0722 * pic.rgb[at + 2];
  };
  let mean = 0;
  for (let r = 1; r <= ROOM; r++) for (let x = 0; x < size; x++) mean += luma(x, farRow - r);
  mean /= ROOM * size;
  let re = 0;
  let im = 0;
  for (let r = 1; r <= ROOM; r++) {
    const v = 1 + r / size;
    for (let x = 0; x < size; x++) {
      const phase = 2 * Math.PI * ((x / size) * ribs[0] + v * ribs[1]);
      const l = luma(x, farRow - r) - mean;
      re += l * Math.cos(phase);
      im -= l * Math.sin(phase);
    }
  }
  const n = ROOM * size;
  return (re * re + im * im) / (n * n);
};

/**
 * How strongly the bend sheet's far row (v = 1) runs up and down with `ribs` round the arm: its green part, the
 * bend along the arm, the one that is made from the rows on both sides (mean square, of 255).
 */
const farRowBendStrength = (side: Side, ribs: number): number => {
  const { json, bin } = readGlb(side, "rough");
  const pic = pictureOf(json, bin, "rough_sheet_normal");
  const size = ROUGH_DENIM.size;
  const farRow = pic.height - ROUGH_DENIM.fromFoot;
  const green = (x: number): number => pic.rgb[(farRow * pic.width + ROUGH_DENIM.x + x) * 3 + 1];
  let mean = 0;
  for (let x = 0; x < size; x++) mean += green(x);
  mean /= size;
  let re = 0;
  let im = 0;
  for (let x = 0; x < size; x++) {
    const phase = (2 * Math.PI * x * ribs) / size;
    re += (green(x) - mean) * Math.cos(phase);
    im -= (green(x) - mean) * Math.sin(phase);
  }
  return (re * re + im * im) / (size * size);
};

describe("the room past the far end of his sleeve's picture runs with the sleeve's weave", () => {
  for (const side of SIDES) {
    it(`${side} hand, rough tier: the 16 rows of room past the denim's far row carry the sleeve's ribs, not the cuff's`, () => {
      const own = roomRibStrength(side, SLEEVE_RIBS);
      const cuffs = roomRibStrength(side, CUFF_RIBS);
      console.log(`${side} rough: the room past the far row reads ${own.toFixed(2)} with the sleeve's ribs, ${cuffs.toFixed(2)} with the cuff's`);
      expect(own, "the room's rows with the sleeve's ribs, against the cuff's ribs there").toBeGreaterThan(OWN_RIBS_TIMES * cuffs);
    });

    it(`${side} hand, rough tier: the bend sheet's far row bends along the arm with the sleeve's ribs, not the cuff's`, () => {
      const own = farRowBendStrength(side, Math.abs(SLEEVE_RIBS[0]));
      const cuffs = farRowBendStrength(side, Math.abs(CUFF_RIBS[0]));
      console.log(`${side} rough: the bend sheet's far row reads ${own.toFixed(2)} with the sleeve's ribs, ${cuffs.toFixed(2)} with the cuff's`);
      expect(own, "the far row's bend with the sleeve's ribs, against the cuff's ribs there").toBeGreaterThan(OWN_RIBS_TIMES * cuffs);
    });
  }
});
