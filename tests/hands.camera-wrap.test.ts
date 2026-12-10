// THE CAMERA'S WRAP IN THE RIGHT HAND, READ IN THE HAND'S OWN FRAME (the lead's B5463 (3), B5473 (4), B5483 (3), (4);
// the bars (C18) to (C21), (G1), (G3), (G4), (W2), (W3) of pipeline/look/bench/hands_tools/camera_script/BARS.md).
//
// The wrap as the lead approved it in words: "the right end in the palm, the thumb behind the back face, the index on
// top, the three others before the housing, clear of the lens barrel and the flash window". `CAMERA_WRAP` of
// src/hands/grips.ts says where the camera's middle is in the right hand's frame, how it is turned there, the five
// curls and the thumb's reach round. This file lays the camera there, poses the built hand files of both tiers by the
// page's own poser with the wrist at the frame's middle, and reads the hand against the camera's OWN triangles (the
// shop's model as the page scales and places it in the kind's box), at two poses:
//   the show    the grip's own curls, the pinch 0
//   the press   the same with the pinch at LENS.closed (src/hands/sources/scripted.ts): the index comes down
// No night is stepped and no script runs: how the camera comes into this place ((W1)) is not read here.
//
// THE ROWS, each on both poses and both tiers
//   (C18) no tip's middle is inside the camera: its winding number over the camera's triangles is under 0.5
//   (C19) each tip that HOLDS (the thumb, the middle, the ring, the little finger) lies on the thing: its middle 9.5
//         to 15.6 mm from the camera's outer skin, outside it (0.05 mm for the reads' rounding)
//   (C20) with (W2): no point of the drawn hand's skin lies more than 2.8 mm inside the camera: EVERY point of the
//         hand's own skin in the built file (the palm, the ball of the thumb, all the fingers' bones), not the last
//         joints alone. The depth is the read's: of a bone's points inside, the one farthest from any triangle, and
//         its distance to the outer skin
//   (C21) with (G4): no tip's middle and no knuckle's middle before the lens barrel's rim or the flash window: before
//         the housing's front face and inside the barrel's circle (its widest) or the window's outline, seen along the
//         lens
//   (W3) with (G3): each tip falls on the face it is named for, inside that face's outline: the thumb's middle
//         behind the housing's back face, inside the housing's breadth and the body's height; the middle's, the
//         ring's and the little finger's before the housing's front face, inside the same; the index's over the top
//         face, inside the housing's breadth and depth
//   (G1) the palm at the right end: the four knuckles' middles outside the camera's -x face or within 5 mm of it, and
//         none over the top face
//   the press: the index's middle comes 8 mm or more nearer the camera's skin from the show to the press ((C7)'s 8
//         mm), and at the press lies no further than 9.5 mm from it (its pad is on the top)
// Printed, no bar: how near the palm's own skin comes to the camera, each tier (the wrap's "the right end in the
// palm": the hand's fingers bend all three joints by one number, so the palm stands at a slant to the end).
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import type { Quat, Vec3 } from "../src/core/world";
import { captureClayHandRest, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { CAMERA_WRAP } from "../src/hands/grips";
import { qConj, rot, sub } from "../src/hands/math";
import { handPoints } from "../src/hands/skeleton";
import { LENS } from "../src/hands/sources/scripted";
import { KINDS } from "../src/scenes/table/kinds";
import type { ShopItemId } from "../src/shop/catalog";
import { buildShopKindMesh } from "../src/shop/props3d";
import { SHOP_MODEL_OF_KIND } from "../src/shop/things";

const SIDE = "right" as const;
const POSES = ["show", "press"] as const;
type PoseName = (typeof POSES)[number];
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const TIPS = ["thumb", "index", "middle", "ring", "little"] as const;
type Tip = (typeof TIPS)[number];
/** The tips that hold; the index presses. */
const HOLDS: readonly Tip[] = ["thumb", "middle", "ring", "little"];
const BEFORE: readonly Tip[] = ["middle", "ring", "little"];
/** (C18) a winding number under this is outside. */
const INSIDE = 0.5;
/** (C19) a holding tip's middle from the camera's outer skin, metres. */
const ON_LEAST_M = 0.0095;
const ON_MOST_M = 0.0156;
/** (C20), (W2) the drawn skin's greatest depth in the camera, metres. */
const SKIN_IN_M = 0.0028;
/** The reads behind (C19) and (C20) were taken to 0.1 mm. */
const READ_M = 0.00005;
/** (G1) a knuckle's middle no further in from the camera's -x face than this, metres. */
const KNUCKLE_IN_M = 0.005;
/** The press: the index comes this much nearer the camera's skin, metres ((C7)), and ends no further off than a pad. */
const PRESS_MOVE_M = 0.008;
const PRESS_ON_M = 0.0095;
/** The colours of the camera's parts in the film model (src/shop/props3d.ts, buildCamera). */
const BODY = 0x282422;
const CHROME = 0x9a9892;
const FLASH_GLASS = 0xb8ab94;

const g = globalThis as Record<string, unknown>;
g.self ??= globalThis;
g.createImageBitmap ??= async () => ({ width: 1, height: 1, close() {} });


const mm = (m: number): string => (m * 1000).toFixed(1);

interface Shape {
  /** the triangles in the camera's own axes, metres, nine numbers each */
  tris: Float64Array;
  /** the points of each part by its colour (the film tier alone holds them apart) */
  parts: Map<number, number[]>;
}

/** The camera's triangles in its own axes, as buildThingModel of src/shop/draw3d.ts scales the model and sets it in the kind's box. */
const shapeOf = (rough: boolean): Shape => {
  const row = KINDS.camera;
  const item = (SHOP_MODEL_OF_KIND.camera as ShopItemId | undefined) ?? null;
  const model = buildShopKindMesh("camera", item, { shape: row.shape, size: row.size, colour: row.colour }, rough);
  if (!model) throw new Error("no model of the camera");
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const want = row.size;
  const axis = want[0] >= want[1] && want[0] >= want[2] ? 0 : want[1] >= want[2] ? 1 : 2;
  const k = want[axis]! / size.getComponent(axis);
  const mid = [centre.x * k, box.min.y * k + want[1] / 2, centre.z * k];
  const out: number[] = [];
  const parts = new Map<number, number[]>();
  const v = new THREE.Vector3();
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const pos = m.geometry.getAttribute("position");
    const ix = m.geometry.index;
    const n = ix ? ix.count : pos.count;
    const colour = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial | undefined;
    const hex = colour?.color?.getHex() ?? -1;
    const own = parts.get(hex) ?? [];
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(pos, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld);
      const p = [v.x * k - mid[0]!, v.y * k - mid[1]!, v.z * k - mid[2]!];
      out.push(...p);
      own.push(...p);
    }
    parts.set(hex, own);
  });
  return { tris: new Float64Array(out), parts };
};

/** The winding number of the triangles about p: 1 inside one closed shape, 2 inside two that overlap, 0 outside. */
const wind = (T: Float64Array, p: readonly number[]): number => {
  let s = 0;
  for (let i = 0; i < T.length; i += 9) {
    const ax = T[i]! - p[0]!, ay = T[i + 1]! - p[1]!, az = T[i + 2]! - p[2]!;
    const bx = T[i + 3]! - p[0]!, by = T[i + 4]! - p[1]!, bz = T[i + 5]! - p[2]!;
    const cx = T[i + 6]! - p[0]!, cy = T[i + 7]! - p[1]!, cz = T[i + 8]! - p[2]!;
    const la = Math.hypot(ax, ay, az), lb = Math.hypot(bx, by, bz), lc = Math.hypot(cx, cy, cz);
    const det = ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
    const den = la * lb * lc + (ax * bx + ay * by + az * bz) * lc + (bx * cx + by * cy + bz * cz) * la + (cx * ax + cy * ay + cz * az) * lb;
    s += 2 * Math.atan2(det, den);
  }
  return s / (4 * Math.PI);
};

/** The nearest point of triangle i to p. */
const near = (T: Float64Array, i: number, p: readonly number[]): number[] => {
  const a = [T[i]!, T[i + 1]!, T[i + 2]!], b = [T[i + 3]!, T[i + 4]!, T[i + 5]!], c = [T[i + 6]!, T[i + 7]!, T[i + 8]!];
  const d = (u: readonly number[], w: readonly number[]) => u[0]! * w[0]! + u[1]! * w[1]! + u[2]! * w[2]!;
  const s = (u: readonly number[], w: readonly number[]) => [u[0]! - w[0]!, u[1]! - w[1]!, u[2]! - w[2]!];
  const ab = s(b, a), ac = s(c, a), ap = s(p, a);
  const d1 = d(ab, ap), d2 = d(ac, ap);
  if (d1 <= 0 && d2 <= 0) return a;
  const bp = s(p, b);
  const d3 = d(ab, bp), d4 = d(ac, bp);
  if (d3 >= 0 && d4 <= d3) return b;
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const t = d1 / (d1 - d3);
    return [a[0]! + ab[0]! * t, a[1]! + ab[1]! * t, a[2]! + ab[2]! * t];
  }
  const cp = s(p, c);
  const d5 = d(ab, cp), d6 = d(ac, cp);
  if (d6 >= 0 && d5 <= d6) return c;
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const t = d2 / (d2 - d6);
    return [a[0]! + ac[0]! * t, a[1]! + ac[1]! * t, a[2]! + ac[2]! * t];
  }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const t = (d4 - d3) / (d4 - d3 + (d5 - d6));
    return [b[0]! + (c[0]! - b[0]!) * t, b[1]! + (c[1]! - b[1]!) * t, b[2]! + (c[2]! - b[2]!) * t];
  }
  const dn = 1 / (va + vb + vc), vv = vb * dn, ww = vc * dn;
  return [a[0]! + ab[0]! * vv + ac[0]! * ww, a[1]! + ab[1]! * vv + ac[1]! * ww, a[2]! + ab[2]! * vv + ac[2]! * ww];
};

/** The least distance from p to any triangle (the inner faces of shapes that overlap too). */
const least = (T: Float64Array, p: readonly number[]): number => {
  let m = Infinity;
  for (let i = 0; i < T.length; i += 9) {
    const q = near(T, i, p);
    const dd = Math.hypot(q[0]! - p[0]!, q[1]! - p[1]!, q[2]! - p[2]!);
    if (dd < m) m = dd;
  }
  return m;
};

/** The least distance from p to the OUTER skin: the nearest point of a triangle with open air just past it (p inside) or just before it (p outside). */
const outer = (T: Float64Array, p: readonly number[], inside: boolean): number => {
  const c: [number, number[]][] = [];
  for (let i = 0; i < T.length; i += 9) {
    const q = near(T, i, p);
    c.push([Math.hypot(q[0]! - p[0]!, q[1]! - p[1]!, q[2]! - p[2]!), q]);
  }
  c.sort((x, y) => x[0] - y[0]);
  for (const [dd, q] of c) {
    if (dd < 1e-9) return 0;
    const e = (0.0002 / dd) * (inside ? 1 : -1);
    if (wind(T, [q[0]! + (q[0]! - p[0]!) * e, q[1]! + (q[1]! - p[1]!) * e, q[2]! + (q[2]! - p[2]!) * e]) < INSIDE) return dd;
  }
  return NaN;
};

interface Hand {
  rig: ClayHandRig;
  clay: THREE.SkinnedMesh;
  /** the drawn hand's own skin points by the bone each follows most */
  byBone: Map<string, number[]>;
}

/** The built right hand of a tier, and which bone each point of its own skin follows most. */
const handOf = async (tier: Tier): Promise<Hand> => {
  const buf = fs.readFileSync(path.resolve(process.cwd(), "public/models/hands", `${SIDE}-hand.${tier}.glb`));
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene as never);
  let found: THREE.SkinnedMesh | undefined;
  gltf.scene.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isMesh && m.isSkinnedMesh && (/hand_clay/.test(`${o.name} ${o.parent?.name ?? ""}`) || o.name === `${SIDE}_hand`)) found = m;
  });
  if (!found) throw new Error(`no hand in the ${tier} file`);
  const clay: THREE.SkinnedMesh = found;
  const part = clay.geometry.getAttribute("_part");
  const si = clay.geometry.getAttribute("skinIndex");
  const sw = clay.geometry.getAttribute("skinWeight");
  const bones = clay.skeleton.bones.map((b) => b.name);
  const ix = clay.geometry.index!;
  const mainEnd = (clay.geometry.userData.shadowHand as { main: number } | undefined)?.main;
  const used = new Set<number>();
  for (let t = 0; t < Math.min(ix.count, mainEnd ?? ix.count); t++) used.add(ix.getX(t));
  const byBone = new Map<string, number[]>();
  for (const i of used) {
    if (part && Math.round(part.getX(i)) !== 0) continue;
    let best = 0;
    let bw = -1;
    for (let k = 0; k < 4; k++) {
      const w = sw.getComponent(i, k);
      if (w > bw) {
        bw = w;
        best = si.getComponent(i, k);
      }
    }
    const name = bones[best]!;
    const own = byBone.get(name) ?? [];
    own.push(i);
    byBone.set(name, own);
  }
  return { rig, clay, byBone };
};

const span = (pts: readonly number[] | undefined, axis: number, keep: (x: number, y: number, z: number) => boolean = () => true): [number, number] | null => {
  if (!pts || pts.length === 0) return null;
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < pts.length; i += 3) {
    if (!keep(pts[i]!, pts[i + 1]!, pts[i + 2]!)) continue;
    lo = Math.min(lo, pts[i + axis]!);
    hi = Math.max(hi, pts[i + axis]!);
  }
  return lo <= hi ? [lo, hi] : null;
};

interface Faces {
  /** the housing (the body's upper box): its breadth, depth and top; the body's whole height */
  x0: number;
  x1: number;
  back: number;
  front: number;
  top: number;
  bottom: number;
  barrel: { x: number; y: number; r: number };
  flash: { x0: number; x1: number; y0: number; y1: number };
}
interface TipRead {
  at: Vec3;
  wind: number;
  /** metres to the outer skin (under 0: inside) */
  off: number;
}
interface Read {
  pose: PoseName;
  tier: Tier;
  tips: Record<Tip, TipRead>;
  knuckles: Vec3[];
  /** by bone: its points, how many lie inside, the deepest, metres */
  skin: { bone: string; points: number; inside: number; deepest: number }[];
  /** the palm's own skin (the points that follow the wrist or a metacarpal): the least distance to the camera, metres */
  palmOff: number;
}
interface Base {
  faces: Faces;
  reads: Read[];
}
let based: Promise<Base> | null = null;
const theBase = (): Promise<Base> =>
  (based ??= (async () => {
    const shapes = { rough: shapeOf(true), film: shapeOf(false) };
    const film = shapes.film.parts;
    const bx = span(film.get(CHROME), 0);
    const by = span(film.get(CHROME), 1);
    const fx = span(film.get(FLASH_GLASS), 0);
    const fy = span(film.get(FLASH_GLASS), 1);
    if (!bx || !by || !fx || !fy) throw new Error("no lens barrel or no flash window in the film model");
    const barrel = { x: (bx[0] + bx[1]) / 2, y: (by[0] + by[1]) / 2, r: (bx[1] - bx[0]) / 2 };
    // the housing is the body's upper box: its points over the lens's own line
    const hx = span(film.get(BODY), 0, (_x, y) => y > barrel.y);
    const hz = span(film.get(BODY), 2, (_x, y) => y > barrel.y);
    const hy = span(film.get(BODY), 1);
    if (!hx || !hz || !hy) throw new Error("no housing in the film model");
    const faces: Faces = { x0: hx[0], x1: hx[1], back: hz[0], front: hz[1], top: hy[1], bottom: hy[0], barrel, flash: { x0: fx[0], x1: fx[1], y0: fy[0], y1: fy[1] } };
    console.log(
      `[camera-wrap] the camera: ${shapes.rough.tris.length / 9} triangles rough, ${shapes.film.tris.length / 9} film; the housing x ${mm(faces.x0)} to ${mm(faces.x1)}, z ${mm(faces.back)} to ${mm(faces.front)}, the top at y ${mm(faces.top)}, the body's foot at y ${mm(faces.bottom)}; ` +
        `the lens barrel a circle of ${mm(barrel.r)} mm about x ${mm(barrel.x)}, y ${mm(barrel.y)}; the flash window x ${mm(faces.flash.x0)} to ${mm(faces.flash.x1)}, y ${mm(faces.flash.y0)} to ${mm(faces.flash.y1)}`,
    );
    const hands3d = { rough: await handOf("rough"), film: await handOf("film") };
    const wrist = { p: [0, 0, 0] as Vec3, q: [0, 0, 0, 1] as Quat };
    const back = qConj(CAMERA_WRAP.q);
    const local = (p: Vec3): Vec3 => rot(back, sub(p, CAMERA_WRAP.p));
    const reads: Read[] = [];
    const v = new THREE.Vector3();
    for (const pose of POSES) {
      const pinch = pose === "press" ? LENS.closed : 0;
      const pts = handPoints(SIDE, wrist, pinch, CAMERA_WRAP.curl, CAMERA_WRAP.around);
      for (const tier of TIERS) {
        const T = shapes[tier].tris;
        const tips = {} as Record<Tip, TipRead>;
        TIPS.forEach((name, f) => {
          const at = local(pts.tips[f]!);
          const w = wind(T, at);
          tips[name] = { at, wind: w, off: outer(T, at, w > INSIDE) * (w > INSIDE ? -1 : 1) };
        });
        const { rig, clay, byBone } = hands3d[tier];
        const lo = [Infinity, Infinity, Infinity];
        const hi = [-Infinity, -Infinity, -Infinity];
        for (let i = 0; i < T.length; i++) {
          lo[i % 3] = Math.min(lo[i % 3]!, T[i]!);
          hi[i % 3] = Math.max(hi[i % 3]!, T[i]!);
        }
        poseClayHand(rig, SIDE, wrist, pinch, CAMERA_WRAP.curl, CAMERA_WRAP.around, undefined);
        rig.root.updateMatrixWorld(true);
        clay.skeleton.update();
        const skin: Read["skin"] = [];
        let palmOff = Infinity;
        for (const [bone, own] of byBone) {
          const palm = bone === "wrist" || /metacarpal/.test(bone);
          let inside = 0;
          let deep = 0;
          let deepAt: Vec3 | null = null;
          for (const i of own) {
            clay.getVertexPosition(i, v).applyMatrix4(clay.matrixWorld);
            const p = local([v.x, v.y, v.z]);
            // (a point outside the box round the camera's triangles is outside the camera)
            const clear = p[0] < lo[0]! || p[0] > hi[0]! || p[1] < lo[1]! || p[1] > hi[1]! || p[2] < lo[2]! || p[2] > hi[2]!;
            if (clear && !palm) continue;
            const d = least(T, p);
            if (clear || wind(T, p) <= INSIDE) {
              if (palm) palmOff = Math.min(palmOff, d);
              continue;
            }
            if (palm) palmOff = Math.min(palmOff, -d);
            inside++;
            if (d > deep) {
              deep = d;
              deepAt = p;
            }
          }
          skin.push({ bone, points: own.length, inside, deepest: deepAt ? outer(T, deepAt, true) : 0 });
        }
        const r: Read = { pose, tier, tips, knuckles: pts.knuckles.map(local), skin, palmOff };
        reads.push(r);
        const in_ = skin.filter((s) => s.inside > 0);
        console.log(
          `[camera-wrap] ${pose}, ${tier}: ` +
            TIPS.map((t) => `${t} at ${tips[t].at.map((c) => mm(c)).join(" ")}, ${tips[t].wind > INSIDE ? "INSIDE" : "outside"} ${mm(Math.abs(tips[t].off))}`).join(" | ") +
            ` || knuckles ${r.knuckles.map((k) => k.map((c) => mm(c)).join(" ")).join("; ")}` +
            ` || skin: ${skin.reduce((n, s) => n + s.points, 0)} points on ${skin.length} bones, ${in_.length === 0 ? "none inside" : in_.map((s) => `${s.bone} ${s.inside} of ${s.points} in, ${mm(s.deepest)}`).join("; ")}` +
            ` || the palm's skin ${mm(palmOff)} mm from the camera`,
        );
      }
    }
    return { faces, reads };
  })());

const at = (r: Read): string => `${r.pose}, ${r.tier}`;

describe("the camera's wrap in the right hand, in the hand's own frame", () => {
  it("finds the camera's faces, its lens barrel and flash window, and both tiers' hands, at the show and at the press", async () => {
    const { faces, reads } = await theBase();
    expect(faces.front, "the housing's front face").toBeGreaterThan(faces.back);
    expect(reads.map(at)).toEqual(POSES.flatMap((p) => TIERS.map((t) => `${p}, ${t}`)));
    for (const r of reads) expect(r.skin.reduce((n, s) => n + s.points, 0), `${at(r)}: points of the hand's own skin`).toBeGreaterThan(500);
  });

  it("(C18) holds no tip's middle inside the camera", async () => {
    const { reads } = await theBase();
    const inside = reads.flatMap((r) => TIPS.filter((t) => !(r.tips[t].wind < INSIDE)).map((t) => `${at(r)}: ${t} ${mm(-r.tips[t].off)} mm in`));
    expect(inside, "(C18): tips' middles inside the camera's own triangles").toEqual([]);
  });

  it("(C19) lays each tip that holds on the camera: its middle 9.5 to 15.6 mm from the outer skin", async () => {
    const { reads } = await theBase();
    const off = reads.flatMap((r) => HOLDS.filter((t) => !(r.tips[t].off >= ON_LEAST_M - READ_M && r.tips[t].off <= ON_MOST_M + READ_M)).map((t) => `${at(r)}: ${t} ${mm(r.tips[t].off)} mm`));
    expect(off, `(C19): holding tips' middles not ${mm(ON_LEAST_M)} to ${mm(ON_MOST_M)} mm outside the camera (under 0: inside)`).toEqual([]);
  });

  it("(C20), (W2) sinks no point of the drawn hand's skin more than 2.8 mm into the camera, on either tier", async () => {
    const { reads } = await theBase();
    const deep = reads.flatMap((r) => r.skin.filter((s) => !(s.deepest <= SKIN_IN_M + READ_M)).map((s) => `${at(r)}: ${s.bone} ${mm(s.deepest)} mm (${s.inside} of ${s.points} points in)`));
    expect(deep, `(C20), (W2): bones with skin over ${mm(SKIN_IN_M)} mm inside the camera`).toEqual([]);
  });

  it("(C21), (G4) holds no tip's and no knuckle's middle before the lens barrel's rim or the flash window", async () => {
    const { faces, reads } = await theBase();
    const covers = (p: Vec3): string | null => {
      if (!(p[2] > faces.front)) return null;
      const b = Math.hypot(p[0] - faces.barrel.x, p[1] - faces.barrel.y) - faces.barrel.r;
      const f = Math.max(faces.flash.x0 - p[0], p[0] - faces.flash.x1, faces.flash.y0 - p[1], p[1] - faces.flash.y1);
      return b <= 0 ? `${mm(-b)} mm inside the barrel's circle` : f <= 0 ? `${mm(-f)} mm inside the flash window` : null;
    };
    const before = reads.flatMap((r) => [
      ...TIPS.map((t) => [t as string, covers(r.tips[t].at)] as const),
      ...r.knuckles.map((k, i) => [`${TIPS[i + 1]}'s knuckle`, covers(k)] as const),
    ].filter(([, c]) => c !== null).map(([n, c]) => `${at(r)}: ${n} ${c}`));
    expect(before, "(C21), (G4): middles before the lens barrel or the flash window, seen along the lens").toEqual([]);
  });

  it("(W3), (G3) lays each tip on the face it is named for, inside that face's outline", async () => {
    const { faces, reads } = await theBase();
    const inX = (p: Vec3) => p[0] >= faces.x0 && p[0] <= faces.x1;
    const inY = (p: Vec3) => p[1] >= faces.bottom && p[1] <= faces.top;
    const inZ = (p: Vec3) => p[2] >= faces.back && p[2] <= faces.front;
    const off = reads.flatMap((r) => {
      const out: string[] = [];
      const say = (t: Tip, ok: boolean, face: string) => {
        if (!ok) out.push(`${at(r)}: the ${t}'s middle at ${r.tips[t].at.map((c) => mm(c)).join(" ")} is not ${face}`);
      };
      const th = r.tips.thumb.at;
      say("thumb", th[2] < faces.back && inX(th) && inY(th), "behind the back face inside its outline");
      for (const t of BEFORE) {
        const p = r.tips[t].at;
        say(t, p[2] > faces.front && inX(p) && inY(p), "before the housing's front face inside its outline");
      }
      const ix = r.tips.index.at;
      say("index", ix[1] > faces.top && inX(ix) && inZ(ix), "over the top face inside its outline");
      return out;
    });
    expect(off, "(W3), (G3): tips off the face they are named for").toEqual([]);
  });

  it("(G1) has the palm at the camera's right end: the knuckles outside its -x face or within 5 mm, none over the top", async () => {
    const { faces, reads } = await theBase();
    const off = reads.flatMap((r) =>
      r.knuckles.flatMap((k, i) => {
        const out: string[] = [];
        if (!(k[0] <= faces.x0 + KNUCKLE_IN_M)) out.push(`${at(r)}: the ${TIPS[i + 1]}'s knuckle ${mm(k[0] - faces.x0)} mm in from the -x face`);
        if (k[1] > faces.top && k[0] >= faces.x0 && k[0] <= faces.x1 && k[2] >= faces.back && k[2] <= faces.front) out.push(`${at(r)}: the ${TIPS[i + 1]}'s knuckle over the top face`);
        return out;
      }),
    );
    expect(off, "(G1): knuckles not at the right end").toEqual([]);
  });

  it("presses with the index: 8 mm or more nearer the camera's skin than at the show, and on it", async () => {
    const { reads } = await theBase();
    for (const tier of TIERS) {
      const show = reads.find((r) => r.pose === "show" && r.tier === tier)!.tips.index;
      const press = reads.find((r) => r.pose === "press" && r.tier === tier)!.tips.index;
      console.log(`[camera-wrap] ${tier}: the index's middle ${mm(show.off)} mm off at the show, ${mm(press.off)} at the press`);
      expect(show.off - press.off, `${tier}: the index's way to the camera's skin, m`).toBeGreaterThanOrEqual(PRESS_MOVE_M);
      expect(press.off, `${tier}: the index's middle from the camera's skin at the press, m`).toBeLessThanOrEqual(PRESS_ON_M + READ_M);
    }
  });
});
