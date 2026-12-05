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
// No bar is held here (no ruling names one for the cigar); the two marks only count.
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
const lipsFlag = flag("lips", "");
if (lipsFlag && lipsFlag !== "roll" && lipsFlag !== "updown") throw new Error(`--lips is roll or updown, not ${lipsFlag}`);

/** The mark of the lead's B942 (3): short of the lips by over this (mm). It counts; it is no bar here. */
const SHORT_MM = 5;
/** A lip's point counts as through the cigar when it is more than this inside the cigar's bar (mm). It counts; it is no bar here. */
const INSIDE_MM = 2;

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
  fromMouthLeast: number;
  fromMouthMost: number;
  off: { r: number[]; u: number[]; f: number[] };
}
const newStat = (): Stat => ({ ticks: 0, outside: 0, throughLeast: Infinity, throughMost: -Infinity, short: 0, shortWorst: null, throughWorst: null, lipIn: 0, lipInWorst: null, fromMouthLeast: Infinity, fromMouthMost: -Infinity, off: { r: [Infinity, -Infinity], u: [Infinity, -Infinity], f: [Infinity, -Infinity] } });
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
const cigarOf = (): { near: THREE.Vector3; tip: THREE.Vector3; radius: number; widest: number; points: number } => {
  own.node.updateWorldMatrix(true, true);
  const back = new THREE.Matrix4().copy(own.node.matrixWorld).invert();
  const pts: THREE.Vector3[] = [];
  own.node.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const at = mesh.geometry.attributes.position!;
    for (let i = 0; i < at.count; i++) pts.push(new THREE.Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(back));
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
  return { near, tip, radius: ways[Math.floor(ways.length / 2)]!, widest: ways[ways.length - 1]!, points: pts.length };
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
    nearW.copy(cigar.near).applyMatrix4(own.node.matrixWorld);
    tipW.copy(cigar.tip).applyMatrix4(own.node.matrixWorld);
    const long = nearW.distanceTo(tipW);
    const radius = (cigar.radius * long) / cigar.near.distanceTo(cigar.tip);
    lengthMm = long * 1000;
    radiusMm = radius * 1000;
    const lips = readLips!();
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
    if (through === null) s.outside += 1;
    else {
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
    `      a lip's point more than ${INSIDE_MM} mm inside the cigar's bar at ${s.lipIn} ticks; the deepest ${s.lipInWorst ? `${s.lipInWorst.mm.toFixed(1)} mm (${rowOf(s.lipInWorst)})` : "0.0 mm"}`,
  );
  console.log(
    `      the mouth end from the point between the lips at their front: ${s.fromMouthLeast.toFixed(1)} to ${s.fromMouthMost.toFixed(1)} mm; to his right ${s.off.r[0]!.toFixed(1)} to ${s.off.r[1]!.toFixed(1)}, up ${s.off.u[0]!.toFixed(1)} to ${s.off.u[1]!.toFixed(1)}, forward ${s.off.f[0]!.toFixed(1)} to ${s.off.f[1]!.toFixed(1)} mm`,
  );
};
console.log(`SAL'S CIGAR AGAINST HIS LIPS (${tier}, seeds ${seeds.join(", ")}): ${ticksAll} ticks in ${((performance.now() - t0) / 1000).toFixed(0)} s`);
console.log(`  the cigar: ${cigar ? cigar.points : 0} points; ${lengthMm.toFixed(1)} mm from its mouth end to its tip, its radius ${radiusMm.toFixed(1)} mm (the middle one of its points' ways from its long line; the widest ${cigar ? ((cigar.widest / cigar.radius) * radiusMm).toFixed(1) : "?"} mm)`);
console.log(`  the lips: ${lipPoints} points, found by ${lipsBy === "roll" ? "the roll shapes (mouthRollUpper, mouthRollLower), as for Vince and Donnie" : "the shapes mouthUpperUpLeft/Right and mouthLowerDownLeft/Right (this head carries no roll shapes, or --lips updown)"}`);
print(`IN HIS MOUTH (not within ${AFTER_BACK} ticks of coming back from a hand)`, inMouth);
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
process.exit(0);
