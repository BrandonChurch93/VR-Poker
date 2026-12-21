// Scheduling only. No table reports, flights, purchases or nights.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { askCatch, CATCH, newStickMemory } from "../../src/shop/stuck";
import { vinceDartReserved } from "../../src/shop/system";

it("reserves Vince's R from the first request through the last held tick, not Sal's request or the release", () => {
  const world = emptyWorld(config, 1060), darts = newStickMemory();
  const hz = config.clock.tickHz, since = 51;
  const throwTick = since + Math.round(hz * CATCH.holdSeconds);
  const reserved = (caught: number) => vinceDartReserved(world, caught, hz, darts);
  askCatch(darts, "dealer", "Sal");
  expect(reserved(since)).toBe(false);
  askCatch(darts, "first", "Vince");
  expect(reserved(since)).toBe(true); // a second request on the same tick
  darts.catching.push(...darts.toCatch.splice(0));
  expect(reserved(since + 1)).toBe(true); // table answer pending
  darts.catching.length = 0;
  darts.held.push({ id: "first", man: "Vince", since, throwTick, from: [0,1,0], q: [0,0,0,1] });
  expect(reserved(throwTick - 1)).toBe(true);
  expect(reserved(throwTick)).toBe(false);
  expect(reserved(throwTick + 1)).toBe(false);
});
