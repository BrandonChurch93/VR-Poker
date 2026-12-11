// The hands' builder: the posed CLOTH ITSELF against each thing's own outline, on the made-up player's four nights.
// Named as NEXT in the mails of 12:56 and 12:59 PM MT Dec 11 (after B6432, B6452). Read only: no src line changed,
// no step added, no press, nothing drawn.
// Each night (hand.whole; seeds 1987, 2, 5, 9; 9300 ticks), each tick, each arm: the things that stand on the table
// and that neither hand holds (the same filter as whole.print.ts). THE NET: a thing is "near" an arm on a tick if
// any point of the arm's solved line or of the line the page draws on (every 5 mm to 520 mm) lies within the
// thing's radius + 150 mm across and within 150 mm over its top or under its bottom. If any thing is near, or on
// every 10th tick whatever is near, the built hand's rough file is posed in Node as the page poses it (built.ts
// line 131) and the cloth's faces (the part "cuff", the main draw; all of the cloth to its end at 520 mm) are
// sampled every 4 mm at the most. A sample is INSIDE a thing if it lies within the thing's radius across, under
// its top and over its bottom (the outline the table's port gives: a round outline, a top, a bottom; not the
// thing's own mesh). On the 10th ticks every thing is read, near or not: a sample inside a thing that the net did
// not call near is printed as OUTSIDE THE NET (the net's own check).
// THE CONTROL, in the same pass, seed 1987 alone: on 111 ticks (1000 to 1099, 4000 to 4009, 7777) a thing that is
// not there, "planted.control", is put into the tool's list (not into the world): its middle on the right arm's
// drawn line 100 mm from the wrist, 10 mm round, its top 60 mm over and its bottom 60 mm under that point.
// Taking: for each tick with a sample inside a thing, whether that same hand holds the thing within 30 ticks after
// (taking it), within 30 ticks before (let go of it), or neither.
//   npx tsx /tmp/wp/fo15/points.print.mts > /tmp/wp/fo15/points.<tree>.txt
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import type { HandSide, Pose, Vec3 } from "/home/user/workspace/VR-Poker/src/core/world";
import { builtHandPose, headLean } from "/home/user/workspace/VR-Poker/src/hands/built";
import { HAND_PART, captureClayHandRest, poseClayHand, type ClayHandRig } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { add, norm, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { SLEEVE, armAimDrawn, elbowFor, type ArmPose } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
const NET_M = 0.15;
const STEP_M = 0.004;
const NEAR_TICKS = 30;
const PLANT_ID = "planted.control";
const PLANTED = new Set<number>();
for (let t = 1000; t <= 1099; t++) PLANTED.add(t);
for (let t = 4000; t <= 4009; t++) PLANTED.add(t);
PLANTED.add(7777);
const mm = (v: number): string => (v * 1000).toFixed(2);
const g = globalThis as Record<string, unknown>;
if (typeof g.self === "undefined") g.self = globalThis;
if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });

type Cloth = { rig: ClayHandRig; mesh: THREE.SkinnedMesh; points: number[]; restZ: number[]; tris: number[]; pos: Float64Array };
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
  const local = new Map<number, number>();
  const points: number[] = [];
  const tris: number[] = [];
  const isCloth = (v: number): boolean => Math.round(part.getX(v)) === HAND_PART.cuff;
  for (let i = from; i + 2 < to; i += 3) {
    const a = index.getX(i); const b = index.getX(i + 1); const c = index.getX(i + 2);
    if (!isCloth(a) || !isCloth(b) || !isCloth(c)) continue;
    for (const v of [a, b, c]) {
      if (!local.has(v)) { local.set(v, points.length); points.push(v); }
      tris.push(local.get(v)!);
    }
  }
  rig.root.updateMatrixWorld(true);
  m.skeleton.update();
  const rv = new THREE.Vector3();
  const restZ = points.map((i) => m.getVertexPosition(i, rv).applyMatrix4(m.matrixWorld).z);
  return { rig, mesh: m, points, restZ, tris, pos: new Float64Array(points.length * 3) };
};

type Thing = { id: string; x: number; z: number; radius: number; top: number; bottom: number };
type Row = { ticks: number[]; most: number; mostTick: number; deep: number; deepTick: number; deepRest: number; outside: number };

const main = async (): Promise<void> => {
  const cloth = { left: await load("left"), right: await load("right") };
  console.log(`POINTS cloth read (the part cuff, the main draw, rough tier): left ${cloth.left.points.length} points in ${cloth.left.tris.length / 3} faces, right ${cloth.right.points.length} points in ${cloth.right.tris.length / 3} faces; sampled every ${mm(STEP_M)} mm at the most; the net ${mm(NET_M)} mm`);
  const v = new THREE.Vector3();
  const total = new Map<string, { ticks: number; nights: number }>();
  const anyByNight: number[] = [];
  for (const seed of SEEDS) {
    const night = startNight({ preset: "hand.whole", seed });
    const world = night.engine.world;
    const rows = new Map<string, Row>();
    const holds: Record<HandSide, (string | null)[]> = { left: [null], right: [null] };
    let posed = 0; let netTicks = 0; let tenth = 0; let any = 0; let samples = 0;
    for (let t = 1; t <= TICKS; t++) {
      night.engine.step(1);
      for (const side of SIDES) holds[side].push(world.hands[side].holds ?? null);
      const things: Thing[] = tablePort.all(world)
        .filter((o) => !o.flat && o.where === "table" && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id)
        .map((o) => ({ id: o.id, x: o.p[0], z: o.p[2], radius: o.radius, top: o.p[1] + o.halfHeight, bottom: o.p[1] - o.halfHeight }));
      const lean = headLean(world);
      const wristsBefore = night.wristsBefore();
      const all = t % 10 === 0;
      if (all) tenth++;
      let netHit = false; let anyHit = false;
      for (const side of SIDES) {
        const gp = builtHandPose(world, side);
        const w = world.hands[side].wrist;
        const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
        const before = wristsBefore.map((at): ArmPose => (lean ? { ...at[side], lean } : at[side]));
        const line = norm(sub(elbowFor(side, w).elbow, w.p as Vec3));
        const aim = armAimDrawn(side, wrist, before);
        const inRoom = (pose: Pose, s: number): Vec3 => add(w.p as Vec3, rot(w.q, add(rot(pose.q, [0, 0, s]), pose.p)));
        const pts: Vec3[] = [];
        for (let s = 0; s <= SLEEVE.endM + 1e-9; s += 0.005) {
          pts.push(add(w.p as Vec3, scale(line, s)));
          pts.push(inRoom(s <= SLEEVE.forearmM ? aim.forearm : aim.upper, s));
        }
        const list = [...things];
        if (seed === 1987 && side === "right" && PLANTED.has(t)) {
          const at = inRoom(aim.forearm, 0.1);
          list.push({ id: PLANT_ID, x: at[0], z: at[2], radius: 0.01, top: at[1] + 0.06, bottom: at[1] - 0.06 });
        }
        const near = new Set<string>();
        for (const o of list) {
          const r = o.radius + NET_M;
          for (const p of pts) {
            const dx = p[0] - o.x; const dz = p[2] - o.z;
            if (dx * dx + dz * dz <= r * r && p[1] <= o.top + NET_M && p[1] >= o.bottom - NET_M) { near.add(o.id); break; }
          }
        }
        if (near.size) netHit = true;
        if (!near.size && !all) continue;
        const c = cloth[side];
        poseClayHand(c.rig, side, wrist, gp.pinch, gp.curl, gp.around, undefined, before);
        c.mesh.skeleton.update();
        posed++;
        for (let k = 0; k < c.points.length; k++) {
          c.mesh.getVertexPosition(c.points[k]!, v).applyMatrix4(c.mesh.matrixWorld);
          c.pos[k * 3] = v.x; c.pos[k * 3 + 1] = v.y; c.pos[k * 3 + 2] = v.z;
        }
        const P = c.pos;
        for (const o of list) {
          if (!all && !near.has(o.id)) continue;
          let count = 0; let deep = 0; let deepRest = 0;
          for (let i = 0; i < c.tris.length; i += 3) {
            const a = c.tris[i]! * 3; const b = c.tris[i + 1]! * 3; const d = c.tris[i + 2]! * 3;
            const cx = (P[a]! + P[b]! + P[d]!) / 3; const cy = (P[a + 1]! + P[b + 1]! + P[d + 1]!) / 3; const cz = (P[a + 2]! + P[b + 2]! + P[d + 2]!) / 3;
            let rr = 0;
            for (const q of [a, b, d]) rr = Math.max(rr, Math.hypot(P[q]! - cx, P[q + 1]! - cy, P[q + 2]! - cz));
            if (Math.hypot(cx - o.x, cz - o.z) > o.radius + rr || cy - rr > o.top || cy + rr < o.bottom) continue;
            const n = Math.max(1, Math.ceil((2 * rr) / STEP_M));
            for (let p = 0; p <= n; p++) {
              for (let q = 0; p + q <= n; q++) {
                const u = p / n; const w2 = q / n; const w0 = 1 - u - w2;
                const x = w0 * P[a]! + u * P[b]! + w2 * P[d]!;
                const y = w0 * P[a + 1]! + u * P[b + 1]! + w2 * P[d + 1]!;
                const z = w0 * P[a + 2]! + u * P[b + 2]! + w2 * P[d + 2]!;
                samples++;
                const dx = x - o.x; const dz = z - o.z;
                if (dx * dx + dz * dz > o.radius * o.radius || y > o.top || y < o.bottom) continue;
                count++;
                if (o.top - y > deep) {
                  deep = o.top - y;
                  deepRest = w0 * c.restZ[c.tris[i]!]! + u * c.restZ[c.tris[i + 1]!]! + w2 * c.restZ[c.tris[i + 2]!]!;
                }
              }
            }
          }
          if (!count) continue;
          anyHit = true;
          const key = `${side} ${o.id}`;
          let r = rows.get(key);
          if (!r) { r = { ticks: [], most: 0, mostTick: 0, deep: 0, deepTick: 0, deepRest: 0, outside: 0 }; rows.set(key, r); }
          r.ticks.push(t);
          if (!near.has(o.id)) r.outside++;
          if (count > r.most) { r.most = count; r.mostTick = t; }
          if (deep > r.deep) { r.deep = deep; r.deepTick = t; r.deepRest = deepRest; }
        }
      }
      if (netHit) netTicks++;
      if (anyHit) any++;
    }
    anyByNight.push(any);
    console.log(`POINTS seed ${seed}: ${TICKS} ticks; ticks with a thing in the net of either arm ${netTicks}; 10th ticks ${tenth}; poses ${posed}; samples read ${samples}; ticks with any cloth sample inside any thing (the planted one counted) ${any}`);
    for (const [key, r] of [...rows.entries()].sort()) {
      const [side, id] = key.split(" ") as [HandSide, string];
      let runs = 0; let longest = 0; let now = 0; let prev = -9; let taking = 0; let letGo = 0; let neither = 0;
      for (const t of r.ticks) {
        if (prev === t - 1) now++; else { runs++; now = 1; }
        prev = t; longest = Math.max(longest, now);
        let after = false; let before = false;
        for (let k = 1; k <= NEAR_TICKS; k++) {
          if (holds[side][t + k] === id) after = true;
          if (t - k >= 0 && holds[side][t - k] === id) before = true;
        }
        if (after) taking++; else if (before) letGo++; else neither++;
      }
      console.log(`POINTS seed ${seed} ${key}: ${r.ticks.length} ticks in ${runs} runs (ticks ${r.ticks[0]} to ${r.ticks[r.ticks.length - 1]}, the longest run ${longest}); the most samples inside ${r.most} at tick ${r.mostTick}; the most under the top ${mm(r.deep)} mm at tick ${r.deepTick}, at ${mm(r.deepRest)} mm along the cloth at rest; that hand takes the thing within ${NEAR_TICKS} ticks after on ${taking} ticks, let go of it within ${NEAR_TICKS} before on ${letGo}, neither on ${neither}; OUTSIDE THE NET on ${r.outside} ticks`);
      if (id === PLANT_ID) {
        const found = new Set(r.ticks);
        const missing = [...PLANTED].filter((t) => !found.has(t)).length;
        const extra = r.ticks.filter((t) => !PLANTED.has(t)).length;
        console.log(`POINTS CONTROL seed ${seed}: planted on ${PLANTED.size} ticks; found on ${r.ticks.length}; planted and not found ${missing}; found and not planted ${extra}`);
      } else {
        const tk = total.get(key) ?? { ticks: 0, nights: 0 };
        tk.ticks += r.ticks.length; tk.nights++; total.set(key, tk);
      }
    }
    if (seed === 1987 && !rows.has(`right ${PLANT_ID}`)) console.log(`POINTS CONTROL seed ${seed}: planted on ${PLANTED.size} ticks; found on 0`);
  }
  const keys = [...total.keys()].sort();
  console.log(`POINTS TOTAL: ticks with any cloth sample inside any thing, by night (the planted one counted on 1987): ${anyByNight.join(", ")}; pairs of arm and thing (the planted one not counted): ${keys.length}${keys.length ? `: ${keys.map((k) => `${k} ${total.get(k)!.ticks} ticks in ${total.get(k)!.nights} of 4 nights`).join("; ")}` : ""}`);
};
void main();
