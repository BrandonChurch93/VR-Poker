// The hands' builder, by the lead's B6477 (4) and B6482 (4): the RIGHT arm's posed cloth against the things that
// stand, on the 50 right-hand starts of the take at place 1, LET RUN ON to the hand's return, to say where the
// cloth leaves glass.You. It is undercloth.print.mts with three changes and nothing else:
//  1. the script's lines are a take and then a rest by the same hand (the hand goes back to rest with the thing
//     held; my choice of a return: the shop's rows also end on "rest", some after a toss, which is not played here);
//  2. the read does not stop two seconds after the hold: it runs until the wrist, having been over 50 mm from where
//     it stood at the take's start, has stood within 2 mm of that place for 30 ticks, or to 12 s;
//  3. it prints the runs of each thing's ticks, where the wrist was at the cloth's last tick inside, the tick the
//     hand is back, and the last tick read.
// A thing that has moved 0.1 mm is no longer read, as before: the tick glass.You moves is printed.
// THE CONTROL as before: seed 1987 of each order, the odd ticks 1 to 39, a thing that is not there on the arm's
// drawn line 100 mm from the wrist. Read only: no src line changed, nothing drawn, tree ad2d9f1e alone.
//   npx tsx /tmp/wp/fo27/runon.print.mts > /tmp/wp/fo27/runon.<tree>.txt
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Pose, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { builtHandPose, headLean } from "/home/user/workspace/VR-Poker/src/hands/built";
import { HAND_PART, captureClayHandRest, poseClayHand, type ClayHandRig } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { add, rot } from "/home/user/workspace/VR-Poker/src/hands/math";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { armAimDrawn, type ArmPose } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const AFTER_TICKS = 12 * hz;
const BACK_M = 0.002;
const BACK_TICKS = 30;
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const SIDE: HandSide = "right";
const STEP_M = 0.004;
const PLANT_ID = "planted.control";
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

const begin = (order: string, count: number, seed: number) => {
  const night = startNight({ preset: "night.later", seed });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: World): Inputs { const i = hands.at(tick, w); if (n === Math.round(hz / 2)) i.presses.push(`shop.buy:${order}`); n++; return i; } } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < SERVE_TICKS && id === null; i++) {
    night.engine.step(1);
    const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (got.length >= count && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
  }
  if (id !== null) for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
  return { night, world, hands, id };
};


type Thing = { id: string; x: number; z: number; radius: number; top: number; bottom: number };
type Row = { ticks: number; first: number; last: number; runs: number; lastAcross: number; lastOver: number; most: number; deep: number; deepTick: number; deepRest: number };

const main = async (): Promise<void> => {
  const c = await load(SIDE);
  console.log(`RUNON cloth read (the part cuff, the main draw, rough tier): ${SIDE} ${c.points.length} points in ${c.tris.length / 3} faces; sampled every ${mm(STEP_M)} mm at the most`);
  const v = new THREE.Vector3();
  const P = c.pos;
  let starts = 0; let glassIn = 0; let planted = 0; let plantFound = 0; let poses = 0;
  const glassDeep: number[] = []; const glassTicks: number[] = [];
  const others = new Map<string, number>();
  for (const [order, count] of ORDERS) {
    let n = 0; let ins = 0; let least = Infinity; let most = -Infinity; let tkLeast = Infinity; let tkMost = 0; let movedIn = 0;
    for (const seed of SEEDS) {
      n++; starts++;
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`RUNON ${order} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      const bought = new Set(world.things.list.filter((x) => x.id.startsWith("bought")).map((x) => x.id));
      const at0 = new Map<string, Vec3>();
      for (const o of tablePort.all(world)) at0.set(o.id, [o.p[0], o.p[1], o.p[2]]);
      const moved = new Set<string>();
      b.hands.add([{ do: "take", hand: SIDE, thing: id }, { do: "rest", hand: SIDE }]);
      const wStart: Vec3 = [world.hands[SIDE].wrist.p[0], world.hands[SIDE].wrist.p[1], world.hands[SIDE].wrist.p[2]];
      let away = false; let stay = 0; let backTick = -1; let lastTick = 0; let farthest = 0; let farTick = 0;
      const rows = new Map<string, Row>();
      let holdTick = -1; let glassMoved = -1;
      for (let i = 1; i <= AFTER_TICKS; i++) {
        b.night.engine.step(1);
        const all = tablePort.all(world);
        for (const [k, p0] of at0) {
          if (moved.has(k)) continue;
          const o = all.find((x) => x.id === k);
          if (!o || Math.hypot(o.p[0] - p0[0], o.p[1] - p0[1], o.p[2] - p0[2]) > 0.0001) { moved.add(k); if (k === "glass.You") glassMoved = i; }
        }
        const list: Thing[] = all
          .filter((o) => at0.has(o.id) && !moved.has(o.id) && !o.flat && o.where === "table" && !bought.has(o.id) && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id)
          .map((o) => ({ id: o.id, x: o.p[0], z: o.p[2], radius: o.radius, top: o.p[1] + o.halfHeight, bottom: o.p[1] - o.halfHeight }));
        const lean = headLean(world);
        const gp = builtHandPose(world, SIDE);
        const w = world.hands[SIDE].wrist;
        const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
        const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[SIDE], lean } : a[SIDE]));
        const plant = seed === 1987 && i <= 39 && i % 2 === 1;
        if (plant) {
          const aim = armAimDrawn(SIDE, wrist, before);
          const inRoom = (pose: Pose, s: number): Vec3 => add(w.p as Vec3, rot(w.q, add(rot(pose.q, [0, 0, s]), pose.p)));
          const a = inRoom(aim.forearm, 0.1);
          list.push({ id: PLANT_ID, x: a[0], z: a[2], radius: 0.01, top: a[1] + 0.06, bottom: a[1] - 0.06 });
          planted++;
        }
        poseClayHand(c.rig, SIDE, wrist, gp.pinch, gp.curl, gp.around, undefined, before);
        c.mesh.skeleton.update();
        poses++;
        for (let k = 0; k < c.points.length; k++) {
          c.mesh.getVertexPosition(c.points[k]!, v).applyMatrix4(c.mesh.matrixWorld);
          P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z;
        }
        for (const o of list) {
          let cnt = 0; let deep = 0; let deepRest = 0;
          for (let t = 0; t < c.tris.length; t += 3) {
            const a = c.tris[t]! * 3; const bb = c.tris[t + 1]! * 3; const d = c.tris[t + 2]! * 3;
            const cx = (P[a]! + P[bb]! + P[d]!) / 3; const cy = (P[a + 1]! + P[bb + 1]! + P[d + 1]!) / 3; const cz = (P[a + 2]! + P[bb + 2]! + P[d + 2]!) / 3;
            let rr = 0;
            for (const q of [a, bb, d]) rr = Math.max(rr, Math.hypot(P[q]! - cx, P[q + 1]! - cy, P[q + 2]! - cz));
            if (Math.hypot(cx - o.x, cz - o.z) > o.radius + rr || cy - rr > o.top || cy + rr < o.bottom) continue;
            const steps = Math.max(1, Math.ceil((2 * rr) / STEP_M));
            for (let p = 0; p <= steps; p++) {
              for (let q = 0; p + q <= steps; q++) {
                const u1 = p / steps; const w2 = q / steps; const w0 = 1 - u1 - w2;
                const x = w0 * P[a]! + u1 * P[bb]! + w2 * P[d]!;
                const y = w0 * P[a + 1]! + u1 * P[bb + 1]! + w2 * P[d + 1]!;
                const z = w0 * P[a + 2]! + u1 * P[bb + 2]! + w2 * P[d + 2]!;
                const dx = x - o.x; const dz = z - o.z;
                if (dx * dx + dz * dz > o.radius * o.radius || y > o.top || y < o.bottom) continue;
                cnt++;
                if (o.top - y > deep) { deep = o.top - y; deepRest = w0 * c.restZ[c.tris[t]!]! + u1 * c.restZ[c.tris[t + 1]!]! + w2 * c.restZ[c.tris[t + 2]!]!; }
              }
            }
          }
          if (!cnt) continue;
          if (o.id === PLANT_ID) { plantFound++; continue; }
          let r = rows.get(o.id);
          if (!r) { r = { ticks: 0, first: i, last: i, runs: 0, lastAcross: 0, lastOver: 0, most: 0, deep: 0, deepTick: 0, deepRest: 0 }; rows.set(o.id, r); }
          if (r.ticks === 0 || r.last !== i - 1) r.runs++;
          r.ticks++; r.last = i;
          r.lastAcross = Math.hypot(w.p[0] - o.x, w.p[2] - o.z) - o.radius; r.lastOver = w.p[1] - o.top;
          if (cnt > r.most) r.most = cnt;
          if (deep > r.deep) { r.deep = deep; r.deepTick = i; r.deepRest = deepRest; }
        }
        if (holdTick < 0 && world.hands[SIDE].holds === id) holdTick = i;
        lastTick = i;
        const off = Math.hypot(w.p[0] - wStart[0], w.p[1] - wStart[1], w.p[2] - wStart[2]);
        if (off > farthest) { farthest = off; farTick = i; }
        if (off > 0.05) away = true;
        if (away && off <= BACK_M) { stay++; if (stay === BACK_TICKS) { backTick = i - BACK_TICKS + 1; break; } } else stay = 0;
      }
      const gl = rows.get("glass.You");
      if (glassMoved >= 0) movedIn++;
      if (gl) {
        ins++; glassIn++; glassDeep.push(gl.deep); glassTicks.push(gl.ticks);
        least = Math.min(least, gl.deep); most = Math.max(most, gl.deep); tkLeast = Math.min(tkLeast, gl.ticks); tkMost = Math.max(tkMost, gl.ticks);
      }
      for (const k of rows.keys()) if (k !== "glass.You") others.set(k, (others.get(k) ?? 0) + 1);
      const said = [...rows.entries()].map(([k, r]) => `${k} on ${r.ticks} ticks in ${r.runs} runs (${r.first} to ${r.last}; at its last tick the wrist ${mm(r.lastAcross)} mm outside the outline and ${mm(r.lastOver)} mm over the top), the most under its top ${mm(r.deep)} mm at tick ${r.deepTick}, at ${mm(r.deepRest)} mm along the cloth at rest, the most samples ${r.most}`).join("; ");
      console.log(`RUNON ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "never held"}; ${glassMoved >= 0 ? `glass.You moved on tick ${glassMoved}` : "glass.You did not move"}; the wrist farthest from its start ${mm(farthest)} mm on tick ${farTick}; ${backTick >= 0 ? `back within ${mm(BACK_M)} mm of its start from tick ${backTick}` : "not back"}; read to tick ${lastTick}; the cloth inside: ${said || "nothing"}`);
    }
    console.log(`RUNON SUM ${order} ${SIDE}: ${n} starts; the cloth inside glass.You's outline in ${ins}${ins ? `; the most under its top ${mm(least)} to ${mm(most)} mm; on ${tkLeast} to ${tkMost} ticks` : ""}; glass.You moved in ${movedIn}`);
  }
  const over = (lim: number): number => glassDeep.filter((d) => d > lim).length;
  console.log(`RUNON TOTAL ${SIDE}: ${starts} starts; the cloth inside glass.You's outline in ${glassIn}${glassIn ? `; the most under its top ${mm(Math.min(...glassDeep))} to ${mm(Math.max(...glassDeep))} mm; over 10 mm in ${over(0.01)}, over 30 mm in ${over(0.03)}, over 60 mm in ${over(0.06)}; on ${Math.min(...glassTicks)} to ${Math.max(...glassTicks)} ticks` : ""}; poses ${poses}`);
  console.log(`RUNON OTHER THINGS ${SIDE}: ${others.size ? [...others.entries()].sort().map(([k, n]) => `${k} in ${n} starts`).join("; ") : "none"}`);
  console.log(`RUNON CONTROL: planted on ${planted} ticks; found on ${plantFound}; planted and not found ${planted - plantFound}`);
};
void main();
