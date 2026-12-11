// The hands' builder (B6399, 2): THE ASKED DART ALONE at the 15 listed places, each hand, clear or not from over at
// 14 mm. The sums of 11:15 (places14.ts) called a place by the WORST of the order's three darts; the take asks one:
// the first by id, which lies at the table's member 0 (bought.ts memberStep: 20 mm from the outline's middle, back
// along the place's turn). This reads that one dart only, with the same sum, line for line, as places14.ts.
// BY SUM with the hands' own functions in a night's world (night.later, seed 1987, the order served, nothing else
// bought); no take is played; no src line changed. The other two darts are NOT read again (no recorded number again).
//   npx tsx /tmp/wp/fo10/dart1.print.ts > /tmp/wp/fo10/dart1.ad2d9f1e.txt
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
// the list: the standing tree's own file, the darts' first 15
const json = JSON.parse(readFileSync("/home/user/workspace/VR-Poker/src/scenes/table/serve-places.json", "utf8")) as { places: Record<string, number[][]> };
const list = (json.places.darts ?? []).slice(0, 15);
const STEP = 0.012 + 0.008; // the dart's width and SERVE.besideM (bought.ts memberStep), member 0 of 3: a = -STEP
const b = begin("darts", 3);
const shape = tablePort.shape(b.world, b.id)!;
console.log(`DART1 the thing ${b.id} kind ${shape.kind}, radius ${(shape.radius * 1000).toFixed(1)} mm, half height ${(shape.halfHeight * 1000).toFixed(1)} mm; it lies at (${(shape.p[0] * 1000).toFixed(1)}, ${(shape.p[2] * 1000).toFixed(1)}) mm; places in the list ${(json.places.darts ?? []).length}, read ${list.length}`);
const not: Record<string, number[]> = { right: [], left: [] };
const part: Record<string, number[]> = { right: [], left: [] };
const neither: number[] = [];
list.forEach((p, i) => {
  const n = i + 1; const x = p[0]!; const z = p[1]!; const turn = p[2]!;
  const T = (turn * Math.PI) / 180;
  const ax = x - STEP * Math.cos(T); const az = z + STEP * Math.sin(T);
  const says: string[] = []; const ok: Record<string, boolean> = {};
  for (const hand of ["right", "left"] as HandSide[]) {
    const res = place(b.world, shape, hand, ax, az);
    ok[hand] = res.clear === 9;
    if (!ok[hand]) not[hand]!.push(n);
    if (res.clear > 0 && res.clear < 9) part[hand]!.push(n);
    says.push(`${hand} ${res.clear === 9 ? "CLEAR" : res.clear === 0 ? "NOT CLEAR" : `NOT CLEAR (clear in ${res.clear} of 9 draws)`}, least ${(res.worst.clear * 1000).toFixed(1)} mm against ${res.worst.against} on ${res.worst.leg}`);
  }
  if (!ok.right && !ok.left) neither.push(n);
  console.log(`DART1 PLACE ${n} (${Math.round(x * 1000)}, ${Math.round(z * 1000)}) ${turn}: the asked dart at (${(ax * 1000).toFixed(1)}, ${(az * 1000).toFixed(1)}): ${says.join("; ")}`);
});
console.log(`DART1 SUM: ${list.length} places; right not clear at ${not.right!.join(", ") || "none"}; left not clear at ${not.left!.join(", ") || "none"}; neither hand at ${neither.join(", ") || "none"}; between 0 and 9 draws: right at ${part.right!.join(", ") || "none"}, left at ${part.left!.join(", ") || "none"}`);
