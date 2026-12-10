// THE FIVE TIPS AGAINST THE CAMERA ITSELF (the lead's B5437 (4), B5451 (5); the bars (C18) to (C21) of
// pipeline/look/bench/hands_tools/camera_script/BARS.md).
//
// (C7)'s second half reads the tips against the camera's BOX (the table's kind, src/scenes/table/kinds.ts). This file
// reads them against the camera's OWN triangles: the shop's model as the page scales and places it in the kind's box
// (src/shop/draw3d.ts, buildThingModel; src/shop/props3d.ts, buildCamera), on both tiers, with the right hand
// (B5312 (3)) on night.later, seeds 1987, 2, 5 and 9, at two moments:
//   the press      the tick the print is made, in the built lines (`cameraLines` of src/hands/sources/scripted.ts)
//   the show pose  take, show for two seconds, put, rest: the first tick, 200 or more after the lines are laid, on
//                  which the hand holds the camera settled in its grip
//
// THE ROWS
//   (C18) no tip's middle is inside the camera: its winding number over the camera's triangles is under 0.5, each of
//         the five
//   (C19) each tip that HOLDS lies on the thing: its middle 9.5 to 15.6 mm from the camera's outer skin, outside it.
//         The thumb, the middle, the ring and the little finger hold. The index PRESSES: it is free of this row and
//         bound by (C18), (C20) and (C21) (and by (C7)'s 8 mm at the closing, tests/hands.camera-press.test.ts).
//         9.5 to 15.6 mm is what stands for the whiskey glass, the banded stack and the whiskey bottle (MEASURED
//         Dec 9, 2026, against the kind's shape: 9.6 to 14.7, 9.7 to 15.6, 9.5 to 15.5): a no-worse bar, not a likeness
//         bar (B5451 (5)). Those reads were taken to 0.1 mm, so the row allows their rounding, 0.05 mm
//   (C20) no point of a last joint's drawn skin lies more than 2.8 mm inside the camera, on either tier (the deepest
//         that stands: the ring finger on the banded stack on film; the same rounding). The skin is the built hand
//         files' own, posed by the page's poser (src/hands/clay-pose.ts); a last joint's points are those that follow
//         its bone (`-phalanx-distal`) more than any other. The depth is the read's: of the points inside, the one
//         farthest from any triangle, and its distance to the outer skin
//   (C21) no tip's middle before the lens barrel's rim or the flash window: before the housing's front face and inside
//         the barrel's circle (its widest) or the window's outline, seen along the lens. Printed with it, no bar: how
//         far each tip's middle that is before the housing lies outside each of the two outlines
// Each seed's two moments are read once, in a row of their own; the four bars read all eight.
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Quat, Vec3, World } from "../src/core/world";
import { builtHandPose } from "../src/hands/built";
import { captureClayHandRest, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { qConj, rot, sub } from "../src/hands/math";
import { HAND, handPoints } from "../src/hands/skeleton";
import { cameraLines, scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import type { ShopItemId } from "../src/shop/catalog";
import { buildShopKindMesh } from "../src/shop/props3d";
import { SHOP_MODEL_OF_KIND } from "../src/shop/things";

const SEEDS = [1987, 2, 5, 9];
const SIDE = "right" as const;
const ASKED = "Donnie";
const POSES = ["press", "show"] as const;
type PoseName = (typeof POSES)[number];
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const TIPS = ["thumb", "index", "middle", "ring", "little"] as const;
/** (C19): the tips that hold; the index presses. */
const HOLDS: readonly (typeof TIPS)[number][] = ["thumb", "middle", "ring", "little"];
const LAST_JOINT: Record<(typeof TIPS)[number], string> = { thumb: "thumb-phalanx-distal", index: "index-finger-phalanx-distal", middle: "middle-finger-phalanx-distal", ring: "ring-finger-phalanx-distal", little: "pinky-finger-phalanx-distal" };
const INSIDE = 0.5;
const ON_LEAST_M = 0.0095;
const ON_MOST_M = 0.0156;
const SKIN_IN_M = 0.0028;
/** The reads behind the three numbers were taken to 0.1 mm. */
const READ_M = 0.00005;
/** The show pose is read this many ticks after the lines are laid, or later. */
const SHOW_AFTER_TICKS = 200;
const MOST_TICKS = 2400;
/** The camera's parts by their colours in src/shop/props3d.ts, buildCamera (the film tier's model keeps them apart). */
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
  /** the drawn hand's skin points of each last joint */
  last: Record<string, number[]>;
}

/** The built right hand of a tier, and which of its skin points follow each last joint. */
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
  const wanted = new Set(Object.values(LAST_JOINT));
  const last: Record<string, number[]> = {};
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
    if (wanted.has(name)) (last[name] ??= []).push(i);
  }
  return { rig, clay, last };
};

interface TipRead {
  at: Vec3;
  /** by tier: the winding number, and the distance to the outer skin (metres, over 0 outside, under 0 inside) */
  wind: Record<Tier, number>;
  off: Record<Tier, number>;
  /** before the housing's front face */
  before: boolean;
  /** metres outside the lens barrel's circle and the flash window's outline, seen along the lens (under 0: inside) */
  pastBarrel: number;
  pastFlash: number;
}
interface SkinRead {
  points: number;
  inside: number;
  deepest: number;
}
interface Row {
  seed: number;
  pose: PoseName;
  tick: number;
  grip: string;
  tips: Record<(typeof TIPS)[number], TipRead>;
  skin: Record<Tier, Record<(typeof TIPS)[number], SkinRead>>;
}
interface Read {
  shapes: Record<Tier, Shape>;
  housingFrontZ: number;
  barrel: { x: number; y: number; r: number } | null;
  flash: { x0: number; x1: number; y0: number; y1: number } | null;
}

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

const night = (seed: number, pose: PoseName, read: Read, hands3d: Record<Tier, Hand>): Row | null => {
  const run = startNight({ preset: "night.later", seed });
  const world = run.engine.world;
  const hands = scriptedHands(config, tablePort, run.engine.ctx.random, []);
  let n = 0;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:camera");
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  run.setSource(source);
  const before = new Set(world.things.list.map((t) => t.id));
  let thing: string | null = null;
  for (let i = 0; i < MOST_TICKS && thing === null; i++) {
    run.engine.step(1);
    const made = world.things.list.find((t) => !before.has(t.id) && t.id.startsWith("bought"));
    if (made && made.asleep) thing = made.id;
  }
  if (thing === null) return null;
  run.engine.step(120);
  const cam = () => world.things.list.find((t) => t.id === thing)!;
  const stood = [...cam().p] as Vec3;
  const prints = new Set(world.things.list.filter((t) => t.kind === "print").map((t) => t.id));
  const lines: ScriptStep[] =
    pose === "press"
      ? cameraLines(SIDE, thing, [stood[0], stood[2]], ASKED)
      : [
          { do: "take", hand: SIDE, thing },
          { do: "show", hand: SIDE, seconds: 2 },
          { do: "put", hand: SIDE, at: [stood[0], stood[2]] },
          { do: "rest", hand: SIDE },
        ];
  hands.add(lines);
  for (let i = 0; i < MOST_TICKS; i++) {
    run.engine.step(1);
    const h = world.hands[SIDE];
    const now = pose === "press" ? world.things.list.some((t) => t.kind === "print" && !prints.has(t.id)) : h.holds === thing && h.gripBlend >= 1 && i > SHOW_AFTER_TICKS;
    if (!now) continue;
    const c = cam();
    const local = (p: Vec3): Vec3 => rot(qConj(c.q as Quat), sub(p, c.p as Vec3));
    // (the thumb's reach round the thing is the hand's own, as the page draws it)
    const pts = handPoints(SIDE, h.wrist, h.pinch, h.curl, builtHandPose(world, SIDE).around);
    const tips = {} as Row["tips"];
    TIPS.forEach((name, f) => {
      const at = local(pts.tips[f]!);
      const w = {} as Record<Tier, number>;
      const off = {} as Record<Tier, number>;
      for (const tier of TIERS) {
        const T = read.shapes[tier].tris;
        w[tier] = wind(T, at);
        const ins = w[tier] > INSIDE;
        off[tier] = outer(T, at, ins) * (ins ? -1 : 1);
      }
      const pastBarrel = read.barrel ? Math.hypot(at[0] - read.barrel.x, at[1] - read.barrel.y) - read.barrel.r : Infinity;
      const pastFlash = read.flash ? Math.max(read.flash.x0 - at[0], at[0] - read.flash.x1, read.flash.y0 - at[1], at[1] - read.flash.y1) : Infinity;
      tips[name] = { at, wind: w, off, before: at[2] > read.housingFrontZ, pastBarrel, pastFlash };
    });
    const skin = {} as Row["skin"];
    const bp = builtHandPose(world, SIDE);
    const v = new THREE.Vector3();
    for (const tier of TIERS) {
      const { rig, clay, last } = hands3d[tier];
      const T = read.shapes[tier].tris;
      poseClayHand(rig, SIDE, bp.wrist, bp.pinch, bp.curl, bp.around, undefined);
      rig.root.updateMatrixWorld(true);
      clay.skeleton.update();
      skin[tier] = {} as Record<(typeof TIPS)[number], SkinRead>;
      for (const name of TIPS) {
        const own = last[LAST_JOINT[name]] ?? [];
        let inside = 0;
        let deep = 0;
        let deepAt: Vec3 | null = null;
        for (const i of own) {
          clay.getVertexPosition(i, v).applyMatrix4(clay.matrixWorld);
          const p = local([v.x, v.y, v.z]);
          if (wind(T, p) <= INSIDE) continue;
          inside++;
          const d = least(T, p);
          if (d > deep) {
            deep = d;
            deepAt = p;
          }
        }
        skin[tier][name] = { points: own.length, inside, deepest: deepAt ? outer(T, deepAt, true) : 0 };
      }
    }
    return { seed, pose, tick: world.tick, grip: String(h.grip), tips, skin };
  }
  return null;
};

interface Base {
  read: Read;
  hands3d: Record<Tier, Hand>;
}
let based: Promise<Base> | null = null;
/** The camera's shape on both tiers, its lens barrel, flash window and housing front, and both tiers' built right hand. */
const theBase = (): Promise<Base> =>
  (based ??= (async () => {
    const shapes = { rough: shapeOf(true), film: shapeOf(false) };
    const film = shapes.film.parts;
    const bx = span(film.get(CHROME), 0);
    const by = span(film.get(CHROME), 1);
    const fx = span(film.get(FLASH_GLASS), 0);
    const fy = span(film.get(FLASH_GLASS), 1);
    const barrel = bx && by ? { x: (bx[0] + bx[1]) / 2, y: (by[0] + by[1]) / 2, r: (bx[1] - bx[0]) / 2 } : null;
    const flash = fx && fy ? { x0: fx[0], x1: fx[1], y0: fy[0], y1: fy[1] } : null;
    // the housing is the body's upper box: its points over the lens's own line
    const front = barrel ? span(film.get(BODY), 2, (_x, y) => y > barrel.y) : null;
    const read: Read = { shapes, housingFrontZ: front ? front[1] : NaN, barrel, flash };
    console.log(
      `[camera-tips] the camera's own shape: ${shapes.rough.tris.length / 9} triangles rough, ${shapes.film.tris.length / 9} film; the housing's front at z ${mm(read.housingFrontZ)} mm; ` +
        `the lens barrel ${barrel ? `a circle of ${mm(barrel.r)} mm about x ${mm(barrel.x)}, y ${mm(barrel.y)}` : "not found"}; the flash window ${flash ? `x ${mm(flash.x0)} to ${mm(flash.x1)}, y ${mm(flash.y0)} to ${mm(flash.y1)}` : "not found"}`,
    );
    return { read, hands3d: { rough: await handOf("rough"), film: await handOf("film") } };
  })());

const seeds = new Map<number, Promise<Row[]>>();
/** A seed's two moments, read once. */
const rowsOf = (seed: number): Promise<Row[]> => {
  let rows = seeds.get(seed);
  if (!rows) {
    rows = (async () => {
      const { read, hands3d } = await theBase();
      const out: Row[] = [];
      for (const pose of POSES) {
        const r = night(seed, pose, read, hands3d);
        if (!r) continue;
        out.push(r);
        console.log(
          `[camera-tips] seed ${r.seed}, ${r.pose}, tick ${r.tick}, grip ${r.grip}: ` +
            TIPS.map((t) => {
              const x = r.tips[t];
              return `${t} at ${x.at.map((c) => mm(c)).join(" ")}: ${TIERS.map((tier) => `${tier} ${x.wind[tier] > INSIDE ? "INSIDE" : "outside"} ${mm(Math.abs(x.off[tier]))}`).join(", ")}; ${x.before ? `before the housing, ${mm(x.pastBarrel)} past the barrel's circle, ${mm(x.pastFlash)} past the window's outline` : "not before the housing"}`;
            }).join(" | ") +
            ` || last joints' skin: ` +
            TIERS.map((tier) => `${tier} ${TIPS.map((t) => `${t} ${r.skin[tier][t].inside} of ${r.skin[tier][t].points} in, ${mm(r.skin[tier][t].deepest)}`).join("; ")}`).join(" | "),
        );
      }
      return out;
    })();
    seeds.set(seed, rows);
  }
  return rows;
};
const allRows = async (): Promise<Row[]> => {
  const out: Row[] = [];
  for (const seed of SEEDS) out.push(...(await rowsOf(seed)));
  return out;
};

describe("the right hand's tips against the bought camera's own triangles", () => {
  it("finds the camera's shape, its lens barrel, flash window and housing front, and both tiers' hands", async () => {
    const { read, hands3d } = await theBase();
    expect(read.shapes.rough.tris.length, "the rough model's triangles").toBeGreaterThan(0);
    expect(read.shapes.film.tris.length, "the film model's triangles").toBeGreaterThan(0);
    expect(read.barrel, "the lens barrel in the film model").not.toBeNull();
    expect(read.flash, "the flash window in the film model").not.toBeNull();
    expect(Number.isFinite(read.housingFrontZ), "the housing's front face in the film model").toBe(true);
    for (const tier of TIERS) for (const t of TIPS) expect(hands3d[tier].last[LAST_JOINT[t]]?.length ?? 0, `${tier}: skin points of the ${t}'s last joint`).toBeGreaterThan(0);
  });

  for (const seed of SEEDS)
    it(`reads seed ${seed} at the press and at the show pose`, async () => {
      const rows = await rowsOf(seed);
      expect(rows.map((r) => r.pose), `seed ${seed}: the moments read`).toEqual([...POSES]);
    });

  it("(C18) holds no tip's middle inside the camera", async () => {
    const rows = await allRows();
    const inside = rows.flatMap((r) => TIERS.flatMap((tier) => TIPS.filter((t) => !(r.tips[t].wind[tier] < INSIDE)).map((t) => `seed ${r.seed}, ${r.pose}, ${tier}: ${t} ${mm(-r.tips[t].off[tier])} mm in`)));
    expect(inside, "(C18): tips' middles inside the camera's own triangles").toEqual([]);
  });

  it("(C19) lays each tip that holds on the camera: its middle 9.5 to 15.6 mm from the outer skin", async () => {
    const rows = await allRows();
    const off = rows.flatMap((r) =>
      TIERS.flatMap((tier) => HOLDS.filter((t) => !(r.tips[t].off[tier] >= ON_LEAST_M - READ_M && r.tips[t].off[tier] <= ON_MOST_M + READ_M)).map((t) => `seed ${r.seed}, ${r.pose}, ${tier}: ${t} ${mm(r.tips[t].off[tier])} mm`)),
    );
    expect(off, `(C19): holding tips' middles not ${mm(ON_LEAST_M)} to ${mm(ON_MOST_M)} mm outside the camera (under 0: inside)`).toEqual([]);
  });

  it("(C20) sinks no last joint's drawn skin more than 2.8 mm into the camera, on either tier", async () => {
    const rows = await allRows();
    const deep = rows.flatMap((r) =>
      TIERS.flatMap((tier) => TIPS.filter((t) => !(r.skin[tier][t].deepest <= SKIN_IN_M + READ_M)).map((t) => `seed ${r.seed}, ${r.pose}, ${tier}: ${t} ${mm(r.skin[tier][t].deepest)} mm (${r.skin[tier][t].inside} of ${r.skin[tier][t].points} points in)`)),
    );
    expect(deep, `(C20): last joints with skin over ${mm(SKIN_IN_M)} mm inside the camera`).toEqual([]);
  });

  it("(C21) holds no tip's middle before the lens barrel's rim or the flash window", async () => {
    const rows = await allRows();
    const before = rows.flatMap((r) =>
      TIPS.filter((t) => r.tips[t].before && (r.tips[t].pastBarrel <= 0 || r.tips[t].pastFlash <= 0)).map((t) => `seed ${r.seed}, ${r.pose}: ${t} ${r.tips[t].pastBarrel <= 0 ? `${mm(-r.tips[t].pastBarrel)} mm inside the barrel's circle` : `${mm(-r.tips[t].pastFlash)} mm inside the window's outline`}`),
    );
    expect(before, "(C21): tips' middles before the lens barrel or the flash window, seen along the lens").toEqual([]);
  });
});
