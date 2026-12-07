// The house card's round corners (the lead's B1978, 3, Dec 6, 2026).
//
// THE RULING: the card is drawn with corners of 6 mm, "as one commit, row first (at the plate's four corners the
// px show the felt, seen failing on the square card), with the radius as one named number that the plate is made
// from". The number is HOUSE_CARD_CORNER_M in src/shop/draw3d.ts; the plate's outline is houseCardOutline() and
// a point of the card's face is onHouseCardPlate(x, z). The table's bound for the card at rest stays its
// rectangle: that is where the thing rests, not its picture.
//
// HOW THE PIXELS ARE READ. The cuts in pipeline/look/bench/shop_corners/ are lossless cuts of stills the still
// tool drew from a clean commit, of the card lying open on the felt, from the player's eyes looking down, on both
// tiers. Each cut carries four points: at each corner of the card, the pixel that stands inside the square card's
// own corner and outside the round one (the pixel of the corner's patch that changes most between the square
// card's still and the round card's). On the SQUARE card's cut each point shows the card (more red than green);
// on the ROUND card's cut each shows the felt (more green than red).
//
// THE POINTS, FOUND TWICE. square.json (the commit that brought the corners) carries the points found against a
// round card's still drawn from the dev tree, the only one there was before the commit. Against the clean round
// card's still two of its eight points, the film cut's two near corners, stand on the round's own edge, where
// the pixel is a mix of the felt and the card's dark side (95,105,62 and 95,98,57: neither by the measure of 12
// levels below). The measure is not loosened. The points are found anew from the two clean stills and kept in
// square2.json and round.json: of the pixels within the corner's reach (the radius times root 2, and 1.5 px) that
// show the card on the square card's cut and the felt on the round card's, the one that changes most. Six of the
// eight are the points they were; the two moved by 2 px. square.json stays as it was pushed and no row reads it.
//
// ROW FIRST. In the commit that brings these rows the only cuts kept are the square card's (square.json, drawn
// from the clean scratch 7ad5b56a, the branch before this commit), and the two rows that read this tree's cuts
// read those: NOT MET, expected failures said by name. The proofs' commit that follows brings the round card's
// cuts from this tree, clean (round.json), and makes both plain rows. The row on the square card's cuts stays as
// it is in both: it is the failing seen, kept.
//
// THE PROOFS' COMMIT (Dec 6, 2026): round.json and its two cuts are drawn from the clean scratch bc66cbba (next19
// 81685149 + d7d4719c, the commit that brought the corners), with the points the square card's cuts have. Both
// rows are plain.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Ctx, Stage } from "../src/core/world";
import {
  buildShopScene,
  CARD_HEIGHT_M,
  CARD_THICKNESS_M,
  CARD_WIDTH_M,
  HOUSE_CARD_CORNER_M,
  HOUSE_CARD_CORNER_STEPS,
  houseCardOutline,
  onHouseCardPlate,
} from "../src/shop/draw3d";

const DIR = resolve(process.cwd(), "pipeline/look/bench/shop_corners");
/** The cuts of the square card, as it was before this commit. */
const SQUARE = "square2.json";
/** The cuts this tree's card is read from. In the commit that brings the rows: the square card's. */
const TREE = "round.json";

interface Cut {
  readonly file: string;
  readonly tier: "rough" | "film";
  /** The four points, in the cut's own pixels: one at each corner of the card. */
  readonly points: readonly (readonly [number, number])[];
  /** The square card's four corners in the cut's own pixels, in the points' order. */
  readonly corners: readonly (readonly [number, number])[];
  /** Pixels to a millimetre of the card along its near edge in this cut. */
  readonly pxPerMm: number;
}
interface Cuts {
  readonly drawnFrom: string;
  readonly changes: number;
  /** The radius the card in these cuts was drawn with, mm: 0 for the square card. */
  readonly cornerMm: number;
  readonly cuts: readonly Cut[];
}

/** An 8-bit RGB or RGBA PNG's pixels, as RGB. */
const rgbOf = (buf: Buffer): { width: number; height: number; at: (x: number, y: number) => [number, number, number] } => {
  let o = 8;
  let width = 0;
  let height = 0;
  let type = 0;
  const idat: Buffer[] = [];
  while (o < buf.length) {
    const n = buf.readUInt32BE(o);
    const kind = buf.toString("latin1", o + 4, o + 8);
    const body = buf.subarray(o + 8, o + 8 + n);
    if (kind === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      if (body[8] !== 8) throw new Error("the cut is not 8 bits a channel");
      type = body[9];
    } else if (kind === "IDAT") idat.push(Buffer.from(body));
    o += 12 + n;
  }
  const ch = type === 2 ? 3 : type === 6 ? 4 : 0;
  if (ch === 0) throw new Error("the cut is not an RGB or RGBA picture");
  const raw = inflateSync(Buffer.concat(idat));
  const line = width * ch;
  const out = new Uint8Array(line * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (line + 1)];
    for (let i = 0; i < line; i++) {
      const v = raw[y * (line + 1) + 1 + i];
      const a = i >= ch ? out[y * line + i - ch] : 0;
      const b = y > 0 ? out[(y - 1) * line + i] : 0;
      const c = i >= ch && y > 0 ? out[(y - 1) * line + i - ch] : 0;
      let add = 0;
      if (f === 1) add = a;
      else if (f === 2) add = b;
      else if (f === 3) add = (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[y * line + i] = (v + add) & 255;
    }
  }
  return { width, height, at: (x, y) => [out[y * line + x * ch], out[y * line + x * ch + 1], out[y * line + x * ch + 2]] };
};


const cutsOf = (name: string): Cuts => JSON.parse(readFileSync(resolve(DIR, name), "utf8")) as Cuts;
const pixelsOf = (c: Cut): ReturnType<typeof rgbOf> => rgbOf(readFileSync(resolve(DIR, c.file)));
/** What a pixel shows: the felt is green, the card and its edge are a warm paper. */
const shows = (p: readonly number[]): "felt" | "card" | "neither" => (p[1] >= p[0] + 12 ? "felt" : p[0] >= p[1] + 12 ? "card" : "neither");
const readPoints = (cuts: Cuts): Record<string, string> => {
  const read: Record<string, string> = {};
  for (const c of cuts.cuts) {
    const png = pixelsOf(c);
    expect(c.points).toHaveLength(4);
    c.points.forEach(([x, y], k) => {
      const p = png.at(x, y);
      read[`${c.tier}, corner ${k + 1} (${x}, ${y})`] = `${shows(p)} ${p.join(",")}`;
    });
  }
  return read;
};

describe("the house card's round corners (B1978, 3)", () => {
  it("the plate is made from one number, HOUSE_CARD_CORNER_M, 6 mm: every point of the card's shape is on the outline made from it, no point stands in a corner of the rectangle, and the plate is as wide, high and thick as the card", () => {
    expect(HOUSE_CARD_CORNER_M).toBe(0.006);
    expect(HOUSE_CARD_CORNER_STEPS % 2).toBe(0);
    const outline = houseCardOutline();
    expect(outline).toHaveLength(4 * (HOUSE_CARD_CORNER_STEPS + 1));
    const hw = CARD_WIDTH_M / 2;
    const hh = CARD_HEIGHT_M / 2;
    const r = HOUSE_CARD_CORNER_M;
    for (const tier of ["rough", "film"] as const) {
      const scene = new THREE.Scene();
      const root = new THREE.Group();
      scene.add(root);
      const drawer = buildShopScene({ scene, root, tier, standIn: () => undefined } as unknown as Stage, { config } as unknown as Ctx);
      const geo = drawer.cardMesh.geometry as THREE.BufferGeometry;
      const pos = geo.getAttribute("position");
      expect(pos.count).toBeGreaterThan(24);
      const least = [Infinity, Infinity, Infinity, Infinity];
      const offOutline: string[] = [];
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        expect(Math.abs(Math.abs(y) - CARD_THICKNESS_M / 2), "a point on neither side of the plate").toBeLessThan(1e-7);
        // every point of the shape is a point of the outline made from the one number
        const near = Math.min(...outline.map(([ox, oz]) => Math.hypot(ox - x, oz - z)));
        if (near > 1e-6) offOutline.push(`${x.toFixed(5)}, ${z.toFixed(5)}`);
        expect(onHouseCardPlate(x * (1 - 1e-6), z * (1 - 1e-6)), `${tier}: point ${i} off the plate`).toBe(true);
        [
          [hw, hh],
          [-hw, hh],
          [-hw, -hh],
          [hw, -hh],
        ].forEach(([cx, cz], k) => {
          least[k] = Math.min(least[k], Math.hypot(cx - x, cz - z));
        });
      }
      expect(offOutline, `${tier}: points of the shape that are not points of the outline`).toEqual([]);
      // the nearest the plate comes to each corner of its rectangle: the middle of the round, r * (sqrt 2 - 1)
      for (const d of least) expect(d).toBeCloseTo(r * (Math.SQRT2 - 1), 6);
      geo.computeBoundingBox();
      const size = geo.boundingBox!.getSize(new THREE.Vector3());
      expect(size.x).toBeCloseTo(CARD_WIDTH_M, 6);
      expect(size.y).toBeCloseTo(CARD_THICKNESS_M, 6);
      expect(size.z).toBeCloseTo(CARD_HEIGHT_M, 6);
      drawer.dispose();
    }
  });

  it("a point of the card's face is a point inside the round: the rectangle's four corners are no points of the face, the middle of each round is, and of points 5 mm apart over the rectangle the round takes away the same few at each corner", () => {
    const hw = CARD_WIDTH_M / 2;
    const hh = CARD_HEIGHT_M / 2;
    const r = HOUSE_CARD_CORNER_M;
    expect(onHouseCardPlate(0, 0)).toBe(true);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        expect(onHouseCardPlate(sx * hw, sz * hh)).toBe(false);
        expect(onHouseCardPlate(sx * (hw - 0.001), sz * (hh - 0.001))).toBe(false);
        const mid = r * (1 - Math.SQRT1_2);
        expect(onHouseCardPlate(sx * (hw - mid - 1e-7), sz * (hh - mid - 1e-7))).toBe(true);
        expect(onHouseCardPlate(sx * (hw - mid + 1e-5), sz * (hh - mid + 1e-5))).toBe(false);
        expect(onHouseCardPlate(sx * (hw - r), sz * hh)).toBe(true);
        expect(onHouseCardPlate(sx * hw, sz * (hh - r))).toBe(true);
      }
    expect(onHouseCardPlate(hw + 1e-6, 0)).toBe(false);
    expect(onHouseCardPlate(0, hh + 1e-6)).toBe(false);
    expect(onHouseCardPlate(hw, hh, 0)).toBe(true); // the square card, radius 0: its corner is a point of it
    // points 5 mm apart from the card's near left corner, corner included, as a reader of the face may lay them
    const taken: Record<string, number> = {};
    let all = 0;
    for (let i = 0; i * 0.005 <= CARD_WIDTH_M + 1e-9; i++)
      for (let k = 0; k * 0.005 <= CARD_HEIGHT_M + 1e-9; k++) {
        all += 1;
        const x = -hw + i * 0.005;
        const z = -hh + k * 0.005;
        if (!onHouseCardPlate(x, z)) {
          const corner = `${x < 0 ? "left" : "right"} ${z < 0 ? "low" : "high"}`;
          taken[corner] = (taken[corner] ?? 0) + 1;
        }
      }
    console.log(`MEASURED: of ${all} points 5 mm apart over the card's rectangle from its corner, the 6 mm round takes away ${JSON.stringify(taken)}`);
    expect(Object.keys(taken).sort()).toEqual(["left high", "left low", "right high", "right low"]);
    expect(new Set(Object.values(taken)).size).toBe(1);
    expect(Object.values(taken)[0]).toBeGreaterThanOrEqual(1);
    expect(Object.values(taken)[0]).toBeLessThanOrEqual(3);
  });

  it("the failing seen, kept: on the square card's cuts, drawn clean before this commit, every one of the four points shows the card, on both tiers", () => {
    const square = cutsOf(SQUARE);
    expect(square.drawnFrom).toMatch(/^[0-9a-f]{40}$/);
    expect(square.changes).toBe(0);
    expect(square.cornerMm).toBe(0);
    expect(square.cuts.map((c) => c.tier).sort()).toEqual(["film", "rough"]);
    const read = readPoints(square);
    console.log("the square card's corners, read from the cuts' pixels:", JSON.stringify(read));
    expect(Object.values(read).filter((v) => !v.startsWith("card "))).toEqual([]);
    expect(Object.keys(read)).toHaveLength(8);
    // each point stands at its corner: inside the corner's own square of the radius, by the cut's own scale
    for (const c of square.cuts)
      c.points.forEach(([x, y], k) => {
        const reach = Math.hypot(x - c.corners[k][0], y - c.corners[k][1]);
        expect(reach, `${c.tier}, corner ${k + 1}: px from the square card's corner`).toBeLessThanOrEqual(0.006 * 1000 * c.pxPerMm * Math.SQRT2 + 1.5);
      });
  });

  it("the cuts are of this tree's card: drawn from a clean commit, with the corners the tree has, the points where the square card's cuts have them", () => {
    const tree = cutsOf(TREE);
    const square = cutsOf(SQUARE);
    expect(tree.drawnFrom).toMatch(/^[0-9a-f]{40}$/);
    expect(tree.changes).toBe(0);
    expect(tree.cornerMm).toBe(HOUSE_CARD_CORNER_M * 1000);
    expect(tree.cuts.map((c) => c.tier).sort()).toEqual(["film", "rough"]);
    for (const c of tree.cuts) {
      const was = square.cuts.find((s) => s.tier === c.tier)!;
      expect(c.points).toEqual(was.points);
      expect(c.corners).toEqual(was.corners);
    }
  });

  it("at the plate's four corners the pixels show the felt, on both tiers: the card lying on the felt, from the player's eyes", () => {
    const read = readPoints(cutsOf(TREE));
    console.log("this tree's card's corners, read from the cuts' pixels:", JSON.stringify(read));
    expect(Object.values(read).filter((v) => !v.startsWith("felt "))).toEqual([]);
    expect(Object.keys(read)).toHaveLength(8);
  });
});
