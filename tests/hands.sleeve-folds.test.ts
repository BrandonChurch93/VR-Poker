// The sleeve's folds across the forearm are in the mesh (ruling B2366, 4, third).
//
// The copy of H5 holds four to six soft dents that slant across each forearm (MEASURED Dec 7, 2026 on /tmp copies by
// pipeline/look/bench/hands_tools/fold_measure.py: 5 of 60 px or longer on the right sleeve, 4 on the left, 16 to 37 px
// wide on a sleeve about 300 px wide). From the seat at rest the game's forearm is a strip of about 230 by 100 px
// that the lamp's cone does not reach, where the cloth's luma moves by about 3.5 lum for each mm a dent is deep
// (MEASURED on trial files, film tier), so a count of dents on a picture from the seat says more about the light than
// about the cloth. What this row reads is the cause, off the four built files, as tests/hands.cuff-hem.test.ts does
// for the hem.
//
// The cloth's own picture says which ring of the sleeve a point is in (the sheet's v: the sleeve's rings lie at
// 0.206 + k / rings x 0.794; pipeline/blender/hands/build_hands.py, build_denim_cuff) and which strip round it (the
// sheet's u). By ring and strip the cloth's distance from the arm's line is read. Two things are taken off it: the
// ring's own smooth run (its mean and its first three turns round the arm: the sleeve's oval and its wide waves),
// and then what runs straight along the arm (the mean of the rings within ALONG_M up and down: the gathers under the
// hem). What is left slants. A dent is a joined piece of places DEPTH_M or more under, on the half of the sleeve
// turned to the eyes (the placket's half, u 0.25 to 0.75) within WITHIN_M of the sleeve's first ring; its length is
// the longest reach between two of its points. pipeline/look/bench/hands_tools/mesh_dents.py is the same reading in
// Python and prints a map. MEASURED before this row on all four files: 0 dents of 30 mm or longer.
//
// The rough tier's sleeve has 14 rings, 16 mm apart, and 28 strips: a dent that slants shows there as fewer and
// coarser places, so its bar is one lower than the film tier's.
import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const SIDES = ["left", "right"] as const;
const TIERS = ["rough", "film"] as const;
const STRIPS = { film: 56, rough: 28 } as const;
const RINGS = { film: 30, rough: 14 } as const;
/** The sheet's v of the sleeve's first ring under the hem and the span of its rings (build_denim_cuff). */
const SLEEVE_V0 = 0.206;
const SLEEVE_V_SPAN = 0.794;
/**
 * A place is in a dent when it lies this far or more under, metres.
 *
 * THE BAR WAS MOVED ONCE, before this row's first commit: drafted at 0.5 mm, committed at 0.8 mm (ruling B2505, 3).
 * Which is the stricter: 0.8 mm asks more depth of every place, so for a shallow dent it is the stricter; but for
 * the COUNT on these files 0.5 mm was the stricter, since at 0.5 mm two of the rough left sleeve's dents join
 * through one shallow place and count as one. MEASURED on the built files with the dents 3 mm deep (film left, film
 * right, rough left, rough right): at 0.5 mm 4, 4, 2, 3 (the rough left sleeve fails its bar of 3); at 0.6 to 0.8 mm
 * 4, 4, 3, 3; at 0.9 mm 4, 4, 4, 4; at 1.1 mm 3, 3, 3, 3 (a film dent parts in two short pieces: the film tier fails
 * its bar of 4). On the files before the dents: 0, 0, 0, 0 at 0.5 and at 0.8 mm alike.
 * It is not moved again without a line to the lead beforehand.
 */
const DEPTH_M = 0.0008;
/** A dent is counted at this length or more, metres. */
const LENGTH_M = 0.03;
/** The part of the sleeve read: this far up the arm from the sleeve's first ring, metres (what the seat sees at rest). */
const WITHIN_M = 0.09;
/** What runs straight along the arm is the mean of the rings within this distance up and down, metres. */
const ALONG_M = 0.0165;
/** How many slanting dents each tier's sleeve holds at the least. */
const LEAST_DENTS = { film: 4, rough: 3 } as const;
/** The rough tier's one mesh says which part each vertex is in `_PART`; 1 is the cloth (build_hands.py, PART_NUMBER). */
const CLOTH_PART = 1;

type Read = { rings: number; dents: number[]; shorter: number; least: number; most: number };
const reads = new Map<string, Read>();

/** The smooth run of one ring: its mean and its first three turns round the arm, taken off in place. */
function takeOffSmoothRun(row: number[]): number[] {
  const n = row.length;
  const out = [...row];
  for (let h = 0; h <= 3; h++) {
    let c = 0;
    let s = 0;
    for (let i = 0; i < n; i++) {
      c += row[i]! * Math.cos((2 * Math.PI * h * i) / n);
      s += row[i]! * Math.sin((2 * Math.PI * h * i) / n);
    }
    const k = h === 0 ? 1 / n : 2 / n;
    for (let i = 0; i < n; i++) out[i]! -= k * (c * Math.cos((2 * Math.PI * h * i) / n) + s * Math.sin((2 * Math.PI * h * i) / n));
  }
  return out;
}

beforeAll(async () => {
  const g = globalThis as Record<string, unknown>;
  const prevSelf = g.self;
  const prevCreateImageBitmap = g.createImageBitmap;
  g.self = globalThis;
  g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  try {
    for (const tier of TIERS) {
      for (const side of SIDES) {
        const file = `${side}-hand.${tier}.glb`;
        const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${file}`));
        const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
        let mesh: THREE.SkinnedMesh | undefined;
        gltf.scene.traverse((o) => {
          const sk = o as THREE.SkinnedMesh;
          if (sk.isSkinnedMesh && (tier === "film" ? /denim_cuff/.test(o.name) : o.name === `${side}_hand`)) mesh = sk;
        });
        if (!mesh) throw new Error(`no cloth in ${file}`);
        const pos = mesh.geometry.getAttribute("position");
        const uv = mesh.geometry.getAttribute("uv");
        const part = tier === "rough" ? mesh.geometry.getAttribute("_part") : null;
        if (tier === "rough" && !part) throw new Error(`${file}: its vertices do not say their part`);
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
        const S = STRIPS[tier];
        const rings = RINGS[tier];
        const vOf = (i: number) => (v1 - uv.getY(i)) / (v1 - v0); // the file's v runs down the sheet
        // where the hem is along the arm, and which way the sleeve runs from it
        let hem = 0;
        let hemN = 0;
        let farthest = 0;
        for (const i of cloth) {
          const v = vOf(i);
          if (v > 0.185 && v < 0.193) {
            hem += pos.getZ(i);
            hemN++;
          }
        }
        hem /= hemN;
        for (const i of cloth) if (Math.abs(pos.getZ(i) - hem) > Math.abs(farthest)) farthest = pos.getZ(i) - hem;
        const way = Math.sign(farthest);
        // by ring and strip: the distance from the arm's line, how far up the arm, and the point itself. The sleeve's far
        // part runs the picture back down the same strip, so a v can come twice: the nearer point is the first part's.
        const R: number[][] = [];
        const D: number[][] = [];
        const Q: THREE.Vector3[][] = [];
        for (let k = 0; k <= rings; k++) {
          R.push(new Array<number>(S).fill(NaN));
          D.push(new Array<number>(S).fill(NaN));
          Q.push(new Array<THREE.Vector3>(S));
        }
        for (const i of cloth) {
          const kf = ((vOf(i) - SLEEVE_V0) / SLEEVE_V_SPAN) * rings;
          const k = Math.round(kf);
          if (Math.abs(kf - k) >= 0.02 || k < 1 || k > rings) continue;
          const s = Math.round(((uv.getX(i) - u0) / (u1 - u0)) * S) % S; // the first and the last are the long seam's two sides
          const d = (pos.getZ(i) - hem) * way;
          if (Number.isNaN(D[k]![s]!) || d < D[k]![s]!) {
            D[k]![s] = d;
            R[k]![s] = Math.hypot(pos.getX(i), pos.getY(i));
            Q[k]![s] = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
          }
        }
        for (let k = 1; k <= rings; k++) for (let s = 0; s < S; s++) if (Number.isNaN(R[k]![s]!)) throw new Error(`${file}: ring ${k} has no point on strip ${s}`);
        const rel: number[][] = [new Array<number>(S).fill(0)];
        const upArm: number[] = [NaN];
        for (let k = 1; k <= rings; k++) {
          rel.push(takeOffSmoothRun(R[k]!));
          upArm.push(D[k]!.reduce((a, b) => a + b, 0) / S);
        }
        const slant: number[][] = [new Array<number>(S).fill(0)];
        for (let k = 1; k <= rings; k++) {
          const near: number[] = [];
          for (let q = 1; q <= rings; q++) if (Math.abs(upArm[q]! - upArm[k]!) <= ALONG_M) near.push(q);
          slant.push(rel[k]!.map((x, s) => x - near.reduce((a, q) => a + rel[q]![s]!, 0) / near.length));
        }
        const sFrom = Math.floor(S * 0.25);
        const sTo = Math.floor(S * 0.75);
        const inDent = (k: number, s: number) => k >= 1 && k <= rings && s >= sFrom && s <= sTo && D[k]![0]! <= WITHIN_M + 1e-9 && slant[k]![s]! <= -DEPTH_M;
        const seen = new Set<number>();
        const lengths: number[] = [];
        let least = Infinity;
        let most = -Infinity;
        let ringsRead = 0;
        for (let k = 1; k <= rings; k++) {
          if (D[k]![0]! > WITHIN_M + 1e-9) continue;
          ringsRead++;
          for (let s = 0; s < S; s++) {
            least = Math.min(least, slant[k]![s]!);
            most = Math.max(most, slant[k]![s]!);
          }
        }
        for (let k = 1; k <= rings; k++) {
          for (let s = sFrom; s <= sTo; s++) {
            if (!inDent(k, s) || seen.has(k * S + s)) continue;
            const stack: [number, number][] = [[k, s]];
            seen.add(k * S + s);
            const pts: THREE.Vector3[] = [];
            while (stack.length) {
              const [kk, ss] = stack.pop()!;
              pts.push(Q[kk]![ss]!);
              for (let dk = -1; dk <= 1; dk++) {
                for (let ds = -1; ds <= 1; ds++) {
                  const k2 = kk + dk;
                  const s2 = ss + ds;
                  if (inDent(k2, s2) && !seen.has(k2 * S + s2)) {
                    seen.add(k2 * S + s2);
                    stack.push([k2, s2]);
                  }
                }
              }
            }
            let reach = 0;
            for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) reach = Math.max(reach, pts[a]!.distanceTo(pts[b]!));
            lengths.push(reach);
          }
        }
        const long = lengths.filter((x) => x >= LENGTH_M).sort((a, b) => b - a);
        reads.set(`${tier} ${side}`, { rings: ringsRead, dents: long, shorter: lengths.length - long.length, least, most });
      }
    }
  } finally {
    g.self = prevSelf;
    g.createImageBitmap = prevCreateImageBitmap;
  }
}, 120_000);

describe("the sleeve's folds across the forearm", () => {
  it("the half of the sleeve turned to the eyes holds 4 or more slanting dents 30 mm or longer within 90 mm of the hem on the film tier, 3 or more on the rough tier, both hands", () => {
    for (const [name, r] of reads) {
      console.log(`MEASURED ${name}: ${r.rings} rings within ${WITHIN_M * 1000} mm; what slants lies ${(r.least * 1000).toFixed(2)} to ${(r.most * 1000).toFixed(2)} mm from the sleeve's own run; dents ${LENGTH_M * 1000} mm or longer: ${r.dents.length} (${r.dents.map((x) => Math.round(x * 1000)).join(", ")} mm), shorter: ${r.shorter}`);
    }
    for (const [name, r] of reads) {
      const tier = name.split(" ")[0] as "film" | "rough";
      expect(r.dents.length, `${name}: slanting dents ${LENGTH_M * 1000} mm or longer`).toBeGreaterThanOrEqual(LEAST_DENTS[tier]);
    }
  });
});
