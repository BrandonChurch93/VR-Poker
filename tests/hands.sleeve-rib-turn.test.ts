// The weave's ribs do not step from one face of his sleeve to the next (ruling B2522, 3: "Find first what makes
// the ribs step under a fold ... and hold it with a row at 0"; the row's wording agreed in B2662, 1).
//
// What makes them step: the weave is laid flat on each face of the cloth. Where the cloth tilts across a dent, the
// rib's line on one face and on its neighbour stand at an angle in space, and from the seat the ribs are seen to
// break along the edge between the two. The dent's steepness sets the angle; the size of the faces only sets how
// large and how straight-edged the broken patch is.
//
// What is read: the cloth of the four hand files, the sleeve under the hem and short of its far end. On each face
// the rib's own line is laid (the sheet's 120 ribs round and 134 along); for each pair of faces that share an edge
// the angle between the two lines is taken. pipeline/look/bench/hands_tools/rib_turn.py does the same sums.
//
// MEASURED Dec 7, 2026:
//   - pass 46's files (dents 4.8 mm deep, 7 round the arm, in the mesh; commit 44b61844): rough tier 98 and 65 edges
//     over 34 degrees (most 72.9 and 63.1), film 281 and 180 (most 70.2 and 67.2). From the seat the rough tier's
//     ribs broke into diamond and triangle patches with straight borders.
//   - the same dents built on the rough tier at film's 56 strips by 30 rings: 181 and 88 edges over 34 degrees (most
//     52.9 and 53.2). Smaller patches with borders bent along the crease; the turn itself stays.
//   - the files as they stood at pass 53: rough tier 0 and 0 (most 30.7 and 33.1); film 56 and 56, every one of them
//     in the one ring where the sleeve gathers in under the hem (the sheet's v 0.229 to 0.285, most 57.2).
//
// The bar of 34 degrees is a step bar: it is set just over what the standing rough files read at most (33.1). It is
// not taken from an approved picture. On film the row holds v 0.29 to 1; the ring that gathers in under the hem
// (v 0.21 to 0.29) prints its count and has no bar, since no reader has named a step there (ruling B2684, 2).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const SIDES = ["left", "right"] as const;
const TIERS = ["rough", "film"] as const;
type Side = (typeof SIDES)[number];
type Tier = (typeof TIERS)[number];

/** The most the rib's line may turn from one face to the next, in degrees. */
const RIB_TURN_MOST_DEG = 34;
/** The sleeve that is read, on the denim's own sheet: from under the hem (v) to short of the far end. */
const SLEEVE_V: Record<Tier, [number, number]> = { rough: [0.21, 1], film: [0.29, 1] };
/** The ribs the sheet draws: round the arm (along u) and along it (along v). pipeline/blender/hands/build_hands.py. */
const RIBS_ROUND = 120;
const RIBS_ALONG = 134;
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

type Vec = [number, number, number];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** The angle, in degrees, by which the rib's line turns across each edge two faces of the sleeve share. */
const ribTurns = (side: Side, tier: Tier, span: [number, number] = SLEEVE_V[tier]): { faces: number; turns: number[] } => {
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
  const key = (i: number): string => `${Math.round(pos.at(i, 0) * 1e5)},${Math.round(pos.at(i, 1) * 1e5)},${Math.round(pos.at(i, 2) * 1e5)}`;
  const [vLeast, vMost] = span;
  const ribs: (Vec | null)[] = [];
  const edges = new Map<string, number[]>();
  for (let t = 0; t < idx.n / 3; t++) {
    const tri = [idx.at(3 * t, 0), idx.at(3 * t + 1, 0), idx.at(3 * t + 2, 0)];
    if (part && !tri.every((i) => Math.round(part.at(i, 0)) === PART_CLOTH)) continue;
    const uvs = tri.map(uv);
    if (!uvs.every(([, v]) => v > vLeast && v < vMost)) continue;
    const e1 = sub(p(tri[1]), p(tri[0]));
    const e2 = sub(p(tri[2]), p(tri[0]));
    const d1 = [uvs[1][0] - uvs[0][0], uvs[1][1] - uvs[0][1]];
    const d2 = [uvs[2][0] - uvs[0][0], uvs[2][1] - uvs[0][1]];
    const det = d1[0] * d2[1] - d1[1] * d2[0];
    const face = ribs.length;
    if (Math.abs(det) > 1e-12) {
      // The line on which 120 u + 134 v stands still: along u by 134 and against v by 120.
      const rib = [0, 1, 2].map((k) => ((e1[k] * d2[1] - e2[k] * d1[1]) / det) * RIBS_ALONG - ((-e1[k] * d2[0] + e2[k] * d1[0]) / det) * RIBS_ROUND) as Vec;
      const len = Math.hypot(rib[0], rib[1], rib[2]) || 1e-20;
      ribs.push([rib[0] / len, rib[1] / len, rib[2] / len]);
    } else ribs.push(null);
    for (let k = 0; k < 3; k++) {
      const a = key(tri[k]);
      const b = key(tri[(k + 1) % 3]);
      const name = a < b ? `${a}|${b}` : `${b}|${a}`;
      const at = edges.get(name);
      if (at) at.push(face);
      else edges.set(name, [face]);
    }
  }
  const turns: number[] = [];
  for (const faces of edges.values()) {
    if (faces.length !== 2) continue;
    const a = ribs[faces[0]];
    const b = ribs[faces[1]];
    if (!a || !b) continue;
    turns.push((Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI);
  }
  return { faces: ribs.length, turns };
};

describe("the weave's ribs do not step from one face of his sleeve to the next", () => {
  for (const tier of TIERS) {
    for (const side of SIDES) {
      it(`${side} hand, ${tier} tier: no edge of the sleeve turns the rib's line by more than ${RIB_TURN_MOST_DEG} degrees`, () => {
        const { faces, turns } = ribTurns(side, tier);
        // The sleeve is there to be read: the rough tier's has some hundreds of faces, film's some thousands.
        expect(faces, "faces of the sleeve that were read").toBeGreaterThan(400);
        expect(turns.length, "edges of the sleeve that were read").toBeGreaterThan(faces);
        const over = turns.filter((t) => t > RIB_TURN_MOST_DEG);
        const most = turns.reduce((m, t) => Math.max(m, t), 0);
        expect(over.length, `edges over ${RIB_TURN_MOST_DEG} degrees (the most is ${most.toFixed(1)})`).toBe(0);
        if (tier === "film") {
          // Printed, not held: the ring where the sleeve gathers in under the hem.
          const ring = ribTurns(side, tier, [SLEEVE_V.rough[0], 1]).turns.filter((t) => t > RIB_TURN_MOST_DEG).length;
          console.log(`${side} film: ${ring} edges over ${RIB_TURN_MOST_DEG} degrees in the ring that gathers in under the hem (no bar)`);
        }
      });
    }
  }
});
