// THE GUARD'S CLOCK AND SAL (the lead's ruling B1650, 4, Dec 6, 2026).
//
// The guard's clock counts only the ticks in which an order is itself first in line AND Sal is free to serve it:
// not the ticks it stands behind an earlier order (B993, 3), and not the ticks in which a level-1 line is said or
// Sal deals, when he begins no serve. The guard does not take an order off the player for ticks in which Sal could
// not have come to it.
//
// The nights here are made up by hand: the shop's own serve (`stepServeQueue`) on the shop's own orders, with a
// gate this file sets tick by tick (a line said, a deal) and a table this file says is full or has room. No game
// and no talk run; what a whole night does is tests/shop.guard.test.ts.
//
// Each row prints the longest total stand of an order, from its press to the tick its serve began or it left.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { guardClockTicks, stepServeQueue, type ServeCap, type ServeGate } from "../src/shop/buying";
import { SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { secondsToTicks, type ShopItemId } from "../src/shop/catalog";
import { createShopEngine } from "../src/shop/engine";

/** 30 s of ticks, written out. */
const LIMIT = 1_800;
const FREE: ServeGate = { level1TalkActive: false, salDealing: false };
const LINE: ServeGate = { level1TalkActive: true, salDealing: false };
const DEAL: ServeGate = { level1TalkActive: false, salDealing: true };
const ROOM: ServeCap = () => ({ go: [], waits: false });
const FULL: ServeCap = () => ({ go: [], waits: true });

interface Row {
  item: ShopItemId;
  pressed: number;
  /** The tick its serve began (the money taken), or null. */
  began: number | null;
  /** The tick the guard took it off, or null. */
  off: number | null;
  /** The guard's clock on each tick it stood not begun. */
  clock: Map<number, number>;
}

/** A made-up night: the presses, and on each tick the gate and the table's answer; played to `upTo`. */
const play = (presses: readonly (readonly [number, ShopItemId])[], gateAt: (tick: number) => ServeGate, capAt: (tick: number) => ServeCap, upTo: number): { rows: Row[]; longest: string } => {
  const shop = createShopEngine({ wallet: { looseStacks: 4_000, rolls: 0, potDollars: 0 } });
  const rows = new Map<string, Row>();
  for (let tick = 1; tick <= upTo; tick++) {
    for (const [at, item] of presses) {
      if (at !== tick) continue;
      shop.tick = tick;
      const order = shop.buyDirect(item).order;
      expect(order, `tick ${tick}: ${item} is ordered`).not.toBeNull();
      rows.set(order!.orderId, { item, pressed: tick, began: null, off: null, clock: new Map() });
    }
    const out = stepServeQueue(shop.buying, tick, gateAt(tick), config, shop.wallet, capAt(tick));
    for (const f of out.full ?? []) rows.get(f.orderId)!.off = tick;
    for (const o of shop.buying.queue) {
      const row = rows.get(o.orderId)!;
      if (o.phase === "queued" || o.phase === "waiting") row.clock.set(tick, guardClockTicks(o, tick));
      else if (row.began === null) row.began = tick;
    }
  }
  let longest = "none";
  let most = -1;
  for (const row of rows.values()) {
    const end = row.began ?? row.off;
    if (end === null || end - row.pressed <= most) continue;
    most = end - row.pressed;
    longest = `${most} ticks, ${row.item}, pressed on tick ${row.pressed}, ${row.began !== null ? `its serve begun on tick ${row.began}` : `taken off by the guard on tick ${row.off}`}`;
  }
  return { rows: [...rows.values()], longest };
};

describe("the guard's clock counts the ticks first in line with Sal free (B1650, 4), made-up nights", () => {
  it(`the limit is ${LIMIT} ticks`, () => {
    expect(secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config)).toBe(LIMIT);
  });

  it("a level-1 line keeps Sal 1,900 ticks and the table has room: the order's clock stands at 0 on every tick of the line, the guard does not take it off, and its serve begins on the first tick after the line", () => {
    const { rows, longest } = play([[10, "camera"]], (tick) => (tick <= 1_910 ? LINE : FREE), () => ROOM, 2_400);
    const [camera] = rows;
    for (let tick = 10; tick <= 1_910; tick++) expect(camera.clock.get(tick), `tick ${tick}: the camera's clock while the line is said`).toBe(0);
    expect(camera.off, "taken off by the guard").toBeNull();
    expect(camera.began, "its serve begins").toBe(1_911);
    console.log(`MEASURED a line of 1,900 ticks, the table with room: the longest total stand ${longest}.`);
  });

  it("a level-1 line keeps Sal 1,900 ticks and the table is full all the while: the order is not taken off while the line is said, and leaves 1,800 ticks of Sal free after it", () => {
    const { rows, longest } = play([[10, "camera"]], (tick) => (tick <= 1_910 ? LINE : FREE), () => FULL, 4_000);
    const [camera] = rows;
    for (let tick = 10; tick <= 1_910; tick++) expect(camera.clock.get(tick), `tick ${tick}: the camera's clock while the line is said`).toBe(0);
    // Free from tick 1,911: the clock reads 1 there, and 1,800 on tick 3,710.
    expect(camera.clock.get(1_911)).toBe(1);
    expect(camera.clock.get(3_709)).toBe(1_799);
    expect(camera.off, "taken off by the guard").toBe(3_710);
    expect(camera.began).toBeNull();
    console.log(`MEASURED a line of 1,900 ticks, the table full: the longest total stand ${longest}.`);
  });

  it("Sal deals for 1,900 ticks and the table is full: the same, by the deal", () => {
    const { rows, longest } = play([[10, "camera"]], (tick) => (tick <= 1_910 ? DEAL : FREE), () => FULL, 4_000);
    const [camera] = rows;
    for (let tick = 10; tick <= 1_910; tick++) expect(camera.clock.get(tick), `tick ${tick}: the camera's clock while Sal deals`).toBe(0);
    expect(camera.off, "taken off by the guard").toBe(3_710);
    console.log(`MEASURED a deal of 1,900 ticks, the table full: the longest total stand ${longest}.`);
  });

  it("the table full, Sal free 1,000 ticks, a line of 500, then free: the order leaves on the tick its free ticks first in line reach 1,800, 2,300 ticks after its press, and on no tick before", () => {
    const { rows, longest } = play([[10, "camera"]], (tick) => (tick > 1_010 && tick <= 1_510 ? LINE : FREE), () => FULL, 3_000);
    const [camera] = rows;
    expect(camera.clock.get(1_010)).toBe(1_000);
    for (let tick = 1_011; tick <= 1_510; tick++) expect(camera.clock.get(tick), `tick ${tick}: the clock stands while the line is said`).toBe(1_000);
    expect(camera.clock.get(1_511)).toBe(1_001);
    expect(camera.off, "taken off by the guard").toBe(10 + 2_300);
    console.log(`MEASURED free 1,000, a line of 500, free, the table full: the longest total stand ${longest}.`);
  });

  it("the table full until the line, room made while the line is said (the case of B1640): the order stood 1,790 free ticks, the line lies over its limit, it is not taken off, and it is served when the line ends", () => {
    // Free and full for 1,790 ticks; a line of 200 from tick 1,801; room from tick 1,850 on.
    const { rows, longest } = play([[10, "camera"]], (tick) => (tick > 1_800 && tick <= 2_000 ? LINE : FREE), (tick) => (tick < 1_850 ? FULL : ROOM), 2_600);
    const [camera] = rows;
    expect(camera.clock.get(1_800)).toBe(1_790);
    for (let tick = 1_801; tick <= 2_000; tick++) expect(camera.clock.get(tick), `tick ${tick}: the clock stands while the line is said`).toBe(1_790);
    expect(camera.off, "taken off by the guard").toBeNull();
    expect(camera.began, "its serve begins on the first tick after the line").toBe(2_001);
    console.log(`MEASURED the table full 1,790 ticks, then a line of 200 with room made inside it: the longest total stand ${longest}.`);
  });

  it("an order behind another: its clock runs on neither the ticks it stands behind nor the ticks of a line once it is first", () => {
    // The camera first, the table full for it: it leaves on tick 1,810. The flare behind it is first from tick 1,811;
    // a line is said from 1,811 to 2,310; the flare's clock reads 1 on tick 2,311 and it leaves 1,800 free ticks on.
    const { rows, longest } = play([[10, "camera"], [20, "flare"]], (tick) => (tick > 1_810 && tick <= 2_310 ? LINE : FREE), () => FULL, 4_400);
    const camera = rows.find((r) => r.item === "camera")!;
    const flare = rows.find((r) => r.item === "flare")!;
    expect(camera.off).toBe(1_810);
    for (let tick = 20; tick <= 2_310; tick++) expect(flare.clock.get(tick), `tick ${tick}: the flare's clock, behind the camera and then under the line`).toBe(0);
    expect(flare.clock.get(2_311)).toBe(1);
    expect(flare.off).toBe(2_310 + 1_800);
    console.log(`MEASURED two orders, the table full, a line of 500 when the second comes first: the longest total stand ${longest}.`);
  });
});
