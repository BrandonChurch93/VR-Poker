// The hands' builder, by the lead's B6432 (3a): where the DRAWN sleeve's cloth is against the SOLVED middle line.
// One night (hand.whole, seed 1987, 9300 ticks). On 211 ticks (the control's 111 planted ticks and 100 more: every
// 93rd tick from 93 to 9300, with 1023, a planted tick, put to 1100), each arm: the built hand's rough file is posed
// in Node as the page poses it (built.ts line 131: poseClayHand with the world's wrist, pinch, curl, the thumb's
// number and the wrists of the 7 ticks before), and the cloth's points (the part "cuff" of the hand's mesh, the
// main draw's points only) are read where the page's shader would put them. At five places along the forearm
// (40, 80, 120, 160, 200 mm from the wrist along the solved line): the ring is the cloth's points within 10 mm
// of the plane square to the solved line there; its middle is their mean; the distance is from the solved line's
// point to that middle, square to the line; the half-width is the most any point of the ring lies from the middle,
// square to the line; the reach is the most any point of the ring lies from the SOLVED line.
// Beside it, the same distance to the line the page draws on (sleeve.ts armAimDrawn's forearm): a check of the read.
// Read-only: no src line changed, no step added, no press, nothing drawn.
//   npx tsx /tmp/wp/fo13/ring.print.mts > /tmp/wp/fo13/ring.<tree>.txt
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import type { HandSide, Vec3 } from "/home/user/workspace/VR-Poker/src/core/world";
import { builtHandPose, headLean } from "/home/user/workspace/VR-Poker/src/hands/built";
import { HAND_PART, captureClayHandRest, poseClayHand, type ClayHandRig } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { add, dot, len, norm, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { armAimDrawn, elbowFor, type ArmPose } from "/home/user/workspace/VR-Poker/src/hands/sleeve";

const SEED = 1987;
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
const PLACES_M = [0.04, 0.08, 0.12, 0.16, 0.2];
const SLAB_M = 0.01;
const PLANTED = new Set<number>();
for (let t = 1000; t <= 1099; t++) PLANTED.add(t);
for (let t = 4000; t <= 4009; t++) PLANTED.add(t);
PLANTED.add(7777);
const SPREAD = new Set<number>();
for (let k = 1; k <= 100; k++) SPREAD.add(PLANTED.has(93 * k) ? 1100 : 93 * k);
const mm = (v: number): string => (v * 1000).toFixed(2);
const g = globalThis as Record<string, unknown>;
if (typeof g.self === "undefined") g.self = globalThis;
if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });

type Cloth = { rig: ClayHandRig; mesh: THREE.SkinnedMesh; points: number[] };
const load = async (side: HandSide): Promise<Cloth> => {
  const buf = fs.readFileSync(`/home/user/workspace/VR-Poker/public/models/hands/${side}-hand.rough.glb`);
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene);
  let mesh: THREE.SkinnedMesh | null = null;
  rig.root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh && m.geometry.getAttribute("_part")) mesh = m;
  });
  if (!mesh) throw new Error(`${side}: no mesh with parts`);
  const m = mesh as THREE.SkinnedMesh;
  const part = m.geometry.getAttribute("_part");
  const index = m.geometry.index!;
  const from = m.geometry.drawRange.start;
  const to = Math.min(index.count, from + m.geometry.drawRange.count);
  const set = new Set<number>();
  for (let i = from; i < to; i++) {
    const v = index.getX(i);
    if (Math.round(part.getX(v)) === HAND_PART.cuff) set.add(v);
  }
  return { rig, mesh: m, points: [...set] };
};

type Row = { n: number; none: number; least: number; most: number; dist: number[]; distMost: number; distTick: number; drawnMost: number; drawnTick: number; half: number; halfTick: number; halfLeast: number; reach: number; reachTick: number };
const main = async (): Promise<void> => {
  const cloth = { left: await load("left"), right: await load("right") };
  console.log(`RING cloth points read (the part cuff, the main draw): left ${cloth.left.points.length}, right ${cloth.right.points.length}`);
  const night = startNight({ preset: "hand.whole", seed: SEED });
  const world = night.engine.world;
  const rows = new Map<string, Row>();
  const sub2 = new Map<string, number>();
  let read = 0;
  let beforeLeast = Infinity;
  const v = new THREE.Vector3();
  for (let t = 1; t <= TICKS; t++) {
    night.engine.step(1);
    if (!PLANTED.has(t) && !SPREAD.has(t)) continue;
    read++;
    const lean = headLean(world);
    const wristsBefore = night.wristsBefore();
    beforeLeast = Math.min(beforeLeast, wristsBefore.length);
    for (const side of SIDES) {
      const gp = builtHandPose(world, side);
      const wrist: ArmPose = lean && gp.wrist ? { ...gp.wrist, lean } : gp.wrist;
      const before = wristsBefore.map((at): ArmPose => (lean ? { ...at[side], lean } : at[side]));
      const c = cloth[side];
      poseClayHand(c.rig, side, wrist, gp.pinch, gp.curl, gp.around, undefined, before);
      c.mesh.skeleton.update();
      const pts: Vec3[] = c.points.map((i) => {
        c.mesh.getVertexPosition(i, v).applyMatrix4(c.mesh.matrixWorld);
        return [v.x, v.y, v.z];
      });
      const w = world.hands[side].wrist;
      const dir = norm(sub(elbowFor(side, w).elbow, w.p as Vec3));
      const aim = armAimDrawn(side, wrist, before);
      const square = (a: Vec3): Vec3 => sub(a, scale(dir, dot(a, dir)));
      for (const s of PLACES_M) {
        const key = `${side} ${mm(s)}`;
        let r = rows.get(key);
        if (!r) { r = { n: 0, none: 0, least: Infinity, most: 0, dist: [], distMost: 0, distTick: 0, drawnMost: 0, drawnTick: 0, half: 0, halfTick: 0, halfLeast: Infinity, reach: 0, reachTick: 0 }; rows.set(key, r); }
        const at = add(w.p as Vec3, scale(dir, s));
        const ring = pts.filter((p) => Math.abs(dot(sub(p, at), dir)) <= SLAB_M);
        if (ring.length < 8) { r.none++; continue; }
        r.n++; r.least = Math.min(r.least, ring.length); r.most = Math.max(r.most, ring.length);
        const mid = scale(ring.reduce((a, p) => add(a, p), [0, 0, 0] as Vec3), 1 / ring.length);
        const d = len(square(sub(mid, at)));
        r.dist.push(d);
        if (d > r.distMost) { r.distMost = d; r.distTick = t; }
        const onDrawn = add(w.p as Vec3, rot(w.q, add(rot(aim.forearm.q, [0, 0, s]), aim.forearm.p)));
        const dd = len(square(sub(mid, onDrawn)));
        if (dd > r.drawnMost) { r.drawnMost = dd; r.drawnTick = t; }
        let half = 0; let reach = 0;
        for (const p of ring) { half = Math.max(half, len(square(sub(p, mid)))); reach = Math.max(reach, len(square(sub(p, at)))); }
        if (half > r.half) { r.half = half; r.halfTick = t; }
        r.halfLeast = Math.min(r.halfLeast, half);
        if (reach > r.reach) { r.reach = reach; r.reachTick = t; }
        const kind = PLANTED.has(t) ? "planted" : "spread";
        for (const k of [`${side} ${kind} dist`, `${side} ${kind} half`] as const) sub2.set(k, Math.max(sub2.get(k) ?? 0, k.endsWith("dist") ? d : half));
      }
    }
  }
  console.log(`RING seed ${SEED}: ${TICKS} ticks stepped, ${read} ticks read (${PLANTED.size} planted, ${SPREAD.size} spread); the wrists before given: ${beforeLeast} at the least`);
  let halfAll = 0; let halfKey = ""; let reachAll = 0; let reachKey = "";
  for (const [key, r] of [...rows.entries()].sort()) {
    const sorted = [...r.dist].sort((a, b) => a - b);
    const median = sorted.length ? sorted[Math.floor(sorted.length / 2)]! : NaN;
    console.log(`RING ${key} mm: rings read ${r.n}, none ${r.none}; ${r.least} to ${r.most} points a ring; the solved line to the ring's middle: median ${mm(median)} mm, most ${mm(r.distMost)} mm (tick ${r.distTick}); the drawn line to the ring's middle: most ${mm(r.drawnMost)} mm (tick ${r.drawnTick}); half-width ${mm(r.halfLeast)} to ${mm(r.half)} mm (tick ${r.halfTick}); the farthest point from the solved line ${mm(r.reach)} mm (tick ${r.reachTick})`);
    if (r.half > halfAll) { halfAll = r.half; halfKey = `${key} mm, tick ${r.halfTick}`; }
    if (r.reach > reachAll) { reachAll = r.reach; reachKey = `${key} mm, tick ${r.reachTick}`; }
  }
  for (const [k, x] of [...sub2.entries()].sort()) console.log(`RING most by kind of tick: ${k} ${mm(x)} mm`);
  console.log(`RING TOTAL: the largest half-width ${mm(halfAll)} mm (${halfKey}); the farthest cloth point from the solved line ${mm(reachAll)} mm (${reachKey})`);
};
void main();
