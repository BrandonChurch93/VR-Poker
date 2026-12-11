// A PRINT, NOT A ROW (the lead's B6274, 3 and 4 (b)): the fault's whole measure beside tests/shop.bottlestays.test.ts,
// and one line for each start for the hands' builder. It is run by hand and judges nothing:
//   npx tsx tests/shop.takemoves.print.ts > /tmp/takemoves.txt
// (a tool stays in tests/ and no script goes into package.json: the lead's B2896). About 9 minutes.
//
// THE STARTS: 900. Five bought orders (bottle_rocket, dice, darts, quarters, flare), seeds 1987 and 1 to 89, each
// hand of the made-up player, night.later, the order bought half a second in, the take of its first thing asked
// 2 s after every thing of the order lies asleep. The read goes from the asking to the tick of the hold; where the
// thing is never held, to 4.5 s after the asking.
//
// THE WHOLE MEASURE (WHOLE lines): every thing that is in the room at the asking, but the thing taken and the
// stacks (ids that begin "stack."), stays within 1 mm, flat, of where it lay at the asking. THE BAR, the lead's:
// 0 of 900 starts in which one does not. The 1 mm is the lead's own number for "moved from its place" (B6234 (3),
// (5)). Counted by thing; the other things of the same order are counted under one name.
//
// THE STACKS (STACKS lines): each order and seed is first run with NO take asked, for the same ticks. A stack that
// lies, on every tick of the read, where it lies on the same tick with no take asked is not moved by the hand. The
// print says in how many starts every stack does so, names each that does not, and lists the kinds of the game's
// happenings in the reads in which a stack leaves its place against those in which none does. And for each stack
// that leaves its place in a read: whether the game has said ante_paid for the stack's own seat (the second word
// of its id) at some tick of the night before the tick it first lies over 1 mm away, and how many ticks before.
//
// ONE LINE FOR EACH START (START lines), the lead's B6274 (4)(b), as the shop's builder reads its words:
// - the legs: the way out, from the asking to the tick the wrist stands highest; the way down, from the tick
//   after to the hold. Where the wrist never rises the way out is that one tick.
// - on each leg, the least clearance of the WORLD'S hand (its wrist, pinch and curl as the world holds them on the
//   tick, not the way read ahead) by a copy of the hands' own solidClear (src/hands/sources/scripted.ts), and the
//   thing it is against, with the tick. A copy, kept beside the lines it copies; if those lines change this print
//   is stale.
// - the player's own glass: its place and kind at the asking, and how far it lay from there at the most.
// - whether the thing is taken from over is the tree's own line (fromOver of scripted.ts) and is not read here:
//   the wrist's greatest height over its height at the asking is printed beside it, in mm.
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
const MOVED_M = 0.001;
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

interface Begun {
  night: ReturnType<typeof startNight>;
  world: World;
  hands: ReturnType<typeof scriptedHands>;
  /** The first thing of the order, by id; null where the order was not served. */
  id: string | null;
  /** The tick of the newest ante_paid of each seat, from the night's start to the asking; the read goes on writing it. */
  antes: Map<string, number>;
}
const anteSeen = (world: World, antes: Map<string, number>): void => {
  for (const e of world.game.happenings) if (e.kind === "ante_paid") antes.set(e.seat, world.tick);
};

/** The night to the tick the take would be asked: the order bought, served, every thing of it asleep, 2 s more. */
const begin = (order: string, count: number, seed: number): Begun => {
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
  const antes = new Map<string, number>();
  for (let i = 0; i < SERVE_TICKS && id === null; i++) {
    night.engine.step(1);
    anteSeen(world, antes);
    const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (got.length >= count && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
  }
  if (id !== null) for (let i = 0; i < 2 * hz; i++) { night.engine.step(1); anteSeen(world, antes); }
  return { night, world, hands, id, antes };
};

const stacksNow = (world: World): Map<string, [number, number]> => {
  const m = new Map<string, [number, number]>();
  for (const t of world.things.list) if (t.id.startsWith("stack.")) m.set(t.id, [t.p[0], t.p[2]]);
  return m;
};
const kindsNow = (world: World): string[] => world.game.happenings.map((e) => e.kind);
const mm = (v: number): string => (v * 1000).toFixed(1);

const whole = { starts: 0, notServed: 0, held: 0, withMoved: 0, stacksSame: 0, stacksDiffer: 0 };
const wholeBy = new Map<string, { n: number; most: number }>();
const kindsWith = new Map<string, number>();
const kindsWithout = new Map<string, number>();
let readsWith = 0;
let readsWithout = 0;
const anteGaps: number[] = [];
let stacksLeft = 0;
let stacksLeftNoAnte = 0;

for (const [order, count] of ORDERS) {
  const lineBy: Record<HandSide, Map<string, { n: number; most: number }>> = { left: new Map(), right: new Map() };
  const lineSum: Record<HandSide, { starts: number; held: number; withMoved: number; stacksDiffer: number }> = {
    left: { starts: 0, held: 0, withMoved: 0, stacksDiffer: 0 },
    right: { starts: 0, held: 0, withMoved: 0, stacksDiffer: 0 },
  };
  for (const seed of SEEDS) {
    // With no take asked: where every stack lies on each tick of the longest read.
    const twin = begin(order, count, seed);
    const twinStacks: Map<string, [number, number]>[] = [];
    if (twin.id !== null) for (let i = 1; i <= AFTER_TICKS; i++) { twin.night.engine.step(1); twinStacks.push(stacksNow(twin.world)); }
    for (const hand of HANDS) {
      whole.starts++;
      lineSum[hand].starts++;
      const b = begin(order, count, seed);
      if (b.id === null) { whole.notServed++; console.log(`START ${order} ${hand} ${seed}: NOT SERVED`); continue; }
      const id = b.id;
      const world = b.world;
      const lay = new Map<string, [number, number]>();
      for (const t of world.things.list) if (t.id !== id) lay.set(t.id, [t.p[0], t.p[2]]);
      const far = new Map<string, number>();
      const glass = world.things.list.find((t) => t.id === "glass.You");
      const glassAt: Vec3 | null = glass ? [glass.p[0], glass.p[1], glass.p[2]] : null;
      const wristAt = world.hands[hand].wrist.p[1];
      const ticks: { clear: number; against: string; wristY: number }[] = [];
      const kinds = new Set<string>();
      let stackDiffers: string | null = null;
      let stackLeft = false;
      b.hands.add([{ do: "take", hand, thing: id }]);
      let holdTick = -1;
      for (let i = 1; i <= AFTER_TICKS && holdTick < 0; i++) {
        b.night.engine.step(1);
        for (const k of kindsNow(world)) kinds.add(k);
        anteSeen(world, b.antes);
        for (const t of world.things.list) {
          const at = lay.get(t.id);
          if (!at) continue;
          const d = Math.hypot(t.p[0] - at[0], t.p[2] - at[1]);
          if (t.id.startsWith("stack.") && d > MOVED_M && (far.get(t.id) ?? 0) <= MOVED_M) {
            stacksLeft++;
            const ante = b.antes.get(t.id.split(".")[1] ?? "");
            if (ante === undefined) stacksLeftNoAnte++; else anteGaps.push(world.tick - ante);
          }
          if (d > (far.get(t.id) ?? 0)) far.set(t.id, d);
        }
        const twinNow = twinStacks[i - 1] ?? new Map<string, [number, number]>();
        const now = stacksNow(world);
        if (stackDiffers === null) {
          for (const [sid, p] of now) { const q = twinNow.get(sid); if (!q || q[0] !== p[0] || q[1] !== p[1]) { stackDiffers = `${sid} on tick ${i}`; break; } }
          if (stackDiffers === null) for (const sid of twinNow.keys()) if (!now.has(sid)) { stackDiffers = `${sid} on tick ${i} (not in the room with the take)`; break; }
        }
        const r = solidRead(world, hand, id);
        ticks.push({ ...r, wristY: world.hands[hand].wrist.p[1] });
        if (world.hands[hand].holds === id) holdTick = i;
      }
      // The legs.
      let top = 0;
      for (let i = 1; i < ticks.length; i++) if (ticks[i]!.wristY > ticks[top]!.wristY) top = i;
      const leastOf = (from: number, to: number): string => {
        let best = -1;
        for (let i = from; i <= to; i++) if (best < 0 || ticks[i]!.clear < ticks[best]!.clear) best = i;
        return best < 0 ? "no tick" : `${mm(ticks[best]!.clear)} mm against ${ticks[best]!.against} on tick ${best + 1}`;
      };
      // What lay over 1 mm from its place.
      const moved: string[] = [];
      const byName = new Map<string, number>();
      for (const [k, d] of far) {
        if (d <= MOVED_M) continue;
        if (k.startsWith("stack.")) { stackLeft = true; continue; }
        const name = k.startsWith("bought") ? "another bought thing" : k;
        byName.set(name, Math.max(byName.get(name) ?? 0, d));
      }
      for (const [name, d] of [...byName].sort((x, y) => x[0].localeCompare(y[0]))) {
        moved.push(`${name} ${mm(d)}`);
        for (const m of [wholeBy, lineBy[hand]]) { const e = m.get(name) ?? { n: 0, most: 0 }; e.n++; e.most = Math.max(e.most, d); m.set(name, e); }
      }
      if (holdTick >= 0) { whole.held++; lineSum[hand].held++; }
      if (moved.length) { whole.withMoved++; lineSum[hand].withMoved++; }
      if (stackDiffers === null) whole.stacksSame++; else { whole.stacksDiffer++; lineSum[hand].stacksDiffer++; }
      if (stackLeft) readsWith++; else readsWithout++;
      for (const k of kinds) { const m = stackLeft ? kindsWith : kindsWithout; m.set(k, (m.get(k) ?? 0) + 1); }
      const glassFar = far.get("glass.You") ?? 0;
      console.log(
        `START ${order} ${hand} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : `never held in ${ticks.length} ticks`}; ` +
          `the wrist's greatest height over its height at the asking ${mm(Math.max(...ticks.map((t) => t.wristY)) - wristAt)} mm, on tick ${top + 1}; ` +
          `the way out (ticks 1 to ${top + 1}): least ${leastOf(0, top)}; the way down (ticks ${top + 2} to ${ticks.length}): least ${leastOf(top + 1, ticks.length - 1)}; ` +
          `glass.You ${glass && glassAt ? `kind ${glass.kind} at (${glassAt.map((v) => v.toFixed(3)).join(", ")}), at the most ${mm(glassFar)} mm from there` : "not in the room"}; ` +
          `over 1 mm from its place: ${moved.length ? moved.join(", ") : "nothing"}; ` +
          `stacks as with no take: ${stackDiffers === null ? "every tick" : `NOT, first ${stackDiffers}`}`,
      );
    }
  }
  for (const hand of HANDS) {
    const s = lineSum[hand];
    const by = [...lineBy[hand]].sort((x, y) => x[0].localeCompare(y[0])).map(([name, e]) => `${name} in ${e.n} (the most ${mm(e.most)} mm)`);
    console.log(`WHOLE ${order} ${hand}: ${s.starts} starts; held ${s.held}; starts in which a thing but the stacks lay over 1 mm from its place ${s.withMoved}${by.length ? `: ${by.join("; ")}` : ""}; starts in which a stack does not lie as with no take ${s.stacksDiffer}`);
  }
}
const by = [...wholeBy].sort((x, y) => x[0].localeCompare(y[0])).map(([name, e]) => `${name} in ${e.n} (the most ${mm(e.most)} mm)`);
console.log(`WHOLE all: ${whole.starts} starts; not served ${whole.notServed}; held ${whole.held}; THE WHOLE MEASURE: starts in which a thing but the stacks lay over 1 mm from its place, from the asking to the hold: ${whole.withMoved} of ${whole.starts} (the bar 0)${by.length ? `; by thing: ${by.join("; ")}` : ""}`);
console.log(`STACKS all: in ${whole.stacksSame} of ${whole.starts - whole.notServed} starts every stack lies on every tick of the read where it lies on that tick with no take asked; in ${whole.stacksDiffer} one does not`);
const kindLine = (m: Map<string, number>): string => [...m].sort((x, y) => x[0].localeCompare(y[0])).map(([k, n]) => `${k} ${n}`).join(", ") || "none";
console.log(`STACKS the game's happenings, by kind, in the ${readsWith} reads in which a stack lay over 1 mm from its place (reads that hold the kind): ${kindLine(kindsWith)}`);
console.log(`STACKS the same in the ${readsWithout} reads in which none did: ${kindLine(kindsWithout)}`);
console.log(`STACKS the ante: of the ${stacksLeft} stacks that leave their place in a read, ${anteGaps.length} have an ante_paid of their own seat at some tick of the night before the tick they first lie over 1 mm away${anteGaps.length ? `, ${Math.min(...anteGaps)} ticks before at the least and ${Math.max(...anteGaps)} at the most (${hz} ticks to the second)` : ""}; ${stacksLeftNoAnte} have none`);
