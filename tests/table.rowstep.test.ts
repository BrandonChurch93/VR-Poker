// THE PLAYER'S ROW FROM CARD TO CARD: A PRINT WITH NO BAR (the lead's B6039 (2), Dec 10, 2026).
// This file held a row that asked 24 mm from card to card (the lead's B5880 (2), form G of
// stills/table_builder_twenty/b5867.print.txt, commit 561ddbaf). By B6039 (2) the 24 mm does not stand as a bar
// of the table: a bar needs a picture or a ruling behind it and this one has sums (on seeds 2, 3, 5 and 8 the
// widest row that reads 0 cards under a resting hand and 0 card-ticks through one is 24 mm from card to card).
// So nothing here is asked: the file prints the row as it is on the tree it lies on, and is not called MET and
// not counted red. A bar for the row's spacing would come from the approved table picture, not from sums.
//   1  The print of the row: its middle, its step along x and z, its turn, its width.
//   2  The print on the four seeds, when the player's five cards are dealt: how many rest at their places in
//      the row, the row's width as dealt, the least height of a later card over an earlier one where two
//      overlap, and which standing things a card lies on or through.
import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { kindOf } from "../src/scenes/table";
import { footprintOf } from "../src/scenes/table/landing";
import { ROWS, TABLE, rowPlace } from "../src/scenes/table/layout";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { halfOf } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

const SUM_STEP_M = 0.024; // the sums' number, printed beside the row's own; no bar (B6039 (2))
const mm = (m: number): string => (m * 1000).toFixed(1);
const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};

describe("the player's row from card to card: a print with no bar (B6039 (2))", () => {
  it("prints the row as it is: middle, step, turn, width (no bar)", () => {
    const card = kindOf("card").size;
    const places = [0, 1, 2, 3, 4].map((slot) => rowPlace("You", slot));
    const width = Math.hypot(places[4]![0] - places[0]![0], places[4]![1] - places[0]![1]) + card[0];
    console.log(`PRINT, NO BAR (B6039 (2)): the player's row: middle (${mm(ROWS.You.at[0])}, ${mm(ROWS.You.at[1])}) mm, step (${mm(ROWS.You.step[0])}, ${mm(ROWS.You.step[1])}) mm, turn ${ROWS.You.yaw}, width ${mm(width)} mm; by sums alone ${mm(SUM_STEP_M)} mm from card to card would be ${mm(4 * SUM_STEP_M + card[0])} mm wide`);
  });

  it.each([2, 3, 5, 8])("seed %i: prints the five dealt cards in the row, their heights where they overlap, and standing things under them (no bar)", async (seed) => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world: World = night.engine.world;
    const card = kindOf("card").size;
    const places = [0, 1, 2, 3, 4].map((slot) => rowPlace("You", slot));
    const atPlace = (t: Thing, slot: number): boolean => Math.abs(t.p[0] - places[slot]![0]) < 1e-9 && Math.abs(t.p[2] - places[slot]![1]) < 1e-9;
    let row: Thing[] = [];
    // To the first tick on which a card lies at each of the five places, none in a hand and none still on its way.
    while (world.tick < 5200 && !world.game.over) {
      night.engine.step(1);
      const cards = (world.things.list as Thing[]).filter((t) => t && t.kind === "card" && t.where === "table" && t.heldBy === null && drawnOnMove(world, t, world.tick) === null);
      row = places.map((_, slot) => cards.find((t) => atPlace(t, slot))).filter((t): t is Thing => Boolean(t));
      if (row.length === 5) break;
    }
    const lines: string[] = [`${row.length} of 5 cards at rest in the row by tick ${world.tick}`];
    if (row.length === 5) {
      // The row's width as dealt, and how many of its corners lie off the felt.
      const left = row[0]!.p[0] - card[0] / 2;
      const right = row[4]!.p[0] + card[0] / 2;
      let off = 0;
      for (const t of row) for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (Math.hypot(t.p[0] + (sx * card[0]) / 2, t.p[2] + (sz * card[2]) / 2) >= TABLE.feltRadius) off++;
      lines.push(`width ${mm(right - left)} mm, corners off the felt ${off}`);
      // Where two overlap: the least height of the later over the earlier, in card's thicknesses.
      let pairs = 0, least = Infinity;
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
        const a = row[i]!, b = row[j]!;
        if (Math.abs(a.p[0] - b.p[0]) >= card[0]) continue;
        pairs++;
        least = Math.min(least, (b.p[1] - a.p[1]) / (2 * halfOf(a)));
      }
      lines.push(pairs === 0 ? "no two cards overlap" : `${pairs} pairs overlap, the later over the earlier by ${least.toFixed(2)} of a card's thickness at the least`);
      // Standing things a card lies on or through: a point of a card's nine in a thing's outline, or a corner of a thing's in the card's.
      const stand = (world.things.list as Thing[]).filter((s) => s && s.kind !== "card" && s.where === "table" && s.heldBy === null);
      const on: string[] = [];
      for (const t of row) {
        const rect: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => [t.p[0] + (sx! * card[0]) / 2, t.p[2] + (sz! * card[2]) / 2]);
        for (const s of stand) {
          if (Math.hypot(s.p[0] - t.p[0], s.p[2] - t.p[2]) > 0.4) continue;
          const poly = footprintOf(s).map((c) => [c[0], c[1]] as [number, number]);
          let touch = poly.some((c) => inside(rect, c[0], c[1]));
          for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) touch ||= inside(poly, t.p[0] + (sx * card[0]) / 2, t.p[2] + (sz * card[2]) / 2);
          if (touch) on.push(`${t.id} and ${s.id}`);
        }
      }
      lines.push(on.length === 0 ? "no card on or through a standing thing" : `on or through a standing thing: ${on.slice(0, 6).join(", ")}${on.length > 6 ? ` and ${on.length - 6} more` : ""}`);
    }
    console.log(`PRINT, NO BAR (B6039 (2)): seed ${seed}: ${lines.join("; ")}`);
  });
});
