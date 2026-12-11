// The hands' builder: IS THE CLOTH TOOL'S MOVE SOUND, a measured gate in place of my guess of 2 mm (miss 4 of my
// mail of 3:15 PM Dec 11). Read only: a tool alone, no src line, nothing built, nothing drawn, no place moved in
// the world; tree ad2d9f1e alone. The 41 starts of the record, the last tick of the take; two poses a start: the
// grasp, and the wrist moved by the across sum's step to 14 mm (the pose of record, wherecloth.ad2d9f1e.txt).
// For the 20 cloth points nearest the wrist's point (the cuff) and the 20 farthest (the end):
//   (1) the miss against the wrist's own step alone (the record's number, for the control);
//   (2) the miss against the wrist's step AND the sleeve's own turn: the forearm's frame in each pose is the
//       wrist's turn times sleeve.ts aimAlong toward elbowFor's elbow (copied word for word); a point rigid with
//       the sleeve goes to wrist' + turn (point - wrist).
//   (3) the end: the mean of the 20 farthest points against sleeve.ts armEnd's middle, in each pose.
// THE CONTROL (the tool stops otherwise): in 41 of 41 the cloth's way to glass.You at the moved pose and the
// cuff's miss against the step alone are the record's to 0.01 mm.
//   npx tsx /tmp/wp/fo39/sound.print.mts > /tmp/wp/fo39/sound.<tree>.txt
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
// the record of the cloth read at the step across, by start: the step, its direction, the cloth's way, the cuff's miss
type Rec = { d14: number; a14: number; way: number; hem: number };
const REC = new Map<string, Rec>();
for (const line of fs.readFileSync("/tmp/wp/fo36/wherecloth.ad2d9f1e.txt", "utf8").split("\n")) {
  const m = /^WHERECLOTH (\S+) (\d+): .*THE THING MOVED by the sum's \d+ mm at \d+ deg: the cloth [^;]+; by the sum's (\d+) mm at (\d+) deg: ([\d.]+) mm off.*?the 20 points nearest the wrist moved by the wrist's step to ([\d.]+) mm/.exec(line);
  if (m) REC.set(`${m[1]} ${m[2]}`, { d14: Number(m[3]), a14: Number(m[4]), way: Number(m[5]), hem: Number(m[6]) });
}
if (REC.size !== 41) throw new Error(`the record gives ${REC.size} starts, not 41`);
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
  console.log(`SOUND cloth read (the part cuff, the main draw, rough tier): ${SIDE} ${c.points.length} points in ${c.tris.length / 3} faces; the least way to ${GLASS}'s outline by faces split to under ${mm(FINE_M / 2)} mm across; the tool's own wrist moved along the line from the glass through the thing's place every 1 mm to the sum's distance, the hand's turn kept, the wrists before moved alike`);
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
  let starts = 0; let held = 0;
  type Row = { order: string; turn: number; cuffStep: number; cuffTurn: number; endStep: number; endTurn: number; end0: number; end1: number; endMove: number; cuffNear: number; cuffFar: number };
  const rows: Row[] = [];
  for (const [order, count] of ORDERS) {
    for (const seed of SEEDS) {
      starts++;
      const rec = REC.get(`${order} ${seed}`);
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`SOUND ${order} ${seed}: NOT SERVED`); continue; }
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
      if (!rec) { console.log(`SOUND ${order} ${seed}: not among the 41 of the record; not reckoned`); continue; }
      const g = tablePort.all(world).find((o) => o.id === GLASS);
      if (!g) throw new Error(`${order} ${seed}: ${GLASS} is gone`);
      const o: Thing = { id: g.id, x: g.p[0], z: g.p[2], radius: g.radius, top: g.p[1] + g.halfHeight, bottom: g.p[1] - g.halfHeight };
      const lean = headLean(world);
      const gp = builtHandPose(world, SIDE);
      const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
      const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[SIDE], lean } : a[SIDE]));
      const a = (rec.a14 * Math.PI) / 180;
      const d: Vec3 = [u[0] * Math.cos(a) + u[2] * Math.sin(a), 0, u[2] * Math.cos(a) - u[0] * Math.sin(a)];
      const by: Vec3 = [d[0] * rec.d14 / 1000, 0, d[2] * rec.d14 / 1000];
      const up = (w: ArmPose): ArmPose => ({ ...w, p: [w.p[0] + by[0], w.p[1] + by[1], w.p[2] + by[2]] });
      const w0: Vec3 = [wrist.p[0], wrist.p[1], wrist.p[2]];
      const wrist1 = up(wrist);
      const w1: Vec3 = [wrist1.p[0], wrist1.p[1], wrist1.p[2]];
      const frame = (w: ArmPose): Quat => qMul(w.q as Quat, aimAlong(w.q as Quat, sub(elbowFor(SIDE, w, config).elbow, w.p as Vec3)));
      const R = qMul(frame(wrist1), qConj(frame(wrist)));
      const turn = 2 * Math.acos(Math.min(1, Math.abs(R[3])));
      // the grasp
      wayAt(o, world, wrist, before, [0, 0, 0], false);
      const P0 = Float64Array.from(P);
      const far = (k: number): number => (P0[k * 3]! - w0[0]) ** 2 + (P0[k * 3 + 1]! - w0[1]) ** 2 + (P0[k * 3 + 2]! - w0[2]) ** 2;
      const idx = [...c.points.keys()].sort((x, y) => far(x) - far(y));
      const cuff = idx.slice(0, 20); const end = idx.slice(-20);
      const meanOf = (A: Float64Array, ks: number[]): Vec3 => { const m: Vec3 = [0, 0, 0]; for (const k of ks) { m[0] += A[k * 3]! / ks.length; m[1] += A[k * 3 + 1]! / ks.length; m[2] += A[k * 3 + 2]! / ks.length; } return m; };
      const e0 = armEnd(SIDE, wrist, config, 24, SLEEVE.endM, before).middle;
      const end0 = sub(meanOf(P0, end), e0);
      // the moved pose
      const way = wayAt(o, world, wrist, before, by, false).way;
      const missOf = (ks: number[], turned: boolean): number => Math.max(...ks.map((k) => {
        const from: Vec3 = [P0[k * 3]! - w0[0], P0[k * 3 + 1]! - w0[1], P0[k * 3 + 2]! - w0[2]];
        const to = turned ? rot(R, from) : from;
        return Math.hypot(P[k * 3]! - w1[0] - to[0], P[k * 3 + 1]! - w1[1] - to[1], P[k * 3 + 2]! - w1[2] - to[2]);
      }));
      const e1 = armEnd(SIDE, wrist1, config, 24, SLEEVE.endM, before.map(up)).middle;
      const end1 = sub(meanOf(P, end), e1);
      const row: Row = { order, turn, cuffStep: missOf(cuff, false), cuffTurn: missOf(cuff, true), endStep: missOf(end, false), endTurn: missOf(end, true), end0: len(end0), end1: len(end1), endMove: len(sub(rot(qConj(R), end1), end0)), cuffNear: Math.sqrt(far(cuff[0]!)), cuffFar: Math.sqrt(far(cuff[19]!)) };
      rows.push(row);
      if (Math.abs(way * 1000 - rec.way) <= 0.01 && Math.abs(row.cuffStep * 1000 - rec.hem) <= 0.01) held++;
      console.log(`SOUND ${order} ${seed}: the wrist moved ${rec.d14} mm at ${rec.a14} deg; the cloth's way to ${GLASS} there ${mm(way)} mm (the record ${rec.way.toFixed(2)}); the sleeve's own turn between the poses ${((turn * 180) / Math.PI).toFixed(2)} deg; THE CUFF (20 points ${mm(row.cuffNear)} to ${mm(row.cuffFar)} mm from the wrist's point): off the wrist's step alone by up to ${mm(row.cuffStep)} mm (the record ${rec.hem.toFixed(2)}), off the step and the sleeve's turn by up to ${mm(row.cuffTurn)} mm; THE END (the 20 farthest points): off the step alone by up to ${mm(row.endStep)} mm, off the step and the turn by up to ${mm(row.endTurn)} mm; their mean ${mm(row.end0)} mm from armEnd's middle at the grasp and ${mm(row.end1)} mm at the moved pose, the offset changed in the sleeve's own frame by ${mm(row.endMove)} mm`);
    }
  }
  if (starts !== 50 || rows.length !== 41 || held !== 41) throw new Error(`THE CONTROL FAILED: ${starts} starts, ${rows.length} reckoned, the record's way and cuff miss held in ${held}`);
  console.log(`SOUND CONTROL: 50 starts, 41 reckoned; the cloth's way at the moved pose and the cuff's miss against the step alone are the record's to 0.01 mm in 41 of 41; ${rows.length * 2} poses`);
  const rng = (a: number[], d = 2): string => (a.length ? `${Math.min(...a).toFixed(d)} to ${Math.max(...a).toFixed(d)}` : "-");
  const k = (a: number[]): number[] => a.map((x) => x * 1000);
  for (const name of [...ORDERS.map((x) => x[0]), "ALL"]) {
    const rs = rows.filter((r) => name === "ALL" || r.order === name);
    console.log(`SOUND TOTAL ${name}: ${rs.length} starts; the sleeve's own turn ${rng(rs.map((r) => (r.turn * 180) / Math.PI))} deg; the cuff off the step alone ${rng(k(rs.map((r) => r.cuffStep)))} mm, off the step and the turn ${rng(k(rs.map((r) => r.cuffTurn)))} mm (under 0.5 mm in ${rs.filter((r) => r.cuffTurn < 0.0005).length}, under 1 mm in ${rs.filter((r) => r.cuffTurn < 0.001).length}); the end off the step alone ${rng(k(rs.map((r) => r.endStep)))} mm, off the step and the turn ${rng(k(rs.map((r) => r.endTurn)))} mm (under 0.5 mm in ${rs.filter((r) => r.endTurn < 0.0005).length}); the end's mean from armEnd's middle ${rng(k(rs.map((r) => r.end0)))} mm at the grasp, ${rng(k(rs.map((r) => r.end1)))} mm at the moved pose, changed by ${rng(k(rs.map((r) => r.endMove)))} mm (under 0.5 mm in ${rs.filter((r) => r.endMove < 0.0005).length})`);
  }
};
void main();
