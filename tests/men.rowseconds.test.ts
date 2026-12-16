// THE SECONDS OF A BUILT ROW BY PLACE AND COUNT (the manager's M83, Dec 2, 2026): `rowSeconds` of
// src/scenes/sal/puppet/rowseconds.ts. "Deal the draw" is to have one built performance for each place and
// each count of cards; the reader takes its length from `drawnByPlace` of the scene's seconds.json where
// that has one, and the performance's length from `drawn` or `drawnByArgs` where it has none. It is read only while
// config.game.orderedRowsWhole is true. The test reads no clock: the limit below is the runner's only.
import { afterEach, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import builtSeconds from "../src/scenes/sal/built/seconds.json";
import { ACTIONS, drawnSeconds } from "../src/scenes/sal/puppet/actions";
import {
  drawPiecesSeconds,
  drawRoundOf,
  placeAndCount,
  rowSeconds,
  useRowTable,
  type DrawPieces,
  type RowTable,
} from "../src/scenes/sal/puppet/rowseconds";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const { drawn, drawnByArgs } = builtSeconds;
/** A made-up table: the draw's rows by count, one list for each place. Donnie has no row for three cards; Vince's two-card row is null. */
const MADE_UP: RowTable = {
  drawn, drawnByArgs,
  drawnByPlace: { sal: { "deal the draw": { Donnie: [1.6, 2], You: [1.7, 2.1, 2.5], Vince: [1.8, null, 2.6] }, "dealer draws": { Sal: [1.5, 1.9, 2.3] } } },
};

afterEach(() => useRowTable(null));

describe("the seconds of a built row by place and count (M83)", () => {
  it("the scene's table has no lengths by place and count today, so every answer is the variant's, as before", () => {
    expect((builtSeconds as RowTable).drawnByPlace).toBeUndefined();
    let asked = 0;
    for (const [action, def] of Object.entries(ACTIONS)) {
      for (let v = 0; v < Math.max(def.variants, def.byArgs ?? 0); v++) {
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

  it("Donnie drawing three picks a nonzero performance even when the trial has no third length at his seat", () => {
    const action = "deal the draw", args = ["Donnie", 3] as const;
    const v = ACTIONS[action]!.variantOf!(args);
    expect(v).toBeGreaterThan(0);
    expect(drawn.sal[action][v]).toBeUndefined();
    const seconds = drawnByArgs.sal[action][v]!;
    expect(seconds).toBeGreaterThan(0);
    useRowTable(MADE_UP);
    expect(rowSeconds("sal", action, v, args, "Sal")).toBe(seconds);
    // Trial values must be read locally, in priority order, even if the real list holds this pick.
    const at = (n: number | null) => ({ sal: { [action]: Array(v + 1).fill(n) } });
    useRowTable({ drawn: at(3.25), drawnByArgs: at(2.75) });
    expect(rowSeconds("sal", action, v, args, "Sal")).toBe(3.25);
    useRowTable({ drawn: at(null), drawnByArgs: at(2.75) });
    expect(rowSeconds("sal", action, v, args, "Sal")).toBe(2.75);
    useRowTable({ drawn });
    expect(rowSeconds("sal", action, v, args, "Sal")).toBeNull();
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

  it("way (ii) one sweep (drawPieces): take-up on first drawing seat, cards per place, put-down + sweep on last seat including Sal drawing 0", () => {
    const pieces: DrawPieces = {
      takeUp: 0.8,
      putDown: 0.467,
      cardByPlace: { Donnie: 0.467, You: 0.467, Vince: 0.467, Sal: 0.467 },
      sweepByPlace: { Donnie: 0.467, You: 0.467, Vince: 0.467, Sal: 0.467 },
    };
    const table: RowTable = { drawn, drawnByArgs, drawPieces: { sal: pieces } };
    useRowTable(table);
    expect((builtSeconds as RowTable).drawPieces).toBeUndefined();
    // Donnie is first and draws 3 cards: takeUp + 3 * card = 0.8 + 1.401 = 2.201
    expect(rowSeconds("sal", "deal the draw", 0, ["Donnie", 3], "Sal", { deckUp: false, drawnPlaces: ["Donnie"], lastInRound: false })).toBeCloseTo(2.201, 6);
    // You draws 2 cards after Donnie (deck already up): 2 * card = 0.934
    expect(rowSeconds("sal", "deal the draw", 0, ["You", 2], "Sal", { deckUp: true, drawnPlaces: ["Donnie", "You"], lastInRound: false })).toBeCloseTo(0.934, 6);
    // Vince draws 0 cards mid-round: null (does not fall back to 4.133 s)
    expect(rowSeconds("sal", "deal the draw", 0, ["Vince", 0], "Sal", { deckUp: true, drawnPlaces: ["Donnie", "You"], lastInRound: false })).toBeNull();
    // Sal draws 0 cards last in round after Donnie and You drew: putDown + 2 sweeps = 3 * 0.467 = 1.401
    expect(rowSeconds("sal", "dealer draws", 0, [0], "Sal", { deckUp: true, drawnPlaces: ["Donnie", "You"], lastInRound: true })).toBeCloseTo(1.401, 6);
    // Sal draws 3 cards last in round after Donnie, You, Vince drew: 3 cards + putDown + 4 sweeps = 8 * 0.467 = 3.736
    expect(
      rowSeconds("sal", "dealer draws", 0, [3], "Sal", { deckUp: true, drawnPlaces: ["Donnie", "You", "Vince", "Sal"], lastInRound: true }),
    ).toBeCloseTo(3.736, 6);
    // Nobody drew any card at all (Sal draws 0, deckUp false): null
    expect(rowSeconds("sal", "dealer draws", 0, [0], "Sal", { deckUp: false, drawnPlaces: [], lastInRound: true })).toBeNull();
    // Sal folded before draw, so Vince is lastInRound and draws 1 card after Donnie: 1 card + putDown + 2 sweeps = 4 * 0.467 = 1.868
    expect(rowSeconds("sal", "deal the draw", 0, ["Vince", 1], "Sal", { deckUp: true, drawnPlaces: ["Donnie", "Vince"], lastInRound: true })).toBeCloseTo(1.868, 6);
    // Incomplete pieces fall back to drawn
    const partial: DrawPieces = { ...pieces, cardByPlace: { Donnie: 0.467 } };
    expect(drawPiecesSeconds(partial, "Vince", 1, { deckUp: true, drawnPlaces: ["Donnie", "Vince"], lastInRound: false })).toBeUndefined();
  });

  it("in a night with key true and drawPieces (silent lengths): Sal's draw rows follow way (ii) piece sums and engine floor", () => {
    const pieces: DrawPieces = {
      takeUp: 0.8,
      putDown: 0.467,
      cardByPlace: { Donnie: 0.467, You: 0.467, Vince: 0.467, Sal: 0.467 },
      sweepByPlace: { Donnie: 0.467, You: 0.467, Vince: 0.467, Sal: 0.467 },
    };
    useRowTable({ drawn, drawnByArgs, drawPieces: { sal: pieces } });
    const c = { ...config, game: { ...config.game, orderedRowsWhole: true } } as typeof config;
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true, config: c });
    const world = night.engine.world as World;
    const seen = new Set<number>();
    let checked = 0;
    let takeUps = 0;
    let sweeps = 0;
    while (!world.game.over && world.tick < 30000) {
      night.engine.step(1);
      const s = world.men.Sal;
      if ((s.action !== "deal the draw" && s.action !== "dealer draws") || seen.has(s.actionSince)) continue;
      seen.add(s.actionSince);
      const { place, count } = placeAndCount(s.args, "Sal");
      const draw = drawRoundOf(world.game.view, place, count);
      expect(draw).toBeDefined();
      const by = drawPiecesSeconds(pieces, place, count, draw!);
      const engineTicks = (s.engineUntil as number) - s.actionSince;
      if (by === null || by === undefined) {
        expect(s.actionUntil - s.actionSince).toBe(engineTicks);
      } else {
        const rowTicks = Math.max(k, Math.floor(Math.round(by * config.clock.tickHz) / k) * k);
        expect(s.actionUntil - s.actionSince, `${s.action} ${s.args.join(",")} at tick ${s.actionSince}`).toBe(Math.max(engineTicks, rowTicks));
        if (!draw!.deckUp && (count ?? 0) > 0) takeUps++;
        if (draw!.lastInRound && draw!.drawnPlaces.length > 0) sweeps++;
      }
      checked++;
    }
    console.log(`MEASURED, seed 2 (silent lengths), key true, drawPieces way (ii): ${checked} draw rows checked, ${takeUps} take-ups, ${sweeps} one-sweep ends`);
    expect(checked).toBeGreaterThan(8);
    expect(takeUps).toBeGreaterThan(0);
    expect(sweeps).toBeGreaterThan(0);
  }, 120_000);
});
