// A reading tool of table_builder_twenty's, no bar: the world alone, whole nights (night.first, autoplay) on the
// tree it stands on. For every card that is in no hand, on every tick its row is not its row of the tick before:
// nine points of the card (its middle, four corners, four edge middles, turned by its own turn) against every
// piece of money on the table (stack or roll) whose outline seen from above holds the point: how far the point is
// UNDER that money's top while it is OVER that money's own underside (the point is in the money's body). A flight is a run of such ticks, one after the other, of one card. Reads alone.
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";
import { isMoney } from "../src/scenes/table/money";
import { footprintOf } from "../src/scenes/table/landing";
import { halfOf } from "../src/scenes/table/things";
import { kindOf, qTurn } from "../src/scenes/table";
const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let odd = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
};
interface Flight { how: string; onTop: number; card: string; owner: string; from: number; to: number; deep: number; ticksIn: number; money: string; moneyOwner: string; deepTick: number }
it.each([3, 5, 8])("card dip, seed %i", { timeout: 900_000 }, async (seed) => {
  await readTheList();
  const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = n.engine.world;
  const cs = kindOf("card").size;
  const pts: [number, number, number][] = [];
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) pts.push([(a * cs[0]) / 2, 0, (b * cs[2]) / 2]);
  const was = new Map<string, string>();
  const open = new Map<string, Flight>();
  const done: Flight[] = [];
  for (let i = 0; i < 400000 && !world.game.over; i++) {
    n.engine.step(1);
    const list = world.things.list as Thing[];
    let money: Thing[] | null = null;
    for (const t of list) {
      if (!t || t.kind !== "card") continue;
      const row = `${t.where} ${String(t.heldBy)} ${t.p.join(" ")} ${t.q.join(" ")}`;
      const same = was.get(t.id) === row;
      was.set(t.id, row);
      const f = open.get(t.id);
      if (same || t.heldBy !== null || t.where === "away") { if (f) { done.push(f); open.delete(t.id); } continue; }
      money ??= list.filter((m) => m && m.where === "table" && m.heldBy === null && isMoney(m));
      let g = f;
      if (!g) { g = { how: "", onTop: 0, card: t.id, owner: String(t.owner), from: world.tick, to: world.tick, deep: 0, ticksIn: 0, money: "", moneyOwner: "", deepTick: -1 }; open.set(t.id, g); }
      g.to = world.tick;
      let deepNow = 0, by: Thing | null = null, onTopNow = false;
      for (const m of money) {
        if (Math.hypot(m.p[0] - t.p[0], m.p[2] - t.p[2]) > 0.12) continue;
        const poly = footprintOf(m), top = m.p[1] + halfOf(m), under = m.p[1] - halfOf(m);
        for (const p of pts) {
          const v = qTurn(t.q, p);
          const x = t.p[0] + v[0], y = t.p[1] + v[1], z = t.p[2] + v[2];
          if (!inside(poly, x, z)) continue;
          if (Math.abs(y - top) <= 0.0005) onTopNow = true;
          if (y > under - 0.00005 && top - y > deepNow) { deepNow = top - y; by = m; }
        }
      }
      if (onTopNow) g.onTop++;
      if (deepNow > 0.0005) { g.ticksIn++; if (!g.how.includes(`${t.where}/${String(t.data?.path === true)}`)) g.how += `${t.where}/${String(t.data?.path === true)} `; if (deepNow > g.deep) { g.deep = deepNow; g.money = by!.id; g.moneyOwner = String(by!.owner); g.deepTick = world.tick; } }
    }
  }
  for (const f of open.values()) done.push(f);
  const mm = (v: number) => (v * 1000).toFixed(2);
  const dip = done.filter((f) => f.ticksIn > 0);
  console.log(`DIP seed ${seed}: last tick ${world.tick}; flights of cards in no hand ${done.length}; flights with a point of the card in a money's body more than 0.5 mm under its top ${dip.length}; ticks so ${dip.reduce((a, f) => a + f.ticksIn, 0)}; flights with a point within 0.5 mm of a money's top ${done.filter((f) => f.onTop > 0).length}, ticks so ${done.reduce((a, f) => a + f.onTop, 0)}`);
  const by = new Map<string, { n: number; deep: number; over1: number; over5: number }>();
  for (const f of done) {
    const k = `card's owner ${f.owner}`;
    const e = by.get(k) ?? { n: 0, deep: 0, over1: 0, over5: 0 };
    e.n++; by.set(k, e);
  }
  const by2 = new Map<string, { n: number; deep: number; over1: number; over5: number }>();
  for (const f of dip) {
    const k = `card's owner ${f.owner}, money's owner ${f.moneyOwner}, the card's where/on a way [${f.how.trim()}]`;
    const e = by2.get(k) ?? { n: 0, deep: 0, over1: 0, over5: 0 };
    e.n++; e.deep = Math.max(e.deep, f.deep); if (f.deep > 0.001) e.over1++; if (f.deep > 0.005) e.over5++;
    by2.set(k, e);
  }
  console.log(`DIP seed ${seed}: flights by the card's owner: ${[...by.entries()].map(([k, e]) => `${k} ${e.n}`).join("; ")}`);
  for (const [k, e] of by2) console.log(`DIP seed ${seed}: ${k}: flights ${e.n}, deepest ${mm(e.deep)} mm, deeper than 1 mm ${e.over1}, deeper than 5 mm ${e.over5}`);
  for (const f of [...dip].sort((a, b) => b.deep - a.deep).slice(0, 5)) console.log(`DIP seed ${seed}: ${f.card} (owner ${f.owner}) ticks ${f.from} to ${f.to}, ${f.ticksIn} ticks in a body [${f.how.trim()}], deepest ${mm(f.deep)} mm under the top of ${f.money} (owner ${f.moneyOwner}) on tick ${f.deepTick}`);
});
