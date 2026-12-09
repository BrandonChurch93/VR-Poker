// THE PRINT ON THE PLAYER'S BANDED STACKS READS UPRIGHT TO THE SEAT (the lead's B4296 (3) and B4309).
//
// The approved pictures show the player's notes upright to the one who sits behind them (R4 V3, R5 H5). The
// page's builder read them on the build as lying on their heads to the seat, and a fresh reader of his
// picture read the same: turned half a turn, not mirror-written.
//
// What is measured here, for each tier, from the built file itself (public/models/table/table_props.*.glb):
//   1. THE PICTURE. The bill's part of the stack's picture is read pixel by pixel. Which of its two long
//      edges is the bill's top: the banner FEDERAL RESERVE NOTE is longer than TWENTY DOLLARS, so only the
//      top edge has ink in the two outer windows beside the corner ovals. Whether it is mirror-written: an
//      upright bill has its upper serial number on the left half; mirror-written, on the right.
//   2. THE SHAPE. On the stack's top face, the way the picture's top and the picture's right lie along
//      the stack's own x and z (from the points' places and their places in the picture).
//   Together: the way the bill's top points in the stack's own frame, and whether the bill reads
//   mirror-written when seen from above.
//   3. THE NIGHT. Every stack of the player's piles that lies still at its pile, at the start of the night
//      and later in it: the bill's top turned by the stack's own turn, held against the way the seat
//      faces. Upright to the seat is the bill's top pointing away from the seat.
//
// THE BAR (this row's own, said to the lead): the bill's top within 30 degrees of straight away from the
// seat. T turns the player's second pile 15 degrees and money.ts scatters each stack's turn by up to
// 0.04 rad (2.3 degrees), so an upright pile stands at most 17.3 degrees off.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { qTurn, yawOf } from "../src/scenes/table/kinds";
import { SEATS, moneySpots } from "../src/scenes/table/layout";

type Flat2 = [number, number];
const TIERS = ["film", "rough"] as const;
const UPRIGHT_WITHIN_DEG = 30;
/** money.ts: a stack's turn is its pile's turn and up to this much either way. */
const SCATTER_RAD = 0.04;
const DARK_UNDER = 110;

interface Glb {
  json: {
    nodes: { name?: string; mesh?: number; extras?: { kind?: string } }[];
    meshes: { primitives: { attributes: Record<string, number>; material: number }[] }[];
    materials: { pbrMetallicRoughness: { baseColorTexture: { index: number; texCoord?: number; extensions?: unknown } } }[];
    textures: { source: number }[];
    images: { bufferView: number; mimeType?: string }[];
    accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[];
    bufferViews: { byteOffset?: number; byteLength: number; byteStride?: number }[];
  };
  bin: Buffer;
}
const glbOf = (tier: string): Glb => {
  const b = readFileSync(resolve(process.cwd(), `public/models/table/table_props.${tier}.glb`));
  expect(b.toString("latin1", 0, 4)).toBe("glTF");
  const jsonBytes = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + jsonBytes).toString("utf8")) as Glb["json"];
  const binAt = 20 + jsonBytes;
  return { json, bin: b.subarray(binAt + 8, binAt + 8 + b.readUInt32LE(binAt)) };
};
const floatsOf = (g: Glb, index: number, each: number): number[][] => {
  const a = g.json.accessors[index]!;
  const v = g.json.bufferViews[a.bufferView]!;
  expect(a.componentType).toBe(5126);
  const at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const stride = v.byteStride ?? each * 4;
  const out: number[][] = [];
  for (let k = 0; k < a.count; k++) {
    const row: number[] = [];
    for (let c = 0; c < each; c++) row.push(g.bin.readFloatLE(at + k * stride + c * 4));
    out.push(row);
  }
  return out;
};
/** An 8-bit RGB or RGBA picture that is not interlaced, as the two files hold it: its grey, row by row. */
const greyOf = (raw: Buffer): { w: number; h: number; grey: Uint8Array } => {
  expect(raw.readUInt32BE(0)).toBe(0x89504e47);
  let at = 8;
  let w = 0;
  let h = 0;
  let bytesEach = 0;
  const parts: Buffer[] = [];
  while (at < raw.length) {
    const n = raw.readUInt32BE(at);
    const name = raw.toString("latin1", at + 4, at + 8);
    const body = raw.subarray(at + 8, at + 8 + n);
    if (name === "IHDR") {
      w = body.readUInt32BE(0);
      h = body.readUInt32BE(4);
      expect(body[8], "bits a channel").toBe(8);
      expect([2, 6], "colour type").toContain(body[9]);
      expect(body[12], "interlace").toBe(0);
      bytesEach = body[9] === 6 ? 4 : 3;
    } else if (name === "IDAT") parts.push(body);
    else if (name === "IEND") break;
    at += 12 + n;
  }
  const data = inflateSync(Buffer.concat(parts));
  const line = w * bytesEach;
  const px = new Uint8Array(h * line);
  for (let y = 0; y < h; y++) {
    const filter = data[y * (line + 1)]!;
    const from = y * (line + 1) + 1;
    for (let x = 0; x < line; x++) {
      const a = x >= bytesEach ? px[y * line + x - bytesEach]! : 0;
      const b = y > 0 ? px[(y - 1) * line + x]! : 0;
      const c = x >= bytesEach && y > 0 ? px[(y - 1) * line + x - bytesEach]! : 0;
      let add = 0;
      if (filter === 1) add = a;
      else if (filter === 2) add = b;
      else if (filter === 3) add = (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      px[y * line + x] = (data[from + x]! + add) & 255;
    }
  }
  const grey = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) grey[i] = Math.round(0.299 * px[i * bytesEach]! + 0.587 * px[i * bytesEach + 1]! + 0.114 * px[i * bytesEach + 2]!);
  return { w, h, grey };
};

interface PrintRead {
  /** The bill's top and the bill's right, as unit directions (x, z) of the stack's own frame. */
  up: Flat2;
  right: Flat2;
  /** Seen from above: +1 the bill reads as written, -1 it reads mirror-written. */
  hand: number;
  said: string;
}
const cache = new Map<string, PrintRead>();
const printOf = (tier: string): PrintRead => {
  const had = cache.get(tier);
  if (had) return had;
  const g = glbOf(tier);
  const node = g.json.nodes.find((n) => n.extras?.kind === "stack")!;
  expect(node, `${tier}: the stack's node`).toBeDefined();
  const prims = g.json.meshes[node.mesh!]!.primitives;
  expect(prims.length, `${tier}: the stack's draws`).toBe(1);
  const prim = prims[0]!;
  const P = floatsOf(g, prim.attributes.POSITION!, 3);
  const N = floatsOf(g, prim.attributes.NORMAL!, 3);
  const UV = floatsOf(g, prim.attributes.TEXCOORD_0!, 2);
  const paint = g.json.materials[prim.material]!.pbrMetallicRoughness.baseColorTexture;
  expect(paint.texCoord ?? 0).toBe(0);
  expect(paint.extensions, `${tier}: no transform of the picture`).toBeUndefined();
  const image = g.json.images[g.json.textures[paint.index]!.source]!;
  const view = g.json.bufferViews[image.bufferView]!;
  const pic = greyOf(g.bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));

  // 2. THE SHAPE: the top face's points. In the file v 0 is the picture's top row.
  const top = P.map((_, i) => i).filter((i) => N[i]![1]! > 0.9);
  const us = top.map((i) => UV[i]![0]!);
  const vs = top.map((i) => UV[i]![1]!);
  const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  const mean = (pick: (i: number) => boolean): Flat2 => {
    const of = top.filter(pick);
    return [of.reduce((s, i) => s + P[i]![0]!, 0) / of.length, of.reduce((s, i) => s + P[i]![2]!, 0) / of.length];
  };
  const unit = (a: Flat2, b: Flat2): Flat2 => {
    const d: Flat2 = [a[0] - b[0], a[1] - b[1]];
    const n = Math.hypot(d[0], d[1]);
    return [d[0] / n, d[1] / n];
  };
  const tenthU = (u1 - u0) / 10;
  const tenthV = (v1 - v0) / 10;
  const picUp = unit(mean((i) => UV[i]![1]! <= v0 + tenthV), mean((i) => UV[i]![1]! >= v1 - tenthV));
  const picRight = unit(mean((i) => UV[i]![0]! >= u1 - tenthU), mean((i) => UV[i]![0]! <= u0 + tenthU));

  // 1. THE PICTURE: the bill's part of it is the rows the top face covers, the whole width.
  const row0 = Math.round(v0 * pic.h);
  const rows = Math.round(v1 * pic.h) - row0;
  const col0 = Math.round(u0 * pic.w);
  const cols = Math.round(u1 * pic.w) - col0;
  /** Dark pixels of a window given in parts of the bill; `turned` reads the bill as if its top were the picture's lower edge. */
  const dark = (x0: number, x1: number, y0: number, y1: number, turned = false): number => {
    const [a0, a1, b0, b1] = turned ? [1 - x1, 1 - x0, 1 - y1, 1 - y0] : [x0, x1, y0, y1];
    let n = 0;
    for (let y = row0 + Math.round(b0 * rows); y < row0 + Math.round(b1 * rows); y++)
      for (let x = col0 + Math.round(a0 * cols); x < col0 + Math.round(a1 * cols); x++) if (pic.grey[y * pic.w + x]! < DARK_UNDER) n++;
    return n;
  };
  // The outer ends of the banners, between the corner ovals and where TWENTY DOLLARS begins and ends.
  const banner = (turned: boolean): number => dark(0.225, 0.29, 0.15, 0.175, turned) + dark(0.71, 0.775, 0.15, 0.175, turned);
  const atPicTop = banner(false);
  const atPicFoot = banner(true);
  expect(Math.min(atPicTop, atPicFoot) * 4, `${tier}: the longer banner is on one edge only (${atPicTop} and ${atPicFoot} dark pixels in the outer windows)`).toBeLessThan(Math.max(atPicTop, atPicFoot));
  const topIsPicTop = atPicTop > atPicFoot;
  // The upper serial number, read with the bill's top up: on the left as written, on the right mirror-written.
  const serialLeft = dark(0.23, 0.34, 0.3, 0.355, !topIsPicTop);
  const serialRight = dark(0.66, 0.77, 0.3, 0.355, !topIsPicTop);
  expect(Math.min(serialLeft, serialRight) * 4, `${tier}: the upper serial number is on one side only (${serialLeft} left, ${serialRight} right)`).toBeLessThan(Math.max(serialLeft, serialRight));
  const mirrorInPic = serialRight > serialLeft;

  const k = topIsPicTop ? 1 : -1;
  const up: Flat2 = [picUp[0] * k, picUp[1] * k];
  const r = k * (mirrorInPic ? -1 : 1);
  const right: Flat2 = [picRight[0] * r, picRight[1] * r];
  // Seen from above x is to the right and z comes toward the foot of the page.
  const hand = Math.sign(-right[0] * up[1] + right[1] * up[0]);
  const f = (n: number): string => n.toFixed(3);
  const said =
    `${tier}: picture ${pic.w}x${pic.h}, the bill's part rows ${row0}..${row0 + rows}; dark pixels in the banners' outer windows: ${atPicTop} at the picture's top edge, ${atPicFoot} at its lower edge, so the bill's top is the picture's ${topIsPicTop ? "top" : "lower edge"}; ` +
    `the upper serial number: ${serialLeft} left, ${serialRight} right, so the picture is ${mirrorInPic ? "mirror-written" : "as written"}; ` +
    `on the top face (${top.length} points) the picture's top lies along the stack's own (x, z) = (${f(picUp[0])}, ${f(picUp[1])}) and its right along (${f(picRight[0])}, ${f(picRight[1])}); ` +
    `so the bill's top points along (${f(up[0])}, ${f(up[1])}), its right along (${f(right[0])}, ${f(right[1])}), and seen from above it reads ${hand > 0 ? "as written" : "MIRROR-WRITTEN"}`;
  const read = { up, right, hand, said };
  cache.set(tier, read);
  return read;
};

const NIGHTS: [string, number, number][] = [["night.later", 1, 0], ["hand.draw", 1, 0], ["hand.draw", 1, 600]];
const pilesOf = (preset: string, seed: number, tick: number): Thing[] => {
  const take = makeWorldTake({ preset, seed, ticks: Math.max(tick, 1) } as never);
  const list = worldAt(take, tick).things.list as Thing[];
  return list.filter((t) => t.kind === "stack" && t.where === "table" && t.data?.spot === "pile" && !t.data?.path);
};
const degBetween = (a: Flat2, b: Flat2): number => (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]))))) * 180) / Math.PI;

describe("the print on the banded stacks (B4296 (3), B4309)", () => {
  for (const tier of TIERS) {
    it(`${tier}: seen from above, the bill on a stack's top reads as written, not mirror-written`, () => {
      const print = printOf(tier);
      console.log("STACK PRINT " + print.said);
      expect(print.hand, print.said).toBe(1);
    });

    it(`${tier}: on every stack of the player's piles the bill's top points away from the seat, within ${UPRIGHT_WITHIN_DEG} degrees`, () => {
      const print = printOf(tier);
      const lines: string[] = [];
      let worst = 0;
      let count = 0;
      for (const [preset, seed, tick] of NIGHTS) {
        const mine = pilesOf(preset, seed, tick).filter((t) => t.owner === "You");
        expect(mine.length, `${preset} seed ${seed}, tick ${tick}: stacks lying still at the player's piles`).toBeGreaterThan(0);
        const offs = mine.map((t) => {
          const w = qTurn(t.q, [print.up[0], 0, print.up[1]]);
          return degBetween([w[0], w[2]], SEATS.You.facing as Flat2);
        });
        worst = Math.max(worst, ...offs);
        count += mine.length;
        lines.push(`${preset} seed ${seed}, tick ${tick}: ${mine.length} stacks, the bill's top ${Math.min(...offs).toFixed(1)} to ${Math.max(...offs).toFixed(1)} degrees off straight away from the seat`);
      }
      console.log(`STACK PRINT ${tier}, the player's piles: ` + lines.join("; "));
      expect(worst, `${tier}: the farthest the bill's top stands off straight away from the seat, degrees, over ${count} stacks (180 is on its head to the seat). ${lines.join("; ")}`).toBeLessThanOrEqual(UPRIGHT_WITHIN_DEG);
    });
  }

  it("the three men's piles lie turned as T turns them: their stacks are not turned by the player's", () => {
    const lines: string[] = [];
    for (const seat of ["Sal", "Vince", "Donnie"] as const) {
      const spots = moneySpots(seat).stacks;
      const theirs = pilesOf("night.later", 1, 0).filter((t) => t.owner === seat);
      expect(theirs.length, `${seat}: stacks at his piles`).toBeGreaterThan(0);
      let worst = 0;
      for (const t of theirs) {
        const spot = spots[Number(t.data.pile)]!;
        const off = Math.abs(Math.atan2(Math.sin(yawOf(t.q) - spot.yaw), Math.cos(yawOf(t.q) - spot.yaw)));
        worst = Math.max(worst, off);
      }
      lines.push(`${seat}: ${theirs.length} stacks, at most ${worst.toFixed(4)} rad off his pile's turn in T (${spots.map((s) => Math.round((s.yaw * 180) / Math.PI)).join(" and ")} degrees)`);
      expect(worst, `${seat}: a stack's turn off its pile's turn in T, rad`).toBeLessThanOrEqual(SCATTER_RAD + 1e-9);
    }
    console.log("STACK PRINT the men's piles: " + lines.join("; "));
  });
});
