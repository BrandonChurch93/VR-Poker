// The wrist runs into the cuff: no band between the left hand and its cuff (ruling B417, 2b).
//
// The band a reviewer saw between the left hand and its cuff, holding cards and from the seat, was the watch's
// strap: 17.5 mm wide, its forward edge 6.8 mm in front of the wrist while the cuff's rim stood at -0.5 to +1.4 mm
// round the palm and the two sides (pipeline/look/bench/hands_pass29/README.md). The watch now sits further up the
// arm. This reads the built files of both tiers and holds, in the hand's own frame (wrist 0, fingers forward):
//   - round the palm and the two sides (every 30 degree slice, 15 degrees apart, with its middle at or below the level
//     of the wrist's axis), the strap's and the buckle's forward edge lies at least CLEAR_M behind the cuff's rim in
//     that slice (the rough cuff has a vertex every 12.9 degrees, so a narrower slice can hold none);
//   - the buckle and the strap lie inside the cuff's lining there (no point of them is further out than the cloth);
//   - on the back of the wrist the watch's face still shows past the rim: the rim there is behind the face's middle.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { HAND_PART } from "../src/hands/clay-pose";
import { HAND } from "../src/hands/skeleton";

const TIERS = ["rough", "film"] as const;
/** How far behind the cuff's rim the strap's forward edge must lie, metres. */
const CLEAR_M = 0.002;
const SLICE_DEG = 30;
const STEP_DEG = 15;

type Part = { name: string; at: Float32Array; part: Float32Array | null };

/** Every mesh of a built file: its name, its vertices (x, y, z in metres, the file's own frame) and each vertex's part if it says one. */
const readGlb = (file: string): Part[] => {
  const bytes = fs.readFileSync(file);
  const jsonLen = bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.subarray(20, 20 + jsonLen).toString("utf8"));
  const bin = bytes.subarray(20 + jsonLen + 8);
  const floats = (accessor: number, width: number): Float32Array => {
    const a = json.accessors[accessor];
    const view = json.bufferViews[a.bufferView];
    expect(a.componentType, `${file}: accessor ${accessor} is of floats`).toBe(5126);
    const stride = view.byteStride ?? width * 4;
    const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const out = new Float32Array(a.count * width);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < width; c++) out[i * width + c] = bin.readFloatLE(start + i * stride + c * 4);
    return out;
  };
  const parts: Part[] = [];
  for (const node of json.nodes) {
    if (node.mesh === undefined) continue;
    for (const prim of json.meshes[node.mesh].primitives) {
      parts.push({ name: node.name, at: floats(prim.attributes.POSITION, 3), part: prim.attributes._PART !== undefined ? floats(prim.attributes._PART, 1) : null });
    }
  }
  return parts;
};

/** The vertices of one part of the left hand: a mesh of its own in the film file, the vertices that say so in the rough one. */
const pointsOf = (parts: Part[], meshName: RegExp, which: number): number[][] => {
  const out: number[][] = [];
  for (const p of parts) {
    if (/shadow/.test(p.name)) continue;
    const whole = meshName.test(p.name);
    for (let i = 0; i < p.at.length / 3; i++) {
      if (whole || (p.part !== null && Math.round(p.part[i]!) === which)) out.push([p.at[i * 3]!, p.at[i * 3 + 1]!, p.at[i * 3 + 2]!]);
    }
  }
  return out;
};

/** The angle of a point round the arm, degrees: 90 is the back of the wrist, -90 the palm's side. */
const round = (p: number[]): number => (Math.atan2(p[1]!, p[0]!) * 180) / Math.PI;
const inSlice = (p: number[], mid: number): boolean => Math.abs(((round(p) - mid + 540) % 360) - 180) <= SLICE_DEG / 2;
/** How far forward of the wrist a point is, metres (the file's z runs up the arm). */
const forward = (p: number[]): number => -p[2]!;

describe("the left watch lies under the cuff round the palm and the two sides (B417 2b)", () => {
  for (const tier of TIERS) {
    const file = path.resolve(__dirname, `../public/models/hands/left-hand.${tier}.glb`);
    const parts = readGlb(file);
    const cuff = pointsOf(parts, /denim_cuff/, HAND_PART.cuff);
    const strap = pointsOf(parts, /watch_strap/, HAND_PART.strap);
    const hard = pointsOf(parts, /watch_case/, HAND_PART.case);

    it(`${tier}: the file has a cuff, a strap and a case to measure`, () => {
      expect(cuff.length).toBeGreaterThan(200);
      expect(strap.length).toBeGreaterThan(40);
      expect(hard.length).toBeGreaterThan(40);
    });

    it(`${tier}: the strap's forward edge is at least ${CLEAR_M * 1000} mm behind the cuff's rim in every slice round the palm and the sides`, () => {
      const rows: string[] = [];
      let least = Infinity;
      for (let mid = -180; mid <= 0; mid += STEP_DEG) {
        const inCuff = cuff.filter((p) => inSlice(p, mid));
        expect(inCuff.length, `cuff points in the slice at ${mid}`).toBeGreaterThan(0);
        const rim = Math.max(...inCuff.map(forward));
        const inStrap = strap.filter((p) => inSlice(p, mid));
        // the rough strap has few points: it must still cross every slice or the slice says nothing
        const edge = inStrap.length > 0 ? Math.max(...inStrap.map(forward)) : Math.max(...strap.map(forward));
        least = Math.min(least, rim - edge);
        rows.push(`${mid}: rim ${(rim * 1000).toFixed(1)} strap ${(edge * 1000).toFixed(1)}`);
      }
      console.log(`[watch-under-cuff] ${tier}: least gap rim to strap ${(least * 1000).toFixed(2)} mm (${rows.join("; ")})`);
      expect(least, rows.join("; ")).toBeGreaterThanOrEqual(CLEAR_M);
    });

    it(`${tier}: the buckle, under the wrist, is behind the rim and inside the cloth`, () => {
      // the case's points below the wrist's axis by more than the strap's own depth are the buckle's
      const buckle = hard.filter((p) => p[1]! < -0.02);
      expect(buckle.length, "the buckle's points").toBeGreaterThanOrEqual(4);
      const rim = Math.max(...cuff.filter((p) => inSlice(p, -90)).map(forward));
      const edge = Math.max(...buckle.map(forward));
      const lowest = Math.min(...buckle.map((p) => p[1]!));
      // the cloth under the wrist, over the buckle's own length up the arm
      const back = Math.min(...buckle.map(forward));
      const cloth = cuff.filter((p) => inSlice(p, -90) && forward(p) <= rim - 0.001 && forward(p) >= back - 0.004);
      const clothHighest = Math.max(...cloth.map((p) => p[1]!));
      console.log(`[watch-under-cuff] ${tier}: buckle edge ${(edge * 1000).toFixed(1)} mm, rim ${(rim * 1000).toFixed(1)} mm; buckle's lowest ${(lowest * 1000).toFixed(1)} mm, cloth's highest ${(clothHighest * 1000).toFixed(1)} mm`);
      expect(rim - edge).toBeGreaterThanOrEqual(CLEAR_M);
      expect(lowest, "the buckle stays above the cloth under it").toBeGreaterThan(clothHighest);
    });

    it(`${tier}: on the back of the wrist the rim is behind the middle of the watch's face, so the face shows`, () => {
      const face = pointsOf(parts, /watch_dial/, -1);
      expect(face.length).toBeGreaterThan(8);
      const mid = (Math.max(...face.map(forward)) + Math.min(...face.map(forward))) / 2;
      const rim = Math.max(...cuff.filter((p) => inSlice(p, 90)).map(forward));
      console.log(`[watch-under-cuff] ${tier}: face's middle ${(mid * 1000).toFixed(1)} mm, rim on the back ${(rim * 1000).toFixed(1)} mm`);
      expect(rim).toBeLessThan(mid);
    });

    it(`${tier}: the watch's collider (src/hands/skeleton.ts) sits over the case, within 3 mm along the arm`, () => {
      const top = hard.filter((p) => p[1]! > 0.015);
      const mid = (Math.max(...top.map((p) => p[2]!)) + Math.min(...top.map((p) => p[2]!))) / 2;
      const collider = HAND.watchColliders[1]!.at[2];
      expect(Math.abs(collider - mid), `collider ${collider}, case ${mid.toFixed(4)}`).toBeLessThanOrEqual(0.003);
    });
  }
});
