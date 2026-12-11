// The hands' builder: which listed places the table's own free test calls free in a night, and the sums of 11:15
// over the free places alone. Read-only: the table's functions by import (orderKind, servePlacesOf, serveStart,
// serveSide of bought.ts; firstClear of landing.ts), no src line changed, no take played, NO SUM READ AGAIN: the
// calls of each hand are read from the print of 11:15 (/tmp/wp/fo2/places14.txt), not made anew.
// The list the free test reads is the night's things two seconds after the order lay asleep at the place the
// table gave it, less the order's own things (so a place is not called taken by the order itself).
// NOT RUN until the lead's word.
//   npx tsx /tmp/wp/fo6/free.print.ts > /tmp/wp/fo6/free.<tree>.txt
import { readFileSync } from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { FiveFingers, HandSide, Inputs, InputSource, Pose, Vec3, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, clamp01, cross, dist, lerp, lerp3, norm, qSlerp, rot, scale, sub } from "/home/user/workspace/VR-Poker/src/hands/math";
import { graspPose, restPose, type HandPose } from "/home/user/workspace/VR-Poker/src/hands/poses";
import type { ThingShape } from "/home/user/workspace/VR-Poker/src/hands/port";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { orderKind, servePlacesOf, serveSide, serveStart } from "/home/user/workspace/VR-Poker/src/scenes/table/bought";
import { firstClear } from "/home/user/workspace/VR-Poker/src/scenes/table/landing";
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
const calls = new Map<string, { right: string; left: string }>();
for (const ln of readFileSync("/tmp/wp/fo2/places14.txt", "utf8").split("\n")) {
  const m = /^PLACE (\w+) (game|tip) (\d+) \((-?\d+), (-?\d+)\) (\d+): right (CLEAR|NOT CLEAR(?: \(clear in \d of 9 draws\))?), .*; left (CLEAR|NOT CLEAR(?: \(clear in \d of 9 draws\))?), /.exec(ln);
  if (m) calls.set(`${m[1]} ${m[3]} ${m[4]} ${m[5]} ${m[6]}`, { right: m[7]!, left: m[8]! });
}
const COUNT: Record<string, number> = { flare: 1, quarters: 1, darts: 3, dice: 2, bottle_rocket: 1 };
const tot = { n: 0, free: 0, right: 0, left: 0, either: 0, neither: 0, noCall: 0 };
for (const o of ["flare", "quarters", "darts", "dice", "bottle_rocket"]) {
  const b = begin(o, COUNT[o]!);
  const kind = orderKind(o)!;
  const places = servePlacesOf(o);
  const first = b.world.things.list.find((t) => t.id === b.id)!;
  const list = b.world.things.list.filter((t) => !(t.id.startsWith("bought") && t.data.item === o));
  const from = (at: readonly [number, number]) => serveStart(kind, serveSide(at[0]));
  const own = firstClear(list, kind, places, from as never);
  const free: number[] = []; const right: number[] = []; const left: number[] = []; const neither: number[] = [];
  places.forEach((p, i) => {
    const n = i + 1;
    const key = `${o} ${n} ${Math.round(p.at[0] * 1000)} ${Math.round(p.at[1] * 1000)} ${Math.round((p.yaw * 180) / Math.PI)}`;
    const c = calls.get(key);
    const isFree = firstClear(list, kind, [p], from as never).landing !== null;
    tot.n++;
    if (!c) tot.noCall++;
    if (isFree) {
      free.push(n); tot.free++;
      const r = c?.right === "CLEAR"; const l = c?.left === "CLEAR";
      if (r) { right.push(n); tot.right++; }
      if (l) { left.push(n); tot.left++; }
      if (r || l) tot.either++; else { neither.push(n); tot.neither++; }
    }
    console.log(`FREE ${o} ${n} (${Math.round(p.at[0] * 1000)}, ${Math.round(p.at[1] * 1000)}) ${Math.round((p.yaw * 180) / Math.PI)}: ${isFree ? "free" : "NOT free"}; the sum of 11:15: ${c ? `right ${c.right}; left ${c.left}` : "NO LINE in the print"}`);
  });
  const j = (a: number[]) => a.join(", ") || "none";
  console.log(`FREE SUM ${o}: ${places.length} places, ${free.length} free (${j(free)}); the table's own choice as the night lies: ${own.landing ? `place ${own.tried} at (${Math.round(own.landing.at[0] * 1000)}, ${Math.round(own.landing.at[1] * 1000)})` : "the floor"}; the first thing of the order lies at (${Math.round(first.p[0] * 1000)}, ${Math.round(first.p[2] * 1000)}); of the free places the sum calls clear in 9 of 9: right at ${j(right)}; left at ${j(left)}; neither hand at ${j(neither)}`);
}
console.log(`FREE TOTAL: ${tot.n} places, ${tot.free} free; of the free, right clear at ${tot.right}, left clear at ${tot.left}, either hand at ${tot.either}, neither at ${tot.neither}; places with no line in the print of 11:15: ${tot.noCall}`);
