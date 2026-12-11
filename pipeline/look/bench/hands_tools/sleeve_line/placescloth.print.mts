// placescloth.print.mts: the hands' builder. WRITTEN AHEAD AND NOT RUN: it poses nothing until the lead's word
// and a list of places are in (B6564 (5): the places the shop's print names, passed by the lead, for one cloth
// read there). Read only: no src line changed, nothing drawn, no file's place moved, tree ad2d9f1e.
// THE PLACES come from /tmp/wp/fo44/places.json: { "places": { "<order>": [list place numbers, 1 is the first] } }.
// Without that file the tool prints one line and ends before any world is made.
// HOW A THING IS LAID AT PLACE k: the game fills the first clear place of the order's list (bought.ts,
// orderChoice). The tool puts place k FIRST in its own copy in memory of that list (the array servePlacesOf
// hands out), the others after it in their order, and puts the list back after the place is read. No file is
// changed. Where the thing came to lie is printed against the place for every start (laid: within 3 mm of the
// nearest landing of the order at that place, orderLandings as the world lay on the tick before the buy).
// THE TAKE is begun as undercloth.print.mts begins it (night.later, the order bought half a second in, served,
// two seconds more, then the script's take of the first bought thing), by each hand, ten seeds.
// THE CLOTH is the rough tier's cloth (the part "cuff", the main draw) of the arm that takes, posed in Node as
// the page poses it (built.ts line 131) on every tick of the take to two seconds after the hold. The resting
// arm and the film tier are NOT read by this tool.
//   INSIDE, as on record: the faces sampled every 4 mm at the most against each thing that stands on the table,
//   is not flat, is not of the order, is held by neither hand and has not moved 0.1 mm since the take's start
//   (undercloth.print.mts, its very lines): a sample within the thing's radius, under its top, over its bottom.
//   A THING THAT MOVED (added 4:10 PM, not in undercloth): every standing thing that moves 0.1 mm is no longer
//   read; it is NAMED in the start's line with its tick, whether that is before the hold, and how far it lies
//   from its place at the last tick read; the sum counts them. So a knocked thing is said, not passed in silence.
//   THE LEAST WAY to the outline of each thing WATCHED (glass.You, whiskey_bottle), by faces split to under
//   0.5 mm across (elbowcloth.print.mts, its very lines): the least over the ticks, its tick, and whether it is
//   14 mm or more on every tick read.
// CONTROLS, which print and count and do not stop the run:
//   K1 on seed 1987 of each order, place and hand, on the odd ticks 1 to 39 of the take, a thing that is not
//      there ("planted.control": on the taking arm's drawn line 100 mm from the wrist, 10 mm round, 60 mm up and
//      down) is put into the tool's list, not the world: found on every such tick or the count says not;
//   K2 the least way to a thing with the cloth inside it must be 0.00 mm, and over 0 where it is not inside:
//      the ticks where the two methods part are counted;
//   K3 the thing laid at the place (above), counted.
//   npx tsx /tmp/wp/fo44/placescloth.print.mts > /tmp/wp/fo44/placescloth.<tree>.txt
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
import { orderChoice, orderLandings, servePlacesOf } from "/home/user/workspace/VR-Poker/src/scenes/table/bought";

const PLACES_FILE = "/tmp/wp/fo44/places.json";
const hz = config.clock.tickHz;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const COUNTS: Record<string, number> = { bottle_rocket: 1, dice: 2, darts: 3, quarters: 1, flare: 1 };
const SIDES: HandSide[] = ["right", "left"];
const WATCHED = ["glass.You", "whiskey_bottle"];
const STEP_M = 0.004;
const FINE_M = 0.001;
const BAR_M = 0.014;
const LAID_M = 0.003;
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


type Place = { at: readonly [number, number]; yaw: number; room: number };
const begin = (order: string, count: number, seed: number) => {
  const night = startNight({ preset: "night.later", seed });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let want: [number, number][] = []; let tried = -1;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: World): Inputs {
    const i = hands.at(tick, w);
    if (n === Math.round(hz / 2)) {
      // as the world lies on the tick of the buy: where the order's things are to land, and how many places were tried
      want = orderLandings(w.things.list, order).map((l) => [l.at[0], l.at[1]] as [number, number]);
      tried = orderChoice(w.things.list, order)?.tried ?? -1;
      i.presses.push(`shop.buy:${order}`);
    }
    n++; return i;
  } } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < SERVE_TICKS && id === null; i++) {
    night.engine.step(1);
    const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (got.length >= count && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
  }
  if (id !== null) for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
  return { night, world, hands, id, want: () => want, tried: () => tried };
};

type Thing = { id: string; x: number; z: number; radius: number; top: number; bottom: number };
const far = (o: Thing, x: number, y: number, z: number): number => {
  const across = Math.max(0, Math.sqrt((x - o.x) ** 2 + (z - o.z) ** 2) - o.radius);
  const up = Math.max(0, y - o.top, o.bottom - y);
  return Math.sqrt(across * across + up * up);
};
type Row = { ticks: number; first: number; last: number; most: number; deep: number; deepTick: number; deepRest: number };
type Way = { least: number; tick: number; read: number; under: number; moved: number };
type Start = { laid: boolean; off: number; held: number; rows: Map<string, Row>; ways: Map<string, Way>; movedAt: Map<string, number> };

const main = async (): Promise<void> => {
  if (!fs.existsSync(PLACES_FILE)) { console.log(`PLACESCLOTH NO PLACES GIVEN (${PLACES_FILE} is not there): no world made, nothing posed`); return; }
  const given = (JSON.parse(fs.readFileSync(PLACES_FILE, "utf8")) as { places: Record<string, number[]> }).places;
  const cloths: Record<HandSide, Cloth> = { right: await load("right"), left: await load("left") };
  for (const s of SIDES) console.log(`PLACESCLOTH cloth read (the part cuff, the main draw, rough tier): ${s} ${cloths[s].points.length} points in ${cloths[s].tris.length / 3} faces; inside by samples every ${mm(STEP_M)} mm at the most; the least way by faces split to under ${mm(FINE_M / 2)} mm across; watched: ${WATCHED.join(", ")}`);
  const v = new THREE.Vector3();
  let poses = 0; let planted = 0; let plantFound = 0; let part = 0; let starts = 0; let laidAll = 0;
  // the cloth's least way to a thing's outline, the cloth as it is posed
  const wayOf = (c: Cloth, o: Thing): number => {
    const P = c.pos;
    let way = Infinity;
    const stack: number[] = [];
    for (let t = 0; t < c.tris.length; t += 3) {
      const a = c.tris[t]! * 3; const bb = c.tris[t + 1]! * 3; const d = c.tris[t + 2]! * 3;
      stack.push(P[a]!, P[a + 1]!, P[a + 2]!, P[bb]!, P[bb + 1]!, P[bb + 2]!, P[d]!, P[d + 1]!, P[d + 2]!);
    }
    while (stack.length) {
      const cz = stack.pop()!; const cy = stack.pop()!; const cx = stack.pop()!;
      const bz = stack.pop()!; const by = stack.pop()!; const bx = stack.pop()!;
      const az = stack.pop()!; const ay = stack.pop()!; const ax = stack.pop()!;
      const mx = (ax + bx + cx) / 3; const my = (ay + by + cy) / 3; const mz = (az + bz + cz) / 3;
      const rr = Math.sqrt(Math.max((ax - mx) ** 2 + (ay - my) ** 2 + (az - mz) ** 2, (bx - mx) ** 2 + (by - my) ** 2 + (bz - mz) ** 2, (cx - mx) ** 2 + (cy - my) ** 2 + (cz - mz) ** 2));
      const f = far(o, mx, my, mz);
      if (f < way) way = f;
      if (way === 0) break;
      if (f - rr >= way || rr < FINE_M / 2) continue;
      const abx = (ax + bx) / 2; const aby = (ay + by) / 2; const abz = (az + bz) / 2;
      const bcx = (bx + cx) / 2; const bcy = (by + cy) / 2; const bcz = (bz + cz) / 2;
      const cax = (cx + ax) / 2; const cay = (cy + ay) / 2; const caz = (cz + az) / 2;
      stack.push(ax, ay, az, abx, aby, abz, cax, cay, caz, abx, aby, abz, bx, by, bz, bcx, bcy, bcz, cax, cay, caz, bcx, bcy, bcz, cx, cy, cz, abx, aby, abz, bcx, bcy, bcz, cax, cay, caz);
    }
    return way;
  };
  // inside, as on record (undercloth.print.mts, its very lines): the count of samples, the most under the top, where along the cloth at rest
  const insideOf = (c: Cloth, o: Thing): { cnt: number; deep: number; deepRest: number } => {
    const P = c.pos;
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
    return { cnt, deep, deepRest };
  };
  const rng = (xs: number[]): string => (xs.length ? `${mm(Math.min(...xs))} to ${mm(Math.max(...xs))}` : "none");
  for (const [order, nums] of Object.entries(given)) {
    const count = COUNTS[order];
    if (count === undefined) { console.log(`PLACESCLOTH ${order}: NOT AN ORDER OF THIS TOOL; not read`); continue; }
    const list = servePlacesOf(order) as unknown as Place[];
    const orig = [...list];
    for (const k of nums) {
      const place = orig[k - 1];
      if (!place) { console.log(`PLACESCLOTH ${order} place ${k}: NOT IN THE LIST (it has ${orig.length} places); not read`); continue; }
      // the tool's own copy in memory: place k first, the others after it in their order
      list.splice(0, list.length, place, ...orig.filter((_, i) => i !== k - 1));
      for (const side of SIDES) {
        const c = cloths[side]; const P = c.pos;
        const done: Start[] = [];
        for (const seed of SEEDS) {
          starts++;
          const b = begin(order, count, seed);
          if (b.id === null) { console.log(`PLACESCLOTH ${order} place ${k} ${side} ${seed}: NOT SERVED`); continue; }
          const id = b.id; const world = b.world;
          const bought = new Set(world.things.list.filter((x) => x.id.startsWith("bought")).map((x) => x.id));
          const at0 = new Map<string, Vec3>();
          for (const o of tablePort.all(world)) at0.set(o.id, [o.p[0], o.p[1], o.p[2]]);
          // the standing things at the take's start (not flat, on the table, not of the order): one that MOVES is said
          const stood = new Set(tablePort.all(world).filter((o) => !o.flat && o.where === "table" && !bought.has(o.id)).map((o) => o.id));
          const me = at0.get(id);
          const off = me ? Math.min(...b.want().map((w) => Math.hypot(w[0] - me[0], w[1] - me[2])), Infinity) : Infinity;
          const laid = off <= LAID_M;
          if (laid) laidAll++;
          const moved = new Map<string, number>();
          b.hands.add([{ do: "take", hand: side, thing: id }]);
          const rows = new Map<string, Row>();
          const ways = new Map<string, Way>();
          for (const w of WATCHED) ways.set(w, { least: Infinity, tick: 0, read: 0, under: 0, moved: -1 });
          let holdTick = -1;
          for (let i = 1; i <= AFTER_TICKS; i++) {
            b.night.engine.step(1);
            const all = tablePort.all(world);
            for (const [key, p0] of at0) {
              if (moved.has(key)) continue;
              const o = all.find((x) => x.id === key);
              if (!o || Math.hypot(o.p[0] - p0[0], o.p[1] - p0[1], o.p[2] - p0[2]) > 0.0001) { moved.set(key, i); const w = ways.get(key); if (w) w.moved = i; }
            }
            const things: Thing[] = all
              .filter((o) => at0.has(o.id) && !moved.has(o.id) && !o.flat && o.where === "table" && !bought.has(o.id) && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id)
              .map((o) => ({ id: o.id, x: o.p[0], z: o.p[2], radius: o.radius, top: o.p[1] + o.halfHeight, bottom: o.p[1] - o.halfHeight }));
            const lean = headLean(world);
            const gp = builtHandPose(world, side);
            const w = world.hands[side].wrist;
            const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
            const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[side], lean } : a[side]));
            if (seed === 1987 && i <= 39 && i % 2 === 1) {
              const aim = armAimDrawn(side, wrist, before);
              const inRoom = (pose: Pose, s: number): Vec3 => add(w.p as Vec3, rot(w.q, add(rot(pose.q, [0, 0, s]), pose.p)));
              const a = inRoom(aim.forearm, 0.1);
              things.push({ id: PLANT_ID, x: a[0], z: a[2], radius: 0.01, top: a[1] + 0.06, bottom: a[1] - 0.06 });
              planted++;
            }
            poseClayHand(c.rig, side, wrist, gp.pinch, gp.curl, gp.around, undefined, before);
            c.mesh.skeleton.update();
            poses++;
            for (let q = 0; q < c.points.length; q++) {
              c.mesh.getVertexPosition(c.points[q]!, v).applyMatrix4(c.mesh.matrixWorld);
              P[q * 3] = v.x; P[q * 3 + 1] = v.y; P[q * 3 + 2] = v.z;
            }
            for (const o of things) {
              const ins = insideOf(c, o);
              const wy = ways.get(o.id);
              if (wy) {
                const way = wayOf(c, o);
                wy.read++;
                if (way < wy.least) { wy.least = way; wy.tick = i; }
                if (way < BAR_M) wy.under++;
                if ((ins.cnt > 0) !== (way === 0)) part++;
              }
              if (!ins.cnt) continue;
              if (o.id === PLANT_ID) { plantFound++; continue; }
              let r = rows.get(o.id);
              if (!r) { r = { ticks: 0, first: i, last: i, most: 0, deep: 0, deepTick: 0, deepRest: 0 }; rows.set(o.id, r); }
              r.ticks++; r.last = i;
              if (ins.cnt > r.most) r.most = ins.cnt;
              if (ins.deep > r.deep) { r.deep = ins.deep; r.deepTick = i; r.deepRest = ins.deepRest; }
            }
            if (holdTick < 0 && world.hands[side].holds === id) holdTick = i;
            if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
          }
          const movedAt = new Map([...moved.entries()].filter(([key]) => stood.has(key)));
          const endAll = tablePort.all(world);
          const movedWay = (key: string): string => { const o = endAll.find((x) => x.id === key); const p0 = at0.get(key); return o && p0 ? `${mm(Math.hypot(o.p[0] - p0[0], o.p[1] - p0[1], o.p[2] - p0[2]))} mm from its place at the last tick read` : "gone at the last tick read"; };
          const when = (i: number): string => (holdTick < 0 ? "the thing never held" : i < holdTick ? "BEFORE the hold" : "on or after the hold");
          const msaid = [...movedAt.entries()].filter(([key]) => !WATCHED.includes(key)).map(([key, i]) => `${key} on tick ${i} (${when(i)}; ${movedWay(key)})`).join(", ");
          done.push({ laid, off, held: holdTick, rows, ways, movedAt });
          const said = [...rows.entries()].map(([key, r]) => `${key} on ${r.ticks} ticks (${r.first} to ${r.last}), the most under its top ${mm(r.deep)} mm at tick ${r.deepTick}, at ${mm(r.deepRest)} mm along the cloth at rest, the most samples ${r.most}`).join("; ");
          const wsaid = [...ways.entries()].map(([key, y]) => `${key}: ${y.read ? `the least way ${mm(y.least)} mm at tick ${y.tick}, under 14 mm on ${y.under} of ${y.read} ticks read` : "NOT READ on any tick"}${y.moved >= 0 ? `, MOVED on tick ${y.moved} (${when(y.moved)}; ${movedWay(key)}) and not read after` : ", did not move"}`).join("; ");
          console.log(`PLACESCLOTH ${order} place ${k} ${side} ${seed}: the thing ${id} at [${me ? `${me[0].toFixed(4)}, ${me[2].toFixed(4)}` : "?"}], ${Number.isFinite(off) ? mm(off) : "?"} mm from the place's landing (${laid ? "LAID" : "NOT LAID THERE"}; ${b.tried()} places tried on the tick of the buy); ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD"}; the cloth inside: ${said || "nothing"}; ${wsaid}; other standing things that MOVED (not read after): ${msaid || "none"}`);
        }
        const inOf = (key: string): Start[] => done.filter((s) => s.rows.has(key));
        const wsum = WATCHED.map((key) => {
          const ys = done.map((s) => s.ways.get(key)!).filter((y) => y.read > 0);
          const ins = inOf(key);
          return `${key}: the cloth inside in ${ins.length}${ins.length ? ` (the most under its top ${rng(ins.map((s) => s.rows.get(key)!.deep))} mm)` : ""}; the least way ${rng(ys.map((y) => y.least))} mm in ${ys.length} read; 14 mm or more on every tick read in ${ys.filter((y) => y.under === 0).length}; moved in ${done.filter((s) => s.ways.get(key)!.moved >= 0).length} (before the hold in ${done.filter((s) => s.ways.get(key)!.moved >= 0 && s.held >= 0 && s.ways.get(key)!.moved < s.held).length})`;
        }).join("; ");
        const mo = new Map<string, [number, number]>();
        for (const s of done) for (const [key, i] of s.movedAt) if (!WATCHED.includes(key)) { const v = mo.get(key) ?? [0, 0]; v[0]++; if (s.held >= 0 && i < s.held) v[1]++; mo.set(key, v); }
        const others = new Map<string, number>();
        for (const s of done) for (const key of s.rows.keys()) if (!WATCHED.includes(key)) others.set(key, (others.get(key) ?? 0) + 1);
        console.log(`PLACESCLOTH SUM ${order} place ${k} [${place.at[0]}, ${place.at[1]}] ${side}: ${done.length} starts; laid at the place in ${done.filter((s) => s.laid).length} (off ${rng(done.map((s) => s.off).filter(Number.isFinite))} mm); held in ${done.filter((s) => s.held >= 0).length}; ${wsum}; the cloth inside other things: ${others.size ? [...others.entries()].sort().map(([key, n]) => `${key} in ${n}`).join(", ") : "none"}; other standing things that moved: ${mo.size ? [...mo.entries()].sort().map(([key, v]) => `${key} in ${v[0]} (before the hold in ${v[1]})`).join(", ") : "none"}`);
      }
      // the list put back as it was
      list.splice(0, list.length, ...orig);
    }
  }
  console.log(`PLACESCLOTH CONTROLS: ${starts} starts, ${poses} poses; K1 planted on ${planted} ticks, found on ${plantFound}, planted and not found ${planted - plantFound}; K2 the two methods part on ${part} thing-ticks; K3 laid at the place in ${laidAll} of ${starts}`);
};
void main();
