// The hands' builder: THE CLOTH AT THE MOVED PLACE, for the lead's B6530 (4), once. Read only: a tool alone, no
// src line, nothing built, nothing drawn, no place moved in the world; tree ad2d9f1e alone.
// The 50 right-hand starts at place 1 are played as before (the take, then 2 s). On the 41 of the sum's record,
// at the last tick (the hand standing at the grasp), the rough right cloth is posed in Node as the page poses it
// with THE TOOL'S OWN WRIST moved on the felt's plane along the line from glass.You's middle through the bought
// thing's place before the take, away from the glass, the hand's turn kept and the wrists before moved alike:
// the standing grasp as it would stand were the thing's place that much farther. The world is not changed.
//   (i)  at the sum's least distance to 0 mm and to 14 mm of that start (farther.ad2d9f1e.txt): the cloth's
//        least way to glass.You's outline (the port's upright round), 0 inside, by faces split in four to under
//        0.5 mm across (at most 0.5 mm over the true least);
//   and every 1 mm from 0 to the sum's distance to 14 mm: the least distance from which the cloth is out, and
//        14 mm off or more, and whether it comes in again farther;
//   (ii) the cloth as it stands at the grasp against glass.You's outline moved away the other way along the
//        line by the sum's (ii) distances to 0 mm and to 14 mm.
// THE CONTROL (the tool stops otherwise): at 0 mm the cloth is inside glass.You, sampled every 4 mm as on
// record, in 41 of 41.
//   npx tsx /tmp/wp/fo35/farcloth.print.mts > /tmp/wp/fo35/farcloth.<tree>.txt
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
// the sum's distances on record (farther.ad2d9f1e.txt), by start, in mm: (i) to 0 and to 14, (ii) to 0 and to 14
const SUM = new Map<string, [number, number, number, number]>();
for (const line of fs.readFileSync("/tmp/wp/fo33/farther.ad2d9f1e.txt", "utf8").split("\n")) {
  const m = /^FARTHER (\S+) (\d+): .*\(i\) the thing farther, the turn kept: to 0 mm ([\d.]+) mm, to 14 mm ([\d.]+) mm .*\(ii\) the glass away: to 0 mm ([\d.]+) mm, to 14 mm ([\d.]+) mm /.exec(line);
  if (m) SUM.set(`${m[1]} ${m[2]}`, [Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6])]);
}
if (SUM.size !== 41) throw new Error(`the sum's record gives ${SUM.size} starts, not 41`);

const main = async (): Promise<void> => {
  const c = await load(SIDE);
  console.log(`FARCLOTH cloth read (the part cuff, the main draw, rough tier): ${SIDE} ${c.points.length} points in ${c.tris.length / 3} faces; the least way to ${GLASS}'s outline by faces split to under ${mm(FINE_M / 2)} mm across; the tool's own wrist moved along the line from the glass through the thing's place every 1 mm to the sum's distance, the hand's turn kept, the wrists before moved alike`);
  const v = new THREE.Vector3();
  const P = c.pos;
  // the cloth's least way to the thing with the wrist and the wrists before moved by `by`
  const wayAt = (o: Thing, world: World, wrist: ArmPose, before: ArmPose[], by: Vec3, record: boolean): { way: number; inside: boolean } => {
    const gp = builtHandPose(world, SIDE);
    const up = (a: ArmPose): ArmPose => ({ ...a, p: [a.p[0] + by[0], a.p[1] + by[1], a.p[2] + by[2]] });
    poseClayHand(c.rig, SIDE, up(wrist), gp.pinch, gp.curl, gp.around, undefined, before.map(up));
    c.mesh.skeleton.update();
    for (let k = 0; k < c.points.length; k++) {
      c.mesh.getVertexPosition(c.points[k]!, v).applyMatrix4(c.mesh.matrixWorld);
      P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z;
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
  let starts = 0; let reckoned = 0; let insideAt0 = 0; let poses = 0;
  type Row = { order: string; at0: number; at14: number; out: number; bar: number; back: number; backBar: number; g0: number; g14: number; d0: number; d14: number };
  const rows: Row[] = [];
  for (const [order, count] of ORDERS) {
    for (const seed of SEEDS) {
      starts++;
      const sum = SUM.get(`${order} ${seed}`);
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`FARCLOTH ${order} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      const t0 = tablePort.all(world).find((o) => o.id === id);
      const g0 = tablePort.all(world).find((o) => o.id === GLASS);
      if (!t0 || !g0) throw new Error(`${order} ${seed}: the thing or ${GLASS} is not on the table`);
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
      if (!sum) { console.log(`FARCLOTH ${order} ${seed}: not among the 41 of the sum's record; not reckoned`); continue; }
      const g = tablePort.all(world).find((o) => o.id === GLASS);
      if (!g || Math.hypot(g.p[0] - g0.p[0], g.p[1] - g0.p[1], g.p[2] - g0.p[2]) > 0.0001) throw new Error(`${order} ${seed}: ${GLASS} moved or is gone`);
      reckoned++;
      const o: Thing = { id: g.id, x: g.p[0], z: g.p[2], radius: g.radius, top: g.p[1] + g.halfHeight, bottom: g.p[1] - g.halfHeight };
      const lean = headLean(world);
      const gp = builtHandPose(world, SIDE);
      const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
      const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[SIDE], lean } : a[SIDE]));
      const along = (d: number): Vec3 => [u[0] * d, 0, u[2] * d];
      const top = Math.ceil(sum[1]);
      const ways: number[] = [];
      for (let k = 0; k <= top; k++) {
        const r = wayAt(o, world, wrist, before, along(k * 0.001), k === 0);
        poses++;
        if (k === 0 && r.inside) insideAt0++;
        ways.push(r.way);
      }
      const at0 = wayAt(o, world, wrist, before, along(sum[0] / 1000), false).way;
      const at14 = wayAt(o, world, wrist, before, along(sum[1] / 1000), false).way;
      // (ii) the cloth as it stands, the glass's outline moved away
      const moved = (d: number): Thing => ({ ...o, x: o.x - u[0] * d, z: o.z - u[2] * d });
      const gl0 = wayAt(moved(sum[2] / 1000), world, wrist, before, [0, 0, 0], false).way;
      const gl14 = wayAt(moved(sum[3] / 1000), world, wrist, before, [0, 0, 0], false).way;
      poses += 4;
      const hOut = ways.findIndex((w) => w > 0);
      const hBar = ways.findIndex((w) => w >= BAR_M);
      const backIn = hOut >= 0 ? ways.slice(hOut).filter((w) => w === 0).length : 0;
      const backUnder = hBar >= 0 ? ways.slice(hBar).filter((w) => w < BAR_M).length : 0;
      rows.push({ order, at0, at14, out: hOut, bar: hBar, back: backIn, backBar: backUnder, g0: gl0, g14: gl14, d0: sum[0], d14: sum[1] });
      console.log(`FARCLOTH ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD"}; the last tick ${last}; at the grasp the cloth's way ${mm(ways[0]!)} mm; (i) the thing farther by the sum's ${sum[0].toFixed(1)} mm: the cloth ${at0 > 0 ? `OUT, ${mm(at0)} mm off` : "INSIDE"}; by the sum's ${sum[1].toFixed(1)} mm: the cloth ${at14 > 0 ? `${mm(at14)} mm off` : "INSIDE"}, ${at14 >= BAR_M ? "14 mm off or more" : "UNDER 14 mm"}; the cloth's own: out from ${hOut < 0 ? `NO distance to ${top}` : hOut} mm farther (inside again farther on ${backIn} steps), ${mm(BAR_M)} mm off or more from ${hBar < 0 ? `NO distance to ${top}` : hBar} mm (under it again farther on ${backUnder} steps); (ii) the glass away by the sum's ${sum[2].toFixed(1)} mm: the cloth ${gl0 > 0 ? `OUT, ${mm(gl0)} mm off` : "INSIDE"}; by the sum's ${sum[3].toFixed(1)} mm: ${gl14 > 0 ? `${mm(gl14)} mm off` : "INSIDE"}, ${gl14 >= BAR_M ? "14 mm off or more" : "UNDER 14 mm"}`);
    }
  }
  if (starts !== 50 || reckoned !== 41 || insideAt0 !== 41) throw new Error(`THE CONTROL FAILED: ${starts} starts, ${reckoned} reckoned, the cloth inside ${GLASS} at the standing grasp, sampled as on record, in ${insideAt0}`);
  console.log(`FARCLOTH CONTROL: 50 starts, 41 reckoned, the cloth inside ${GLASS} at the standing grasp (the last tick, sampled as on record) in 41 of 41; ${poses} poses`);
  const rng = (a: number[], d = 2): string => (a.length ? `${Math.min(...a).toFixed(d)} to ${Math.max(...a).toFixed(d)}` : "-");
  const k = (a: number[]): number[] => a.map((x) => x * 1000);
  for (const name of [...ORDERS.map((x) => x[0]), "ALL"]) {
    const rs = rows.filter((r) => name === "ALL" || r.order === name);
    const outs = rs.filter((r) => r.out >= 0); const bars = rs.filter((r) => r.bar >= 0);
    console.log(`FARCLOTH TOTAL ${name}: ${rs.length} starts; (i) at the sum's distance to 0 mm the cloth ${rng(k(rs.map((r) => r.at0)))} mm off: out in ${rs.filter((r) => r.at0 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.at0 >= BAR_M).length}; at the sum's distance to 14 mm ${rng(k(rs.map((r) => r.at14)))} mm off: out in ${rs.filter((r) => r.at14 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.at14 >= BAR_M).length}; the cloth's own: out from ${rng(outs.map((r) => r.out), 0)} mm farther in ${outs.length} (inside again farther in ${rs.filter((r) => r.back > 0).length}), the sum's distance the more by ${rng(outs.map((r) => r.d0 - r.out), 1)} mm; 14 mm off or more from ${rng(bars.map((r) => r.bar), 0)} mm in ${bars.length} (under again farther in ${rs.filter((r) => r.backBar > 0).length}), the sum's the more by ${rng(bars.map((r) => r.d14 - r.bar), 1)} mm; (ii) the glass away by the sum's distance to 0 mm: the cloth ${rng(k(rs.map((r) => r.g0)))} mm off, out in ${rs.filter((r) => r.g0 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.g0 >= BAR_M).length}; to 14 mm: ${rng(k(rs.map((r) => r.g14)))} mm off, out in ${rs.filter((r) => r.g14 > 0).length}, 14 mm off or more in ${rs.filter((r) => r.g14 >= BAR_M).length}`);
  }
};
void main();
