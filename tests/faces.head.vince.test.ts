// VINCE'S HEAD FILES: NO TOOTH AND NO TONGUE THROUGH THE FLESH IN ANY OF HIS FACES (kit/14-FACES.md: "nothing passes
// through a lip, cheek or lid in any shape"; lead's ruling B422 (3): "aim 0 points deeper than 0.2 mm on both tiers").
// Measured on the shipped files with no camera, by the builder's own rule (pipeline/heads/vince/export_head.py,
// odd_points), written here a second time and in another way (a flat grid, not a tree):
//   a point of the teeth or the tongue is THROUGH when a ray from it straight to the front crosses the soft surface
//   (the skin and the inside of the mouth) an odd number of times, and one of two rays tilted 4 degrees does so too.
//   Its depth is how far it lies from the nearest place of that soft surface.
// What the rule cannot see, said here so nobody reads more into a 0: a point that has gone right through the lip and
// out into the open has no surface in front of it and is not counted.
// VINCE_HEAD_DIR names another folder of head files (the test was broken on purpose once with the files of 7aed5d20).
//
// AND WHAT THE FILES COST TO DRAW AND WHICH OF THEIR MESHES CAST A SHADOW (lead's rulings B383 (5), B460 (2), B496 (4)):
// the rough file is 4 draws (the skin with the hair, the teeth and the tongue as one; each eyeball one; the pick one)
// and under 14,000 triangles; on both tiers the eyeballs' and the pick's glTF meshes say "castShadow": false in their
// extras, beside targetNames, and the head's meshes do not, so the head alone casts. Counted after loading with
// three's own loader (the pictures are left out: no picture can be read here, and none is asked about).
// This count was broken on purpose once too, with the files of c625b268 (7 draws, 14,648 triangles, no such word).
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { posed, readGlb } from "../src/faces/glb";
import type { GlbPrimitive } from "../src/faces/glb";

const DIR = process.env.VINCE_HEAD_DIR ?? "public/assets/men";
const DEEPER_THAN_M = 0.0002;
const PRESETS = JSON.parse(readFileSync("pipeline/heads/vince/presets.json", "utf8")) as { faces: Record<string, Record<string, number>>; more?: Record<string, Record<string, number>> };
const FACES: Record<string, Record<string, number>> = { ...PRESETS.faces, ...(PRESETS.more ?? {}) };

type Numbers = Record<string, number>;

/** The laugh's peak as the heads' merge 219d1e6a holds it in src/faces/live.ts, with jawOpen at 0.50 (lead's B1633 (3)). */
const LAUGH_AT_JAW_050: Record<string, number> = {
  jawOpen: 0.5,
  mouthSmileLeft: 1.0,
  mouthSmileRight: 1.0,
  mouthLowerDownLeft: 0.5,
  mouthLowerDownRight: 0.5,
  mouthUpperUpLeft: 0.16,
  mouthUpperUpRight: 0.16,
  cheekSquintLeft: 0.5,
  cheekSquintRight: 0.5,
  noseSneerLeft: 0.11,
  noseSneerRight: 0.11,
  eyeSquintLeft: 0.57,
  eyeSquintRight: 0.57,
};

/** The triangles of the soft surface (first corner skin or inside of the mouth) and the hard points, one of each place. */
const softAndHard = (prim: GlbPrimitive, numbers: Numbers) => {
  const part = prim.partOfPoint!;
  const soft = new Set([numbers.skin, numbers.mouth_interior]);
  const hardParts = new Set([numbers.teeth_upper, numbers.teeth_lower, numbers.tongue]);
  const tris: number[] = [];
  for (let t = 0; t < prim.indices.length; t += 3) if (soft.has(part[prim.indices[t]!]!)) tris.push(prim.indices[t]!, prim.indices[t + 1]!, prim.indices[t + 2]!);
  const seen = new Set<string>();
  const hard: number[] = [];
  for (let i = 0; i < part.length; i++) {
    if (!hardParts.has(part[i]!)) continue;
    const key = `${part[i]} ${prim.positions[i * 3]} ${prim.positions[i * 3 + 1]} ${prim.positions[i * 3 + 2]}`;
    if (seen.has(key)) continue;
    seen.add(key);
    hard.push(i);
  }
  return { tris, hard };
};

/**
 * For every hard point: does a ray from it along (dx, dy, 1) cross the soft surface an odd number of times?
 * The file's z is the head's front. The points are sheared so the ray runs along z; then each triangle is asked
 * only by the points in the cells of a flat grid that it covers.
 */
const oddAlong = (P: Float32Array, tris: number[], hard: number[], dirOf: (x: number) => [number, number]): Uint8Array => {
  const CELL = 0.002;
  const cells = new Map<number, number[]>();
  const keyOf = (cx: number, cy: number) => (cx + 4096) * 8192 + (cy + 4096);
  const out = new Uint8Array(hard.length);
  // the two tilted rays lean to the point's own side, so points left and right of the middle are asked apart
  for (const sideSign of [1, -1]) {
    const [dx, dy] = dirOf(sideSign);
    const sx = (i: number) => P[i * 3]! - dx * P[i * 3 + 2]!;
    const sy = (i: number) => P[i * 3 + 1]! - dy * P[i * 3 + 2]!;
    cells.clear();
    hard.forEach((i, a) => {
      if ((P[i * 3]! >= 0 ? 1 : -1) !== sideSign) return;
      const k = keyOf(Math.floor(sx(i) / CELL), Math.floor(sy(i) / CELL));
      const list = cells.get(k);
      if (list) list.push(a);
      else cells.set(k, [a]);
    });
    for (let t = 0; t < tris.length; t += 3) {
      const a = tris[t]!, b = tris[t + 1]!, c = tris[t + 2]!;
      const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (area === 0) continue;
      const x0 = Math.floor(Math.min(ax, bx, cx) / CELL), x1 = Math.floor(Math.max(ax, bx, cx) / CELL);
      const y0 = Math.floor(Math.min(ay, by, cy) / CELL), y1 = Math.floor(Math.max(ay, by, cy) / CELL);
      for (let gx = x0; gx <= x1; gx++) {
        for (let gy = y0; gy <= y1; gy++) {
          const list = cells.get(keyOf(gx, gy));
          if (!list) continue;
          for (const h of list) {
            const i = hard[h]!;
            const px = sx(i), py = sy(i);
            const w0 = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area;
            const w1 = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area;
            const w2 = 1 - w0 - w1;
            if (w0 < 0 || w1 < 0 || w2 < 0) continue;
            const z = w0 * P[a * 3 + 2]! + w1 * P[b * 3 + 2]! + w2 * P[c * 3 + 2]!;
            if (z > P[i * 3 + 2]!) out[h]! ^= 1;
          }
        }
      }
    }
  }
  return out;
};

/** How far a point lies from a triangle. */
const toTriangle = (P: Float32Array, i: number, a: number, b: number, c: number): number => {
  const p = [P[i * 3]!, P[i * 3 + 1]!, P[i * 3 + 2]!];
  const A = [P[a * 3]!, P[a * 3 + 1]!, P[a * 3 + 2]!], B = [P[b * 3]!, P[b * 3 + 1]!, P[b * 3 + 2]!], C = [P[c * 3]!, P[c * 3 + 1]!, P[c * 3 + 2]!];
  const sub = (u: number[], v: number[]) => [u[0]! - v[0]!, u[1]! - v[1]!, u[2]! - v[2]!];
  const dot = (u: number[], v: number[]) => u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]!;
  const ab = sub(B, A), ac = sub(C, A), ap = sub(p, A);
  const d1 = dot(ab, ap), d2 = dot(ac, ap);
  let q: number[];
  if (d1 <= 0 && d2 <= 0) q = A;
  else {
    const bp = sub(p, B), d3 = dot(ab, bp), d4 = dot(ac, bp);
    const cp = sub(p, C), d5 = dot(ab, cp), d6 = dot(ac, cp);
    const vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
    if (d3 >= 0 && d4 <= d3) q = B;
    else if (d6 >= 0 && d5 <= d6) q = C;
    else if (vc <= 0 && d1 >= 0 && d3 <= 0) q = [A[0]! + (d1 / (d1 - d3)) * ab[0]!, A[1]! + (d1 / (d1 - d3)) * ab[1]!, A[2]! + (d1 / (d1 - d3)) * ab[2]!];
    else if (vb <= 0 && d2 >= 0 && d6 <= 0) q = [A[0]! + (d2 / (d2 - d6)) * ac[0]!, A[1]! + (d2 / (d2 - d6)) * ac[1]!, A[2]! + (d2 / (d2 - d6)) * ac[2]!];
    else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
      const w = (d4 - d3) / (d4 - d3 + (d5 - d6));
      q = [B[0]! + w * (C[0]! - B[0]!), B[1]! + w * (C[1]! - B[1]!), B[2]! + w * (C[2]! - B[2]!)];
    } else {
      const v = vb / (va + vb + vc), w = vc / (va + vb + vc);
      q = [A[0]! + ab[0]! * v + ac[0]! * w, A[1]! + ab[1]! * v + ac[1]! * w, A[2]! + ab[2]! * v + ac[2]! * w];
    }
  }
  return Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!, p[2]! - q[2]!);
};

/** The points through the flesh with a face on, each with its depth in metres. */
const through = (prim: GlbPrimitive, numbers: Numbers, face: Readonly<Record<string, number>>, moved?: (P: Float32Array, hard: number[]) => void): number[] => {
  const { tris, hard } = softAndHard(prim, numbers);
  const P = posed(prim, face);
  moved?.(P, hard);
  const straight = oddAlong(P, tris, hard, () => [0, 0]);
  // the builder's tilted rays in its own axes are (side, -1, 0.07) and (-side, -1, -0.07) with side 0.05 on the point's own side
  const one = oddAlong(P, tris, hard, (s) => [0.05 * s, 0.07]);
  const two = oddAlong(P, tris, hard, (s) => [-0.05 * s, -0.07]);
  const depths: number[] = [];
  hard.forEach((i, a) => {
    if (!straight[a] || one[a]! + two[a]! < 1) return;
    let best = Infinity;
    for (let t = 0; t < tris.length; t += 3) best = Math.min(best, toTriangle(P, i, tris[t]!, tris[t + 1]!, tris[t + 2]!));
    depths.push(best);
  });
  return depths.sort((x, y) => x - y);
};

for (const tier of ["film", "rough"] as const) {
  const file = `${DIR}/vince-head.${tier}.glb`;
  describe(`Vince's ${tier} head, as shipped (${file})`, () => {
    const there = existsSync(file);
    if (!there) console.log(`faces: ${file} is not there; the count of points through the flesh on Vince's ${tier} head did not run`);
    const open = () => {
      const glb = readGlb(new Uint8Array(readFileSync(file)));
      const head = glb.parts.get("head")!;
      return { glb, prim: head.primitives[0]!, numbers: head.extras.partNumbers as Numbers };
    };

    it.skipIf(!there)("names its parts point by point, and carries every shape his faces use", () => {
      const { glb, prim, numbers } = open();
      for (const n of ["skin", "mouth_interior", "teeth_upper", "teeth_lower", "tongue"]) expect(numbers[n], n).toBeTypeOf("number");
      expect(prim.partOfPoint?.length).toBe(prim.positions.length / 3);
      const { tris, hard } = softAndHard(prim, numbers);
      expect(tris.length / 3).toBeGreaterThan(1000);
      expect(hard.length).toBeGreaterThan(100);
      for (const [name, face] of Object.entries(FACES)) for (const shape of Object.keys(face)) expect(glb.shapeNames, `${name}: ${shape}`).toContain(shape);
    });

    // The weight of eyeBlink at which the lids meet (lead's B1583 (5) (c): "extras.blinkShutAt written 1 and 1"). The old
    // head's export wrote -1 and -1 where it found no weight, and src/faces/names.ts reads anything not over 0 as 1 and 1.
    // Asked of a head built by fit_head.py only: the old head in public/assets/men stays as it is (B987).
    it.skipIf(!there)("a head built by fit_head.py says where its blink shuts: extras.blinkShutAt is 1 for both eyes", () => {
      const bytes = readFileSync(file);
      const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
      const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as { asset: { generator?: string } };
      const shut = readGlb(new Uint8Array(bytes)).parts.get("head")!.extras.blinkShutAt as { left: number; right: number } | undefined;
      console.log(`faces: Vince's ${tier} head, extras.blinkShutAt: ${JSON.stringify(shut)} (generator ${json.asset.generator ?? "none"})`);
      if ((json.asset.generator ?? "").endsWith("fit_head.py")) expect(shut).toEqual({ left: 1, right: 1 });
    });

    // The lower row at the laugh (lead's B1607 (4), B1633 (5), B1645 (3)): the lower lip's hidden fold stood over the lip's rim
    // before the lower row's front once the lips part, so the row showed as a thin strip. The file of a head built by fit_head.py
    // names its skin behind the lips (extras.skinBehindTheLips, point numbers of the head's draw). Read here as the build reads it
    // (lip_fold): the lower lip is the skin jawOpen moves by half its greatest step or more; its fold is the named skin of it;
    // the rim is every edge of a triangle holding a fold point whose two ends are skin of the lower lip that is not named; a fold
    // point's rim is the highest such edge over its own x in the face. The face is the laugh's peak as the heads' merge
    // 219d1e6a holds it, with jawOpen at 0.50 (B1633 (3)). Within 36 mm of the middle, because mouthLowerDown alone carries the
    // mend (jawOpen's range stays, B1069) and it does not move the lip at the corners.
    it.skipIf(!there)("in the laugh with jawOpen at 0.50 no skin behind the lower lip stands over 0.5 mm over the lip's rim within 36 mm of the middle", () => {
      const bytes = readFileSync(file);
      const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
      const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as { asset: { generator?: string } };
      if (!(json.asset.generator ?? "").endsWith("fit_head.py")) return;
      const head = readGlb(new Uint8Array(bytes)).parts.get("head")!;
      const prim = head.primitives[0]!;
      const named = head.extras.skinBehindTheLips as number[] | undefined;
      expect(named, "the file names its skin behind the lips (extras.skinBehindTheLips)").toBeDefined();
      const n = prim.positions.length / 3;
      const behind = new Uint8Array(n);
      for (const i of named!) behind[i] = 1;
      const jaw = prim.shapes.get("jawOpen")!;
      const step = (i: number) => Math.hypot(jaw[3 * i]!, jaw[3 * i + 1]!, jaw[3 * i + 2]!);
      let most = 0;
      for (let i = 0; i < n; i++) most = Math.max(most, step(i));
      const skin = (i: number) => prim.partOfPoint![i] === (head.extras.partNumbers as Numbers).skin;
      const lower = (i: number) => skin(i) && step(i) >= 0.5 * most;
      const fold = (i: number) => lower(i) && behind[i] === 1;
      const shows = (i: number) => lower(i) && behind[i] === 0;
      const Q = posed(prim, LAUGH_AT_JAW_050);
      const rim: [number, number][] = [];
      for (let t = 0; t < prim.indices.length; t += 3) {
        const c = [prim.indices[t]!, prim.indices[t + 1]!, prim.indices[t + 2]!];
        if (!c.some(fold)) continue;
        for (let e = 0; e < 3; e++) if (shows(c[e]!) && shows(c[(e + 1) % 3]!)) rim.push([c[e]!, c[(e + 1) % 3]!]);
      }
      let points = 0;
      let over = 0;
      let highest = -Infinity;
      for (let i = 0; i < n; i++) {
        if (!fold(i) || Math.abs(Q[3 * i]!) >= 0.036) continue;
        points++;
        const x = Q[3 * i]!;
        let y = -Infinity;
        for (const [a, b] of rim) {
          const xa = Q[3 * a]!;
          const xb = Q[3 * b]!;
          if (x < Math.min(xa, xb) - 5e-5 || x > Math.max(xa, xb) + 5e-5) continue;
          const u = Math.abs(xb - xa) < 1e-12 ? 0 : Math.min(1, Math.max(0, (x - xa) / (xb - xa)));
          y = Math.max(y, Q[3 * a + 1]! + u * (Q[3 * b + 1]! - Q[3 * a + 1]!));
        }
        if (y === -Infinity) continue;
        const stands = Q[3 * i + 1]! - y;
        highest = Math.max(highest, stands);
        if (stands > 0.0005) over++;
      }
      console.log(
        `faces: Vince's ${tier} head, the laugh with jawOpen 0.50: ${points} points of the lower lip's fold within 36 mm of the middle, ${rim.length} rim edges; ` +
          `${over} stand over 0.5 mm over the rim, the highest ${(highest * 1000).toFixed(2)} mm`,
      );
      expect(points).toBeGreaterThan(20);
      expect(over).toBe(0);
    });

    // B2536 (1): push reckoned from the mouth hollow's depth under the lower teeth
    // so a deeper hollow still pushes the lower teeth through the floor of the mouth.
    it.skipIf(!there)("the count has its eyes open: lower teeth pushed past the floor of the mouth are counted", () => {
      const { prim, numbers } = open();
      const part = prim.partOfPoint!;
      let minTeethY = Infinity;
      let minHollowY = Infinity;
      for (let i = 0; i < part.length; i++) {
        const y = prim.positions[i * 3 + 1]!;
        if (part[i] === numbers.teeth_lower && y < minTeethY) minTeethY = y;
        if (part[i] === numbers.mouth_interior && y < minHollowY) minHollowY = y;
      }
      const hollowDepth = Number.isFinite(minTeethY) && Number.isFinite(minHollowY) ? Math.max(0, minTeethY - minHollowY) : 0;
      const pushM = Math.max(0.006, hollowDepth + 0.003);
      const depths = through(prim, numbers, FACES.rest ?? {}, (P, hard) => {
        for (const i of hard) if (part[i] === numbers.teeth_lower) P[i * 3 + 1]! -= pushM;
      });
      console.log(
        `faces: Vince's ${tier} head, lower teeth pushed ${(pushM * 1000).toFixed(2)} mm down on purpose ` +
          `(hollow ${(hollowDepth * 1000).toFixed(2)} mm under lower teeth): ` +
          `${depths.length} points through, ${depths.filter((d) => d > DEEPER_THAN_M).length} deeper than 0.2 mm`,
      );
      expect(depths.filter((d) => d > DEEPER_THAN_M).length).toBeGreaterThan(10);
    });

    it.skipIf(!there)("no point of the teeth or the tongue lies deeper than 0.2 mm in the flesh in any of his faces", () => {
      const { prim, numbers } = open();
      const deep: Record<string, number> = {};
      for (const [name, face] of Object.entries(FACES)) {
        const depths = through(prim, numbers, face);
        const over = depths.filter((d) => d > DEEPER_THAN_M).length;
        const mm = (d: number | undefined) => ((d ?? 0) * 1000).toFixed(2);
        console.log(`faces: Vince's ${tier} head, ${name}: ${depths.length} points through the flesh, ${over} deeper than 0.2 mm; deepest ${mm(depths[depths.length - 1])} mm, median ${mm(depths[Math.floor(depths.length / 2)])} mm`);
        deep[name] = over;
      }
      expect(deep).toEqual(Object.fromEntries(Object.keys(FACES).map((n) => [n, 0])));
    });
  });
}

/** The file loaded by three's loader, its pictures left out (a picture cannot be read without a page). */
const loaded = async (file: string): Promise<THREE.Mesh[]> => {
  const bytes = readFileSync(file);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const jsonLength = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength)));
  delete json.images;
  delete json.textures;
  delete json.samplers;
  for (const m of json.materials ?? []) {
    delete m.normalTexture;
    delete m.pbrMetallicRoughness?.baseColorTexture;
    delete m.pbrMetallicRoughness?.metallicRoughnessTexture;
  }
  let text = JSON.stringify(json);
  while (text.length % 4) text += " ";
  const head = new TextEncoder().encode(text);
  const rest = bytes.subarray(20 + jsonLength);
  const out = new Uint8Array(20 + head.length + rest.length);
  const o = new DataView(out.buffer);
  o.setUint32(0, 0x46546c67, true);
  o.setUint32(4, 2, true);
  o.setUint32(8, out.length, true);
  o.setUint32(12, head.length, true);
  o.setUint32(16, 0x4e4f534a, true);
  out.set(head, 20);
  out.set(rest, 20 + head.length);
  const gltf = await new GLTFLoader().parseAsync(out.buffer, "");
  const meshes: THREE.Mesh[] = [];
  gltf.scene.traverse((o3) => {
    if ((o3 as THREE.Mesh).isMesh) meshes.push(o3 as THREE.Mesh);
  });
  return meshes;
};

/** Which node of the file a mesh belongs to: its own name, or its parent's when the node has more than one primitive. */
const nodeOf = (m: THREE.Mesh): string => (["head", "eyeball_L", "eyeball_R", "toothpick"].includes(m.name) ? m.name : (m.parent?.name ?? m.name));
const trianglesOf = (m: THREE.Mesh): number => (m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute("position").count) / 3;

for (const tier of ["film", "rough"] as const) {
  const file = `${DIR}/vince-head.${tier}.glb`;
  describe(`Vince's ${tier} head after loading (${file}): draws, triangles and which meshes cast`, () => {
    const there = existsSync(file);

    it.skipIf(!there)("the eyeballs' and the pick's meshes say castShadow false, the head's do not, and every head mesh carries the 68 shapes", async () => {
      const meshes = await loaded(file);
      const says = (m: THREE.Mesh) => m.userData.castShadow === false;
      const notCasting = meshes.filter(says);
      const casting = meshes.filter((m) => !says(m));
      const triangles = meshes.reduce((n, m) => n + trianglesOf(m), 0);
      console.log(
        `faces: Vince's ${tier} head after loading: ${meshes.length} draws, ${triangles} triangles; cast (${casting.length}): ${casting.map((m) => `${nodeOf(m)} ${trianglesOf(m)}`).join(", ")}; ` +
          `say castShadow false (${notCasting.length}): ${notCasting.map((m) => `${nodeOf(m)} ${trianglesOf(m)}`).join(", ")}`,
      );
      expect([...new Set(notCasting.map(nodeOf))].sort()).toEqual(["eyeball_L", "eyeball_R", "toothpick"]);
      expect([...new Set(casting.map(nodeOf))]).toEqual(["head"]);
      for (const m of casting) expect(Object.keys(m.morphTargetDictionary ?? {}).length, nodeOf(m)).toBe(68);
      for (const m of notCasting) expect(m.userData.castShadow, nodeOf(m)).toBe(false);
    });

    if (tier === "rough")
      it.skipIf(!there)("the rough head's one material reads its roughness from a picture on the second unwrapping, and no metal", () => {
        const bytes = readFileSync(file);
        const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
        const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as {
          materials: { name: string; pbrMetallicRoughness?: { metallicFactor?: number; roughnessFactor?: number; metallicRoughnessTexture?: { index: number; texCoord?: number } } }[];
          textures: { source: number }[];
          images: { bufferView: number }[];
          bufferViews: { byteLength: number }[];
        };
        const heads = json.materials.filter((m) => m.name === "clay_head");
        expect(heads.length).toBe(1);
        const pbr = heads[0]!.pbrMetallicRoughness!;
        expect(pbr.metallicFactor).toBe(0);
        expect(pbr.roughnessFactor ?? 1).toBe(1);
        expect(pbr.metallicRoughnessTexture?.texCoord).toBe(1);
        const picture = json.images[json.textures[pbr.metallicRoughnessTexture!.index]!.source]!;
        expect(json.bufferViews[picture.bufferView]!.byteLength).toBeLessThan(4096);
      });

    // The rough head's skin moves by shapes that carry no normals, and its one material reads a normal picture. Without a
    // frame in the file three.js makes one for every drawn px from the moved triangle it lies on, so beside the mouth's
    // corner in the laugh the picture's relief stood as flat three-cornered patches (lead's B1468 (5), B1507 (6)). A head
    // built by fit_head.py therefore carries the picture's frame at every point of the rough tier.
    if (tier === "rough")
      it.skipIf(!there)("a rough head built by fit_head.py carries a unit tangent at every point, square to its normal, hand +1", async () => {
        const bytes = readFileSync(file);
        const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
        const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as { asset: { generator?: string } };
        const built = (json.asset.generator ?? "").endsWith("fit_head.py");
        const heads = (await loaded(file)).filter((m) => nodeOf(m) === "head");
        let points = 0;
        let worstLength = 0;
        let worstDot = 0;
        let otherHand = 0;
        for (const m of heads) {
          const t = m.geometry.getAttribute("tangent");
          const n = m.geometry.getAttribute("normal");
          if (built) expect(t, "the head's tangents").toBeDefined();
          if (!t) continue;
          expect(t.count).toBe(n.count);
          for (let i = 0; i < t.count; i++) {
            const [tx, ty, tz, tw] = [t.getX(i), t.getY(i), t.getZ(i), t.getW(i)];
            worstLength = Math.max(worstLength, Math.abs(Math.hypot(tx, ty, tz) - 1));
            worstDot = Math.max(worstDot, Math.abs(tx * n.getX(i) + ty * n.getY(i) + tz * n.getZ(i)));
            if (tw !== 1) otherHand += 1;
            points += 1;
          }
        }
        console.log(`faces: Vince's rough head (${built ? "built by fit_head.py" : "not built by fit_head.py"}): ${points} points with a tangent; furthest from unit length ${worstLength.toExponential(2)}, furthest from square to the normal ${worstDot.toExponential(2)}, of the other hand ${otherHand}`);
        expect(worstLength).toBeLessThan(1e-3);
        expect(worstDot).toBeLessThan(1e-3);
        expect(otherHand).toBe(0);
      });

    if (tier === "rough")
      it.skipIf(!there)("the rough file is 4 draws, 1 of them casting, and under 14,000 triangles", async () => {
        const meshes = await loaded(file);
        expect(meshes.map(nodeOf).sort()).toEqual(["eyeball_L", "eyeball_R", "head", "toothpick"]);
        expect(meshes.filter((m) => m.userData.castShadow !== false).length).toBe(1);
        expect(meshes.reduce((n, m) => n + trianglesOf(m), 0)).toBeLessThan(14000);
      });
  });
}
