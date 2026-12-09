// THE TABLE'S WAIT, A TRIAL'S ROWS (the lead's ruling B4665 (2), Dec 8, 2026; the table's first builder's ask).
//
// An order WITH a list of places (`servePlacesOf(item).length > 0`: 17 of the 18 things) for which no place of
// its list is clear as the world lies comes by the floor today (src/scenes/table/bought.ts, `orderChoice`). The
// ruling's trial: the shop's own wait (src/shop/cap.ts) asks the table that question before Sal's reach, so the
// order waits where it is, under the table and out of sight, the guard's clock counts it, and its plate says
// TABLE'S FULL after the guard's 30 s. No row of the table's is changed: the table's answer is read as it is.
//
// The night of these rows: the picture's table, FIRST bought and at rest where Sal put it, then a second order.
// No man talks and Sal does not deal here, so the guard's clock is the ticks since the press.
//
// THE PAIRS ARE THE TABLE'S OWN CHOICE, NOT THE ROW'S (the lead's ruling B4838 (1), Dec 9, 2026). The row held one
// fixed pair (the camera after the lighter); the table's lists changed and that pair no longer waited, so the row
// was red for a pair and not for the wait. Now, before any row, every listed order is served through the shop's
// engine as the first, in the catalog's order, and the table is asked its own answer for every listed order as
// the second (`orderChoice`: "floor" is no clear place of its list, "felt" is a place). WAITS is the first second
// the lists leave no place, after the first FIRST that leaves one, THAT IS SEEN TO WAIT in the shop's line (pressed,
// three ticks on: still in the line, not paid for, no serve); COMES is the first second with a place after that
// same FIRST. Both paths are read: WAITS waits under the table and the guard counts it; COMES is reached for on
// the first tick Sal steps and comes to the felt. If the lists still leave a pair and the row finds none that
// waits, the first row fails BY NAME. If the lists leave no pair at all, nothing waits at the table any more and
// the wait's two rows are skipped, seen as skipped; the other path is read all the same.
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

/** SEEN TO WAIT in the shop's line: pressed with the first at rest, three ticks on it is in the line, not paid for, and Sal has no serve. */
const waitsInLine = (first: ShopItemId, second: ShopItemId): boolean => {
  const night = nightOfOne(first);
  const order = night.shop.buyDirect(second).order;
  if (!order) return false;
  for (let i = 0; i < 3; i++) night.step();
  const mine = night.shop.buying.queue.find((o) => o.orderId === order.orderId);
  return !!mine && !mine.paid && (mine.phase === "queued" || mine.phase === "waiting") && night.w.shop.serve === null;
};

const ANSWERS = tablesAnswers();
/** The pairs the lists leave with no place: the table's answer is "floor". */
const LEFT = ANSWERS.reduce((n, a) => n + a.floor.length, 0);
/** The first FIRST, in the catalog's order, that leaves a second with no place which is seen to wait; if none is seen to wait, the first that leaves one. */
const PICK = ANSWERS.find((a) => a.floor.some((s) => waitsInLine(a.first, s))) ?? ANSWERS.find((a) => a.floor.length > 0) ?? null;
/** With no pair left by the lists, the other path is still read: after the first listed order. */
const OF = PICK ?? ANSWERS[0];
const FIRST: ShopItemId = OF.first;
/** The second that waits after FIRST: no place by the table's answer AND seen to wait in the line; null when none does. */
const WAITS: ShopItemId | null = PICK?.floor.find((s) => waitsInLine(PICK.first, s)) ?? null;
/** The second that has a place after FIRST, by the table's answer; null when none has. */
const COMES: ShopItemId | null = OF.felt[0] ?? null;
const SECOND: ShopItemId = WAITS ?? LISTED[0];

describe("the table's wait (B4665 (2)): a listed order with no clear place of its list on the felt", () => {
  it(`the limit is ${LIMIT} ticks and a plate says TABLE'S FULL for ${FULL}; THE ROW FINDS A PAIR THAT WAITS WHILE THE LISTS STILL LEAVE ONE: of ${LISTED.length * LISTED.length} pairs of listed orders the lists leave ${LEFT} with no place (the table's own answer "floor", the first served through the shop's engine); the row's pairs are ${WAITS ?? "NONE"} after ${FIRST} (waits) and ${COMES ?? "NONE"} after ${FIRST} (comes)`, () => {
    expect(secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config)).toBe(LIMIT);
    expect(secondsToTicks(SHOP_FULL_PLATE_SECONDS, config)).toBe(FULL);
    console.log(`MEASURED the table's own choice, each listed order served through the shop's engine as the first: of ${LISTED.length * LISTED.length} pairs the lists leave ${LEFT} with no place; the row reads ${WAITS ?? "NONE"} after ${FIRST} (waits) and ${COMES ?? "NONE"} after ${FIRST} (comes)\n${ANSWERS.map((x) => `${x.first}: ${x.floor.length} with no place${x.floor.length ? `: ${x.floor.join(", ")}` : ""}`).join("\n")}`);
    if (WAITS === null && LEFT > 0) {
      expect.fail(`THE ROW FOUND NO PAIR THAT WAITS WHILE THE LISTS STILL LEAVE ONE: the lists leave ${LEFT} of ${LISTED.length * LISTED.length} pairs with no place, and none the row asked after ${FIRST} is seen to wait in the shop's line`);
    }
    expect(COMES, `a second with a place after ${FIRST}, by the table's answer`).not.toBeNull();
    expect(orderChoice(nightOfOne(FIRST).w.things.list, COMES!)?.landing.on, `the table's answer for ${COMES} after ${FIRST}`).toBe("felt");
    if (WAITS === null) return;
    expect(servePlacesOf(WAITS).length, `${WAITS}'s list of places`).toBeGreaterThan(0);
    expect(orderChoice(nightOfOne(FIRST).w.things.list, WAITS)?.landing.on, `the table's answer for ${WAITS} after ${FIRST}`).toBe("floor");
  }, 60_000);

  it.skipIf(WAITS === null && LEFT === 0)(`IT WAITS UNDER THE TABLE AND THE GUARD COUNTS IT: ${SECOND}, ordered with ${FIRST} on its place, is in the line and not paid for on every tick to the guard's limit, with no serve, no thing of it in the room or under way, nothing named to go and its plate ORDERED 1; ${LIMIT} ticks after its press it leaves the line with nothing taken, ${FIRST} stands where it stood, and its plate says TABLE'S FULL for ${FULL} ticks, then BUY`, () => {
    const night = nightOfOne(FIRST);
    const { shop, w, step, first, plate, ofOrder } = night;
    const stood = first.map((t) => [t.id, t.where, ...t.p]);
    const stacksBefore = shop.wallet.looseStacks;
    const dollarsBefore = shop.availableDollars;
    const order = shop.buyDirect(SECOND).order;
    expect(order, SECOND).not.toBeNull();
    const pressed = night.tick;
    const mine = () => shop.buying.queue.find((o) => o.orderId === order!.orderId) ?? null;
    const ofSecond = (): Thing[] => ofOrder(order!.uid);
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
    expect(w.shop.bought.some((b) => b.uid === order!.uid), `the order of ${SECOND} was not served`).toBe(false);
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

  it.skipIf(WAITS === null && LEFT === 0)(`THE PLACE IS MADE AND IT COMES TO THE FELT: ${SECOND} waits 600 ticks; then ${FIRST} is gone from the felt (as a hand carries it off), the reach begins on that tick, the order is paid for once, and every thing of ${SECOND} comes to rest on the felt, none by the floor`, () => {
    const night = nightOfOne(FIRST);
    const { shop, w, step, first, ofOrder } = night;
    const order = shop.buyDirect(SECOND).order;
    expect(order, SECOND).not.toBeNull();
    const pressed = night.tick;
    const mine = () => shop.buying.queue.find((o) => o.orderId === order!.orderId) ?? null;
    const ofSecond = (): Thing[] => ofOrder(order!.uid);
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
    expect(w.shop.bought.filter((b) => b.uid === order!.uid), `the order of ${SECOND} served once`).toHaveLength(1);
    console.log(`MEASURED the table's wait ended by a place: ${SECOND} pressed on tick ${pressed}, waited to tick ${roomAt - 1}; ${FIRST} gone and the reach begun on tick ${roomAt}; ${ofSecond().length} thing(s) of it at rest on the felt`);
  }, 60_000);

  it(`THE OTHER PATH, A PAIR THAT DOES NOT WAIT: ${COMES ?? "NONE"}, ordered with ${FIRST} on its place, has a place by the table's answer; it is never in the line as waiting, the reach begins on the first tick Sal steps after the press, it is paid for once, every thing of it comes to rest on the felt, none by the floor, its plate never says TABLE'S FULL, and ${FIRST} stands where it stood`, () => {
    expect(COMES, `a second with a place after ${FIRST}`).not.toBeNull();
    const night = nightOfOne(FIRST);
    const { shop, w, step, first, plate, ofOrder } = night;
    const stood = first.map((t) => [t.id, t.where, ...t.p]);
    expect(orderChoice(w.things.list, COMES!)?.landing.on, `the table's answer for ${COMES} after ${FIRST}`).toBe("felt");
    const order = shop.buyDirect(COMES!).order;
    expect(order, COMES!).not.toBeNull();
    const pressed = night.tick;
    const mine = () => shop.buying.queue.find((o) => o.orderId === order!.orderId) ?? null;
    step();
    expect(w.shop.serve, `tick ${night.tick}: the reach begins on the first tick after the press`).toEqual({ uid: order!.uid, item: COMES, phase: "reaching_under", since: night.tick });
    expect(mine()?.paid, "paid for as the reach begins").toBe(true);
    let ran = 1; let waitingTicks = 0; let fullTicks = 0;
    while (!(w.shop.serve === null && shop.buying.queue.length === 0) && ran < 4000) {
      step(); ran += 1;
      if (mine()?.phase === "waiting") waitingTicks += 1;
      if (plate(COMES!).startsWith("TABLE'S FULL")) fullTicks += 1;
    }
    for (let i = 0; i < 400; i++) { step(); if (plate(COMES!).startsWith("TABLE'S FULL")) fullTicks += 1; }
    expect(waitingTicks, `ticks ${COMES} stood in the line as waiting`).toBe(0);
    expect(fullTicks, `ticks ${COMES}'s plate said TABLE'S FULL`).toBe(0);
    expect(shop.fullOrders.map((d) => d.itemId), "dropped by the guard").toEqual([]);
    expect(ofOrder(order!.uid).length, `things of ${COMES} in the room`).toBeGreaterThan(0);
    expect(ofOrder(order!.uid).map((t) => t.where), `where the things of ${COMES} lie`).toEqual(ofOrder(order!.uid).map(() => "table"));
    expect(w.shop.bought.filter((b) => b.uid === order!.uid), `the order of ${COMES} served once`).toHaveLength(1);
    expect(first.map((t) => [t.id, t.where, ...t.p]), `${FIRST} stands where it stood`).toEqual(stood);
    console.log(`MEASURED the other path: ${FIRST} at rest on the felt, ${COMES} pressed on tick ${pressed}; the reach begun on tick ${pressed + 1}, served in ${ran} ticks; ${waitingTicks} ticks as waiting, ${fullTicks} ticks of TABLE'S FULL; ${ofOrder(order!.uid).length} thing(s) of it at rest on the felt`);
  }, 60_000);
});
