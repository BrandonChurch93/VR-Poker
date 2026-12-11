// The hands' builder: through the take at place 1 that under.print.ts plays (night.later, the order bought half a
// second in, served, two seconds more, then the script's take of the first bought thing), by EACH hand (100 starts:
// five orders, ten seeds, two hands), three cloths that no read of mine has read on this take:
//   FILM TAKING : the film tier's cloth (the mesh denim_cuff of <side>-hand.film.glb) of the arm that takes;
//   ROUGH RESTING: the rough tier's cloth (the part "cuff" of <side>-hand.rough.glb) of the OTHER arm;
//   FILM RESTING : the film tier's cloth of the other arm.
// The taking arm's rough cloth is NOT read again (SLEEVE_UNDER_CLOTH_READ.md, SLEEVE_UNDER_CLOTH_LEFT_READ.md).
// Named as NEXT in the mail of 1:40 PM MT Dec 11. Read only: no src line changed, nothing drawn, tree ad2d9f1e.
// Each cloth is posed in Node as the page poses it (built.ts line 131) and its faces are sampled every 4 mm at the
// most against each thing that stands on the table, is not flat, is not of the order, is held by neither hand and
// has not moved 0.1 mm from where it lay at the take's start. INSIDE: a sample within the thing's radius across,
// under its top and over its bottom (the table's port's outline, not the thing's own mesh).
// Also printed, to close two NOT READ of the left read: the tick on which dice.0 first moves 0.1 mm (or that it
// does not), and the radius and the height of every outline a cloth is found in.
// THE CONTROL: on seed 1987 of each order and hand, on the odd ticks 1 to 39 of the take (20 ticks), two things
// that are not there are put into the tool's list (not the world): "planted.taking" on the taking arm's drawn
// line and "planted.resting" on the resting arm's drawn line, each 100 mm from the wrist, 10 mm round, 60 mm up
// and down. A cloth is asked for the plant of its own arm alone: 200 ticks for each of the three cloths.
//   npx tsx /tmp/wp/fo24/takeall.print.mts > /tmp/wp/fo24/takeall.<tree>.txt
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
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const HANDS: HandSide[] = ["right", "left"];
const STEP_M = 0.004;
const PLANT_ID = "planted.control";
const mm = (v: number): string => (v * 1000).toFixed(2);
const g = globalThis as Record<string, unknown>;
if (typeof g.self === "undefined") g.self = globalThis;
if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });

type Cloth = { rig: ClayHandRig; mesh: THREE.SkinnedMesh; points: number[]; restZ: number[]; tris: number[]; pos: Float64Array };
const loadRough = async (side: HandSide): Promise<Cloth> => {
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

const loadFilm = async (side: HandSide): Promise<Cloth> => {
  const buf = fs.readFileSync(`/home/user/workspace/VR-Poker/public/models/hands/${side}-hand.film.glb`);
  const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
  const rig = captureClayHandRest(gltf.scene);
  const found: THREE.SkinnedMesh[] = [];
  rig.root.traverse((o) => {
    const k = o as THREE.SkinnedMesh;
    if (k.isSkinnedMesh && `${o.name} ${o.parent?.name ?? ""}`.includes("denim_cuff")) found.push(k);
  });
  if (found.length !== 1) throw new Error(`film ${side}: ${found.length} cloth meshes, 1 wanted`);
  const m = found[0]!;
  const index = m.geometry.index;
  const count = m.geometry.getAttribute("position").count;
  const points: number[] = [];
  for (let i = 0; i < count; i++) points.push(i);
  const tris: number[] = [];
  if (index) for (let i = 0; i + 2 < index.count; i += 3) tris.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
  else for (let i = 0; i + 2 < count; i += 3) tris.push(i, i + 1, i + 2);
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
type Row = { ticks: number[]; most: number; deep: number; deepTick: number; deepRest: number; radius: number; high: number };
type Read = { name: string; side: HandSide; cloth: Cloth; plant: string };

const runsOf = (t: number[]): number => t.reduce((n, x, i) => n + (i === 0 || x !== t[i - 1]! + 1 ? 1 : 0), 0);

const main = async (): Promise<void> => {
  const film = { left: await loadFilm("left"), right: await loadFilm("right") };
  const rough = { left: await loadRough("left"), right: await loadRough("right") };
  for (const s of HANDS) console.log(`TAKEALL cloth ${s}: film ${film[s].points.length} points in ${film[s].tris.length / 3} faces; rough ${rough[s].points.length} points in ${rough[s].tris.length / 3} faces; sampled every ${mm(STEP_M)} mm at the most`);
  const v = new THREE.Vector3();
  const planted: Record<string, number> = {}; const found: Record<string, number> = {};
  let poses = 0; let starts = 0;
  for (const hand of HANDS) {
    const other: HandSide = hand === "right" ? "left" : "right";
    const reads: Read[] = [
      { name: "FILM TAKING", side: hand, cloth: film[hand], plant: "planted.taking" },
      { name: "ROUGH RESTING", side: other, cloth: rough[other], plant: "planted.resting" },
      { name: "FILM RESTING", side: other, cloth: film[other], plant: "planted.resting" },
    ];
    for (const r of reads) { planted[`${hand} ${r.name}`] = 0; found[`${hand} ${r.name}`] = 0; }
    for (const [order, count] of ORDERS) {
      const sums = reads.map(() => new Map<string, number>());
      let n = 0;
      for (const seed of SEEDS) {
        n++; starts++;
        const b = begin(order, count, seed);
        if (b.id === null) { console.log(`TAKEALL ${hand} ${order} ${seed}: NOT SERVED`); continue; }
        const id = b.id; const world = b.world;
        const bought = new Set(world.things.list.filter((x) => x.id.startsWith("bought")).map((x) => x.id));
        const at0 = new Map<string, Vec3>();
        for (const o of tablePort.all(world)) at0.set(o.id, [o.p[0], o.p[1], o.p[2]]);
        const moved = new Map<string, number>();
        b.hands.add([{ do: "take", hand, thing: id }]);
        const rows = reads.map(() => new Map<string, Row>());
        let holdTick = -1; let last = 0;
        for (let i = 1; i <= AFTER_TICKS; i++) {
          b.night.engine.step(1);
          last = i;
          const all = tablePort.all(world);
          for (const [k, p0] of at0) {
            if (moved.has(k)) continue;
            const o = all.find((x) => x.id === k);
            if (!o || Math.hypot(o.p[0] - p0[0], o.p[1] - p0[1], o.p[2] - p0[2]) > 0.0001) moved.set(k, i);
          }
          const base: Thing[] = all
            .filter((o) => at0.has(o.id) && !moved.has(o.id) && !o.flat && o.where === "table" && !bought.has(o.id) && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id)
            .map((o) => ({ id: o.id, x: o.p[0], z: o.p[2], radius: o.radius, top: o.p[1] + o.halfHeight, bottom: o.p[1] - o.halfHeight }));
          const lean = headLean(world);
          const plant = seed === 1987 && i <= 39 && i % 2 === 1;
          const posed = new Map<HandSide, { wrist: ArmPose; before: ArmPose[]; gp: ReturnType<typeof builtHandPose> }>();
          for (const s of HANDS) {
            const gp = builtHandPose(world, s);
            const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
            const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[s], lean } : a[s]));
            posed.set(s, { wrist, before, gp });
          }
          for (let ri = 0; ri < reads.length; ri++) {
            const r = reads[ri]!; const c = r.cloth; const ps = posed.get(r.side)!;
            const list = base.slice();
            if (plant) {
              const w = world.hands[r.side].wrist;
              const aim = armAimDrawn(r.side, ps.wrist, ps.before);
              const inRoom = (pose: Pose, s: number): Vec3 => add(w.p as Vec3, rot(w.q, add(rot(pose.q, [0, 0, s]), pose.p)));
              const a = inRoom(aim.forearm, 0.1);
              list.push({ id: r.plant, x: a[0], z: a[2], radius: 0.01, top: a[1] + 0.06, bottom: a[1] - 0.06 });
              planted[`${hand} ${r.name}`]!++;
            }
            poseClayHand(c.rig, r.side, ps.wrist, ps.gp.pinch, ps.gp.curl, ps.gp.around, undefined, ps.before);
            c.mesh.skeleton.update();
            poses++;
            const P = c.pos;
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
              if (o.id === r.plant) { found[`${hand} ${r.name}`]!++; continue; }
              let row = rows[ri]!.get(o.id);
              if (!row) { row = { ticks: [], most: 0, deep: 0, deepTick: 0, deepRest: 0, radius: o.radius, high: o.top - o.bottom }; rows[ri]!.set(o.id, row); }
              row.ticks.push(i);
              if (cnt > row.most) row.most = cnt;
              if (deep > row.deep) { row.deep = deep; row.deepTick = i; row.deepRest = deepRest; }
            }
          }
          if (holdTick < 0 && world.hands[hand].holds === id) holdTick = i;
          if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
        }
        const mv = (k: string): string => (at0.has(k) ? (moved.has(k) ? `${k} moved on tick ${moved.get(k)}` : `${k} did not move`) : `${k} is not on the table`);
        const said = reads.map((r, ri) => {
          for (const k of rows[ri]!.keys()) sums[ri]!.set(k, (sums[ri]!.get(k) ?? 0) + 1);
          const parts = [...rows[ri]!.entries()].map(([k, w]) => `${k} (radius ${mm(w.radius)} mm, ${mm(w.high)} mm high) on ${w.ticks.length} ticks in ${runsOf(w.ticks)} runs (${w.ticks[0]} to ${w.ticks[w.ticks.length - 1]}), the most under its top ${mm(w.deep)} mm at tick ${w.deepTick}, at ${mm(w.deepRest)} mm along the cloth at rest, the most samples ${w.most}`);
          return `${r.name} ${r.side}: ${parts.length ? parts.join(", and ") : "nothing"}`;
        });
        console.log(`TAKEALL ${hand} ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "never held"}; read to tick ${last}; ${mv("glass.You")}; ${mv("dice.0")}; ${said.join("; ")}`);
      }
      reads.forEach((r, ri) => console.log(`TAKEALL SUM ${hand} ${order} ${r.name} ${r.side}: ${n} starts; ${sums[ri]!.size ? [...sums[ri]!.entries()].sort().map(([k, x]) => `${k} in ${x}`).join("; ") : "nothing in any"}`));
    }
  }
  for (const k of Object.keys(planted)) console.log(`TAKEALL CONTROL ${k}: planted on ${planted[k]} ticks; found on ${found[k]}; planted and not found ${planted[k]! - found[k]!}`);
  console.log(`TAKEALL TOTAL: ${starts} starts; ${poses} poses`);
};
void main();
