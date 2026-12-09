// WHAT THE SEARCH FOR A MADE THING'S PLACE ASKS OF THE OUTLINES (src/scenes/table/bought.ts, `clearBeside`).
// MEASURED on 086a04a1 (table_builder_twenty, Dec 9, 2026, 30 single reads, each in a table of its own, read
// alone; the headset UNKNOWN): with Donnie's stack on the one strip beside the camera's first served place
// that is clear of the card places, the pot's disc and the line, the search walks its whole grid (4 rows, 4
// sides, 31 slides: 496 places) and the tick on which the print is made took 14.75 to 23.93 ms, against 0.54
// to 1.10 ms on the line, where nothing is searched. The time went into the walk of two outlines' edges
// (landing.ts, gapBetween), asked at every place for every thing on the table.
//
// A time is no row here (it is another on every machine). The row counts the walks instead: gapBetween as
// bought.ts is handed it, wrapped by this file alone, on the one tick on which the print is made. The bar is
// by reason, not by a read: a place of the grid has at most a handful of outlines near enough to be walked
// (what it comes out of, and what stands within its own circle), so no more than FOUR walks a place on the
// average over the whole grid. No bar in ms is made here; that is the lead's to rule.
import { describe, expect, it, vi } from "vitest";

const walks = vi.hoisted(() => ({ n: 0 }));
vi.mock("../src/scenes/table/landing", async (importOriginal) => {
  const real = await importOriginal<typeof import("../src/scenes/table/landing")>();
  return { ...real, gapBetween: (a: Parameters<typeof real.gapBetween>[0], b: Parameters<typeof real.gapBetween>[1]) => { walks.n++; return real.gapBetween(a, b); } };
});

import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx } from "../src/core/world";
import { TABLE, kindOf, makeThing, system } from "../src/scenes/table";
import { MADE, servePlacesOf } from "../src/scenes/table/bought";
import { qAxis } from "../src/scenes/table/kinds";

const clock = clockNumbers();
const PLACES = MADE.rowsMost * 4 * (2 * MADE.slidesMost + 1);
const WALKS_A_PLACE_MOST = 4;

const read = (also: readonly (readonly [string, number, number])[]): { before: number; make: number; at: readonly [number, number] } => {
  const place = servePlacesOf("camera")[0]!;
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (): number => { world.tick = tick; walks.n = 0; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; world.shop.made = []; tick++; return walks.n; };
  for (let i = 0; i < 3; i++) step();
  makeThing(world.things, "camera", [place.at[0]!, TABLE.feltY + kindOf("camera").size[1] / 2, place.at[1]!], { id: "bought.1", owner: "You", q: qAxis([0, 1, 0], place.yaw), data: { bought: "bought.1", item: "camera" } });
  also.forEach(([kind, x, z], n) => makeThing(world.things, kind, [x, TABLE.feltY + kindOf(kind).size[1] / 2, z], { id: `also.${n}`, owner: "Donnie" }));
  for (let i = 0; i < 29; i++) step();
  const before = step();
  world.shop.made = [{ id: "made.1", kind: "print", count: 1, from: "bought.1" }];
  const make = step();
  const t = world.things.list.find((g) => g && g.id === "made.1")!;
  return { before, make, at: [t.p[0], t.p[2]] };
};

describe("what the search for a made thing's place asks of the outlines", () => {
  it(`the camera at its first served place with a stack on the one clear strip beside it: the tick on which the print is made walks two outlines' edges no more than ${WALKS_A_PLACE_MOST} times a place of the grid`, () => {
    const bare = read([]);
    const full = read([["stack", 0.15, 0.2855]]);
    console.log(`MEASURED ${PLACES} places in the grid; walks of two outlines on the made tick: ${bare.make} with the strip free (the print at (${bare.at[0].toFixed(4)}, ${bare.at[1].toFixed(4)})), ${full.make} with a stack on it (the print at (${full.at[0].toFixed(4)}, ${full.at[1].toFixed(4)})); on the tick before, no made row: ${bare.before} and ${full.before}; the bar ${WALKS_A_PLACE_MOST * PLACES}`);
    // The search did run its whole grid: the print is not at the strip.
    expect(Math.hypot(full.at[0] - 0.15, full.at[1] - 0.2555), "the stack case is the whole-grid case").toBeGreaterThan(0.05);
    expect(full.make, "with a stack on the strip").toBeLessThanOrEqual(WALKS_A_PLACE_MOST * PLACES);
    expect(bare.make, "with the strip free").toBeLessThanOrEqual(WALKS_A_PLACE_MOST * PLACES);
  });
});
