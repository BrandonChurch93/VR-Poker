// `npm run men:holds`: WHERE VINCE'S AND DONNIE'S GLASS IS WHILE EACH LIFTS IT, DRINKS AND SETS IT DOWN (the
// lead's rulings B510 and B621, Dec 5, 2026), read from each man's built body file as it is on this machine.
// It writes, for each man, src/scenes/<man>/built/glass.json in the form of src/scenes/sal/built/glass.json
// (`grab`, `back`, `steps` of every sip, and the hand that lifts: "R"), and beside this file
// holds.measured.json: what the table's one glass does in his hand by those rows (the finger pads to its wall
// at every held step, its rim to his lips, its tilt), with the sha256 of the body and head files it was
// measured on; and under `fans` what the table's fan of five does in his left hand (rulings B505 and B651, 4:
// the pads of the left hand to the nearest card at every step of every performance with the cards in the hand).
// It also writes lips.measured.json beside this file (the lead's B1257 (2) and B1266): where each sip's lips'
// step is aimed against the lips of the built head, in the man's build frame (`measureLips`).
// The hand's deepest inside the glass is read on its SURFACE (the lead's B1276 (4)): its points and every
// triangle between them, each against the glass directly (`handDeepestOf`); its points alone are printed beside.
// `npm run men:holds -- --check` writes nothing and fails where a file differs.
// `npm run men:holds -- --print [--dir <folder>]` writes nothing and prints the rows and the measures of the
// files in <folder> (named as in public/assets/men/: <man>-body.<tier>.glb, <man>-head.<tier>.glb), one line a
// sip, with the bars of B621 beside them: for whoever poses the sips, to measure as he poses.
//
// The rows, from the body file alone (no breath, `man.pose`):
//   grab: before the hand's highest step and below the middle of its rise, the step the right hold moved least
//         to reach (the hand's pause at the glass); of equal steps the last. The glass is at rest up to and at
//         this step and is carried from the hold's pose at it.
//   back: after the hand's highest step, the first step at which the right hold is in the pose it had at
//         `grab` again (to 0.05 mm and 0.01 degrees); with none, the step nearest it (said in the measures).
// The table carries its glass as it carries Sal's: rigidly from its rest by the turn and the move of the hold
// since `grab` (`salSipGlassPose`, src/scenes/table/glass.ts), so a hand that is not at the glass at `grab`
// carries it at that same distance from the hand. The measures say how far that is.
// Never part of the site: nothing under src/ imports this file.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { config } from "../../core/config";
import type { Pose, Quat, Vec3 } from "../../core/world";
import { emptyWorld } from "../../core/world";
import { headOf, type Head } from "../../faces/head";
import { joinDonnie, seatDonnie } from "../donnie/built/man";
import { parseGlb } from "../sal/built/testing";
import { fanCardPose } from "../table/cards";
import { salSipGlassPose } from "../table/glass";
import { kindOf, qTurn } from "../table/kinds";
import { TABLE } from "../table/layout";
import { setTable } from "../table/setup";
import { joinVince, seatVince } from "../vince/built/man";
import { fanDownAt, fanHoldOf } from "./holds";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const HELD_MEN = ["Vince", "Donnie"] as const;
export type HeldManName = (typeof HELD_MEN)[number];
export type FileSet = "rough" | "film";
const SETS: readonly FileSet[] = ["rough", "film"];

/** Where the men's files are read from: public/assets/men/, or the folder named after `--dir` (a body's builder's own files). */
const dirArg = process.argv.indexOf("--dir");
const menDir = dirArg >= 0 && process.argv[dirArg + 1] ? resolve(process.argv[dirArg + 1]!) : join(repo, "public", "assets", "men");
export const menFile = (man: HeldManName, part: "body" | "head", set: FileSet): string => join(menDir, `${man.toLowerCase()}-${part}.${set}.glb`);
export const glassFileOf = (man: HeldManName): string => join(repo, "src", "scenes", man.toLowerCase(), "built", "glass.json");
export const MEASURED_FILE = join(repo, "src", "scenes", "men", "holds.measured.json");
/** Where each sip's lips' step is aimed against the built head's lips (`measureLips`): for whoever poses the sips. */
export const LIPS_FILE = join(repo, "src", "scenes", "men", "lips.measured.json");
const sha256 = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");

interface Joined {
  root: THREE.Group;
  body: { holds: { L: THREE.Object3D; R: THREE.Object3D } };
  head: Head | null;
  clips: ReadonlyMap<string, { steps: number }>;
  pose(name: string, step: number): void;
  drawAt(world: never, tick: number, options?: { play?: { name: string; step: number } }): unknown;
  dispose(): void;
}

/** A man joined from his files on this machine, seated; with his head when `withHead` (the lips are the head's). */
export const joinHeld = async (man: HeldManName, set: FileSet, withHead = false): Promise<Joined> => {
  const body = await parseGlb(menFile(man, "body", set));
  const head = withHead ? headOf(man, set, (await parseGlb(menFile(man, "head", set))).scene) : undefined;
  if (man === "Vince") {
    const m = joinVince({ config, body: body.scene, animations: body.animations, tier: set, head });
    seatVince(m, config);
    return m as unknown as Joined;
  }
  const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
  seatDonnie(m, config);
  return m as unknown as Joined;
};

const poseOf = (o: THREE.Object3D): Pose => {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  o.getWorldPosition(p);
  o.getWorldQuaternion(q);
  return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
};
const dist = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const turnBetweenDeg = (a: Readonly<Quat>, b: Readonly<Quat>): number => {
  const dot = Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]));
  return (2 * Math.acos(dot) * 180) / Math.PI;
};

export interface GlassRowOut {
  grab: number;
  back: number;
  steps: number;
}
export interface RowsOf {
  rows: Record<string, GlassRowOut>;
  /** For each sip: how far the hold at `back` is from its pose at `grab`, with no breath. */
  backFromGrab: Record<string, { mm: number; deg: number }>;
}

/** The right hold's pose at every step of a performance, with no breath. */
const holdSteps = (man: Joined, name: string): Pose[] => {
  const steps = man.clips.get(name)!.steps;
  const out: Pose[] = [];
  for (let s = 0; s < steps; s++) {
    man.pose(name, s);
    man.root.updateMatrixWorld(true);
    out.push(poseOf(man.body.holds.R));
  }
  return out;
};

/** The rows of a man's sips from his joined body (see the head of this file). */
export const rowsOf = (man: Joined, who: HeldManName): RowsOf => {
  const rows: Record<string, GlassRowOut> = {};
  const backFromGrab: RowsOf["backFromGrab"] = {};
  const names = [...man.clips.keys()].filter((n) => n.startsWith(`${who.toLowerCase()}.action.sip.`)).sort();
  if (names.length === 0) throw new Error(`men:holds: ${who}'s body file holds no sip`);
  for (const name of names) {
    const hold = holdSteps(man, name);
    const steps = hold.length;
    const ys = hold.map((h) => h.p[1]);
    const high = Math.max(...ys);
    const low = Math.min(...ys);
    const top = ys.findIndex((y) => y >= high - 1e-6);
    const lastTop = ys.length - 1 - [...ys].reverse().findIndex((y) => y >= high - 1e-6);
    const middle = (low + high) / 2;
    let grab = -1;
    let least = Infinity;
    for (let s = 1; s < top && ys[s]! < middle; s++) {
      const moved = dist(hold[s]!.p, hold[s - 1]!.p);
      if (moved <= least + 1e-7) {
        least = moved;
        grab = s;
      }
    }
    if (grab < 0) throw new Error(`men:holds: ${name}: no step before the hand's highest and below the middle of its rise`);
    let back = -1;
    let nearest = Infinity;
    for (let s = lastTop + 1; s < steps; s++) {
      const mm = dist(hold[s]!.p, hold[grab]!.p) * 1000;
      const deg = turnBetweenDeg(hold[s]!.q, hold[grab]!.q);
      if (mm <= 0.05 && deg <= 0.01) {
        back = s;
        break;
      }
      if (mm + deg < nearest) {
        nearest = mm + deg;
        back = s;
      }
    }
    if (back < 0) throw new Error(`men:holds: ${name}: no step after the hand's highest`);
    rows[name] = { grab, back, steps };
    backFromGrab[name] = { mm: dist(hold[back]!.p, hold[grab]!.p) * 1000, deg: turnBetweenDeg(hold[back]!.q, hold[grab]!.q) };
  }
  return { rows, backFromGrab };
};

const FINGERS = ["thumb", "index", "middle", "ring", "little"] as const;
type Side = "L" | "R";
/** The last bone of each finger of a hand; Donnie's little finger is named `pinky`. */
const tipBone = (finger: (typeof FINGERS)[number], side: Side = "R"): RegExp => (finger === "little" ? new RegExp(`^(little|pinky)_3_${side}$`) : new RegExp(`^${finger}_3_${side}$`));
const handBone = (side: Side): RegExp => new RegExp(`^(hand|thumb_\\d|index_\\d|middle_\\d|ring_\\d|little_\\d|pinky_\\d)_${side}$`);

interface HandPoints {
  mesh: THREE.SkinnedMesh;
  /** Vertices of the skin that the last bone of each finger carries most of. */
  pads: Record<(typeof FINGERS)[number], number[]>;
  /** Every vertex the hand's bones carry most of; and beside each, the bone that carries most of it. */
  hand: number[];
  bones: string[];
  /** The hand's SURFACE: every triangle of the skin whose three corners are all the hand's points, three indices each. */
  tris: number[];
}

/** How far a point in the glass's own frame stands outside its solid (under 0: inside): the signed distance to a solid cylinder. */
const outsideSolid = (x: number, y: number, z: number, radius: number, halfH: number): number => {
  const dr = Math.hypot(x, z) - radius;
  const dy = Math.abs(y) - halfH;
  return dr > 0 && dy > 0 ? Math.hypot(dr, dy) : Math.max(dr, dy);
};

const GOLD = (Math.sqrt(5) - 1) / 2;
/** The least of a convex function over 0..hi (golden section; the ends are read too). */
const leastOver = (f: (t: number) => number, hi: number): number => {
  let a = 0;
  let b = hi;
  let least = Math.min(f(a), f(b));
  if (hi <= 0) return least;
  let c = b - GOLD * (b - a);
  let d = a + GOLD * (b - a);
  let fc = f(c);
  let fd = f(d);
  for (let k = 0; k < 28; k++) {
    if (fc < fd) {
      b = d;
      d = c;
      fd = fc;
      c = b - GOLD * (b - a);
      fc = f(c);
    } else {
      a = c;
      c = d;
      fc = fd;
      d = a + GOLD * (b - a);
      fd = f(d);
    }
    least = Math.min(least, fc, fd);
  }
  return least;
};

/**
 * The deepest of a flat triangle in a solid cylinder (the glass in its own frame: its axis y, `radius`, `halfH`):
 * the least over the triangle of how far a point stands outside the solid (under 0: inside), by the triangle
 * directly and not by points across it. The signed distance to a convex solid is convex, so its least over the
 * triangle is found by two golden sections, one inside the other.
 */
export const triangleDeepest = (a: Readonly<Vec3>, b: Readonly<Vec3>, c: Readonly<Vec3>, radius: number, halfH: number): number => {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
  return leastOver((s) => leastOver((r) => outsideSolid(a[0] + s * ux + r * wx, a[1] + s * uy + r * wy, a[2] + s * uz + r * wz, radius, halfH), 1 - s), 1);
};

export interface HandDeepest {
  /** The deepest of the hand's POINTS (its skin's vertices): how the hand was read before B1276 (4). m, under 0 inside. */
  points: number;
  /** The deepest of the hand's SURFACE: the points and every triangle between them, each against the solid directly. m. */
  surface: number;
  /** How many points and how many triangles were read. */
  pointsRead: number;
  trianglesRead: number;
  /**
   * Where the surface is deepest: the skin's vertices at the corners of that triangle (one vertex where a point is
   * the deepest), the bone that carries most of each, and how far their middle stands above the glass's middle
   * height in the glass's own frame, m.
   */
  where: { vertices: number[]; bones: string[]; aboveMiddle: number };
}

/**
 * THE HAND'S SURFACE AGAINST THE GLASS (the lead's B1276 (4), Dec 5, 2026). A hand of few points (the rough
 * tier's) can stand in the glass with every point of it outside: the skin is drawn as flat triangles between
 * the points, and a triangle crosses the wall where its corners do not. So the inside measure reads each
 * triangle against the solid directly: `outsideSolid` is the signed distance to a solid cylinder, which is
 * convex, so its least over a flat triangle is found by a search (two golden sections, one inside the other,
 * across the triangle; to under 0.001 mm), and it is run only on the triangles that can be deeper than the
 * deepest found so far (no point of a triangle is deeper than its deepest corner by more than its longest
 * edge / sqrt 3). `inv` takes the room into the glass's own frame as it is carried now.
 */
const handDeepestOf = (hands: readonly HandPoints[], inv: THREE.Matrix4, radius: number, halfH: number): HandDeepest => {
  const v = new THREE.Vector3();
  let points = Infinity;
  let pointsRead = 0;
  let trianglesRead = 0;
  let where: HandDeepest["where"] = { vertices: [], bones: [], aboveMiddle: 0 };
  const posed: { at: Map<number, number>; xyz: Float64Array; out: Float64Array; tris: number[]; bones: string[] }[] = [];
  for (const h of hands) {
    const at = new Map<number, number>();
    const xyz = new Float64Array(h.hand.length * 3);
    const out = new Float64Array(h.hand.length);
    h.hand.forEach((i, k) => {
      h.mesh.getVertexPosition(i, v).applyMatrix4(h.mesh.matrixWorld).applyMatrix4(inv);
      at.set(i, k);
      xyz[k * 3] = v.x;
      xyz[k * 3 + 1] = v.y;
      xyz[k * 3 + 2] = v.z;
      out[k] = outsideSolid(v.x, v.y, v.z, radius, halfH);
      if (out[k]! < points) {
        points = out[k]!;
        where = { vertices: [i], bones: [h.bones[k]!], aboveMiddle: v.y };
      }
    });
    pointsRead += h.hand.length;
    trianglesRead += h.tris.length / 3;
    posed.push({ at, xyz, out, tris: h.tris, bones: h.bones });
  }
  let surface = points;
  for (const p of posed) {
    for (let t = 0; t < p.tris.length; t += 3) {
      const a = p.at.get(p.tris[t]!)!;
      const b = p.at.get(p.tris[t + 1]!)!;
      const c = p.at.get(p.tris[t + 2]!)!;
      const ax = p.xyz[a * 3]!, ay = p.xyz[a * 3 + 1]!, az = p.xyz[a * 3 + 2]!;
      const ux = p.xyz[b * 3]! - ax, uy = p.xyz[b * 3 + 1]! - ay, uz = p.xyz[b * 3 + 2]! - az;
      const wx = p.xyz[c * 3]! - ax, wy = p.xyz[c * 3 + 1]! - ay, wz = p.xyz[c * 3 + 2]! - az;
      const longest = Math.max(Math.hypot(ux, uy, uz), Math.hypot(wx, wy, wz), Math.hypot(ux - wx, uy - wy, uz - wz));
      if (Math.min(p.out[a]!, p.out[b]!, p.out[c]!) - longest / Math.sqrt(3) >= surface) continue;
      const least = triangleDeepest([ax, ay, az], [ax + ux, ay + uy, az + uz], [ax + wx, ay + wy, az + wz], radius, halfH);
      if (least < surface) {
        surface = least;
        where = { vertices: [p.tris[t]!, p.tris[t + 1]!, p.tris[t + 2]!], bones: [p.bones[a]!, p.bones[b]!, p.bones[c]!], aboveMiddle: ay + (uy + wy) / 3 };
      }
    }
  }
  return { points, surface, pointsRead, trianglesRead, where };
};

/** A hand's points (the right, unless the left is asked for) in every skinned mesh of the body: by the bone that carries most of each vertex. */
const handPointsOf = (man: Joined, side: Side = "R"): HandPoints[] => {
  const HAND_BONE = handBone(side);
  const out: HandPoints[] = [];
  man.root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const index = mesh.geometry.getAttribute("skinIndex");
    const weight = mesh.geometry.getAttribute("skinWeight");
    if (!index || !weight) return;
    const names = mesh.skeleton.bones.map((b) => b.name);
    const pads = { thumb: [], index: [], middle: [], ring: [], little: [] } as HandPoints["pads"];
    const hand: number[] = [];
    const bones: string[] = [];
    for (let i = 0; i < index.count; i++) {
      let most = 0;
      for (let k = 1; k < 4; k++) if (weight.getComponent(i, k) > weight.getComponent(i, most)) most = k;
      const bone = names[index.getComponent(i, most)] ?? "";
      if (!HAND_BONE.test(bone)) continue;
      hand.push(i);
      bones.push(bone);
      for (const f of FINGERS) if (tipBone(f, side).test(bone)) pads[f].push(i);
    }
    if (hand.length === 0) return;
    const own = new Set(hand);
    const tris: number[] = [];
    const faces = mesh.geometry.getIndex();
    const corners = faces ? faces.count : index.count;
    for (let t = 0; t + 2 < corners; t += 3) {
      const a = faces ? faces.getX(t) : t;
      const b = faces ? faces.getX(t + 1) : t + 1;
      const c = faces ? faces.getX(t + 2) : t + 2;
      if (own.has(a) && own.has(b) && own.has(c)) tris.push(a, b, c);
    }
    out.push({ mesh, pads, hand, bones, tris });
  });
  if (out.length === 0) throw new Error(`men:holds: no skinned mesh carries the ${side === "R" ? "right" : "left"} hand`);
  return out;
};

/** A point of a lip: where it is, and how far the lip's shape moves it. */
export interface LipPoint {
  at: THREE.Vector3;
  far: number;
}

/**
 * One point a place (the lead's B1805 (4)): a head's file may hold a point several times over at one place (where
 * its skin is cut for the picture laid on it, or for a hard edge), and a mean over the file's points then counts
 * that place several times, so the mouth moved when a head was written again with other cuts and no lip moved
 * (Vince's rough head of a291090d: the rim 4.6 mm from the lips against 5, MEASURED by the men's builder). Points
 * nearer than a micrometre on each axis are one place; of them the one the shape moves farthest is kept, and the
 * order of the places is the order each is first met in.
 */
export const onePointAPlace = <T extends LipPoint>(points: readonly T[]): T[] => {
  const PLACE_M = 1e-6;
  const places = new Map<string, T>();
  for (const point of points) {
    const key = `${Math.round(point.at.x / PLACE_M)},${Math.round(point.at.y / PLACE_M)},${Math.round(point.at.z / PLACE_M)}`;
    const held = places.get(key);
    if (!held) places.set(key, point);
    else if (point.far > held.far) places.set(key, { ...held, far: point.far });
  }
  return [...places.values()];
};

/**
 * Between the lips, at their front, as `npm run sal:places` finds Sal's mouth (src/scenes/sal/built/places.tool.ts):
 * a lip is the places a lip's shape (`mouthRollUpper`, `mouthRollLower`) moves more than half as far as the place
 * it moves the most; here over every skin of the head that carries the shape (a head may be cut into several),
 * each place counted once (`onePointAPlace`).
 */
export const mouthOf = (head: Pick<Head, "skins" | "root">): THREE.Vector3 => lipsOf(head).mouth;

export interface Lips {
  /** The point between the lips at their front. */
  mouth: THREE.Vector3;
  /** Both lips' points, in the room. */
  points: THREE.Vector3[];
  /** The head's own forward, right and up in the room. */
  forward: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
}

/** The shapes a lip is found by: the points a lip's shapes move more than half as far as the point they move the most. */
export interface LipShapes { upper: readonly string[]; lower: readonly string[] }
/** As `npm run sal:places` finds Sal's mouth, and as every measure of Vince and Donnie here does. */
export const LIPS_BY_ROLL: LipShapes = { upper: ["mouthRollUpper"], lower: ["mouthRollLower"] };

/**
 * A reader of the lips as they are NOW (the face's shapes and the bones as last drawn): which points are a lip's
 * is found once, at the call (by the shapes' own moves, which no pose changes); each read then takes those points alone.
 * `by`: the shapes that find each lip (a point's move is the most any of a lip's shapes moves it); left out, the roll shapes.
 */
export const lipsReaderOf = (head: Pick<Head, "skins" | "root">, by: LipShapes = LIPS_BY_ROLL): (() => Lips) => {
  type Reader = THREE.Mesh & { getVertexPosition(i: number, v: THREE.Vector3): THREE.Vector3 };
  const lipOf = (shapes: readonly string[]): { mesh: Reader; i: number }[] => {
    const every: { mesh: Reader; i: number; far: number; at: THREE.Vector3 }[] = [];
    const d = new THREE.Vector3();
    for (const skin of head.skins) {
      const moves = shapes.map((shape) => (skin.at[shape] === undefined ? undefined : skin.mesh.geometry.morphAttributes.position?.[skin.at[shape]!])).filter((m) => m !== undefined);
      if (moves.length === 0) continue;
      for (let i = 0; i < moves[0]!.count; i++) {
        let far = 0;
        for (const m of moves) far = Math.max(far, d.fromBufferAttribute(m!, i).length());
        // Where the point is as the head stands at the call: copies of a point are told by their place.
        if (far > 0) every.push({ mesh: skin.mesh as Reader, i, far, at: (skin.mesh as Reader).getVertexPosition(i, new THREE.Vector3()).applyMatrix4(skin.mesh.matrixWorld) });
      }
    }
    if (every.length === 0) throw new Error(`men:holds: no skin of the head carries the shape ${shapes.join(" or ")}`);
    const all = onePointAPlace(every);
    const most = Math.max(...all.map((x) => x.far));
    return all.filter((x) => x.far > most / 2);
  };
  const upperOf = lipOf(by.upper);
  const lowerOf = lipOf(by.lower);
  const mean = (vs: THREE.Vector3[]): THREE.Vector3 => vs.reduce((sum, v) => sum.add(v), new THREE.Vector3()).multiplyScalar(1 / vs.length);
  return () => {
    const at = (list: { mesh: Reader; i: number }[]): THREE.Vector3[] => list.map((x) => x.mesh.getVertexPosition(x.i, new THREE.Vector3()).applyMatrix4(x.mesh.matrixWorld));
    const upper = at(upperOf);
    const lower = at(lowerOf);
    const forward = new THREE.Vector3(0, 0, 1).transformDirection(head.root.matrixWorld);
    const mouth = mean(upper).add(mean(lower)).multiplyScalar(0.5);
    const front = Math.max(...[...upper, ...lower].map((v) => v.dot(forward)));
    return {
      mouth: mouth.addScaledVector(forward, front - mouth.dot(forward)),
      points: [...upper, ...lower],
      forward,
      right: new THREE.Vector3(1, 0, 0).transformDirection(head.root.matrixWorld),
      up: new THREE.Vector3(0, 1, 0).transformDirection(head.root.matrixWorld),
    };
  };
};

/** The lips now (as `lipsReaderOf`, read once). */
const lipsOf = (head: Pick<Head, "skins" | "root">): Lips => lipsReaderOf(head)();

/**
 * How far a thing's points stand THROUGH the lips (the lead's B954 (4)): of the points that lie within the
 * lips' own width and height as the head faces, the most any stands behind the lip point nearest it across
 * the face, along the head's forward (mm). Over 0: through the lips by that; under 0: in front of them by
 * that; null: no point comes within the lips' width and height.
 */
export const throughLipsMm = (lips: { points: THREE.Vector3[]; forward: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3 }, points: readonly THREE.Vector3[]): number | null => {
  const flat = lips.points.map((p) => ({ r: p.dot(lips.right), u: p.dot(lips.up), f: p.dot(lips.forward) }));
  const r0 = Math.min(...flat.map((p) => p.r));
  const r1x = Math.max(...flat.map((p) => p.r));
  const u0 = Math.min(...flat.map((p) => p.u));
  const u1 = Math.max(...flat.map((p) => p.u));
  let most: number | null = null;
  for (const p of points) {
    const r = p.dot(lips.right);
    const u = p.dot(lips.up);
    if (r < r0 || r > r1x || u < u0 || u > u1) continue;
    let nearest = flat[0]!;
    let least = Infinity;
    for (const q of flat) {
      const d = (q.r - r) ** 2 + (q.u - u) ** 2;
      if (d < least) {
        least = d;
        nearest = q;
      }
    }
    const past = (nearest.f - p.dot(lips.forward)) * 1000;
    if (most === null || past > most) most = past;
  }
  return most;
};

const r1 = (v: number): number => Math.round(v * 10) / 10;

export interface SipMeasure {
  grab: number;
  back: number;
  steps: number;
  /** The hold at `back` from its pose at `grab`, no breath: what is left of the glass's way back to its rest. */
  backFromGrabMm: number;
  backFromGrabDeg: number;
  /** With breath (tick = step x 4): the carried glass from its rest at `grab` and at `back`, mm (the breath between the pose the carry starts from and the pose drawn). */
  carriedFromRestAtGrabMm: number;
  carriedFromRestAtBackMm: number;
  /** At `grab`, the glass at rest: the right hold from the glass's middle, and from its axis. */
  holdToGlassMiddleAtGrabMm: number;
  holdToGlassAxisAtGrabMm: number;
  /** At `grab`: each finger's pad from the glass's wall, mm; under 0 is inside the glass. */
  padsAtGrabMm: Record<string, number>;
  /**
   * Over the held steps (grab < step < back): the nearest finger pad to the wall at each step, its least and its
   * most; and the deepest of the hand inside the glass (under 0). `handDeepestMm` reads the hand's SURFACE (the
   * lead's B1276 (4): its points and every triangle between them, each against the glass directly, `handDeepestOf`);
   * `handDeepestPointMm` reads its points alone, as the measure did before; `handPointsRead` and
   * `handTrianglesRead`: how many of each the hand has.
   */
  nearestPadLeastMm: number;
  nearestPadMostMm: number;
  handDeepestMm: number;
  handDeepestPointMm: number;
  /**
   * Where the surface is deepest, at the first step of that depth: the skin's vertices at the corners of that
   * triangle (one where a point is the deepest), the bone that carries most of each, and how far their middle
   * stands above the glass's middle height (the rim is 42.5 mm above it).
   */
  handDeepestWhere: { step: number; vertices: number[]; bones: string[]; aboveMiddleMm: number } | null;
  handPointsRead: number;
  handTrianglesRead: number;
  /**
   * Held steps at which the nearest pad is within the bar (0 to 3 mm outside) and the hand's surface is nowhere
   * more than 1 mm inside; `heldStepsInBarByPoints`: the same count by the hand's points alone, as it was before.
   */
  heldStepsInBar: number;
  heldStepsInBarByPoints: number;
  heldSteps: number;
  /** The rim's nearest point to between the lips: the least over the held steps, and its step. Null with no head joined. */
  rimToLipsLeastMm: number | null;
  rimToLipsStep: number | null;
  /**
   * The rim against the lips with its sign (the lead's B954 (4)). `rimThroughLipsMostMm`: over the held steps, the
   * most a point of the rim within the lips' width and height stands behind the lip point nearest it across the
   * face (`throughLipsMm`; over 0 the rim is through the lips by that, under 0 in front of them; null: the rim
   * never comes within the lips' width and height, or no head is joined), and its step. `rimToLipsSignedMm`: the
   * least distance above where the rim is never through the lips, and less than 0, by how far through, where it is.
   */
  rimThroughLipsMostMm: number | null;
  rimThroughLipsStep: number | null;
  rimToLipsSignedMm: number | null;
  /** The glass's axis from upright at that step, and its most over the sip, degrees. */
  tiltAtLipsDeg: number | null;
  tiltMostDeg: number;
  /** The first step of that most tilt. Null where the glass never tilts. */
  tiltMostStep: number | null;
  /** The glass's middle above its rest at its highest, mm. */
  liftMostMm: number;
}

/** The measures of every sip of one man on one set of files, by the rows given. */
export const measureMan = async (who: HeldManName, set: FileSet, rows: Record<string, GlassRowOut>): Promise<Record<string, SipMeasure>> => {
  const man = await joinHeld(who, set, true);
  try {
    const world = emptyWorld(config, 2);
    setTable(world.things);
    const thing = world.things.list.find((t) => t.id === `glass.${who}`);
    if (!thing) throw new Error(`men:holds: the table sets no glass.${who}`);
    const rest: Pose = { p: [...thing.p] as Vec3, q: [...thing.q] as Quat };
    const kind = kindOf("glass");
    const radius = kind.size[0] / 2;
    const halfH = kind.size[1] / 2;
    const hands = handPointsOf(man);
    const v = new THREE.Vector3();
    const inv = new THREE.Matrix4();
    const m = new THREE.Matrix4();
    /** How far a room point is outside the glass's solid (under 0: inside), with the glass at `pose`. */
    const outside = (point: THREE.Vector3): number => {
      const x = point.clone().applyMatrix4(inv);
      const dr = Math.hypot(x.x, x.z) - radius;
      const dy = Math.abs(x.y) - halfH;
      return dr > 0 && dy > 0 ? Math.hypot(dr, dy) : Math.max(dr, dy);
    };
    /** The rim in the glass's own frame: 360 points of the circle of its radius at its top. */
    const rimPoints = Array.from({ length: 360 }, (_, k) => new THREE.Vector3(radius * Math.cos((k * Math.PI) / 180), halfH, radius * Math.sin((k * Math.PI) / 180)));
    const setGlass = (pose: Pose): void => {
      m.compose(new THREE.Vector3(...pose.p), new THREE.Quaternion(...pose.q), new THREE.Vector3(1, 1, 1));
      inv.copy(m).invert();
    };
    const padsNow = (): Record<string, number> => {
      const out: Record<string, number> = {};
      for (const f of FINGERS) {
        let least = Infinity;
        for (const h of hands) for (const i of h.pads[f]) least = Math.min(least, outside(h.mesh.getVertexPosition(i, v).applyMatrix4(h.mesh.matrixWorld)));
        out[f] = least;
      }
      return out;
    };
    /** The hand's deepest against the glass as it is carried now: its points alone, and its surface (B1276 (4)). */
    const handDeepestNow = (): HandDeepest => handDeepestOf(hands, inv, radius, halfH);
    const out: Record<string, SipMeasure> = {};
    for (const [name, row] of Object.entries(rows)) {
      man.pose(name, row.grab);
      man.root.updateMatrixWorld(true);
      const atGrab = poseOf(man.body.holds.R);
      man.pose(name, row.back);
      man.root.updateMatrixWorld(true);
      const atBack = poseOf(man.body.holds.R);
      const drawn = (s: number): Pose => {
        man.drawAt(world as never, s * 4, { play: { name, step: s } });
        man.root.updateMatrixWorld(true);
        return poseOf(man.body.holds.R);
      };
      const carried = (now: Pose): Pose => salSipGlassPose(now, atGrab, rest, TABLE.feltY);
      const grabNow = drawn(row.grab);
      setGlass(rest);
      const padsAtGrab = padsNow();
      const sip: SipMeasure = {
        grab: row.grab,
        back: row.back,
        steps: row.steps,
        backFromGrabMm: r1(dist(atBack.p, atGrab.p) * 1000),
        backFromGrabDeg: Math.round(turnBetweenDeg(atBack.q, atGrab.q) * 100) / 100,
        carriedFromRestAtGrabMm: r1(dist(carried(grabNow).p, rest.p) * 1000),
        carriedFromRestAtBackMm: 0,
        holdToGlassMiddleAtGrabMm: r1(dist(grabNow.p, rest.p) * 1000),
        holdToGlassAxisAtGrabMm: r1(Math.hypot(grabNow.p[0] - rest.p[0], grabNow.p[2] - rest.p[2]) * 1000),
        padsAtGrabMm: Object.fromEntries(Object.entries(padsAtGrab).map(([f, d]) => [f, r1(d * 1000)])),
        nearestPadLeastMm: Infinity,
        nearestPadMostMm: -Infinity,
        handDeepestMm: Infinity,
        handDeepestPointMm: Infinity,
        handDeepestWhere: null,
        handPointsRead: 0,
        handTrianglesRead: 0,
        heldStepsInBar: 0,
        heldStepsInBarByPoints: 0,
        heldSteps: 0,
        rimToLipsLeastMm: null,
        rimToLipsStep: null,
        rimThroughLipsMostMm: null,
        rimThroughLipsStep: null,
        rimToLipsSignedMm: null,
        tiltAtLipsDeg: null,
        tiltMostDeg: 0,
        tiltMostStep: null,
        liftMostMm: 0,
      };
      sip.carriedFromRestAtBackMm = r1(dist(carried(drawn(row.back)).p, rest.p) * 1000);
      let rimLeast = Infinity;
      for (let s = row.grab + 1; s < row.back; s++) {
        const pose = carried(drawn(s));
        setGlass(pose);
        const nearest = Math.min(...Object.values(padsNow())) * 1000;
        const deep = handDeepestNow();
        const deepest = deep.surface * 1000;
        sip.heldSteps += 1;
        sip.nearestPadLeastMm = Math.min(sip.nearestPadLeastMm, nearest);
        sip.nearestPadMostMm = Math.max(sip.nearestPadMostMm, nearest);
        if (deepest < sip.handDeepestMm) sip.handDeepestWhere = { step: s, vertices: deep.where.vertices, bones: deep.where.bones, aboveMiddleMm: r1(deep.where.aboveMiddle * 1000) };
        sip.handDeepestMm = Math.min(sip.handDeepestMm, deepest);
        sip.handDeepestPointMm = Math.min(sip.handDeepestPointMm, deep.points * 1000);
        sip.handPointsRead = deep.pointsRead;
        sip.handTrianglesRead = deep.trianglesRead;
        if (nearest >= 0 && nearest <= 3 && deepest >= -1) sip.heldStepsInBar += 1;
        if (nearest >= 0 && nearest <= 3 && deep.points * 1000 >= -1) sip.heldStepsInBarByPoints += 1;
        const axis = qTurn(pose.q, [0, 1, 0]);
        const tilt = (Math.acos(Math.max(-1, Math.min(1, axis[1]))) * 180) / Math.PI;
        if (tilt > sip.tiltMostDeg) sip.tiltMostStep = s;
        sip.tiltMostDeg = Math.max(sip.tiltMostDeg, tilt);
        sip.liftMostMm = Math.max(sip.liftMostMm, (pose.p[1] - rest.p[1]) * 1000);
        if (man.head) {
          // The rim: the circle of the glass's radius at its top. Its nearest point to between the lips.
          const lips = lipsOf(man.head);
          const through = throughLipsMm(lips, rimPoints.map((p) => p.clone().applyMatrix4(m)));
          if (through !== null && (sip.rimThroughLipsMostMm === null || through > sip.rimThroughLipsMostMm)) {
            sip.rimThroughLipsMostMm = r1(through);
            sip.rimThroughLipsStep = s;
          }
          const mouth = lips.mouth.applyMatrix4(inv);
          const out2 = Math.hypot(mouth.x, mouth.z);
          const rim = Math.hypot(out2 - radius, mouth.y - halfH) * 1000;
          if (rim < rimLeast) {
            rimLeast = rim;
            sip.rimToLipsLeastMm = r1(rim);
            sip.rimToLipsStep = s;
            sip.tiltAtLipsDeg = r1(tilt);
          }
        }
      }
      if (sip.rimToLipsLeastMm !== null) sip.rimToLipsSignedMm = sip.rimThroughLipsMostMm !== null && sip.rimThroughLipsMostMm > 0 ? -sip.rimThroughLipsMostMm : sip.rimToLipsLeastMm;
      sip.nearestPadLeastMm = r1(sip.nearestPadLeastMm);
      sip.nearestPadMostMm = r1(sip.nearestPadMostMm);
      sip.handDeepestMm = r1(sip.handDeepestMm);
      sip.handDeepestPointMm = r1(sip.handDeepestPointMm);
      sip.tiltMostDeg = r1(sip.tiltMostDeg);
      sip.liftMostMm = r1(sip.liftMostMm);
      out[name] = sip;
    }
    return out;
  } finally {
    man.dispose();
  }
};

export interface FanStep {
  name: string;
  step: number;
  nearestPadMm: number;
  handDeepestMm: number;
}

/**
 * WHERE THE SIP'S LIPS' STEP IS AIMED, AGAINST THE BUILT HEAD'S LIPS (the lead's B1257 (2), Dec 5, 2026).
 * For one sip of one man on one set of files, at the held step where the rim's LOWEST point (the point of the
 * tilted rim the drink leaves by) comes nearest the point between his lips, as the table draws it (tick =
 * step x 4, with breath): the lips' point read from the head's file, the rim's lowest point and the right
 * hold, each in the man's BUILD frame (his body file's own axes named as the builder names them: x to his
 * left as the file has it, y = -(the file's z), z up; metres), and `moveM`: the lips' point less the rim's
 * lowest point, the move that carries the rim there with the tilt as it is. A new head moves the lips' point
 * and these rows with it; no number here is written by hand.
 */
export interface LipsAim {
  /** The held step at which the rim's lowest point is nearest the lips' point. */
  step: number;
  /** The rim's lowest point from the lips' point at that step, mm; and the rim's nearest point from it there. */
  rimLowestToLipsMm: number;
  rimNearestToLipsMm: number;
  /** The glass's axis from upright at that step, degrees. */
  tiltDeg: number;
  /**
   * The nearest finger pad to the wall and the deepest of the hand at that step, mm (under 0 is inside):
   * `handDeepestMm` of its surface (B1276 (4)), `handDeepestPointMm` of its points alone.
   */
  nearestPadMm: number;
  handDeepestMm: number;
  handDeepestPointMm: number;
  /** In the man's build frame, metres. */
  lipsM: Vec3;
  rimLowestM: Vec3;
  holdM: Vec3;
  /** `lipsM` less `rimLowestM`. */
  moveM: Vec3;
}
export interface LipsOfSet {
  /** sha256 of the head's file the lips were read from. */
  head: string;
  /** The lips' point in the head file's own frame (its root's), mm, with the man seated and no performance. */
  lipsInHeadMm: Vec3;
  /**
   * With the man seated and no performance (tick 0), in his build frame, metres: the point midway between the
   * head's two eyes, the lips' point, and the second less the first: where the built head's lips stand from
   * the point its eyes are set by. Null where the head's file names no eyes.
   */
  eyesM: Vec3 | null;
  lipsAtHomeM: Vec3;
  lipsFromEyesM: Vec3 | null;
  sips: Record<string, LipsAim>;
}

const r4 = (v: number): number => Math.round(v * 10000) / 10000;

/** The lips' aim of every sip of one man on one set of files, by the rows given (see `LipsAim`). */
export const measureLips = async (who: HeldManName, set: FileSet, rows: Record<string, GlassRowOut>): Promise<LipsOfSet> => {
  const man = await joinHeld(who, set, true);
  try {
    if (!man.head) throw new Error(`men:holds: ${who} ${set} joined with no head`);
    const world = emptyWorld(config, 2);
    setTable(world.things);
    const thing = world.things.list.find((t) => t.id === `glass.${who}`);
    if (!thing) throw new Error(`men:holds: the table sets no glass.${who}`);
    const rest: Pose = { p: [...thing.p] as Vec3, q: [...thing.q] as Quat };
    const kind = kindOf("glass");
    const radius = kind.size[0] / 2;
    const halfH = kind.size[1] / 2;
    const hands = handPointsOf(man);
    const v = new THREE.Vector3();
    const m = new THREE.Matrix4();
    const inv = new THREE.Matrix4();
    const outside = (point: THREE.Vector3): number => {
      const x = point.clone().applyMatrix4(inv);
      const dr = Math.hypot(x.x, x.z) - radius;
      const dy = Math.abs(x.y) - halfH;
      return dr > 0 && dy > 0 ? Math.hypot(dr, dy) : Math.max(dr, dy);
    };
    const rimPoints = Array.from({ length: 360 }, (_, k) => new THREE.Vector3(radius * Math.cos((k * Math.PI) / 180), halfH, radius * Math.sin((k * Math.PI) / 180)));
    const lipsNow = lipsReaderOf(man.head);
    /** A room point in the man's build frame. */
    const build = (p: THREE.Vector3): Vec3 => {
      const l = man.root.worldToLocal(p.clone());
      return [r4(l.x), r4(-l.z), r4(l.y)];
    };
    man.drawAt(world as never, 0);
    man.root.updateMatrixWorld(true);
    const inHead = man.head.root.worldToLocal(lipsNow().mouth.clone());
    const home = build(lipsNow().mouth);
    const eyes = man.head.eyes.left && man.head.eyes.right ? build(man.head.eyes.left.getWorldPosition(new THREE.Vector3()).add(man.head.eyes.right.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5)) : null;
    const out: LipsOfSet = {
      head: sha256(menFile(who, "head", set)),
      lipsInHeadMm: [r1(inHead.x * 1000), r1(inHead.y * 1000), r1(inHead.z * 1000)],
      eyesM: eyes,
      lipsAtHomeM: home,
      lipsFromEyesM: eyes ? [r4(home[0] - eyes[0]), r4(home[1] - eyes[1]), r4(home[2] - eyes[2])] : null,
      sips: {},
    };
    for (const [name, row] of Object.entries(rows)) {
      man.pose(name, row.grab);
      man.root.updateMatrixWorld(true);
      const atGrab = poseOf(man.body.holds.R);
      let best: LipsAim | null = null;
      let least = Infinity;
      for (let s = row.grab + 1; s < row.back; s++) {
        man.drawAt(world as never, s * 4, { play: { name, step: s } });
        man.root.updateMatrixWorld(true);
        const hold = poseOf(man.body.holds.R);
        const pose = salSipGlassPose(hold, atGrab, rest, TABLE.feltY);
        m.compose(new THREE.Vector3(...pose.p), new THREE.Quaternion(...pose.q), new THREE.Vector3(1, 1, 1));
        inv.copy(m).invert();
        const rim = rimPoints.map((p) => p.clone().applyMatrix4(m));
        const lowest = rim.reduce((a, b) => (b.y < a.y ? b : a));
        const mouth = lipsNow().mouth;
        const d = lowest.distanceTo(mouth);
        if (d >= least) continue;
        least = d;
        let pad = Infinity;
        for (const h of hands) for (const f of FINGERS) for (const i of h.pads[f]) pad = Math.min(pad, outside(h.mesh.getVertexPosition(i, v).applyMatrix4(h.mesh.matrixWorld)));
        const deep = handDeepestOf(hands, inv, radius, halfH);
        const axis = qTurn(pose.q, [0, 1, 0]);
        const lipsM = build(mouth);
        const rimLowestM = build(lowest);
        best = {
          step: s,
          rimLowestToLipsMm: r1(d * 1000),
          rimNearestToLipsMm: r1(Math.min(...rim.map((p) => p.distanceTo(mouth))) * 1000),
          tiltDeg: r1((Math.acos(Math.max(-1, Math.min(1, axis[1]))) * 180) / Math.PI),
          nearestPadMm: r1(pad * 1000),
          handDeepestMm: r1(deep.surface * 1000),
          handDeepestPointMm: r1(deep.points * 1000),
          lipsM,
          rimLowestM,
          holdM: build(new THREE.Vector3(...hold.p)),
          moveM: [r4(lipsM[0] - rimLowestM[0]), r4(lipsM[1] - rimLowestM[1]), r4(lipsM[2] - rimLowestM[2])],
        };
      }
      if (!best) throw new Error(`men:holds: ${name} has no held step`);
      out.sips[name] = best;
    }
    return out;
  } finally {
    man.dispose();
  }
};

export interface FanMeasure {
  /** The performances of his file, and their steps: those with the fan in the hand, those with it laid down (`fanDownAt`). */
  performances: number;
  heldSteps: number;
  downSteps: number;
  /** Each finger's pad to the nearest card's face or edge at step 0 of his first performance, mm; under 0 is inside a card. */
  at: { name: string; step: number };
  padsMm: Record<string, number>;
  /** Over the held steps: the nearest pad at its least and its most, and the hand's deepest point in a card. */
  nearestPadLeastMm: number;
  nearestPadMostMm: number;
  handDeepestMm: number;
  /** Held steps in the bar: the nearest pad 0 to 3 mm off a card and no point of the hand over 1 mm inside one. */
  heldStepsInBar: number;
  /** The step with the hand deepest in a card, and the step with the nearest pad farthest off. */
  deepest: FanStep;
  farthest: FanStep;
}

/**
 * What the table's fan of five does in a man's left hand (rulings B505 and B651, 4): at every step of every
 * performance of his file where his cards are in his hand, the table's cards are fanned at his left hold as the
 * table fans them (`fanHoldOf`, `fanCardPose`), and the left hand's points are measured against the five cards
 * (each a box of the card's size).
 */
export const measureFan = async (who: HeldManName, set: FileSet): Promise<FanMeasure> => {
  const man = await joinHeld(who, set);
  try {
    const world = emptyWorld(config, 2);
    const size = kindOf("card").size;
    const half = [size[0] / 2, size[1] / 2, size[2] / 2] as const;
    const hands = handPointsOf(man, "L");
    const v = new THREE.Vector3();
    const x = new THREE.Vector3();
    const invs = [0, 1, 2, 3, 4].map(() => new THREE.Matrix4());
    const m = new THREE.Matrix4();
    /** How far a room point is outside the nearest of the five cards (under 0: inside one). */
    const outside = (point: THREE.Vector3): number => {
      let least = Infinity;
      for (const inv of invs) {
        x.copy(point).applyMatrix4(inv);
        const dx = Math.abs(x.x) - half[0];
        const dy = Math.abs(x.y) - half[1];
        const dz = Math.abs(x.z) - half[2];
        const d = Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0);
        if (d < least) least = d;
      }
      return least;
    };
    const padsNow = (): Record<string, number> => {
      const out: Record<string, number> = {};
      for (const f of FINGERS) {
        let least = Infinity;
        for (const h of hands) for (const i of h.pads[f]) least = Math.min(least, outside(h.mesh.getVertexPosition(i, v).applyMatrix4(h.mesh.matrixWorld)));
        out[f] = least;
      }
      return out;
    };
    const handDeepestNow = (): number => {
      let least = Infinity;
      for (const h of hands) for (const i of h.hand) least = Math.min(least, outside(h.mesh.getVertexPosition(i, v).applyMatrix4(h.mesh.matrixWorld)));
      return least;
    };
    const names = [...man.clips.keys()];
    const out: FanMeasure = {
      performances: names.length,
      heldSteps: 0,
      downSteps: 0,
      at: { name: names[0] ?? "", step: 0 },
      padsMm: {},
      nearestPadLeastMm: Infinity,
      nearestPadMostMm: -Infinity,
      handDeepestMm: Infinity,
      heldStepsInBar: 0,
      deepest: { name: "", step: 0, nearestPadMm: 0, handDeepestMm: Infinity },
      farthest: { name: "", step: 0, nearestPadMm: -Infinity, handDeepestMm: 0 },
    };
    for (const name of names) {
      const steps = man.clips.get(name)!.steps;
      for (let s = 0; s < steps; s++) {
        if (fanDownAt(who, { name, step: s, as: "PLAYS" }, man.clips)) {
          out.downSteps += 1;
          continue;
        }
        man.drawAt(world as never, s * 4, { play: { name, step: s } });
        man.root.updateMatrixWorld(true);
        const hold = fanHoldOf(who, poseOf(man.body.holds.L));
        for (let i = 0; i < 5; i++) {
          const card = fanCardPose(hold, i, 5);
          m.compose(new THREE.Vector3(...card.p), new THREE.Quaternion(...card.q), new THREE.Vector3(1, 1, 1));
          invs[i]!.copy(m).invert();
        }
        const pads = padsNow();
        const nearest = Math.min(...Object.values(pads)) * 1000;
        const deepest = handDeepestNow() * 1000;
        if (name === out.at.name && s === 0) out.padsMm = Object.fromEntries(Object.entries(pads).map(([f, d]) => [f, r1(d * 1000)]));
        out.heldSteps += 1;
        out.nearestPadLeastMm = Math.min(out.nearestPadLeastMm, nearest);
        out.nearestPadMostMm = Math.max(out.nearestPadMostMm, nearest);
        out.handDeepestMm = Math.min(out.handDeepestMm, deepest);
        if (nearest >= 0 && nearest <= 3 && deepest >= -1) out.heldStepsInBar += 1;
        if (deepest < out.deepest.handDeepestMm) out.deepest = { name, step: s, nearestPadMm: r1(nearest), handDeepestMm: r1(deepest) };
        if (nearest > out.farthest.nearestPadMm) out.farthest = { name, step: s, nearestPadMm: r1(nearest), handDeepestMm: r1(deepest) };
      }
    }
    out.nearestPadLeastMm = r1(out.nearestPadLeastMm);
    out.nearestPadMostMm = r1(out.nearestPadMostMm);
    out.handDeepestMm = r1(out.handDeepestMm);
    return out;
  } finally {
    man.dispose();
  }
};

export interface HoldFile {
  about: string;
  hand: "R";
  body: Record<FileSet, string>;
  performances: Record<string, GlassRowOut>;
}

/** The rows of one man: the same from both sets of his body files, or it throws. */
export const holdFileOf = async (who: HeldManName): Promise<{ file: HoldFile; backFromGrab: RowsOf["backFromGrab"] }> => {
  const bySet: Record<string, RowsOf> = {};
  for (const set of SETS) {
    const man = await joinHeld(who, set);
    try {
      bySet[set] = rowsOf(man, who);
    } finally {
      man.dispose();
    }
  }
  if (JSON.stringify(bySet.rough!.rows) !== JSON.stringify(bySet.film!.rows)) {
    throw new Error(`men:holds: ${who}'s two body files give different rows: rough ${JSON.stringify(bySet.rough!.rows)}, film ${JSON.stringify(bySet.film!.rows)}`);
  }
  return {
    file: {
      about: `Made by \`npm run men:holds\` from ${who}'s built body files (public/assets/men/${who.toLowerCase()}-body.{rough,film}.glb; their sha256 is in \`body\`). Do not edit by hand. The steps of each sip between which the table's one glass (\`glass.${who}\`, B510) is carried in his right hand (\`${who.toLowerCase()}_hold_R\`): at rest up to and at \`grab\`, carried while grab < step < back, at rest again from \`back\`. The form of src/scenes/sal/built/glass.json, with the hand named.`,
      hand: "R",
      body: { rough: sha256(menFile(who, "body", "rough")), film: sha256(menFile(who, "body", "film")) },
      performances: bySet.rough!.rows,
    },
    backFromGrab: bySet.rough!.backFromGrab,
  };
};

const text = (o: unknown): string => `${JSON.stringify(o, null, 2)}\n`;

const main = async (): Promise<void> => {
  const check = process.argv.includes("--check");
  const print = process.argv.includes("--print") || dirArg >= 0;
  const files: Record<string, string> = {};
  const measured: Record<string, unknown> = {
    about:
      "Made by `npm run men:holds`. Do not edit by hand. MEASURED on the files named in `files` (sha256): what the table's one glass does in each man's right hand by the rows of his glass.json, carried as the table carries Sal's (`salSipGlassPose`: rigidly from its rest by the hold's turn and move since `grab`). Distances in mm, with breath (tick = step x 4). A pad: the skin's points that the last bone of a finger carries most of; its distance is from the wall of the glass's solid (radius 39 mm, 85 mm tall), under 0 inside it. The bar (B621): the nearest pad 0 to 3 mm from the wall and the hand nowhere more than 1 mm inside.",
    files: {},
    fans: {},
  };
  const lips: Record<string, unknown> = {
    about:
      "Made by `npm run men:holds`. Do not edit by hand. MEASURED on the head and body files named in src/scenes/men/holds.measured.json `files` (each set's `head` here is its head file's sha256): for each sip, at the held step where the rim's lowest point comes nearest the point between the lips of the BUILT head (as the table draws it, tick = step x 4, with breath), that point, the rim's lowest point and the right hold in the man's build frame (x as his body file has it, y = -(the file's z), z up; metres) and `moveM` = `lipsM` less `rimLowestM`: the move that carries the rim's lowest point to the lips with the tilt as it is. For whoever poses the sips (the lead's B1257 (2) and B1266): the lips' step is aimed at `lipsM`, read from this file at build, so a new head never asks a new number. Bars (B1195, B1266): `rimLowestToLipsMm` at most 6, `tiltDeg` at most 60, `nearestPadMm` 0 to 3 with `handDeepestMm` not under -1. `handDeepestMm` reads the hand's surface (B1276 (4): its points and the triangles between them), `handDeepestPointMm` its points alone.",
  };
  for (const who of HELD_MEN) {
    const { file } = await holdFileOf(who);
    files[glassFileOf(who)] = text(file);
    const sets: Record<string, unknown> = {};
    for (const set of SETS) {
      (measured.files as Record<string, string>)[`${who.toLowerCase()}-body.${set}.glb`] = sha256(menFile(who, "body", set));
      (measured.files as Record<string, string>)[`${who.toLowerCase()}-head.${set}.glb`] = sha256(menFile(who, "head", set));
      sets[set] = await measureMan(who, set, file.performances);
      if (print) {
        console.log(`${who} ${set}  ${menFile(who, "body", set)}  sha256 ${sha256(menFile(who, "body", set)).slice(0, 12)}`);
        for (const [name, m] of Object.entries(sets[set] as Record<string, SipMeasure>)) {
          const inBar = m.heldStepsInBar === m.heldSteps;
          console.log(
            `  ${name}: grab ${m.grab}, back ${m.back} of ${m.steps} steps\n` +
              `    hold to the glass's axis at grab ${m.holdToGlassAxisAtGrabMm} mm (its middle ${m.holdToGlassMiddleAtGrabMm})\n` +
              `    pads to the wall at grab, mm (under 0 is inside): ${Object.entries(m.padsAtGrabMm).map(([f, v]) => `${f} ${v}`).join(", ")}\n` +
              `    over the ${m.heldSteps} held steps: nearest pad ${m.nearestPadLeastMm} to ${m.nearestPadMostMm} mm, the hand's surface at its deepest ${m.handDeepestMm} mm (${m.handPointsRead} points and the ${m.handTrianglesRead} triangles between them; its points alone ${m.handDeepestPointMm} mm${m.handDeepestWhere ? `; deepest first at step ${m.handDeepestWhere.step} between vertices ${m.handDeepestWhere.vertices.map((x, k) => `${x} (${m.handDeepestWhere!.bones[k]})`).join(", ")}, ${m.handDeepestWhere.aboveMiddleMm} mm above the glass's middle height` : ""}); in the bar (nearest pad 0 to 3 mm, nothing over 1 mm inside) at ${m.heldStepsInBar} of ${m.heldSteps}: ${inBar ? "MEETS" : "MISSES"} (by its points alone at ${m.heldStepsInBarByPoints})\n` +
              `    rim to lips at its nearest ${m.rimToLipsLeastMm} mm (step ${m.rimToLipsStep}); through the lips at the most ${m.rimThroughLipsMostMm} mm (step ${m.rimThroughLipsStep}; under 0: in front of them; null: never within their width and height), signed ${m.rimToLipsSignedMm} mm; tilt there ${m.tiltAtLipsDeg} degrees, most ${m.tiltMostDeg}; lifted ${m.liftMostMm} mm\n` +
              `    back at its rest: the hold at back from its pose at grab ${m.backFromGrabMm} mm, ${m.backFromGrabDeg} degrees; with breath the glass is ${m.carriedFromRestAtGrabMm} mm from its rest at grab, ${m.carriedFromRestAtBackMm} at back`,
          );
        }
      }
    }
    measured[who] = sets;
    const lipsOfMan: Record<string, LipsOfSet> = {};
    for (const set of SETS) {
      const l = (lipsOfMan[set] = await measureLips(who, set, file.performances));
      if (print) {
        console.log(`${who} ${set}, where each sip's lips' step is aimed (B1257 (2)): head ${menFile(who, "head", set)}  sha256 ${l.head.slice(0, 12)}; the lips' point in the head's own frame [${l.lipsInHeadMm.join(", ")}] mm; seated with no performance, in his build frame, m: between the eyes ${l.eyesM ? `[${l.eyesM.join(", ")}]` : "none named"}, lips [${l.lipsAtHomeM.join(", ")}], lips from the eyes ${l.lipsFromEyesM ? `[${l.lipsFromEyesM.join(", ")}]` : "none"}`);
        for (const [name, a] of Object.entries(l.sips)) {
          console.log(
            `  ${name} step ${a.step}: the rim's lowest point ${a.rimLowestToLipsMm} mm from the lips' point (bar: at most 6), its nearest point ${a.rimNearestToLipsMm} mm; tilt ${a.tiltDeg} degrees (bar: at most 60); nearest pad ${a.nearestPadMm} mm, the hand's surface at its deepest ${a.handDeepestMm} mm (its points alone ${a.handDeepestPointMm})\n` +
              `    in his build frame, m: lips [${a.lipsM.join(", ")}], rim's lowest [${a.rimLowestM.join(", ")}], right hold [${a.holdM.join(", ")}]; the move that carries the rim's lowest point to the lips with the tilt as it is [${a.moveM.join(", ")}]`,
          );
        }
      }
    }
    lips[who] = lipsOfMan;
    const fans: Record<string, FanMeasure> = {};
    for (const set of SETS) {
      const f = (fans[set] = await measureFan(who, set));
      if (print) {
        console.log(
          `${who} ${set}, the table's fan of five in his left hand (B505): ${f.performances} performances, ${f.heldSteps} steps with the fan in the hand, ${f.downSteps} with it laid down\n` +
            `    pads to the nearest card at ${f.at.name} step ${f.at.step}, mm (under 0 is inside): ${Object.entries(f.padsMm).map(([k, x]) => `${k} ${x}`).join(", ")}\n` +
            `    over the held steps: nearest pad ${f.nearestPadLeastMm} to ${f.nearestPadMostMm} mm, the hand's deepest point ${f.handDeepestMm} mm; in the bar (nearest pad 0 to 3 mm, nothing over 1 mm inside) at ${f.heldStepsInBar} of ${f.heldSteps}\n` +
            `    deepest at ${f.deepest.name} step ${f.deepest.step} (${f.deepest.handDeepestMm} mm, nearest pad ${f.deepest.nearestPadMm}); nearest pad farthest at ${f.farthest.name} step ${f.farthest.step} (${f.farthest.nearestPadMm} mm)`,
        );
      }
    }
    (measured.fans as Record<string, unknown>)[who] = fans;
  }
  files[MEASURED_FILE] = text(measured);
  files[LIPS_FILE] = text(lips);
  if (print) return;
  let differs = 0;
  for (const [file, body] of Object.entries(files)) {
    const same = existsSync(file) && readFileSync(file, "utf8") === body;
    if (!same) differs += 1;
    if (check) console.log(`${same ? "same" : "DIFFERS"}  ${file.slice(repo.length + 1)}`);
    else {
      writeFileSync(file, body);
      console.log(`${same ? "unchanged" : "written"}  ${file.slice(repo.length + 1)}`);
    }
  }
  if (check && differs > 0) {
    console.error(`men:holds --check: ${differs} file(s) differ from what the body files give; run \`npm run men:holds\``);
    process.exit(1);
  }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
