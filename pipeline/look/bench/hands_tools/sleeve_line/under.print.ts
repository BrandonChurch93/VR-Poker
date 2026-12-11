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
// THIS FILE (under.print.ts) adds the one number sleeve.print.ts does not print: how far UNDER glass.You's top
// the line goes while inside its outline, right hand only. It prints no least distance (no recorded number again).
//   npx tsx /tmp/wp/fo8/under.print.ts > /tmp/wp/fo8/under.<tree>.txt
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

const one = (name: string, order: string, count: number, hand: HandSide, seed: number): { deep: number; ticks: number } | null => {
  const b = begin(order, count, seed);
  if (b.id === null) { console.log(`UNDER ${name} ${seed}: NOT SERVED`); return null; }
  const id = b.id; const world = b.world;
  const g0 = tablePort.all(world).find((o) => o.id === "glass.You");
  if (!g0) { console.log(`UNDER ${name} ${seed}: no glass.You on the table`); return null; }
  const at: Vec3 = [g0.p[0], g0.p[1], g0.p[2]];
  b.hands.add([{ do: "take", hand, thing: id }]);
  let holdTick = -1; let moved = -1; let deep = -Infinity; let deepTick = 0; let deepAlong = 0; let ticks = 0; let first = 0; let last = 0;
  let wristOver = 0;
  let i = 1;
  for (; i <= AFTER_TICKS; i++) {
    b.night.engine.step(1);
    const g = tablePort.all(world).find((o) => o.id === "glass.You");
    if (moved < 0 && (!g || Math.hypot(g.p[0] - at[0], g.p[1] - at[1], g.p[2] - at[2]) > 0.0001)) moved = i;
    if (moved < 0 && g) {
      const w = world.hands[hand].wrist;
      const line = norm(sub(elbowFor(hand, w).elbow, w.p));
      const top = g.p[1] + g.halfHeight;
      let inTick = false;
      for (let s = 0; s <= SLEEVE.endM + 1e-9; s += 0.005) {
        const p = add(w.p, scale(line, s));
        if (Math.hypot(p[0] - g.p[0], p[2] - g.p[2]) > g.radius) continue;
        const under = top - p[1];
        if (under <= 0) continue;
        inTick = true;
        if (under > deep) { deep = under; deepTick = i; deepAlong = s; wristOver = w.p[1] - top; }
      }
      if (inTick) { ticks++; if (first === 0) first = i; last = i; }
    }
    if (holdTick < 0 && world.hands[hand].holds === id) holdTick = i;
    if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
  }
  const top = g0.p[1] + g0.halfHeight;
  console.log(`UNDER ${name} ${seed}: glass.You radius ${mm(g0.radius)} mm, top ${mm(top - 0.74)} mm over the felt; ${holdTick >= 0 ? `held on tick ${holdTick}` : "never held"}; ${moved >= 0 ? `glass.You moved on tick ${moved}` : "glass.You did not move"}; the line inside its outline and under its top on ${ticks} ticks${ticks ? ` (ticks ${first} to ${last}); the most under the top ${mm(deep)} mm on tick ${deepTick}, ${mm(deepAlong)} mm from the wrist, the wrist then ${mm(wristOver)} mm over the top` : ""}`);
  return ticks ? { deep, ticks } : null;
};
for (const [order, count] of ORDERS) {
  let n = 0; let ins = 0; let least = Infinity; let most = -Infinity; let over10 = 0; let over30 = 0; let tk = 0;
  for (const seed of SEEDS) { n++; const r = one(`${order} right`, order, count, "right", seed); if (r) { ins++; least = Math.min(least, r.deep); most = Math.max(most, r.deep); if (r.deep > 0.01) over10++; if (r.deep > 0.03) over30++; tk = Math.max(tk, r.ticks); } }
  console.log(`UNDER SUM ${order} right: ${n} starts; the line inside glass.You's outline under its top in ${ins}${ins ? `; the most under the top ${mm(least)} to ${mm(most)} mm; over 10 mm under in ${over10}, over 30 mm under in ${over30}; on up to ${tk} ticks` : ""}`);
}
