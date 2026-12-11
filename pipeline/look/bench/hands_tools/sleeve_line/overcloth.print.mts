// The hands' builder: THE CLOTH UNDER THE SUM of KEEP_OUT_BY_SUM.md (c). Named as NEXT in the mail of 2:37 PM MT
// Dec 11. Read only: a tool alone, no src line, nothing built, nothing drawn, no place moved; tree ad2d9f1e alone.
// The 50 right-hand starts at place 1 are played as before (the take, then 2 s). On the 41 of the sum's record, at
// the last tick (the hand standing at the grasp), the rough right cloth is posed in Node as the page poses it
// with THE TOOL'S OWN WRIST set straight over the standing grasp, every 1 mm from 0 to 160 mm, the hand's turn
// kept and the wrists before lifted alike (a hand standing at that height, not one passing through it), and once
// more at today's from-over height (twice the thing's half-height and 40 mm, scripted.ts line 397). The world is
// not changed: the pose is the tool's. At each height: the cloth's least way to glass.You's outline (the port's
// upright round), 0 inside, by faces split in four to under 0.5 mm across (at most 0.5 mm over the true least).
// Printed by start: the least height from which the cloth is out, and 14 mm off or more; whether it comes in
// again higher; the cloth's way at today's from-over height and at the sum's two heights (keepout.ad2d9f1e.txt).
// THE CONTROL (the tool stops otherwise): at the grasp (0 mm) the cloth is inside glass.You, sampled every 4 mm
// as on record, in 41 of 41.
//   npx tsx /tmp/wp/fo32/overcloth.print.mts > /tmp/wp/fo32/overcloth.<tree>.txt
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
const TOP_MM = 160;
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
// the sum's heights on record (keepout.ad2d9f1e.txt), by start: to 0 mm and to 14 mm, in mm
const SUM = new Map<string, [number, number]>();
for (const line of fs.readFileSync("/tmp/wp/fo31/keepout.ad2d9f1e.txt", "utf8").split("\n")) {
  const m = /^KEEPOUT (\S+) (\d+): .*to 0 mm: .*\(c\) ([\d.]+) mm over the grasp .*to 14\.00 mm: .*\(c\) ([\d.]+) mm \[/.exec(line);
  if (m) SUM.set(`${m[1]} ${m[2]}`, [Number(m[3]), Number(m[4])]);
}
if (SUM.size !== 41) throw new Error(`the sum's record gives ${SUM.size} starts, not 41`);

const main = async (): Promise<void> => {
  const c = await load(SIDE);
  console.log(`OVERCLOTH cloth read (the part cuff, the main draw, rough tier): ${SIDE} ${c.points.length} points in ${c.tris.length / 3} faces; the least way to ${GLASS}'s outline by faces split to under ${mm(FINE_M / 2)} mm across; the tool's own wrist set straight over the standing grasp every 1 mm to ${TOP_MM} mm, the hand's turn kept, the wrists before lifted alike`);
  const v = new THREE.Vector3();
  const P = c.pos;
  // the cloth's least way to the thing with the wrist and the wrists before lifted by h
  const wayAt = (o: Thing, world: World, wrist: ArmPose, before: ArmPose[], h: number, record: boolean): { way: number; inside: boolean } => {
    const gp = builtHandPose(world, SIDE);
    const up = (a: ArmPose): ArmPose => ({ ...a, p: [a.p[0], a.p[1] + h, a.p[2]] });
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
  const outH: number[] = []; const barH: number[] = []; const overWay: number[] = []; const at0Way: number[] = []; const at14Way: number[] = [];
  const outLessSum: number[] = []; const barLessSum: number[] = []; let back = 0; let backBar = 0; let never = 0; let neverBar = 0;
  for (const [order, count] of ORDERS) {
    for (const seed of SEEDS) {
      starts++;
      const sum = SUM.get(`${order} ${seed}`);
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`OVERCLOTH ${order} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      const half = tablePort.all(world).find((o) => o.id === id)?.halfHeight ?? NaN;
      const g0 = tablePort.all(world).find((o) => o.id === GLASS);
      b.hands.add([{ do: "take", hand: SIDE, thing: id }]);
      let holdTick = -1; let last = 0;
      for (let i = 1; i <= AFTER_TICKS; i++) {
        b.night.engine.step(1);
        last = i;
        if (holdTick < 0 && world.hands[SIDE].holds === id) holdTick = i;
        if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
      }
      if (!sum) { console.log(`OVERCLOTH ${order} ${seed}: not among the 41 of the sum's record; not reckoned`); continue; }
      const g = tablePort.all(world).find((o) => o.id === GLASS);
      if (!g || !g0 || Math.hypot(g.p[0] - g0.p[0], g.p[1] - g0.p[1], g.p[2] - g0.p[2]) > 0.0001) throw new Error(`${order} ${seed}: ${GLASS} moved or is gone`);
      reckoned++;
      const o: Thing = { id: g.id, x: g.p[0], z: g.p[2], radius: g.radius, top: g.p[1] + g.halfHeight, bottom: g.p[1] - g.halfHeight };
      const lean = headLean(world);
      const gp = builtHandPose(world, SIDE);
      const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
      const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[SIDE], lean } : a[SIDE]));
      const ways: number[] = [];
      for (let k = 0; k <= TOP_MM; k++) {
        const r = wayAt(o, world, wrist, before, k * 0.001, k === 0);
        poses++;
        if (k === 0 && r.inside) insideAt0++;
        ways.push(r.way);
      }
      const overAt = 2 * half + 0.04;
      const atOver = wayAt(o, world, wrist, before, overAt, false).way;
      poses++;
      const hOut = ways.findIndex((w) => w > 0);
      const hBar = ways.findIndex((w) => w >= BAR_M);
      const backIn = hOut >= 0 ? ways.slice(hOut).filter((w) => w === 0).length : 0;
      const backUnder = hBar >= 0 ? ways.slice(hBar).filter((w) => w < BAR_M).length : 0;
      if (hOut < 0) never++; else { outH.push(hOut); outLessSum.push(sum[0] - hOut); }
      if (hBar < 0) neverBar++; else { barH.push(hBar); barLessSum.push(sum[1] - hBar); }
      if (backIn) back++;
      if (backUnder) backBar++;
      overWay.push(atOver);
      const w0 = ways[Math.min(TOP_MM, Math.round(sum[0]))]!; const w14 = ways[Math.min(TOP_MM, Math.round(sum[1]))]!;
      at0Way.push(w0); at14Way.push(w14);
      console.log(`OVERCLOTH ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "NEVER HELD"}; the last tick ${last}; at the grasp the cloth's way ${mm(ways[0]!)} mm; out of ${GLASS} from ${hOut < 0 ? `NO height to ${TOP_MM}` : hOut} mm over the grasp (inside again higher on ${backIn} heights); ${mm(BAR_M)} mm off or more from ${hBar < 0 ? `NO height to ${TOP_MM}` : hBar} mm (under it again higher on ${backUnder} heights); at today's from-over height ${mm(overAt)} mm the cloth ${mm(atOver)} mm off; at the sum's height to 0 mm (${sum[0]} mm) the cloth ${mm(w0)} mm off; at the sum's height to 14 mm (${sum[1]} mm) the cloth ${mm(w14)} mm off; at ${TOP_MM} mm ${mm(ways[TOP_MM]!)} mm off`);
    }
  }
  if (starts !== 50 || reckoned !== 41 || insideAt0 !== 41) throw new Error(`THE CONTROL FAILED: ${starts} starts, ${reckoned} reckoned, the cloth inside ${GLASS} at the standing grasp, sampled as on record, in ${insideAt0}`);
  console.log(`OVERCLOTH CONTROL: 50 starts, 41 reckoned, the cloth inside ${GLASS} at the standing grasp (the last tick, sampled as on record) in 41 of 41; ${poses} poses`);
  const rng = (a: number[], d = 2): string => (a.length ? `${Math.min(...a).toFixed(d)} to ${Math.max(...a).toFixed(d)}` : "-");
  const k = (a: number[]): number[] => a.map((x) => x * 1000);
  console.log(`OVERCLOTH TOTAL: the cloth out of ${GLASS} from ${rng(outH, 0)} mm over the grasp (no height in ${never} starts; inside again higher in ${back} starts); ${mm(BAR_M)} mm off or more from ${rng(barH, 0)} mm (no height in ${neverBar}; under it again higher in ${backBar}); the sum's height to 0 mm less the cloth's own ${rng(outLessSum, 0)} mm (the sum the higher in ${outLessSum.filter((x) => x > 0).length}, the lower in ${outLessSum.filter((x) => x < 0).length}); the sum's height to 14 mm less the cloth's own ${rng(barLessSum, 0)} mm (the sum the higher in ${barLessSum.filter((x) => x > 0).length}, the lower in ${barLessSum.filter((x) => x < 0).length})`);
  console.log(`OVERCLOTH TOTAL at heights: at today's from-over height the cloth ${rng(k(overWay))} mm off: out in ${overWay.filter((w) => w > 0).length} of ${overWay.length}, ${mm(BAR_M)} mm off or more in ${overWay.filter((w) => w >= BAR_M).length}; at the sum's height to 0 mm ${rng(k(at0Way))} mm off: out in ${at0Way.filter((w) => w > 0).length}, ${mm(BAR_M)} mm or more in ${at0Way.filter((w) => w >= BAR_M).length}; at the sum's height to 14 mm ${rng(k(at14Way))} mm off: out in ${at14Way.filter((w) => w > 0).length}, ${mm(BAR_M)} mm or more in ${at14Way.filter((w) => w >= BAR_M).length}`);
};
void main();
