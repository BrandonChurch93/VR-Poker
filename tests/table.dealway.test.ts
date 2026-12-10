// Bar D1 (words: stills/table_builder_twenty/dealway.bar.words.txt): a card on a way of the table's does not
// go through a thing that stands on the table. night.first, seed 3, the world alone, ticks 1 to 5,300 (the
// night's first deal and its first gather). Nine points of the card (its middle, four corners, four edge
// middles, turned by its own turn) against every thing on the table in no hand that is no card and on no way:
// a point counts when it is inside the thing's outline seen from above, over its underside and more than
// 0.5 mm under its top.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";
import { kindOf, qTurn } from "../src/scenes/table";
import { footprintOf } from "../src/scenes/table/landing";
import { halfOf } from "../src/scenes/table/things";

const UNDER_TOP_M = 0.0005;
const LAST_TICK = 5300;

const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let odd = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
};

describe("a card on a way and the things that stand on the table (bar D1)", () => {
  it("night.first, seed 3, ticks 1 to 5,300: on no tick is a point of a card on a way inside the body of a standing thing", async () => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const cs = kindOf("card").size;
    const pts: [number, number, number][] = [];
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) pts.push([(a * cs[0]) / 2, 0, (b * cs[2]) / 2]);
    const by = new Map<string, { ticks: number; cards: Set<string>; deep: number; at: string }>();
    let cardTicks = 0, hitTicks = 0;
    for (let i = 0; i < LAST_TICK && !world.game.over; i++) {
      night.engine.step(1);
      const list = world.things.list as Thing[];
      let stand: Thing[] | null = null;
      for (const t of list) {
        if (!t || t.kind !== "card" || t.heldBy !== null || t.data?.path !== true || t.where === "away") continue;
        cardTicks++;
        stand ??= list.filter((m) => m && m.kind !== "card" && m.where === "table" && m.heldBy === null && m.data?.path !== true);
        let hit = false;
        for (const m of stand) {
          if (Math.hypot(m.p[0] - t.p[0], m.p[2] - t.p[2]) > 0.3) continue;
          const poly = footprintOf(m), top = m.p[1] + halfOf(m), under = m.p[1] - halfOf(m);
          let deep = 0;
          for (const p of pts) {
            const v = qTurn(t.q, p);
            const y = t.p[1] + v[1];
            if (y > under - 0.00005 && top - y > UNDER_TOP_M && top - y > deep && inside(poly, t.p[0] + v[0], t.p[2] + v[2])) deep = top - y;
          }
          if (deep === 0) continue;
          hit = true;
          const k = `${m.id} (${m.kind}, owner ${String(m.owner)})`;
          const e = by.get(k) ?? { ticks: 0, cards: new Set<string>(), deep: 0, at: "" };
          e.ticks++; e.cards.add(t.id);
          if (deep > e.deep) { e.deep = deep; e.at = `${t.id} on tick ${world.tick}`; }
          by.set(k, e);
        }
        if (hit) hitTicks++;
      }
    }
    const rows = [...by.entries()].sort((a, b) => b[1].deep - a[1].deep).map(([k, e]) => `${k}: ${e.ticks} card-ticks, ${e.cards.size} cards, deepest ${(e.deep * 1000).toFixed(2)} mm under its top (${e.at})`);
    console.log(`DEALWAY seed 3, ticks 1 to ${world.tick}: card-ticks on a way ${cardTicks}; with a point in a standing thing's body ${hitTicks}; things gone through ${by.size}\n  ${rows.join("\n  ")}`);
    expect(rows).toEqual([]);
  });
});
