// The hands' builder: HOW NEAR the left arm's posed cloth stands to dice.0 (and to every other standing thing) on
// the 10 left-hand "dice" starts, beside the paper's arm sum by the ring's own widths on the same tick. Named as
// NEXT in the mail of 2:18 PM MT Dec 11: it puts a number under miss 4 of ARM_WIDTHS_READ.md (the 1,206 ticks the
// sum says "not clear" of dice.0 while the cloth is not inside it). Read only: a tool alone, no src line, nothing
// drawn, tree ad2d9f1e alone. The take, the cloth, the pose and the things are those of underclothleft.print.mts;
// the sum is that of armwide.print.ts (left ring 46.82, 49.27, 48.27, 53.33, 53.57, 53.68 mm at 40 to 240 mm on
// the line wrist to elbowFor's elbow; "not clear": under 14 mm).
// THE WAY: from a point of the cloth to a thing's outline (the table's port's upright round: radius, top,
// bottom), 0 inside; the least over the cloth's faces, each split in four again and again and dropped when no
// point of it can be nearer than the nearest found, to faces under 0.5 mm across (the true least is at most
// 0.5 mm less than printed). AGAINST THE NEAR THINGS ALONE, dice.0 and dice.1 (the lead's B6508 (3)): the first
// tool (kept as clothnear.first.mts) sampled every face every 1 mm against every standing thing and was stopped
// by me after 212 s with no start printed. The sum is still reckoned against every standing thing.
// THE CONTROLS (the tool stops otherwise and prints no recorded number anew): the cloth inside dice.0, sampled
// every 4 mm as on record, on the very ticks of underclothleft.ad2d9f1e.txt in 10 of 10 starts; and the ticks
// the sum says "not clear" of a thing the cloth is not inside equal to the record's count for the left "dice"
// starts by the ring's own widths (armwide.ad2d9f1e.txt: dice.0, on the left "dice" starts alone).
//   npx tsx /tmp/wp/fo30/clothnear.print.mts > /tmp/wp/fo30/clothnear.<tree>.txt
import fs from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { builtHandPose, headLean } from "/home/user/workspace/VR-Poker/src/hands/built";
import { HAND_PART, captureClayHandRest, poseClayHand, type ClayHandRig } from "/home/user/workspace/VR-Poker/src/hands/clay-pose";
import { add, norm, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { elbowFor, type ArmPose } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["dice", 2]];
const SIDE: HandSide = "left";
const STEP_M = 0.004;
const FINE_M = 0.001;
const BAR_M = 0.014;
const AT = [0.04, 0.08, 0.12, 0.16, 0.2, 0.24];
const RING = [0.04682, 0.04927, 0.04827, 0.05333, 0.05357, 0.05368];
const RECORD_TOO = 1206;
const NEAR = ["dice.0", "dice.1"];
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
type Was = { first: number; last: number; ticks: number };
const WAS = new Map<number, Was>();
for (const line of fs.readFileSync("/tmp/wp/fo22/underclothleft.ad2d9f1e.txt", "utf8").split("\n")) {
  const m = /^UNDERLEFT dice (\d+): .*dice\.0 on (\d+) ticks \((\d+) to (\d+)\)/.exec(line);
  if (m) WAS.set(Number(m[1]), { ticks: Number(m[2]), first: Number(m[3]), last: Number(m[4]) });
}
if (WAS.size !== 10) throw new Error(`the record gives ${WAS.size} runs, not 10`);
const far = (o: Thing, x: number, y: number, z: number): number => {
  const across = Math.max(0, Math.sqrt((x - o.x) ** 2 + (z - o.z) ** 2) - o.radius);
  const up = Math.max(0, y - o.top, o.bottom - y);
  return Math.sqrt(across * across + up * up);
};
type Per = { nearClear: number; farNot: number; nearNot: number; least: number };

const main = async (): Promise<void> => {
  const c = await load(SIDE);
  console.log(`CLOTHNEAR cloth read (the part cuff, the main draw, rough tier): ${SIDE} ${c.points.length} points in ${c.tris.length / 3} faces; the least way by faces split to under ${mm(FINE_M / 2)} mm across, against ${NEAR.join(" and ")} alone; inside as on record every ${mm(STEP_M)} mm`);
  const v = new THREE.Vector3();
  const P = c.pos;
  let starts = 0; let same = 0; let ticksAll = 0; let tooAll = 0; let poses = 0;
  let afterTicks = 0; let afterNear = 0; let afterFar = 0; let fineMore = 0;
  let beforeNot = 0; let beforeNotFar = 0;
  const lastWay: number[] = []; const afterLeast: number[] = []; const afterMost: number[] = []; const lastAlong: number[] = [];
  const per = new Map<string, Per>();
  for (const [order, count] of ORDERS) {
    for (const seed of SEEDS) {
      starts++;
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`CLOTHNEAR ${order} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      const was = WAS.get(seed)!;
      const bought = new Set(world.things.list.filter((x) => x.id.startsWith("bought")).map((x) => x.id));
      const at0 = new Map<string, Vec3>();
      for (const o of tablePort.all(world)) at0.set(o.id, [o.p[0], o.p[1], o.p[2]]);
      const moved = new Set<string>();
      b.hands.add([{ do: "take", hand: SIDE, thing: id }]);
      let holdTick = -1; let read = 0; let insFirst = -1; let insLast = -1; let insTicks = 0;
      let aTicks = 0; let aNear = 0; let aLeast = Infinity; let aMost = 0; let wayLast = NaN; let alongLast = NaN; let sumLast = NaN;
      let aNot = 0; let aNotFar = 0; let bNot = 0; let bNotFar = 0; let bNear = 0; let bLeastNot = Infinity;
      for (let i = 1; i <= AFTER_TICKS; i++) {
        b.night.engine.step(1);
        read++; ticksAll++;
        const all = tablePort.all(world);
        for (const [k, p0] of at0) {
          if (moved.has(k)) continue;
          const o = all.find((x) => x.id === k);
          if (!o || Math.hypot(o.p[0] - p0[0], o.p[1] - p0[1], o.p[2] - p0[2]) > 0.0001) moved.add(k);
        }
        const list: Thing[] = all
          .filter((o) => at0.has(o.id) && !moved.has(o.id) && !o.flat && o.where === "table" && !bought.has(o.id) && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id)
          .map((o) => ({ id: o.id, x: o.p[0], z: o.p[2], radius: o.radius, top: o.p[1] + o.halfHeight, bottom: o.p[1] - o.halfHeight }));
        const lean = headLean(world);
        const gp = builtHandPose(world, SIDE);
        const w = world.hands[SIDE].wrist;
        const wrist: ArmPose = lean ? { ...gp.wrist, lean } : gp.wrist;
        const before = b.night.wristsBefore().map((a): ArmPose => (lean ? { ...a[SIDE], lean } : a[SIDE]));
        poseClayHand(c.rig, SIDE, wrist, gp.pinch, gp.curl, gp.around, undefined, before);
        c.mesh.skeleton.update();
        poses++;
        for (let k = 0; k < c.points.length; k++) {
          c.mesh.getVertexPosition(c.points[k]!, v).applyMatrix4(c.mesh.matrixWorld);
          P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z;
        }
        const elbow = elbowFor(SIDE, { p: w.p as Vec3, q: w.q }, config).elbow;
        const dir = norm(sub(elbow, w.p as Vec3));
        const balls = AT.map((d, k) => ({ c: add(w.p as Vec3, scale(dir, d)), r: RING[k]! }));
        let tooNow = false;
        for (const o of list) {
          let sum = Infinity;
          for (const k of balls) sum = Math.min(sum, Math.hypot(Math.max(0, Math.hypot(k.c[0] - o.x, k.c[2] - o.z) - o.radius), Math.max(0, k.c[1] - o.top)) - k.r);
          const not = sum < BAR_M;
          const onRecord = o.id === "dice.0" && i >= was.first && i <= was.last;
          if (not && !onRecord) tooNow = true;
          if (!NEAR.includes(o.id)) continue;
          // the least way: the cloth's faces split in four again and again, a face dropped when no point of it can
          // be nearer than the nearest point found, to faces under 0.5 mm across
          let way = Infinity; let along = NaN;
          const stack: number[] = [];
          for (let t = 0; t < c.tris.length; t += 3) {
            const a = c.tris[t]! * 3; const bb = c.tris[t + 1]! * 3; const d = c.tris[t + 2]! * 3;
            stack.push(P[a]!, P[a + 1]!, P[a + 2]!, c.restZ[c.tris[t]!]!, P[bb]!, P[bb + 1]!, P[bb + 2]!, c.restZ[c.tris[t + 1]!]!, P[d]!, P[d + 1]!, P[d + 2]!, c.restZ[c.tris[t + 2]!]!);
          }
          while (stack.length) {
            const cr = stack.pop()!; const cz = stack.pop()!; const cy = stack.pop()!; const cx = stack.pop()!;
            const br = stack.pop()!; const bz = stack.pop()!; const by = stack.pop()!; const bx = stack.pop()!;
            const ar = stack.pop()!; const az = stack.pop()!; const ay = stack.pop()!; const ax = stack.pop()!;
            const mx = (ax + bx + cx) / 3; const my = (ay + by + cy) / 3; const mz = (az + bz + cz) / 3;
            const rr = Math.sqrt(Math.max((ax - mx) ** 2 + (ay - my) ** 2 + (az - mz) ** 2, (bx - mx) ** 2 + (by - my) ** 2 + (bz - mz) ** 2, (cx - mx) ** 2 + (cy - my) ** 2 + (cz - mz) ** 2));
            const f = far(o, mx, my, mz);
            if (f < way) { way = f; along = (ar + br + cr) / 3; }
            if (way === 0) break;
            if (f - rr >= way || rr < FINE_M / 2) continue;
            const abx = (ax + bx) / 2; const aby = (ay + by) / 2; const abz = (az + bz) / 2; const abr = (ar + br) / 2;
            const bcx = (bx + cx) / 2; const bcy = (by + cy) / 2; const bcz = (bz + cz) / 2; const bcr = (br + cr) / 2;
            const cax = (cx + ax) / 2; const cay = (cy + ay) / 2; const caz = (cz + az) / 2; const car = (cr + ar) / 2;
            stack.push(ax, ay, az, ar, abx, aby, abz, abr, cax, cay, caz, car);
            stack.push(abx, aby, abz, abr, bx, by, bz, br, bcx, bcy, bcz, bcr);
            stack.push(cax, cay, caz, car, bcx, bcy, bcz, bcr, cx, cy, cz, cr);
            stack.push(abx, aby, abz, abr, bcx, bcy, bcz, bcr, cax, cay, caz, car);
          }
          // inside, as on record: the faces sampled every 4 mm at the most (underclothleft.print.mts, its very lines)
          let cnt = 0;
          if (o.id === "dice.0") {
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
                }
              }
            }
          }
          const inside = o.id === "dice.0" && cnt > 0;
          let pr = per.get(o.id);
          if (!pr) { pr = { nearClear: 0, farNot: 0, nearNot: 0, least: Infinity }; per.set(o.id, pr); }
          pr.least = Math.min(pr.least, way);
          if (way < BAR_M && !not) pr.nearClear++;
          if (way >= BAR_M && not) pr.farNot++;
          if (way < BAR_M && not) pr.nearNot++;
          if (o.id !== "dice.0") continue;
          if (inside) { insTicks++; if (insFirst < 0) insFirst = i; insLast = i; }
          if (way === 0 && !inside) fineMore++;
          if (i > was.last) {
            aTicks++; if (way < BAR_M) aNear++; aLeast = Math.min(aLeast, way); aMost = Math.max(aMost, way); wayLast = way; alongLast = along; sumLast = sum;
            if (not) { aNot++; if (way >= BAR_M) aNotFar++; }
          } else if (i < was.first) {
            if (way < BAR_M) bNear++;
            if (not) { bNot++; bLeastNot = Math.min(bLeastNot, way); if (way >= BAR_M) bNotFar++; }
          }
        }
        if (tooNow) tooAll++;
        if (holdTick < 0 && world.hands[SIDE].holds === id) holdTick = i;
        if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
      }
      const ok = insTicks === was.ticks && insFirst === was.first && insLast === was.last;
      if (ok) same++;
      afterTicks += aTicks; afterNear += aNear; afterFar += aNotFar; beforeNot += bNot; beforeNotFar += bNotFar;
      lastWay.push(wayLast); afterLeast.push(aLeast); afterMost.push(aMost); lastAlong.push(alongLast);
      console.log(`CLOTHNEAR ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "never held"}; read ${read} ticks; the cloth inside dice.0 ${ok ? "on the ticks on record" : `NOT AS ON RECORD (${insTicks} ticks, ${insFirst} to ${insLast})`}; before its first tick inside: the cloth under ${mm(BAR_M)} mm from dice.0 on ${bNear} ticks, the sum not clear on ${bNot} (the cloth then ${bNot ? `${mm(bLeastNot)} mm off at the least` : "-"}; ${bNotFar} of them with the cloth ${mm(BAR_M)} mm off or more); after its last tick inside: ${aTicks} ticks, the cloth ${mm(aLeast)} to ${mm(aMost)} mm from dice.0, under ${mm(BAR_M)} mm on ${aNear}, the sum not clear on ${aNot} (${aNotFar} of them with the cloth ${mm(BAR_M)} mm off or more); on the last tick read the cloth ${mm(wayLast)} mm off, its nearest point ${mm(alongLast)} mm along the cloth at rest, the sum ${mm(sumLast)} mm`);
    }
  }
  if (same !== 10) throw new Error(`THE CONTROL FAILED: the cloth inside dice.0 as on record in ${same} of 10 starts`);
  if (tooAll !== RECORD_TOO) throw new Error(`THE CONTROL FAILED: the sum by the ring's widths says too much on ${tooAll} ticks, the record of armwide.ad2d9f1e.txt says ${RECORD_TOO}`);
  console.log(`CLOTHNEAR CONTROL: the cloth inside dice.0 on the ticks on record in 10 of 10 starts; the sum by the ring's own widths not clear of a thing the cloth is not inside on the record's count of ticks (dice.0, armwide.ad2d9f1e.txt); ${poses} poses, ${ticksAll} ticks`);
  const rng = (a: number[]): string => `${mm(Math.min(...a))} to ${mm(Math.max(...a))}`;
  console.log(`CLOTHNEAR TOTAL after the cloth's last tick inside dice.0: ${afterTicks} ticks in ${starts} starts; the cloth under ${mm(BAR_M)} mm from the die on ${afterNear} of them; its least way by start ${rng(afterLeast)} mm, its most ${rng(afterMost)} mm, on the last tick read ${rng(lastWay)} mm, the nearest point then ${rng(lastAlong)} mm along the cloth at rest; the sum not clear with the cloth ${mm(BAR_M)} mm off or more on ${afterFar} ticks; before the cloth's first tick inside the sum not clear on ${beforeNot} ticks, ${beforeNotFar} of them with the cloth ${mm(BAR_M)} mm off or more; ticks where the finer sampling finds the cloth inside and the record's does not: ${fineMore}`);
  for (const [k, p] of [...per.entries()].sort((a, b) => a[1].least - b[1].least)) console.log(`CLOTHNEAR THING ${k}: the cloth's least way ${mm(p.least)} mm; ticks with the cloth under ${mm(BAR_M)} mm and the sum not clear ${p.nearNot}; with the cloth under ${mm(BAR_M)} mm and the sum CLEAR ${p.nearClear}; with the cloth ${mm(BAR_M)} mm off or more and the sum NOT CLEAR ${p.farNot}`);
};
void main();
