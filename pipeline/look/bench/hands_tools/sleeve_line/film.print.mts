// The hands' builder: the FILM tier's cloth, posed in Node as the page poses it, against his roll and the ashtray's
// outline on the spans where the rough tier's cloth was read inside them (SLEEVE_POINTS_READ.md). Named as NEXT in
// the mail of 1:11 PM MT Dec 11. Read only: no src line changed, no step added, no press, nothing drawn.
// BY FILE the page loads either tier by one loader, takes its rest by captureClayHandRest (built.ts 115) and poses
// it by the one call poseClayHand (built.ts 131); the film cloth is its own mesh, named by /cuff/ and not /button/
// (clay-pose.ts 353 to 360). So here: public/models/hands/left-hand.film.glb, the mesh whose name holds "denim_cuff",
// every face of it, sampled every 4 mm at the most. LEFT arm alone. No rough file is opened: no recorded number of
// the rough tier is read again.
// Each night (hand.whole; seeds 1987, 2, 5, 9) is stepped to the last tick asked; on each tick of a span (the rough
// cloth's first to last tick of a pair, 20 ticks more each side) the cloth is posed and read against both things.
// INSIDE: a sample within the thing's radius across, under its top and over its bottom (the table's port's outline).
// THE CONTROL (the check of the read), seed 1987's span alone: on its ODD ticks a thing that is not there,
// "planted.control", is put into the tool's list (not the world): its middle on the left arm's drawn line 100 mm
// from the wrist, 10 mm round, 60 mm up and down. On the even ticks it is not planted.
//   npx tsx /tmp/wp/fo17/film.print.mts > /tmp/wp/fo17/film.<tree>.txt
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import type { HandSide, Pose, Vec3 } from "/home/user/workspace/VR-Poker/src/core/world";
import { builtHandPose, headLean } from "/home/user/workspace/VR-Poker/src/hands/built";
import { captureClayHandRest, poseClayHand } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { add, rot } from "/home/user/workspace/VR-Poker/src/hands/math";
import { armAimDrawn, type ArmPose } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const SIDE: HandSide = "left";
const SPANS: Record<number, [number, number][]> = {
  1987: [[4147, 4153]],
  2: [[4352, 4518], [4674, 4691]],
  5: [[4700, 4879], [5035, 5052]],
  9: [[4660, 4824], [4985, 4998]],
};
const MORE = 20;
const THINGS = ["roll.You.0", "ashtray"];
const PLANT_ID = "planted.control";
const STEP_M = 0.004;
const mm = (v: number): string => (v * 1000).toFixed(2);
const g = globalThis as Record<string, unknown>;
if (typeof g.self === "undefined") g.self = globalThis;
if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });

type Thing = { id: string; x: number; z: number; radius: number; top: number; bottom: number };
type Row = { ticks: number[]; most: number; mostTick: number; deep: number; deepTick: number; deepRest: number };

const main = async (): Promise<void> => {
  const buf = fs.readFileSync(`/home/user/workspace/VR-Poker/public/models/hands/${SIDE}-hand.film.glb`);
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene);
  const found: THREE.SkinnedMesh[] = [];
  rig.root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh && `${o.name} ${o.parent?.name ?? ""}`.includes("denim_cuff")) found.push(m);
  });
  if (found.length !== 1) throw new Error(`film ${SIDE}: ${found.length} cloth meshes, 1 wanted`);
  const mesh = found[0]!;
  const index = mesh.geometry.index;
  const count = mesh.geometry.getAttribute("position").count;
  const tris: number[] = [];
  if (index) for (let i = 0; i + 2 < index.count; i += 3) tris.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
  else for (let i = 0; i + 2 < count; i += 3) tris.push(i, i + 1, i + 2);
  rig.root.updateMatrixWorld(true);
  mesh.skeleton.update();
  const v = new THREE.Vector3();
  const restZ: number[] = [];
  for (let i = 0; i < count; i++) restZ.push(mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld).z);
  const P = new Float64Array(count * 3);
  console.log(`FILM cloth read: the mesh "${mesh.name}" of ${SIDE}-hand.film.glb, ${count} points in ${tris.length / 3} faces; sampled every ${mm(STEP_M)} mm at the most`);

  for (const seed of [1987, 2, 5, 9]) {
    const spans = SPANS[seed]!;
    const last = Math.max(...spans.map((s) => s[1])) + MORE;
    const night = startNight({ preset: "hand.whole", seed });
    const world = night.engine.world;
    const rows = new Map<string, Row>();
    let read = 0; let planted = 0; let samples = 0;
    const plantedTicks = new Set<number>();
    for (let t = 1; t <= last; t++) {
      night.engine.step(1);
      if (!spans.some((s) => t >= s[0] - MORE && t <= s[1] + MORE)) continue;
      read++;
      const lean = headLean(world);
      const gp = builtHandPose(world, SIDE);
      const w = world.hands[SIDE].wrist;
      const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
      const before = night.wristsBefore().map((at): ArmPose => (lean ? { ...at[SIDE], lean } : at[SIDE]));
      const list: Thing[] = tablePort.all(world)
        .filter((o) => THINGS.includes(o.id) && !o.flat && o.where === "table" && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id)
        .map((o) => ({ id: o.id, x: o.p[0], z: o.p[2], radius: o.radius, top: o.p[1] + o.halfHeight, bottom: o.p[1] - o.halfHeight }));
      if (seed === 1987 && t % 2 === 1) {
        const aim = armAimDrawn(SIDE, wrist, before);
        const inRoom = (pose: Pose, s: number): Vec3 => add(w.p as Vec3, rot(w.q, add(rot(pose.q, [0, 0, s]), pose.p)));
        const at = inRoom(aim.forearm, 0.1);
        list.push({ id: PLANT_ID, x: at[0], z: at[2], radius: 0.01, top: at[1] + 0.06, bottom: at[1] - 0.06 });
        planted++; plantedTicks.add(t);
      }
      poseClayHand(rig, SIDE, wrist, gp.pinch, gp.curl, gp.around, undefined, before);
      mesh.skeleton.update();
      for (let k = 0; k < count; k++) {
        mesh.getVertexPosition(k, v).applyMatrix4(mesh.matrixWorld);
        P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z;
      }
      for (const o of list) {
        let n = 0; let deep = 0; let deepRest = 0;
        for (let i = 0; i < tris.length; i += 3) {
          const a = tris[i]! * 3; const b = tris[i + 1]! * 3; const d = tris[i + 2]! * 3;
          const cx = (P[a]! + P[b]! + P[d]!) / 3; const cy = (P[a + 1]! + P[b + 1]! + P[d + 1]!) / 3; const cz = (P[a + 2]! + P[b + 2]! + P[d + 2]!) / 3;
          let rr = 0;
          for (const q of [a, b, d]) rr = Math.max(rr, Math.hypot(P[q]! - cx, P[q + 1]! - cy, P[q + 2]! - cz));
          if (Math.hypot(cx - o.x, cz - o.z) > o.radius + rr || cy - rr > o.top || cy + rr < o.bottom) continue;
          const steps = Math.max(1, Math.ceil((2 * rr) / STEP_M));
          for (let p = 0; p <= steps; p++) {
            for (let q = 0; p + q <= steps; q++) {
              const u = p / steps; const w2 = q / steps; const w0 = 1 - u - w2;
              const x = w0 * P[a]! + u * P[b]! + w2 * P[d]!;
              const y = w0 * P[a + 1]! + u * P[b + 1]! + w2 * P[d + 1]!;
              const z = w0 * P[a + 2]! + u * P[b + 2]! + w2 * P[d + 2]!;
              samples++;
              const dx = x - o.x; const dz = z - o.z;
              if (dx * dx + dz * dz > o.radius * o.radius || y > o.top || y < o.bottom) continue;
              n++;
              if (o.top - y > deep) { deep = o.top - y; deepRest = w0 * restZ[tris[i]!]! + u * restZ[tris[i + 1]!]! + w2 * restZ[tris[i + 2]!]!; }
            }
          }
        }
        if (!n) continue;
        let r = rows.get(o.id);
        if (!r) { r = { ticks: [], most: 0, mostTick: 0, deep: 0, deepTick: 0, deepRest: 0 }; rows.set(o.id, r); }
        r.ticks.push(t);
        if (n > r.most) { r.most = n; r.mostTick = t; }
        if (deep > r.deep) { r.deep = deep; r.deepTick = t; r.deepRest = deepRest; }
      }
    }
    console.log(`FILM seed ${seed}: ticks read ${read} (spans ${spans.map((s) => `${s[0] - MORE} to ${s[1] + MORE}`).join(", ")}); samples read ${samples}`);
    for (const id of [...THINGS, PLANT_ID]) {
      const r = rows.get(id);
      if (id === PLANT_ID) {
        if (seed !== 1987) continue;
        const got = new Set(r?.ticks ?? []);
        console.log(`FILM CONTROL seed ${seed}: planted on ${planted} ticks (the odd ones); found on ${got.size}; planted and not found ${[...plantedTicks].filter((t) => !got.has(t)).length}; found and not planted ${[...got].filter((t) => !plantedTicks.has(t)).length}`);
        continue;
      }
      if (!r) { console.log(`FILM seed ${seed} ${SIDE} ${id}: 0 ticks`); continue; }
      let runs = 0; let longest = 0; let now = 0; let prev = -9;
      for (const t of r.ticks) { if (prev === t - 1) now++; else { runs++; now = 1; } prev = t; longest = Math.max(longest, now); }
      console.log(`FILM seed ${seed} ${SIDE} ${id}: ${r.ticks.length} ticks in ${runs} runs (the longest ${longest}); ticks ${r.ticks.join(" ")}; the most samples inside ${r.most} at tick ${r.mostTick}; the most under the top ${mm(r.deep)} mm at tick ${r.deepTick}, at ${mm(r.deepRest)} mm along the cloth at rest`);
    }
  }
};
void main();
