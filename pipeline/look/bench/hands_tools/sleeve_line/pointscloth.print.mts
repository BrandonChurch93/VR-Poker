// placescloth.print.mts: the hands' builder. The cloth read at the list places the lead passed
// (B6564 (5), B6577). Read only: no src line changed, nothing drawn, no file's place moved, tree ad2d9f1e.
// THE PLACES come from /tmp/wp/fo44/places.json: { "read": [ ["<order>", list place number (1 is the first),
// "both" | "left" | "right"], ... ] }, read in that order. Without that file the tool prints one line and ends
// before any world is made.
// A STAND-IN (B6577 (1 a)): a thing laid at place k by this tool stands in for the serve. In the game place k is
// filled only when the places before it in the list are not clear.
// COUNTED OUT (B6577 (1 b)): a start where the game tried any place but k (orderChoice's tried is not 1 on the
// tick of the buy), or where the thing does not lie within 3 mm of place k's own landing (the place's middle and
// memberStep), is named and NOT READ.
// THE CONTROL (B6577 (2)), which runs first and alone (PLACESCLOTH_CONTROL=1): place 1 of each of the five
// orders, each hand, the ten seeds, laid by the tool's own way; the hold's tick and the thing's landing against
// the record (fromover.ad2d9f1e.txt, the TAKE lines of the game as served: the landing to its 1 mm; the hold's
// tick also against undercloth and underclothleft; the right hand's landing also against across to 0.1 mm). No
// cloth is posed in it. Met on every pair it writes /tmp/wp/fo44/control.met; without that file the read of
// the places does not begin.
// BATCHES (B6577 (4)): PLACESCLOTH_FROM is the first entry of the file read, PLACESCLOTH_MINUTES the batch's
// length (12 unless given): no entry is begun that would not end inside it by the longest entry so far, nor
// with under 700 MB free.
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
import { memberStep, orderChoice, orderLandings, servePlacesOf } from "/home/user/workspace/VR-Poker/src/scenes/table/bought";

const PLACES_FILE = "/tmp/wp/fo53/points.json";
const CONTROL_MET = "/tmp/wp/fo44/control.met";
const CONTROL = process.env.PLACESCLOTH_CONTROL === "1";
const FROM = Math.max(0, Math.floor(Number(process.env.PLACESCLOTH_FROM ?? "0")) || 0);
const MINUTES = Number(process.env.PLACESCLOTH_MINUTES ?? "12") || 12;
const STOP_FREE_MB = 700;
const T0 = Date.now();
const freeMb = (): number => { const st = fs.statfsSync("/home/user"); return Math.floor((st.bavail * st.bsize) / 1048576); };
const STAND_IN = "PLACESCLOTH A STAND-IN: a thing laid at place k by this tool (place k put first in the tool's own copy in memory of the list servePlacesOf hands out, put back after; no file, no src line, no place on disk changed) stands in for the serve. In the game place k is filled only when the places before it are not clear. A start where the game tried any place but k, or where the thing does not lie at place k, is COUNTED OUT by name and not read.";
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

/** B6577 (2): place 1 of the five orders, each hand, ten seeds: the hold's tick and the landing against the record. No cloth posed. */
const control = (): void => {
  type Rec = { hold: number; at: [number, number, number] };
  const rec = new Map<string, Rec>();
  for (const l of fs.readFileSync("/tmp/wp/fo2/fromover.ad2d9f1e.txt", "utf8").split("\n")) {
    const m = /^TAKE (\w+) (right|left) (\d+): \S+ kind \w+ at \((-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\); way [^;]*; (?:held on tick (\d+)|never held in (\d+) ticks)/.exec(l);
    if (m) rec.set(`${m[1]} ${m[2]} ${m[3]}`, { hold: m[7] !== undefined ? Number(m[7]) : -1, at: [Number(m[4]), Number(m[5]), Number(m[6])] });
  }
  const holds2 = new Map<string, number>();
  for (const [file, word, side] of [["/tmp/wp/fo19/undercloth.ad2d9f1e.txt", "UNDERCLOTH", "right"], ["/tmp/wp/fo22/underclothleft.ad2d9f1e.txt", "UNDERLEFT", "left"]] as const) {
    for (const l of fs.readFileSync(file, "utf8").split("\n")) {
      const m = new RegExp(`^${word} (\\w+) (\\d+): (?:held on tick (\\d+)|never held)`).exec(l);
      if (m) holds2.set(`${m[1]} ${side} ${m[2]}`, m[3] !== undefined ? Number(m[3]) : -1);
    }
  }
  const fine = new Map<string, [number, number]>();
  for (const l of fs.readFileSync("/tmp/wp/fo34/across.ad2d9f1e.txt", "utf8").split("\n")) {
    const m = /^ACROSS (\w+) (\d+): .*?the thing at \[(-?[\d.]+), (-?[\d.]+)\]/.exec(l);
    if (m) fine.set(`${m[1]} right ${m[2]}`, [Number(m[3]), Number(m[4])]);
  }
  console.log(`PLACESCLOTH CONTROL (B6577 (2)), first and alone: place 1 of each of the five orders, each hand, the ten seeds, laid by the tool's own way (place 1 put first in its copy of the list); no cloth posed. The record: ${rec.size} TAKE lines of fromover.ad2d9f1e.txt (landing to 1 mm, the hold's tick), ${holds2.size} hold ticks of undercloth and underclothleft, ${fine.size} landings of across (right hand, to 0.1 mm).`);
  let pairs = 0; let met = 0; let holdMet = 0; let landMet = 0; let hold2Met = 0; let hold2Read = 0; let fineMet = 0; let fineRead = 0; let triedOne = 0;
  for (const [order, count] of Object.entries(COUNTS)) {
    const list = servePlacesOf(order) as unknown as Place[];
    const orig = [...list];
    const place = orig[0]!;
    list.splice(0, list.length, place, ...orig.filter((_, i) => i !== 0));
    try {
      for (const side of SIDES) {
        for (const seed of SEEDS) {
          pairs++;
          const key = `${order} ${side} ${seed}`;
          const r = rec.get(key);
          const b = begin(order, count, seed);
          if (b.id === null || !r) { console.log(`PLACESCLOTH CONTROL ${key}: ${b.id === null ? "NOT SERVED" : "NO LINE ON RECORD"}: NOT MET`); continue; }
          const id = b.id; const world = b.world;
          const o = tablePort.all(world).find((x) => x.id === id);
          const me: Vec3 = o ? [o.p[0], o.p[1], o.p[2]] : [NaN, NaN, NaN];
          b.hands.add([{ do: "take", hand: side, thing: id }]);
          let holdTick = -1;
          for (let i = 1; i <= AFTER_TICKS && holdTick < 0; i++) {
            b.night.engine.step(1);
            if (world.hands[side].holds === id) holdTick = i;
          }
          const okHold = holdTick === r.hold;
          const okLand = Math.abs(me[0] - r.at[0]) <= 0.00050001 && Math.abs(me[1] - r.at[1]) <= 0.00050001 && Math.abs(me[2] - r.at[2]) <= 0.00050001;
          const h2 = holds2.get(key); const f = fine.get(key);
          const okHold2 = h2 === undefined || h2 === holdTick;
          const okFine = f === undefined || (Math.abs(me[0] - f[0]) <= 0.000050001 && Math.abs(me[2] - f[1]) <= 0.000050001);
          if (h2 !== undefined) { hold2Read++; if (okHold2) hold2Met++; }
          if (f !== undefined) { fineRead++; if (okFine) fineMet++; }
          if (okHold) holdMet++; if (okLand) landMet++; if (b.tried() === 1) triedOne++;
          const ok = okHold && okLand && okHold2 && okFine && b.tried() === 1;
          if (ok) met++;
          console.log(`PLACESCLOTH CONTROL ${key}: the tool: ${b.tried()} places tried, the thing ${id} at (${me[0].toFixed(4)}, ${me[1].toFixed(4)}, ${me[2].toFixed(4)}), ${holdTick >= 0 ? `held on tick ${holdTick}` : `never held in ${AFTER_TICKS} ticks`}; the record: at (${r.at[0].toFixed(3)}, ${r.at[1].toFixed(3)}, ${r.at[2].toFixed(3)}), ${r.hold >= 0 ? `held on tick ${r.hold}` : "never held"}${h2 !== undefined ? `; the cloth record's hold ${h2 >= 0 ? `tick ${h2}` : "never"}` : ""}${f ? `; across's landing [${f[0].toFixed(4)}, ${f[1].toFixed(4)}]` : ""}: ${ok ? "MET" : "NOT MET"}${ok ? "" : ` (the hold ${okHold && okHold2 ? "met" : "NOT"}, the landing ${okLand && okFine ? "met" : "NOT"}, the places tried ${b.tried() === 1 ? "met" : "NOT"})`}`);
        }
      }
    } finally {
      list.splice(0, list.length, ...orig);
    }
  }
  const all = pairs === 100 && met === pairs;
  console.log(`PLACESCLOTH CONTROL SUM: ${pairs} pairs; MET in ${met}; the hold's tick as on record in ${holdMet}; the landing as on record to 1 mm in ${landMet}; one place tried in ${triedOne}; the hold's tick as in the cloth records in ${hold2Met} of ${hold2Read} read; the landing as in across to 0.1 mm in ${fineMet} of ${fineRead} read; ${all ? "THE CONTROL IS MET ON EVERY PAIR" : "THE CONTROL IS NOT MET ON EVERY PAIR: the tool stops here and no place is read"}; ${Math.round((Date.now() - T0) / 1000)} s; ${freeMb()} MB free`);
  if (all) fs.writeFileSync(CONTROL_MET, `${met} of ${pairs}\n`); else if (fs.existsSync(CONTROL_MET)) fs.rmSync(CONTROL_MET);
};

const main = async (): Promise<void> => {
  console.log(STAND_IN);
  if (CONTROL) { control(); return; }
  if (!fs.existsSync(CONTROL_MET)) { console.log(`PLACESCLOTH THE CONTROL IS NOT MET (${CONTROL_MET} is not there): no place read, nothing posed`); return; }
  if (!fs.existsSync(PLACES_FILE)) { console.log(`PLACESCLOTH NO PLACES GIVEN (${PLACES_FILE} is not there): no world made, nothing posed`); return; }
  const read = (JSON.parse(fs.readFileSync(PLACES_FILE, "utf8")) as { read: [string, number, "both" | "left" | "right"][] }).read;
  // B6638 (3): POINTS OF THE MAP, not places of any list: [x, z, turn in degrees] of an order's middle, held in this tool's memory alone. A read entry
  // whose number is over the list's length names point (number - length), 1 first. No file of the game names them; the list is put back as it was.
  const points = ((JSON.parse(fs.readFileSync(PLACES_FILE, "utf8")) as { points?: [number, number, number][] }).points ?? []).map((q) => ({ at: [q[0], q[1]] as const, yaw: (q[2] * Math.PI) / 180, room: 1 }));
  // room 1 m: firstClear begins its gap at the place's room (landing.ts 1039); 1 m leaves the things on the table and the arc to decide. The first run of this copy had room 0, which passes every point over at once: a fault of the copy.
  console.log(`PLACESCLOTH POINTS (B6638 (3)): ${points.length} points of the map held in memory after the list's own places; a "place" numbered over the list's length in this print is such a point, not a place of the list; each has room 1 m in memory, so the game measures the things on the table and the arc alone for it (the felt's edge, the fixed places and the hands at rest are NOT measured, as a list place's own room would carry them): ${points.map((q, i) => `point ${i + 1} [${q.at[0]}, ${q.at[1]}] turn ${Math.round((q.yaw * 180) / Math.PI)}`).join("; ")}`);
  console.log(`PLACESCLOTH BATCH: ${read.length} entries in the file; this batch begins at entry ${FROM} and has ${MINUTES} minutes; ${freeMb()} MB free`);
  const cloths: Record<HandSide, Cloth> = { right: await load("right"), left: await load("left") };
  for (const s of SIDES) console.log(`PLACESCLOTH cloth read (the part cuff, the main draw, rough tier): ${s} ${cloths[s].points.length} points in ${cloths[s].tris.length / 3} faces; inside by samples every ${mm(STEP_M)} mm at the most; the least way by faces split to under ${mm(FINE_M / 2)} mm across; watched: ${WATCHED.join(", ")}`);
  const v = new THREE.Vector3();
  let poses = 0; let planted = 0; let plantFound = 0; let part = 0; let starts = 0; let laidAll = 0; let countedOut = 0; let readN = 0; let longest = 0; let next = FROM; let why = "ALL READ";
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
  for (let u = FROM; u < read.length; u++) {
    next = u;
    const elapsed = (Date.now() - T0) / 1000;
    if (elapsed + 1.25 * longest > MINUTES * 60) { why = `the batch's ${MINUTES} minutes (${Math.round(elapsed)} s gone, the longest entry ${Math.round(longest)} s)`; break; }
    if (freeMb() < STOP_FREE_MB) { why = `under ${STOP_FREE_MB} MB free (${freeMb()})`; break; }
    const began = Date.now();
    const [order, k0, which] = read[u]!;
    const nums = [k0];
    const sidesHere: HandSide[] = which === "both" ? SIDES : [which];
    next = u + 1;
    const count = COUNTS[order];
    if (count === undefined) { console.log(`PLACESCLOTH ${order}: NOT AN ORDER OF THIS TOOL; not read`); continue; }
    const list = servePlacesOf(order) as unknown as Place[];
    const own = [...list];
    const orig = [...own, ...(points as unknown as Place[])];
    for (const k of nums) {
      const place = orig[k - 1];
      if (!place) { console.log(`PLACESCLOTH ${order} place ${k}: NOT IN THE LIST (it has ${orig.length} places); not read`); continue; }
      // the tool's own copy in memory: place k first, the others after it in their order
      list.splice(0, list.length, place, ...own.filter((_, i) => i !== k - 1));
      for (const side of sidesHere) {
        const c = cloths[side]; const P = c.pos;
        const done: Start[] = []; let outHere = 0;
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
          const offK = me ? Math.min(...Array.from({ length: count }, (_, n) => { const st = memberStep(order, n, place.yaw); return Math.hypot(place.at[0] + st[0] - me[0], place.at[1] + st[1] - me[2]); })) : Infinity;
          if (b.tried() !== 1 || !(offK <= LAID_M)) {
            countedOut++; outHere++;
            console.log(`PLACESCLOTH ${order} place ${k} ${side} ${seed}: COUNTED OUT AND NOT READ: ${b.tried() !== 1 ? `the game tried ${b.tried()} places on the tick of the buy, not place ${k} alone` : `the thing lies ${Number.isFinite(offK) ? mm(offK) : "?"} mm from place ${k}'s own landing`}; the thing ${id} at [${me ? `${me[0].toFixed(4)}, ${me[2].toFixed(4)}` : "?"}]`);
            continue;
          }
          readN++;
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
        console.log(`PLACESCLOTH SUM ${order} place ${k} [${place.at[0]}, ${place.at[1]}] ${side}: ${done.length} starts read, ${outHere} counted out and not read; laid at the place in ${done.filter((s) => s.laid).length} (off ${rng(done.map((s) => s.off).filter(Number.isFinite))} mm); held in ${done.filter((s) => s.held >= 0).length}; ${wsum}; the cloth inside other things: ${others.size ? [...others.entries()].sort().map(([key, n]) => `${key} in ${n}`).join(", ") : "none"}; other standing things that moved: ${mo.size ? [...mo.entries()].sort().map(([key, v]) => `${key} in ${v[0]} (before the hold in ${v[1]})`).join(", ") : "none"}`);
      }
      // the list put back as it was
      list.splice(0, list.length, ...own);
    }
    longest = Math.max(longest, (Date.now() - began) / 1000);
  }
  console.log(`PLACESCLOTH BATCH ENDS: entries ${FROM} to ${next - 1} read of ${read.length}; ${next >= read.length ? "ALL READ" : `the next entry is ${next}; stopped by ${why}`}; ${Math.round((Date.now() - T0) / 1000)} s; ${freeMb()} MB free`);
  console.log(`PLACESCLOTH CONTROLS: ${starts} starts, ${poses} poses; K1 planted on ${planted} ticks, found on ${plantFound}, planted and not found ${planted - plantFound}; K2 the two methods part on ${part} thing-ticks; K3 laid at the place in ${laidAll} of ${readN} read; counted out and not read ${countedOut}`);
};
void main();
