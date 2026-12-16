// A MAN'S ROW WAITS FOR HIS GLASS: src/scenes/table/rowwait.ts by itself (the lead's B9312, Dec 16, 2026).
//
// The table of a real night, engine only: night.first, seed 1987, the player's fold 480 ticks late by the app's
// own autoplay switch (tests/table.fanclear.test.ts, row 15, has it as drawn). On tick 24388 Vince's turn has
// been shown inside a sip of his and his row lies, owed its way up. Each case below asks rowwait.ts on a COPY of
// that table (structuredClone), with the game's view and his state as they are or as a later tick could have
// them, handed in as arguments: nothing is written to the night.
//
//   1. On the tick itself: the five cards lie in his row, owed, none in his hand.
//   2. While his glass may be in his hand the step takes nothing up, on any tick.
//   3. His hand free and the cards still his: the row goes up on that tick, five cards, the word gone.
//   4. He has folded (the view says so; and by the fold's own discard): nothing goes up, then or after.
//   5. The hand is at its showdown, at the pot, or over, or he is not in it: nothing goes up, the word gone.
//   6. After an exchange (forgetRowOwed, as index.ts calls it at cards_swapped): nothing goes up.
//   7. Sal and Donnie, and Vince out of a sip (his hand free, or on a cut sip's way home, which no night has
//      at a turn), do not wait: the caller takes the row up as before.
//   8. The first safe tick: at once after a sip that ran its ticks out; after a cut sip's way home, not before.
//
// COMMAND  cd <worktree>; TMPDIR=/dev/shm/vrp-t21/tmp npx vitest run tests/table.rowwait.test.ts

import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { ManState, Thing, ThingsSlice, World } from "../src/core/world";
import type { TableView } from "../src/game/events";
import { sipHomeTicks } from "../src/scenes/men/holds";
import { cardsAt, spotOf } from "../src/scenes/table/cards";
import { mayCarryOn } from "../src/scenes/table/glasshold";
import { forgetRowOwed, rowOwedUp, rowWaitsForGlass, stepRowsOwedUp } from "../src/scenes/table/rowwait";
import { readTheList } from "../src/sound/testing/listread";

const LATE = { seed: 1987, step: 101, until: 22743 - 1 + 480, at: 24388 };

describe("a man's row waits for his glass (rowwait.ts)", () => {
  it("on the table of a real night: it goes up when his hand is free and the cards are still his, and not after a fold, an exchange or the hand's end", async () => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed: LATE.seed, mode: "capture", autoplay: true });
    const world: World = night.engine.world;
    while (world.tick < LATE.at && !world.game.over) {
      night.engine.step(1);
      world.hands.autoplay = !(world.game.stepNumber === LATE.step && world.game.pending?.actor === "You" && world.tick < LATE.until);
    }
    const tick = world.tick;
    const view = world.game.view!;
    const state = world.men.Vince;
    const his = (things: ThingsSlice) => (things.list as Thing[]).filter((t) => t.kind === "card" && t.data.seat === "Vince");
    const tell = (things: ThingsSlice) => [cardsAt(things, "row", "Vince").length, cardsAt(things, "fan", "Vince").length, his(things).filter((t) => t.data.upOwed !== undefined).length];
    const copy = (): ThingsSlice => structuredClone(world.things);
    const viewWith = (stage: TableView["stage"], seat: Partial<TableView["seats"]["Vince"]> = {}): TableView => ({ ...view, stage, seats: { ...view.seats, Vince: { ...view.seats.Vince, ...seat } } });
    const free: ManState = { ...state, action: "idle", actionSince: tick - 100000, cut: false, cutOf: null, befores: [] } as ManState;
    const freed = { men: { Vince: free } };

    // 1. The night itself.
    expect([tick, state.action, world.game.pending?.what, world.game.pending?.actor, view.stage], "the tick: his turn, inside his sip").toEqual([LATE.at, "sip", "turn", "Vince", "after_draw"]);
    expect(mayCarryOn(world, "Vince", tick), "his glass may be in his hand").toBe(true);
    expect(tell(world.things), "row, hand, owed").toEqual([5, 0, 5]);
    expect(rowOwedUp(world.things, "Vince").length).toBe(5);

    // 2. While his glass may be in his hand nothing goes up, whatever the tick.
    for (const later of [tick, tick + 1, tick + 111, tick + 100000]) {
      const things = copy();
      expect(stepRowsOwedUp(things, world, view, later), `tick ${later}`).toEqual([]);
      expect(tell(things), `tick ${later}: row, hand, owed`).toEqual([5, 0, 5]);
    }

    // 3. His hand free, the cards still his: up on that tick, in each stage a man holds cards in.
    for (const stage of ["before_draw", "draw", "after_draw"] as const) {
      const things = copy();
      expect(stepRowsOwedUp(things, freed, viewWith(stage), tick + 112), stage).toEqual(["Vince"]);
      expect(tell(things), `${stage}: row, hand, owed`).toEqual([0, 5, 0]);
      expect(his(things).every((t) => t.data.fanUp === 0), `${stage}: each begins its way up from where it lies`).toBe(true);
      // And once only.
      expect(stepRowsOwedUp(things, freed, viewWith(stage), tick + 113), `${stage}, the tick after`).toEqual([]);
    }

    // 4. He has folded: by the view, and by the cards having gone from his row.
    {
      const things = copy();
      expect(stepRowsOwedUp(things, freed, viewWith("after_draw", { folded: true }), tick + 112), "folded").toEqual([]);
      expect(tell(things), "folded: row, hand, owed").toEqual([5, 0, 0]);
      expect(stepRowsOwedUp(things, freed, view, tick + 113), "folded, a tick after, whatever the view").toEqual([]);
      expect(tell(things)).toEqual([5, 0, 0]);
    }
    {
      const things = copy();
      for (const t of his(things)) t.data.spot = "discards";
      expect(stepRowsOwedUp(things, freed, view, tick + 112), "his cards in the discards").toEqual([]);
      expect(his(things).filter((t) => spotOf(t) === "fan" || t.data.upOwed !== undefined).length, "none in his hand, none owed").toBe(0);
    }

    // 5. The hand is past holding cards, or he is not in it.
    for (const [stage, seat] of [["showdown", {}], ["pot", {}], ["over", {}], ["none", {}], ["ante", {}], ["deal", {}], ["after_draw", { inHand: false }]] as const) {
      const things = copy();
      expect(stepRowsOwedUp(things, freed, viewWith(stage, seat), tick + 112), `${stage} ${JSON.stringify(seat)}`).toEqual([]);
      expect(tell(things), `${stage}: row, hand, owed`).toEqual([5, 0, 0]);
    }
    {
      const things = copy();
      expect(stepRowsOwedUp(things, freed, null, tick + 112), "no view").toEqual([]);
      expect(tell(things)).toEqual([5, 0, 0]);
    }

    // 6. After an exchange the row lies, as any does.
    {
      const things = copy();
      forgetRowOwed(things, "Vince");
      expect(stepRowsOwedUp(things, freed, view, tick + 112), "after forgetRowOwed").toEqual([]);
      expect(tell(things)).toEqual([5, 0, 0]);
    }

    // 7. Who waits: Vince with his glass in his hand, and no one else.
    {
      const things = copy();
      forgetRowOwed(things, "Vince");
      expect(rowWaitsForGlass(things, freed, "Vince", tick), "Vince, his hand free").toBe(false);
      // A turn on a cut sip's way home is taken up at once, as before: no night has one (the lead's B8735, B9100).
      const homing = { men: { Vince: { ...state, action: "idle", actionSince: tick - 4, cut: true, cutOf: { action: "sip" }, befores: [{ action: "sip", variant: state.variant, since: state.actionSince, line: null, lineSince: 0 }] } as ManState } };
      expect([mayCarryOn(homing, "Vince", tick), rowWaitsForGlass(things, homing, "Vince", tick)], "Vince, walking a cut sip home").toEqual([true, false]);
      expect(rowWaitsForGlass(things, { men: { Sal: state } }, "Sal", tick), "Sal").toBe(false);
      expect(rowWaitsForGlass(things, { men: { Donnie: state } }, "Donnie", tick), "Donnie").toBe(false);
      expect(tell(things), "no word given").toEqual([5, 0, 0]);
      expect(rowWaitsForGlass(things, world, "Vince", tick), "Vince, in his sip").toBe(true);
      expect(tell(things)).toEqual([5, 0, 5]);
    }

    // 8. The first tick his hand is free. A sip that ran its ticks out: at once. A sip that was cut, or one
    //    whose span is not written: when its way home is over (sipHomeTicks), and not before.
    {
      const home = sipHomeTicks("Vince");
      const since = state.actionSince;
      const span = state.actionUntil - state.actionSince;
      expect([since, span, home], "the sip's first tick, its ticks, and a cut sip's way home").toEqual([24284, 216, 112]);
      const sip = { action: "sip", variant: state.variant, since, line: null, lineSince: 0 };
      const after = (at: number, more: Partial<ManState>, written = true) => ({ men: { Vince: { ...state, action: "idle", actionSince: at, actionUntil: at + 16, cut: false, cutOf: null, befores: [written ? { ...sip, span } : sip], ...more } as ManState } });
      const goes = (w: ReturnType<typeof after>, t: number) => stepRowsOwedUp(copy(), w, view, t).length === 1;
      const whole = after(since + span, {});
      expect([goes(whole, since + span), goes(whole, since + span + 1)], "run out: up on the first tick after").toEqual([true, true]);
      const cut = after(since + 116, { cut: true, cutOf: { action: "sip" } as ManState["cutOf"] });
      expect([goes(cut, since + 117), goes(cut, since + 116 + home), goes(cut, since + 116 + home + 1)], "cut 116 ticks in: waits its way home out, then up").toEqual([false, false, true]);
      const early = after(since + 116, {});
      expect([goes(early, since + 117), goes(early, since + 116 + home), goes(early, since + 116 + home + 1)], "ended early, no cut written: the same").toEqual([false, false, true]);
      const bare = after(since + span, {}, false);
      expect([goes(bare, since + span), goes(bare, since + span + home), goes(bare, since + span + home + 1)], "no span written: the same").toEqual([false, false, true]);
    }
  }, 120_000);
});
