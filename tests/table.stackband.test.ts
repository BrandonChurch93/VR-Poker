// THE BAND ON A STACK'S SIDE STANDS UNDER THE BAND ON ITS TOP, SEEN FROM THE SEAT (the lead's B4436 (1)).
//
// One blind reader of a sheet of the player's piles (m337, Dec 8, 2026) measured on the approved picture R5 H5
// that the band on the stack's side face stands straight under the band on its top face, one strip (share of
// the top band's run with band colour under it on the side face: 0.92), and on the build 0.11: on the side
// toward the seat the band's colour stood in two patches, left and right of a bare strip.
//
// What is measured here, for each tier, from the built file itself (public/models/table/table_props.*.glb):
//   1. THE FILE. The stack's top face is walked along the stack's own long way (x) in 199 steps at its middle:
//      the steps whose colour in the picture is the colour at the top face's very middle (the band crosses it)
//      are the top band's run. Each of the two long side faces (the one whose way out is the stack's own +z,
//      and -z) is walked the same at half its height. A side face's SHARE is the part of the top band's run
//      that has the band's colour under it on that face.
//   2. THE NIGHT. Every stack that lies still at the player's piles, at the start of a night and later in it:
//      which of its two long side faces is turned toward the seat (its way out, turned as the stack is turned,
//      against the way from the stack to the seat), and that face's share.
//   3. THE MEN'S PILES, printed with no bar: the same measure from the player's seat, for the lead's choice.
//   4. THE FILE ALONE and THE FOUR PILES (the lead's B4459 (2)): each of the two long side faces in each built
//      file, and every stack of the four seats' piles from the player's seat, held to the same bar.
//
// THE BAR (this row's own, said to the lead): on every stack of the player's piles the long side face turned
// toward the seat has a share of 0.9 or more. The reader's number on the approved picture is 0.92 (STATED).
// MEASURED in Node from the file and the night's own numbers; no picture is drawn. Headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import type { Thing } from "../src/core/world";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { qTurn } from "../src/scenes/table/kinds";
import { SEATS } from "../src/scenes/table/layout";
import { homeOf } from "../src/scenes/table/queries";

const TIERS = ["film", "rough"] as const;
const SHARE_AT_LEAST = 0.9;
/** A colour is the band's when each of its three parts is this near the colour at the top face's middle. */
const NEAR = 24;
const STEPS = 200;
type Side = "+z" | "-z";

interface Glb {
  json: {
    nodes: { name?: string; mesh?: number; extras?: { kind?: string } }[];
    meshes: { primitives: { attributes: Record<string, number>; indices: number; material: number }[] }[];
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
const pointsOf = (g: Glb, index: number): number[] => {
  const a = g.json.accessors[index]!;
  const v = g.json.bufferViews[a.bufferView]!;
  expect([5123, 5125], "the kind of the list of points").toContain(a.componentType);
  const at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out: number[] = [];
  for (let k = 0; k < a.count; k++) out.push(a.componentType === 5123 ? g.bin.readUInt16LE(at + k * 2) : g.bin.readUInt32LE(at + k * 4));
  return out;
};
/** An 8-bit RGB or RGBA picture that is not interlaced, as the two files hold it: its colours, row by row. */
const colourOf = (raw: Buffer): { w: number; h: number; each: number; px: Uint8Array } => {
  expect(raw.readUInt32BE(0)).toBe(0x89504e47);
  let at = 8;
  let w = 0;
  let h = 0;
  let each = 0;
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
      each = body[9] === 6 ? 4 : 3;
    } else if (name === "IDAT") parts.push(body);
    else if (name === "IEND") break;
    at += 12 + n;
  }
  const data = inflateSync(Buffer.concat(parts));
  const line = w * each;
  const px = new Uint8Array(h * line);
  for (let y = 0; y < h; y++) {
    const filter = data[y * (line + 1)]!;
    const from = y * (line + 1) + 1;
    for (let x = 0; x < line; x++) {
      const a = x >= each ? px[y * line + x - each]! : 0;
      const b = y > 0 ? px[(y - 1) * line + x]! : 0;
      const c = x >= each && y > 0 ? px[(y - 1) * line + x - each]! : 0;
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
  return { w, h, each, px };
};

interface BandRead {
  share: Record<Side, number>;
  said: string;
}
const cache = new Map<string, BandRead>();
const bandOf = (tier: string): BandRead => {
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
  const corners = pointsOf(g, prim.indices);
  const paint = g.json.materials[prim.material]!.pbrMetallicRoughness.baseColorTexture;
  expect(paint.texCoord ?? 0).toBe(0);
  expect(paint.extensions, `${tier}: no transform of the picture`).toBeUndefined();
  const image = g.json.images[g.json.textures[paint.index]!.source]!;
  const view = g.json.bufferViews[image.bufferView]!;
  const pic = colourOf(g.bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));
  const colourAt = (uv: [number, number]): [number, number, number] => {
    const x = Math.min(pic.w - 1, Math.max(0, Math.floor(uv[0] * pic.w)));
    const y = Math.min(pic.h - 1, Math.max(0, Math.floor(uv[1] * pic.h)));
    const i = (y * pic.w + x) * pic.each;
    return [pic.px[i]!, pic.px[i + 1]!, pic.px[i + 2]!];
  };
  /** The triangles of the face whose way out is this, and the picture's place at a point of the face given by two of its own axes. */
  const faceOf = (axis: number, sign: number) => {
    const tris: [number, number, number][] = [];
    for (let t = 0; t < corners.length; t += 3) if (N[corners[t]!]![axis]! * sign > 0.9) tris.push([corners[t]!, corners[t + 1]!, corners[t + 2]!]);
    return tris;
  };
  const placeIn = (tris: [number, number, number][], ax: number, bx: number, A: number, B: number): [number, number] | null => {
    for (const [a, b, c] of tris) {
      const pa = [P[a]![ax]!, P[a]![bx]!];
      const pb = [P[b]![ax]!, P[b]![bx]!];
      const pc = [P[c]![ax]!, P[c]![bx]!];
      const d = (pb[1]! - pc[1]!) * (pa[0]! - pc[0]!) + (pc[0]! - pb[0]!) * (pa[1]! - pc[1]!);
      if (Math.abs(d) < 1e-14) continue;
      const l1 = ((pb[1]! - pc[1]!) * (A - pc[0]!) + (pc[0]! - pb[0]!) * (B - pc[1]!)) / d;
      const l2 = ((pc[1]! - pa[1]!) * (A - pc[0]!) + (pa[0]! - pc[0]!) * (B - pc[1]!)) / d;
      const l3 = 1 - l1 - l2;
      if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      return [l1 * UV[a]![0]! + l2 * UV[b]![0]! + l3 * UV[c]![0]!, l1 * UV[a]![1]! + l2 * UV[b]![1]! + l3 * UV[c]![1]!];
    }
    return null;
  };
  const xs = P.map((p) => p[0]!);
  const ys = P.map((p) => p[1]!);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
  const top = faceOf(1, 1);
  expect(top.length, `${tier}: the top face's triangles`).toBeGreaterThan(0);
  const band = colourAt(placeIn(top, 0, 2, (x0 + x1) / 2, 0)!);
  const isBand = (uv: [number, number] | null): boolean => {
    if (!uv) return false;
    const c = colourAt(uv);
    return Math.abs(c[0] - band[0]) <= NEAR && Math.abs(c[1] - band[1]) <= NEAR && Math.abs(c[2] - band[2]) <= NEAR;
  };
  const walk = (tris: [number, number, number][], bx: number, B: number): boolean[] => {
    const run: boolean[] = [];
    for (let k = 1; k < STEPS; k++) run.push(isBand(placeIn(tris, 0, bx, x0 + ((x1 - x0) * k) / STEPS, B)));
    return run;
  };
  const mm = (run: boolean[]): string => {
    const spans: string[] = [];
    let from = -1;
    for (let k = 0; k <= run.length; k++) {
      if (k < run.length && run[k]) {
        if (from < 0) from = k;
      } else if (from >= 0) {
        const at = (i: number) => ((x0 + ((x1 - x0) * (i + 1)) / STEPS) * 1000).toFixed(1);
        spans.push(`${at(from)} to ${at(k - 1)}`);
        from = -1;
      }
    }
    return spans.length ? spans.join(" and ") : "none";
  };
  const topRun = walk(top, 2, 0);
  const topCount = topRun.filter(Boolean).length;
  expect(topCount, `${tier}: steps of the top face's middle line with the band's colour`).toBeGreaterThan(10);
  const share = {} as Record<Side, number>;
  const lines: string[] = [];
  for (const [side, sign] of [["+z", 1], ["-z", -1]] as const) {
    const tris = faceOf(2, sign);
    expect(tris.length, `${tier}: the ${side} side face's triangles`).toBeGreaterThan(0);
    const run = walk(tris, 1, midY);
    share[side] = run.filter((on, k) => on && topRun[k]).length / topCount;
    lines.push(`the ${side} side face: the band's colour at x ${mm(run)} mm, share ${share[side].toFixed(3)}`);
  }
  const said = `${tier}: the band's colour (${band.join(", ")}) on the top face's middle line at x ${mm(topRun)} mm (${topCount} of ${STEPS - 1} steps); ${lines.join("; ")}`;
  const read = { share, said };
  cache.set(tier, read);
  return read;
};

const NIGHTS: [string, number, number][] = [["night.later", 1, 0], ["hand.draw", 1, 0], ["hand.draw", 1, 600]];
const pilesOf = (preset: string, seed: number, tick: number): Thing[] => {
  const take = makeWorldTake({ preset, seed, ticks: Math.max(tick, 1) } as never);
  const list = worldAt(take, tick).things.list as Thing[];
  return list.filter((t) => t.kind === "stack" && t.where === "table" && t.data?.spot === "pile" && !t.data?.path);
};
/** The long side face of a stack that is turned toward the player's seat, and how squarely (1 is square on). */
const towardSeat = (t: Thing): { side: Side; square: number } => {
  const out = qTurn(t.q, [0, 0, 1]);
  const to = [SEATS.You.at[0] - t.p[0], SEATS.You.at[1] - t.p[2]];
  const cos = (out[0] * to[0]! + out[2] * to[1]!) / (Math.hypot(out[0], out[2]) * Math.hypot(to[0]!, to[1]!));
  return { side: cos >= 0 ? "+z" : "-z", square: Math.abs(cos) };
};

describe("the band on a stack's side under the band on its top, from the seat (B4436 (1))", () => {
  for (const tier of TIERS) {
    it(`${tier}: on every stack of the player's piles the long side face turned toward the seat has the band under the top band, share ${SHARE_AT_LEAST} or more`, () => {
      const band = bandOf(tier);
      console.log("STACK BAND " + band.said);
      const lines: string[] = [];
      let least = 1;
      let count = 0;
      for (const [preset, seed, tick] of NIGHTS) {
        const mine = pilesOf(preset, seed, tick).filter((t) => t.owner === "You");
        expect(mine.length, `${preset} seed ${seed}, tick ${tick}: stacks lying still at the player's piles`).toBeGreaterThan(0);
        const faces = mine.map(towardSeat);
        const shares = faces.map((f) => band.share[f.side]);
        least = Math.min(least, ...shares);
        count += mine.length;
        lines.push(`${preset} seed ${seed}, tick ${tick}: ${mine.length} stacks, ${faces.filter((f) => f.side === "+z").length} show the seat their +z side and ${faces.filter((f) => f.side === "-z").length} their -z side, share ${Math.min(...shares).toFixed(3)} to ${Math.max(...shares).toFixed(3)}`);
      }
      console.log(`STACK BAND ${tier}, the player's piles: ` + lines.join("; "));
      expect(least, `${tier}: the least share of the top band's run with the band under it on the side toward the seat, over ${count} stacks. ${lines.join("; ")}`).toBeGreaterThanOrEqual(SHARE_AT_LEAST);
    });
  }

  // A stack that is sent home (money always comes back: queries.ts, homeOf) is laid as its home says, not as
  // the pile laid it. The same bar on the turn its home gives it, for every stack of the player's piles.
  it(`a stack of the player's piles that is sent home is laid with the same side toward the seat: on the turn its home gives it, share ${SHARE_AT_LEAST} or more on both tiers`, () => {
    const take = makeWorldTake({ preset: "night.later", seed: 1, ticks: 1 } as never);
    const things = worldAt(take, 0).things;
    const mine = (things.list as Thing[]).filter((t) => t.kind === "stack" && t.where === "table" && t.data?.spot === "pile" && !t.data?.path && t.owner === "You");
    expect(mine.length, "stacks lying still at the player's piles").toBeGreaterThan(0);
    const lines: string[] = [];
    let least = 1;
    for (const tier of TIERS) {
      const band = bandOf(tier);
      const sides = mine.map((t) => {
        const home = homeOf(things, t);
        expect(home, `${t.id}: its home`).not.toBeNull();
        return towardSeat({ ...t, p: [home!.at[0], t.p[1], home!.at[1]], q: home!.q } as Thing).side;
      });
      const shares = sides.map((side) => band.share[side]);
      least = Math.min(least, ...shares);
      lines.push(`${tier}: ${mine.length} stacks at home, ${sides.filter((s) => s === "+z").length} show the seat their +z side and ${sides.filter((s) => s === "-z").length} their -z side, share ${Math.min(...shares).toFixed(3)} to ${Math.max(...shares).toFixed(3)}`);
    }
    console.log("STACK BAND the player's stacks as their home lays them: " + lines.join("; "));
    expect(least, `the least share on the side toward the seat as a stack's home lays it. ${lines.join("; ")}`).toBeGreaterThanOrEqual(SHARE_AT_LEAST);
  });

  // THE BUILT FILE ITSELF (the lead's B4459 (2)). The turn above mends what the player's seat sees of his own
  // piles; the fault is in the file: the band on the long side whose way out is the stack's own +z. Read from
  // the two built files, no picture: each of the two long side faces is held to the same bar.
  for (const tier of TIERS) {
    it(`${tier}: in the built file each of the stack's two long side faces has the band under the top band, share ${SHARE_AT_LEAST} or more`, () => {
      const band = bandOf(tier);
      console.log("STACK BAND THE FILE " + band.said);
      expect(band.share["-z"], `${tier}: the -z side face's share. ${band.said}`).toBeGreaterThanOrEqual(SHARE_AT_LEAST);
      expect(band.share["+z"], `${tier}: the +z side face's share. ${band.said}`).toBeGreaterThanOrEqual(SHARE_AT_LEAST);
    });
  }

  // EVERY STACK OF THE FOUR PILES, FROM THE PLAYER'S SEAT (B4459 (2)): the men's piles are not turned, so what
  // the seat sees of Sal's and Vince's is the file's +z side. The same bar, each seat by name, both tiers.
  it(`every stack of the four seats' piles shows the player's seat a long side face with the band under the top band, share ${SHARE_AT_LEAST} or more on both tiers`, () => {
    const all = pilesOf("night.later", 1, 0);
    const lines: string[] = [];
    const under: string[] = [];
    for (const tier of TIERS) {
      const band = bandOf(tier);
      for (const seat of ["You", "Sal", "Vince", "Donnie"] as const) {
        const theirs = all.filter((t) => t.owner === seat);
        expect(theirs.length, `${seat}: stacks at the piles`).toBeGreaterThan(0);
        const shares = theirs.map((t) => band.share[towardSeat(t).side]);
        const low = shares.filter((v) => v < SHARE_AT_LEAST).length;
        lines.push(`${tier}, ${seat}: ${theirs.length} stacks, ${low} under the bar, share ${Math.min(...shares).toFixed(3)} to ${Math.max(...shares).toFixed(3)}`);
        if (low > 0) under.push(`${tier} ${seat} ${low} of ${theirs.length}`);
      }
    }
    console.log("STACK BAND the four piles from the player's seat, night.later seed 1 at tick 0:\n  " + lines.join("\n  "));
    expect(under, `stacks whose side toward the player's seat is under the bar. ${lines.join("; ")}`).toEqual([]);
  });

  it("the three men's piles, the same measure from the player's seat, printed; no bar is in these lines", () => {
    const lines: string[] = [];
    const all = pilesOf("night.later", 1, 0);
    for (const tier of TIERS) {
      const band = bandOf(tier);
      for (const seat of ["Sal", "Vince", "Donnie"] as const) {
        const theirs = all.filter((t) => t.owner === seat);
        expect(theirs.length, `${seat}: stacks at his piles`).toBeGreaterThan(0);
        const faces = theirs.map(towardSeat);
        const shares = faces.map((f) => band.share[f.side]);
        const squares = faces.map((f) => f.square);
        lines.push(
          `${tier}, ${seat}: ${theirs.length} stacks, ${faces.filter((f) => f.side === "+z").length} show the player's seat their +z side and ${faces.filter((f) => f.side === "-z").length} their -z side, ` +
            `share ${Math.min(...shares).toFixed(3)} to ${Math.max(...shares).toFixed(3)}; that face stands ${Math.min(...squares).toFixed(2)} to ${Math.max(...squares).toFixed(2)} square to the seat (1 is square on)`,
        );
      }
    }
    console.log("STACK BAND the men's piles, night.later seed 1 at tick 0:\n  " + lines.join("\n  "));
  });
});
