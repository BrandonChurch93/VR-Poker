// How the clay hand's skin lies against a flat card it holds (the house card, the ranking card), with no browser and
// no picture: the hand's file is read off the disk, posed by the unit's own poser with the wrist at the origin, and
// every point of its clay is asked where it is in the card's own frame as the grip holds it.
//   npx tsx pipeline/look/bench/hands_tools/card_fit.ts [--kind house_card] [--tier rough|film|both] [--side left|right|both]
//     [--p x,y,z --q x,y,z,w] [--curl a,b,c,d,e] [--json 1]
//   npx tsx pipeline/look/bench/hands_tools/card_fit.ts --fit 1 --edge z --y y --tilt deg [--x x] [--gap mm] [--side ..]
//     the card stood in the hand by its near edge (the edge toward the wrist): that edge's middle at (x, y, z) in the
//     hand's frame (x toward the thumb), the card running up along the fingers and its far end tipped `tilt` degrees
//     off the fingers toward the way the palm looks. The thumb is closed down from below onto the card's face and each
//     finger from above onto its back, on both tiers at once, until its skin is `gap` mm (0.15) off the card.
// With no --p: the grip as src/hands/grips.ts gives it. With --p/--q/--curl: a hold tried in its place (the hand's frame).
// For each group of the hand's bones, over its points inside the card's outline: how many there are, how many lie
// BETWEEN the card's two faces, and the lowest and highest of them along the card's own +y (its face's way), mm from
// the card's middle. A group with points on both sides of the card is THROUGH it.
// It measures and prints; it changes no file.
import * as THREE from "three";
import type { FiveFingers, HandSide, Pose, Quat, Vec3 } from "../../../../src/core/world";
import { poseClayHand } from "../../../../src/hands/clay-pose";
import { gripFor } from "../../../../src/hands/grips";
import type { ThingShape } from "../../../../src/hands/port";
import { kindOf, radiusOf } from "../../../../src/scenes/table/index";
import { qAxis, qMul, rot } from "../../../../src/hands/math";
import { GROUPS, loadClay, type Clay, type Group } from "./hold_fit";

export interface CardRead { over: Record<Group, number>; between: Record<Group, number>; lo: Record<Group, number>; hi: Record<Group, number>; through: Group[]; betweenAll: number }

export const shapeOfKind = (kind: string): ThingShape => {
  const size = kindOf(kind as never).size;
  return { id: kind, kind, p: [0, 0, 0], q: [0, 0, 0, 1], radius: radiusOf({ kind } as never), halfHeight: Math.min(size[1] / 2, 0.004), flat: true, where: "hand" } as unknown as ThingShape;
};

const v = new THREE.Vector3(), l = new THREE.Vector3(), m = new THREE.Matrix4(), q4 = new THREE.Quaternion();
export const readCard = (clay: Clay, kind: string, held: Pose, curl: FiveFingers, pinch = 0, around = 0): CardRead => {
  const size = kindOf(kind as never).size; // wide (x), thick (y), long (z)
  poseClayHand(clay.rig, clay.side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch, curl, around);
  clay.rig.root.updateMatrixWorld(true);
  clay.mesh.skeleton.update();
  m.compose(new THREE.Vector3(...held.p), q4.set(...held.q), new THREE.Vector3(1, 1, 1)).invert();
  const zero = () => Object.fromEntries(GROUPS.map((g) => [g, 0])) as Record<Group, number>;
  const over = zero(), between = zero();
  const lo = Object.fromEntries(GROUPS.map((g) => [g, Infinity])) as Record<Group, number>;
  const hi = Object.fromEntries(GROUPS.map((g) => [g, -Infinity])) as Record<Group, number>;
  const half = size[1] / 2;
  for (let k = 0; k < clay.index.length; k++) {
    clay.mesh.getVertexPosition(clay.index[k]!, v).applyMatrix4(clay.mesh.matrixWorld);
    l.copy(v).applyMatrix4(m);
    if (Math.abs(l.x) > size[0] / 2 || Math.abs(l.z) > size[2] / 2) continue;
    const g = clay.group[k]!;
    over[g]++;
    if (Math.abs(l.y) <= half) between[g]++;
    if (l.y < lo[g]) lo[g] = l.y;
    if (l.y > hi[g]) hi[g] = l.y;
  }
  const through = GROUPS.filter((g) => over[g] > 0 && lo[g] < -half && hi[g] > half);
  return { over, between, lo, hi, through, betweenAll: GROUPS.reduce((a, g) => a + between[g], 0) };
};

/** The card stood in the hand by its near edge (see the head of this file). */
export const stoodBy = (side: HandSide, kind: string, x: number, y: number, z: number, tiltDeg: number): Pose => {
  const t = side === "left" ? 1 : -1;
  const q: Quat = qMul(qAxis([1, 0, 0], (-tiltDeg * Math.PI) / 180), qAxis([0, 0, 1], Math.PI));
  const d = rot(q, [0, 0, -kindOf(kind as never).size[2] / 2]);
  return { p: [t * x + d[0], y + d[1], z + d[2]], q };
};
const FINGERS: Group[][] = [["thumb pad", "thumb root"], ["index"], ["middle"], ["ring"], ["little"]];
/**
 * The curls at which the thumb's skin is `gap` off the card's face and each finger's `gap` off its back, on every clay
 * given (both tiers): the thumb is walked up from a deep curl, the fingers down from open. null where a finger is in
 * the card when open, or the thumb never comes clear of it.
 */
export const fitToCard = (clays: Clay[], kind: string, held: Pose, gap = 0.00015, thumbFrom = 0.6, thumbTo = 0.25): FiveFingers | null => {
  const half = kindOf(kind as never).size[1] / 2;
  // a finger is clear at a curl when, on every clay, none of its points over the card is nearer the card than `gap` from its own side
  const clear = (curl: FiveFingers): boolean[] => {
    const ok = [true, true, true, true, true];
    for (const clay of clays) {
      const r = readCard(clay, kind, held, curl);
      for (let f = 0; f < 5; f++) for (const g of FINGERS[f]!) {
        if (!r.over[g]) continue;
        if (f === 0 ? r.lo[g] < half + gap : r.hi[g] > -half - gap) ok[f] = false;
      }
    }
    return ok;
  };
  const lo: number[] = [thumbFrom, 0, 0, 0, 0]; // clear
  const hi: number[] = [thumbTo, 0.7, 0.7, 0.7, 0.7]; // not known clear
  const at0 = clear(lo as FiveFingers);
  if (at0.some((c) => !c)) return null;
  for (let i = 0; i < 12; i++) {
    const mid = lo.map((a, f) => (a + hi[f]!) / 2) as FiveFingers;
    const c = clear(mid);
    for (let f = 0; f < 5; f++) if (c[f]) lo[f] = mid[f]!; else hi[f] = mid[f]!;
  }
  return lo.map((c) => Math.round(c * 1000) / 1000) as FiveFingers;
};

const main = async () => {
  const arg = (n: string, d = "") => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1]! : d; };
  const kind = arg("kind", "house_card");
  const tiers = arg("tier", "both") === "both" ? (["rough", "film"] as const) : ([arg("tier")] as ("rough" | "film")[]);
  const sides = arg("side", "both") === "both" ? (["left", "right"] as HandSide[]) : ([arg("side")] as HandSide[]);
  const out: unknown[] = [];
  if (arg("fit")) {
    for (const side of sides) {
      const held = stoodBy(side, kind, Number(arg("x", "0")), Number(arg("y")), Number(arg("edge")), Number(arg("tilt", "0")));
      const clays = [];
      for (const tier of tiers) clays.push(await loadClay(side, tier));
      const curl = fitToCard(clays, kind, held, Number(arg("gap", "0.15")) / 1000, Number(arg("thumb-from", "0.6")));
      console.log(`${side}: p [${held.p.map((x) => x.toFixed(5)).join(", ")}] q [${held.q.map((x) => x.toFixed(6)).join(", ")}] curl ${curl ? `[${curl.map((c) => c.toFixed(3)).join(", ")}]` : "none: a finger is in the card when open, or the thumb is"}`);
      if (!curl) continue;
      for (const clay of clays) {
        const r = readCard(clay, kind, held, curl);
        console.log(`   between ${r.betweenAll}, through ${r.through.join(", ") || "none"}; ` + GROUPS.filter((g) => r.over[g]).map((g) => `${g} ${(r.lo[g] * 1000).toFixed(2)}..${(r.hi[g] * 1000).toFixed(2)}`).join("; "));
      }
    }
    return;
  }
  for (const side of sides) {
    const grip = gripFor(side, shapeOfKind(kind));
    const t = side === "left" ? 1 : -1;
    const mir = (p: number[]): Vec3 => [t * p[0]!, p[1]!, p[2]!];
    const held: Pose = arg("p") ? { p: mir(arg("p").split(",").map(Number)), q: (arg("q") ? arg("q").split(",").map(Number) : grip.thingInHand.q) as Quat } : grip.thingInHand;
    const curl = (arg("curl") ? arg("curl").split(",").map(Number) : grip.curl) as FiveFingers;
    for (const tier of tiers) {
      const r = readCard(await loadClay(side, tier), kind, held, curl, grip.pinch, grip.around ?? 0);
      out.push({ side, tier, held, curl, ...r });
      if (arg("json")) continue;
      console.log(`${kind} in the ${side} hand, ${tier}: p ${held.p.map((x) => x.toFixed(4)).join(" ")} curl ${curl.map((c) => c.toFixed(2)).join("/")}; points between the faces ${r.betweenAll}; through: ${r.through.join(", ") || "none"}`);
      for (const g of GROUPS) if (r.over[g]) console.log(`   ${g.padEnd(10)} over ${String(r.over[g]).padStart(5)} between ${String(r.between[g]).padStart(4)}  lowest ${(r.lo[g] * 1000).toFixed(2).padStart(7)} highest ${(r.hi[g] * 1000).toFixed(2).padStart(7)} mm`);
    }
  }
  if (arg("json")) console.log(JSON.stringify(out));
};
if (process.argv[1]?.endsWith("card_fit.ts")) void main();
