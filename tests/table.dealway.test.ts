// THE DEAL'S WAY IS FREE OF SAL'S PILES (the lead's B8045 and B8048, Dec 15, 2026: a free band for the cards,
// the piles turned and moved the least rather than a card floated over them).
// 1. From the layout alone: every straight way from the deck and from where a dealt card is first seen on its
//    way (the second deal place) to each of Vince's five places passes BAND_M or more from both of Sal's
//    piles' outlines, with MORE more stacks laid on them (their scatter read). A card's half diagonal is
//    54.6 mm: a card on such a way, however it is turned, is over neither pile.
// 2. Played: night.first, seed 2, the world alone, the first TICKS ticks. On every tick every card on a way (in the air) is
//    read against every stack of Sal's that lies at rest in his piles: on no tick are the two outlines over
//    one another. The least gap and the cards' most height over the felt are printed as measures.
// Asserted by ticks and millimetres. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import { setPictureT } from "../src/scenes/table";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE, rowPlace } from "../src/scenes/table/layout";
import { makeMoney } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

type Flat = [number, number];
const BAND_M = 0.058;
const MORE = 120;
const TICKS = 30000;
const DECK: Flat = [-0.027, -0.367];
const SECOND: Flat = [-0.073, -0.327];

/** The least distance from an outline's corners and edges to the stretch a to b (0 where they cross). */
const toStretch = (o: readonly Flat[], a: Flat, b: Flat): number => gapBetween(o as Flat[], [a, b, b, a] as Flat[]);

describe("the deal's way to Vince is free of Sal's piles (B8045, B8048)", () => {
  it(`the layout: every straight way from the two deal places to Vince's five places passes ${BAND_M * 1000} mm or more from every stack of Sal's two piles (${MORE} more laid)`, () => {
    const world = emptyWorld(config, config.seed);
    setPictureT(world.things);
    makeMoney(world.things, "Sal", MORE, 0);
    const mine = world.things.list.filter((t) => t.where === "table" && t.kind === "stack" && t.owner === "Sal");
    expect(mine.length).toBeGreaterThan(MORE);
    let least = Infinity, which = "";
    for (const s of mine) {
      const o = footprintOf(s).map((c) => [c[0], c[1]] as Flat);
      for (const from of [DECK, SECOND]) for (let slot = 0; slot < 5; slot++) {
        const g = toStretch(o, from, rowPlace("Vince", slot) as Flat);
        if (g < least) { least = g; which = `${s.id} (pile ${String(s.data.pile)}), from (${from[0]}, ${from[1]}) to Vince's place ${slot + 1}`; }
      }
    }
    console.log(`[deal way] the layout: ${mine.length} stacks of Sal's; the nearest way passes ${(least * 1000).toFixed(1)} mm from ${which}`);
    expect(least, which).toBeGreaterThanOrEqual(BAND_M);
  });

  it(`night.first, seed 2, the first ${TICKS} ticks: on no tick is a card on its way over a stack of Sal's piles at rest`, async () => {
    await readTheList();
    const n = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    const half = kindOf("card").size[1] / 2;
    let over = 0, least = Infinity, leastAt = "", high = 0, read = 0, ways = 0;
    const seen = new Set<string>();
    for (let i = 0; i < TICKS && !world.game.over; i++) {
      n.engine.step(1);
      const list = world.things.list;
      const piles: Thing[] = [];
      for (const t of list) if (t && t.kind === "stack" && t.owner === "Sal" && t.where === "table" && t.heldBy === null && t.data.spot !== "pot" && t.data.path !== true) piles.push(t);
      if (piles.length === 0) continue;
      for (const c of list) {
        if (!c || c.kind !== "card" || c.data.path !== true || c.where !== "air") continue;
        read += 1;
        if (!seen.has(`${c.id}@${String(c.data.pathFrom ?? "")}`)) { seen.add(`${c.id}@${String(c.data.pathFrom ?? "")}`); ways += 1; }
        if (Math.hypot(c.p[0] + 0.28, c.p[2] + 0.3) > 0.2) continue;
        const o = footprintOf(c).map((p) => [p[0], p[1]] as Flat);
        for (const s of piles) {
          const g = gapBetween(o, footprintOf(s).map((p) => [p[0], p[1]] as Flat));
          if (g <= 0) over += 1;
          if (g < least) { least = g; leastAt = `${c.id} to ${s.id} at tick ${world.tick}, the card at (${c.p[0].toFixed(3)}, ${c.p[2].toFixed(3)})`; }
        }
        high = Math.max(high, c.p[1] - half - TABLE.feltY);
      }
    }
    console.log(`[deal way] night.first seed 2, ${world.tick} ticks: ${read} card-ticks on a way read; the least gap of a card on its way to a stack of Sal's piles ${(least * 1000).toFixed(1)} mm (${leastAt}); card-ticks over a stack ${over}; the cards' most height over the felt near his piles ${(high * 1000).toFixed(1)} mm (a measure)`);
    expect(read).toBeGreaterThan(100);
    expect(over).toBe(0);
  }, 600_000);
});
