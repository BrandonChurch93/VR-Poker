// The cuff's hem stands a cloth's thickness proud of the sleeve, not a finger's (ruling B2060, 7).
//
// From the eyes the sleeve runs toward the player, so the face of the step from the cuff's hem down to the sleeve
// is turned to him: what he sees of it is a dark band across the sleeve. pipeline/look/bench/hands_tools/
// seam_measure.py reads that band on a picture (the longest run of luma under 0.70 of the cloth's beside it, on a
// line square across the hem, as a share of the sleeve's width). MEASURED Dec 6, 2026 on /tmp copies of the approved
// pictures: H5's right cuff 0.016, 0.008 and 0.016; H3's first cuff 0.027, 0.018 and 0.024. On stills from the eyes
// at rest before this row (seed 1987, frame 30, hand.before-draw): the rough tier 0.074 and 0.052 (left), 0.048 and
// 0.052 (right); the film tier 0.070 and 0.048 (left), 0.044 and 0.048 (right). The least of the game's is 1.6 times
// the most of the pictures'.
//
// What this row reads is the cause, off the four built files. The cloth's own picture says which ring of the sleeve
// a point is in (the sheet's v: the hem's three rings at 0.186, 0.188 and 0.192, the tuck under it at 0.196 and the
// sleeve's first ring at 0.204; pipeline/blender/hands/build_hands.py, build_denim_cuff) and which strip round it
// (the sheet's u). On each strip the step is the hem's widest ring less the narrower of the two rings under it, as
// distances from the arm's line. Before this row it read 1.3 to 10.4 mm, the middle strip's 6.0 to 6.4 mm (the hem
// at 45.6 mm, the tuck at 39.4 mm, the sleeve's gathers at their full size on its first ring). A sleeve 86 to 91 mm
// wide whose band is 0.008 to 0.027 of its width has a band of 0.7 to 2.5 mm: the bar is that no strip's step is
// over MOST_STEP_M, and that the hem still stands proud of the sleeve, as H3's does, by LEAST_MEDIAN_STEP_M on the
// middle strip.
import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const SIDES = ["left", "right"] as const;
const TIERS = ["rough", "film"] as const;
/** The sheet's v of the hem's rings and of the two rings under it (the tuck and the sleeve's first), as build_denim_cuff lays them. */
const HEM_V: [number, number] = [0.185, 0.193];
const UNDER_V: [number, number] = [0.193, 0.205];
/** Strips are told apart by the sheet's u in this many steps (the film tier's sleeve has 56 strips, the rough tier's 28). */
const U_STEPS = 56;
/** No strip's step is over this, metres. */
const MOST_STEP_M = 0.0025;
/** The middle strip's step is at least this, metres. */
const LEAST_MEDIAN_STEP_M = 0.0008;
/**
 * No strip's step is under this, metres: the band is a turned-back one, two layers of denim with a thick edge (ruling
 * B2522, 4: "the copy has a turned-back band with thick edges ... ours has a flat band"). Before this bar the strips
 * read 1.51 to 1.68 mm.
 */
const LEAST_STEP_M = 0.002;
/** The rough tier's one mesh says which part each vertex is in `_PART`; 1 is the cloth (pipeline/blender/hands/build_hands.py, PART_NUMBER). */
const CLOTH_PART = 1;

type Read = { strips: number; most: number; median: number; least: number; hemAtM: number };
const reads = new Map<string, Read>();

beforeAll(async () => {
  const g = globalThis as Record<string, unknown>;
  const prevSelf = g.self;
  const prevCreateImageBitmap = g.createImageBitmap;
  g.self = globalThis;
  g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  try {
    for (const tier of TIERS) {
      for (const side of SIDES) {
        const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
        const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
        let mesh: THREE.SkinnedMesh | undefined;
        gltf.scene.traverse((o) => {
          const sk = o as THREE.SkinnedMesh;
          if (sk.isSkinnedMesh && (tier === "film" ? /denim_cuff/.test(o.name) : o.name === `${side}_hand`)) mesh = sk;
        });
        if (!mesh) throw new Error(`no cloth in ${side}-hand.${tier}.glb`);
        const pos = mesh.geometry.getAttribute("position");
        const uv = mesh.geometry.getAttribute("uv");
        const part = tier === "rough" ? mesh.geometry.getAttribute("_part") : null;
        if (tier === "rough" && !part) throw new Error(`${side}-hand.rough.glb: its vertices do not say their part`);
        // the cloth's points, and where its picture lies on the file's sheet (the rough tier's is one of six on one sheet)
        const cloth: number[] = [];
        let u0 = Infinity;
        let u1 = -Infinity;
        let v0 = Infinity;
        let v1 = -Infinity;
        for (let i = 0; i < pos.count; i++) {
          if (part && Math.round(part.getX(i)) !== CLOTH_PART) continue;
          cloth.push(i);
          u0 = Math.min(u0, uv.getX(i));
          u1 = Math.max(u1, uv.getX(i));
          v0 = Math.min(v0, uv.getY(i));
          v1 = Math.max(v1, uv.getY(i));
        }
        // by strip: the widest of the hem's rings and the narrowest of the two under it, metres from the arm's line
        const hem = new Map<number, { r: number; z: number }>();
        const under = new Map<number, number>();
        for (const i of cloth) {
          const v = (v1 - uv.getY(i)) / (v1 - v0); // the file's v runs down the sheet
          const strip = Math.round(((uv.getX(i) - u0) / (u1 - u0)) * U_STEPS) % U_STEPS; // the first and the last are the long seam's two sides
          const r = Math.hypot(pos.getX(i), pos.getY(i));
          if (v >= HEM_V[0] && v < HEM_V[1]) {
            const h = hem.get(strip);
            if (!h || r > h.r) hem.set(strip, { r, z: pos.getZ(i) });
          } else if (v >= UNDER_V[0] && v < UNDER_V[1]) under.set(strip, Math.min(under.get(strip) ?? Infinity, r));
        }
        const steps: number[] = [];
        let hemAt = 0;
        for (const [strip, h] of hem) {
          const u = under.get(strip);
          if (u === undefined) throw new Error(`${side}-hand.${tier}.glb: strip ${strip} has a hem and no ring under it`);
          steps.push(h.r - u);
          hemAt += h.z / hem.size;
        }
        if (steps.length < 28) throw new Error(`${side}-hand.${tier}.glb: ${steps.length} strips read at the hem, under 28`);
        const sorted = [...steps].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        reads.set(`${tier} ${side}`, { strips: steps.length, most: sorted[sorted.length - 1]!, least: sorted[0]!, median: sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2, hemAtM: hemAt });
      }
    }
  } finally {
    g.self = prevSelf;
    g.createImageBitmap = prevCreateImageBitmap;
  }
}, 120_000);

describe("the cuff's hem over the sleeve", () => {
  it("on every strip round the sleeve the hem's step down to the sleeve is no more than 2.5 mm, both hands, both tiers", () => {
    for (const [name, r] of reads) {
      console.log(`MEASURED ${name}: the hem's step down to the sleeve, ${r.strips} strips round: least ${(r.least * 1000).toFixed(2)} mm, the middle strip's ${(r.median * 1000).toFixed(2)} mm, most ${(r.most * 1000).toFixed(2)} mm; the hem's widest ring ${(r.hemAtM * 1000).toFixed(1)} mm up the arm`);
    }
    for (const [name, r] of reads) expect(r.most, `${name}: the largest step, metres`).toBeLessThanOrEqual(MOST_STEP_M);
  });

  it("the band's edge is thick: no strip's step is under 2.0 mm, both hands, both tiers (ruling B2522, 4)", () => {
    for (const [name, r] of reads) expect(r.least, `${name}: the least step, metres`).toBeGreaterThanOrEqual(LEAST_STEP_M);
  });

  it("the hem still stands proud of the sleeve: the middle strip's step is 0.8 mm or more", () => {
    for (const [name, r] of reads) expect(r.median, `${name}: the middle strip's step, metres`).toBeGreaterThanOrEqual(LEAST_MEDIAN_STEP_M);
  });
});
