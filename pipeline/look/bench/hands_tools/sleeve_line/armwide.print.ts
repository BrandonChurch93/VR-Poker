// The hands' builder: the arm sum of WAY_COUNTS_ARM_ON_PAPER.md with OTHER WIDTHS, beside the cloth's read on
// record. Named as NEXT in the mail of 2:13 PM MT Dec 11. It is armsum.print.ts with the one set of balls made a
// list of sets, reckoned side by side on the same ticks in one run; nothing else. BY A TOOL ALONE: no src line.
// The sets: the paper's own (THE CONTROL: the tool stops unless it gives the eight counts of armsum.ad2d9f1e.txt,
// and prints no number of it anew); the rough ring's own MEASURED half-widths at 40 to 200 mm by side
// (SLEEVE_CLOTH_READ.md) and at 240 mm (FILM_CLOTH_REST_READ.md: 53.68 left, 54.10 right; the 64 mm stands at
// 280 mm, past the paper's last ball); the same with one ball more at the hem's end (7 mm from the wrist, as wide as the ring at
// 40 mm: the ring at the hem's end is not MEASURED); and one width at every place, 50, 46, 40, 34, 28 and 22 mm,
// each without and with the ball at the hem's end. "Not clear": under 14 mm, the paper's bar.
// For each set: the cloth's ticks CAUGHT and MISSED, and the ticks SAID TOO MUCH, by thing.
//   npx tsx /tmp/wp/fo29/armwide.print.ts > /tmp/wp/fo29/armwide.<tree>.txt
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
type BallSet = { name: string; balls: (hand: HandSide) => [number, number][] };
const AT = [0.04, 0.08, 0.12, 0.16, 0.2, 0.24];
const HEM_M = 0.007;
const RING: Record<HandSide, number[]> = { left: [0.04682, 0.04927, 0.04827, 0.05333, 0.05357, 0.05368], right: [0.04635, 0.04893, 0.0479, 0.05298, 0.05316, 0.0541] };
const SETS: BallSet[] = [
  { name: "the paper's (the control)", balls: () => AT.map((d, k) => [d, k === 5 ? 0.064 : 0.054]) },
  { name: "the ring's own widths", balls: (h) => AT.map((d, k) => [d, RING[h][k]!]) },
  { name: "the ring's own widths and a ball at the hem's end", balls: (h) => [[HEM_M, RING[h][0]!], ...AT.map((d, k): [number, number] => [d, RING[h][k]!])] },
  ...[0.05, 0.046, 0.04, 0.034, 0.028, 0.022].flatMap((w): BallSet[] => [
    { name: `${(w * 1000).toFixed(0)} mm at every place`, balls: () => AT.map((d) => [d, w]) },
    { name: `${(w * 1000).toFixed(0)} mm at every place and a ball at the hem's end`, balls: () => [[HEM_M, w], ...AT.map((d): [number, number] => [d, w])] },
  ]),
];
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




type Tot = { caught: number; missed: number; missedStarts: number; too: number; too0: number; tooStarts: number; anyStarts: number; by: Map<string, number>; missedBy: Map<string, number> };
const tots: Tot[] = SETS.map(() => ({ caught: 0, missed: 0, missedStarts: 0, too: 0, too0: 0, tooStarts: 0, anyStarts: 0, by: new Map(), missedBy: new Map() }));
let starts = 0; let ticksRead = 0; let clothTicks = 0;
for (const hand of HANDS) {
  for (const [order, count] of ORDERS) {
    for (const seed of SEEDS) {
      starts++;
      const b = begin(order, count, seed);
      if (b.id === null) { console.log(`ARMWIDE ${hand} ${order} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      const bought = new Set(world.things.list.filter((x) => x.id.startsWith("bought")).map((x) => x.id));
      const at0 = new Map<string, Vec3>();
      for (const o of tablePort.all(world)) at0.set(o.id, [o.p[0], o.p[1], o.p[2]]);
      const moved = new Set<string>();
      const was = WAS.get(`${hand} ${order} ${seed}`);
      b.hands.add([{ do: "take", hand, thing: id }]);
      const st = SETS.map(() => ({ missed: 0, too: 0, any: 0 }));
      let holdTick = -1;
      for (let i = 1; i <= AFTER_TICKS; i++) {
        b.night.engine.step(1);
        ticksRead++;
        const all = tablePort.all(world);
        for (const [k, p0] of at0) {
          if (moved.has(k)) continue;
          const o = all.find((x) => x.id === k);
          if (!o || Math.hypot(o.p[0] - p0[0], o.p[1] - p0[1], o.p[2] - p0[2]) > 0.0001) moved.add(k);
        }
        const w = world.hands[hand].wrist;
        const elbow = elbowFor(hand, { p: w.p as Vec3, q: w.q }, config).elbow;
        const dir = norm(sub(elbow, w.p as Vec3));
        const things = all.filter((o) => at0.has(o.id) && !moved.has(o.id) && !o.flat && o.where === "table" && !bought.has(o.id) && world.hands.left.holds !== o.id && world.hands.right.holds !== o.id);
        if (was && i >= was.first && i <= was.last) clothTicks++;
        SETS.forEach((set, si) => {
          const balls = set.balls(hand).map(([d, r]) => ({ c: add(w.p as Vec3, scale(dir, d)), r }));
          const T = tots[si]!;
          let tooNow = false; let too0Now = false; let any = false;
          for (const o of things) {
            const top = o.p[1] + o.halfHeight;
            let clear = Infinity;
            for (const k of balls) {
              const across = Math.max(0, Math.hypot(k.c[0] - o.p[0], k.c[2] - o.p[2]) - o.radius);
              clear = Math.min(clear, Math.hypot(across, Math.max(0, k.c[1] - top)) - k.r);
            }
            const inside = !!was && was.thing === o.id && i >= was.first && i <= was.last;
            if (inside) {
              if (clear < BAR_M) T.caught++;
              else { T.missed++; st[si]!.missed++; T.missedBy.set(o.id, (T.missedBy.get(o.id) ?? 0) + 1); }
            }
            if (clear >= BAR_M) continue;
            any = true;
            if (!inside) { tooNow = true; if (clear <= 0) too0Now = true; T.by.set(o.id, (T.by.get(o.id) ?? 0) + 1); }
          }
          if (any) st[si]!.any++;
          if (tooNow) { T.too++; st[si]!.too++; }
          if (too0Now) T.too0++;
        });
        if (holdTick < 0 && world.hands[hand].holds === id) holdTick = i;
        if (holdTick >= 0 && i >= holdTick + 2 * hz) break;
      }
      st.forEach((x, si) => { const T = tots[si]!; if (x.missed) T.missedStarts++; if (x.too) T.tooStarts++; if (x.any) T.anyStarts++; });
    }
  }
}
const C = tots[0]!;
if (starts !== 100 || ticksRead !== 17230 || clothTicks !== 6273 || C.caught !== 6273 || C.missed !== 0 || C.too !== 2852 || C.tooStarts !== 60 || C.anyStarts !== 61) throw new Error(`THE CONTROL FAILED: the paper's set does not give the record (${starts}, ${ticksRead}, ${clothTicks}, ${C.caught}, ${C.missed}, ${C.too}, ${C.tooStarts}, ${C.anyStarts})`);
console.log(`ARMWIDE CONTROL: the paper's set gives the record of armsum.ad2d9f1e.txt in all eight counts (100 starts, 17230 ticks, 6273 cloth ticks, 6273 caught, 0 missed, 2852 said too much, in 60 starts, not clear in 61)`);
const list = (m: Map<string, number>): string => (m.size ? [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ") : "none");
SETS.forEach((set, si) => {
  if (si === 0) return;
  const T = tots[si]!;
  console.log(`ARMWIDE SET ${set.name} [left ${set.balls("left").map(([d, r]) => `${mm(d)}:${mm(r)}`).join(" ")}${si <= 2 ? `; right ${set.balls("right").map(([d, r]) => `${mm(d)}:${mm(r)}`).join(" ")}` : ""}]: caught ${T.caught}; missed ${T.missed} in ${T.missedStarts} starts (${list(T.missedBy)}); not clear on some tick in ${T.anyStarts} starts; said too much on ${T.too} ticks in ${T.tooStarts} starts, at 0 or under on ${T.too0} of them (${list(T.by)})`);
});
