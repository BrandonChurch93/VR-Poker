// The tick of a use travels with the shop's event (the lead's ruling B429, point 2 (a), Dec 4, 2026). The shop
// takes an event up on the tick of the use or the buy, hands it to the game on the next tick as the player's
// `thing`, and the game says `thing_done` then. The tick of the use is carried on both, so that the talk counts
// the wait before the answer's first line from the use and not from the tick it heard. Nothing takes a tick
// off anywhere: the number is the shop's own `dispatchedTick`, passed along. Nights played through the whole
// game, no browser, nothing drawn.
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { presetOfGag, SHOP_GAGS } from "../src/shop/gags";
import { SHOP_EVENTS } from "../src/talk/data";

interface Told { name: string; tick: number; happenedTick: number | undefined; worldTick: number }

/** A gag's night played to its end: every `thing_done` the game said, with the world's tick it was said on. */
const play = (event: string) => {
  const night = startNight({ preset: presetOfGag(event) });
  const told: Told[] = [];
  for (let t = 0; t < SHOP_GAGS[event].seconds * config.clock.tickHz; t++) {
    const worldTick = night.engine.world.tick;
    night.engine.step(1);
    for (const h of night.engine.world.game.happenings) {
      if (h.kind === "thing_done") told.push({ name: h.name, tick: h.tick, happenedTick: h.happenedTick, worldTick });
    }
  }
  return { told, given: night.set.shop.dispatchedEvents() };
};

// One night of each kind of event, and the three whose answers came 1.5 s later for the one tick (pass 37).
const NIGHTS = ["buy.lighter", "use.boombox.play", "hands.drink.sal", "hands.drink.vince", "hands.peanut.vince", "temper.vince.3", "use.hairspray.fire.donnie"];

describe("the tick of a use is carried from the shop through the game's `thing_done`", () => {
  test.each(NIGHTS)("%s: every event of the shop is said by the game once, carrying the tick the shop took it up on", (event) => {
    expect(SHOP_EVENTS.some((row) => row.event === event), event).toBe(true);
    const { told, given } = play(event);
    expect(given.length, "events of the shop in this night").toBeGreaterThan(0);
    expect(given.some((g) => g.event === event), `${event} is raised in its own night`).toBe(true);
    // The game says each one, in the shop's order, with its name.
    expect(told.map((t) => t.name)).toEqual(given.map((g) => g.event));
    given.forEach((g, i) => {
      const said = told[i];
      // The carried tick is the tick of the use, as the shop wrote it down.
      expect(said.happenedTick, `${g.event}: the carried tick`).toBe(g.dispatchedTick);
      // It was given on a later tick, and the game said it on the tick it was given: the game's clock and the
      // world's are one clock, so the carried tick means in the talk what it meant in the shop.
      expect(g.givenTick, `${g.event}: given`).not.toBeNull();
      expect(g.givenTick as number).toBeGreaterThan(g.dispatchedTick);
      expect(said.tick, `${g.event}: the game's tick of thing_done is the world's tick it was given on`).toBe(g.givenTick);
      expect(said.worldTick, `${g.event}: seen in the world on the tick it was given`).toBe(g.givenTick);
    });
  });
});
