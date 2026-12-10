// THE PLAYER'S ROW, 24 mm FROM CARD TO CARD (the lead's B5880 (2), Dec 10, 2026: form G of
// stills/table_builder_twenty/b5867.print.txt, commit 561ddbaf). The player's five cards were dealt 74 mm apart,
// a row 359.5 mm wide whose first card came to rest under his left hand and whose fifth under his right, and
// came in through the hands (bar D8, read by draw). By sums on seeds 2, 3, 5 and 8 the widest row that reads 0
// cards under a resting hand and 0 card-ticks through one is 24 mm from card to card; nothing else is changed:
// the row's middle, its turn, the roll, the hands' rest, the cards' ways.
//   1  The row: middle (0, 418) mm, 24 mm from card to card along x, not turned.
//   2  On the four seeds, when the player's five cards are dealt: each rests at its place in the row; where two
//      overlap, the later one lies one card's thickness higher, so none lies through another; none lies on or
//      through a standing thing; the row is 159.5 mm wide and all of it on the felt.
// Both rows fail on the code before: there the step is 74 mm.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { kindOf } from "../src/scenes/table";
import { footprintOf } from "../src/scenes/table/landing";
import { ROWS, TABLE, rowPlace } from "../src/scenes/table/layout";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { halfOf } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

const STEP_M = 0.024;
const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};

describe("the player's row, 24 mm from card to card (B5880 (2))", () => {
  it("is five places 24 mm apart about (0, 418) mm, not turned", () => {
    expect(ROWS.You.at).toEqual([0, 0.418]);
    expect(ROWS.You.step).toEqual([STEP_M, 0]);
    expect(ROWS.You.yaw).toBe(0);
    for (let slot = 0; slot < 5; slot++) {
      const at = rowPlace("You", slot);
      expect(at[0]).toBeCloseTo((slot - 2) * STEP_M, 12);
      expect(at[1]).toBeCloseTo(0.418, 12);
    }
  });

  it.each([2, 3, 5, 8])("seed %i: the five dealt cards rest in the row, none through another, none on or through a standing thing", async (seed) => {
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
    expect(row.map((t) => t.id), `five cards at rest in the row by tick ${world.tick}`).toHaveLength(5);
    // The row's width, and all of it on the felt.
    const left = row[0]!.p[0] - card[0] / 2;
    const right = row[4]!.p[0] + card[0] / 2;
    expect(right - left).toBeCloseTo(4 * STEP_M + card[0], 9);
    for (const t of row) for (const sx of [-1, 1]) for (const sz of [-1, 1]) expect(Math.hypot(t.p[0] + (sx * card[0]) / 2, t.p[2] + (sz * card[2]) / 2), `${t.id} on the felt`).toBeLessThan(TABLE.feltRadius);
    // Where two overlap, the later lies a card's thickness higher or more: none through another.
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const a = row[i]!, b = row[j]!;
      if (Math.abs(a.p[0] - b.p[0]) >= card[0]) continue;
      expect(b.p[1] - a.p[1], `${b.id} over ${a.id}, mm`).toBeGreaterThanOrEqual(2 * halfOf(a) - 1e-9);
    }
    // None on or through a standing thing: no point of a card's nine in a thing's outline, no corner of a thing's in the card's.
    const stand = (world.things.list as Thing[]).filter((s) => s && s.kind !== "card" && s.where === "table" && s.heldBy === null);
    for (const t of row) {
      const rect: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => [t.p[0] + (sx! * card[0]) / 2, t.p[2] + (sz! * card[2]) / 2]);
      for (const s of stand) {
        if (Math.hypot(s.p[0] - t.p[0], s.p[2] - t.p[2]) > 0.4) continue;
        const poly = footprintOf(s).map((c) => [c[0], c[1]] as [number, number]);
        let touch = poly.some((c) => inside(rect, c[0], c[1]));
        for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) touch ||= inside(poly, t.p[0] + (sx * card[0]) / 2, t.p[2] + (sz * card[2]) / 2);
        expect(touch, `${t.id} at (${(t.p[0] * 1000).toFixed(1)}, ${(t.p[2] * 1000).toFixed(1)}) mm and ${s.id}`).toBe(false);
      }
    }
  });
});
