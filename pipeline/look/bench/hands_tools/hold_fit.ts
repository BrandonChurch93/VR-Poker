// How deep the clay hand's skin is in each card of a held fan, with no browser and no picture: the hand's file is
// read off the disk, posed by the unit's own poser (src/hands/clay-pose.ts) with the wrist at the origin, and every
// point of its clay is asked how far it is inside each card as the table places it in the fan (fanCardPose).
//   npx tsx pipeline/look/bench/hands_tools/hold_fit.ts [--tier rough|film] [--side left|right] [--cards 5]
//     [--p x,y,z --turn deg --tilt deg --roll deg] [--curl a,b,c,d,e] [--around a] [--pinch p] [--json 1]
// With no --p: the fan's grip as src/hands/grips.ts gives it. With --p: a plate tried in its place (the hand's frame,
// metres): its faces look along the hand's -y (off the palm) and its cards run up along the fingers (-z), then it is
// turned `turn` degrees toward the thumb about the palm's own way, tilted `tilt` degrees (the cards' tops off the
// palm) about the line across the cards, and rolled `roll` degrees about the cards' own up.
// Prints, for each group of the hand's bones, which side of the cards it is on and by how much (see `measure`).
// It measures; it changes nothing.
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../../../../src/core/world";
import { captureClayHandRest, poseClayHand, type ClayHandRig } from "../../../../src/hands/clay-pose";
import { gripFor } from "../../../../src/hands/grips";
import { qAxis, qMul, rot } from "../../../../src/hands/math";
import type { ThingShape } from "../../../../src/hands/port";
import { FAN, FAN_PLATE_BELOW_MIDDLES_M, fanCardPose, kindOf } from "../../../../src/scenes/table/index";

export const GROUPS = ["thumb pad", "thumb root", "index", "middle", "ring", "little", "palm"] as const;
export type Group = (typeof GROUPS)[number];
const groupOf = (bone: string): Group =>
  /^thumb-(tip|phalanx-distal)/.test(bone) ? "thumb pad" : /^thumb/.test(bone) ? "thumb root" : /metacarpal|wrist/.test(bone) ? "palm" : /^index/.test(bone) ? "index" : /^middle/.test(bone) ? "middle" : /^ring/.test(bone) ? "ring" : "little";

export interface Clay { rig: ClayHandRig; mesh: THREE.SkinnedMesh; index: number[]; group: Group[]; side: HandSide }

export const loadClay = async (side: HandSide, tier: "rough" | "film"): Promise<Clay> => {
  const g = globalThis as Record<string, unknown>;
  g.self ??= globalThis;
  g.createImageBitmap ??= async () => ({ width: 1, height: 1, close() {} });
  const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene as never);
  let mesh: THREE.SkinnedMesh | undefined;
  gltf.scene.traverse((o) => {
    const sk = o as THREE.SkinnedMesh;
    if (sk.isSkinnedMesh && (tier === "film" ? /hand_clay/.test(o.name + " " + (o.parent?.name ?? "")) : o.name === `${side}_hand`)) mesh = sk;
  });
  if (!mesh) throw new Error(`no clay mesh in the ${side} ${tier} hand`);
  const part = mesh.geometry.getAttribute("_part");
  const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
  const index: number[] = [], group: Group[] = [];
  for (let i = 0; i < mesh.geometry.getAttribute("position").count; i++) {
    if (part && Math.round(part.getX(i)) !== 0) continue; // the one-mesh hand: its clay only, not the cuff or the nails
    let best = 0, bw = -1;
    for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > bw) { bw = sw.getComponent(i, k); best = si.getComponent(i, k); }
    index.push(i);
    group.push(groupOf(mesh.skeleton.bones[best]?.name ?? ""));
  }
  return { rig, mesh, index, group, side };
};

/** The plate of the fan in the hand's frame, as the flags of this command describe it. */
export const plateOf = (side: HandSide, p: Vec3, turnDeg: number, tiltDeg: number, rollDeg: number): Pose => {
  const t = side === "left" ? 1 : -1;
  const rad = Math.PI / 180;
  // as the grip has it: the plate's own y (the faces' way) on the hand's -y, its own -z (up the cards) on the hand's -z
  let q: Quat = qAxis([0, 0, 1], Math.PI);
  q = qMul(qAxis([0, 1, 0], -t * turnDeg * rad), q); // toward the thumb, about the palm's way
  const across = rot(q, [1, 0, 0]);
  q = qMul(qAxis(across, -tiltDeg * rad), q); // the tops off the palm
  const up = rot(q, [0, 0, -1]);
  q = qMul(qAxis(up, t * rollDeg * rad), q);
  return { p, q };
};

/** The cards of a fan of `n` held at `plate` (the hand's frame): each card's pose, as the table's own fan places it. */
export const cardsAt = (plate: Pose, n: number): Pose[] => {
  const d = rot(plate.q, [0, 0, FAN.pivotM - FAN_PLATE_BELOW_MIDDLES_M]);
  const hold: Pose = { p: [plate.p[0] + d[0], plate.p[1] + d[1], plate.p[2] + d[2]], q: qMul(plate.q, qAxis([1, 0, 0], -Math.PI / 2)) };
  return Array.from({ length: n }, (_, i) => fanCardPose(hold, i, n));
};

const CARD = kindOf("card").size; // wide, thick, long
const v = new THREE.Vector3(), l = new THREE.Vector3(), m = new THREE.Matrix4(), q4 = new THREE.Quaternion();
/**
 * A card is 0.3 mm thick: a point is hardly ever inside it, so what is asked is which side of each card the clay is.
 * For each group of bones, over its points that lie inside a card's outline: `front` is how far its deepest point is
 * behind that card's face (metres; positive: in or through the card from the front, negative: that far off in front),
 * `back` the same from the card's back, and `cut` the smaller of the two (positive: the card goes through the group).
 * The worst card is given. A group with no point over any card: -Infinity.
 */
export interface Measure { front: Record<Group, number>; back: Record<Group, number>; cut: Record<Group, number>; over: Record<Group, number> }
export const measure = (clay: Clay, curl: FiveFingers, pinch: number, around: number, cards: Pose[]): Measure => {
  poseClayHand(clay.rig, clay.side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch, curl, around);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  const n = clay.index.length;
  const pts = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { clay.mesh.getVertexPosition(clay.index[k]!, v).applyMatrix4(clay.mesh.matrixWorld); pts[k * 3] = v.x; pts[k * 3 + 1] = v.y; pts[k * 3 + 2] = v.z; }
  const blank = () => Object.fromEntries(GROUPS.map((g) => [g, -Infinity])) as Record<Group, number>;
  const front = blank(), back = blank(), cut = blank();
  const over = Object.fromEntries(GROUPS.map((g) => [g, 0])) as Record<Group, number>;
  const half = CARD[1] / 2;
  for (const c of cards) {
    m.compose(new THREE.Vector3(...c.p), q4.set(...c.q), new THREE.Vector3(1, 1, 1)).invert();
    const lo = Object.fromEntries(GROUPS.map((g) => [g, Infinity])) as Record<Group, number>;
    const hi = Object.fromEntries(GROUPS.map((g) => [g, -Infinity])) as Record<Group, number>;
    for (let k = 0; k < n; k++) {
      l.set(pts[k * 3]!, pts[k * 3 + 1]!, pts[k * 3 + 2]!).applyMatrix4(m);
      if (Math.abs(l.x) > CARD[0] / 2 || Math.abs(l.z) > CARD[2] / 2) continue;
      const g = clay.group[k]!;
      over[g]++;
      if (l.y < lo[g]) lo[g] = l.y;
      if (l.y > hi[g]) hi[g] = l.y;
    }
    for (const g of GROUPS) {
      if (lo[g] === Infinity) continue;
      const f = half - lo[g], b = hi[g] + half;
      front[g] = Math.max(front[g], f);
      back[g] = Math.max(back[g], b);
      cut[g] = Math.max(cut[g], Math.min(f, b));
    }
  }
  return { front, back, cut, over };
};

const main = async () => {
  const flag = (name: string, d: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1]! : d; };
  const side = flag("side", "left") as HandSide, tier = flag("tier", "rough") as "rough" | "film", n = Number(flag("cards", "5"));
  const clay = await loadClay(side, tier);
  const fan: ThingShape = { id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand" } as ThingShape;
  const grip = gripFor(side, fan);
  const nums = (s: string) => s.split(",").map(Number);
  const plate = flag("p", "") ? plateOf(side, nums(flag("p", "")) as Vec3, Number(flag("turn", "0")), Number(flag("tilt", "0")), Number(flag("roll", "0"))) : grip.thingInHand;
  const curl = (flag("curl", "") ? nums(flag("curl", "")) : grip.curl) as FiveFingers;
  const around = Number(flag("around", String(grip.around ?? 0))), pinch = Number(flag("pinch", String(grip.pinch)));
  const r = measure(clay, curl, pinch, around, cardsAt(plate, n));
  const mm = (x: number) => (Number.isFinite(x) ? Number((x * 1000).toFixed(2)) : null);
  const out = { side, tier, cards: n, plate: { p: plate.p.map((x) => mm(x)), q: plate.q.map((x) => Number(x.toFixed(4))) }, curl, around, pinch, points: clay.index.length,
    groups: Object.fromEntries(GROUPS.map((g) => [g, { pointsOverACard: r.over[g], fromTheFrontMm: mm(r.front[g]), fromTheBackMm: mm(r.back[g]), cutMm: mm(r.cut[g]) }])) };
  if (flag("json", "0") === "1") console.log(JSON.stringify(out));
  else {
    console.log(`${side} ${tier}, ${n} cards, plate p ${out.plate.p} mm, curl ${curl.map((c) => c.toFixed(3))}, around ${around}; ${clay.index.length} clay points`);
    console.log("  group       points over a card   in from the front, mm   in from the back, mm   (negative: that far off)");
    for (const g of GROUPS) console.log(`  ${g.padEnd(11)} ${String(r.over[g]).padStart(6)}   ${String(mm(r.front[g]) ?? "-").padStart(22)}   ${String(mm(r.back[g]) ?? "-").padStart(20)}`);
  }
};
if (process.argv[1] && /hold_fit\.ts$/.test(process.argv[1])) void main();
