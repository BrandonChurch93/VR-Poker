// TRIAL BRANCH ALONE (the lead's B3313 (3) and B3318 (5)): THE CLOTH ON A SLEEVE'S PIECE DRAWN LONGER.
//
// On a far reach the upper-arm piece of the player's sleeve is drawn on to his own shoulder (sleeve.ts, farReach
// and ArmAim.stretch; clay-pose.ts writes the bone): a point of the built sleeve z up the arm, wholly on that piece,
// goes to forearmM + (z - forearmM) * stretch. The cloth's sheet is laid on the sleeve as it is built, so on the
// piece it was drawn out with it: MEASURED on the trial's stills at Sal's crown and brow the piece is drawn 7.68 and
// 9.79 times its built length, and a reader named "long wavy stripes with no seam or fold" on it (the lead's B3318,
// 2).
//
// THE ROW (the lead's wording): the ribs' length on the piece over their length on the forearm, within 1.5.
// How it is read here, on the four hand files:
//   - the sleeve's rings (every vertex of the cloth at one place up the arm) and the sheet's v on each;
//   - the ribs' length on the forearm: metres up the arm for one unit of the sheet's v, between the rings below the
//     elbow's blend (the cloth is drawn there as it is built);
//   - the ribs' length on the piece: metres of the DRAWN sleeve for one unit of the cloth's run as it is drawn,
//     between each pair of neighbouring rings from the forearm's end (SLEEVE.forearmM) to the sleeve's end
//     (SLEEVE.endM, the thinned end with it). The drawn
//     place of a ring is this file's own statement of clay-pose.ts (the shares of the elbow's ring and of the
//     upper-arm piece by the place up the arm; the piece's bone drawn `stretch` times longer from forearmM). The
//     cloth's run as drawn is sleeve.ts's own rule when it has one (sleeveClothRun, the twin of what the program
//     draws); without one it is the sheet's v as built.
//   - held at stretches 2, 7.68, 9.79 and SLEEVE.farStretchMost: every pair's ratio within 1.5 either way.
// A GUARD OF MINE, not the lead's: with a rule in sleeve.ts, the v it draws on a piece drawn longer stays inside the
// forearm's own plain cloth (between the v at the ring where the sheet turns back and the v SLEEVE_CLOTH.runM down
// the forearm from it), so that neither the hem's band nor another part of the rough tier's one sheet is drawn on
// the piece.
//
// What this file does not read: a drawn picture. A row in node can pass while the picture fails; the stills of the
// far reach are looked at beside it.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as sleeveAll from "../src/hands/sleeve";
import { SLEEVE } from "../src/hands/sleeve";

const SIDES = ["left", "right"] as const;
const TIERS = ["rough", "film"] as const;
type Side = (typeof SIDES)[number];
type Tier = (typeof TIERS)[number];
/** The ribs' length on the piece over their length on the forearm: within this, either way (the lead's B3313, 3). */
const RIBS_WITHIN = 1.5;
/** The stretches read: a small one, the two MEASURED at Sal's crown (as drawn, and with no head drawn), and the most. */
const STRETCHES = [2, 7.68, 9.79, SLEEVE.farStretchMost];
/** The rough tier's one mesh says which part each vertex is in `_PART`; the cloth is 1 (clay-pose.ts, HAND_PART.cuff). */
const PART_CLOTH = 1;

type Gltf = {
  accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[];
  bufferViews: { byteOffset?: number; byteLength: number; byteStride?: number }[];
  meshes: { name: string; primitives: { attributes: Record<string, number>; indices: number }[] }[];
};
const WIDTH: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const numbersOf = (json: Gltf, bin: Buffer, index: number): { n: number; at: (i: number, k: number) => number } => {
  const a = json.accessors[index]!;
  const view = json.bufferViews[a.bufferView]!;
  const width = WIDTH[a.type]!;
  const size = a.componentType === 5126 || a.componentType === 5125 ? 4 : a.componentType === 5123 ? 2 : 1;
  const stride = view.byteStride ?? width * size;
  const base = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const one = (off: number): number =>
    a.componentType === 5126 ? bin.readFloatLE(off) : a.componentType === 5125 ? bin.readUInt32LE(off) : a.componentType === 5123 ? bin.readUInt16LE(off) : bin.readUInt8(off);
  return { n: a.count, at: (i, k) => one(base + i * stride + k * size) };
};

/** The cloth's vertices of one hand file: the place up the arm and the sheet's v of each. */
const clothOf = (side: Side, tier: Tier): { z: number; v: number }[] => {
  const buf = readFileSync(resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error("not a GLB");
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8")) as Gltf;
  const binAt = 20 + jsonLen;
  const bin = buf.subarray(binAt + 8, binAt + 8 + buf.readUInt32LE(binAt));
  const mesh = json.meshes.find((m) => (tier === "film" ? /denim/.test(m.name) : m.name.endsWith("_hand_mesh")));
  if (!mesh || mesh.primitives.length !== 1) throw new Error(`${side} ${tier}: the cloth's mesh is not found`);
  const prim = mesh.primitives[0]!;
  const pos = numbersOf(json, bin, prim.attributes.POSITION!);
  const tex = numbersOf(json, bin, prim.attributes.TEXCOORD_0!);
  const part = tier === "rough" ? numbersOf(json, bin, prim.attributes._PART!) : null;
  const out: { z: number; v: number }[] = [];
  for (let i = 0; i < pos.n; i++) if (!part || part.at(i, 0) === PART_CLOTH) out.push({ z: pos.at(i, 2), v: tex.at(i, 1) });
  return out;
};

/** The rings of the sleeve from `fromM` up the arm: the place of each and the least and the most v on it. */
const ringsOf = (cloth: { z: number; v: number }[], fromM: number): { z: number; v: number; vMost: number; n: number }[] => {
  const by = new Map<number, number[]>();
  for (const c of cloth) {
    if (c.z < fromM) continue;
    const k = Math.round(c.z * 2000) / 2000;
    by.set(k, [...(by.get(k) ?? []), c.v]);
  }
  return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([z, vs]) => ({ z, v: Math.min(...vs), vMost: Math.max(...vs), n: vs.length }));
};

const smooth = (k: number): number => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};
/** clay-pose.ts, stated here: how much further up the DRAWN sleeve a built point stands with the piece drawn `stretch` times longer, metres. */
const moreM = (z: number, stretch: number): number => (z <= SLEEVE.forearmM ? 0 : smooth((z - SLEEVE.forearmM) / SLEEVE.elbowBlendM) * (z - SLEEVE.forearmM) * (stretch - 1));

type Cloth = { at: number; ringM: number; perM: number; runM: number };
type Rule = {
  sleeveClothOf?: (n: number, z: (i: number) => number, v: (i: number) => number) => Cloth | null;
  sleeveClothRun?: (v: number, z: number, moreM: number, cloth: Cloth) => number;
  sleeveClothV?: (v: number, z: number, moreM: number, cloth: Cloth) => number;
};
const RULE = sleeveAll as unknown as Rule;

describe("the cloth on a sleeve's piece drawn longer (the lead's B3313 (3))", () => {
  it.each(TIERS.flatMap((tier) => SIDES.map((side) => [tier, side] as const)))(
    `%s, the %s sleeve: the ribs' length on the piece over their length on the forearm is within ${RIBS_WITHIN} at every stretch, and the cloth drawn on the piece is the forearm's own plain cloth`,
    (tier, side) => {
      const cloth = clothOf(side, tier);
      const rings = ringsOf(cloth, 0.1);
      // the ring where the sheet turns back on itself: the least v of the sleeve above 0.1 m
      const turn = rings.reduce((a, b) => (b.v < a.v ? b : a));
      // the forearm, below the elbow's blend: metres up the arm for one unit of v, ring to ring
      const fore = rings.filter((r) => r.z > 0.1 && r.z <= SLEEVE.forearmM - SLEEVE.elbowBlendM + 1e-6);
      expect(fore.length, "rings of the forearm below the elbow's blend").toBeGreaterThanOrEqual(2);
      const foreRib = (fore[fore.length - 1]!.z - fore[0]!.z) / Math.abs(fore[fore.length - 1]!.v - fore[0]!.v);
      // the piece: from the forearm's end to the sleeve's end, the thinned end with it
      const piece = rings.filter((r) => r.z >= SLEEVE.forearmM - 1e-6 && r.z <= SLEEVE.endM + 1e-6);
      expect(piece.length, "rings from the elbow to the sleeve's end").toBeGreaterThanOrEqual(2);
      const own = RULE.sleeveClothOf ? RULE.sleeveClothOf(cloth.length, (i) => cloth[i]!.z, (i) => cloth[i]!.v) : null;
      if (RULE.sleeveClothOf) {
        expect(own, "sleeve.ts reads the cloth of this file").not.toBeNull();
        expect(Math.abs(own!.at - turn.v), "the v where the sheet turns back, sleeve.ts against this file's reading").toBeLessThanOrEqual(1e-3);
        expect(Math.abs(own!.ringM - turn.z), "the ring where the sheet turns back, metres up the arm").toBeLessThanOrEqual(1e-3);
        expect(Math.abs(1 / own!.perM - foreRib) / foreRib, "the forearm's v for a metre, sleeve.ts against this file's reading").toBeLessThanOrEqual(0.02);
      }
      const run = (r: { z: number; v: number }, stretch: number): number => (own && RULE.sleeveClothRun ? RULE.sleeveClothRun(r.v, r.z, moreM(r.z, stretch), own) : r.v - turn.v);
      const worst = { ratio: 1, at: "" };
      const bad: string[] = [];
      const lines: string[] = [];
      for (const stretch of STRETCHES) {
        let most = 0, least = Infinity;
        for (let i = 1; i < piece.length; i++) {
          const a = piece[i - 1]!, b = piece[i]!;
          const drawnM = b.z + moreM(b.z, stretch) - (a.z + moreM(a.z, stretch));
          const ran = Math.abs(run(b, stretch) - run(a, stretch));
          const ratio = drawnM / ran / foreRib;
          most = Math.max(most, ratio);
          least = Math.min(least, ratio);
          const off = Math.max(ratio, 1 / ratio);
          if (off > worst.ratio) { worst.ratio = off; worst.at = `stretch ${stretch}, rings ${a.z.toFixed(3)} to ${b.z.toFixed(3)} m: ${ratio.toFixed(2)}`; }
          if (!(off <= RIBS_WITHIN)) bad.push(`stretch ${stretch}, rings ${a.z.toFixed(3)} to ${b.z.toFixed(3)} m: the ribs ${ratio.toFixed(2)} times the forearm's`);
        }
        lines.push(`stretch ${stretch}: ${least.toFixed(2)} to ${most.toFixed(2)}`);
      }
      // the guard: the v drawn on the piece, at 200 places between each pair of rings, inside the forearm's own plain cloth
      let outside = 0, read = 0;
      if (own && RULE.sleeveClothV) {
        for (const stretch of STRETCHES) {
          for (let i = 1; i < piece.length; i++) {
            const a = piece[i - 1]!, b = piece[i]!;
            for (let k = 0; k <= 200; k++) {
              const t = k / 200;
              // between two rings the program draws the built v, the place up the arm and the further run each in a straight line
              const v = RULE.sleeveClothV(a.v + (b.v - a.v) * t, a.z + (b.z - a.z) * t, moreM(a.z, stretch) + (moreM(b.z, stretch) - moreM(a.z, stretch)) * t, own);
              read++;
              if (moreM(a.z, stretch) + (moreM(b.z, stretch) - moreM(a.z, stretch)) * t > 0 && !(v >= own.at - 1e-6 && v <= own.at + own.perM * own.runM + 1e-6)) outside++;
            }
          }
        }
      }
      console.log(
        `[sleeve-ribs] ${tier} ${side}: ${rings.length} rings from 0.1 m; the sheet turns back at ${turn.z.toFixed(3)} m up the arm (v ${turn.v.toFixed(3)}); on the forearm one unit of v is ${(foreRib * 1000).toFixed(1)} mm; ` +
          `the ribs on the piece over the forearm's, least to most over ${piece.length - 1} ring pairs: ${lines.join("; ")}; the worst ${worst.at || "1.00"} (bar ${RIBS_WITHIN} either way). ` +
          `${RULE.sleeveClothRun ? `The v drawn on the piece: ${outside} of ${read} places outside the forearm's own plain cloth.` : "sleeve.ts has no rule for the cloth on a piece drawn longer: the sheet's v as built is read."}`,
      );
      expect(bad.slice(0, 6), "ring pairs whose ribs are over the bar").toEqual([]);
      expect(outside, "places on the piece drawn with v outside the forearm's own plain cloth").toBe(0);
    },
  );
});
