// The hands' builder: THE ELBOW'S ANSWER READ ON THE CLOTH, the lead's orders B6538 (5) and B6545 (4), Dec 11,
// run once. Read only: a tool alone, no src line, nothing built, nothing drawn, no place moved; tree ad2d9f1e.
// The 41 right-hand starts of the record, the last tick of the take, the wrist, the hand's turn and the thing's
// place kept. THE ELBOW ALONE MOVED: the sleeve is posed through poseClayHand's own `forearm` (clay-pose.ts 690:
// a forearm given is the whole sleeve's line, straight to its end), aimed with sleeve.ts aimAlong (copied word
// for word) along the wrist-to-elbow line of today SWUNG round the wrist's upright by the sum's angle (the rise
// kept), or LIFTED by the sum's angle in the upright plane through it, as elbow.print.ts reckons both.
// THE READ: the cloth's least way to glass.You's outline (inside: a sample inside at 4 mm, as on record):
//   at the sum's swing (the lesser way) to 0 mm and to 14 mm; at the sum's lift to 0 mm and, where one stands,
//   to 14 mm; and the cloth's OWN least swing each way, every 1 deg to 180 deg: out, and 14 mm off or more.
// THE CONTROLS (printed and counted; the tool does not stop on them, it stops only if the starts are not 50
// and 41):
//   E1 at the grasp, posed as the game poses it (no forearm given): the cloth inside, as on record, 41 of 41.
//   E2 the forearm GIVEN along today's own wrist-to-elbow line (swing 0): each cloth point where the game's
//      own pose puts it; the greatest miss printed, counted at 0.05 mm.
//   npx tsx /tmp/wp/fo41/elbowcloth.print.mts > /tmp/wp/fo41/elbowcloth.<tree>.txt
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Quat, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { builtHandPose, headLean } from "/home/user/workspace/VR-Poker/src/hands/built";
import { HAND_PART, captureClayHandRest, poseClayHand, type ClayHandRig } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { add, cross, dot, len, norm, qAxis, qConj, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { elbowFor, type ArmPose } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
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
// the elbow sum's record, by start, degrees (elbow.ad2d9f1e.txt)
type Rec = { out0: number; in0: number; out14: number; in14: number; lift0: number | null; lift14: number | null };
const REC = new Map<string, Rec>();
for (const l of fs.readFileSync("/tmp/wp/fo37/elbow.ad2d9f1e.txt", "utf8").split("\n")) {
  const m = /^ELBOW (\S+) (\d+): .*\(s\) the swing to 0 mm: out ([\d.]+) deg, in ([\d.]+) deg; to 14 mm: out ([\d.]+) deg, in ([\d.]+) deg; .*the lift on record ([\d.]+) deg and (NONE|([\d.]+) deg)/.exec(l);
  if (m) REC.set(`${m[1]} ${m[2]}`, { out0: Number(m[3]), in0: Number(m[4]), out14: Number(m[5]), in14: Number(m[6]), lift0: Number(m[7]), lift14: m[9] ? Number(m[9]) : null });
}
if (REC.size !== 41) throw new Error(`the elbow sum's record names ${REC.size} starts, not 41`);
const RAD = Math.PI / 180;
const dirAt = (az: number, el: number): Vec3 => [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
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
  console.log(`ELBOWCLOTH cloth read (the part cuff, the main draw, rough tier): ${SIDE} ${c.points.length} points in ${c.tris.length / 3} faces; the least way to ${GLASS}'s outline by faces split to under ${mm(FINE_M / 2)} mm across; the tool's own wrist moved along the line from the glass through the thing's place every 1 mm to the sum's distance, the hand's turn kept, the wrists before moved alike`);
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
  const UP: Vec3 = [0, 1, 0];
  const deg = (r: number): string => (r / RAD).toFixed(1);
  type Row = { order: string; sw0: number; sw14: number; way0: number; way14: number; liftWay0: number; liftWay14: number | null; ownOut: (number | null)[]; ownBar: (number | null)[]; e2: number };
  const rows: Row[] = [];
  let starts = 0; let e1 = 0; let e2 = 0; let poses = 0;
  for (const [order, count] of ORDERS) {
    for (const seed of SEEDS) {
      starts++;
      const key = `${order} ${seed}`;
      const rec = REC.get(key);
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`ELBOWCLOTH ${order} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      b.hands.add([{ do: "take", hand: SIDE, thing: id }]);
      let holdTick = -1;
      for (let i = 1; i <= AFTER_TICKS; i++) {
        b.night.engine.step(1);
        if (holdTick < 0 && world.hands[SIDE].holds === id) holdTick = i;
        if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
      }
      if (!rec) { console.log(`ELBOWCLOTH ${order} ${seed}: not among the 41 of the record; not reckoned`); continue; }
      const g = tablePort.all(world).find((o) => o.id === GLASS);
      if (!g) throw new Error(`${order} ${seed}: ${GLASS} is gone`);
      const o: Thing = { id: g.id, x: g.p[0], z: g.p[2], radius: g.radius, top: g.p[1] + g.halfHeight, bottom: g.p[1] - g.halfHeight };
      const lean = headLean(world);
      const gp = builtHandPose(world, SIDE);
      const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
      const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[SIDE], lean } : a[SIDE]));
      const read = (): { way: number; inside: boolean } => { poses++; return wayAt(o, world, wrist, before, [0, 0, 0], true, true); };
      const grab = (): void => {
        c.mesh.skeleton.update();
        for (let k = 0; k < c.points.length; k++) {
          c.mesh.getVertexPosition(c.points[k]!, v).applyMatrix4(c.mesh.matrixWorld);
          P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z;
        }
      };
      const along = (dir: Vec3): { way: number; inside: boolean } => {
        poseClayHand(c.rig, SIDE, wrist, gp.pinch, gp.curl, gp.around, { p: [0, 0, 0], q: aimAlong(wrist.q as Quat, dir) });
        grab();
        return read();
      };
      // E1: the game's own pose
      poseClayHand(c.rig, SIDE, wrist, gp.pinch, gp.curl, gp.around, undefined, before);
      grab();
      const P0 = Float64Array.from(P);
      const r0 = read();
      if (r0.inside && r0.way === 0) e1++;
      // E2: the forearm given along today's own line
      const a = norm(sub(elbowFor(SIDE, wrist, config).elbow, wrist.p as Vec3));
      const az = Math.atan2(a[0], a[2]); const el = Math.asin(a[1]);
      const rs = along(a);
      let miss = 0;
      for (let k = 0; k < c.points.length; k++) miss = Math.max(miss, Math.hypot(P[k * 3]! - P0[k * 3]!, P[k * 3 + 1]! - P0[k * 3 + 1]!, P[k * 3 + 2]! - P0[k * 3 + 2]!));
      if (miss <= 0.00005) e2++;
      // the sum's swing, the lesser way (out positive)
      const sw0 = (rec.out0 <= rec.in0 ? rec.out0 : -rec.in0) * RAD; const sw14 = (rec.out14 <= rec.in14 ? rec.out14 : -rec.in14) * RAD;
      const at0 = along(dirAt(az + sw0, el)); const at14 = along(dirAt(az + sw14, el));
      // the sum's lift
      const n = norm(sub(UP, scale(a, dot(UP, a))));
      const lifted = (t: number): { way: number; inside: boolean } => along(add(scale(a, Math.cos(t * RAD)), scale(n, Math.sin(t * RAD))));
      const l0 = lifted(rec.lift0!); const l14 = rec.lift14 === null ? null : lifted(rec.lift14);
      // the cloth's own least swing each way
      const ownOut: (number | null)[] = [null, null]; const ownBar: (number | null)[] = [null, null];
      for (const [i, sg] of [1, -1].entries()) {
        for (let k = 1; k <= 180; k++) {
          const r = along(dirAt(az + sg * k * RAD, el));
          if (ownOut[i] === null && r.way > 0) ownOut[i] = k;
          if (r.way >= BAR_M) { ownBar[i] = k; break; }
        }
      }
      rows.push({ order, sw0, sw14, way0: at0.way, way14: at14.way, liftWay0: l0.way, liftWay14: l14 ? l14.way : null, ownOut, ownBar, e2: miss });
      const W = (r: { way: number; inside: boolean }): string => (r.way > 0 ? `OUT, ${mm(r.way)} mm off${r.way >= BAR_M ? " (14 mm or more)" : " (UNDER 14 mm)"}` : "INSIDE");
      const N = (x: number | null): string => (x === null ? "NONE to 180 deg" : `${x} deg`);
      console.log(`ELBOWCLOTH ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD"}; E1 the game's own pose: ${r0.inside && r0.way === 0 ? "inside, as on record" : `NOT AS ON RECORD (${mm(r0.way)} mm)`}; E2 the forearm given along today's line: the greatest miss ${mm(miss)} mm, ${rs.way > 0 ? "OUT" : "inside"}; SWUNG by the sum's ${deg(sw0)} deg (out positive) to 0 mm: ${W(at0)}; by the sum's ${deg(sw14)} deg to 14 mm: ${W(at14)}; LIFTED by the sum's ${rec.lift0} deg to 0 mm: ${W(l0)}; to 14 mm: ${l14 ? `by ${rec.lift14} deg ${W(l14)}` : "the sum has NONE"}; THE CLOTH'S OWN least swing OUT (to the player's right): out of the glass at ${N(ownOut[0]!)}, 14 mm off at ${N(ownBar[0]!)}; IN (toward the table's middle): out at ${N(ownOut[1]!)}, 14 mm off at ${N(ownBar[1]!)}`);
    }
  }
  if (starts !== 50 || rows.length !== 41) throw new Error(`${starts} starts, ${rows.length} reckoned`);
  console.log(`ELBOWCLOTH CONTROL: 50 starts, 41 reckoned; E1 the game's own pose inside as on record in ${e1} of 41; E2 the forearm given along today's line puts each cloth point within 0.05 mm of the game's own pose in ${e2} of 41 (the greatest miss ${mm(Math.max(...rows.map((r) => r.e2)))} mm); ${poses} poses`);
  const rng = (xs: number[], d = 2): string => (xs.length ? `${Math.min(...xs).toFixed(d)} to ${Math.max(...xs).toFixed(d)}` : "-");
  const some = (xs: (number | null)[]): number[] => xs.filter((x): x is number => x !== null);
  for (const name of [...ORDERS.map((x) => x[0]), "ALL"]) {
    const rs = rows.filter((r) => name === "ALL" || r.order === name);
    const lesser = (r: Row, w: (number | null)[]): number | null => (w[0] === null ? w[1]! : w[1] === null ? w[0] : Math.min(w[0], w[1]));
    const l14 = rs.filter((r) => r.liftWay14 !== null);
    console.log(`ELBOWCLOTH TOTAL ${name}: ${rs.length} starts; AT THE SUM'S SWING to 0 mm (${rng(rs.map((r) => r.sw0 / RAD), 1)} deg, out positive): out in ${rs.filter((r) => r.way0 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.way0 >= BAR_M).length}, the cloth ${rng(rs.map((r) => r.way0 * 1000))} mm off; to 14 mm (${rng(rs.map((r) => r.sw14 / RAD), 1)} deg): out in ${rs.filter((r) => r.way14 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.way14 >= BAR_M).length}, the cloth ${rng(rs.map((r) => r.way14 * 1000))} mm off; AT THE SUM'S LIFT to 0 mm: out in ${rs.filter((r) => r.liftWay0 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.liftWay0 >= BAR_M).length}, the cloth ${rng(rs.map((r) => r.liftWay0 * 1000))} mm off; to 14 mm (${l14.length} starts have one): out in ${l14.filter((r) => r.liftWay14! > 0).length}, 14 mm off or more in ${l14.filter((r) => r.liftWay14! >= BAR_M).length}, the cloth ${rng(l14.map((r) => r.liftWay14! * 1000))} mm off; THE CLOTH'S OWN least swing: OUT (to his right) out of the glass at ${rng(some(rs.map((r) => r.ownOut[0]!)), 0)} deg (none in ${rs.filter((r) => r.ownOut[0] === null).length}), 14 mm off at ${rng(some(rs.map((r) => r.ownBar[0]!)), 0)} deg (none in ${rs.filter((r) => r.ownBar[0] === null).length}); IN (toward the middle) out at ${rng(some(rs.map((r) => r.ownOut[1]!)), 0)} deg (none in ${rs.filter((r) => r.ownOut[1] === null).length}), 14 mm off at ${rng(some(rs.map((r) => r.ownBar[1]!)), 0)} deg (none in ${rs.filter((r) => r.ownBar[1] === null).length}); the lesser way: out at ${rng(some(rs.map((r) => lesser(r, r.ownOut))), 0)} deg, 14 mm off at ${rng(some(rs.map((r) => lesser(r, r.ownBar))), 0)} deg`);
  }
};
void main();
