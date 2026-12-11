// The hands' builder: THE CLOTH AT THE LEAST STEP ACROSS THE LINE, the one cloth read of the lead's order
// B6538 (6), on the answer of (4), Dec 11. Read only: a tool alone, no src line, nothing built, nothing drawn,
// no place moved in the world; tree ad2d9f1e alone. The cloth tool of 2:59 PM (farcloth), its own wrist moved
// on the felt's plane, the hand's turn kept, the wrists before moved alike; the 41 starts of the sum's record
// at the last tick of the take. NO POSE AT A PLACE PAST THE TABLE'S MIDDLE (B6538, 3): a step that would put
// the thing's place at z under 0 is not posed and is counted.
// THE THING MOVED (across.ad2d9f1e.txt, by start): by the sum's least step to 0 mm and to 14 mm in their
//   directions: the cloth's least way to glass.You's outline (0 inside; faces split to under 0.5 mm); and
//   every 1 mm along the direction to 14 mm, from 0 to that step and 60 mm past it: the least step from which
//   the cloth itself is out, and 14 mm off or more.
// THE GLASS MOVED the other way, the cloth as it stands: the same.
// WHERE: at the grasp and at the sum's step to 14 mm the cloth is sampled every 4 mm at the most; of the samples
//   inside glass.You's outline: how many, how far from the wrist's point (to 260 mm is the forearm's cloth,
//   past it the upper piece's), how high over the felt. The cloth's own reach from the wrist's point.
// IS THE TOOL'S MOVE SOUND: the 20 cloth points nearest the wrist at the grasp must move by the wrist's own step
//   at the sum's step to 14 mm, to 2 mm.
// THE CONTROL (the tool stops otherwise): at the grasp the cloth is inside glass.You in 41 of 41 (the record).
//   npx tsx /tmp/wp/fo36/wherecloth.print.mts > /tmp/wp/fo36/wherecloth.<tree>.txt
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { builtHandPose, headLean } from "/home/user/workspace/VR-Poker/src/hands/built";
import { HAND_PART, captureClayHandRest, poseClayHand, type ClayHandRig } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import type { ArmPose } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const SIDE: HandSide = "right";
const STEP_M = 0.004;
const FINE_M = 0.001;
const BAR_M = 0.014;
const GLASS = "glass.You";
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
const far = (o: Thing, x: number, y: number, z: number): number => {
  const across = Math.max(0, Math.sqrt((x - o.x) ** 2 + (z - o.z) ** 2) - o.radius);
  const up = Math.max(0, y - o.top, o.bottom - y);
  return Math.sqrt(across * across + up * up);
};
// the sums on record, by start, in mm and degrees
type Step = { d0: number; a0: number; d14: number; a14: number };
const T = new Map<string, Step>(); const G = new Map<string, Step>();
for (const line of fs.readFileSync("/tmp/wp/fo34/across.ad2d9f1e.txt", "utf8").split("\n")) {
  const m = /^ACROSS (\S+) (\d+): .*\(T\) the thing moved, the turn kept: the least to 0 mm (\d+) mm at (\d+) deg, to 14 mm (\d+) mm at (\d+) deg; .*\(G\) the glass moved: the least to 0 mm (\d+) mm at (\d+) deg, to 14 mm (\d+) mm at (\d+) deg; /.exec(line);
  if (!m) continue;
  T.set(`${m[1]} ${m[2]}`, { d0: Number(m[3]), a0: Number(m[4]), d14: Number(m[5]), a14: Number(m[6]) });
  G.set(`${m[1]} ${m[2]}`, { d0: Number(m[7]), a0: Number(m[8]), d14: Number(m[9]), a14: Number(m[10]) });
}
if (T.size !== 41 || G.size !== 41) throw new Error(`the record gives ${T.size} and ${G.size} starts, not 41`);
const PAST_MM = 60;

const main = async (): Promise<void> => {
  const c = await load(SIDE);
  console.log(`WHERECLOTH cloth read (the part cuff, the main draw, rough tier): ${SIDE} ${c.points.length} points in ${c.tris.length / 3} faces; the least way to ${GLASS}'s outline by faces split to under ${mm(FINE_M / 2)} mm across; the tool's own wrist moved along the line from the glass through the thing's place every 1 mm to the sum's distance, the hand's turn kept, the wrists before moved alike`);
  const v = new THREE.Vector3();
  const P = c.pos;
  // the cloth's least way to the thing with the wrist and the wrists before moved by `by`
  const wayAt = (o: Thing, world: World, wrist: ArmPose, before: ArmPose[], by: Vec3, record: boolean, keep = false): { way: number; inside: boolean } => {
    if (!keep) {
    const gp = builtHandPose(world, SIDE);
    const up = (a: ArmPose): ArmPose => ({ ...a, p: [a.p[0] + by[0], a.p[1] + by[1], a.p[2] + by[2]] });
    poseClayHand(c.rig, SIDE, up(wrist), gp.pinch, gp.curl, gp.around, undefined, before.map(up));
    c.mesh.skeleton.update();
    for (let k = 0; k < c.points.length; k++) {
      c.mesh.getVertexPosition(c.points[k]!, v).applyMatrix4(c.mesh.matrixWorld);
      P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z;
    }
    }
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
    let cnt = 0;
    if (record) {
      // inside, as on record: the faces sampled every 4 mm at the most (undercloth.print.mts, its very lines)
      for (let t = 0; t < c.tris.length && !cnt; t += 3) {
        const a = c.tris[t]! * 3; const bb = c.tris[t + 1]! * 3; const d = c.tris[t + 2]! * 3;
        const cx = (P[a]! + P[bb]! + P[d]!) / 3; const cy = (P[a + 1]! + P[bb + 1]! + P[d + 1]!) / 3; const cz = (P[a + 2]! + P[bb + 2]! + P[d + 2]!) / 3;
        let rr = 0;
        for (const q of [a, bb, d]) rr = Math.max(rr, Math.hypot(P[q]! - cx, P[q + 1]! - cy, P[q + 2]! - cz));
        if (Math.hypot(cx - o.x, cz - o.z) > o.radius + rr || cy - rr > o.top || cy + rr < o.bottom) continue;
        const steps = Math.max(1, Math.ceil((2 * rr) / STEP_M));
        for (let p = 0; p <= steps && !cnt; p++) {
          for (let q = 0; p + q <= steps; q++) {
            const u1 = p / steps; const w2 = q / steps; const w0 = 1 - u1 - w2;
            const x = w0 * P[a]! + u1 * P[bb]! + w2 * P[d]!;
            const y = w0 * P[a + 1]! + u1 * P[bb + 1]! + w2 * P[d + 1]!;
            const z = w0 * P[a + 2]! + u1 * P[bb + 2]! + w2 * P[d + 2]!;
            const dx = x - o.x; const dz = z - o.z;
            if (dx * dx + dz * dz > o.radius * o.radius || y > o.top || y < o.bottom) continue;
            cnt++; break;
          }
        }
      }
    }
    return { way, inside: cnt > 0 };
  };
  // of the cloth as last posed: the samples inside the outline, every 4 mm at the most
  type Span = { n: number; fore: number; upper: number; nearLo: number; nearHi: number; yLo: number; yHi: number; reach: number };
  const spanOf = (o: Thing, w: Vec3): Span => {
    const s: Span = { n: 0, fore: 0, upper: 0, nearLo: Infinity, nearHi: 0, yLo: Infinity, yHi: -Infinity, reach: 0 };
    for (let k = 0; k < c.points.length; k++) s.reach = Math.max(s.reach, Math.sqrt((P[k * 3]! - w[0]) ** 2 + (P[k * 3 + 1]! - w[1]) ** 2 + (P[k * 3 + 2]! - w[2]) ** 2));
    for (let t = 0; t < c.tris.length; t += 3) {
      const a = c.tris[t]! * 3; const bb = c.tris[t + 1]! * 3; const d = c.tris[t + 2]! * 3;
      const cx = (P[a]! + P[bb]! + P[d]!) / 3; const cy = (P[a + 1]! + P[bb + 1]! + P[d + 1]!) / 3; const cz = (P[a + 2]! + P[bb + 2]! + P[d + 2]!) / 3;
      let rr = 0;
      for (const q of [a, bb, d]) rr = Math.max(rr, Math.sqrt((P[q]! - cx) ** 2 + (P[q + 1]! - cy) ** 2 + (P[q + 2]! - cz) ** 2));
      if (Math.sqrt((cx - o.x) ** 2 + (cz - o.z) ** 2) > o.radius + rr || cy - rr > o.top || cy + rr < o.bottom) continue;
      const steps = Math.max(1, Math.ceil((2 * rr) / STEP_M));
      for (let p = 0; p <= steps; p++) {
        for (let q = 0; p + q <= steps; q++) {
          const u1 = p / steps; const w2 = q / steps; const w0 = 1 - u1 - w2;
          const x = w0 * P[a]! + u1 * P[bb]! + w2 * P[d]!;
          const y = w0 * P[a + 1]! + u1 * P[bb + 1]! + w2 * P[d + 1]!;
          const z = w0 * P[a + 2]! + u1 * P[bb + 2]! + w2 * P[d + 2]!;
          const dx = x - o.x; const dz = z - o.z;
          if (dx * dx + dz * dz > o.radius * o.radius || y > o.top || y < o.bottom) continue;
          s.n++;
          const near = Math.sqrt((x - w[0]) ** 2 + (y - w[1]) ** 2 + (z - w[2]) ** 2);
          s.nearLo = Math.min(s.nearLo, near); s.nearHi = Math.max(s.nearHi, near);
          s.yLo = Math.min(s.yLo, y - o.bottom); s.yHi = Math.max(s.yHi, y - o.bottom);
          if (near <= 0.26) s.fore++; else s.upper++;
        }
      }
    }
    return s;
  };
  const S = (s: Span): string => (s.n ? `${s.n} samples inside, ${mm(s.nearLo)} to ${mm(s.nearHi)} mm from the wrist's point, ${mm(s.yLo)} to ${mm(s.yHi)} mm over the felt, ${s.fore} within 260 mm of the wrist's point and ${s.upper} past it` : "NO sample inside");
  let starts = 0; let reckoned = 0; let insideAt0 = 0; let poses = 0; let sound = 0; let past = 0;
  type Row = { order: string; s0: Span; s14: Span; hem: number; t0: number; t14: number; out: number; bar: number; back: number; backBar: number; g0: number; g14: number; gOut: number; gBar: number; gBack: number; gBackBar: number; td14: number; gd14: number };
  const rows: Row[] = [];
  for (const [order, count] of ORDERS) {
    for (const seed of SEEDS) {
      starts++;
      const key = `${order} ${seed}`;
      const ts = T.get(key); const gs = G.get(key);
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`WHERECLOTH ${order} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      const t0 = tablePort.all(world).find((o) => o.id === id);
      const g0 = tablePort.all(world).find((o) => o.id === GLASS);
      if (!t0 || !g0) throw new Error(`${order} ${seed}: the thing or ${GLASS} is not on the table`);
      const tz = t0.p[2];
      const fl = Math.sqrt((t0.p[0] - g0.p[0]) ** 2 + (t0.p[2] - g0.p[2]) ** 2);
      const u: Vec3 = [(t0.p[0] - g0.p[0]) / fl, 0, (t0.p[2] - g0.p[2]) / fl];
      b.hands.add([{ do: "take", hand: SIDE, thing: id }]);
      let holdTick = -1; let last = 0;
      for (let i = 1; i <= AFTER_TICKS; i++) {
        b.night.engine.step(1);
        last = i;
        if (holdTick < 0 && world.hands[SIDE].holds === id) holdTick = i;
        if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
      }
      if (!ts || !gs) { console.log(`WHERECLOTH ${order} ${seed}: not among the 41 of the sum's record; not reckoned`); continue; }
      const g = tablePort.all(world).find((o) => o.id === GLASS);
      if (!g || Math.hypot(g.p[0] - g0.p[0], g.p[1] - g0.p[1], g.p[2] - g0.p[2]) > 0.0001) throw new Error(`${order} ${seed}: ${GLASS} moved or is gone`);
      reckoned++;
      const o: Thing = { id: g.id, x: g.p[0], z: g.p[2], radius: g.radius, top: g.p[1] + g.halfHeight, bottom: g.p[1] - g.halfHeight };
      const lean = headLean(world);
      const gp = builtHandPose(world, SIDE);
      const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
      const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[SIDE], lean } : a[SIDE]));
      const dirOf = (deg: number): Vec3 => { const a = (deg * Math.PI) / 180; return [u[0] * Math.cos(a) + u[2] * Math.sin(a), 0, u[2] * Math.cos(a) - u[0] * Math.sin(a)]; };
      const w0: Vec3 = [wrist.p[0], wrist.p[1], wrist.p[2]];
      // at the grasp: the control, and where
      const r0 = wayAt(o, world, wrist, before, [0, 0, 0], true);
      if (r0.inside) insideAt0++;
      const s0 = spanOf(o, w0);
      const hemIdx = [...c.points.keys()].sort((x, y) => ((P[x * 3]! - w0[0]) ** 2 + (P[x * 3 + 1]! - w0[1]) ** 2 + (P[x * 3 + 2]! - w0[2]) ** 2) - ((P[y * 3]! - w0[0]) ** 2 + (P[y * 3 + 1]! - w0[1]) ** 2 + (P[y * 3 + 2]! - w0[2]) ** 2)).slice(0, 20);
      const hem0 = hemIdx.map((k) => [P[k * 3]!, P[k * 3 + 1]!, P[k * 3 + 2]!]);
      // the thing moved by the sum's steps
      const d0 = dirOf(ts.a0); const d14 = dirOf(ts.a14);
      if (tz + d0[2] * ts.d0 / 1000 < 0 || tz + d14[2] * ts.d14 / 1000 < 0) throw new Error(`${order} ${seed}: the sum's step lands past the table's middle; not posed`);
      const tw0 = wayAt(o, world, wrist, before, [d0[0] * ts.d0 / 1000, 0, d0[2] * ts.d0 / 1000], false).way;
      const by14: Vec3 = [d14[0] * ts.d14 / 1000, 0, d14[2] * ts.d14 / 1000];
      const tw14 = wayAt(o, world, wrist, before, by14, false).way;
      const s14 = spanOf(o, [w0[0] + by14[0], w0[1], w0[2] + by14[2]]);
      const hem = Math.max(...hemIdx.map((k, i) => Math.sqrt((P[k * 3]! - hem0[i]![0]! - by14[0]) ** 2 + (P[k * 3 + 1]! - hem0[i]![1]! - by14[1]) ** 2 + (P[k * 3 + 2]! - hem0[i]![2]! - by14[2]) ** 2)));
      if (hem <= 0.002) sound++;
      const top = ts.d14 + PAST_MM;
      const ways: number[] = [];
      for (let k = 0; k <= top; k++) {
        if (tz + d14[2] * k * 0.001 < 0) { past++; break; }
        ways.push(wayAt(o, world, wrist, before, [d14[0] * k * 0.001, 0, d14[2] * k * 0.001], false).way);
      }
      poses += ways.length + 3;
      // the glass moved the other way, the cloth as it stands (posed once, kept)
      wayAt(o, world, wrist, before, [0, 0, 0], false);
      poses++;
      const e0 = dirOf(gs.a0); const e14 = dirOf(gs.a14);
      const gw0 = wayAt({ ...o, x: o.x - e0[0] * gs.d0 / 1000, z: o.z - e0[2] * gs.d0 / 1000 }, world, wrist, before, [0, 0, 0], false, true).way;
      const gw14 = wayAt({ ...o, x: o.x - e14[0] * gs.d14 / 1000, z: o.z - e14[2] * gs.d14 / 1000 }, world, wrist, before, [0, 0, 0], false, true).way;
      const gtop = gs.d14 + PAST_MM;
      const gways: number[] = [];
      for (let k = 0; k <= gtop; k++) gways.push(wayAt({ ...o, x: o.x - e14[0] * k * 0.001, z: o.z - e14[2] * k * 0.001 }, world, wrist, before, [0, 0, 0], false, true).way);
      const first = (w: number[], bar: number): number => w.findIndex((x) => (bar > 0 ? x >= bar : x > 0));
      const again = (w: number[], from: number, bar: number): number => (from < 0 ? 0 : w.slice(from).filter((x) => (bar > 0 ? x < bar : x === 0)).length);
      const out = first(ways, 0); const bar = first(ways, BAR_M); const gOut = first(gways, 0); const gBar = first(gways, BAR_M);
      rows.push({ order, s0, s14, hem, t0: tw0, t14: tw14, out, bar, back: again(ways, out, 0), backBar: again(ways, bar, BAR_M), g0: gw0, g14: gw14, gOut, gBar, gBack: again(gways, gOut, 0), gBackBar: again(gways, gBar, BAR_M), td14: ts.d14, gd14: gs.d14 });
      const W = (w: number): string => (w > 0 ? `${mm(w)} mm off${w >= BAR_M ? "" : ", UNDER 14 mm"}` : "INSIDE");
      const F = (x: number, t: number): string => (x < 0 ? `NO step to ${t} mm` : `${x} mm`);
      console.log(`WHERECLOTH ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD"}; the last tick ${last}; the cloth reaches ${mm(s0.reach)} mm from the wrist's point; at the grasp: ${S(s0)}; THE THING MOVED by the sum's ${ts.d0} mm at ${ts.a0} deg: the cloth ${W(tw0)}; by the sum's ${ts.d14} mm at ${ts.a14} deg: ${W(tw14)} (${S(s14)}); the 20 points nearest the wrist moved by the wrist's step to ${mm(hem)} mm; the cloth's own along ${ts.a14} deg, ${ways.length} steps posed: out from ${F(out, top)} (inside again farther on ${again(ways, out, 0)} steps), 14 mm off or more from ${F(bar, top)} (under again farther on ${again(ways, bar, BAR_M)} steps); THE GLASS MOVED by the sum's ${gs.d0} mm at ${gs.a0} deg: the cloth ${W(gw0)}; by the sum's ${gs.d14} mm at ${gs.a14} deg: ${W(gw14)}; the cloth's own along ${gs.a14} deg: out from ${F(gOut, gtop)} (inside again farther on ${again(gways, gOut, 0)} steps), 14 mm off or more from ${F(gBar, gtop)} (under again farther on ${again(gways, gBar, BAR_M)} steps)`);
    }
  }
  if (starts !== 50 || reckoned !== 41 || insideAt0 !== 41) throw new Error(`THE CONTROL FAILED: ${starts} starts, ${reckoned} reckoned, inside at the grasp in ${insideAt0}`);
  console.log(`WHERECLOTH CONTROL: 50 starts, 41 reckoned, the cloth inside ${GLASS} at the standing grasp in 41 of 41 (as on record); the tool's move sound (the 20 points nearest the wrist moved by the wrist's step to 2 mm) in ${sound} of 41; ${poses} poses; scans cut short at the table's middle in ${past}`);
  const rng = (a: number[], d = 2): string => (a.length ? `${Math.min(...a).toFixed(d)} to ${Math.max(...a).toFixed(d)}` : "-");
  const k = (a: number[]): number[] => a.map((x) => x * 1000);
  for (const name of [...ORDERS.map((x) => x[0]), "ALL"]) {
    const rs = rows.filter((r) => name === "ALL" || r.order === name);
    const has = (f: (r: Row) => number): Row[] => rs.filter((r) => f(r) >= 0);
    const in14 = rs.filter((r) => r.s14.n > 0);
    console.log(`WHERECLOTH TOTAL ${name}: ${rs.length} starts; the cloth reaches ${rng(k(rs.map((r) => r.s0.reach)))} mm from the wrist's point; at the grasp the samples inside lie ${rng(k(rs.map((r) => r.s0.nearLo)))} mm at the nearest and ${rng(k(rs.map((r) => r.s0.nearHi)))} mm at the farthest from the wrist's point, past 260 mm in part in ${rs.filter((r) => r.s0.upper > 0).length} starts and wholly in ${rs.filter((r) => r.s0.upper > 0 && r.s0.fore === 0).length}; the move sound to ${rng(k(rs.map((r) => r.hem)))} mm; THE THING MOVED: at the sum's step to 0 mm the cloth ${rng(k(rs.map((r) => r.t0)))} mm off, out in ${rs.filter((r) => r.t0 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.t0 >= BAR_M).length}; at the sum's step to 14 mm ${rng(k(rs.map((r) => r.t14)))} mm off, out in ${rs.filter((r) => r.t14 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.t14 >= BAR_M).length}; sampled inside there in ${in14.length}, ${rng(k(in14.map((r) => r.s14.nearLo)))} mm at the nearest and ${rng(k(in14.map((r) => r.s14.nearHi)))} mm at the farthest from the wrist's point, past 260 mm wholly in ${in14.filter((r) => r.s14.fore === 0).length}; the cloth's own: out from ${rng(has((r) => r.out).map((r) => r.out), 0)} mm in ${has((r) => r.out).length} (in again farther in ${rs.filter((r) => r.back > 0).length}), the sum's step to 14 mm less it ${rng(has((r) => r.out).map((r) => r.td14 - r.out), 0)} mm; 14 mm off or more from ${rng(has((r) => r.bar).map((r) => r.bar), 0)} mm in ${has((r) => r.bar).length} (under again farther in ${rs.filter((r) => r.backBar > 0).length}), the sum's less it ${rng(has((r) => r.bar).map((r) => r.td14 - r.bar), 0)} mm; THE GLASS MOVED: at the sum's step to 0 mm the cloth ${rng(k(rs.map((r) => r.g0)))} mm off, out in ${rs.filter((r) => r.g0 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.g0 >= BAR_M).length}; at the sum's step to 14 mm ${rng(k(rs.map((r) => r.g14)))} mm off, out in ${rs.filter((r) => r.g14 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.g14 >= BAR_M).length}; the cloth's own: out from ${rng(has((r) => r.gOut).map((r) => r.gOut), 0)} mm in ${has((r) => r.gOut).length} (in again farther in ${rs.filter((r) => r.gBack > 0).length}), 14 mm off or more from ${rng(has((r) => r.gBar).map((r) => r.gBar), 0)} mm in ${has((r) => r.gBar).length} (under again farther in ${rs.filter((r) => r.gBackBar > 0).length}), the sum's less it ${rng(has((r) => r.gBar).map((r) => r.gd14 - r.gBar), 0)} mm`);
  }
};
void main();
