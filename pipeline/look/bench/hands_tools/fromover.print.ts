// The hands' builder's print for the from-over trial (B6341, 3). Read-only; lies in /tmp, laid nowhere.
//   npx tsx /tmp/wp/fo2/fromover.print.ts > /tmp/wp/fo2/fromover.<tree>.txt
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { clearances, skinDepth, thumbFromSeat, underFelt } from "/home/user/workspace/VR-Poker/src/hands/bench";
import type { FakeTable } from "/home/user/workspace/VR-Poker/src/hands/fake-table";
import { add, rot } from "/home/user/workspace/VR-Poker/src/hands/math";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { moreOf } from "/home/user/workspace/VR-Poker/src/hands/system";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const checks = config.hands.checks;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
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
const one = (name: string, order: string, count: number, hand: HandSide, seed: number, setAt: [number, number] | null): void => {
  const s = sums.get(name) ?? { starts: 0, held: 0, over: 0, askedMoved: 0, othersMoved: 0, under14: 0, under0: 0, checksOut: 0 };
  sums.set(name, s);
  s.starts++;
  const b = begin(order, count, seed);
  if (b.id === null) { console.log(`TAKE ${name} ${seed}: NOT SERVED`); return; }
  const id = b.id; const world = b.world;
  const th = world.things.list.find((x) => x.id === id)!;
  if (setAt) { th.p[0] = setAt[0]; th.p[2] = setAt[1]; for (let i = 0; i < hz; i++) b.night.engine.step(1); }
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
for (const [order, count] of ORDERS) for (const hand of ["right", "left"] as HandSide[]) for (const seed of SEEDS) one(`${order} ${hand}`, order, count, hand, seed, null);
for (const seed of SEEDS) one("flare left set at (240, 160)", "flare", 1, "left", seed, [0.24, 0.16]);
for (const [name, s] of sums)
  console.log(`SUM ${name}: ${s.starts} starts; held ${s.held}; from over ${s.over}; the asked thing moved before its hold in ${s.askedMoved}; the bottle, glass.You or the order's other things moved in ${s.othersMoved}; least clearance under 14 mm in ${s.under14}, under 0 mm in ${s.under0}; a tick outside hands.checks in ${s.checksOut}`);
