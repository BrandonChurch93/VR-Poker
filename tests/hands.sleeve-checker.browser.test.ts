// THE 1 PX CHECKER ON THE LOWER LEFT SLEEVE, AS THE PAGE DRAWS IT (the lead's rulings B4141, B4167 (5), B4176 (2)).
//
// Two readers of the sleeve sheet m287 named a 1 px checker on the lower left sleeve. The sheet's cells were the page's
// 1280x720 still of `hand.whole` (seed 1987, after 2065 ticks: the cards held, seen from the eyes) halved to 640x360 by
// Lanczos. This row holds what the page itself draws, at that view and that size, rough tier, nothing scaled: the lead's
// B4176 (2), "A cell halved after it was drawn is the sheet's making and no player's view. The row is (i) alone."
//
// THE COUNT. A px is the corner of a 1 px checker when its 2x2 block reads as a checker by more than 2 of 255 in Lum
// (both px of one diagonal over both px of the other) and the block one px to the right and the block one px below both
// read it turned over. Counted on the lower left sleeve: the lower half, by rows, of the blue px in the picture's left half.
//
// THE BAR, from the approved picture (B3510's way): the copy of R5 H5 brought to 1280x720 by Lanczos reads 30 corners in
// 8,754 px, 0.34 in 100 (pipeline/look/bench/hands_tools/checker_count.py; the approved file is read only as a /tmp copy).
// MEASURED when this row was written: the page as drawn 23 of 11,882 px = 0.19 in 100 on rough by the tool (clean commit
// caa76442), 22 of 11,882 by this row's own read; film, by the tool, 3 of 11,774 = 0.03.
//
// THE COUNTER IS KNOWN TO FIRE: on that same still halved to 640x360 by Lanczos (the sheet's cell) it read 170 of 3,025
// px = 5.62 in 100, over this bar sixteen times (film 157 of 2,953 = 5.32). That halved cell is not a row, by B4176 (2).
// The first check below also makes a 1 px checker and a flat sheet by hand and reads every corner on the one, none on
// the other.
//
// A SECOND ROW, RED BY NAME (the lead's B4226): the same view with the page itself drawn at 640x360, nothing scaled,
// against the copy brought to 640x360 (0.47 in 100). The page reads 0.89 there on rough. At 1920x1080 the page reads
// 0.13 against the copy's 0.22 and has no row.
//
// In the workspace's headless browser (a desktop browser drawing in software, NOT a headset). Headset: UNKNOWN.
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage, pngOf } from "../tools/lib/page.mjs";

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
      width = data.readUInt32BE(0); height = data.readUInt32BE(4); depth = data[8]!; colourType = data[9]!;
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
  const paeth = (a: number, b: number, c: number) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)], at = y * stride, from = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const v = raw[from + x]!;
      const a = x >= bpp ? rows[at + x - bpp]! : 0, b = y > 0 ? rows[at - stride + x]! : 0, c = x >= bpp && y > 0 ? rows[at - stride + x - bpp]! : 0;
      rows[at + x] = filter === 1 ? (v + a) & 255 : filter === 2 ? (v + b) & 255 : filter === 3 ? (v + ((a + b) >> 1)) & 255 : filter === 4 ? (v + paeth(a, b, c)) & 255 : v;
    }
  }
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) for (let k = 0; k < 3; k++) rgb[i * 3 + k] = rows[i * bpp + k]!;
  return { width, height, rgb };
};

/** More than this many of 255 in Lum between the two diagonals of a 2x2 block makes it a checker's block. */
const CHECKER_LUM = 2;
/** The bar: corners of a 1 px checker in 100 px of the lower left sleeve, the copy of R5 H5 at 1280x720. */
const COPY_CORNERS_IN_100 = 0.34;
/**
 * The same for the page drawn at 640x360 (the lead's B4226): the copy of R5 H5 brought to 640x360 by Lanczos reads 11
 * corners in 2,339 px, 0.47 in 100. RED when the row was written: the page reads 27 of 3,030 px = 0.89 in 100 on rough
 * by the tool, 26 of 3,030 = 0.86 by this row's own read (film, by the tool, 5 of 3,013 = 0.17). The 27 are faint: 7 stand at a threshold of 4 of 255 (the copy 4), none at 8.
 * No mend is in: the lead rules after a print of the candidate.
 */
const COPY_CORNERS_IN_100_AT_640 = 0.47;

/** The sleeve's blue, as the tool reads it. */
const isBlue = (r: number, g: number, b: number) => b > r * 1.25 && b > g * 1.05 && b > 40;

/** Corners of a 1 px checker among the px chosen by `inside`. */
const checkerCorners = (pic: Picture, inside: (x: number, y: number) => boolean): { px: number; corners: number } => {
  const { width: W, height: H, rgb } = pic;
  const lum = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = 0.2126 * rgb[i * 3]! + 0.7152 * rgb[i * 3 + 1]! + 0.0722 * rgb[i * 3 + 2]!;
  /** +1 or -1 when the 2x2 block at (x, y) is a checker's block (which diagonal is the bright one), else 0. */
  const block = (x: number, y: number): number => {
    const p = lum[y * W + x]!, q = lum[y * W + x + 1]!, r = lum[(y + 1) * W + x]!, s = lum[(y + 1) * W + x + 1]!;
    if (Math.min(p, s) - Math.max(q, r) > CHECKER_LUM) return 1;
    if (Math.min(q, r) - Math.max(p, s) > CHECKER_LUM) return -1;
    return 0;
  };
  let px = 0, corners = 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!inside(x, y)) continue;
      px++;
      if (x >= W - 2 || y >= H - 2) continue;
      const k = block(x, y);
      if (k !== 0 && block(x + 1, y) === -k && block(x, y + 1) === -k) corners++;
    }
  return { px, corners };
};

/** The lower left sleeve: the lower half, by rows, of the blue px in the picture's left half. */
const lowerLeftSleeve = (pic: Picture): ((x: number, y: number) => boolean) => {
  const { width: W, height: H, rgb } = pic;
  const blue = (x: number, y: number) => x < W / 2 && isBlue(rgb[(y * W + x) * 3]!, rgb[(y * W + x) * 3 + 1]!, rgb[(y * W + x) * 3 + 2]!);
  const rowsOf: number[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W / 2; x++) if (blue(x, y)) rowsOf.push(y);
  if (rowsOf.length === 0) throw new Error("no blue px in the picture's left half: the left sleeve is not in the still");
  const mid = rowsOf[Math.floor(rowsOf.length / 2)]!; // rows are pushed in order: the middle one is the median row
  return (x, y) => y >= mid && blue(x, y);
};

describe("the lower left sleeve as the page draws it holds no 1 px checker beyond the approved copy's (B4176, 2)", () => {
  it("the counter fires: every corner of a made 1 px checker is counted, none on a flat sheet, none on 2 px stripes", () => {
    const make = (at: (x: number, y: number) => number): Picture => {
      const W = 64, H = 48, rgb = new Uint8Array(W * H * 3);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = at(x, y); rgb[(y * W + x) * 3] = v * 0.4; rgb[(y * W + x) * 3 + 1] = v * 0.6; rgb[(y * W + x) * 3 + 2] = v; }
      return { width: W, height: H, rgb };
    };
    const all = () => true;
    const checker = checkerCorners(make((x, y) => ((x + y) % 2 === 0 ? 200 : 120)), all);
    expect(checker.px).toBe(64 * 48);
    expect(checker.corners).toBe(62 * 46); // every px that has a block to its right and one below
    expect(checkerCorners(make(() => 160), all).corners).toBe(0);
    expect(checkerCorners(make((x) => (x % 4 < 2 ? 200 : 120)), all).corners).toBe(0);
    expect(checkerCorners(make((x, y) => ((x + y) % 4 < 2 ? 200 : 120)), all).corners).toBe(0); // a 2 px twill line at 45 degrees is no checker
  });

  /** The page's own still of the sheet's view at one size, rough, nothing scaled: the count on the lower left sleeve. */
  const readAt = async (width: number, height: number): Promise<{ px: number; corners: number; in100: number }> => {
    const opened = await openPage({ width, height, tier: "rough", seed: 1987, query: { preset: "hand.whole" } });
    try {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const still: string = await opened.page.evaluate(async () => {
        const v = (window as any).vrPoker;
        await v.ready;
        for (let done = 0; done < 2065; done += 100) v.step(Math.min(100, 2065 - done));
        return v.still("eyes");
      });
      /* eslint-enable @typescript-eslint/no-explicit-any */
      const pic = decodePng(pngOf(still));
      expect([pic.width, pic.height]).toEqual([width, height]);
      const read = checkerCorners(pic, lowerLeftSleeve(pic));
      const in100 = (100 * read.corners) / read.px;
      console.log(`the lower left sleeve as drawn at ${width}x${height}, rough: ${read.corners} corners of a 1 px checker in ${read.px} px = ${in100.toFixed(2)} in 100`);
      return { ...read, in100 };
    } finally {
      await opened.close();
    }
  };

  it(
    "hand.whole, seed 1987, 2065 ticks, rough, 1280x720 as drawn: corners of a 1 px checker on the lower left sleeve at most the copy's 0.34 in 100",
    async () => {
      const read = await readAt(1280, 720);
      // the sleeve is in the still at the size the print read it (11,882 px there): a sleeve gone from the view would pass by having nothing to count
      expect(read.px).toBeGreaterThan(8000);
      expect(read.in100).toBeLessThanOrEqual(COPY_CORNERS_IN_100);
    },
    300_000,
  );

  it(
    "the same view drawn at 640x360, rough: at most the copy's 0.47 in 100 (NOT MET by name: the lead's B4226)",
    async () => {
      const read = await readAt(640, 360);
      expect(read.px).toBeGreaterThan(2000); // 3,030 px in the print
      expect(read.in100).toBeLessThanOrEqual(COPY_CORNERS_IN_100_AT_640);
    },
    300_000,
  );
});
