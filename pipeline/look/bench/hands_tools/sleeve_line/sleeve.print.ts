// The hands' builder: the sleeve's middle line against the things that stand on the felt, through a take.
// Found by eye in from_over_strip_2 (the rim of glass.You drawn over the right forearm's sleeve); this reads it.
// For each order, each hand, ten seeds: the take is played as the tree plays it; on each tick the line from the
// world's wrist toward the elbow (sleeve.ts elbowFor), SLEEVE.endM long, is set against each thing that stands on
// the table, is not flat and is not of the order: the least distance from the line to the thing's round outline
// below its top (0 or less: the line is inside the outline, under the top). A thing is read only while it has
// not moved 0.1 mm from where it lay at the take's start. Read-only; no src line changed.
// The line is the SOLVED sleeve's (elbowFor of the wrist of that tick), not the drawn one (sleeveAimDrawn eases it);
// the sleeve's own half width at a station is NOT read here.
//   npx tsx /tmp/wp/fo8/sleeve.print.ts > /tmp/wp/fo8/sleeve.<tree>.txt
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { clearances, skinDepth, thumbFromSeat, underFelt } from "/home/user/workspace/VR-Poker/src/hands/bench";
import type { FakeTable } from "/home/user/workspace/VR-Poker/src/hands/fake-table";
import { add, norm, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { moreOf } from "/home/user/workspace/VR-Poker/src/hands/system";
import { SLEEVE, elbowFor } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const checks = config.hands.checks;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const fake = { port: tablePort } as unknown as FakeTable;
const mm = (v: number): string => (v * 1000).toFixed(2);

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

interface Near { clear: number; tick: number; along: number }
const none = (): Near => ({ clear: Infinity, tick: 0, along: 0 });
const tot = new Map<string, { starts: number; held: number; inGlass: number; nearGlass: number; inBottle: number; nearBottle: number; inAny: number; glassLeast: number; bottleLeast: number }>();
const one = (name: string, order: string, count: number, hand: HandSide, seed: number): void => {
  const T = tot.get(name) ?? { starts: 0, held: 0, inGlass: 0, nearGlass: 0, inBottle: 0, nearBottle: 0, inAny: 0, glassLeast: Infinity, bottleLeast: Infinity };
  tot.set(name, T); T.starts++;
  const b = begin(order, count, seed);
  if (b.id === null) { console.log(`SLEEVE ${name} ${seed}: NOT SERVED`); return; }
  const id = b.id; const world = b.world;
  const kind = world.things.list.find((x) => x.id === id)!.kind;
  const lay = new Map<string, Vec3>();
  for (const o of tablePort.all(world)) if (!o.flat && o.where === "table" && !(o.id.startsWith("bought") && o.kind === kind)) lay.set(o.id, [o.p[0], o.p[1], o.p[2]]);
  const movedAt = new Map<string, number>();
  const near = new Map<string, Near>();
  b.hands.add([{ do: "take", hand, thing: id }]);
  let holdTick = -1; let way = "?";
  const read = (i: number): void => {
    const w = world.hands[hand].wrist;
    const e = elbowFor(hand, w).elbow;
    const line = norm(sub(e, w.p));
    for (const o of tablePort.all(world)) {
      const at = lay.get(o.id);
      if (!at || movedAt.has(o.id)) continue;
      if (Math.hypot(o.p[0] - at[0], o.p[1] - at[1], o.p[2] - at[2]) > 0.0001) { movedAt.set(o.id, i); continue; }
      const top = o.p[1] + o.halfHeight;
      const n = near.get(o.id) ?? none();
      for (let s = 0; s <= SLEEVE.endM + 1e-9; s += 0.005) {
        const p = add(w.p, scale(line, s));
        const d = Math.hypot(Math.max(0, Math.hypot(p[0] - o.p[0], p[2] - o.p[2]) - o.radius), Math.max(0, p[1] - top));
        const inside = Math.hypot(p[0] - o.p[0], p[2] - o.p[2]) - o.radius;
        const v = d > 0 ? d : inside;
        if (v < n.clear) { n.clear = v; n.tick = i; n.along = s; }
      }
      near.set(o.id, n);
    }
  };
  let i = 1;
  for (; i <= AFTER_TICKS; i++) {
    b.night.engine.step(1);
    if (i === 1) {
      const phases = (b.hands.save() as { s: { phases: { ticks: number; holds?: string | null }[] } }).s.phases ?? [];
      const holder = phases.findIndex((p) => p.holds === id);
      way = holder === 4 ? "from over" : holder === 3 ? "level" : `phases ${holder}`;
    }
    read(i);
    if (holdTick < 0 && world.hands[hand].holds === id) holdTick = i;
    if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
  }
  const says = (oid: string): string => {
    const n = near.get(oid);
    const m = movedAt.get(oid);
    return `${n && Number.isFinite(n.clear) ? `least ${mm(n.clear)} mm on tick ${n.tick}, ${mm(n.along)} mm from the wrist` : "not read"}${m !== undefined ? `, it moved on tick ${m} and is not read after` : ", it did not move"}`;
  };
  const bottleId = [...lay.keys()].find((k) => world.things.list.find((t) => t.id === k)?.kind === "whiskey_bottle") ?? "none";
  let any = { id: "none", n: none() };
  for (const [k, n] of near) if (k !== "glass.You" && k !== bottleId && n.clear < any.n.clear) any = { id: k, n };
  const g = near.get("glass.You")?.clear ?? Infinity; const bo = near.get(bottleId)?.clear ?? Infinity;
  if (holdTick >= 0) T.held++;
  if (g <= 0) T.inGlass++; if (g <= 0.04) T.nearGlass++; if (bo <= 0) T.inBottle++; if (bo <= 0.04) T.nearBottle++; if (any.n.clear <= 0) T.inAny++;
  T.glassLeast = Math.min(T.glassLeast, g); T.bottleLeast = Math.min(T.bottleLeast, bo);
  console.log(`SLEEVE ${name} ${seed}: way ${way}; ${holdTick >= 0 ? `held on tick ${holdTick}` : `never held in ${AFTER_TICKS} ticks`}; read ${i > AFTER_TICKS ? AFTER_TICKS : i} ticks; the line to glass.You: ${says("glass.You")}; to the whiskey bottle (${bottleId}): ${says(bottleId)}; to the nearest other thing ${any.id}: ${any.id === "none" ? "none" : says(any.id)}`);
};
for (const [order, count] of ORDERS) for (const hand of ["right", "left"] as HandSide[]) for (const seed of SEEDS) one(`${order} ${hand}`, order, count, hand, seed);
for (const [name, T] of tot)
  console.log(`SLEEVE SUM ${name}: ${T.starts} starts, held ${T.held}; the line inside glass.You's outline under its top in ${T.inGlass}, within 40 mm of it in ${T.nearGlass} (least ${Number.isFinite(T.glassLeast) ? mm(T.glassLeast) : "not read"} mm); inside the whiskey bottle's in ${T.inBottle}, within 40 mm in ${T.nearBottle} (least ${Number.isFinite(T.bottleLeast) ? mm(T.bottleLeast) : "not read"} mm); inside another thing's in ${T.inAny}`);
