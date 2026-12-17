// THE SHOP'S STEP DOES NOT ASK THE TABLE FOR THE ROOM OF A NEW PRICE (the lead's B10033, Dec 17, 2026).
//
// `handTakes.room` of the gate (src/shop/buying.ts) is read by no step of the shop: the serve waits on `priceOwed`,
// `owed`, `busy` and `rollBroken` alone. Its sum (the table's priceRoomOf: every free top of the player's piles
// against every thing that could lie on it) was made on every tick of every night all the same. MEASURED by the lead
// on night.first seed 3, live, 15,300 ticks: 18.9% of the time in src/scenes/table/owed.ts, most of it this sum.
// NOW the system steps with a gate that has no `room`; computeServeGate, the snapshot its rows and tools read,
// says it as before, asked for on that call and never kept.
//
// The table's own function runs here, whole: it is only counted (the count is the one thing added to its module).
// Everything is counted in ticks and calls; no time of the machine is read.
import { describe, expect, it, vi } from "vitest";

const asked = vi.hoisted(() => ({ times: 0 }));
vi.mock("../src/scenes/table/owed", async (importOriginal) => {
  const real = await importOriginal<typeof import("../src/scenes/table/owed")>();
  return { ...real, priceRoomOf: (...a: Parameters<typeof real.priceRoomOf>) => { asked.times++; return real.priceRoomOf(...a); } };
});

import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { computeServeGate } from "../src/shop/system";
import { readTheList } from "../src/sound/testing/listread";

const real = await vi.importActual<typeof import("../src/scenes/table/owed")>("../src/scenes/table/owed");
await readTheList();

/** The lead's night: night.first, seed 3, live, the made-up player at the cards, 15,300 ticks. */
const TICKS = 15_300;
/** A press of BUY every so many ticks, down the menu from the seed's place (the nights of tests/shop.nomoney-nights.ts). */
const PRESS_EVERY = 300;
const KEYS = ["owed", "room", "priceOwed", "busy", "rollBroken"];

const night = (preset: string, seed: number, presses: boolean) => {
  const started = startNight({ preset, seed, autoplay: true, mode: "live" });
  const items = SHOP_ITEMS.map((i) => i.id);
  if (presses) started.setSource({ name: "scripted", at: (tick) => {
    const inputs = stillInputs(tick, config);
    const k = (tick - started.startTick - 30) / PRESS_EVERY;
    if (k >= 0 && Number.isInteger(k)) inputs.presses.push(`shop.buy:${items[(k + seed) % items.length]}`);
    return inputs;
  } });
  return started;
};

/** The night stepped; on every tenth tick the snapshot is asked for and held to the table's own word. */
const play = (preset: string, seed: number, presses: boolean) => {
  const n = night(preset, seed, presses);
  const world = n.engine.world;
  asked.times = 0;
  const said = { room: 0, none: 0 };
  const spent: string[] = [];
  let calls = 0;
  for (let t = 1; t <= TICKS; t++) {
    n.engine.step(1);
    for (const h of world.game.happenings) if (h.kind === "money_spent" && h.to === "house") spent.push(h.what);
    expect(asked.times, `tick ${t}: sums asked for by the stepping of this tick`).toBe(calls);
    if (t % 10 !== 0) continue;
    // The snapshot of this tick: the five words in their order, the room as the table says it now, one sum for one call.
    const gate = computeServeGate(world, config);
    calls++;
    expect(asked.times, `tick ${t}: one call, one sum`).toBe(calls);
    expect(Object.keys(gate.handTakes ?? {}), `tick ${t}`).toEqual(KEYS);
    const room = real.priceRoomOf(world.things, "Sal") > 0;
    expect(gate.handTakes?.room, `tick ${t}`).toBe(room);
    said[room ? "room" : "none"]++;
  }
  return { calls, said, spent, served: n.set.shop.engine().buying.purchaseHistory.map((p) => p.itemId), stepped: asked.times - calls };
};

describe("shop.gate-room-scan: the room of a new price is summed for the snapshot, never for the step (B10033)", () => {
  it("night.first seed 3, nothing bought, 15,300 ticks: the step asks the table for that sum 0 times, and the snapshot says it on each call", () => {
    const r = play("night.first", 3, false);
    expect([r.stepped, r.calls]).toEqual([0, TICKS / 10]);
    expect(r.served).toEqual([]);
  });

  it("night.later seed 1, BUY pressed every 300 ticks, 15,300 ticks: prices are taken and things served, the step asks 0 times, and the snapshot says room and no room", () => {
    const r = play("night.later", 1, true);
    expect([r.stepped, r.calls]).toEqual([0, TICKS / 10]);
    expect(r.served.length, "things served").toBeGreaterThan(0);
    // No thing served that the game did not take the price of: each served thing has its own spend, in the order served.
    expect(r.spent.slice(0, r.served.length), "the prices the game took, against the things served").toEqual(r.served);
    expect(r.said.room, "ticks the snapshot said room").toBeGreaterThan(0);
    expect(r.said.none, "ticks the snapshot said no room").toBeGreaterThan(0);
  });
});
