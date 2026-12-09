// THE TABLE'S WAIT, A TRIAL'S ROWS (the lead's ruling B4665 (2), Dec 8, 2026; the table's first builder's ask).
//
// An order WITH a list of places (`servePlacesOf(item).length > 0`: 17 of the 18 things) for which no place of
// its list is clear as the world lies comes by the floor today (src/scenes/table/bought.ts, `orderChoice`). The
// ruling's trial: the shop's own wait (src/shop/cap.ts) asks the table that question before Sal's reach, so the
// order waits where it is, under the table and out of sight, the guard's clock counts it, and its plate says
// TABLE'S FULL after the guard's 30 s. No row of the table's is changed: the table's answer is read as it is.
//
// The night of these rows: the picture's table, FIRST bought and at rest on the first place of its list, then
// SECOND ordered. With FIRST where Sal put it no place of SECOND's list is clear (the row says so first, by the
// table's own answer). No man talks and Sal does not deal here, so the guard's clock is the ticks since the press.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import { orderChoice, servePlacesOf, setPictureT } from "../src/scenes/table";
import { stepBought } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import { SHOP_FULL_PLATE_SECONDS, SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { secondsToTicks, type ShopItemId } from "../src/shop/catalog";
import { createShopEngine } from "../src/shop/engine";
import { plateFromWorld } from "../src/shop/plate";

const FIRST: ShopItemId = "lighter";
const SECOND: ShopItemId = "camera";
/** The guard's 30 s and the plate's 3 s, in ticks: written out, as tests/shop.guard.test.ts writes them. */
const LIMIT = 1_800;
const FULL = 180;

const isBought = (t: Thing): boolean => !!t && t.where !== "away" && typeof t.data?.bought === "string";

/** The picture's table with FIRST served and at rest; the head high behind the seat, still. */
const nightOfOne = () => {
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
  const ofSecond = (): Thing[] => w.things.list.filter((t) => !!t && t.data?.item === SECOND);
  return { shop, w, step, first, plate, ofSecond, get tick() { return tick; } };
};

describe("the table's wait (B4665 (2)): a listed order with no clear place of its list on the felt", () => {
  it(`the limit is ${LIMIT} ticks and a plate says TABLE'S FULL for ${FULL}; ${SECOND} has a list, and with ${FIRST} where Sal put it the table's own answer for ${SECOND} is "floor": no place of its list is clear`, () => {
    expect(secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config)).toBe(LIMIT);
    expect(secondsToTicks(SHOP_FULL_PLATE_SECONDS, config)).toBe(FULL);
    const night = nightOfOne();
    expect(servePlacesOf(SECOND).length, `${SECOND}'s list of places`).toBeGreaterThan(0);
    expect(orderChoice(night.w.things.list, SECOND)?.landing.on, `the table's answer for ${SECOND}`).toBe("floor");
  }, 60_000);

  it(`IT WAITS UNDER THE TABLE AND THE GUARD COUNTS IT: ${SECOND}, ordered with ${FIRST} on its place, is in the line and not paid for on every tick to the guard's limit, with no serve, no thing of it in the room or under way, nothing named to go and its plate ORDERED 1; ${LIMIT} ticks after its press it leaves the line with nothing taken, ${FIRST} stands where it stood, and its plate says TABLE'S FULL for ${FULL} ticks, then BUY`, () => {
    const night = nightOfOne();
    const { shop, w, step, first, plate, ofSecond } = night;
    const stood = first.map((t) => [t.id, t.where, ...t.p]);
    const stacksBefore = shop.wallet.looseStacks;
    const dollarsBefore = shop.availableDollars;
    const order = shop.buyDirect(SECOND).order;
    expect(order, SECOND).not.toBeNull();
    const pressed = night.tick;
    const mine = () => shop.buying.queue.find((o) => o.orderId === order!.orderId) ?? null;
    let serveTicks = 0; let thingTicks = 0; let droppedAt = 0; let firstServeAt = 0;
    while (droppedAt === 0 && night.tick < pressed + LIMIT + 600) {
      step();
      if (w.shop.serve !== null) { serveTicks += 1; if (firstServeAt === 0) firstServeAt = night.tick; }
      if (ofSecond().length > 0) thingTicks += 1;
      if (mine() === null) { droppedAt = night.tick; break; }
      expect(w.shop.serve, `tick ${night.tick}, ${night.tick - pressed} after the press: no serve for Sal to play (ticks with a serve so far ${serveTicks}, with a thing of ${SECOND} in the world ${thingTicks})`).toBeNull();
      expect(["queued", "waiting"], `tick ${night.tick}: the order's phase`).toContain(mine()!.phase);
      expect(mine()!.paid, `tick ${night.tick}: unpaid`).toBe(false);
      expect(ofSecond().map((t) => `${t.id} ${t.where}`), `tick ${night.tick}: things of ${SECOND} in the world`).toEqual([]);
      expect(w.shop.gone, `tick ${night.tick}: nothing named to go`).toEqual([]);
      expect(plate(SECOND), `tick ${night.tick}: ${SECOND}'s plate`).toBe("ORDERED 1");
      expect(night.tick - pressed, `tick ${night.tick}: ticks in the line`).toBeLessThan(LIMIT);
    }
    expect(droppedAt - pressed, `${SECOND} leaves the line this many ticks after its press`).toBe(LIMIT);
    expect(shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual([SECOND]);
    expect(w.shop.bought.some((b) => b.item === SECOND), `no ${SECOND} was served`).toBe(false);
    expect(shop.wallet.looseStacks, "the player's pile").toBe(stacksBefore);
    expect(shop.availableDollars, "the card's dollars: the price is back").toBe(dollarsBefore);
    expect(first.map((t) => [t.id, t.where, ...t.p]), `${FIRST} stands where it stood`).toEqual(stood);
    expect(plate(SECOND)).toBe("TABLE'S FULL 0");
    for (let i = 1; i < FULL; i++) { step(); expect(plate(SECOND), `tick ${night.tick}: ${SECOND}'s plate, ${i} ticks after the drop`).toBe("TABLE'S FULL 0"); }
    step();
    expect(plate(SECOND), `${SECOND}'s plate ${FULL} ticks after the drop`).toBe("BUY 0");
    expect(w.things.list.filter(isBought).map((t) => t.data.item), "the bought things in the room at the end").toEqual(first.map(() => FIRST));
    console.log(`MEASURED the table's wait: ${FIRST} at rest on the felt, ${SECOND} pressed on tick ${pressed}; in the line unpaid for ${droppedAt - pressed} ticks with ${serveTicks} ticks of a serve and ${thingTicks} ticks with a thing of it in the world; it left on tick ${droppedAt}; its plate TABLE'S FULL for ${FULL} ticks, then BUY`);
  }, 60_000);

  it(`THE PLACE IS MADE AND IT COMES TO THE FELT: ${SECOND} waits 600 ticks; then ${FIRST} is gone from the felt (as a hand carries it off), the reach begins on that tick, the order is paid for once, and every thing of ${SECOND} comes to rest on the felt, none by the floor`, () => {
    const night = nightOfOne();
    const { shop, w, step, first, ofSecond } = night;
    const order = shop.buyDirect(SECOND).order;
    expect(order, SECOND).not.toBeNull();
    const pressed = night.tick;
    const mine = () => shop.buying.queue.find((o) => o.orderId === order!.orderId) ?? null;
    for (let i = 0; i < 600; i++) {
      step();
      expect(w.shop.serve, `tick ${night.tick}, ${night.tick - pressed} after the press: no serve`).toBeNull();
      expect(mine()?.paid, `tick ${night.tick}: unpaid`).toBe(false);
      expect(ofSecond().map((t) => `${t.id} ${t.where}`), `tick ${night.tick}: things of ${SECOND} in the world`).toEqual([]);
    }
    // The table's own way of a thing out of the room: its row says "away".
    for (const t of first) t.where = "away";
    expect(orderChoice(w.things.list, SECOND)?.landing.on, `the table's answer for ${SECOND} with ${FIRST} gone`).toBe("felt");
    step();
    const roomAt = night.tick;
    expect(w.shop.serve, `tick ${roomAt}: the reach begins on the tick the place is made`).toEqual({ uid: order!.uid, item: SECOND, phase: "reaching_under", since: roomAt });
    expect(mine()?.paid, "paid for").toBe(true);
    let ran = 0;
    while (!(w.shop.serve === null && shop.buying.queue.length === 0) && ran < 4000) { step(); ran += 1; }
    for (let i = 0; i < 400; i++) step();
    expect(ofSecond().length, `things of ${SECOND} in the room`).toBeGreaterThan(0);
    expect(ofSecond().map((t) => t.where), `where the things of ${SECOND} lie`).toEqual(ofSecond().map(() => "table"));
    expect(w.shop.bought.filter((b) => b.item === SECOND), `${SECOND} served once`).toHaveLength(1);
    console.log(`MEASURED the table's wait ended by a place: ${SECOND} pressed on tick ${pressed}, waited to tick ${roomAt - 1}; ${FIRST} gone and the reach begun on tick ${roomAt}; ${ofSecond().length} thing(s) of it at rest on the felt`);
  }, 60_000);
});
