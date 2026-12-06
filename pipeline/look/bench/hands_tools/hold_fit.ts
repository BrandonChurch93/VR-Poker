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
// With --solve 1 (and --p --turn --roll [--tilt] --thumb c for a fan of five): the table of src/hands/grips.ts is
// reckoned, for a fan of one to five cards. The top card stays where the five's top card is under the thumb's pad
// (the cards behind it fan out from there), and each finger is curled until its skin is 0.25 mm in the back of the
// cards, taken as the mean of the two tiers; a finger that never comes to a card takes --rest's curl.
// With --refit 1 (after the hand's clay has changed): the plate of five of src/hands/grips.ts is moved along the way
// its faces look until the thumb's pad is 0.25 mm in the top card, and the table is reckoned from there.
// It measures and prints; it changes no file.
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../../../../src/core/world";
import { captureClayHandRest, poseClayHand, type ClayHandRig } from "../../../../src/hands/clay-pose";
import { fanHold, gripFor } from "../../../../src/hands/grips";
import { qAxis, qMul, rot } from "../../../../src/hands/math";
import type { ThingShape } from "../../../../src/hands/port";
import { FAN, FAN_PLATE_BELOW_MIDDLES_M, kindOf } from "../../../../src/scenes/table/index";
import * as tableCards from "../../../../src/scenes/table/cards";

/**
 * THE PLAYER'S FAN AS THE TABLE DRAWS IT (rulings B1271, 1 and B1286, 6): the turn from one card to the next is the
 * table's own `fanStepOf("You")` (0.33 rad from the table's commit f9dd156c on); on a tree whose table has no such
 * name yet it is the table's `FAN.step` (0.2 rad).
 */
export const PLAYER_FAN_STEP: number = (tableCards as unknown as { fanStepOf?: (seat: string) => number }).fanStepOf?.("You") ?? FAN.step;
/**
 * The table's `fanCardPose` with the step said: the pose of card `i` of `n` in a fan held at `hold` (its z the way the
 * faces look, its y up the cards). Written out here so that a hold can be reckoned and measured for a step this
 * tree's table does not draw yet; tests/hands.fan-hold.test.ts holds it to the table's own poses.
 */
export const fanCardPoseAt = (hold: Pose, i: number, n: number, step: number): Pose => {
  const faces = rot(hold.q, [0, 0, 1]);
  const spread = qMul(qAxis(faces, -(i - (n - 1) / 2) * step), hold.q);
  const up = rot(spread, [0, 1, 0]);
  const out = (k: 0 | 1 | 2) => hold.p[k] + up[k] * FAN.pivotM + faces[k] * i * FAN.layerM;
  return { p: [out(0), out(1), out(2)], q: qMul(spread, qAxis([1, 0, 0], Math.PI / 2)) };
};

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
export const cardsAt = (plate: Pose, n: number, step: number = PLAYER_FAN_STEP): Pose[] => {
  const d = rot(plate.q, [0, 0, FAN.pivotM - FAN_PLATE_BELOW_MIDDLES_M]);
  const hold: Pose = { p: [plate.p[0] + d[0], plate.p[1] + d[1], plate.p[2] + d[2]], q: qMul(plate.q, qAxis([1, 0, 0], -Math.PI / 2)) };
  return Array.from({ length: n }, (_, i) => fanCardPoseAt(hold, i, n, step));
};

const CARD = kindOf("card").size; // wide, thick, long
const v = new THREE.Vector3(), l = new THREE.Vector3(), m = new THREE.Matrix4(), q4 = new THREE.Quaternion();
/**
 * A card is 0.3 mm thick: a point is hardly ever inside it, so what is asked is which side of each card the clay is.
 * For each group of bones, over its points that lie inside a card's outline: `front` is how far its deepest point is
 * behind that card's face (metres; positive: in or through the card from the front, negative: that far off in front),
 * `back` the same from the card's back, and `cut` the smaller of the two (positive: the card goes through the group).
 * The worst card is given. A group with no point over any card: -Infinity. `top` is `front` on the top card alone
 * (the last one, which lies in front of the others), and `overTop` how many of the group's points lie over it.
 */
export interface Measure { front: Record<Group, number>; back: Record<Group, number>; cut: Record<Group, number>; over: Record<Group, number>; top: Record<Group, number>; overTop: Record<Group, number> }
export const measure = (clay: Clay, curl: FiveFingers, pinch: number, around: number, cards: Pose[]): Measure => {
  poseClayHand(clay.rig, clay.side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch, curl, around);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  const n = clay.index.length;
  const pts = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { clay.mesh.getVertexPosition(clay.index[k]!, v).applyMatrix4(clay.mesh.matrixWorld); pts[k * 3] = v.x; pts[k * 3 + 1] = v.y; pts[k * 3 + 2] = v.z; }
  const blank = () => Object.fromEntries(GROUPS.map((g) => [g, -Infinity])) as Record<Group, number>;
  const front = blank(), back = blank(), cut = blank(), top = blank();
  const over = Object.fromEntries(GROUPS.map((g) => [g, 0])) as Record<Group, number>;
  const overTop = Object.fromEntries(GROUPS.map((g) => [g, 0])) as Record<Group, number>;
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
      if (c === cards[cards.length - 1]) overTop[g]++;
      if (l.y < lo[g]) lo[g] = l.y;
      if (l.y > hi[g]) hi[g] = l.y;
    }
    for (const g of GROUPS) {
      if (lo[g] === Infinity) continue;
      const f = half - lo[g], b = hi[g] + half;
      front[g] = Math.max(front[g], f);
      back[g] = Math.max(back[g], b);
      cut[g] = Math.max(cut[g], Math.min(f, b));
      if (c === cards[cards.length - 1]) top[g] = f;
    }
  }
  return { front, back, cut, over, top, overTop };
};

/**
 * The plate of a fan of `n` at `step` whose top card lies where the top card of a fan of five held at `plate5` lies
 * (that fan of five at `step5`: the same step unless said).
 */
export const plateForCount = (plate5: Pose, n: number, step: number = PLAYER_FAN_STEP, step5: number = step): Pose => {
  const up5 = FAN.pivotM - FAN_PLATE_BELOW_MIDDLES_M;
  const hold5q = qMul(plate5.q, qAxis([1, 0, 0], -Math.PI / 2));
  const d5 = rot(plate5.q, [0, 0, up5]);
  const pivot: Vec3 = [plate5.p[0] + d5[0], plate5.p[1] + d5[1], plate5.p[2] + d5[2]];
  const faces = rot(hold5q, [0, 0, 1]);
  const holdq = qMul(qAxis(faces, -(2 * step5 - ((n - 1) / 2) * step)), hold5q);
  const lift = (5 - n) * FAN.layerM;
  const q = qMul(holdq, qAxis([1, 0, 0], Math.PI / 2));
  const d = rot(q, [0, 0, up5]);
  return { p: [pivot[0] + faces[0] * lift - d[0], pivot[1] + faces[1] * lift - d[1], pivot[2] + faces[2] * lift - d[2]], q };
};

const FINGERS = ["index", "middle", "ring", "little"] as const;
/** The four fingers' curls at which each one's skin is `aim` in the back of the cards (the mean of the clays given). */
export const fitFingers = (clays: Clay[], thumb: number, around: number, cards: Pose[], rest: number[], aim = 0.00025): FiveFingers => {
  const lo = [0, 0, 0, 0], hi = [0.95, 0.95, 0.95, 0.95];
  for (let i = 0; i < 13; i++) {
    const mid = lo.map((x, k) => (x + hi[k]!) / 2);
    const rs = clays.map((c) => measure(c, [thumb, mid[0]!, mid[1]!, mid[2]!, mid[3]!], 0, around, cards));
    FINGERS.forEach((g, k) => {
      const b = rs.some((r) => r.back[g] === -Infinity) ? -Infinity : rs.reduce((a, r) => a + r.back[g], 0) / rs.length;
      if (b > aim) hi[k] = mid[k]!; else lo[k] = mid[k]!;
    });
  }
  const c = lo.map((x, k) => (x > 0.94 ? rest[k]! : x));
  return [thumb, c[0]!, c[1]!, c[2]!, c[3]!];
};

const solve = async (side: HandSide, plate5: Pose, thumb: number, around: number, rest: number[], step: number = PLAYER_FAN_STEP) => {
  const clays = [await loadClay(side, "rough"), await loadClay(side, "film")];
  const mm = (x: number) => (Number.isFinite(x) ? (x * 1000).toFixed(2) : "-");
  for (let n = 5; n >= 1; n--) {
    const plate = plateForCount(plate5, n, step);
    const cards = cardsAt(plate, n, step);
    // a finger that reaches no card of a smaller fan stays where it was for the fan one card larger
    const curl = fitFingers(clays, thumb, around, cards, rest);
    rest = curl.slice(1);
    const [r, f] = clays.map((c) => measure(c, curl, 0, around, cards));
    console.log(`  // ${side}, ${n}: rough / film, mm in: pad on the top card ${mm(r!.top["thumb pad"])} / ${mm(f!.top["thumb pad"])} (${r!.overTop["thumb pad"]} / ${f!.overTop["thumb pad"]} points over it), on any card ${mm(r!.front["thumb pad"])} / ${mm(f!.front["thumb pad"])}; ${FINGERS.map((g) => `${g} ${mm(r!.back[g])} / ${mm(f!.back[g])}`).join("; ")}; cut: thumb root ${mm(r!.cut["thumb root"])} / ${mm(f!.cut["thumb root"])}, palm ${mm(r!.cut.palm)} / ${mm(f!.cut.palm)}, pad ${mm(r!.cut["thumb pad"])} / ${mm(f!.cut["thumb pad"])}, fingers ${FINGERS.map((g) => `${mm(r!.cut[g])} / ${mm(f!.cut[g])}`).join(", ")}`);
    console.log(`  { p: [${plate.p.map((x) => x.toFixed(5)).join(", ")}], q: [${plate.q.map((x) => x.toFixed(6)).join(", ")}], curl: [${curl.map((x) => x.toFixed(3)).join(", ")}] },`);
  }
};

const main = async () => {
  const flag = (name: string, d: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1]! : d; };
  const side = flag("side", "left") as HandSide, tier = flag("tier", "rough") as "rough" | "film", n = Number(flag("cards", "5"));
  const nums = (s: string) => s.split(",").map(Number);
  // --step: the turn from one card to the next the cards are placed at (the table's own for the player unless said);
  // --from-step, with --refit: the rows of src/hands/grips.ts that are started from were reckoned at this step, and
  // the plate of five is first turned about the fan's pivot so that the top card lies where those rows have it
  // --slide across,up (mm), with --refit: the plate of five is then moved in the fan's own plane, across the cards and
  // up them, which leaves the faces' way and every card's lean as they were (a wider fan's back cards clear the
  // thumb's root and the palm this way)
  const step = Number(flag("step", String(PLAYER_FAN_STEP))), fromStep = Number(flag("from-step", String(step)));
  const slide = nums(flag("slide", "0,0")).map((x) => x / 1000);
  if (flag("refit", "0") === "1") {
    // the hand's clay has changed: the plate of five as src/hands/grips.ts has it now is moved along the way its faces
    // look until the thumb's pad is 0.25 mm in the top card's face (the mean of the two tiers), and the rows are solved
    const clays = [await loadClay(side, "rough"), await loadClay(side, "film")];
    const thumb = Number(flag("thumb", String(fanHold(side, 5).curl[0])));
    const turned = plateForCount(fanHold(side, 5), 5, step, fromStep);
    const across = rot(turned.q, [1, 0, 0]), upCards = rot(turned.q, [0, 0, -1]);
    const row5 = { ...fanHold(side, 5), q: turned.q, p: [0, 1, 2].map((k) => turned.p[k]! + across[k]! * slide[0]! + upCards[k]! * slide[1]!) as Vec3 };
    const faces = rot(row5.q, [0, 1, 0]);
    const at = (d: number): Pose => ({ p: [row5.p[0] + faces[0] * d, row5.p[1] + faces[1] * d, row5.p[2] + faces[2] * d], q: row5.q });
    const pad = (d: number) => clays.reduce((a, c) => a + measure(c, row5.curl.map((x, k) => (k === 0 ? thumb : x)) as FiveFingers, 0, 0, cardsAt(at(d), 5, step)).top["thumb pad"], 0) / clays.length;
    let lo = -0.012, hi = 0.012; // the pad goes deeper as the plate comes toward the thumb (+)
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (pad(mid) > 0.00025) hi = mid; else lo = mid; }
    console.log(`  // ${side}: the plate of five moved ${(lo * 1000).toFixed(2)} mm along its faces' way; the pad was ${(pad(0) * 1000).toFixed(2)} mm in, is ${(pad(lo) * 1000).toFixed(2)}`);
    await solve(side, at(lo), thumb, Number(flag("around", "0")), nums(flag("rest", "0.6,0.7,0.75,0.8")), step);
    return;
  }
  if (flag("solve", "0") === "1") {
    await solve(side, plateOf(side, nums(flag("p", "")) as Vec3, Number(flag("turn", "0")), Number(flag("tilt", "0")), Number(flag("roll", "0"))), Number(flag("thumb", "0.3")), Number(flag("around", "0")), nums(flag("rest", "0.6,0.7,0.75,0.8")), step);
    return;
  }
  const clay = await loadClay(side, tier);
  const fan: ThingShape = { id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand" } as ThingShape;
  const grip = gripFor(side, fan);
  const plate = flag("p", "") ? plateOf(side, nums(flag("p", "")) as Vec3, Number(flag("turn", "0")), Number(flag("tilt", "0")), Number(flag("roll", "0"))) : grip.thingInHand;
  const curl = (flag("curl", "") ? nums(flag("curl", "")) : grip.curl) as FiveFingers;
  const around = Number(flag("around", String(grip.around ?? 0))), pinch = Number(flag("pinch", String(grip.pinch)));
  const r = measure(clay, curl, pinch, around, cardsAt(plate, n, step));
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
