// The hands builder (the lead's B6375, 4): the sums of places set against a measure by sample. For each sampled
// place of /tmp/wp/fo3/samples.json: the order is served in a night (seed 1987, night.later), its things are then
// put at the listed place and turn by a write to the world (memberStep and landingQ of the table, read only), the
// world steps one second, the sum is read for the asked thing as it lies (the functions of places14.ts), and the
// take is played and read (the function of fromover.print.ts). Read-only; no src line changed.
//   npx tsx /tmp/wp/fo5/inputs36.print.ts > /tmp/wp/fo5/inputs36.<tree>.txt
// THIS FILE (inputs36.print.ts: the same for each of the 36 samples of samples.json, one line each, with what lies
// under the asked thing in plan) plays no take and reads no sum. It prints what the sum of places14.ts reads of the
// asked thing and of the other things, as served at place 1 and one second after the write of sample.print.ts,
// for the bottle rocket at the tip list place 5 and the first die at the tip list place 5 (seed 1987).
import { readFileSync } from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { FiveFingers, HandSide, Inputs, InputSource, Pose, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { clearances, skinDepth, thumbFromSeat, underFelt } from "/home/user/workspace/VR-Poker/src/hands/bench";
import type { FakeTable } from "/home/user/workspace/VR-Poker/src/hands/fake-table";
import { add, clamp01, cross, dist, lerp, lerp3, norm, qSlerp, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { graspPose, restPose, type HandPose } from "/home/user/workspace/VR-Poker/src/hands/poses";
import type { ThingShape } from "/home/user/workspace/VR-Poker/src/hands/port";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";
import { memberStep } from "/home/user/workspace/VR-Poker/src/scenes/table/bought";
import { kindOf } from "/home/user/workspace/VR-Poker/src/scenes/table/kinds";
import { landingQ } from "/home/user/workspace/VR-Poker/src/scenes/table/landing";
const hz = config.clock.tickHz;
const checks = config.hands.checks;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const fake = { port: tablePort } as unknown as FakeTable;
const mm = (v: number): string => (v * 1000).toFixed(2);

const solidRead = (world: World, hand: HandSide, skip: (id: string, kind: string) => boolean): { clear: number; against: string } => {
  const h = world.hands[hand];
  const pose = h.wrist;
  const points = handPoints(hand, pose, h.pinch, h.curl);
  const balls: { c: Vec3; r: number }[] = [
    { c: pose.p, r: HAND.wristRadius },
    { c: add(pose.p, rot(pose.q, HAND.palmCollider)), r: HAND.palmRadius },
    ...points.tips.map((c) => ({ c, r: HAND.tipRadius })),
    ...points.knuckles.map((c) => ({ c, r: HAND.knuckleRadius })),
    ...(hand === "left" ? HAND.watchColliders.map((w) => ({ c: add(pose.p, rot(pose.q, w.at)), r: w.r })) : []),
  ];
  let clear = Infinity;
  let against = "nothing";
  for (const o of tablePort.all(world)) {
    if (o.flat || o.where !== "table" || skip(o.id, o.kind)) continue;
    const top = o.p[1] + o.halfHeight;
    for (const b of balls) {
      const across = Math.max(0, Math.hypot(b.c[0] - o.p[0], b.c[2] - o.p[2]) - o.radius);
      const d = Math.hypot(across, Math.max(0, b.c[1] - top)) - b.r;
      if (d < clear) { clear = d; against = o.id; }
    }
  }
  return { clear, against };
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

interface Sum { starts: number; held: number; over: number; askedMoved: number; othersMoved: number; under14: number; under0: number; checksOut: number }
const sums = new Map<string, Sum>();
const one = (name: string, order: string, count: number, hand: HandSide, seed: number, setAt: { x: number; z: number; turn: number; says: string }): void => {
  const s = sums.get(name) ?? { starts: 0, held: 0, over: 0, askedMoved: 0, othersMoved: 0, under14: 0, under0: 0, checksOut: 0 };
  sums.set(name, s);
  s.starts++;
  const b = begin(order, count, seed);
  if (b.id === null) { console.log(`TAKE ${name} ${seed}: NOT SERVED`); return; }
  const id = b.id; const world = b.world;
  const th = world.things.list.find((x) => x.id === id)!;
  {
    const yaw = (setAt.turn * Math.PI) / 180;
    for (const t of world.things.list) {
      if (!t.id.startsWith("bought") || t.data.item !== order) continue;
      const step = memberStep(order, Number(t.data.orderN), yaw);
      t.p[0] = setAt.x + step[0]; t.p[2] = setAt.z + step[1]; t.q = landingQ(yaw); t.v = [0, 0, 0]; t.w = [0, 0, 0];
    }
    const want: [number, number] = [th.p[0], th.p[2]];
    for (let i = 0; i < hz; i++) b.night.engine.step(1);
    const shape = tablePort.shape(world, id)!;
    const sum = place(world, shape, hand, th.p[0], th.p[2]);
    console.log(`AT ${name}: ${setAt.says}; the asked thing ${id} lies at (${th.p[0].toFixed(4)}, ${th.p[2].toFixed(4)}), off its listed place by ${mm(Math.hypot(th.p[0] - want[0], th.p[2] - want[1]))} mm after one second, asleep ${th.asleep}; ` +
      `the sum for it as it lies: ${sum.clear === 9 ? "CLEAR" : "NOT CLEAR"} (clear in ${sum.clear} of 9 draws), least ${(sum.worst.clear * 1000).toFixed(1)} mm against ${sum.worst.against} on ${sum.worst.leg}`);
  }
  const kind = th.kind;
  const at0: Vec3 = [th.p[0], th.p[1], th.p[2]];
  const lay = new Map<string, Vec3>();
  for (const t of world.things.list) if (t.id !== id && !t.id.startsWith("stack.")) lay.set(t.id, [t.p[0], t.p[1], t.p[2]]);
  const far = new Map<string, number>();
  b.hands.add([{ do: "take", hand, thing: id }]);
  let holdTick = -1; let askedFar = 0; let way = "?";
  let least = { clear: Infinity, against: "nothing", tick: 0 };
  let leastOwn = { clear: Infinity, against: "nothing", tick: 0 };
  const seen = { deepest: -Infinity, thumb: 0, blendTicks: 0, grabbedAt: -1, hands: Infinity, head: Infinity, under: -Infinity };
  const check = (): void => {
    const h = world.hands[hand];
    if (h.holds !== null) {
      if (seen.grabbedAt < 0) seen.grabbedAt = world.tick;
      if (h.gripBlend < 1) seen.blendTicks = world.tick - seen.grabbedAt + 1;
      seen.deepest = Math.max(seen.deepest, skinDepth(world, hand, fake));
      const t = thumbFromSeat(world, hand, fake);
      if (t !== null) seen.thumb = Math.max(seen.thumb, t);
    }
    const c = clearances(world);
    seen.hands = Math.min(seen.hands, c.hands); seen.head = Math.min(seen.head, c.head);
    seen.under = Math.max(seen.under, underFelt(world, fake));
  };
  let i = 1;
  for (; i <= AFTER_TICKS && holdTick < 0; i++) {
    b.night.engine.step(1);
    if (i === 1) {
      const phases = (b.hands.save() as { s: { phases: { ticks: number; holds?: string | null }[] } }).s.phases ?? [];
      const holder = phases.findIndex((p) => p.holds === id);
      way = holder === 4 ? "from over" : holder === 3 ? "level" : `phases ${holder}`;
    }
    check();
    if (world.hands[hand].holds === id) { holdTick = i; break; }
    askedFar = Math.max(askedFar, Math.hypot(th.p[0] - at0[0], th.p[1] - at0[1], th.p[2] - at0[2]));
    for (const t of world.things.list) {
      const at = lay.get(t.id);
      if (!at) continue;
      const d = Math.hypot(t.p[0] - at[0], t.p[1] - at[1], t.p[2] - at[2]);
      if (d > (far.get(t.id) ?? 0)) far.set(t.id, d);
    }
    const r = solidRead(world, hand, (o, k) => o === id || (o.startsWith("bought") && k === kind));
    if (r.clear < least.clear) least = { ...r, tick: i };
    const own = solidRead(world, hand, (o, k) => o === id || !(o.startsWith("bought") && k === kind));
    if (own.clear < leastOwn.clear) leastOwn = { ...own, tick: i };
  }
  // the checks while the take plays out and the thing is held
  for (let k = 0; k < 2 * hz && holdTick >= 0; k++) { b.night.engine.step(1); check(); }
  const bottle = [...far].filter(([k]) => world.things.list.find((t) => t.id === k)?.kind === "whiskey_bottle").reduce((m, [, d]) => Math.max(m, d), 0);
  const glass = far.get("glass.You") ?? 0;
  const own = [...far].filter(([k]) => k.startsWith("bought")).reduce((m, [, d]) => Math.max(m, d), 0);
  const rest = [...far].filter(([k]) => !k.startsWith("bought") && k !== "glass.You" && world.things.list.find((t) => t.id === k)?.kind !== "whiskey_bottle").sort((x, y) => y[1] - x[1])[0];
  const out: string[] = [];
  if (holdTick >= 0) {
    if (seen.deepest * 1000 > checks.skinDeepMm) out.push(`skin ${mm(seen.deepest)}`);
    if (seen.thumb * 1000 > checks.thumbSeatMm) out.push(`thumb ${mm(seen.thumb)}`);
    if (seen.blendTicks > Math.round(checks.blendInSeconds * hz)) out.push(`blend ${seen.blendTicks} ticks`);
  }
  if (seen.under * 1000 > 0.001) out.push(`under the felt ${mm(seen.under)}`);
  if (!(seen.hands > 0)) out.push(`hands ${mm(seen.hands)}`);
  if (!(seen.head > 0)) out.push(`head ${mm(seen.head)}`);
  if (holdTick >= 0) s.held++;
  if (way === "from over") s.over++;
  if (askedFar > 0.000005) s.askedMoved++;
  if (Math.max(bottle, glass, own) > 0.000005) s.othersMoved++;
  if (least.clear < 0.014) s.under14++;
  if (least.clear < 0) s.under0++;
  if (out.length) s.checksOut++;
  console.log(
    `TAKE ${name} ${seed}: ${id} kind ${kind} at (${at0.map((v) => v.toFixed(3)).join(", ")}); way ${way}; ${holdTick >= 0 ? `held on tick ${holdTick}` : `never held in ${i - 1} ticks`}; ` +
      `before the hold: the asked thing ${mm(askedFar)} mm, the bottle ${mm(bottle)} mm, glass.You ${mm(glass)} mm, the order's other things ${mm(own)} mm, the most of the rest ${rest ? `${rest[0]} ${mm(rest[1])}` : "none 0.00"} mm; ` +
      `least clearance ${mm(least.clear)} mm against ${least.against} on tick ${least.tick}; against the order's other things ${leastOwn.clear === Infinity ? "none" : `${mm(leastOwn.clear)} mm on tick ${leastOwn.tick}`}; ` +
      `checks: skin ${mm(Math.max(0, seen.deepest))}, thumb ${mm(seen.thumb)}, blend ${seen.blendTicks} ticks, hands ${mm(seen.hands)}, head ${mm(seen.head)}, under ${mm(seen.under)}; outside hands.checks: ${out.length ? out.join(", ") : "nothing"}`,
  );
};
const LINE = 0.014;
const ticksOf = (s: number) => Math.max(1, Math.round(s * hz));
const easeBoth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
const [lo, hi] = config.hands.motion.reachSecondsPerMetre as [number, number];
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
const samples = JSON.parse(readFileSync("/tmp/wp/fo3/samples.json", "utf8")) as { order: string; list: string; n: number; x: number; z: number; turn: number; hand: HandSide }[];
const COUNT: Record<string, number> = { flare: 1, quarters: 1, darts: 3, dice: 2, bottle_rocket: 1 };
let high = 0; let n = 0;
for (const sm of samples) {
  const b = begin(sm.order, COUNT[sm.order]!, 1987);
  const world = b.world; const id = b.id!;
  const th = world.things.list.find((t) => t.id === id)!;
  const y0 = th.p[1]; const s0 = tablePort.shape(world, id)!;
  const yaw = (sm.turn * Math.PI) / 180;
  for (const t of world.things.list) {
    if (!t.id.startsWith("bought") || t.data.item !== sm.order) continue;
    const step = memberStep(sm.order, Number(t.data.orderN), yaw);
    t.p[0] = sm.x / 1000 + step[0]; t.p[2] = sm.z / 1000 + step[1]; t.q = landingQ(yaw); t.v = [0, 0, 0]; t.w = [0, 0, 0];
  }
  for (let i = 0; i < hz; i++) b.night.engine.step(1);
  const s1 = tablePort.shape(world, id)!;
  // what lies under it in plan: the other things on the table whose round outline comes within the asked thing's
  // own outline (its long axis as a line, half its width about it)
  const size = kindOf(th.kind).size; const long = Math.max(size[0], size[2]) / 2; const wide = Math.min(size[0], size[2]) / 2;
  const ax = rot(th.q, size[0] >= size[2] ? [1, 0, 0] : [0, 0, 1]);
  const under: string[] = [];
  for (const o of tablePort.all(world)) {
    if (o.id === id || o.where !== "table") continue;
    const rel: [number, number] = [o.p[0] - th.p[0], o.p[2] - th.p[2]];
    const along = Math.max(-(long - wide), Math.min(long - wide, rel[0] * ax[0] + rel[1] * ax[2]));
    const gap = Math.hypot(rel[0] - along * ax[0], rel[1] - along * ax[2]) - wide - o.radius;
    if (gap < 0) under.push(`${o.id} (kind ${o.kind}, top ${mm(o.p[1] + o.halfHeight - 0.74)} mm over the felt, outlines lap ${mm(-gap)} mm)`);
  }
  const d = th.p[1] - y0; n++; if (Math.abs(d) > 0.001) high++;
  console.log(`PUT ${sm.order} ${sm.hand} ${sm.list} ${sm.n} (${sm.x}, ${sm.z}) turn ${sm.turn}: ${id} height as served ${mm(y0 - 0.74)} mm over the felt, one second after the write ${mm(th.p[1] - 0.74)} mm, differs ${mm(d)} mm; radius ${mm(s0.radius)} then ${mm(s1.radius)}, half height ${mm(s0.halfHeight)} then ${mm(s1.halfHeight)}; asleep ${th.asleep}; in plan it laps: ${under.join("; ") || "nothing"}`);
}
console.log(`PUT SUM: the asked thing's height one second after the write differs from as served by over 1 mm in ${high} of ${n} samples`);
