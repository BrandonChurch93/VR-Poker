// A PRINT, NOT A ROW (the lead's B6297, 4): one count asked for the hands' builder, beside
// tests/shop.takemoves.print.ts. It is run by hand and judges nothing:
//   npx tsx tests/shop.reachend.print.ts > /tmp/reachend.txt
// (a tool stays in tests/ and no script goes into package.json: the lead's B2896). About 4 minutes.
//
// WHY. The START lines of tests/shop.takemoves.print.ts part the way out from the way down at the tick the wrist
// stands highest. The hands' builder means by a leg the source's own two phases of a from-over take
// (src/hands/sources/scripted.ts, take): the first reach, from where the hand is to the point over the thing, and
// the second, from that point straight down to the grasp. The first reach ends on a tick that is not the tick the
// wrist stands highest. Asked: how many of the reads under 0 on the way down lie before the first reach ends.
//
// THE STARTS: the same 900 as the other print, begun the same way (the lines of `begin` and `solidRead` are copies
// of that file's; if those change this print is stale).
//
// WHAT IS READ. On the first tick after the take is asked the script's own phases are read from its save(): the
// tick the first phase with a way (`to`) after the eyes' pause ends is THE FIRST REACH'S END. The take is FROM OVER
// where the phase after it has a way too, with a lift of 0.002 and no hold (the source's second reach); else the
// take has ONE REACH and the tick printed is that one reach's end. The hold's tick as the phases say it (the tick
// the phase that holds the thing begins) is printed against the tick the world's hand holds it: the control.
//
// THE COUNTS, by order and hand and in all, on the way down as the other print parts it (the tick after the
// wrist's highest to the hold):
// - the starts whose least clearance on the way down is under 0, and of them those whose least lies on a tick
//   at or before the first reach's end;
// - the starts with any tick under 0 on the way down, and of them those with such a tick at or before the first
//   reach's end, and those with one after it;
// - the ticks under 0 on the way down, and of them those at or before the first reach's end.
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { add, rot } from "../src/hands/math";
import { HAND, handPoints } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

const hz = config.clock.tickHz;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, ...Array.from({ length: 89 }, (_, i) => i + 1)];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const HANDS: HandSide[] = ["right", "left"];

/** A copy of solidClear of src/hands/sources/scripted.ts, on the world's own hand, that also names the thing. */
const solidRead = (world: World, hand: HandSide, but: string): { clear: number; against: string } => {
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
    if (o.flat || o.where !== "table" || o.id === but) continue;
    const top = o.p[1] + o.halfHeight;
    for (const b of balls) {
      const across = Math.max(0, Math.hypot(b.c[0] - o.p[0], b.c[2] - o.p[2]) - o.radius);
      const d = Math.hypot(across, Math.max(0, b.c[1] - top)) - b.r;
      if (d < clear) { clear = d; against = o.id; }
    }
  }
  return { clear, against };
};

/** The night to the tick the take would be asked: the order bought, served, every thing of it asleep, 2 s more. */
const begin = (order: string, count: number, seed: number) => {
  const night = startNight({ preset: "night.later", seed });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: World): Inputs {
      const i = hands.at(tick, w);
      if (n === Math.round(hz / 2)) i.presses.push(`shop.buy:${order}`);
      n++;
      return i;
    },
  } as unknown as InputSource);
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

interface PhaseRead { ticks: number; to?: unknown; lift?: number; holds?: string | null }
interface Sum {
  starts: number; held: number; fromOver: number; topBeforeEnd: number;
  leastUnder: number; leastUnderBefore: number;
  anyUnder: number; anyUnderBefore: number; anyUnderAfter: number;
  ticksUnder: number; ticksUnderBefore: number;
  holdSame: number; holdOther: Map<number, number>;
}
const newSum = (): Sum => ({ starts: 0, held: 0, fromOver: 0, topBeforeEnd: 0, leastUnder: 0, leastUnderBefore: 0, anyUnder: 0, anyUnderBefore: 0, anyUnderAfter: 0, ticksUnder: 0, ticksUnderBefore: 0, holdSame: 0, holdOther: new Map() });
const all = newSum();
const mm = (v: number): string => (v * 1000).toFixed(1);
const sumLine = (name: string, s: Sum): string =>
  `SUM ${name}: ${s.starts} starts; held ${s.held}; from over ${s.fromOver}, one reach ${s.starts - s.fromOver}; the wrist's highest tick before the first reach's end in ${s.topBeforeEnd}; ` +
  `the least on the way down under 0 in ${s.leastUnder} starts, of them at or before the first reach's end ${s.leastUnderBefore}, after it ${s.leastUnder - s.leastUnderBefore}; ` +
  `any tick under 0 on the way down in ${s.anyUnder} starts, of them with one at or before the first reach's end ${s.anyUnderBefore}, with one after it ${s.anyUnderAfter}; ` +
  `ticks under 0 on the way down ${s.ticksUnder}, of them at or before the first reach's end ${s.ticksUnderBefore}, after it ${s.ticksUnder - s.ticksUnderBefore}; ` +
  `THE CONTROL: the hold's tick by the phases is the world's in ${s.holdSame} of ${s.held} held${s.holdOther.size ? ` (the world's less the phases', ticks: ${[...s.holdOther].sort((x, y) => x[0] - y[0]).map(([k, n]) => `${k} in ${n}`).join(", ")})` : ""}`;

for (const [order, count] of ORDERS) {
  for (const hand of HANDS) {
    const line = newSum();
    for (const seed of SEEDS) {
      const b = begin(order, count, seed);
      line.starts++; all.starts++;
      if (b.id === null) { console.log(`REACH ${order} ${hand} ${seed}: NOT SERVED`); continue; }
      const id = b.id;
      const world = b.world;
      const ticks: { clear: number; against: string; wristY: number }[] = [];
      b.hands.add([{ do: "take", hand, thing: id }]);
      let holdTick = -1;
      let phases: PhaseRead[] = [];
      for (let i = 1; i <= AFTER_TICKS && holdTick < 0; i++) {
        b.night.engine.step(1);
        if (i === 1) phases = ((b.hands.save() as { s: { phases: PhaseRead[] } }).s.phases ?? []).map((p) => ({ ticks: p.ticks, to: p.to, lift: p.lift, holds: p.holds }));
        const r = solidRead(world, hand, id);
        ticks.push({ ...r, wristY: world.hands[hand].wrist.p[1] });
        if (world.hands[hand].holds === id) holdTick = i;
      }
      // The first reach: the first phase with a way after the first phase (the eyes' pause).
      let k = 1;
      while (k < phases.length && !phases[k]!.to) k++;
      const endOf = (j: number): number => phases.slice(0, j + 1).reduce((n, p) => n + p.ticks, 0);
      const reachEnd = k < phases.length ? endOf(k) : -1;
      const next = phases[k + 1];
      const over = !!next && !!next.to && next.lift === 0.002 && next.holds === undefined;
      const holder = phases.findIndex((p) => p.holds === id);
      const holdBy = holder >= 0 ? endOf(holder - 1) + 1 : -1;
      let top = 0;
      for (let i = 1; i < ticks.length; i++) if (ticks[i]!.wristY > ticks[top]!.wristY) top = i;
      let best = -1;
      let under = 0;
      let underBefore = 0;
      for (let i = top + 1; i < ticks.length; i++) {
        if (best < 0 || ticks[i]!.clear < ticks[best]!.clear) best = i;
        if (ticks[i]!.clear < 0) { under++; if (i + 1 <= reachEnd) underBefore++; }
      }
      const leastUnder = best >= 0 && ticks[best]!.clear < 0;
      for (const s of [line, all]) {
        if (holdTick >= 0) {
          s.held++;
          if (holdTick === holdBy) s.holdSame++; else s.holdOther.set(holdTick - holdBy, (s.holdOther.get(holdTick - holdBy) ?? 0) + 1);
        }
        if (over) s.fromOver++;
        if (top + 1 < reachEnd) s.topBeforeEnd++;
        if (leastUnder) { s.leastUnder++; if (best + 1 <= reachEnd) s.leastUnderBefore++; }
        if (under > 0) { s.anyUnder++; if (underBefore > 0) s.anyUnderBefore++; if (under > underBefore) s.anyUnderAfter++; }
        s.ticksUnder += under;
        s.ticksUnderBefore += underBefore;
      }
      console.log(
        `REACH ${order} ${hand} ${seed}: the phases at the asking, ticks: ${phases.map((p) => `${p.ticks}${p.to ? "w" : ""}${p.holds === id ? "h" : ""}`).join(" ")} (w a way, h the hold); ` +
          `${over ? "from over" : "one reach"}; the first reach ends on tick ${reachEnd}; the wrist's highest on tick ${top + 1}; ` +
          `${holdTick >= 0 ? `held on tick ${holdTick}` : `never held in ${ticks.length} ticks`}, by the phases on tick ${holdBy}; ` +
          `the way down (ticks ${top + 2} to ${ticks.length}): least ${best < 0 ? "no tick" : `${mm(ticks[best]!.clear)} mm against ${ticks[best]!.against} on tick ${best + 1}`}; ticks under 0: ${under}, at or before the first reach's end ${underBefore}, after it ${under - underBefore}`,
      );
    }
    console.log(sumLine(`${order} ${hand}`, line));
  }
}
console.log(sumLine("all", all));
