// THE SECONDS OF A BUILT ROW BY PLACE AND COUNT (the manager's M83, Dec 2, 2026): `rowSeconds` of
// src/scenes/sal/puppet/rowseconds.ts. "Deal the draw" is to have one built performance for each place and
// each count of cards; the reader takes its length from `drawnByPlace` of the scene's seconds.json where
// that has one, and the variant's length from `drawn` where it has none. It is read only while
// config.game.orderedRowsWhole is true. The test reads no clock: the limit below is the runner's only.
import { afterEach, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import builtSeconds from "../src/scenes/sal/built/seconds.json";
import { ACTIONS, drawnSeconds } from "../src/scenes/sal/puppet/actions";
import { placeAndCount, rowSeconds, useRowTable, type RowTable } from "../src/scenes/sal/puppet/rowseconds";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const drawn = (builtSeconds as RowTable).drawn;
/** A made-up table: the draw's rows by count, one list for each place. Donnie has no row for three cards; Vince's two-card row is null. */
const MADE_UP: RowTable = {
  drawn,
  drawnByPlace: { sal: { "deal the draw": { Donnie: [1.6, 2], You: [1.7, 2.1, 2.5], Vince: [1.8, null, 2.6] }, "dealer draws": { Sal: [1.5, 1.9, 2.3] } } },
};

afterEach(() => useRowTable(null));

describe("the seconds of a built row by place and count (M83)", () => {
  it("the scene's table has no lengths by place and count today, so every answer is the variant's, as before", () => {
    expect((builtSeconds as RowTable).drawnByPlace).toBeUndefined();
    let asked = 0;
    for (const [action, def] of Object.entries(ACTIONS)) {
      for (let v = 0; v < def.variants; v++) {
        for (const args of [[], ["Donnie", 3], ["You", 1], ["Vince", 2], [2]] as (string | number)[][]) {
          expect(rowSeconds("sal", action, v, args, "Sal"), `${action} #${v} ${args.join(",")}`).toBe(drawnSeconds("sal", action, v));
          asked++;
        }
      }
    }
    expect(asked).toBeGreaterThan(200);
    expect(rowSeconds("vince", "deal the draw", 0, ["You", 2], "Vince")).toBeNull();
  });

  it("the place is the first seat the action names, or the man himself; the count is its first number", () => {
    expect(placeAndCount(["Donnie", 3], "Sal")).toEqual({ place: "Donnie", count: 3 });
    expect(placeAndCount([2], "Sal")).toEqual({ place: "Sal", count: 2 });
    expect(placeAndCount([], "Sal")).toEqual({ place: "Sal", count: null });
    expect(placeAndCount(["You", "Vince"], "Sal")).toEqual({ place: "You", count: null });
  });

  it("with a table by place and count: that length where it has one, the variant's where it has none", () => {
    useRowTable(MADE_UP);
    const variants = drawnSeconds("sal", "deal the draw", 0) as number;
    expect(variants).toBeGreaterThan(0);
    expect(rowSeconds("sal", "deal the draw", 0, ["You", 1], "Sal")).toBe(1.7);
    expect(rowSeconds("sal", "deal the draw", 0, ["You", 3], "Sal")).toBe(2.5);
    expect(rowSeconds("sal", "deal the draw", 0, ["Donnie", 2], "Sal")).toBe(2);
    expect(rowSeconds("sal", "dealer draws", 0, [2], "Sal")).toBe(1.9);
    // no entry, a null, a count that is no whole number of cards, a place the table does not name: the variant's
    expect(rowSeconds("sal", "deal the draw", 0, ["Donnie", 3], "Sal")).toBe(variants);
    expect(rowSeconds("sal", "deal the draw", 0, ["Vince", 2], "Sal")).toBe(variants);
    expect(rowSeconds("sal", "deal the draw", 0, ["You", 0], "Sal")).toBe(variants);
    expect(rowSeconds("sal", "deal the draw", 0, ["You", 1.5], "Sal")).toBe(variants);
    expect(rowSeconds("sal", "deal the draw", 0, ["You", 4], "Sal")).toBe(variants);
    expect(rowSeconds("sal", "deal the draw", 0, ["Nobody", 1], "Sal")).toBe(variants);
    // another action is never read by place
    expect(rowSeconds("sal", "deal", 1, ["You", 1], "Sal")).toBe(drawnSeconds("sal", "deal", 1));
    // and the scene's own table comes back
    useRowTable(null);
    expect(rowSeconds("sal", "deal the draw", 0, ["You", 1], "Sal")).toBe(variants);
  });

  it("in a night with the key true (a trial in memory): each of Sal's draws lasts its own row by place and count, and never less than the engine's seconds", () => {
    useRowTable(MADE_UP);
    const c = { ...config, game: { ...config.game, orderedRowsWhole: true } } as typeof config;
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true, config: c });
    const world = night.engine.world as World;
    const seen = new Set<number>();
    const counts = { byPlace: 0, byVariant: 0 };
    while (!world.game.over && world.tick < 30000) {
      night.engine.step(1);
      const s = world.men.Sal;
      if ((s.action !== "deal the draw" && s.action !== "dealer draws") || seen.has(s.actionSince)) continue;
      seen.add(s.actionSince);
      const { place, count } = placeAndCount(s.args, "Sal");
      const by = count === null ? null : MADE_UP.drawnByPlace?.sal?.[s.action]?.[place]?.[count - 1];
      const row = typeof by === "number" ? by : (drawnSeconds("sal", s.action, s.variant) as number);
      if (typeof by === "number") counts.byPlace++;
      else counts.byVariant++;
      const rowTicks = Math.max(k, Math.floor(Math.round(row * config.clock.tickHz) / k) * k);
      const engineTicks = (s.engineUntil as number) - s.actionSince;
      expect(s.actionUntil - s.actionSince, `${s.action} ${s.args.join(",")} at tick ${s.actionSince}`).toBe(Math.max(engineTicks, rowTicks));
    }
    console.log(`MEASURED, seed 2, key true, a made-up table: Sal's draws read by place and count ${counts.byPlace}, by the variant's length ${counts.byVariant}`);
    expect(counts.byPlace).toBeGreaterThan(5);
  }, 120_000);
});
