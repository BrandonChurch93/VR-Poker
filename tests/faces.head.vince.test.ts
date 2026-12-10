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
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { posed, readGlb } from "../src/faces/glb";
import type { GlbPrimitive } from "../src/faces/glb";
import { rideMOf, rideOf } from "../src/faces/names";
import * as facesNames from "../src/faces/names";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { HEAD_NUMBERS_STATED, faceAt } from "../src/faces";
import * as facesAll from "../src/faces";
import * as facesLive from "../src/faces/live";
import type { FaceWorld, Seat } from "../src/faces";
import { readPerformance } from "../src/faces/performance";
import { playMenNight } from "../src/scenes/sal/puppet/night";
import * as puppetPose from "../src/scenes/sal/puppet/pose";
import { VINCE } from "../src/scenes/vince/character";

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

/** How far a place lies from a triangle of P. */
const placeToTriangle = (p: readonly number[], P: Float32Array, a: number, b: number, c: number): number => {
  const Q = new Float32Array(12);
  for (let k = 0; k < 3; k++) {
    Q[k] = P[a * 3 + k]!;
    Q[3 + k] = P[b * 3 + k]!;
    Q[6 + k] = P[c * 3 + k]!;
    Q[9 + k] = p[k]!;
  }
  return toTriangle(Q, 3, 0, 1, 2);
};

/** Whether the ray from a place along a direction meets a triangle of P. */
const rayMeets = (o: readonly number[], d: readonly number[], P: Float32Array, a: number, b: number, c: number): boolean => {
  const A = [P[a * 3]!, P[a * 3 + 1]!, P[a * 3 + 2]!];
  const e1 = [P[b * 3]! - A[0]!, P[b * 3 + 1]! - A[1]!, P[b * 3 + 2]! - A[2]!];
  const e2 = [P[c * 3]! - A[0]!, P[c * 3 + 1]! - A[1]!, P[c * 3 + 2]! - A[2]!];
  const cross = (u: readonly number[], v: readonly number[]) => [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
  const dot = (u: readonly number[], v: readonly number[]) => u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]!;
  const h = cross(d, e2);
  const det = dot(e1, h);
  if (Math.abs(det) < 1e-18) return false;
  const s = [o[0]! - A[0]!, o[1]! - A[1]!, o[2]! - A[2]!];
  const u = dot(s, h) / det;
  if (u < 0 || u > 1) return false;
  const q = cross(s, e1);
  const v = dot(d, q) / det;
  if (v < 0 || u + v > 1) return false;
  return dot(e2, q) / det > 1e-6;
};

/**
 * The toothpick where the page lays a man's own thing: the node's rest place plus the sum of weight times the file's own
 * move a shape (src/faces/names.ts rideOf: a move only, no turn), with the stick's own shapes on it if its mesh carries any.
 * Gives its two ends (the inner one is the nearer to the middle of the face), its thickest radius, its inner end's own radius and places along its
 * middle line every 0.5 mm, all in metres in the head's space.
 * pose, where given, is the faces' own pose for the thing, laid as src/faces/head.ts lays it: the node's rest place moved
 * by offsetM and the node turned by turnZRad about z before its own turn (the file's stick node carries no turn of its own).
 */
type OwnPose = { readonly offsetM: readonly number[]; readonly turnZRad: number };
const stickOf = (glb: ReturnType<typeof readGlb>, face: Readonly<Record<string, number>>, pose: OwnPose | null = null) => {
  const part = glb.parts.get("toothpick")!;
  const prim = part.primitives[0]!;
  const at = rideOf(part.translation, rideMOf(part.extras) ?? {}, face);
  const Q = posed(prim, face);
  const n = Q.length / 3;
  if (pose) {
    const c = Math.cos(pose.turnZRad);
    const s = Math.sin(pose.turnZRad);
    for (let i = 0; i < n; i++) {
      const x = Q[i * 3]!;
      const y = Q[i * 3 + 1]!;
      Q[i * 3] = c * x - s * y;
      Q[i * 3 + 1] = s * x + c * y;
    }
    for (let k = 0; k < 3; k++) at[k]! += pose.offsetM[k]!;
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) Q[i * 3 + k]! += at[k]!;
  // its middle line: through the middle of its points along their longest spread (20 steps of the power method)
  const mid = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) mid[k]! += Q[i * 3 + k]! / n;
  let dir = [0.6, -0.3, 0.7];
  for (let step = 0; step < 20; step++) {
    const next = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const v = [Q[i * 3]! - mid[0]!, Q[i * 3 + 1]! - mid[1]!, Q[i * 3 + 2]! - mid[2]!];
      const t = v[0]! * dir[0]! + v[1]! * dir[1]! + v[2]! * dir[2]!;
      for (let k = 0; k < 3; k++) next[k]! += t * v[k]!;
    }
    const size = Math.hypot(next[0]!, next[1]!, next[2]!);
    dir = [next[0]! / size, next[1]! / size, next[2]! / size];
  }
  let lo = Infinity;
  let hi = -Infinity;
  let radius = 0;
  for (let i = 0; i < n; i++) {
    const v = [Q[i * 3]! - mid[0]!, Q[i * 3 + 1]! - mid[1]!, Q[i * 3 + 2]! - mid[2]!];
    const t = v[0]! * dir[0]! + v[1]! * dir[1]! + v[2]! * dir[2]!;
    lo = Math.min(lo, t);
    hi = Math.max(hi, t);
    radius = Math.max(radius, Math.hypot(v[0]! - t * dir[0]!, v[1]! - t * dir[1]!, v[2]! - t * dir[2]!));
  }
  let inner = [mid[0]! + lo * dir[0]!, mid[1]! + lo * dir[1]!, mid[2]! + lo * dir[2]!];
  let outer = [mid[0]! + hi * dir[0]!, mid[1]! + hi * dir[1]!, mid[2]! + hi * dir[2]!];
  const innerIsLow = Math.abs(inner[0]!) <= Math.abs(outer[0]!);
  // the inner end's own radius: the furthest from the middle line of the points within 0.5 mm of that end along it
  let innerRadius = 0;
  for (let i = 0; i < n; i++) {
    const v = [Q[i * 3]! - mid[0]!, Q[i * 3 + 1]! - mid[1]!, Q[i * 3 + 2]! - mid[2]!];
    const t = v[0]! * dir[0]! + v[1]! * dir[1]! + v[2]! * dir[2]!;
    if ((innerIsLow ? t - lo : hi - t) > 0.0005) continue;
    innerRadius = Math.max(innerRadius, Math.hypot(v[0]! - t * dir[0]!, v[1]! - t * dir[1]!, v[2]! - t * dir[2]!));
  }
  if (!innerIsLow) {
    [inner, outer] = [outer, inner];
    dir = [-dir[0]!, -dir[1]!, -dir[2]!];
  }
  const far = hi - lo;
  const along: number[][] = [];
  for (let t = 0; t <= far; t += 0.0005) along.push([inner[0]! + t * dir[0]!, inner[1]! + t * dir[1]!, inner[2]! + t * dir[2]!]);
  return { inner, outer, dir, length: far, radius, innerRadius, along };
};

/** The nearest that any place of a list comes to triangles of P (three corners a triangle), and how far along the list. */
const nearestTo = (places: readonly number[][], P: Float32Array, tris: readonly number[]): { m: number; at: number } => {
  let m = Infinity;
  let at = -1;
  places.forEach((p, k) => {
    for (let t = 0; t < tris.length; t += 3) {
      const a = tris[t]!;
      if (Math.abs(P[a * 3]! - p[0]!) > 0.03 || Math.abs(P[a * 3 + 1]! - p[1]!) > 0.03 || Math.abs(P[a * 3 + 2]! - p[2]!) > 0.03) continue;
      const d = placeToTriangle(p, P, a, tris[t + 1]!, tris[t + 2]!);
      if (d < m) {
        m = d;
        at = k;
      }
    }
  });
  return { m, at };
};

/**
 * The faces' own laugh at its peak (lead's B3855 (1)): the hold and the pulse of src/faces/live.ts LAUGH_MIX_BY_MAN.Vince,
 * summed a shape. No number of it stands here; where the faces' file on this line gives no such mix this is null and a
 * row that needs it reads red by that name.
 */
type LaughMix = { readonly hold: Readonly<Record<string, number>>; readonly pulse: Readonly<Record<string, number>> };
const FACES_OWN_LAUGH: Record<string, number> | null = (() => {
  const mix = (facesLive as unknown as { LAUGH_MIX_BY_MAN?: Record<string, LaughMix> }).LAUGH_MIX_BY_MAN?.Vince;
  if (!mix) return null;
  const out: Record<string, number> = {};
  for (const part of [mix.hold, mix.pulse]) for (const [name, w] of Object.entries(part)) out[name] = (out[name] ?? 0) + w;
  return out;
})();
const NO_OWN_LAUGH = "the faces' file gives no laugh of his own (src/faces/live.ts LAUGH_MIX_BY_MAN.Vince)";

/**
 * The seat's eye as the page poses the head in a cell (lead's B3855 (1)), taken from the faces' file and from nowhere
 * else: seatEyeInHead(man, cell) of src/faces/names.ts or src/faces/index.ts gives the seat camera's place in the head
 * file's own space in metres and the camera's up there. No number of it stands here; where the faces' file gives none
 * this is null and a row that needs it reads red by that name.
 */
type SeatEye = { readonly placeM: readonly number[]; readonly up: readonly number[] };
const FACES_SEAT_EYE: ((man: string, cell: string) => SeatEye | null) | null =
  (facesNames as unknown as { seatEyeInHead?: (man: string, cell: string) => SeatEye | null }).seatEyeInHead ??
  (facesAll as unknown as { seatEyeInHead?: (man: string, cell: string) => SeatEye | null }).seatEyeInHead ??
  null;
const NO_SEAT_EYE = "the faces' file gives no seat's eye (seatEyeInHead) for this cell";

/**
 * The seat's picture of the head's space: a pinhole at the eye's place aimed at a place of the head, across to the
 * camera's right and up by its up. seen gives a place's two picture lengths in metres at the aim's depth; depthShare how
 * much smaller a length at a place is drawn than one at the aim; toEye the unit line from a place to the eye.
 */
const seatPicture = (eye: SeatEye, aim: readonly number[]) => {
  const dot = (u: readonly number[], v: readonly number[]) => u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]!;
  const cross = (u: readonly number[], v: readonly number[]) => [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
  const unit = (u: readonly number[]) => {
    const size = Math.hypot(u[0]!, u[1]!, u[2]!);
    return [u[0]! / size, u[1]! / size, u[2]! / size];
  };
  const from = (p: readonly number[]) => [p[0]! - eye.placeM[0]!, p[1]! - eye.placeM[1]!, p[2]! - eye.placeM[2]!];
  const forward = unit(from(aim));
  const across = unit(cross(forward, eye.up));
  const up = cross(across, forward);
  const depth = dot(from(aim), forward);
  return {
    seen: (p: readonly number[]) => {
      const d = from(p);
      const z = dot(d, forward);
      return [(dot(d, across) * depth) / z, (dot(d, up) * depth) / z];
    },
    depthShare: (p: readonly number[]) => depth / dot(from(p), forward),
    toEye: (p: readonly number[]) => unit([eye.placeM[0]! - p[0]!, eye.placeM[1]! - p[1]!, eye.placeM[2]! - p[2]!]),
    offTheFrontDeg: (Math.acos(Math.min(1, Math.max(-1, -forward[2]!))) * 180) / Math.PI,
  };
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

const generatorOf = (file: string): string => {
  const bytes = readFileSync(file);
  const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
  return (JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as { asset: { generator?: string } }).asset.generator ?? "";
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

    it.skipIf(!there)("SCRATCH P1: at the faces' own laugh at its peak no skin behind the lower lip stands over 0.5 mm over the lip's rim within 36 mm of the middle", () => {
      // SCRATCH ROW (lead's B5881 (5)(a)): the row above, line for line, read on the faces' own laugh at its peak in place of
      // the face with jawOpen at 0.50; its bar is the bar of the row above, no number moved. No mend follows from it.
      expect(FACES_OWN_LAUGH, NO_OWN_LAUGH).not.toBeNull();
      if (!FACES_OWN_LAUGH) return;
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
      const Q = posed(prim, FACES_OWN_LAUGH);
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
        `faces: Vince's ${tier} head, the faces' own laugh at its peak (${Object.entries(FACES_OWN_LAUGH).map(([k, w]) => `${k} ${w}`).join(", ")}): ${points} points of the lower lip's fold within 36 mm of the middle, ${rim.length} rim edges; ` +
          `${over} stand over 0.5 mm over the rim, the highest ${(highest * 1000).toFixed(2)} mm`,
      );
      expect(points).toBeGreaterThan(20);
      expect(over).toBe(0);
    });

    // The toothpick's seat (lead's B1653 (2)(d), B1678 (3), B1683 (2)): "on the lip inside a band and not in it; its inner end
    // behind the upper row's lower edge". Read with the stick where the page lays a man's own thing by the file's own ride
    // (rideOf: rest + the sum of weight x extras.rideM, a move only). The skin of the lower jaw is the skin jawOpen moves by
    // half its greatest step or more; the skin behind the lips is what the file names (extras.skinBehindTheLips). The seat's
    // eye from the mouth, in the head's own space with the head turned as the proofs turn it (yaw -30, neckShare 0.4), lies
    // along (-0.3222, -0.0354, 0.9460). Asked of a head built by fit_head.py only (B987: the old head stays as it is).
    const seatOfTheStick = () => {
      const bytes = readFileSync(file);
      const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
      const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as { asset: { generator?: string } };
      if (!(json.asset.generator ?? "").endsWith("fit_head.py")) return null;
      const glb = readGlb(new Uint8Array(bytes));
      const head = glb.parts.get("head")!;
      const prim = head.primitives[0]!;
      const numbers = head.extras.partNumbers as Numbers;
      const n = prim.positions.length / 3;
      const behind = new Uint8Array(n);
      for (const i of (head.extras.skinBehindTheLips as number[] | undefined) ?? []) behind[i] = 1;
      const jaw = prim.shapes.get("jawOpen")!;
      const step = (i: number) => Math.hypot(jaw[3 * i]!, jaw[3 * i + 1]!, jaw[3 * i + 2]!);
      let most = 0;
      for (let i = 0; i < n; i++) most = Math.max(most, step(i));
      const part = prim.partOfPoint!;
      const kinds: Record<string, number[]> = { lowerJaw: [], lowerShowing: [], upperShowing: [], skin: [], upperTeeth: [], lowerTeeth: [] };
      for (let t = 0; t < prim.indices.length; t += 3) {
        const c = [prim.indices[t]!, prim.indices[t + 1]!, prim.indices[t + 2]!];
        if (c.every((i) => part[i] === numbers.teeth_upper)) kinds.upperTeeth!.push(...c);
        if (c.every((i) => part[i] === numbers.teeth_lower)) kinds.lowerTeeth!.push(...c);
        if (!c.every((i) => part[i] === numbers.skin)) continue;
        kinds.skin!.push(...c);
        const low = c.every((i) => step(i) >= 0.5 * most);
        const up = c.every((i) => step(i) < 0.5 * most);
        const shows = c.every((i) => behind[i] === 0);
        if (low) kinds.lowerJaw!.push(...c);
        if (low && shows) kinds.lowerShowing!.push(...c);
        if (up && shows) kinds.upperShowing!.push(...c);
      }
      // the lips' rim: the showing skin that shares a triangle with the skin behind the lips; its two ends are the mouth's corners
      const onRim = new Uint8Array(n);
      for (let t = 0; t < kinds.skin!.length; t += 3) {
        const c = [kinds.skin![t]!, kinds.skin![t + 1]!, kinds.skin![t + 2]!];
        if (c.some((i) => behind[i] === 1)) for (const i of c) if (behind[i] === 0) onRim[i] = 1;
      }
      const rim: number[] = [];
      for (let i = 0; i < n; i++) if (onRim[i]) rim.push(i);
      return { glb, prim, kinds, rim };
    };
    const mm = (m: number) => (m * 1000).toFixed(2);

    // The stick beside F2's, cell by cell (lead's B1696 (2)): its thickness and its length outside the lips as shares of the
    // mouth's width, and its slope, all as the seat sees them. The seat's eye is the page's own in each cell (lead's
    // B3855 (1)): the seat camera's place in the head's space as the page poses the head there, taken from the faces' file
    // (FACES_SEAT_EYE), the head drawn through a pinhole at that place aimed at the middle between the mouth's corners.
    // The laugh's cell is read on the faces' own laugh (FACES_OWN_LAUGH), the other three on F2's faces as the presets
    // hold them. Until B3855 the row read every cell from one eye fixed in the head's space, (-0.3222, -0.0354, 0.9460),
    // the head turned 18.8 degrees off its front as the proofs turn it; the page's eye at the laugh's still stands 2.2
    // degrees off the front, and from the fixed eye the slope read 25.1 degrees where the page draws 30.5.
    // The mouth's width is between the two ends of the lips' rim. Outside the lips: from the place on the stick's middle
    // line nearest a lip's showing skin (the further of the two lips in a shut face, the lower lip in the laugh) to its
    // outer end.
    // F2's own, read off its four panels on a 10 px grid at 8x (give or take 2 px): the mouth 185 / 159 / 135 / 162.5 px wide
    // (laugh / neutral / scowl / side-eye); the stick 10 / 10.2 / 9 / 9.9 px thick; 56.4 / 66 / 63.2 / 70 px outside the
    // lips; sloping 30.2 / 32.0 / 34.7 / 31.0 degrees. Give or take here: 0.015 of the mouth's width on the thickness, 0.06 on
    // the length, 5 degrees on the slope.
    const F2S_STICK: Record<string, { face: Readonly<Record<string, number>> | null; thick: number; outside: number; slopeDeg: number }> = {
      laugh: { face: FACES_OWN_LAUGH, thick: 10 / 185, outside: 56.4 / 185, slopeDeg: 30.2 },
      rest: { face: FACES.rest!, thick: 10.2 / 159, outside: 66 / 159, slopeDeg: 32.0 },
      scowl: { face: FACES.scowl!, thick: 9 / 135, outside: 63.2 / 135, slopeDeg: 34.7 },
      sideEye: { face: FACES.sideEye!, thick: 9.9 / 162.5, outside: 70 / 162.5, slopeDeg: 31.0 },
    };
    // the proofs' eye, fixed in the head's space: the laugh's mouth corner is still drawn by it (openingNearHisLeftCorner)
    const ACROSS = [0.947, 0, 0.322];
    const UP = [-0.011, 0.999, 0.034];

    // The stick is read at the faces' own pose, as the page draws it (lead's B3803 (1)): the pose is taken from the faces'
    // file (src/faces/names.ts, OWN_POSE) where that file has one, and no number of it stands here; where the file has
    // none the stick is read as the head file lays it, and the print says which.
    const FACES_OWN_POSE: OwnPose | null = (facesNames as unknown as { OWN_POSE?: Record<string, OwnPose> }).OWN_POSE?.Vince ?? null;
    const poseSaid = FACES_OWN_POSE ? `at the faces' own pose (src/faces/names.ts OWN_POSE.Vince: moved by (${FACES_OWN_POSE.offsetM.map(mm).join(", ")}) mm, turned ${((FACES_OWN_POSE.turnZRad * 180) / Math.PI).toFixed(1)} degrees about z)` : "as the head file lays it (the faces' file has no pose for it)";

    it.skipIf(!there)("the toothpick beside F2's in each of its four cells: its thickness and its length outside the lips as shares of the mouth's width, and its slope, as the seat sees them", () => {
      const seat = seatOfTheStick();
      if (!seat) return;
      console.log(`faces: Vince's ${tier} head, the toothpick's four cells are read ${poseSaid}, the laugh's cell on ${FACES_OWN_LAUGH ? `the faces' own laugh (jawOpen ${(FACES_OWN_LAUGH.jawOpen ?? 0).toFixed(2)})` : `no face: ${NO_OWN_LAUGH}`}`);
      const rows: Record<string, { eye: boolean; face: boolean; thick: boolean; outside: boolean; slope: boolean }> = {};
      for (const [name, f2] of Object.entries(F2S_STICK)) {
        const eye = FACES_SEAT_EYE?.("Vince", name) ?? null;
        const face = f2.face;
        if (!eye || !face) {
          console.log(`faces: Vince's ${tier} head, ${name}: ${!eye ? NO_SEAT_EYE : NO_OWN_LAUGH}; the cell is not read`);
          rows[name] = { eye: !!eye, face: !!face, thick: false, outside: false, slope: false };
          continue;
        }
        const stick = stickOf(seat.glb, face, FACES_OWN_POSE);
        const P = posed(seat.prim, face);
        let left = seat.rim[0]!;
        let right = seat.rim[0]!;
        for (const i of seat.rim) {
          if (P[i * 3]! > P[left * 3]!) left = i;
          if (P[i * 3]! < P[right * 3]!) right = i;
        }
        const L = [P[left * 3]!, P[left * 3 + 1]!, P[left * 3 + 2]!];
        const R = [P[right * 3]!, P[right * 3 + 1]!, P[right * 3 + 2]!];
        const picture = seatPicture(eye, [(L[0]! + R[0]!) / 2, (L[1]! + R[1]!) / 2, (L[2]! + R[2]!) / 2]);
        const l = picture.seen(L);
        const r = picture.seen(R);
        const width = Math.hypot(l[0]! - r[0]!, l[1]! - r[1]!);
        const upper = nearestTo(stick.along, P, seat.kinds.upperShowing!);
        const lower = nearestTo(stick.along, P, seat.kinds.lowerShowing!);
        const from = stick.along[name === "laugh" ? lower.at : Math.max(upper.at, lower.at)]!;
        const a = picture.seen(from);
        const b = picture.seen(stick.outer);
        const half = [(from[0]! + stick.outer[0]!) / 2, (from[1]! + stick.outer[1]!) / 2, (from[2]! + stick.outer[2]!) / 2];
        const thick = (2 * stick.radius * picture.depthShare(half)) / width;
        const outside = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) / width;
        const slopeDeg = (Math.atan2(-(b[1]! - a[1]!), b[0]! - a[0]!) * 180) / Math.PI;
        console.log(`faces: Vince's ${tier} head, ${name}: the seat's eye ${picture.offTheFrontDeg.toFixed(1)} degrees off the head's front; the mouth ${mm(width)} mm wide as the seat sees it; the toothpick's thickness ${thick.toFixed(3)} of it (F2 ${f2.thick.toFixed(3)}), its length outside the lips ${outside.toFixed(3)} (F2 ${f2.outside.toFixed(3)}), its slope ${slopeDeg.toFixed(1)} degrees (F2 ${f2.slopeDeg.toFixed(1)})`);
        rows[name] = { eye: true, face: true, thick: Math.abs(thick - f2.thick) <= 0.015, outside: Math.abs(outside - f2.outside) <= 0.06, slope: Math.abs(slopeDeg - f2.slopeDeg) <= 5 };
      }
      expect(rows).toEqual(Object.fromEntries(Object.keys(rows).map((k) => [k, { eye: true, face: true, thick: true, outside: true, slope: true }])));
    });

    // The stick where the page lays it (lead's B4411 B): this row and the closed faces' row below read the stick at the
    // faces' own pose, taken from the page's own code (FACES_OWN_POSE: src/faces/names.ts OWN_POSE.Vince) and from no copied
    // number; until then both read it as the head file lays it, which the page does not draw. The bars are not moved.
    it.skipIf(!there)("in the laugh with jawOpen at 0.50 the toothpick lies on the lower lip: within 0.5 mm of the lower jaw's skin and nowhere over 0.3 mm in it", () => {
      const seat = seatOfTheStick();
      if (!seat) return;
      const stick = stickOf(seat.glb, LAUGH_AT_JAW_050, FACES_OWN_POSE);
      const near = nearestTo(stick.along, posed(seat.prim, LAUGH_AT_JAW_050), seat.kinds.lowerJaw!);
      const clear = near.m - stick.radius;
      console.log(`faces: Vince's ${tier} head, the laugh with jawOpen 0.50: the toothpick (${mm(stick.length)} mm long, radius ${mm(stick.radius)} mm) ${poseSaid} stands ${mm(clear)} mm clear of the lower jaw's skin at ${(near.at * 0.5).toFixed(1)} mm along from its inner end`);
      expect(clear).toBeLessThanOrEqual(0.0005);
      expect(clear).toBeGreaterThanOrEqual(-0.0003);
    });

    it.skipIf(!there)("SCRATCH P2: at the faces' own laugh at its peak the toothpick lies on the lower lip: within 0.5 mm of the lower jaw's skin and nowhere over 0.3 mm in it", () => {
      // SCRATCH ROW (lead's B5881 (5)(a)): the row above, line for line, read on the faces' own laugh at its peak in place of
      // the face with jawOpen at 0.50; its bar is the bar of the row above, no number moved. No mend follows from it.
      expect(FACES_OWN_LAUGH, NO_OWN_LAUGH).not.toBeNull();
      if (!FACES_OWN_LAUGH) return;
      const seat = seatOfTheStick();
      if (!seat) return;
      const stick = stickOf(seat.glb, FACES_OWN_LAUGH, FACES_OWN_POSE);
      const near = nearestTo(stick.along, posed(seat.prim, FACES_OWN_LAUGH), seat.kinds.lowerJaw!);
      const clear = near.m - stick.radius;
      console.log(`faces: Vince's ${tier} head, the faces' own laugh at its peak (${Object.entries(FACES_OWN_LAUGH).map(([k, w]) => `${k} ${w}`).join(", ")}): the toothpick (${mm(stick.length)} mm long, radius ${mm(stick.radius)} mm) ${poseSaid} stands ${mm(clear)} mm clear of the lower jaw's skin at ${(near.at * 0.5).toFixed(1)} mm along from its inner end`);
      expect(clear).toBeLessThanOrEqual(0.0005);
      expect(clear).toBeGreaterThanOrEqual(-0.0003);
    });

    it.skipIf(!there)("at every tenth of the laugh's rise from 0 to 1 the toothpick's middle line passes through no tooth at a place that shows from the seat or from the front (lead's B1718 (2), B1737 (1))", () => {
      // The rise: the faces' own laugh (FACES_OWN_LAUGH), each weight times k / 10, the stick where the page lays it
      // (its rest place plus the sum of weight times the file's move a shape) at the faces' own pose (lead's B3855 (1);
      // until then the row read its own laugh with jawOpen at 0.50 and the stick as the head file lays it). A crossing:
      // a place where the middle line, from the stick's inner end to its outer end, passes through a triangle of a row
      // of teeth. What the shut lips hide is not counted (B1737 (1)): a crossing SHOWS from an eye when the line from
      // that place to the eye meets no triangle of skin as the face poses it; the eyes are the seat's as the page poses
      // the head at the laugh, taken from the faces' file (FACES_SEAT_EYE; until B3855 the eye fixed along
      // (-0.3222, -0.0354, 0.9460) in the head's space), and the front's, along (0, 0, 1).
      const seat = seatOfTheStick();
      if (!seat) return;
      const eye = FACES_SEAT_EYE?.("Vince", "laugh") ?? null;
      if (!eye || !FACES_OWN_LAUGH) console.log(`faces: Vince's ${tier} head, the laugh's rise by tenths: ${!eye ? NO_SEAT_EYE : NO_OWN_LAUGH}; the row is not read`);
      expect(eye, NO_SEAT_EYE).not.toBeNull();
      expect(FACES_OWN_LAUGH, NO_OWN_LAUGH).not.toBeNull();
      if (!eye || !FACES_OWN_LAUGH) return;
      const toTheSeat = seatPicture(eye, [0, 0, 0]).toEye;
      const throughARow = (o: readonly number[], e: readonly number[], P: Float32Array, tris: readonly number[]): number[] => {
        const at: number[] = [];
        const cross = (u: readonly number[], v: readonly number[]) => [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
        const dot = (u: readonly number[], v: readonly number[]) => u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]!;
        for (let t = 0; t < tris.length; t += 3) {
          const [a, b, c] = [tris[t]!, tris[t + 1]!, tris[t + 2]!];
          const A = [P[a * 3]!, P[a * 3 + 1]!, P[a * 3 + 2]!];
          const e1 = [P[b * 3]! - A[0]!, P[b * 3 + 1]! - A[1]!, P[b * 3 + 2]! - A[2]!];
          const e2 = [P[c * 3]! - A[0]!, P[c * 3 + 1]! - A[1]!, P[c * 3 + 2]! - A[2]!];
          const h = cross(e, e2);
          const det = dot(e1, h);
          if (Math.abs(det) < 1e-18) continue;
          const s = [o[0]! - A[0]!, o[1]! - A[1]!, o[2]! - A[2]!];
          const u = dot(s, h) / det;
          if (u < 0 || u > 1) continue;
          const q = cross(s, e1);
          const v = dot(e, q) / det;
          if (v < 0 || u + v > 1) continue;
          const along = dot(e2, q) / det;
          if (along > 0 && along < 1) at.push(along);
        }
        return at.sort((x, y) => x - y);
      };
      const through: Record<string, { upperTeeth: number; lowerTeeth: number }> = {};
      const said: string[] = [];
      const EYES: readonly ((o: readonly number[]) => readonly number[])[] = [toTheSeat, () => [0, 0, 1]];
      for (let k = 0; k <= 10; k++) {
        const face = Object.fromEntries(Object.entries(FACES_OWN_LAUGH).map(([n, w]) => [n, (w * k) / 10]));
        const stick = stickOf(seat.glb, face, FACES_OWN_POSE);
        const P = posed(seat.prim, face);
        const e = [stick.outer[0]! - stick.inner[0]!, stick.outer[1]! - stick.inner[1]!, stick.outer[2]! - stick.inner[2]!];
        const skin = seat.kinds.skin!;
        const shows = (along: number): boolean => {
          const o = [stick.inner[0]! + along * e[0]!, stick.inner[1]! + along * e[1]!, stick.inner[2]! + along * e[2]!];
          return EYES.some((towards) => {
            const d = towards(o);
            for (let t = 0; t < skin.length; t += 3) if (rayMeets(o, d, P, skin[t]!, skin[t + 1]!, skin[t + 2]!)) return false;
            return true;
          });
        };
        const up = throughARow(stick.inner, e, P, seat.kinds.upperTeeth!);
        const low = throughARow(stick.inner, e, P, seat.kinds.lowerTeeth!);
        const upShown = up.filter(shows);
        const lowShown = low.filter(shows);
        through[(k / 10).toFixed(1)] = { upperTeeth: upShown.length, lowerTeeth: lowShown.length };
        const where = (at: number[]) => (at.length ? ` at ${at.map((x) => (x * stick.length * 1000).toFixed(1)).join(", ")} mm from its inner end` : "");
        said.push(`${(k / 10).toFixed(1)}: upper ${up.length}${where(up)} of which ${upShown.length} show, lower ${low.length}${where(low)} of which ${lowShown.length} show`);
      }
      console.log(`faces: Vince's ${tier} head, the faces' own laugh's rise by tenths (jawOpen ${(FACES_OWN_LAUGH.jawOpen ?? 0).toFixed(2)} at 1.0), the stick ${poseSaid}, times the toothpick's middle line passes through a row's surface, and how many of those places show from the seat or the front: ${said.join("; ")}`);
      expect(through).toEqual(Object.fromEntries(Array.from({ length: 11 }, (_, k) => [(k / 10).toFixed(1), { upperTeeth: 0, lowerTeeth: 0 }])));
    });

    it.skipIf(!there)("at every tenth of the laugh's rise the toothpick's inner end is hidden from the seat: from its middle and from 12 places round its rim the line to the seat's eye meets the head (lead's B3855 (2), in place of B1737 (2))", () => {
      // This row takes the place of the one that asked the inner end in front of the teeth at rise 0 and under the upper
      // row at the peak (B1737 (2)). The lead's B3855 (2): those two halves cannot be met by any end long enough to be
      // hidden at the seat, so they are no longer asked; asked is what the seat sees: nothing of the end, at every tenth
      // of the rise. (That the middle line passes through no tooth at a place that shows is the row above.) On the page
      // the same bar is the faces' owner's row in px, close and far; this is the file's row.
      // The rise: the faces' own laugh (FACES_OWN_LAUGH), each weight times k / 10, the stick where the page lays it
      // at the faces' own pose. The end's places: its middle and 12 places evenly round its rim (the inner end's own
      // radius, square to the middle line). A place is OPEN to the seat when the line from it to the seat camera's
      // place, as the page poses the head at the laugh (FACES_SEAT_EYE, from the faces' file), meets no triangle of the
      // head's own draw (skin, teeth, gums, tongue, lining) as the face poses it.
      const seat = seatOfTheStick();
      if (!seat) return;
      const eye = FACES_SEAT_EYE?.("Vince", "laugh") ?? null;
      if (!eye || !FACES_OWN_LAUGH) console.log(`faces: Vince's ${tier} head, the toothpick's inner end by tenths of the rise: ${!eye ? NO_SEAT_EYE : NO_OWN_LAUGH}; the row is not read`);
      expect(eye, NO_SEAT_EYE).not.toBeNull();
      expect(FACES_OWN_LAUGH, NO_OWN_LAUGH).not.toBeNull();
      if (!eye || !FACES_OWN_LAUGH) return;
      const toTheSeat = seatPicture(eye, [0, 0, 0]).toEye;
      const tris = seat.prim.indices;
      const open: Record<string, number> = {};
      const said: string[] = [];
      let length = 0;
      let innerRadius = 0;
      for (let k = 0; k <= 10; k++) {
        const face = Object.fromEntries(Object.entries(FACES_OWN_LAUGH).map(([n, w]) => [n, (w * k) / 10]));
        const stick = stickOf(seat.glb, face, FACES_OWN_POSE);
        length = stick.length;
        innerRadius = stick.innerRadius;
        const P = posed(seat.prim, face);
        const d = stick.dir;
        const size = Math.hypot(d[2]!, d[0]!);
        const u = [-d[2]! / size, 0, d[0]! / size];
        const v = [d[1]! * u[2]! - d[2]! * u[1]!, d[2]! * u[0]! - d[0]! * u[2]!, d[0]! * u[1]! - d[1]! * u[0]!];
        const places: number[][] = [stick.inner];
        for (let a = 0; a < 12; a++) {
          const c = Math.cos((a * Math.PI) / 6) * stick.innerRadius;
          const sn = Math.sin((a * Math.PI) / 6) * stick.innerRadius;
          places.push([stick.inner[0]! + c * u[0]! + sn * v[0]!, stick.inner[1]! + c * u[1]! + sn * v[1]!, stick.inner[2]! + c * u[2]! + sn * v[2]!]);
        }
        let count = 0;
        for (const o of places) {
          const towards = toTheSeat(o);
          let hidden = false;
          for (let t = 0; t < tris.length && !hidden; t += 3) hidden = rayMeets(o, towards, P, tris[t]!, tris[t + 1]!, tris[t + 2]!);
          if (!hidden) count++;
        }
        open[(k / 10).toFixed(1)] = count;
        said.push(`${(k / 10).toFixed(1)}: ${count} of 13 (the end at (${stick.inner.map(mm).join(", ")}) mm)`);
      }
      console.log(`faces: Vince's ${tier} head, the toothpick (${mm(length)} mm long, its inner end's radius ${mm(innerRadius)} mm) ${poseSaid}, the faces' own laugh's rise by tenths (jawOpen ${(FACES_OWN_LAUGH.jawOpen ?? 0).toFixed(2)} at 1.0): places of its inner end open to the seat's eye: ${said.join("; ")}`);
      expect(open).toEqual(Object.fromEntries(Array.from({ length: 11 }, (_, k) => [(k / 10).toFixed(1), 0])));
    });

    it.skipIf(!there)("in his closed faces the toothpick comes out between the lips: both lips' showing skin within its radius of its middle line, and past the lips it passes through no skin", () => {
      const seat = seatOfTheStick();
      if (!seat) return;
      const rows: Record<string, { upper: boolean; lower: boolean; free: boolean }> = {};
      for (const name of ["rest", "scowl", "sideEye", "smile"]) {
        const face = FACES[name]!;
        const stick = stickOf(seat.glb, face, FACES_OWN_POSE);
        const P = posed(seat.prim, face);
        const upper = nearestTo(stick.along, P, seat.kinds.upperShowing!);
        const lower = nearestTo(stick.along, P, seat.kinds.lowerShowing!);
        // past the lips: from 4 mm beyond where the stick is nearest to a lip's showing skin, out to its outer end
        const from = Math.max(upper.at, lower.at) + 8;
        const past = nearestTo(stick.along.slice(from), P, seat.kinds.skin!);
        console.log(`faces: Vince's ${tier} head, ${name}: the toothpick ${poseSaid}: its middle line comes within ${mm(upper.m)} mm of the upper lip's showing skin (at ${(upper.at * 0.5).toFixed(1)} mm along) and ${mm(lower.m)} mm of the lower lip's (at ${(lower.at * 0.5).toFixed(1)} mm); radius ${mm(stick.radius)} mm; past the lips it stays ${mm(past.m - stick.radius)} mm clear of all skin`);
        rows[name] = { upper: upper.m <= stick.radius, lower: lower.m <= stick.radius, free: past.m - stick.radius >= 0 };
      }
      expect(rows).toEqual(Object.fromEntries(Object.keys(rows).map((k) => [k, { upper: true, lower: true, free: true }])));
    });

    // THE LAUGH'S MOUTH CORNER ON THE STICK'S SIDE (lead's B1804 (2)). The mouth at the laugh's peak (jawOpen 0.50) is
    // drawn flat, 0.2 mm a cell, the nearest surface a cell: a cell is INSIDE when it shows the skin behind the lips,
    // a tooth, the gums, the tongue or the hollow, and the OPENING is the largest patch of such cells joined by their
    // sides. Its height at a share of its width from his left corner is how many of that column's cells it holds, as
    // a share of its width. Only triangles with all three corners within the box of the lips' rim and 13 mm round it
    // are drawn (the same box and the same order as the builder's trial reader, so the two read alike).
    // F2's own laugh, read off the sheet (its mouth 185 px wide): 0.065 at 0.04 of the width and 0.112 at 0.076.
    const openingNearHisLeftCorner = (view: "front" | "seat") => {
      const seat = seatOfTheStick();
      if (!seat) return null;
      const head = seat.glb.parts.get("head")!;
      const numbers = head.extras.partNumbers as Numbers;
      const prim = seat.prim;
      const n = prim.positions.length / 3;
      const part = prim.partOfPoint!;
      const behind = new Uint8Array(n);
      for (const i of (head.extras.skinBehindTheLips as number[] | undefined) ?? []) behind[i] = 1;
      const inside = new Set([numbers.teeth_upper, numbers.teeth_lower, numbers.tongue, numbers.gums, numbers.mouth_interior]);
      const P = posed(prim, LAUGH_AT_JAW_050);
      const A = view === "front" ? [1, 0, 0] : ACROSS;
      const U = view === "front" ? [0, 1, 0] : UP;
      const D = [A[1]! * U[2]! - A[2]! * U[1]!, A[2]! * U[0]! - A[0]! * U[2]!, A[0]! * U[1]! - A[1]! * U[0]!];
      const dot = (i: number, v: readonly number[]) => P[3 * i]! * v[0]! + P[3 * i + 1]! * v[1]! + P[3 * i + 2]! * v[2]!;
      const CELL = 0.0002;
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (const i of seat.rim) {
        x0 = Math.min(x0, dot(i, A));
        x1 = Math.max(x1, dot(i, A));
        y0 = Math.min(y0, dot(i, U));
        y1 = Math.max(y1, dot(i, U));
      }
      x0 -= 0.012;
      x1 += 0.012;
      y0 -= 0.012;
      y1 += 0.012;
      const w = Math.trunc((x1 - x0) / CELL);
      const h = Math.trunc((y1 - y0) / CELL);
      const X = new Float64Array(n);
      const Y = new Float64Array(n);
      const Z = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        X[i] = (dot(i, A) - x0) / CELL;
        Y[i] = (y1 - dot(i, U)) / CELL;
        Z[i] = dot(i, D);
      }
      const depth = new Float64Array(w * h).fill(-1e9);
      const shows = new Uint8Array(w * h); // 0 nothing, 1 the showing skin, 2 inside, 3 another part
      for (let t = 0; t < prim.indices.length; t += 3) {
        const a = prim.indices[t]!;
        const b = prim.indices[t + 1]!;
        const c = prim.indices[t + 2]!;
        if (![a, b, c].every((i) => X[i]! > -5 && X[i]! < w + 5 && Y[i]! > -5 && Y[i]! < h + 5)) continue;
        const kind = part[a] === numbers.skin ? (behind[a] || behind[b] || behind[c] ? 2 : 1) : inside.has(part[a]!) ? 2 : 3;
        const cx0 = Math.max(Math.floor(Math.min(X[a]!, X[b]!, X[c]!)), 0);
        const cx1 = Math.min(Math.ceil(Math.max(X[a]!, X[b]!, X[c]!)), w - 1);
        const cy0 = Math.max(Math.floor(Math.min(Y[a]!, Y[b]!, Y[c]!)), 0);
        const cy1 = Math.min(Math.ceil(Math.max(Y[a]!, Y[b]!, Y[c]!)), h - 1);
        const den = (Y[b]! - Y[c]!) * (X[a]! - X[c]!) + (X[c]! - X[b]!) * (Y[a]! - Y[c]!);
        if (Math.abs(den) < 1e-12) continue;
        for (let gy = cy0; gy <= cy1; gy++)
          for (let gx = cx0; gx <= cx1; gx++) {
            const px = gx + 0.5;
            const py = gy + 0.5;
            const la = ((Y[b]! - Y[c]!) * (px - X[c]!) + (X[c]! - X[b]!) * (py - Y[c]!)) / den;
            const lb = ((Y[c]! - Y[a]!) * (px - X[c]!) + (X[a]! - X[c]!) * (py - Y[c]!)) / den;
            const lc = 1 - la - lb;
            if (la < 0 || lb < 0 || lc < 0) continue;
            const z = la * Z[a]! + lb * Z[b]! + lc * Z[c]!;
            if (z > depth[gy * w + gx]!) {
              depth[gy * w + gx] = z;
              shows[gy * w + gx] = kind;
            }
          }
      }
      // the largest patch of inside cells joined by their sides
      const patch = new Int32Array(w * h).fill(-1);
      let best = -1;
      let bestSize = 0;
      let patches = 0;
      const stack: number[] = [];
      for (let k0 = 0; k0 < w * h; k0++) {
        if (shows[k0] !== 2 || patch[k0] !== -1) continue;
        let size = 0;
        patch[k0] = patches;
        stack.push(k0);
        while (stack.length) {
          const k = stack.pop()!;
          size++;
          const gx = k % w;
          for (const q of [gx > 0 ? k - 1 : -1, gx < w - 1 ? k + 1 : -1, k - w, k + w])
            if (q >= 0 && q < w * h && shows[q] === 2 && patch[q] === -1) {
              patch[q] = patches;
              stack.push(q);
            }
        }
        if (size > bestSize) {
          bestSize = size;
          best = patches;
        }
        patches++;
      }
      let left = w;
      let right = 0;
      for (let k = 0; k < w * h; k++)
        if (patch[k] === best) {
          left = Math.min(left, k % w);
          right = Math.max(right, (k % w) + 1);
        }
      const wide = right - left;
      const heightAt = (share: number) => {
        const gx = Math.trunc(right - share * wide) - 1;
        let cells = 0;
        for (let gy = 0; gy < h; gy++) if (patch[gy * w + gx] === best) cells++;
        return Math.round((cells / wide) * 1000) / 1000;
      };
      return { wideMm: wide * CELL * 1000, at004: heightAt(0.04), at0076: heightAt(0.076), at015: heightAt(0.15), atTheMiddle: heightAt(0.5) };
    };

    // NOT MET since the lead's B1886 (2), (3): the corner step met this row by holding the lower lip up beside the corner, and
    // both blind readers read that on sheet o8 as a skin-coloured slab over the teeth and the dark at the corners; the row of
    // corner_px.json (no more than 50 px of skin over the pair of a291090d's opening at the corners in each view) cuts the
    // step's showing part back to nothing, and a291090d reads 0.105 and 0.146 here on film. The row stands as it was written,
    // no number of it moved; on a head built by fit_head.py it is an expected failure until a pair meets both rows.
    const frontRow = there && generatorOf(file).endsWith("fit_head.py") ? it.fails : it.skipIf(!there);
    frontRow("at the laugh's peak, from the front, the opening's height at 0.04 and at 0.076 of its width from his left corner is within 0.02 of F2's 0.065 and 0.112 (lead's B1804 (2))", () => {
      const opening = openingNearHisLeftCorner("front");
      if (!opening) return;
      console.log(`faces: Vince's ${tier} head, the laugh's opening from the front, ${opening.wideMm.toFixed(1)} mm wide: ${opening.at004.toFixed(3)} at 0.04 of its width from his left corner (F2 0.065), ${opening.at0076.toFixed(3)} at 0.076 (F2 0.112), ${opening.at015.toFixed(3)} at 0.15, ${opening.atTheMiddle.toFixed(3)} at the middle`);
      expect(Math.abs(opening.at004 - 0.065), `the opening's height at 0.04 of its width from his left corner reads ${opening.at004}, F2's 0.065`).toBeLessThanOrEqual(0.02);
      expect(Math.abs(opening.at0076 - 0.112), `the opening's height at 0.076 of its width from his left corner reads ${opening.at0076}, F2's 0.112`).toBeLessThanOrEqual(0.02);
    });

    it.skipIf(!there)("at the laugh's peak, from the seat, the opening's height at 0.04 and at 0.076 of its width from his left corner has not grown over the pair of a291090d's (lead's B1804 (2))", () => {
      const opening = openingNearHisLeftCorner("seat");
      if (!opening) return;
      // as the pair of a291090d reads here: film 0.155 and 0.205, rough 0.158 and 0.210
      const was = tier === "film" ? { at004: 0.155, at0076: 0.205 } : { at004: 0.158, at0076: 0.21 };
      console.log(`faces: Vince's ${tier} head, the laugh's opening from the seat, ${opening.wideMm.toFixed(1)} mm wide: ${opening.at004.toFixed(3)} at 0.04 of its width from his left corner (was ${was.at004}), ${opening.at0076.toFixed(3)} at 0.076 (was ${was.at0076}), ${opening.at015.toFixed(3)} at 0.15, ${opening.atTheMiddle.toFixed(3)} at the middle`);
      expect(opening.at004, "the seat's reading at 0.04 of the width").toBeLessThanOrEqual(was.at004);
      expect(opening.at0076, "the seat's reading at 0.076 of the width").toBeLessThanOrEqual(was.at0076);
    });

    // THE LIPS SHUT AT REST (lead's B4554 (2)). The lips' edge is the head's (B4318), so the closing is the pair's own: at
    // rest none of the mouth's light parts (a tooth, the gums, the tongue) shows between the lips. The first mouth's VT70
    // (his Report 186) found the upper teeth showing through pair x's lips with his fit's closing off: 43 px lighter by
    // over 40 Lum in one line of his 1,080 px rest draw, the slit 0.14 mm median, 0.19 mm largest, in 32 columns.
    // Read on the file as shipped, which is the head with the mouth's closing off, in two states: the file's own rest (no
    // weight at all, the places his closing moves) and his resting face as the presets hold it (FACES.rest). Drawn flat,
    // 0.05 mm a cell, the nearest surface a cell, from the front and from the proofs' eye (ACROSS, UP: 18.8 degrees off
    // the front), in the box of the lips' rim and 2 mm round it; every triangle that reaches into the box is drawn; the
    // stick is not drawn, so it hides nothing. Asked: 0 cells of a tooth, the gums or the tongue in both states from both
    // eyes. Printed and not asked: cells of the lining and of the skin behind the lips (the dark between shut lips).
    // Pair x reads here, film: no weight 154 cells of the upper teeth from the front (60 columns, the tallest 0.20 mm)
    // and 624 from the proofs' eye (80 columns, the tallest 0.55 mm), his resting face 0 and 0; rough 0 in all four.
    const mouthPartsBetweenTheLips = (face: Readonly<Record<string, number>>, view: "front" | "proofs") => {
      const seat = seatOfTheStick();
      if (!seat) return null;
      const head = seat.glb.parts.get("head")!;
      const numbers = head.extras.partNumbers as Numbers;
      const prim = seat.prim;
      const n = prim.positions.length / 3;
      const part = prim.partOfPoint!;
      const behind = new Uint8Array(n);
      for (const i of (head.extras.skinBehindTheLips as number[] | undefined) ?? []) behind[i] = 1;
      const NAMES = ["nothing", "the showing skin", "the skin behind the lips", "the upper teeth", "the lower teeth", "the gums", "the tongue", "the lining", "another part"] as const;
      const kindOf = (a: number, b: number, c: number): number => {
        const p = part[a]!;
        if (p === numbers.skin) return behind[a] || behind[b] || behind[c] ? 2 : 1;
        if (p === numbers.teeth_upper) return 3;
        if (p === numbers.teeth_lower) return 4;
        if (p === numbers.gums) return 5;
        if (p === numbers.tongue) return 6;
        if (p === numbers.mouth_interior) return 7;
        return 8;
      };
      const P = posed(prim, face);
      const A = view === "front" ? [1, 0, 0] : ACROSS;
      const U = view === "front" ? [0, 1, 0] : UP;
      const D = [A[1]! * U[2]! - A[2]! * U[1]!, A[2]! * U[0]! - A[0]! * U[2]!, A[0]! * U[1]! - A[1]! * U[0]!];
      const dot = (i: number, v: readonly number[]) => P[3 * i]! * v[0]! + P[3 * i + 1]! * v[1]! + P[3 * i + 2]! * v[2]!;
      const CELL = 0.00005;
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (const i of seat.rim) {
        x0 = Math.min(x0, dot(i, A));
        x1 = Math.max(x1, dot(i, A));
        y0 = Math.min(y0, dot(i, U));
        y1 = Math.max(y1, dot(i, U));
      }
      x0 -= 0.002;
      x1 += 0.002;
      y0 -= 0.002;
      y1 += 0.002;
      const w = Math.trunc((x1 - x0) / CELL);
      const h = Math.trunc((y1 - y0) / CELL);
      const X = new Float64Array(n);
      const Y = new Float64Array(n);
      const Z = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        X[i] = (dot(i, A) - x0) / CELL;
        Y[i] = (y1 - dot(i, U)) / CELL;
        Z[i] = dot(i, D);
      }
      const depth = new Float64Array(w * h).fill(-1e9);
      const shows = new Uint8Array(w * h);
      for (let t = 0; t < prim.indices.length; t += 3) {
        const a = prim.indices[t]!;
        const b = prim.indices[t + 1]!;
        const c = prim.indices[t + 2]!;
        const cx0 = Math.max(Math.floor(Math.min(X[a]!, X[b]!, X[c]!)), 0);
        const cx1 = Math.min(Math.ceil(Math.max(X[a]!, X[b]!, X[c]!)), w - 1);
        const cy0 = Math.max(Math.floor(Math.min(Y[a]!, Y[b]!, Y[c]!)), 0);
        const cy1 = Math.min(Math.ceil(Math.max(Y[a]!, Y[b]!, Y[c]!)), h - 1);
        if (cx0 > cx1 || cy0 > cy1) continue;
        const den = (Y[b]! - Y[c]!) * (X[a]! - X[c]!) + (X[c]! - X[b]!) * (Y[a]! - Y[c]!);
        if (Math.abs(den) < 1e-12) continue;
        const kind = kindOf(a, b, c);
        for (let gy = cy0; gy <= cy1; gy++)
          for (let gx = cx0; gx <= cx1; gx++) {
            const px = gx + 0.5;
            const py = gy + 0.5;
            const la = ((Y[b]! - Y[c]!) * (px - X[c]!) + (X[c]! - X[b]!) * (py - Y[c]!)) / den;
            const lb = ((Y[c]! - Y[a]!) * (px - X[c]!) + (X[a]! - X[c]!) * (py - Y[c]!)) / den;
            const lc = 1 - la - lb;
            if (la < 0 || lb < 0 || lc < 0) continue;
            const z = la * Z[a]! + lb * Z[b]! + lc * Z[c]!;
            if (z > depth[gy * w + gx]!) {
              depth[gy * w + gx] = z;
              shows[gy * w + gx] = kind;
            }
          }
      }
      const cells: Record<string, number> = {};
      for (const name of NAMES) cells[name] = 0;
      const column = new Int32Array(w);
      for (let k = 0; k < w * h; k++) {
        cells[NAMES[shows[k]!]!]!++;
        if (shows[k]! >= 3 && shows[k]! <= 6) column[k % w]!++;
      }
      let columns = 0;
      let tallest = 0;
      let first = -1;
      let last = -1;
      for (let gx = 0; gx < w; gx++)
        if (column[gx]! > 0) {
          columns++;
          tallest = Math.max(tallest, column[gx]!);
          if (first < 0) first = gx;
          last = gx;
        }
      return { cells, light: cells["the upper teeth"]! + cells["the lower teeth"]! + cells["the gums"]! + cells["the tongue"]!, columns, tallestMm: tallest * CELL * 1000, fromMm: first < 0 ? null : (x0 + first * CELL) * 1000, toMm: last < 0 ? null : (x0 + (last + 1) * CELL) * 1000, wide: w, high: h };
    };

    it.skipIf(!there)("at rest none of the mouth's light parts shows between the lips: 0 cells of a tooth, the gums or the tongue, with no weight and in his resting face, from the front and from the proofs' eye (lead's B4554 (2))", () => {
      const light: Record<string, number> = {};
      for (const [said, face] of [["his resting face", FACES.rest!], ["no weight at all", {}]] as const)
        for (const view of ["front", "proofs"] as const) {
          const read = mouthPartsBetweenTheLips(face, view);
          if (!read) return;
          const c = read.cells;
          console.log(
            `faces: Vince's ${tier} head, ${said}, from the ${view === "front" ? "front" : "proofs' eye"}, ${read.wide} by ${read.high} cells of 0.05 mm round the lips' rim: ` +
              `the upper teeth ${c["the upper teeth"]}, the lower teeth ${c["the lower teeth"]}, the gums ${c["the gums"]}, the tongue ${c["the tongue"]} cells` +
              (read.columns ? ` in ${read.columns} columns from ${read.fromMm!.toFixed(2)} to ${read.toMm!.toFixed(2)} mm across, the tallest ${read.tallestMm.toFixed(2)} mm` : "") +
              `; not asked: the lining ${c["the lining"]}, the skin behind the lips ${c["the skin behind the lips"]}, nothing ${c["nothing"]}`,
          );
          light[`${said}, ${view === "front" ? "the front" : "the proofs' eye"}`] = read.light;
        }
      expect(light).toEqual({ "his resting face, the front": 0, "his resting face, the proofs' eye": 0, "no weight at all, the front": 0, "no weight at all, the proofs' eye": 0 });
    });

    // A mend of one shape may not move another unseen (lead's B1855 (4)(a)). The corner mend of d561c55a was a mend of jawOpen;
    // it also moved the skin behind the lips in mouthLowerDownLeft/Right and mouthUpperUpLeft/Right, by up to 11.65 mm on film,
    // and no row said so. pipeline/heads/vince/tripo/shape_pins.json holds, for the pair before, every shape's moves point by
    // point (showing and hidden) as a sha256, and the names of the shapes the mend names. Asked of a head built by fit_head.py.
    it.skipIf(!there)("every shape but the ones the mend names moves every point, showing and hidden, as the pair before moved it (lead's B1855 (4)(a))", () => {
      const bytes = readFileSync(file);
      const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
      const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as { asset: { generator?: string }; meshes?: { extras?: { mouthInside?: { by?: string; points?: number; triangles?: number } } }[] };
      if (!(json.asset.generator ?? "").endsWith("fit_head.py")) return;
      const pins = JSON.parse(readFileSync("pipeline/heads/vince/tripo/shape_pins.json", "utf8")) as { pairBefore: string; theMendNames: string[] } & Record<"film" | "rough", { points: number; shapes: Record<string, string> }>;
      const { prim, numbers } = open();
      const moved: string[] = [];
      const gone: string[] = [];
      // A mouth fitted over the head (lead's B4483 (2)(a)). The mouth's builder's fit (pipeline/mouth/fit_mouth.py) takes the
      // head's own teeth, gums, tongue and hollow out with some skin behind the lips, lays its piece in and marks the head's
      // mesh with extras.mouthInside; the points left are renumbered, so a sha256 over the points in their order can be asked
      // of no such file. The same question is asked point by point: pipeline/heads/vince/tripo/shape_pins.points.json
      // (shape_pins_points.py) holds, for every pinned point of the pair the mouth is fitted over, its rest place and a short
      // sha256 of its moves in every shape the mend does not name, and that tool wrote it only after each of those shapes
      // read shape_pins.json's sha256 on that pair. A point of the fitted file is held when a pinned point stands within
      // 0.01 mm of it at rest. Asked: every held point that is not of the mouth's piece (the file's parts teeth_upper,
      // teeth_lower, tongue, gums, mouth_interior) moves, in every shape the mend does not name, as a pinned point at its
      // place moves; no point of the skin, the hair or the brow stands where no pinned point stands (a skin point moved at
      // rest is a point whose moves can be laid against none); the piece's points are as many as its mark says; no shape of
      // the pair before is gone. The counts taken out and laid in are printed beside the pin. No bar is moved: a file without
      // the mark is read as before, below.
      const mark = (json.meshes ?? []).map((m) => m.extras?.mouthInside).find((m) => m);
      if (mark) {
        const pp = JSON.parse(readFileSync("pipeline/heads/vince/tripo/shape_pins.points.json", "utf8")) as { pairOf: string; shapePinsSha256: string; withinM: number; shapes: string[] } & Record<"film" | "rough", { points: number; rest: string; moves: string }>;
        expect(pp.shapePinsSha256, "shape_pins.points.json is written from the shape_pins.json of this tree").toBe(createHash("sha256").update(readFileSync("pipeline/heads/vince/tripo/shape_pins.json")).digest("hex"));
        expect(pp.shapes, "the shapes of shape_pins.points.json are the pin's that the mend does not name").toEqual(Object.keys(pins[tier].shapes).filter((name) => !pins.theMendNames.includes(name)));
        expect(pp[tier].points, "the points of shape_pins.points.json are the pin's").toBe(pins[tier].points);
        for (const name of Object.keys(pins[tier].shapes)) if (!prim.shapes.get(name)) gone.push(name);
        expect(gone, "shapes of the pair before that this file does not carry").toEqual([]);
        const restBytes = Buffer.from(pp[tier].rest, "base64");
        const rest = new Float32Array(restBytes.buffer.slice(restBytes.byteOffset, restBytes.byteOffset + restBytes.byteLength));
        const short = Buffer.from(pp[tier].moves, "base64").toString("hex");
        const N = pp[tier].points;
        const CELL = 4 * pp.withinM;
        const cells = new Map<string, number[]>();
        const cellOf = (x: number, y: number, z: number) => `${x},${y},${z}`;
        for (let j = 0; j < N; j++) {
          const k = cellOf(Math.floor(rest[3 * j]! / CELL), Math.floor(rest[3 * j + 1]! / CELL), Math.floor(rest[3 * j + 2]! / CELL));
          (cells.get(k) ?? cells.set(k, []).get(k)!).push(j);
        }
        const P = prim.positions;
        const pinnedAt = (i: number): number[] => {
          const out: number[] = [];
          const cx = Math.floor(P[3 * i]! / CELL), cy = Math.floor(P[3 * i + 1]! / CELL), cz = Math.floor(P[3 * i + 2]! / CELL);
          for (let x = cx - 1; x <= cx + 1; x++) for (let y = cy - 1; y <= cy + 1; y++) for (let z = cz - 1; z <= cz + 1; z++)
            for (const j of cells.get(cellOf(x, y, z)) ?? []) if (Math.hypot(P[3 * i]! - rest[3 * j]!, P[3 * i + 1]! - rest[3 * j + 1]!, P[3 * i + 2]! - rest[3 * j + 2]!) <= pp.withinM) out.push(j);
          return out;
        };
        const unnamed = pp.shapes.map((name) => prim.shapes.get(name)!);
        const one = new Float32Array(3 * unnamed.length);
        const movesOf = (i: number): string => {
          unnamed.forEach((d, s) => { one[3 * s] = d[3 * i]! + 0; one[3 * s + 1] = d[3 * i + 1]! + 0; one[3 * s + 2] = d[3 * i + 2]! + 0; });
          return createHash("sha256").update(new Uint8Array(one.buffer)).digest("hex").slice(0, 16);
        };
        const part = prim.partOfPoint!;
        const piece = new Set([numbers.teeth_upper, numbers.teeth_lower, numbers.tongue, numbers.gums, numbers.mouth_interior]);
        const n = P.length / 3;
        const heldPin = new Uint8Array(N);
        const otherwise: number[] = [];
        const noPlace: number[] = [];
        let held = 0, pieceIn = 0, pieceAtAPin = 0, pieceAtAPinAlike = 0, piecePoints = 0;
        for (let i = 0; i < n; i++) {
          const at = pinnedAt(i);
          for (const j of at) heldPin[j] = 1;
          const ofPiece = piece.has(part[i]!);
          if (ofPiece) piecePoints++;
          const alike = at.length > 0 && (() => { const m = movesOf(i); return at.some((j) => short.slice(16 * j, 16 * j + 16) === m); })();
          if (ofPiece) {
            if (at.length) { pieceAtAPin++; if (alike) pieceAtAPinAlike++; } else pieceIn++;
          } else if (!at.length) noPlace.push(i);
          else { held++; if (!alike) otherwise.push(i); }
        }
        const out = N - heldPin.reduce((a, b) => a + b, 0);
        console.log(
          `faces: Vince's ${tier} head, a mouth fitted over the pair of ${pp.pairOf.slice(0, 8)} (mark: ${mark.by ?? "no maker named"}, ${mark.points} points, ${mark.triangles} triangles): ${n} points against the pin's ${N}; ` +
            `of the pin's points taken out ${out} (no point of the file within 0.01 mm at rest); points of the skin, hair and brow held at a pinned point's place ${held}, of them moving otherwise than a pinned point there in a shape the mend does not name ${otherwise.length}; ` +
            `points of the skin, hair or brow where no pinned point stands ${noPlace.length}${noPlace.length ? ` (${noPlace.slice(0, 40).join(", ")})` : ""}; ` +
            `the mouth's piece ${piecePoints} points, laid in where no pinned point stands ${pieceIn}, at a pinned point's place ${pieceAtAPin} (${pieceAtAPinAlike} of them moving as it); the mend names ${pins.theMendNames.join(", ") || "no shape"}`,
        );
        expect(piecePoints, "points of the mouth's piece, as many as its mark says").toBe(mark.points);
        expect(otherwise, `held points of the skin, hair and brow that move otherwise than on the pair of ${pins.pairBefore.slice(0, 8)} in a shape the mend does not name`).toEqual([]);
        expect(noPlace, "points of the skin, hair or brow that stand where no pinned point stands within 0.01 mm at rest").toEqual([]);
        return;
      }
      for (const [name, was] of Object.entries(pins[tier].shapes)) {
        const now = prim.shapes.get(name);
        if (!now) { gone.push(name); continue; }
        const sum = createHash("sha256").update(new Uint8Array(now.buffer, now.byteOffset, Math.min(now.byteLength, 12 * pins[tier].points))).digest("hex");
        if (sum !== was && !pins.theMendNames.includes(name)) moved.push(name);
      }
      console.log(`faces: Vince's ${tier} head against the pair of ${pins.pairBefore.slice(0, 8)}: the mend names ${pins.theMendNames.join(", ") || "no shape"}; shapes that move a point otherwise and are not named: ${moved.length ? moved.join(", ") : "none"}`);
      // Points past the pair before's count (the hair's builder's hairline step lays 39 rows of hair anew in texels and adds a
      // copy of a point where a row takes texels of its own; lead's B1889 (3)): the pinned points keep their numbers and their
      // moves are read as before; each added point must stand at a pinned point's place at rest and move as that point moves
      // in every shape, so that no point of the head moves otherwise than the pair before moved it.
      const n = prim.positions.length / 3;
      expect(n, "points of the head's draw, not under the pair before's").toBeGreaterThanOrEqual(pins[tier].points);
      const at = new Map<string, number[]>();
      const key = (i: number) => `${prim.positions[3 * i]},${prim.positions[3 * i + 1]},${prim.positions[3 * i + 2]}`;
      for (let i = 0; i < pins[tier].points; i++) (at.get(key(i)) ?? at.set(key(i), []).get(key(i))!).push(i);
      const movesAs = (i: number, j: number) => [...prim.shapes.values()].every((d) => d[3 * i] === d[3 * j] && d[3 * i + 1] === d[3 * j + 1] && d[3 * i + 2] === d[3 * j + 2]);
      const noTwin: number[] = [];
      for (let i = pins[tier].points; i < n; i++) if (!(at.get(key(i)) ?? []).some((j) => movesAs(i, j))) noTwin.push(i);
      if (n > pins[tier].points) console.log(`faces: Vince's ${tier} head holds ${n - pins[tier].points} points past the pair before's ${pins[tier].points}; of them not a copy of a pinned point in place and in every shape's move: ${noTwin.length}`);
      // The points file is this pair's own (lead's B5221 (3)). shape_pins.points.json holds the rest places that a fitted
      // mouth's file is laid against, above. On Dec 9 it was placed beside a film whose lips had been moved at rest and was
      // not written again: a mouth fitted over that film then had 27 skin points where no pinned point stood, and no row of
      // the head without a mouth said so, because this part never opened the points file. Asked here, of the head without a
      // mouth: the points file's points are the pin's, and every pinned point of this file stands within the points file's
      // own withinM of its rest place there. Red here means the pin files were not written again after a rest place moved:
      // run shape_pins.py and shape_pins_points.py over the pair. The bar is the points file's own number.
      const pp = JSON.parse(readFileSync("pipeline/heads/vince/tripo/shape_pins.points.json", "utf8")) as { pairOf: string; withinM: number } & Record<"film" | "rough", { points: number; rest: string }>;
      const restBytes = Buffer.from(pp[tier].rest, "base64");
      const rest = new Float32Array(restBytes.buffer.slice(restBytes.byteOffset, restBytes.byteOffset + restBytes.byteLength));
      const notThere: number[] = [];
      let farthest = 0;
      for (let j = 0; j < Math.min(pp[tier].points, n); j++) {
        const d = Math.hypot(prim.positions[3 * j]! - rest[3 * j]!, prim.positions[3 * j + 1]! - rest[3 * j + 1]!, prim.positions[3 * j + 2]! - rest[3 * j + 2]!);
        if (d > farthest) farthest = d;
        if (!(d <= pp.withinM)) notThere.push(j);
      }
      console.log(
        `faces: Vince's ${tier} head against the rest places of shape_pins.points.json (written from the pair of ${pp.pairOf.slice(0, 8)}): ${pp[tier].points} pinned points; ` +
          `standing over ${(pp.withinM * 1000).toFixed(2)} mm from their place there: ${notThere.length}${notThere.length ? ` (${notThere.slice(0, 40).join(", ")})` : ""}; the farthest ${(farthest * 1000).toFixed(4)} mm`,
      );
      expect(noTwin, "added points that are not a copy of a pinned point in place and in every shape's move").toEqual([]);
      expect(gone, "shapes of the pair before that this file does not carry").toEqual([]);
      expect(moved, `shapes the mend does not name that move a point otherwise than on the pair of ${pins.pairBefore.slice(0, 8)}`).toEqual([]);
      expect(pp[tier].points, "the points of shape_pins.points.json are the pin's").toBe(pins[tier].points);
      expect(notThere, `pinned points of this file that do not stand within ${(pp.withinM * 1000).toFixed(2)} mm of their rest place in shape_pins.points.json (the pin files are written again whenever a rest place moves)`).toEqual([]);
    });

    // The lower lip's lower edge at the laugh (lead's B4166 (4), B4193 (2)). Two readers on sheet m297 and the builder on the
    // placed pair see the lip's lower edge and its fall to the chin in flat patches with straight breaks. The 68 shapes carry
    // places only, so the page lights the laugh's surface with the rest's stored normals (print:
    // pipeline/heads/vince/tripo/scratch/lower_edge_normals.py, which this reads as). The laugh is laid with the weights the
    // page laid at the laugh's still (pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json). The lower lip's line is
    // the edge of the skin the file names behind the lips (extras.skinBehindTheLips) on the side jawOpen takes down by more
    // than 8 mm; the band is the showing skin within 30 mm of the middle whose rest place lies from 0 to 10 mm under that line.
    // Row A: two triangles of the band that share a side and meet at over 90 degrees are a fold, the surface turned back on
    //   itself (the lead's bar, B4193 (2); film's own reading of 55.8 is no ground for a lower one). Beside it, without a bar,
    //   the count of sides over 20 and over 60 degrees at rest and at the laugh.
    // Row B: a stored normal of the band more than 20 degrees off the laugh's own surface. The 20 is the builder's bar, taken by
    //   the lead in B4193 (2) before any trial was drawn; it is not moved after a trial.
    // NOT MET by name as placed: row A on rough (173.2 degrees between triangles 4022 and 4023), row B on film (25 points) and
    // on rough (5 points). Each is an expected failure on a head built by fit_head.py until a pair meets it.
    const underTheLowerLine = () => {
      const { glb, prim, numbers } = open();
      const named = glb.parts.get("head")!.extras.skinBehindTheLips as number[] | undefined;
      if (!named) return null;
      const still = JSON.parse(readFileSync("pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json", "utf8")) as { shapes: Record<string, number> };
      const P = prim.positions;
      const Q = posed(prim, still.shapes);
      const n = P.length / 3;
      const part = prim.partOfPoint!;
      const tri = prim.indices;
      const jaw = prim.shapes.get("jawOpen")!;
      const skin = (i: number) => part[i] === numbers.skin;
      const grp = new Int32Array(n);
      const first = new Map<string, number>();
      for (let i = 0; i < n; i++) {
        grp[i] = i;
        if (!skin(i)) continue;
        const key = `${Math.round(P[3 * i]! * 1e6)},${Math.round(P[3 * i + 1]! * 1e6)},${Math.round(P[3 * i + 2]! * 1e6)}`;
        const was = first.get(key);
        if (was === undefined) first.set(key, i);
        else grp[i] = was;
      }
      const behindPlace = new Uint8Array(n);
      for (const i of named) if (skin(i)) behindPlace[grp[i]!] = 1;
      const line = new Uint8Array(n);
      for (let t = 0; t < tri.length; t += 3) {
        const c = [tri[t]!, tri[t + 1]!, tri[t + 2]!];
        if (!c.every(skin)) continue;
        const b = c.map((i) => behindPlace[grp[i]!]!);
        if (b[0]! + b[1]! + b[2]! === 0 || b[0]! + b[1]! + b[2]! === 3) continue;
        for (const i of c) if (behindPlace[grp[i]!]) line[grp[i]!] = 1;
      }
      const lower: number[] = [];
      for (let i = 0; i < n; i++) if (line[i] && jaw[3 * i + 1]! < -0.008) lower.push(i);
      const inBand = new Uint8Array(n);
      const band: number[] = [];
      for (let i = 0; i < n; i++) {
        if (!skin(i) || behindPlace[grp[i]!] || line[i] || Math.abs(P[3 * i]!) > 0.03 || !(P[3 * i + 2]! > 0.02)) continue;
        let lineY = Infinity;
        let nearest = Infinity;
        let nearestY = 0;
        for (const j of lower) {
          const dx = Math.abs(P[3 * j]! - P[3 * i]!);
          if (dx < 0.003) lineY = Math.min(lineY, P[3 * j + 1]!);
          if (dx < nearest) { nearest = dx; nearestY = P[3 * j + 1]!; }
        }
        const under = (lineY === Infinity ? nearestY : lineY) - P[3 * i + 1]!;
        if (under >= 0 && under < 0.01) { inBand[i] = 1; band.push(i); }
      }
      const cross = (X: Float32Array, a: number, b: number, c: number): [number, number, number] => {
        const ux = X[3 * b]! - X[3 * a]!, uy = X[3 * b + 1]! - X[3 * a + 1]!, uz = X[3 * b + 2]! - X[3 * a + 2]!;
        const vx = X[3 * c]! - X[3 * a]!, vy = X[3 * c + 1]! - X[3 * a + 1]!, vz = X[3 * c + 2]! - X[3 * a + 2]!;
        return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      };
      const between = (a: readonly number[], b: readonly number[]): number => {
        const la = Math.max(Math.hypot(a[0]!, a[1]!, a[2]!), 1e-12), lb = Math.max(Math.hypot(b[0]!, b[1]!, b[2]!), 1e-12);
        return (Math.acos(Math.max(-1, Math.min(1, (a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!) / (la * lb)))) * 180) / Math.PI;
      };
      // the sides two triangles of the band share
      const sides = new Map<string, number[]>();
      for (let t = 0; t < tri.length; t += 3) {
        if (!inBand[tri[t]!] || !inBand[tri[t + 1]!] || !inBand[tri[t + 2]!]) continue;
        const g = [grp[tri[t]!]!, grp[tri[t + 1]!]!, grp[tri[t + 2]!]!];
        for (const [i, j] of [[0, 1], [1, 2], [2, 0]] as const) {
          const key = `${Math.min(g[i]!, g[j]!)},${Math.max(g[i]!, g[j]!)}`;
          (sides.get(key) ?? sides.set(key, []).get(key)!).push(t / 3);
        }
      }
      const atRest: number[] = [];
      const atTheLaugh: number[] = [];
      let worst = { deg: 0, a: -1, b: -1 };
      for (const pair of sides.values()) {
        if (pair.length !== 2) continue;
        const [a, b] = pair as [number, number];
        const face = (X: Float32Array, t: number) => cross(X, tri[3 * t]!, tri[3 * t + 1]!, tri[3 * t + 2]!);
        atRest.push(between(face(P, a), face(P, b)));
        const deg = between(face(Q, a), face(Q, b));
        atTheLaugh.push(deg);
        if (deg > worst.deg) worst = { deg, a, b };
      }
      // the laugh's own normal at every place: the triangles' own, summed by area
      const own = new Float64Array(3 * n);
      for (let t = 0; t < tri.length; t += 3) {
        const f = cross(Q, tri[t]!, tri[t + 1]!, tri[t + 2]!);
        for (let k = 0; k < 3; k++) {
          const g = grp[tri[t + k]!]!;
          own[3 * g] += f[0]; own[3 * g + 1] += f[1]; own[3 * g + 2] += f[2];
        }
      }
      const bytes = readFileSync(file);
      const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
      type Gltf = { nodes: { name?: string; mesh?: number }[]; meshes: { primitives: { attributes: Record<string, number> }[] }[]; accessors: { bufferView: number; byteOffset?: number; count: number }[]; bufferViews: { byteOffset?: number; byteStride?: number }[] };
      const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as Gltf;
      const acc = json.accessors[json.meshes[json.nodes.find((x) => x.name === "head")!.mesh!]!.primitives[0]!.attributes.NORMAL!]!;
      const bv = json.bufferViews[acc.bufferView]!;
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const at = 20 + jsonLength + 8 + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      const stride = bv.byteStride ?? 12;
      const off: number[] = [];
      for (const i of band) {
        const g = grp[i]!;
        off.push(between([view.getFloat32(at + i * stride, true), view.getFloat32(at + i * stride + 4, true), view.getFloat32(at + i * stride + 8, true)], [own[3 * g]!, own[3 * g + 1]!, own[3 * g + 2]!]));
      }
      const over = (v: readonly number[], d: number) => v.filter((x) => x > d).length;
      return { points: band.length, sides: atRest.length, atRest, atTheLaugh, worst, off, over, normals: acc.count };
    };

    const builtByFit = there && generatorOf(file).endsWith("fit_head.py");
    const foldRow = builtByFit && tier === "rough" ? it.fails : it.skipIf(!there);
    foldRow("at the laugh's still, no two triangles of the skin within 10 mm under the lower lip's line meet at over 90 degrees: the surface does not fold back on itself (lead's B4193 (2), row A)", () => {
      const read = underTheLowerLine();
      if (!read) return;
      const { atRest, atTheLaugh, worst, over } = read;
      console.log(`faces: Vince's ${tier} head, the skin within 10 mm under the lower lip's line: ${read.points} points, ${read.sides} sides two of its triangles share; sides over 20 degrees: ${over(atRest, 20)} at rest, ${over(atTheLaugh, 20)} at the laugh; over 60 degrees: ${over(atRest, 60)} at rest, ${over(atTheLaugh, 60)} at the laugh; over 90 degrees: ${over(atRest, 90)} at rest, ${over(atTheLaugh, 90)} at the laugh; the greatest at the laugh ${worst.deg.toFixed(1)} degrees, between triangles ${worst.a} and ${worst.b}`);
      expect(read.sides, "sides read").toBeGreaterThan(20);
      expect(over(atTheLaugh, 90), `sides at which two triangles meet at over 90 degrees at the laugh; the greatest is ${worst.deg.toFixed(1)} degrees between triangles ${worst.a} and ${worst.b}`).toBe(0);
    });

    const normalRow = builtByFit ? it.fails : it.skipIf(!there);
    normalRow("at the laugh's still, every stored normal of the skin within 10 mm under the lower lip's line stands within 20 degrees of the laugh's own surface (lead's B4193 (2), row B: the builder's bar, taken by the lead before any trial was drawn; it is not moved after a trial)", () => {
      const read = underTheLowerLine();
      if (!read) return;
      const { off, over } = read;
      const sorted = [...off].sort((a, b) => a - b);
      console.log(`faces: Vince's ${tier} head, the skin within 10 mm under the lower lip's line: ${read.points} points; stored normal against the laugh's own surface: median ${(sorted[Math.floor(sorted.length / 2)] ?? 0).toFixed(1)} degrees, over 10 degrees at ${over(off, 10)} points, over 20 at ${over(off, 20)}, greatest ${(sorted[sorted.length - 1] ?? 0).toFixed(1)}`);
      expect(read.normals, "a stored normal a point").toBe(open().prim.positions.length / 3);
      expect(read.points, "points read").toBeGreaterThan(20);
      expect(over(off, 20), "stored normals of the band more than 20 degrees off the laugh's own surface").toBe(0);
    });

    // A head with a mouth fitted over it (lead's B4483 (2)(b); mark: the head's mesh extras.mouthInside, by
    // pipeline/mouth/fit_mouth.py). The count finds the piece's teeth and tongue as it finds the head's own, by the file's
    // part numbers point by point (read on the first mouth's trial VT67 and VT66: 804 upper, 804 lower, 122 tongue on film;
    // 154, 154, 62 on rough), so it was not blind to them. What reads 0 there is the push: the piece's hollow lies further
    // under its lower teeth than the head's own did, and 6 mm down does not take them through its floor (points through,
    // film and rough: at 6 mm 0 and 0; at 10 mm 0 and 2; at 15 mm 106 and 21; at 20 mm 249 and 41; at 30 mm 576 and 116).
    // On a file with the mark the push is 20 mm; the reading at 6 mm is printed beside it. The bar stays: over 10 points
    // deeper than 0.2 mm. A file without the mark is pushed 6 mm as before.
    it.skipIf(!there)("the count has its eyes open: lower teeth pushed 6 mm down through the floor of the mouth are counted", () => {
      const { prim, numbers } = open();
      const part = prim.partOfPoint!;
      const pushed = (m: number) =>
        through(prim, numbers, FACES.rest ?? {}, (P, hard) => {
          for (const i of hard) if (part[i] === numbers.teeth_lower) P[i * 3 + 1]! -= m;
        });
      const bytes = readFileSync(file);
      const jsonLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(12, true);
      const meshes = (JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as { meshes?: { extras?: { mouthInside?: { points?: number } } }[] }).meshes ?? [];
      const mark = meshes.map((m) => m.extras?.mouthInside).find((m) => m);
      const at6 = pushed(0.006);
      const depths = mark ? pushed(0.02) : at6;
      const deeper = (d: number[]) => d.filter((x) => x > DEEPER_THAN_M).length;
      if (mark) {
        const { hard } = softAndHard(prim, numbers);
        const of = (n: number | undefined) => hard.filter((i) => part[i] === n).length;
        console.log(`faces: Vince's ${tier} head, a mouth fitted over it (its mark says ${mark.points} points): the count's hard points, one of each place: ${of(numbers.teeth_upper)} of the upper teeth, ${of(numbers.teeth_lower)} of the lower teeth, ${of(numbers.tongue)} of the tongue; lower teeth pushed 6 mm down on purpose: ${at6.length} points through, ${deeper(at6)} deeper than 0.2 mm; pushed 20 mm down, through the floor of the piece's hollow: ${depths.length} points through, ${deeper(depths)} deeper than 0.2 mm`);
        expect(of(numbers.teeth_lower), "lower teeth of the mouth's piece the count finds").toBeGreaterThan(10);
      } else console.log(`faces: Vince's ${tier} head, lower teeth pushed 6 mm down on purpose: ${depths.length} points through, ${deeper(depths)} deeper than 0.2 mm`);
      expect(deeper(depths)).toBeGreaterThan(10);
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
      it.skipIf(!there)("the 40 front rows of the rough hairline hold 4 texels a square millimetre or more at the middle, in the one colour picture (lead's B1696 (3))", async () => {
        // The triangles are the ones the hair's builder named (draw `head`, counted from 0), kept in tripo.json with the
        // place of each one's middle, so a changed net fails here and does not read other triangles.
        const rows = (JSON.parse(readFileSync("pipeline/heads/vince/tripo/tripo.json", "utf8")) as { hairlineRows: { rough: { triangles: number[]; placesMm: number[][]; withinMm: number; texelsAMm2: number } } }).hairlineRows.rough;
        expect(rows.triangles.length).toBe(40);
        const head = (await loaded(file)).find((m) => nodeOf(m) === "head")!;
        const P = head.geometry.getAttribute("position");
        const UV = head.geometry.getAttribute("uv");
        const I = head.geometry.index!;
        // the colour picture's own width and height, from its bytes (a JPEG's frame header)
        const bytes = readFileSync(file);
        const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const jsonLength = dv.getUint32(12, true);
        const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as {
          materials: { name: string; pbrMetallicRoughness: { baseColorTexture: { index: number } } }[];
          textures: { source: number }[];
          images: { bufferView: number; mimeType: string }[];
          bufferViews: { byteOffset?: number; byteLength: number }[];
        };
        const image = json.images[json.textures[json.materials.find((m) => m.name === "clay_head")!.pbrMetallicRoughness.baseColorTexture.index]!.source]!;
        expect(image.mimeType).toBe("image/jpeg");
        const view = json.bufferViews[image.bufferView]!;
        const at0 = 20 + jsonLength + 8 + (view.byteOffset ?? 0);
        let wide = 0;
        let high = 0;
        for (let at = at0 + 2; at < at0 + view.byteLength; ) {
          const marker = dv.getUint16(at);
          const length = dv.getUint16(at + 2);
          if (marker >= 0xffc0 && marker <= 0xffcf && marker !== 0xffc4 && marker !== 0xffc8 && marker !== 0xffcc) {
            high = dv.getUint16(at + 5);
            wide = dv.getUint16(at + 7);
            break;
          }
          at += 2 + length;
        }
        expect(wide).toBeGreaterThan(0);
        expect(Math.max(wide, high)).toBeLessThanOrEqual(1024);
        const density: number[] = [];
        let furthest = 0;
        rows.triangles.forEach((t, k) => {
          const c = [0, 1, 2].map((j) => I.getX(3 * t + j));
          const p = c.map((i) => [P.getX(i), P.getY(i), P.getZ(i)]);
          const q = c.map((i) => [UV.getX(i) * wide, UV.getY(i) * high]);
          const mid = [0, 1, 2].map((j) => ((p[0]![j]! + p[1]![j]! + p[2]![j]!) / 3) * 1000);
          furthest = Math.max(furthest, Math.hypot(mid[0]! - rows.placesMm[k]![0]!, mid[1]! - rows.placesMm[k]![1]!, mid[2]! - rows.placesMm[k]![2]!));
          const e1 = [0, 1, 2].map((j) => (p[1]![j]! - p[0]![j]!) * 1000);
          const e2 = [0, 1, 2].map((j) => (p[2]![j]! - p[0]![j]!) * 1000);
          const mm2 = Math.hypot(e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!) / 2;
          const texels = Math.abs((q[1]![0]! - q[0]![0]!) * (q[2]![1]! - q[0]![1]!) - (q[2]![0]! - q[0]![0]!) * (q[1]![1]! - q[0]![1]!)) / 2;
          density.push(texels / mm2);
        });
        density.sort((x, y) => x - y);
        const middle = (density[19]! + density[20]!) / 2;
        console.log(`faces: Vince's rough head, the hairline's 40 rows: ${density[0]!.toFixed(2)} / ${middle.toFixed(2)} / ${density[39]!.toFixed(2)} texels a mm2 (least / middle / most) in a colour picture of ${wide} x ${high}; the furthest row lies ${furthest.toFixed(2)} mm from its named place; ${P.count} points in the head's draw`);
        expect(furthest, "the rows lie where tripo.json names them").toBeLessThan(rows.withinMm);
        expect(middle, "texels a mm2 at the middle of the 40 rows").toBeGreaterThanOrEqual(rows.texelsAMm2);
      });

    it.skipIf(!there)("a copy of a skin point moves with its point in every shape: no two skin points with one place and one normal at rest part by over 0.01 mm at weight 1 (lead's B1069)", () => {
      // Copies of a point stand along the unwrapping's seams and, since the unwrapping step, in the triangles that take no
      // room in the picture. A copy has its point's place and its point's normal (the two sides of the mouth's slit stand
      // in one place too, with normals that differ, and are two points). Where a copy leaves its point in a shape the
      // skin is torn along that edge, which the builder's own count of torn edges, read along triangles' sides, misses.
      const bytes = readFileSync(file);
      const whole = readGlb(new Uint8Array(bytes)).parts.get("head")!;
      const prim = whole.primitives[0]!;
      const numbers = whole.extras.partNumbers as Numbers;
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const jsonLength = view.getUint32(12, true);
      type Gltf = { nodes: { name?: string; mesh?: number }[]; meshes: { primitives: { attributes: Record<string, number> }[] }[]; accessors: { bufferView: number; byteOffset?: number; count: number }[]; bufferViews: { byteOffset?: number; byteStride?: number }[] };
      const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as Gltf;
      const acc = json.accessors[json.meshes[json.nodes.find((x) => x.name === "head")!.mesh!]!.primitives[0]!.attributes.NORMAL!]!;
      const bv = json.bufferViews[acc.bufferView]!;
      const at = 20 + jsonLength + 8 + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      const stride = bv.byteStride ?? 12;
      const P = prim.positions;
      const n = P.length / 3;
      expect(acc.count).toBe(n);
      const firstAt = new Map<string, number>();
      const pointOf: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        if (prim.partOfPoint![i] !== numbers.skin) continue;
        const key = [0, 1, 2].map((c) => Math.round(P[3 * i + c]! * 1e7)).concat([0, 1, 2].map((c) => Math.round(view.getFloat32(at + i * stride + 4 * c, true) * 1e4))).join(",");
        const f = firstAt.get(key);
        if (f === undefined) firstAt.set(key, i);
        else pointOf.push([i, f]);
      }
      const parted: Record<string, { copies: number; mostMm: number }> = {};
      for (const [name, D] of prim.shapes) {
        let copies = 0;
        let most = 0;
        for (const [i, f] of pointOf) {
          const d = Math.hypot(D[3 * i]! - D[3 * f]!, D[3 * i + 1]! - D[3 * f + 1]!, D[3 * i + 2]! - D[3 * f + 2]!);
          if (d > 0.00001) copies += 1;
          most = Math.max(most, d);
        }
        if (copies) parted[name] = { copies, mostMm: Math.round(most * 100000) / 100 };
      }
      console.log(`faces: Vince's ${tier} head, ${pointOf.length} copies of skin points (one place, one normal at rest); shapes in which a copy parts from its point by over 0.01 mm at weight 1: ${JSON.stringify(parted)}`);
      expect(pointOf.length).toBeGreaterThan(100);
      expect(parted).toEqual({});
    });

    it.skipIf(!there)("no triangle of the head's draw covers over a thousandth of the colour picture, none that is not hair lies over the hair's texels, and no point lies at the picture's corner 0, 0 (lead's B1726 (2))", async () => {
      // The hair's builder's reader found triangles that are not hair whose unwrapping covers up to 0.45 of the picture and
      // lies over the hair's texels. Counted here on a grid of 1024 x 1024 over the picture (a cell is a triangle's when
      // its middle lies inside the triangle's unwrapping): the hair's cells are those of triangles whose three corners
      // are hair; then every other triangle's cells among them. A point at exactly 0, 0 is one the packing left out.
      const SHARE = 0.001;
      const N = 1024;
      const head = (await loaded(file)).find((m) => nodeOf(m) === "head")!;
      const UV = head.geometry.getAttribute("uv");
      const PART = head.geometry.getAttribute("_part") ?? head.geometry.getAttribute("_PART");
      expect(PART, "the head's draw names its parts point by point").toBeTruthy();
      const I = head.geometry.index!;
      const hairNumber = (readGlb(new Uint8Array(readFileSync(file))).parts.get("head")!.extras.partNumbers as Record<string, number>).hair!;
      const triangles = I.count / 3;
      const cellsOf = (t: number, each: (cell: number) => void): void => {
        const x = [0, 1, 2].map((j) => UV.getX(I.getX(3 * t + j)) * N);
        const y = [0, 1, 2].map((j) => UV.getY(I.getX(3 * t + j)) * N);
        const y0 = Math.max(0, Math.ceil(Math.min(...y) - 0.5));
        const y1 = Math.min(N - 1, Math.floor(Math.max(...y) - 0.5));
        for (let r = y0; r <= y1; r++) {
          const yc = r + 0.5;
          let lo = Infinity;
          let hi = -Infinity;
          for (let j = 0; j < 3; j++) {
            const k = (j + 1) % 3;
            if (y[j]! === y[k]! || yc < Math.min(y[j]!, y[k]!) || yc > Math.max(y[j]!, y[k]!)) continue;
            const xc = x[j]! + ((yc - y[j]!) / (y[k]! - y[j]!)) * (x[k]! - x[j]!);
            lo = Math.min(lo, xc);
            hi = Math.max(hi, xc);
          }
          for (let c = Math.max(0, Math.ceil(lo - 0.5 + 1e-9)); c <= Math.min(N - 1, Math.floor(hi - 0.5 - 1e-9)); c++) each(r * N + c);
        }
      };
      const shareOf = (t: number): number => {
        const q = [0, 1, 2].map((j) => [UV.getX(I.getX(3 * t + j)), UV.getY(I.getX(3 * t + j))]);
        return Math.abs((q[1]![0]! - q[0]![0]!) * (q[2]![1]! - q[0]![1]!) - (q[2]![0]! - q[0]![0]!) * (q[1]![1]! - q[0]![1]!)) / 2;
      };
      const isHair = (t: number): boolean => [0, 1, 2].every((j) => PART.getX(I.getX(3 * t + j)) === hairNumber);
      const hair = new Uint8Array(N * N);
      let hairTriangles = 0;
      for (let t = 0; t < triangles; t++)
        if (isHair(t) && shareOf(t) <= SHARE) {
          hairTriangles++;
          cellsOf(t, (cell) => (hair[cell] = 1));
        }
      expect(hairTriangles, "triangles of hair").toBeGreaterThan(100);
      let over = 0;
      let largest = 0;
      let notHairOverHair = 0;
      let cellsOverHair = 0;
      for (let t = 0; t < triangles; t++) {
        const share = shareOf(t);
        largest = Math.max(largest, share);
        if (share > SHARE) over++;
        if (isHair(t)) continue;
        let n = 0;
        cellsOf(t, (cell) => (n += hair[cell]!));
        if (n > 0) notHairOverHair++;
        cellsOverHair += n;
      }
      let atTheCorner = 0;
      for (let i = 0; i < UV.count; i++) if (UV.getX(i) === 0 && UV.getY(i) === 0) atTheCorner++;
      console.log(`faces: Vince's ${tier} head, the unwrapping of its draw: ${over} of ${triangles} triangles cover over ${SHARE} of the picture (the largest ${largest.toFixed(4)}); ${notHairOverHair} triangles that are not hair lie over the hair's cells (${cellsOverHair} cells of ${N * N}, counted once a triangle); ${atTheCorner} points lie at 0, 0`);
      expect({ over, notHairOverHair, atTheCorner }).toEqual({ over: 0, notHairOverHair: 0, atTheCorner: 0 });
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

// The eyeballs' stored normals (lead's B1986 (2)): every stored normal of a ball faces outward from the ball's node's own
// origin (the ball's middle: its points stand 28 mm from it), and the only places where two points of a ball share one
// place are the ring at the iris's rim, 24 a ball on rough and 32 on film (built so on purpose, a hard rim between the
// white and the wall that leads down to the iris's disc: each of its places holds two points whose normals differ).
// Asked of a head built by fit_head.py only (B987: the old head in public/assets/men stays as it is).
for (const tier of ["film", "rough"] as const) {
  const file = `${DIR}/vince-head.${tier}.glb`;
  describe(`Vince's ${tier} head, the eyeballs' stored normals (${file})`, () => {
    const there = existsSync(file);
    it.skipIf(!there)("every stored normal of a ball faces outward from its node's origin, and the only doubled places are the ring at the iris's rim", () => {
      if (!generatorOf(file).endsWith("fit_head.py")) return;
      const bytes = readFileSync(file);
      const glb = readGlb(new Uint8Array(bytes));
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const jsonLength = view.getUint32(12, true);
      type Gltf = { nodes: { name?: string; mesh?: number }[]; meshes: { primitives: { attributes: Record<string, number> }[] }[]; accessors: { bufferView: number; byteOffset?: number; count: number }[]; bufferViews: { byteOffset?: number; byteStride?: number }[] };
      const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as Gltf;
      const ring = tier === "film" ? 32 : 24;
      for (const name of ["eyeball_L", "eyeball_R"]) {
        const part = glb.parts.get(name)!;
        expect(part.primitives.length, `${name}: one draw`).toBe(1);
        const P = part.primitives[0]!.positions;
        const n = P.length / 3;
        const acc = json.accessors[json.meshes[json.nodes.find((x) => x.name === name)!.mesh!]!.primitives[0]!.attributes.NORMAL!]!;
        const bv = json.bufferViews[acc.bufferView]!;
        const at = 20 + jsonLength + 8 + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
        const stride = bv.byteStride ?? 12;
        expect(acc.count, `${name}: a normal a point`).toBe(n);
        let least = Infinity;
        let inward = 0;
        const places = new Map<string, number[]>();
        for (let i = 0; i < n; i++) {
          const x = P[3 * i]!, y = P[3 * i + 1]!, z = P[3 * i + 2]!;
          const r = Math.hypot(x, y, z);
          const d = (view.getFloat32(at + stride * i, true) * x + view.getFloat32(at + stride * i + 4, true) * y + view.getFloat32(at + stride * i + 8, true) * z) / r;
          if (d < least) least = d;
          if (!(d > 0)) inward++;
          const k = `${x.toFixed(6)},${y.toFixed(6)},${z.toFixed(6)}`;
          const list = places.get(k);
          if (list) list.push(i);
          else places.set(k, [i]);
        }
        const doubled = [...places.values()].filter((l) => l.length > 1);
        // The doubled places all stand on one ring: one angle, to a hundredth of a degree, from the axis fitted through them
        // (the plane through the places by least squares, n with n . p = 1 for every place p; the axis is n's direction).
        // Until f1f2fde5's pair the ring was asked about the ball's own +z. Lead's B2502 (2) turns each ball's node onto the
        // painted dark's middle and the cap's points back by the same, so +z stands off the ring's axis on purpose. Lead's
        // B3121 (3): the ring is asked about its own axis, and +z stands off that axis by the degrees the build writes
        // (fit_head.json, eyeballs.forwardOnTheDarkMiddle.<ball>.darkMiddleOffTheWallsAxisDeg; 0 where the build made no such
        // turn), to 0.01. fit_head.json is read beside the head files, else beside the pair in pipeline/heads/vince/tripo/built.
        let a00 = 0, a01 = 0, a02 = 0, a11 = 0, a12 = 0, a22 = 0, b0 = 0, b1 = 0, b2 = 0;
        for (const l of doubled) {
          const i = l[0]!;
          const x = P[3 * i]!, y = P[3 * i + 1]!, z = P[3 * i + 2]!;
          a00 += x * x; a01 += x * y; a02 += x * z; a11 += y * y; a12 += y * z; a22 += z * z; b0 += x; b1 += y; b2 += z;
        }
        const det = a00 * (a11 * a22 - a12 * a12) - a01 * (a01 * a22 - a12 * a02) + a02 * (a01 * a12 - a11 * a02);
        const nx = (b0 * (a11 * a22 - a12 * a12) - a01 * (b1 * a22 - a12 * b2) + a02 * (b1 * a12 - a11 * b2)) / det;
        const ny = (a00 * (b1 * a22 - a12 * b2) - b0 * (a01 * a22 - a12 * a02) + a02 * (a01 * b2 - b1 * a02)) / det;
        const nz = (a00 * (a11 * b2 - b1 * a12) - a01 * (a01 * b2 - b1 * a02) + b0 * (a01 * a12 - a11 * a02)) / det;
        const nl = Math.hypot(nx, ny, nz);
        const axis = [nx / nl, ny / nl, nz / nl] as const;
        const angles = doubled.map((l) => { const i = l[0]!; return (Math.acos((P[3 * i]! * axis[0] + P[3 * i + 1]! * axis[1] + P[3 * i + 2]! * axis[2]) / Math.hypot(P[3 * i]!, P[3 * i + 1]!, P[3 * i + 2]!)) * 180) / Math.PI; });
        const spread = angles.length ? Math.max(...angles) - Math.min(...angles) : 0;
        const off = (Math.acos(Math.min(1, axis[2])) * 180) / Math.PI;
        const record = [`${DIR}/fit_head.json`, "pipeline/heads/vince/tripo/built/fit_head.json"].find((f) => existsSync(f));
        const written = record ? (JSON.parse(readFileSync(record, "utf8")) as { tiers: Record<string, { written: { eyeballs: { forwardOnTheDarkMiddle?: Record<string, { darkMiddleOffTheWallsAxisDeg: number }> } } }> }).tiers[tier]!.written.eyeballs.forwardOnTheDarkMiddle?.[name]?.darkMiddleOffTheWallsAxisDeg ?? 0 : 0;
        console.log(`faces: Vince's ${tier} head, ${name}: ${n} points, least (stored normal . outward from the node's origin) ${least.toFixed(3)}, ${inward} not outward; ${doubled.length} doubled places, all ${angles.length ? Math.min(...angles).toFixed(3) : "-"} to ${angles.length ? Math.max(...angles).toFixed(3) : "-"} degrees from the axis fitted through them; the ball's +z stands ${off.toFixed(3)} degrees off that axis, the build writes ${written} (${record ?? "no fit_head.json"})`);
        expect(inward, `${name}: stored normals that do not face outward from the node's origin`).toBe(0);
        expect(doubled.length, `${name}: doubled places`).toBe(ring);
        expect(doubled.every((l) => l.length === 2), `${name}: two points a doubled place`).toBe(true);
        expect(spread, `${name}: the doubled places stand on one ring about the axis fitted through them`).toBeLessThan(0.01);
        expect(Math.abs(off - written), `${name}: the ball's +z stands off the ring's axis by the degrees the build writes`).toBeLessThanOrEqual(0.01);
      }
    });
  });
}

// THE STEP lip_band AND THE NIGHTS (lead's B2934 (1)(b)). pipeline/heads/vince/tripo/lip_band.py lays the band of the lower
// lip behind the lip's top line as the jaw opens; it is whole at jawOpen 1 / the step's share of jawOpen (0.5 at share 2)
// and above that the lip's front row would stand over the top line. So the greatest jawOpen Vince reaches in the engine's
// own nights stays under that weight: a later line that opens his jaw wider turns this row red. The face is read at
// every tick as his man.ts reads it, stepped and smooth: the line's and the last line's performance from public/faces
// (the wordless rows' sound files are not attached), and the body's word with its laugh, from `faceBodyOf` where the
// tree has it and from `poseOf` where it has not. The count of ticks his action is laugh is printed beside the number.
describe("Vince's jaw over the engine's nights (seeds 2, 1987, 3) against the step lip_band", () => {
  const share = (JSON.parse(readFileSync("pipeline/heads/vince/tripo/tripo.json", "utf8")) as { fit: { lipBand?: { shapes: Record<string, number> } } }).fit.lipBand?.shapes.jawOpen;
  const perfs = new Map<string, ReturnType<typeof readPerformance>>();
  const perfOf = (id: string | null | undefined) => {
    if (!id) return null;
    if (!perfs.has(id)) {
      const f = `public/faces/${id}.json`;
      perfs.set(id, existsSync(f) ? readPerformance(JSON.parse(readFileSync(f, "utf8")), () => {}) : null);
    }
    return perfs.get(id) ?? null;
  };
  type Told = { puff: number; smile: number; brow: number; mouthOpen: number };
  type Slice = { lineId: string | null; lastLineId?: string | null; action: string; actionSince: number; actionUntil: number };
  const smoothBody = (puppetPose as unknown as Record<string, unknown>).faceBodyOf as ((s: unknown, tick: number, seed: number, ch: unknown, c: unknown, stepped: boolean) => Told) | undefined;
  const bodyOf = (s: unknown, tick: number, seed: number, stepped: boolean): Told =>
    smoothBody ? smoothBody(s, tick, seed, VINCE, config, stepped) : (puppetPose.poseOf(s as Parameters<typeof puppetPose.poseOf>[0], tick, seed, VINCE, config) as unknown as Told);
  const seat: Seat = { eyes: puppetPose.plainSeatedHead("Vince", config) as Vec3, forward: puppetPose.frameOf("Vince", config).f as Vec3, up: [0, 1, 0] };
  for (const seed of [2, 1987, 3]) {
    it(`seed ${seed}: his greatest jawOpen stays under the weight at which the step is whole`, () => {
      expect(share, "tripo.json's fit.lipBand.shapes.jawOpen").toBeGreaterThan(0);
      const whole = 1 / share!;
      for (const stepped of [true, false]) {
        let most = 0;
        let mostTick = 0;
        let mostLine: string | null = null;
        let mostAction = "";
        let ticks = 0;
        let laughTicks = 0;
        playMenNight({
          seed,
          places: false,
          each: (w) => {
            const world = w as World;
            const s = world.men.Vince as unknown as Slice;
            ticks++;
            if (s.action === "laugh") laughTicks++;
            const told = bodyOf(s, world.tick, world.seed, stepped);
            const laugh = s.action === "laugh" ? { since: s.actionSince, until: s.actionUntil, open: told.mouthOpen } : undefined;
            const input = { man: "Vince", world: world as unknown as FaceWorld, tick: world.tick, config, seat, stepped, head: HEAD_NUMBERS_STATED, performance: perfOf(s.lineId), lastPerformance: perfOf(s.lastLineId), body: { puff: told.puff, smile: told.smile, brow: told.brow, ...(laugh ? { laugh } : {}) } };
            const v = faceAt(input as unknown as Parameters<typeof faceAt>[0]).shapes.jawOpen ?? 0;
            if (v > most) {
              most = v;
              mostTick = world.tick;
              mostLine = s.lineId;
              mostAction = s.action;
            }
          },
        });
        console.log(`faces: Vince's jaw, seed ${seed}, ${stepped ? "stepped" : "smooth"}: ${ticks} ticks, ${laughTicks} of them with his action laugh; greatest jawOpen ${most.toFixed(4)} at tick ${mostTick} (line ${mostLine}, action ${mostAction}); the step lip_band is whole at ${whole.toFixed(3)}; the body's word from ${smoothBody ? "faceBodyOf" : "poseOf"}`);
        expect(most, `Vince's greatest jawOpen of the night, ${stepped ? "stepped" : "smooth"}`).toBeLessThan(whole);
      }
    }, 60000);
  }
});
