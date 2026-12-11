// The hands' builder: a number under miss 7 and row F2 of WAY_COUNTS_ARM_ON_PAPER.md. Named as NEXT in the mail
// of 2:08 PM MT Dec 11. BY A TOOL ALONE: no src line changed, nothing drawn, tree ad2d9f1e alone.
// On the 100 starts of the take at place 1 (five orders, ten seeds, each hand; a take with no line after it, read
// to two seconds after the hold, as undercloth.print.mts and underclothleft.print.mts read it) the paper's sum
// armClear is reckoned on each tick for the arm that takes: balls on the line from the world's wrist of that tick
// to elbowFor's elbow (no lean, as scripted.ts 633 calls it), at 40, 80, 120, 160, 200 and 240 mm from the wrist,
// 54 mm wide to 200 mm and 64 mm at 240 mm, against each thing that stands on the table, is not flat, is not of
// the order, is held by neither hand and has not moved 0.1 mm, by solidClear's own form (scripted.ts 602 to 608).
// "Not clear": the sum under 14 mm (the bar the paper asks). Also counted: at 0 mm or under.
// Beside it the CLOTH'S OWN READ, taken from the prints on record and not read again: for the right hand the ticks
// glass.You has the rough cloth inside (undercloth.ad2d9f1e.txt), for the left hand the ticks dice.0 has
// (underclothleft.ad2d9f1e.txt); BY RECORD the cloth is inside no other true thing on any tick.
// For each tick and thing: CAUGHT (the cloth inside, the sum not clear), MISSED (the cloth inside, the sum clear),
// SAID TOO MUCH (the sum not clear, the cloth not inside).
//   npx tsx /tmp/wp/fo28/armsum.print.ts > /tmp/wp/fo28/armsum.<tree>.txt
import fs from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, scale, sub, norm } from "/home/user/workspace/VR-Poker/src/hands/math";
import { elbowFor } from "/home/user/workspace/VR-Poker/src/hands/sleeve";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";

const hz = config.clock.tickHz;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const HANDS: HandSide[] = ["right", "left"];
const BAR_M = 0.014;
const BALLS: [number, number][] = [[0.04, 0.054], [0.08, 0.054], [0.12, 0.054], [0.16, 0.054], [0.2, 0.054], [0.24, 0.064]];
const mm = (v: number): string => (v * 1000).toFixed(2);

type Was = { thing: string; first: number; last: number };
const WAS = new Map<string, Was>();
const readWas = (file: string, tag: string, hand: HandSide, thing: string): number => {
  let n = 0;
  const re = new RegExp(`^${tag} (\\S+) (\\d+): .*${thing.replace(".", "\\.")} on (\\d+) ticks \\((\\d+) to (\\d+)\\)`);
  for (const l of fs.readFileSync(file, "utf8").split("\n")) {
    const m = re.exec(l);
    if (!m) continue;
    if (Number(m[3]) !== Number(m[5]) - Number(m[4]) + 1) throw new Error(`${file}: ${m[1]} ${m[2]}: the run is broken`);
    WAS.set(`${hand} ${m[1]} ${m[2]}`, { thing, first: Number(m[4]), last: Number(m[5]) });
    n++;
  }
  return n;
};
const nR = readWas("/tmp/wp/fo19/undercloth.ad2d9f1e.txt", "UNDERCLOTH", "right", "glass.You");
const nL = readWas("/tmp/wp/fo22/underclothleft.ad2d9f1e.txt", "UNDERLEFT", "left", "dice.0");
if (nR !== 41 || nL !== 10) throw new Error(`the prints name ${nR} and ${nL} starts with the cloth inside; 41 and 10 wanted`);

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



type Tally = { ticks: number; under0: number; least: number; leastTick: number; first: number; last: number };
console.log(`ARMSUM the bar ${mm(BAR_M)} mm; balls ${BALLS.map(([s, r]) => `${mm(s)}:${mm(r)}`).join(", ")} (mm from the wrist : mm wide)`);
const tot = { starts: 0, clothStarts: 0, caughtAll: 0, missedSome: 0, caughtTicks: 0, missedTicks: 0, clothTicks: 0, tooStarts: 0, tooTicks: 0, ticks: 0, anyStarts: 0, restStarts: 0 };
const tooBy = new Map<string, number>();
for (const hand of HANDS) {
  for (const [order, count] of ORDERS) {
    const sum = { starts: 0, cloth: 0, caughtAll: 0, too: 0, any: 0, rest: 0 };
    for (const seed of SEEDS) {
      tot.starts++; sum.starts++;
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`ARMSUM ${hand} ${order} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      const bought = new Set(world.things.list.filter((x) => x.id.startsWith("bought")).map((x) => x.id));
      const at0 = new Map<string, Vec3>();
      for (const o of tablePort.all(world)) at0.set(o.id, [o.p[0], o.p[1], o.p[2]]);
      const moved = new Set<string>();
      const was = WAS.get(`${hand} ${order} ${seed}`);
      b.hands.add([{ do: "take", hand, thing: id }]);
      const by = new Map<string, Tally>();
      let holdTick = -1; let read = 0; let caught = 0; let missed = 0; let too = 0; let anyTicks = 0; let leastIn = Infinity; let atFirst = "";
      for (let i = 1; i <= AFTER_TICKS; i++) {
        b.night.engine.step(1);
        read++;
        const all = tablePort.all(world);
        for (const [k, p0] of at0) {
          if (moved.has(k)) continue;
          const o = all.find((x) => x.id === k);
          if (!o || Math.hypot(o.p[0] - p0[0], o.p[1] - p0[1], o.p[2] - p0[2]) > 0.0001) moved.add(k);
        }
        const w = world.hands[hand].wrist;
        const elbow = elbowFor(hand, { p: w.p as Vec3, q: w.q }, config).elbow;
        const dir = norm(sub(elbow, w.p as Vec3));
        const balls = BALLS.map(([s, r]) => ({ c: add(w.p as Vec3, scale(dir, s)), r }));
        let any = false; let tooNow = false;
        for (const o of all) {
          if (!at0.has(o.id) || moved.has(o.id) || o.flat || o.where !== "table" || bought.has(o.id) || world.hands.left.holds === o.id || world.hands.right.holds === o.id) continue;
          const top = o.p[1] + o.halfHeight;
          let clear = Infinity;
          for (const k of balls) {
            const across = Math.max(0, Math.hypot(k.c[0] - o.p[0], k.c[2] - o.p[2]) - o.radius);
            clear = Math.min(clear, Math.hypot(across, Math.max(0, k.c[1] - top)) - k.r);
          }
          const inside = !!was && was.thing === o.id && i >= was.first && i <= was.last;
          if (inside) { if (clear < BAR_M) caught++; else missed++; if (clear < leastIn) leastIn = clear; }
          if (i === 1 && clear < BAR_M) atFirst += `${atFirst ? ", " : ""}${o.id} ${mm(clear)}`;
          if (clear >= BAR_M) continue;
          any = true;
          if (!inside) { tooNow = true; tooBy.set(o.id, (tooBy.get(o.id) ?? 0) + 1); }
          let t = by.get(o.id);
          if (!t) { t = { ticks: 0, under0: 0, least: Infinity, leastTick: 0, first: i, last: i }; by.set(o.id, t); }
          t.ticks++; t.last = i;
          if (clear <= 0) t.under0++;
          if (clear < t.least) { t.least = clear; t.leastTick = i; }
        }
        if (any) anyTicks++;
        if (tooNow) too++;
        if (holdTick < 0 && world.hands[hand].holds === id) holdTick = i;
        if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
      }
      tot.ticks += read; tot.tooTicks += too;
      if (anyTicks) { tot.anyStarts++; sum.any++; }
      if (atFirst) { tot.restStarts++; sum.rest++; }
      if (too) { tot.tooStarts++; sum.too++; }
      if (was) {
        tot.clothStarts++; sum.cloth++; tot.caughtTicks += caught; tot.missedTicks += missed; tot.clothTicks += caught + missed;
        if (missed) tot.missedSome++; else { tot.caughtAll++; sum.caughtAll++; }
      }
      const said = [...by.entries()].sort().map(([k, t]) => `${k} on ${t.ticks} ticks (${t.first} to ${t.last}; at 0 or under on ${t.under0}), the least ${mm(t.least)} mm at tick ${t.leastTick}`).join("; ");
      console.log(`ARMSUM ${hand} ${order} ${seed}: ${holdTick >= 0 ? `held on tick ${holdTick}` : "never held"}; ${read} ticks read; ${was ? `the cloth inside ${was.thing} on ticks ${was.first} to ${was.last}: caught on ${caught}, missed on ${missed}, the sum's least on them ${mm(leastIn)} mm` : "no cloth run on record"}; said too much on ${too} ticks; not clear on tick 1: ${atFirst || "nothing"}; the sum not clear of: ${said || "nothing"}`);
    }
    console.log(`ARMSUM SUM ${hand} ${order}: ${sum.starts} starts; with a cloth run ${sum.cloth}, every tick of it caught in ${sum.caughtAll}; the sum not clear on some tick in ${sum.any}; on tick 1 in ${sum.rest}; said too much on some tick in ${sum.too}`);
  }
}
console.log(`ARMSUM TOTAL: ${tot.starts} starts; ${tot.ticks} ticks read; with a cloth run ${tot.clothStarts}: every tick of it caught in ${tot.caughtAll}, some tick missed in ${tot.missedSome}; the cloth's ticks ${tot.clothTicks}: caught ${tot.caughtTicks}, missed ${tot.missedTicks}`);
console.log(`ARMSUM TOTAL: the sum not clear on some tick in ${tot.anyStarts} starts; on tick 1 in ${tot.restStarts}; said too much on some tick in ${tot.tooStarts} starts, on ${tot.tooTicks} ticks of ${tot.ticks}`);
console.log(`ARMSUM SAID TOO MUCH BY THING (ticks): ${tooBy.size ? [...tooBy.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join("; ") : "none"}`);
