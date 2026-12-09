// AN ORDER WITH NO CLEAR PLACE OF ITS LIST COMES BY THE FLOOR, ON THAT TICK, PAID (the lead's rulings B5075 (2)
// and B5108 (3), Dec 9, 2026).
//
// The table's wait as it stood (the trial of B4665 (2)) kept a listed order with no clear place of its list in the
// line, unpaid, until the guard took it: a bought thing that did not come (the print of B5020 (2): the whiskey
// bottle after the lighter, taken by the guard 4,504 ticks after its press, never handed over). B5075 (2) asked
// for a wait that opens only while the shop has under way something that ends with a listed place free; B5108 (3)
// rules the wait out whole if no case can be built in which it opens. None can: while a take-off runs the line
// asks the cap for no order (src/shop/buying.ts, `takeOffRuns`), so an order pressed then stands queued behind it
// and not waiting. So the order comes by the floor as it did before the wait, on that tick, and is paid for.
//
// This row: the table's own first pair with no place (its answer "floor", the first served through the shop's
// engine), the second pressed with NOTHING under way: no take-off, nothing named to go.
//
// The night is the night of tests/shop.tablewait.test.ts, written out again here.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import { orderChoice, servePlacesOf, setPictureT } from "../src/scenes/table";
import { stepBought } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import { SHOP_FULL_PLATE_SECONDS, SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { secondsToTicks, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { createShopEngine } from "../src/shop/engine";
import { plateFromWorld } from "../src/shop/plate";

/** The guard's 30 s and the plate's 3 s, in ticks: written out, as tests/shop.guard.test.ts writes them. */
const LIMIT = 1_800;
const FULL = 180;

const isBought = (t: Thing): boolean => !!t && t.where !== "away" && typeof t.data?.bought === "string";

/** The picture's table with FIRST served and at rest; the head high behind the seat, still. */
const nightOfOne = (FIRST: ShopItemId) => {
  const shop = createShopEngine({ wallet: { looseStacks: 4_000, rolls: 0, potDollars: 0 } });
  const w: World = emptyWorld(config, config.seed);
  setPictureT(w.things);
  const clock = clockNumbers();
  const head = { p: [0.1, 2.6, 2.4], q: [0, 0, 0, 1] };
  let tick = 0;
  let heard = 0;
  const step = (): void => {
    tick += 1;
    w.sound.events.length = 0;
    w.things.happened.length = 0;
    stepBought(w, tick, clock);
    stepPaths(w.things, tick);
    w.hands.head = head as World["hands"]["head"];
    shop.readWorld(w);
    shop.step();
    heard = shop.syncWorld(w, heard);
  };
  const idle = (): boolean => w.shop.serve === null && w.shop.orders.length === 0 && shop.buying.queue.length === 0;
  expect(shop.buyDirect(FIRST).order, FIRST).not.toBeNull();
  let ran = 0;
  do { step(); ran += 1; } while (!idle() && ran < 4000);
  expect(idle(), `${FIRST} is served`).toBe(true);
  for (let i = 0; i < 400; i++) step();
  const first = w.things.list.filter(isBought);
  expect(first.map((t) => [t.data.item, t.where]), `${FIRST} lies on the felt`).toEqual(first.map(() => [FIRST, "table"]));
  expect(first.length).toBeGreaterThan(0);
  const plate = (id: ShopItemId): string => {
    expect(plateFromWorld(w.shop, id), `tick ${tick}: the plate of ${id} read from the world`).toEqual(shop.plate(id));
    return `${shop.plate(id).word} ${shop.plate(id).orders}`;
  };
  /** The things of one order, by its name: the second may be the same kind of thing as the first. */
  const ofOrder = (uid: string): Thing[] => w.things.list.filter((t) => !!t && t.where !== "away" && t.data?.bought === uid);
  return { shop, w, step, first, plate, ofOrder, get tick() { return tick; } };
};

/** The orders with a list of places, in the catalog's order. */
const LISTED: ShopItemId[] = SHOP_ITEMS.map((i) => i.id).filter((id) => servePlacesOf(id).length > 0);

/** THE TABLE'S OWN CHOICE: with each listed order served as the first, its answer for each listed order as the second. */
const tablesAnswers = (): { first: ShopItemId; floor: ShopItemId[]; felt: ShopItemId[] }[] =>
  LISTED.map((first) => {
    const list = nightOfOne(first).w.things.list;
    const on = (second: ShopItemId) => orderChoice(list, second)?.landing.on;
    return { first, floor: LISTED.filter((s) => on(s) === "floor"), felt: LISTED.filter((s) => on(s) === "felt") };
  });


/** The table's own first pair with no place: the first FIRST, in the catalog's order, that leaves a second whose answer is "floor". */
const PAIR: { first: ShopItemId; second: ShopItemId } | null = (() => {
  for (const first of LISTED) {
    const list = nightOfOne(first).w.things.list;
    const second = LISTED.find((s) => orderChoice(list, s)?.landing.on === "floor");
    if (second) return { first, second };
  }
  return null;
})();
const FIRST: ShopItemId = PAIR?.first ?? LISTED[0];
const SECOND: ShopItemId = PAIR?.second ?? LISTED[0];

describe("no wait at the table (B5075 (2), B5108 (3)): a listed order with no clear place of its list, pressed with nothing under way", () => {
  it.skipIf(PAIR === null)(`IT COMES BY THE FLOOR ON THAT TICK AND IS PAID: ${SECOND}, ordered with ${FIRST} on its place and no take-off and nothing named to go, has no place by the table's answer; on the first tick Sal steps after the press the serve is the order's and it is paid for; it is never in the line as waiting, the guard takes nothing, its plate says ORDERED 1 to the serve's end and then BUY and never TABLE'S FULL, every thing of it is in the room and none on the felt, it is served once, the dollars are less by its price, and ${FIRST} stands where it stood`, () => {
    expect(secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config)).toBe(LIMIT);
    expect(secondsToTicks(SHOP_FULL_PLATE_SECONDS, config)).toBe(FULL);
    const night = nightOfOne(FIRST);
    const { shop, w, step, first, plate, ofOrder } = night;
    const stood = first.map((t) => [t.id, t.where, ...t.p]);
    expect(servePlacesOf(SECOND).length, `${SECOND}'s list of places`).toBeGreaterThan(0);
    expect(orderChoice(w.things.list, SECOND)?.landing.on, `the table's answer for ${SECOND} after ${FIRST}`).toBe("floor");
    expect(shop.takeOff.field, "no take-off under way at the press").toBeNull();
    expect(w.shop.gone, "nothing named to go at the press").toEqual([]);
    const dollarsBefore = shop.availableDollars;
    const price = SHOP_ITEMS.find((i) => i.id === SECOND)!.price;
    const order = shop.buyDirect(SECOND).order;
    expect(order, SECOND).not.toBeNull();
    const pressed = night.tick;
    const mine = () => shop.buying.queue.find((o) => o.orderId === order!.orderId) ?? null;
    step();
    expect(shop.takeOff.field, `tick ${night.tick}: no take-off`).toBeNull();
    expect(w.shop.serve && { uid: w.shop.serve.uid, item: w.shop.serve.item, since: w.shop.serve.since }, `tick ${night.tick}: the serve is the order's on the first tick Sal steps after the press (the order's phase ${mine()?.phase}, paid ${mine()?.paid})`).toEqual({ uid: order!.uid, item: SECOND, since: night.tick });
    expect(mine()?.paid, `tick ${night.tick}: paid for on that tick`).toBe(true);
    expect(plate(SECOND), `tick ${night.tick}: ${SECOND}'s plate`).toBe("ORDERED 1");
    let ran = 1; let waitingTicks = mine()?.phase === "waiting" ? 1 : 0; let fullTicks = 0; let takeOffTicks = 0;
    while (!(w.shop.serve === null && shop.buying.queue.length === 0) && ran < 4000) {
      step(); ran += 1;
      if (mine()?.phase === "waiting") waitingTicks += 1;
      if (shop.takeOff.field !== null) takeOffTicks += 1;
      const word = plate(SECOND);
      if (word.startsWith("TABLE'S FULL")) fullTicks += 1;
      if (w.shop.serve !== null || shop.buying.queue.length > 0) expect(word, `tick ${night.tick}: ${SECOND}'s plate before the serve's end`).toBe("ORDERED 1");
    }
    expect(plate(SECOND), `${SECOND}'s plate at the serve's end`).toBe("BUY 0");
    for (let i = 0; i < 400; i++) { step(); if (plate(SECOND).startsWith("TABLE'S FULL")) fullTicks += 1; }
    expect(waitingTicks, `ticks ${SECOND} stood in the line as waiting`).toBe(0);
    expect(takeOffTicks, "ticks of a take-off").toBe(0);
    expect(fullTicks, `ticks ${SECOND}'s plate said TABLE'S FULL`).toBe(0);
    expect(shop.fullOrders.map((d) => d.itemId), "taken by the guard").toEqual([]);
    expect(ofOrder(order!.uid).length, `things of ${SECOND} in the room`).toBeGreaterThan(0);
    expect(ofOrder(order!.uid).filter((t) => t.where === "table").map((t) => t.id), `things of ${SECOND} on the felt: it came by the floor`).toEqual([]);
    expect(w.shop.bought.filter((b) => b.uid === order!.uid), `the order of ${SECOND} served once`).toHaveLength(1);
    expect(dollarsBefore - shop.availableDollars, `the dollars are less by ${SECOND}'s price`).toBe(price);
    expect(first.map((t) => [t.id, t.where, ...t.p]), `${FIRST} stands where it stood`).toEqual(stood);
    console.log(`MEASURED an order that waits still comes: ${FIRST} at rest on the felt, ${SECOND} pressed on tick ${pressed} with nothing under way; the serve begun and paid on tick ${pressed + 1}, served in ${ran} ticks; ${waitingTicks} ticks as waiting, ${fullTicks} ticks of TABLE'S FULL, the guard took ${shop.fullOrders.length}; its things lie ${ofOrder(order!.uid).map((t) => `${t.id} ${t.where}`).join(", ")}; dollars ${dollarsBefore} to ${shop.availableDollars}`);
  });
});
