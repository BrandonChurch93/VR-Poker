// The hands' builder: WHERE ON THE CLOTH IT IS INSIDE glass.You WITH THE THING MOVED ALONG THE LINE: (a) of the
// lead's order B6545 (3), Dec 11, run once. Read only: a tool alone, no src line, nothing built, nothing drawn,
// no place moved in the world; tree ad2d9f1e alone. The cloth tool of 2:59 PM (farcloth), its own wrist moved,
// the hand's turn kept, the wrists before moved alike; the 41 starts of the record, the last tick of the take.
// THE POSES: the grasp; the wrist moved along the line from glass.You through the thing's place by the sum's
// distance to 0 mm and to 14 mm (farther.ad2d9f1e.txt).
// THE READ, at each pose: the cloth sampled every 2 mm at the most; of the samples inside glass.You's outline:
//   how many; how far along the sleeve from the wrist they lie (the cloth's own rest length, by the sample's
//   place in its face); THE DEEPEST POINT (the sample farthest from the outline's side, top and foot): its
//   depth, how far along the sleeve it lies, BEFORE or PAST the elbow (260 mm), and which ring (the cloth's
//   points grouped where their rest length steps by over 3 mm, counted from the wrist).
// THE CONTROLS (the tool stops if any fails):
//   C1 the wrist moved 0 mm gives the grasp's own print again: the samples inside at 4 mm, their count and
//      their nearest and farthest from the wrist's point, as in wherecloth.ad2d9f1e.txt, in 41 of 41.
//   C2 the wrist lifted by the heights of the 2:41 PM read gives that read's counts again: out at the record's
//      height and inside 1 mm under it; 14 mm off at the record's height and under it 1 mm lower; at today's
//      from-over height the cloth's way the record's to 0.01 mm; in 41 of 41 (so inside 25, out 16, 14 mm off 7).
//   C3 MY GATE of 3:20 PM: at the pose moved to 14 mm the cuff (20 points nearest the wrist) and the end (20
//      farthest) lie where the wrist's step and the sleeve's own turn (elbowFor, aimAlong) put them, to 0.05 mm.
//   For ONE start (dice 1987), at the pose moved to 14 mm: each ring's greatest move against the wrist's own
//   step, and against the step and the sleeve's turn.
//   npx tsx /tmp/wp/fo41/whereline.print.mts > /tmp/wp/fo41/whereline.<tree>.txt
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { builtHandPose, headLean } from "/home/user/workspace/VR-Poker/src/hands/built";
import { HAND_PART, captureClayHandRest, poseClayHand, type ClayHandRig } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { cross, dot, len, norm, qAxis, qConj, qMul, rot, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { SLEEVE, armEnd, elbowFor, type ArmPose } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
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
// the records, by start
type Rec = { far0: number; far14: number; n: number; lo: number; hi: number; out: number; bar: number; overAt: number; overWay: number };
const REC = new Map<string, Rec>();
{
  const far = new Map<string, [number, number]>(); const grasp = new Map<string, [number, number, number]>(); const over = new Map<string, [number, number, number, number]>();
  for (const l of fs.readFileSync("/tmp/wp/fo33/farther.ad2d9f1e.txt", "utf8").split("\n")) {
    const m = /^FARTHER (\S+) (\d+): .*\(i\) the thing farther, the turn kept: to 0 mm ([\d.]+) mm, to 14 mm ([\d.]+) mm /.exec(l);
    if (m) far.set(`${m[1]} ${m[2]}`, [Number(m[3]), Number(m[4])]);
  }
  for (const l of fs.readFileSync("/tmp/wp/fo36/wherecloth.ad2d9f1e.txt", "utf8").split("\n")) {
    const m = /^WHERECLOTH (\S+) (\d+): .*at the grasp: (\d+) samples inside, ([\d.]+) to ([\d.]+) mm from the wrist's point/.exec(l);
    if (m) grasp.set(`${m[1]} ${m[2]}`, [Number(m[3]), Number(m[4]), Number(m[5])]);
  }
  for (const l of fs.readFileSync("/tmp/wp/fo32/overcloth.ad2d9f1e.txt", "utf8").split("\n")) {
    const m = /^OVERCLOTH (\S+) (\d+): .*out of glass\.You from (\d+) mm over the grasp .*14\.00 mm off or more from (\d+) mm .*at today's from-over height ([\d.]+) mm the cloth ([\d.]+) mm off/.exec(l);
    if (m) over.set(`${m[1]} ${m[2]}`, [Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6])]);
  }
  for (const [k, f] of far) { const g = grasp.get(k); const o = over.get(k); if (g && o) REC.set(k, { far0: f[0], far14: f[1], n: g[0], lo: g[1], hi: g[2], out: o[0], bar: o[1], overAt: o[2], overWay: o[3] }); }
}
if (REC.size !== 41) throw new Error(`the records give ${REC.size} starts, not 41`);
const ONE = "dice 1987";
const STEP_FINE = 0.002;
// sleeve.ts aimAlong, word for word (it is not exported): the forearm in the hand's own frame, aimed at the elbow
const aimAlong = (q: Quat, toElbow: Vec3): Quat => {
  const want = rot(qConj(q), norm(toElbow));
  const along: Vec3 = [0, 0, 1];
  const bend = Math.acos(Math.max(-1, Math.min(1, dot(along, want))));
  if (bend < 1e-6) return [0, 0, 0, 1];
  let axis = cross(along, want);
  if (len(axis) < 1e-6) axis = [1, 0, 0];
  return qAxis(norm(axis), bend);
};

const main = async (): Promise<void> => {
  const c = await load(SIDE);
  console.log(`WHERELINE cloth read (the part cuff, the main draw, rough tier): ${SIDE} ${c.points.length} points in ${c.tris.length / 3} faces; the least way to ${GLASS}'s outline by faces split to under ${mm(FINE_M / 2)} mm across; the tool's own wrist moved along the line from the glass through the thing's place every 1 mm to the sum's distance, the hand's turn kept, the wrists before moved alike`);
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
  // the rings: the cloth's points grouped where their rest length steps by over 3 mm
  const zs = c.restZ; const z0 = Math.min(...zs.map((z) => Math.abs(z)));
  const sgn = Math.abs(Math.max(...zs)) >= Math.abs(Math.min(...zs)) ? 1 : -1;
  const along = (k: number): number => sgn * zs[k]!;
  const byZ = [...c.points.keys()].sort((x, y) => along(x) - along(y));
  const ringOf = new Int32Array(c.points.length); const ringLo: number[] = []; const ringHi: number[] = [];
  { let r = -1; let prev = -Infinity; for (const k of byZ) { if (along(k) - prev > 0.003) { r++; ringLo.push(along(k)); ringHi.push(along(k)); } ringOf[k] = r; ringHi[r] = along(k); prev = along(k); } }
  console.log(`WHERELINE the cloth's rest length runs ${mm(along(byZ[0]!))} to ${mm(along(byZ[byZ.length - 1]!))} mm from the wrist's point (the least ${mm(z0)}); ${ringLo.length} rings: ${ringLo.map((lo, i) => `${i + 1}: ${mm(lo)} to ${mm(ringHi[i]!)}`).join("; ")}`);
  type Span = { n: number; nearLo: number; nearHi: number; alLo: number; alHi: number; deep: number; deepAl: number; deepRing: number; deepUnder: number; past: number };
  const spanOf = (o: Thing, w: Vec3, step: number): Span => {
    const s: Span = { n: 0, nearLo: Infinity, nearHi: 0, alLo: Infinity, alHi: -Infinity, deep: -1, deepAl: NaN, deepRing: -1, deepUnder: NaN, past: 0 };
    for (let t = 0; t < c.tris.length; t += 3) {
      const ia = c.tris[t]!; const ib = c.tris[t + 1]!; const id = c.tris[t + 2]!;
      const a = ia * 3; const bb = ib * 3; const d = id * 3;
      const cx = (P[a]! + P[bb]! + P[d]!) / 3; const cy = (P[a + 1]! + P[bb + 1]! + P[d + 1]!) / 3; const cz = (P[a + 2]! + P[bb + 2]! + P[d + 2]!) / 3;
      let rr = 0;
      for (const q of [a, bb, d]) rr = Math.max(rr, Math.sqrt((P[q]! - cx) ** 2 + (P[q + 1]! - cy) ** 2 + (P[q + 2]! - cz) ** 2));
      if (Math.sqrt((cx - o.x) ** 2 + (cz - o.z) ** 2) > o.radius + rr || cy - rr > o.top || cy + rr < o.bottom) continue;
      const steps = Math.max(1, Math.ceil((2 * rr) / step));
      for (let p = 0; p <= steps; p++) {
        for (let q = 0; p + q <= steps; q++) {
          const u1 = p / steps; const w2 = q / steps; const wa = 1 - u1 - w2;
          const x = wa * P[a]! + u1 * P[bb]! + w2 * P[d]!;
          const y = wa * P[a + 1]! + u1 * P[bb + 1]! + w2 * P[d + 1]!;
          const z = wa * P[a + 2]! + u1 * P[bb + 2]! + w2 * P[d + 2]!;
          const dx = x - o.x; const dz = z - o.z; const rxz = Math.sqrt(dx * dx + dz * dz);
          if (rxz > o.radius || y > o.top || y < o.bottom) continue;
          s.n++;
          const near = Math.sqrt((x - w[0]) ** 2 + (y - w[1]) ** 2 + (z - w[2]) ** 2);
          s.nearLo = Math.min(s.nearLo, near); s.nearHi = Math.max(s.nearHi, near);
          const al = wa * along(ia) + u1 * along(ib) + w2 * along(id);
          s.alLo = Math.min(s.alLo, al); s.alHi = Math.max(s.alHi, al);
          if (al > 0.26) s.past++;
          const depth = Math.min(o.radius - rxz, o.top - y, y - o.bottom);
          if (depth > s.deep) { s.deep = depth; s.deepAl = al; s.deepUnder = o.top - y; s.deepRing = ringOf[wa >= u1 && wa >= w2 ? ia : u1 >= w2 ? ib : id]! + 1; }
        }
      }
    }
    return s;
  };
  const S = (s: Span): string => (s.n ? `${s.n} samples inside, ${mm(s.alLo)} to ${mm(s.alHi)} mm along the sleeve, ${s.past} of them past the elbow; THE DEEPEST ${mm(s.deep)} mm in (${mm(s.deepUnder)} mm under the top), ${mm(s.deepAl)} mm along the sleeve, ${s.deepAl > 0.26 ? "PAST" : "BEFORE"} the elbow, ring ${s.deepRing}` : "NO sample inside");
  let starts = 0; let c1 = 0; let c2 = 0; let c3 = 0; let overIn = 0; let overOut = 0; let overBar = 0; let poses = 0;
  type Row = { order: string; g: Span; f0: Span; f14: Span; turn: number };
  const rows: Row[] = [];
  for (const [order, count] of ORDERS) {
    for (const seed of SEEDS) {
      starts++;
      const key = `${order} ${seed}`;
      const rec = REC.get(key);
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`WHERELINE ${order} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      const t0 = tablePort.all(world).find((o) => o.id === id);
      const g0 = tablePort.all(world).find((o) => o.id === GLASS);
      if (!t0 || !g0) throw new Error(`${order} ${seed}: the thing or ${GLASS} is not on the table`);
      const fl = Math.sqrt((t0.p[0] - g0.p[0]) ** 2 + (t0.p[2] - g0.p[2]) ** 2);
      const u: Vec3 = [(t0.p[0] - g0.p[0]) / fl, 0, (t0.p[2] - g0.p[2]) / fl];
      b.hands.add([{ do: "take", hand: SIDE, thing: id }]);
      let holdTick = -1;
      for (let i = 1; i <= AFTER_TICKS; i++) {
        b.night.engine.step(1);
        if (holdTick < 0 && world.hands[SIDE].holds === id) holdTick = i;
        if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
      }
      if (!rec) { console.log(`WHERELINE ${order} ${seed}: not among the 41 of the record; not reckoned`); continue; }
      const g = tablePort.all(world).find((o) => o.id === GLASS);
      if (!g) throw new Error(`${order} ${seed}: ${GLASS} is gone`);
      const o: Thing = { id: g.id, x: g.p[0], z: g.p[2], radius: g.radius, top: g.p[1] + g.halfHeight, bottom: g.p[1] - g.halfHeight };
      const lean = headLean(world);
      const gp = builtHandPose(world, SIDE);
      const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
      const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[SIDE], lean } : a[SIDE]));
      const w0: Vec3 = [wrist.p[0], wrist.p[1], wrist.p[2]];
      const frame = (w: ArmPose): Quat => qMul(w.q as Quat, aimAlong(w.q as Quat, sub(elbowFor(SIDE, w, config).elbow, w.p as Vec3)));
      // C1: the grasp
      const r0 = wayAt(o, world, wrist, before, [0, 0, 0], false);
      const P0 = Float64Array.from(P);
      const g4 = spanOf(o, w0, 0.004);
      const ok1 = r0.inside && g4.n === rec.n && Math.abs(g4.nearLo * 1000 - rec.lo) <= 0.01 && Math.abs(g4.nearHi * 1000 - rec.hi) <= 0.01;
      if (ok1) c1++;
      const gs = spanOf(o, w0, STEP_FINE);
      // C2: the lifts of the 2:41 PM read
      const at = (h: number): number => wayAt(o, world, wrist, before, [0, h, 0], false).way;
      const wOut = at(rec.out * 0.001); const wOutLess = at((rec.out - 1) * 0.001); const wBar = at(rec.bar * 0.001); const wBarLess = at((rec.bar - 1) * 0.001); const wOver = at(rec.overAt * 0.001);
      const ok2 = wOut > 0 && wOutLess === 0 && wBar >= BAR_M && wBarLess < BAR_M && Math.abs(wOver * 1000 - rec.overWay) <= 0.01;
      if (ok2) c2++;
      if (wOver > 0) overOut++; else overIn++;
      if (wOver >= BAR_M) overBar++;
      // the moved poses
      const by0: Vec3 = [u[0] * rec.far0 / 1000, 0, u[2] * rec.far0 / 1000];
      const in0 = wayAt(o, world, wrist, before, by0, false).inside;
      const f0 = spanOf(o, [w0[0] + by0[0], w0[1], w0[2] + by0[2]], STEP_FINE);
      const by: Vec3 = [u[0] * rec.far14 / 1000, 0, u[2] * rec.far14 / 1000];
      const in14 = wayAt(o, world, wrist, before, by, false).inside;
      const w1: Vec3 = [w0[0] + by[0], w0[1], w0[2] + by[2]];
      const f14 = spanOf(o, w1, STEP_FINE);
      poses += 8;
      // C3: my gate
      const wrist1: ArmPose = { ...wrist, p: [w1[0], w1[1], w1[2]] };
      const R = qMul(frame(wrist1), qConj(frame(wrist)));
      const turn = 2 * Math.acos(Math.min(1, Math.abs(R[3])));
      const far = (k: number): number => (P0[k * 3]! - w0[0]) ** 2 + (P0[k * 3 + 1]! - w0[1]) ** 2 + (P0[k * 3 + 2]! - w0[2]) ** 2;
      const idx = [...c.points.keys()].sort((x, y) => far(x) - far(y));
      const missOf = (ks: number[], turned: boolean): number => Math.max(...ks.map((k) => {
        const from: Vec3 = [P0[k * 3]! - w0[0], P0[k * 3 + 1]! - w0[1], P0[k * 3 + 2]! - w0[2]];
        const to = turned ? rot(R, from) : from;
        return Math.hypot(P[k * 3]! - w1[0] - to[0], P[k * 3 + 1]! - w1[1] - to[1], P[k * 3 + 2]! - w1[2] - to[2]);
      }));
      const cuff = missOf(idx.slice(0, 20), true); const end = missOf(idx.slice(-20), true);
      const ok3 = cuff <= 0.00005 && end <= 0.00005;
      if (ok3) c3++;
      const lifted = elbowFor(SIDE, wrist1, config).lifted;
      rows.push({ order, g: gs, f0, f14, turn });
      console.log(`WHERELINE ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD"}; C1 ${ok1 ? "held" : `FAILED (${g4.n} samples, ${mm(g4.nearLo)} to ${mm(g4.nearHi)}; the record ${rec.n}, ${rec.lo} to ${rec.hi})`}; C2 ${ok2 ? "held" : `FAILED (${mm(wOut)}, ${mm(wOutLess)}, ${mm(wBar)}, ${mm(wBarLess)}, ${mm(wOver)} against ${rec.overWay})`}; C3 ${ok3 ? "held" : "FAILED"} (the cuff ${mm(cuff)} mm, the end ${mm(end)} mm; the sleeve's own turn ${((turn * 180) / Math.PI).toFixed(2)} deg; elbowFor's lifted at the moved wrist ${lifted.toFixed(3)}); AT THE GRASP: ${S(gs)}; MOVED ${rec.far0.toFixed(1)} mm along the line (the sum's to 0 mm): ${in0 ? "" : "OUT; "}${S(f0)}; MOVED ${rec.far14.toFixed(1)} mm (the sum's to 14 mm): ${in14 ? "" : "OUT; "}${S(f14)}`);
      if (key === ONE) {
        for (let r = 0; r < ringLo.length; r++) {
          const ks = [...c.points.keys()].filter((k) => ringOf[k] === r);
          console.log(`WHERELINE RING ${r + 1} (${ONE}, ${ks.length} points, ${mm(ringLo[r]!)} to ${mm(ringHi[r]!)} mm along the sleeve): moved against the wrist's own step of ${rec.far14.toFixed(1)} mm by up to ${mm(missOf(ks, false))} mm; against the step and the sleeve's turn by up to ${mm(missOf(ks, true))} mm`);
        }
      }
    }
  }
  if (starts !== 50 || rows.length !== 41 || c1 !== 41 || c2 !== 41 || c3 !== 41) throw new Error(`A CONTROL FAILED: ${starts} starts, ${rows.length} reckoned, C1 held in ${c1}, C2 in ${c2}, C3 in ${c3}`);
  console.log(`WHERELINE CONTROL: 50 starts, 41 reckoned; C1 the grasp's own print again in 41 of 41; C2 the lifts of the 2:41 PM read again in 41 of 41 (at today's from-over height inside in ${overIn}, out in ${overOut}, 14 mm off or more in ${overBar}); C3 the cuff and the end where the step and the sleeve's turn put them to 0.05 mm in 41 of 41; ${poses} poses`);
  const rng = (a: number[], d = 2): string => (a.length ? `${Math.min(...a).toFixed(d)} to ${Math.max(...a).toFixed(d)}` : "-");
  const k = (a: number[]): number[] => a.map((x) => x * 1000);
  const T = (ss: Span[]): string => { const f = ss.filter((s) => s.n > 0); return `inside in ${f.length} of ${ss.length}; the samples inside lie ${rng(k(f.map((s) => s.alLo)))} mm at the nearest and ${rng(k(f.map((s) => s.alHi)))} mm at the farthest along the sleeve; past the elbow in part in ${f.filter((s) => s.past > 0).length} and wholly in ${f.filter((s) => s.past === s.n).length}; the deepest point ${rng(k(f.map((s) => s.deep)))} mm in, ${rng(k(f.map((s) => s.deepAl)))} mm along the sleeve, PAST the elbow in ${f.filter((s) => s.deepAl > 0.26).length}, rings ${rng(f.map((s) => s.deepRing), 0)}`; };
  for (const name of [...ORDERS.map((x) => x[0]), "ALL"]) {
    const rs = rows.filter((r) => name === "ALL" || r.order === name);
    console.log(`WHERELINE TOTAL ${name}: ${rs.length} starts; the sleeve's own turn to the pose moved to 14 mm ${rng(rs.map((r) => (r.turn * 180) / Math.PI))} deg; AT THE GRASP: ${T(rs.map((r) => r.g))}; MOVED to the sum's 0 mm: ${T(rs.map((r) => r.f0))}; MOVED to the sum's 14 mm: ${T(rs.map((r) => r.f14))}`);
  }
};
void main();
