// SAL'S CIGAR AGAINST HIS LIPS, OVER WHOLE NIGHTS (the lead's B954 (4): "then the cigar the same way").
// A MEASURE. Not read by the game or by any test; it reads the game and changes nothing, and it edits no file.
//   npx tsx src/scenes/men/cigarnight.tool.ts [--tier rough|film] [--seeds 2,5,9] [--list 3]
// Node's night (startNight, autoplay), Sal alone built and drawn as the page builds him on that tier (no table, no
// other man: his draw reads the world alone). At every tick, after his draw:
//   - where the cigar is, as his own draw says it (`drawAt(...).cigar`: in his mouth, or in a hand);
//   - the cigar's two ends in the room. The cigar's long line is found once from its own points (the line through
//     their middle along which they spread the most); its MOUTH END is the end nearer the middle of the head's
//     skin with the cigar at rest in his mouth, its tip the other; its radius the middle one of its points' ways
//     from that line;
//   - the lips now (`lipsReaderOf`, holds.tool.ts: the points the shapes mouthRollUpper and mouthRollLower move
//     most, as the face and the bones stand at this tick), and of them:
//       a. how far the mouth end stands THROUGH the lips, as the glass's rim is read (`throughLipsMm`): over 0
//          the end is behind the lip point nearest it across the face by that (in his mouth), under 0 in front of
//          the lips by that (it hangs in the air), none when the end is outside the lips' own width and height;
//       b. how deep a lip's point stands INSIDE the cigar's bar (the round bar from end to end with that radius):
//          the lips' skin through the cigar, which a cigar held between parted lips does not show.
// It prints, for the ticks in his mouth (those within 60 ticks of its coming back from a hand apart: a cut's
// way back may still be drawn then) and for each performance that has it in a hand: the ranges, the counts
// over the two marks below, and the worst rows with seed, tick, performance, step and the world's action. And for
// each spell in a hand: how far the mouth end moves in the tick it is taken and in the tick it is back.
//       c. how deep a lip's point stands inside the cigar's OWN SURFACE (the lead's B1044 (3): the round bar above
//          is wider than the cigar where its own points lie nearer the line). The surface is laid once, from every
//          triangle of the cigar, as its farthest way from the long line in each cell of 1 mm along the line and
//          2 degrees round it; a point is inside where it is nearer the line than that; its depth is its least way
//          to that surface or to an end's plane.
// THE BARS (the lead's B1044 (3), told to the head's builder as B1039), for the ticks in his mouth outside the 60
// after a return: the mouth end 10 to 30 mm behind the lips at every tick; no lip's point over 2 mm inside the
// cigar's own surface; 0 ticks with the mouth end in front of the lips. The tool prints which are not met; it
// changes nothing and always ends with 0.
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import { clockNumbers, config } from "../../core/config";
import { markStandIn } from "../../core/parts";
import { createRandom } from "../../core/random";
import type { Ctx, FrameInfo, Stage, World } from "../../core/world";
import type { Head } from "../../faces/head";
import { builtSal, builtState as builtSalState } from "../sal/built";
import { joinFromDisk as joinSalFromDisk } from "../sal/built/testing";
import { SAL } from "../sal/character";
import { LIPS_BY_ROLL, lipsReaderOf, throughLipsMm, type LipShapes } from "./holds.tool";

type Tier = "rough" | "film";
const flag = (name: string, fallback: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1]! : fallback;
};
const tier = flag("tier", "rough") as Tier;
const seeds = flag("seeds", "2,5,9").split(",").map(Number);
const listMost = Number(flag("list", "3"));
if (tier !== "rough" && tier !== "film") throw new Error(`--tier is rough or film, not ${tier}`);
if (seeds.some((s) => !Number.isFinite(s))) throw new Error("--seeds is a list of numbers, as 2,5,9");

/**
 * Sal's rough head carries no roll shapes (53 shapes; the film head 68 with them). There a lip is found by the
 * shapes that lift the upper lip and lower the lower one; `--lips updown` reads the film head that way too, so
 * that the two ways can be compared on one head.
 */
const LIPS_BY_UPDOWN: LipShapes = { upper: ["mouthUpperUpLeft", "mouthUpperUpRight"], lower: ["mouthLowerDownLeft", "mouthLowerDownRight"] };
/**
 * `--along <mm>`: the cigar is read as if its node were moved that many mm of the room along its own long line
 * before every tick's reading (over 0: toward its tip, out of his mouth; under 0: deeper in). Nothing in the
 * game is moved; it is a trial of a seat, so that the seat's builder need not search for it (the lead's B1074).
 */
const ALONG_MM = Number(flag("along", "0"));
if (!Number.isFinite(ALONG_MM)) throw new Error("--along is a number of mm");
/**
 * `--move <forward>,<right>,<up>`: the same kind of trial in the lips' own frame, in mm of the room: forward is
 * out of his mouth (the lips' forward), right is to his right, up is up his face. The move is found afresh at
 * every tick from the lips as they stand, and printed once in the cigar's node's own axes and its file's metres.
 */
const MOVE_MM = flag("move", "0,0,0").split(",").map(Number);
if (MOVE_MM.length !== 3 || MOVE_MM.some((v) => !Number.isFinite(v))) throw new Error("--move is three numbers of mm: forward,right,up");
const MOVED = MOVE_MM.some((v) => v !== 0);
const lipsFlag = flag("lips", "");
if (lipsFlag && lipsFlag !== "roll" && lipsFlag !== "updown") throw new Error(`--lips is roll or updown, not ${lipsFlag}`);

/** The mark of the lead's B942 (3): short of the lips by over this (mm). It counts; it is no bar here. */
const SHORT_MM = 5;
/** A lip's point counts as through the cigar when it is more than this inside the cigar's bar (mm). It counts; it is no bar here. */
const INSIDE_MM = 2;
/** The lead's B1044 (3): in the mouth the mouth end stands this far behind the lips (mm), at every tick. */
const BEHIND_MM: readonly [number, number] = [10, 30];
/** The cells of the cigar's own surface: along its long line (m) and round it (degrees). */
const OWN_ALONG_M = 0.001;
const OWN_ROUND_DEG = 2;
const OWN_ROUND = 360 / OWN_ROUND_DEG;

interface SalMan {
  head: Head;
  drawAt(world: never, tick: number): { now: { name: string; step: number; as?: string }; cigar: "head" | "L" | "R" };
}
interface Row { mm: number; seed: number; tick: number; name: string; step: number; action: string }
const rowOf = (r: Row | null): string => (r ? `seed ${r.seed} tick ${r.tick}, ${r.name} step ${r.step}, the world's action "${r.action}"` : "none");
const range = (xs: number[], d: number): string => (xs.length === 0 ? "none" : `${Math.min(...xs).toFixed(d)} to ${Math.max(...xs).toFixed(d)}`);
interface Stat {
  ticks: number;
  /** The mouth end outside the lips' own width and height. */
  outside: number;
  throughLeast: number;
  throughMost: number;
  /** In front of the lips by over SHORT_MM. */
  short: number;
  shortWorst: Row | null;
  throughWorst: Row | null;
  /** A lip's point more than INSIDE_MM inside the cigar's bar. */
  lipIn: number;
  lipInWorst: Row | null;
  /** A lip's point more than INSIDE_MM inside the cigar's own surface. */
  ownIn: number;
  ownInWorst: Row | null;
  /** The mouth end in front of the lips (through under 0). */
  front: number;
  frontWorst: Row | null;
  /** The mouth end not BEHIND_MM behind the lips: nearer than the least, farther than the most. */
  under: number;
  over: number;
  fromMouthLeast: number;
  fromMouthMost: number;
  off: { r: number[]; u: number[]; f: number[] };
}
const newStat = (): Stat => ({ ticks: 0, outside: 0, throughLeast: Infinity, throughMost: -Infinity, short: 0, shortWorst: null, throughWorst: null, lipIn: 0, lipInWorst: null, ownIn: 0, ownInWorst: null, front: 0, frontWorst: null, under: 0, over: 0, fromMouthLeast: Infinity, fromMouthMost: -Infinity, off: { r: [Infinity, -Infinity], u: [Infinity, -Infinity], f: [Infinity, -Infinity] } });
interface Spell { name: string; hand: string; seed: number; first: number; ticks: number; takeMm: number; backMm: number | null; fastestMm: number; cutShort: boolean }

const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
const root = new THREE.Group();
const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
stage.scene.add(root);
const noStandIn = (): never => {
  throw new Error("a stand-in was asked for: the built files did not load");
};
const sal = await builtSal({ site: "/", standIn: noStandIn, load: () => joinSalFromDisk(tier) })(SAL, stage, ctx);
if (builtSalState().drawn !== "built") throw new Error(`Sal is not built on ${tier}: ${builtSalState().drawn}`);
const man = builtSalState().man as unknown as SalMan;
const own = man.head.own;
if (!own) throw new Error("Sal's head has no own thing: no cigar to measure");

// THE CIGAR'S LONG LINE, ENDS AND RADIUS, in its own node's axes; read once, at rest in his mouth.
root.updateMatrixWorld(true);
interface OwnSurface {
  /** Unit vectors of the cigar's node: along the long line from the mouth end, and two across it. */
  axis: THREE.Vector3;
  e1: THREE.Vector3;
  e2: THREE.Vector3;
  /** The length from the mouth end's plane to the tip's (the node's own metres). */
  long: number;
  cells: number;
  /** The farthest way of the surface from the line in each cell [along * OWN_ROUND + round] (0: no surface there). */
  far: Float32Array;
  /** Cells that hold surface, the triangles laid, and the least and the most of `far` over the cells that hold surface. */
  filled: number;
  triangles: number;
  least: number;
  most: number;
}
const cigarOf = (): { near: THREE.Vector3; tip: THREE.Vector3; radius: number; widest: number; points: number; own: OwnSurface; size: THREE.Vector3; span: THREE.Vector3 } => {
  own.node.updateWorldMatrix(true, true);
  const back = new THREE.Matrix4().copy(own.node.matrixWorld).invert();
  const pts: THREE.Vector3[] = [];
  const tris: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [];
  own.node.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const at = mesh.geometry.attributes.position!;
    const first = pts.length;
    for (let i = 0; i < at.count; i++) pts.push(new THREE.Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(back));
    const index = mesh.geometry.index;
    const count = index ? index.count : at.count;
    for (let t = 0; t + 2 < count; t += 3) tris.push([pts[first + (index ? index.getX(t) : t)]!, pts[first + (index ? index.getX(t + 1) : t + 1)]!, pts[first + (index ? index.getX(t + 2) : t + 2)]!]);
  });
  if (pts.length < 8) throw new Error("the cigar has under 8 points");
  const mid = pts.reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / pts.length);
  // the line the points spread along the most: the first own line of their spread, by turning a line 64 times
  const c = [0, 0, 0, 0, 0, 0];
  for (const v of pts) {
    const x = v.x - mid.x;
    const y = v.y - mid.y;
    const z = v.z - mid.z;
    c[0]! += x * x;
    c[1]! += x * y;
    c[2]! += x * z;
    c[3]! += y * y;
    c[4]! += y * z;
    c[5]! += z * z;
  }
  const axis = new THREE.Vector3(1, 0.7, 0.4).normalize();
  for (let k = 0; k < 64; k++) axis.set(c[0]! * axis.x + c[1]! * axis.y + c[2]! * axis.z, c[1]! * axis.x + c[3]! * axis.y + c[4]! * axis.z, c[2]! * axis.x + c[4]! * axis.y + c[5]! * axis.z).normalize();
  const along = pts.map((v) => v.clone().sub(mid).dot(axis));
  const a = mid.clone().addScaledVector(axis, Math.min(...along));
  const b = mid.clone().addScaledVector(axis, Math.max(...along));
  const ways = pts.map((v, i) => v.clone().sub(mid).addScaledVector(axis, -along[i]!).length()).sort((x, y) => x - y);
  const skin = man.head.skins[0]?.mesh;
  const middle = new THREE.Vector3();
  if (skin) {
    skin.geometry.computeBoundingBox();
    skin.geometry.boundingBox!.getCenter(middle);
    skin.localToWorld(middle);
  } else man.head.root.getWorldPosition(middle);
  const far = (v: THREE.Vector3): number => v.clone().applyMatrix4(own.node.matrixWorld).distanceTo(middle);
  const [near, tip] = far(a) <= far(b) ? [a, b] : [b, a];
  // THE CIGAR'S OWN SURFACE round its long line, from every triangle (sampled 0.25 mm apart).
  const line = tip.clone().sub(near).normalize();
  const e1 = new THREE.Vector3(1, 0, 0).addScaledVector(line, -line.x);
  if (e1.length() < 0.3) e1.set(0, 1, 0).addScaledVector(line, -line.y);
  e1.normalize();
  const e2 = new THREE.Vector3().crossVectors(line, e1).normalize();
  const long = near.distanceTo(tip);
  const cells = Math.max(1, Math.ceil(long / OWN_ALONG_M));
  const farOf = new Float32Array(cells * OWN_ROUND);
  const v = new THREE.Vector3();
  for (const [p0, p1, p2] of tris) {
    const n = Math.max(1, Math.ceil(Math.max(p0.distanceTo(p1), p1.distanceTo(p2), p2.distanceTo(p0)) / 0.00025));
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n - i; j++) {
        v.copy(p0).multiplyScalar((n - i - j) / n).addScaledVector(p1, i / n).addScaledVector(p2, j / n).sub(near);
        const t = v.dot(line);
        const x = v.dot(e1);
        const y = v.dot(e2);
        const cell = Math.min(cells - 1, Math.max(0, Math.floor(t / OWN_ALONG_M)));
        const round = Math.min(OWN_ROUND - 1, Math.floor(((Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) * OWN_ROUND));
        const way = Math.hypot(x, y);
        if (way > farOf[cell * OWN_ROUND + round]!) farOf[cell * OWN_ROUND + round] = way;
      }
    }
  }
  let filled = 0;
  let least = Infinity;
  let most = 0;
  for (const w of farOf) {
    if (w <= 0) continue;
    filled += 1;
    least = Math.min(least, w);
    most = Math.max(most, w);
  }
  const size = new THREE.Vector3();
  own.node.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), size);
  const box = new THREE.Box3().setFromPoints(pts);
  return { near, tip, radius: ways[Math.floor(ways.length / 2)]!, widest: ways[ways.length - 1]!, points: pts.length, own: { axis: line, e1, e2, long, cells, far: farOf, filled, triangles: tris.length, least, most }, size, span: box.getSize(new THREE.Vector3()) };
};

const inMouth = newStat();
/** In his mouth by his draw's word, within AFTER_BACK ticks of the tick it came back from a hand: the way back may still be drawn (a cut's glide). */
const inMouthAfter = newStat();
const AFTER_BACK = 60;
const inHand = new Map<string, Stat>();
const spells: Spell[] = [];
const doing = new Map<string, number>();
const frame = (tick: number, seed: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed, tier, diagnostic: "none", captions: false });
const nearW = new THREE.Vector3();
const tipW = new THREE.Vector3();
const prevNear = new THREE.Vector3();
const d = new THREE.Vector3();
const q = new THREE.Vector3();
const toNode = new THREE.Matrix4();
const seatW = new THREE.Matrix4();
/** The move of --move in the cigar's node's own x, y, z, in mm of its file: the least and the most over the ticks. */
const moveOwn: [number, number][] = [[Infinity, -Infinity], [Infinity, -Infinity], [Infinity, -Infinity]];
/** The mouth end through the lips in his mouth outside the ticks after a return, in whole mm: how many ticks at each. */
const throughAt = new Map<number, number>();
/** The share of a move along the cigar's long line that goes through the lips (the line against the lips' forward). */
let shareLeast = Infinity;
let shareMost = -Infinity;
const cand: { first: number; t: number; x: number; y: number; way: number }[] = [];
let cigar: ReturnType<typeof cigarOf> | null = null;
let readLips: ReturnType<typeof lipsReaderOf> | null = null;
let lipsBy: "roll" | "updown" = "roll";
let lipPoints = 0;
let lengthMm = 0;
let radiusMm = 0;
let ticksAll = 0;
const t0 = performance.now();
for (const seed of seeds) {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  let was: "head" | "L" | "R" | null = null;
  let open: Spell | null = null;
  let hadPrev = false;
  let backAt = -Infinity;
  for (let i = 0; i < 400000 && !world.game.over; i++) {
    night.engine.step(1);
    sal.draw(world, frame(world.tick, seed));
    const shown = man.drawAt(world as never, world.tick);
    if (!cigar) {
      // the first tick of the first night: he is drawn, the cigar is where his draw put it
      if (shown.cigar !== "head") continue;
      cigar = cigarOf();
      const hasRoll = man.head.skins.some((sk) => sk.at.mouthRollUpper !== undefined && sk.at.mouthRollLower !== undefined);
      lipsBy = lipsFlag === "updown" || !hasRoll ? "updown" : "roll";
      if (lipsFlag === "roll" && !hasRoll) throw new Error(`--lips roll: the ${tier} head carries no roll shapes`);
      readLips = lipsReaderOf(man.head, lipsBy === "roll" ? LIPS_BY_ROLL : LIPS_BY_UPDOWN);
      lipPoints = readLips().points.length;
    }
    ticksAll += 1;
    own.node.updateWorldMatrix(true, false);
    seatW.copy(own.node.matrixWorld);
    if (ALONG_MM !== 0) {
      nearW.copy(cigar.near).applyMatrix4(seatW);
      tipW.copy(cigar.tip).applyMatrix4(seatW);
      d.copy(tipW).sub(nearW).normalize().multiplyScalar(ALONG_MM / 1000);
      seatW.elements[12] += d.x;
      seatW.elements[13] += d.y;
      seatW.elements[14] += d.z;
    }
    const lips = readLips!();
    if (MOVED) {
      d.set(0, 0, 0).addScaledVector(lips.forward, MOVE_MM[0]! / 1000).addScaledVector(lips.right, MOVE_MM[1]! / 1000).addScaledVector(lips.up, MOVE_MM[2]! / 1000);
      // the same move in the node's own axes and its file's metres
      toNode.copy(seatW).invert();
      const here = q.copy(cigar.near).applyMatrix4(seatW).add(d).applyMatrix4(toNode).sub(cigar.near);
      // only while it is in his mouth: in a hand the node stands in another frame
      for (let k = 0; shown.cigar === "head" && k < 3; k++) {
        const v = here.getComponent(k) * 1000;
        moveOwn[k]![0] = Math.min(moveOwn[k]![0], v);
        moveOwn[k]![1] = Math.max(moveOwn[k]![1], v);
      }
      seatW.elements[12] += d.x;
      seatW.elements[13] += d.y;
      seatW.elements[14] += d.z;
    }
    nearW.copy(cigar.near).applyMatrix4(seatW);
    tipW.copy(cigar.tip).applyMatrix4(seatW);
    const long = nearW.distanceTo(tipW);
    const radius = (cigar.radius * long) / cigar.near.distanceTo(cigar.tip);
    lengthMm = long * 1000;
    radiusMm = radius * 1000;
    const action = String((world.men as unknown as Record<string, { action?: string }>).Sal?.action ?? "?");
    const row = (mm: number): Row => ({ mm, seed, tick: world.tick, name: shown.now.name, step: shown.now.step, action });
    const through = throughLipsMm(lips, [nearW]);
    // a lip's point inside the cigar's bar: how deep, by the least way out (through the side or an end)
    const line = d.copy(tipW).sub(nearW).normalize().clone();
    let deepest = 0;
    for (const p of lips.points) {
      const t = d.copy(p).sub(nearW).dot(line);
      if (t <= 0 || t >= long) continue;
      const way = d.copy(p).sub(nearW).addScaledVector(line, -t).length();
      if (way >= radius) continue;
      deepest = Math.max(deepest, Math.min(radius - way, t, long - t));
    }
    // a lip's point inside the cigar's OWN SURFACE: how deep, by its least way to that surface or to an end's plane
    const os = cigar.own;
    toNode.copy(seatW).invert();
    cand.length = 0;
    for (const p of lips.points) {
      q.copy(p).applyMatrix4(toNode).sub(cigar.near);
      const t = q.dot(os.axis);
      if (t <= 0 || t >= os.long) continue;
      const x = q.dot(os.e1);
      const y = q.dot(os.e2);
      const way = Math.hypot(x, y);
      const cell = Math.min(os.cells - 1, Math.floor(t / OWN_ALONG_M));
      const round = Math.min(OWN_ROUND - 1, Math.floor(((Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) * OWN_ROUND));
      const far = os.far[cell * OWN_ROUND + round]!;
      if (way >= far) continue;
      cand.push({ first: Math.min(far - way, t, os.long - t), t, x, y, way });
    }
    cand.sort((a, b) => b.first - a.first);
    let ownDeep = 0;
    for (const c of cand) {
      if (c.first <= ownDeep) break;
      // the least way to the surface's cells that can be nearer than `first`
      let least = c.first;
      const c0 = Math.max(0, Math.floor((c.t - c.first) / OWN_ALONG_M));
      const c1 = Math.min(os.cells - 1, Math.floor((c.t + c.first) / OWN_ALONG_M));
      const at = Math.atan2(c.y, c.x) + Math.PI;
      const half = c.way <= c.first ? OWN_ROUND / 2 : Math.min(OWN_ROUND / 2, Math.ceil((Math.asin(Math.min(1, c.first / c.way)) / (2 * Math.PI)) * OWN_ROUND) + 1);
      const r0 = Math.floor((at / (2 * Math.PI)) * OWN_ROUND);
      for (let cell = c0; cell <= c1; cell++) {
        const dt = (cell + 0.5) * OWN_ALONG_M - c.t;
        for (let k = -half; k <= half; k++) {
          const round = (((r0 + k) % OWN_ROUND) + OWN_ROUND) % OWN_ROUND;
          const far = os.far[cell * OWN_ROUND + round]!;
          if (far <= 0) continue;
          const ang = ((round + 0.5) / OWN_ROUND) * 2 * Math.PI - Math.PI;
          const dd = Math.hypot(dt, far * Math.cos(ang) - c.x, far * Math.sin(ang) - c.y);
          if (dd < least) least = dd;
        }
      }
      if (least > ownDeep) ownDeep = least;
    }
    ownDeep *= long / os.long;
    let s: Stat;
    if (shown.cigar === "head" && was !== null && was !== "head") backAt = world.tick;
    if (shown.cigar === "head") s = world.tick - backAt < AFTER_BACK ? inMouthAfter : inMouth;
    else {
      const key = `${shown.now.name} (in his ${shown.cigar} hand)`;
      s = inHand.get(key) ?? newStat();
      inHand.set(key, s);
      doing.set(`the action "${action}", ${shown.now.name}`, (doing.get(`the action "${action}", ${shown.now.name}`) ?? 0) + 1);
    }
    s.ticks += 1;
    if (ownDeep * 1000 > INSIDE_MM) s.ownIn += 1;
    if (ownDeep > 0 && (!s.ownInWorst || ownDeep * 1000 > s.ownInWorst.mm)) s.ownInWorst = row(ownDeep * 1000);
    if (s === inMouth) {
      const share = line.dot(lips.forward);
      shareLeast = Math.min(shareLeast, share);
      shareMost = Math.max(shareMost, share);
      if (through !== null) throughAt.set(Math.round(through), (throughAt.get(Math.round(through)) ?? 0) + 1);
    }
    if (through === null) s.outside += 1;
    else {
      if (through < 0) {
        s.front += 1;
        if (!s.frontWorst || through < s.frontWorst.mm) s.frontWorst = row(through);
      }
      if (through < BEHIND_MM[0]) s.under += 1;
      if (through > BEHIND_MM[1]) s.over += 1;
      s.throughLeast = Math.min(s.throughLeast, through);
      s.throughMost = Math.max(s.throughMost, through);
      if (through < -SHORT_MM) {
        s.short += 1;
        if (!s.shortWorst || through < s.shortWorst.mm) s.shortWorst = row(through);
      }
      if (!s.throughWorst || through > s.throughWorst.mm) s.throughWorst = row(through);
    }
    if (deepest * 1000 > INSIDE_MM) s.lipIn += 1;
    if (deepest > 0 && (!s.lipInWorst || deepest * 1000 > s.lipInWorst.mm)) s.lipInWorst = row(deepest * 1000);
    const fromMouth = nearW.distanceTo(lips.mouth) * 1000;
    s.fromMouthLeast = Math.min(s.fromMouthLeast, fromMouth);
    s.fromMouthMost = Math.max(s.fromMouthMost, fromMouth);
    d.copy(nearW).sub(lips.mouth);
    for (const [k, v] of [["r", d.dot(lips.right) * 1000], ["u", d.dot(lips.up) * 1000], ["f", d.dot(lips.forward) * 1000]] as const) {
      s.off[k][0] = Math.min(s.off[k][0]!, v);
      s.off[k][1] = Math.max(s.off[k][1]!, v);
    }
    // the spells in a hand: the mouth end's move in the tick it is taken and in the tick it is back
    const moved = hadPrev ? nearW.distanceTo(prevNear) * 1000 : 0;
    if (was !== null && was === "head" && shown.cigar !== "head") {
      open = { name: shown.now.name, hand: shown.cigar, seed, first: world.tick, ticks: 1, takeMm: moved, backMm: null, fastestMm: 0, cutShort: false };
      spells.push(open);
    } else if (open && shown.cigar !== "head") {
      open.ticks += 1;
      open.fastestMm = Math.max(open.fastestMm, moved);
      if (shown.now.name !== open.name) open.cutShort = true;
    } else if (open && shown.cigar === "head") {
      open.backMm = moved;
      open = null;
    }
    was = shown.cigar;
    prevNear.copy(nearW);
    hadPrev = true;
  }
}
sal.dispose?.();

const print = (title: string, s: Stat): void => {
  console.log(`  ${title}: ${s.ticks} ticks`);
  if (s.ticks === 0) return;
  console.log(
    `      the mouth end through the lips (over 0: behind the lips, in his mouth; under 0: in front of them): ${s.throughLeast === Infinity ? "none" : `${s.throughLeast.toFixed(1)} to ${s.throughMost.toFixed(1)}`} mm; ` +
      `outside the lips' own width and height at ${s.outside} ticks; in front of the lips by over ${SHORT_MM} mm at ${s.short} ticks${s.shortWorst ? ` (the farthest ${(-s.shortWorst.mm).toFixed(1)} mm in front: ${rowOf(s.shortWorst)})` : ""}` +
      `; the farthest behind: ${s.throughWorst ? `${s.throughWorst.mm.toFixed(1)} mm (${rowOf(s.throughWorst)})` : "none"}`,
  );
  console.log(
    `      a lip's point more than ${INSIDE_MM} mm inside the cigar's OWN SURFACE at ${s.ownIn} of ${s.ticks} ticks; the deepest ${s.ownInWorst ? `${s.ownInWorst.mm.toFixed(1)} mm (${rowOf(s.ownInWorst)})` : "0.0 mm"}`,
  );
  console.log(
    `      (the round bar of before, wider than the cigar: a lip's point more than ${INSIDE_MM} mm inside it at ${s.lipIn} ticks; the deepest ${s.lipInWorst ? `${s.lipInWorst.mm.toFixed(1)} mm (${rowOf(s.lipInWorst)})` : "0.0 mm"})`,
  );
  console.log(
    `      the mouth end in front of the lips (through under 0) at ${s.front} ticks${s.frontWorst ? ` (the farthest ${(-s.frontWorst.mm).toFixed(1)} mm in front: ${rowOf(s.frontWorst)})` : ""}; under ${BEHIND_MM[0]} mm behind them at ${s.under} ticks (those in front among them), over ${BEHIND_MM[1]} mm behind them at ${s.over} ticks; within ${BEHIND_MM[0]} to ${BEHIND_MM[1]} mm at ${s.ticks - s.outside - s.under - s.over} of ${s.ticks}`,
  );
  console.log(
    `      the mouth end from the point between the lips at their front: ${s.fromMouthLeast.toFixed(1)} to ${s.fromMouthMost.toFixed(1)} mm; to his right ${s.off.r[0]!.toFixed(1)} to ${s.off.r[1]!.toFixed(1)}, up ${s.off.u[0]!.toFixed(1)} to ${s.off.u[1]!.toFixed(1)}, forward ${s.off.f[0]!.toFixed(1)} to ${s.off.f[1]!.toFixed(1)} mm`,
  );
};
console.log(`SAL'S CIGAR AGAINST HIS LIPS (${tier}, seeds ${seeds.join(", ")}): ${ticksAll} ticks in ${((performance.now() - t0) / 1000).toFixed(0)} s`);
console.log(`  the cigar: ${cigar ? cigar.points : 0} points; ${lengthMm.toFixed(1)} mm from its mouth end to its tip, its radius ${radiusMm.toFixed(1)} mm (the middle one of its points' ways from its long line; the widest ${cigar ? ((cigar.widest / cigar.radius) * radiusMm).toFixed(1) : "?"} mm)`);
if (cigar) {
  const k = lengthMm / (cigar.own.long * 1000);
  const o = cigar.own;
  console.log(
    `  the cigar's node stands in the room ${cigar.size.x.toFixed(4)} x ${cigar.size.y.toFixed(4)} x ${cigar.size.z.toFixed(4)} times its file's size; in its own file's metres it is ${(o.long * 1000).toFixed(1)} mm long and its points span ${(cigar.span.x * 1000).toFixed(1)} x ${(cigar.span.y * 1000).toFixed(1)} x ${(cigar.span.z * 1000).toFixed(1)} mm along the node's x, y, z (every mm printed here but these is the room's)`,
  );
  console.log(
    `  the cigar's own surface: ${o.triangles} triangles laid on ${o.cells} cells of ${(OWN_ALONG_M * 1000).toFixed(0)} mm along the line by ${OWN_ROUND} of ${OWN_ROUND_DEG} degrees round it, ${o.filled} of ${o.cells * OWN_ROUND} hold surface; its way from the long line ${(o.least * 1000 * k).toFixed(1)} to ${(o.most * 1000 * k).toFixed(1)} mm in the room (the round bar of before: ${radiusMm.toFixed(1)} mm everywhere)`,
  );
}
if (ALONG_MM !== 0) console.log(`  A TRIAL OF A SEAT (--along ${ALONG_MM}): every reading below is of the cigar moved ${Math.abs(ALONG_MM)} mm along its own long line ${ALONG_MM > 0 ? "toward its tip, out of his mouth" : "toward its mouth end, deeper in"}; nothing in the game is moved`);
if (MOVED) console.log(`  A TRIAL OF A SEAT (--move ${MOVE_MM.join(",")}): every reading below is of the cigar moved ${MOVE_MM[0]} mm out of his mouth along the lips' forward, ${MOVE_MM[1]} mm to his right and ${MOVE_MM[2]} mm up, in the room's mm, found from the lips at every tick; in the cigar's node's own axes and its file's mm that move is, over the ticks it is in his mouth, x ${moveOwn[0]![0].toFixed(1)} to ${moveOwn[0]![1].toFixed(1)}, y ${moveOwn[1]![0].toFixed(1)} to ${moveOwn[1]![1].toFixed(1)}, z ${moveOwn[2]![0].toFixed(1)} to ${moveOwn[2]![1].toFixed(1)}; nothing in the game is moved`);
console.log(`  the lips: ${lipPoints} points, found by ${lipsBy === "roll" ? "the roll shapes (mouthRollUpper, mouthRollLower), as for Vince and Donnie" : "the shapes mouthUpperUpLeft/Right and mouthLowerDownLeft/Right (this head carries no roll shapes, or --lips updown)"}`);
print(`IN HIS MOUTH (not within ${AFTER_BACK} ticks of coming back from a hand)`, inMouth);
{
  // where the mouth end stands through the lips over the ticks in his mouth, and what a move along the line would give
  const at = [...throughAt.entries()].sort((a, b) => a[0] - b[0]);
  const all = at.reduce((n, [, c]) => n + c, 0);
  if (all > 0) {
    const part = (f: number): number => {
      let n = 0;
      for (const [mm, c] of at) {
        n += c;
        if (n >= f * all) return mm;
      }
      return at[at.length - 1]![0];
    };
    const most = at.reduce((m, e) => (e[1] > m[1] ? e : m));
    const within = (move: number): number => at.reduce((n, [mm, c]) => n + (mm - move >= BEHIND_MM[0] && mm - move <= BEHIND_MM[1] ? c : 0), 0);
    let best = 0;
    for (let move = -80; move <= 80; move++) if (within(move) > within(best)) best = move;
    const same: number[] = [];
    for (let move = -80; move <= 80; move++) if (within(move) === within(best)) same.push(move);
    console.log(
      `      where the mouth end stands through the lips, in whole mm, over those ${all} ticks: at ${most[0]} mm in ${most[1]} of them (the most of any one mm); 1 in 100 under ${part(0.01)}, the middle ${part(0.5)}, 1 in 100 over ${part(0.99)} mm` +
        `; a move of 1 mm along the cigar's long line toward its tip takes ${shareLeast.toFixed(3)} to ${shareMost.toFixed(3)} mm off that (the line against the lips' forward)`,
    );
    console.log(
      `      BY SUBTRACTION ONLY (no tick read again; the lips' nearest point taken as unmoved): with ${best} mm taken off the mouth end's way through the lips (${same[0]} to ${same[same.length - 1]} mm give the same count) ${within(best)} of ${all} ticks stand within ${BEHIND_MM[0]} to ${BEHIND_MM[1]} mm; that is a move of ${(best / shareMost).toFixed(1)} to ${(best / shareLeast).toFixed(1)} mm along the line toward the tip. Read it with --along <mm>.`,
    );
  }
}
print(`IN HIS MOUTH BY HIS DRAW'S WORD, the ${AFTER_BACK} ticks from the tick it is back from a hand`, inMouthAfter);
for (const [k, s] of [...inHand.entries()].sort((a, b) => b[1].ticks - a[1].ticks)) print(`IN A HAND, ${k}`, s);
console.log(`  what he is doing in the ticks with the cigar in a hand: ${[...doing.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `${k} at ${n}`).join("; ") || "nothing: it never leaves his mouth"}`);
const byName = new Map<string, Spell[]>();
for (const sp of spells) byName.set(sp.name, [...(byName.get(sp.name) ?? []), sp]);
console.log(`  THE SPELLS IN A HAND: ${spells.length}`);
for (const [name, list] of [...byName.entries()].sort((a, b) => b[1].length - a[1].length)) {
  const backs = list.filter((x) => x.backMm !== null).map((x) => x.backMm!);
  console.log(
    `    taken in ${name}: ${list.length} (cut into another performance with the cigar still in the hand: ${list.filter((x) => x.cutShort).length}); ${range(list.map((x) => x.ticks), 0)} ticks long; ` +
      `the mouth end's move in the tick it is taken ${range(list.map((x) => x.takeMm), 1)} mm, in the tick it is back ${range(backs, 1)} mm (${list.length - backs.length} not back when the night ended); the fastest tick between ${range(list.map((x) => x.fastestMm), 1)} mm`,
  );
  const worst = [...list].sort((a, b) => Math.max(b.takeMm, b.backMm ?? 0) - Math.max(a.takeMm, a.backMm ?? 0)).slice(0, listMost);
  for (const x of worst) console.log(`      seed ${x.seed}, taken at tick ${x.first} into his ${x.hand} hand, ${x.ticks} ticks: taken with a move of ${x.takeMm.toFixed(1)} mm, back with ${x.backMm === null ? "none" : x.backMm.toFixed(1)} mm${x.cutShort ? "; cut into another performance" : ""}`);
}
const notMet: string[] = [];
if (inMouth.ticks > 0) {
  if (inMouth.under + inMouth.over + inMouth.outside > 0) notMet.push(`the mouth end is not ${BEHIND_MM[0]} to ${BEHIND_MM[1]} mm behind the lips at ${inMouth.under + inMouth.over + inMouth.outside} of ${inMouth.ticks} ticks in his mouth (under ${BEHIND_MM[0]}: ${inMouth.under}; over ${BEHIND_MM[1]}: ${inMouth.over}; outside the lips' width and height: ${inMouth.outside})`);
  if (inMouth.ownIn > 0) notMet.push(`a lip's point stands more than ${INSIDE_MM} mm inside the cigar's own surface at ${inMouth.ownIn} of ${inMouth.ticks} ticks in his mouth`);
  if (inMouth.front > 0) notMet.push(`the mouth end is in front of the lips at ${inMouth.front} ticks in his mouth outside the ${AFTER_BACK} after a return`);
}
console.log(notMet.length === 0 ? `men:cigarnight: the three bars of B1044 (3) are met in the ${inMouth.ticks} ticks in his mouth outside the ${AFTER_BACK} after a return` : `men:cigarnight: ${notMet.length} of the three bars of B1044 (3) not met`);
for (const x of notMet) console.log(`  ${x}`);
process.exit(0);
