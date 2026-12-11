// The hands' builder (B6358, 4): every listed place, each hand, clear or not from over at 14 mm, and what stands in
// the way. BY SUM with the hands' own functions (graspPose, restPose, handPoints) in a night's world; no take is played.
//   npx tsx /tmp/wp/fo2/places14.ts > /tmp/wp/fo2/places14.txt
import { readFileSync } from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { FiveFingers, HandSide, Inputs, InputSource, Pose, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, clamp01, cross, dist, lerp, lerp3, norm, qSlerp, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { graspPose, restPose, type HandPose } from "/home/user/workspace/VR-Poker/src/hands/poses";
import type { ThingShape } from "/home/user/workspace/VR-Poker/src/hands/port";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";
const hz = config.clock.tickHz;
const LINE = 0.014;
const ticksOf = (s: number) => Math.max(1, Math.round(s * hz));
const easeBoth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
const [lo, hi] = config.hands.motion.reachSecondsPerMetre as [number, number];
const begin = (order: string, count: number) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: World): Inputs { const i = hands.at(tick, w); if (n === Math.round(hz / 2)) i.presses.push(`shop.buy:${order}`); n++; return i; } } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 40 * hz && id === null; i++) {
    night.engine.step(1);
    const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (got.length >= count && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
  }
  if (id === null) throw new Error(`${order} not served`);
  for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
  return { world, id };
};
interface Least { clear: number; against: string; leg: string }
const wayRead = (others: ThingShape[], hand: HandSide, from: HandPose, to: HandPose, ticks: number, lift: number, bow: Vec3, leg: string): Least => {
  let best: Least = { clear: Infinity, against: "nothing", leg };
  for (let i = 1; i <= ticks; i++) {
    const u = clamp01(i / ticks); const e = easeBoth(u); const arc = Math.sin(Math.PI * e); const f = easeBoth(clamp01(u * 1.5));
    const at: Pose = { p: add(lerp3(from.p, to.p, e), add([0, lift * arc, 0], scale(bow, arc))), q: qSlerp(from.q, to.q, e) };
    const points = handPoints(hand, at, lerp(from.pinch, to.pinch, f), from.curl.map((v, k) => lerp(v, to.curl[k]!, f)) as unknown as FiveFingers);
    const balls: { c: Vec3; r: number }[] = [
      { c: at.p, r: HAND.wristRadius }, { c: add(at.p, rot(at.q, HAND.palmCollider)), r: HAND.palmRadius },
      ...points.tips.map((c) => ({ c, r: HAND.tipRadius })), ...points.knuckles.map((c) => ({ c, r: HAND.knuckleRadius })),
      ...(hand === "left" ? HAND.watchColliders.map((w) => ({ c: add(at.p, rot(at.q, w.at)), r: w.r })) : []),
    ];
    for (const o of others) {
      const top = o.p[1] + o.halfHeight;
      for (const b of balls) {
        const d = Math.hypot(Math.max(0, Math.hypot(b.c[0] - o.p[0], b.c[2] - o.p[2]) - o.radius), Math.max(0, b.c[1] - top)) - b.r;
        if (d < best.clear) best = { clear: d, against: o.id, leg };
      }
    }
  }
  return best;
};
const LIFTS = [0.01, 0.02, 0.03, 0.045, 0.06, 0.08];
/** One place, one hand: over nine draws (lift 0.10, 0.14, 0.18; bow -0.08, 0, +0.08), how many read clear, and the least of the worst draw. */
const place = (world: World, shape: ThingShape, hand: HandSide, x: number, z: number): { clear: number; worst: Least } => {
  const at: ThingShape = { ...shape, p: [x, shape.p[1], z] };
  const others = tablePort.all(world).filter((o) => !o.flat && o.where === "table" && o.id !== shape.id && !(o.id.startsWith("bought") && o.kind === shape.kind));
  const from = restPose(hand, config);
  const pose = graspPose(hand, config, at);
  const over: HandPose = { ...pose, p: add(pose.p, [0, 2 * shape.halfHeight + 0.04, 0]) };
  const d = dist(from.p, over.p);
  const side = norm(cross(sub(over.p, from.p), [0, 1, 0]));
  const t1 = Math.max(ticksOf(0.28), ticksOf(d * (lo + hi) / 2));
  const dd = dist(over.p, pose.p);
  const t2 = Math.max(ticksOf(0.28), ticksOf(dd * (lo + hi) / 2));
  const down = wayRead(others, hand, over, pose, t2, 0.002, [0, 0, 0], "the way down");
  let clear = 0; let worst: Least = { clear: Infinity, against: "nothing", leg: "" };
  for (const k of [0.1, 0.14, 0.18]) for (const b of [-0.08, 0, 0.08]) {
    const lift = 0.02 + d * k; const bow = scale(side, d * b);
    let first = wayRead(others, hand, from, over, t1, lift, bow, "the first reach");
    if (first.clear < LINE) for (const more of LIFTS) { const r = wayRead(others, hand, from, over, t1, lift + more, bow, "the first reach"); if (r.clear >= LINE) { first = r; break; } }
    const least = first.clear < down.clear ? first : down;
    if (least.clear >= LINE) clear++;
    if (least.clear < worst.clear) worst = least;
  }
  return { clear, worst };
};
// the lists
const rows: { order: string; list: string; n: number; x: number; z: number; turn: number }[] = [];
let order = "";
for (const ln of readFileSync("/tmp/wp/go/table_paper.md", "utf8").split("\n")) {
  const h = /^### (\w+):/.exec(ln);
  if (h) { order = h[1]!; continue; }
  const m = /^\| (\d+) \| \((-?\d+), (-?\d+)\) (\d+) \|[^|]*\|[^|]*\| \((-?\d+), (-?\d+)\) (\d+) \|[^|]*\|[^|]*\| (\w+) \|/.exec(ln);
  if (m && order) {
    const n = Number(m[1]);
    rows.push({ order, list: "game", n, x: Number(m[2]), z: Number(m[3]), turn: Number(m[4]) });
    if (m[2] !== m[5] || m[3] !== m[6] || m[4] !== m[7]) rows.push({ order, list: "trial", n, x: Number(m[5]), z: Number(m[6]), turn: Number(m[7]) });
  }
}
const json = JSON.parse(readFileSync("/home/user/workspace/VR-Poker/src/scenes/table/serve-places.json", "utf8")) as { places: Record<string, number[][]> };
for (const o of ["dice", "bottle_rocket"]) (json.places[o] ?? []).forEach((p, i) => rows.push({ order: o, list: "tip", n: i + 1, x: Math.round(p[0]! * 1000), z: Math.round(p[1]! * 1000), turn: p[2]! }));
const COUNT: Record<string, number> = { flare: 1, quarters: 1, darts: 3, dice: 2, bottle_rocket: 1 };
const sums = new Map<string, { n: number; right: number[]; left: number[]; neither: number[] }>();
for (const o of ["flare", "quarters", "darts", "dice", "bottle_rocket"]) {
  const b = begin(o, COUNT[o]!);
  const shape = tablePort.shape(b.world, b.id)!;
  console.log(`ORDER ${o}: the thing ${b.id} kind ${shape.kind}, radius ${(shape.radius * 1000).toFixed(1)} mm, half height ${(shape.halfHeight * 1000).toFixed(1)} mm`);
  for (const r of rows.filter((x) => x.order === o)) {
    const mem = o === "darts" ? [-0.02, 0, 0.02] : [0];
    const key = `${o} ${r.list}`;
    const s = sums.get(key) ?? { n: 0, right: [], left: [], neither: [] };
    sums.set(key, s); s.n++;
    const ok: Record<string, boolean> = {};
    const says: string[] = [];
    for (const hand of ["right", "left"] as HandSide[]) {
      let clear = 9; let worst: Least = { clear: Infinity, against: "nothing", leg: "" }; let which = 0;
      for (const a of mem) {
        const T = (r.turn * Math.PI) / 180;
        const res = place(b.world, shape, hand, r.x / 1000 + a * Math.cos(T), r.z / 1000 - a * Math.sin(T));
        clear = Math.min(clear, res.clear);
        if (res.worst.clear < worst.clear) { worst = res.worst; which = a; }
      }
      ok[hand] = clear === 9;
      if (!ok[hand]) s[hand].push(r.n);
      says.push(`${hand} ${clear === 9 ? "CLEAR" : clear === 0 ? "NOT CLEAR" : `NOT CLEAR (clear in ${clear} of 9 draws)`}, least ${(worst.clear * 1000).toFixed(1)} mm against ${worst.against} on ${worst.leg}${o === "darts" ? `, the dart at ${Math.round(which * 1000)}` : ""}`);
    }
    if (!ok.right && !ok.left) s.neither.push(r.n);
    console.log(`PLACE ${o} ${r.list} ${r.n} (${r.x}, ${r.z}) ${r.turn}: ${says.join("; ")}`);
  }
}
for (const [k, s] of sums) console.log(`SUM ${k}: ${s.n} places; right not clear at ${s.right.join(", ") || "none"}; left not clear at ${s.left.join(", ") || "none"}; neither hand at ${s.neither.join(", ") || "none"}`);
