// NO ORDER OF A PAIR WAITS AT THE TABLE (the lead's ruling B5108 (3) and (4), Dec 9, 2026).
//
// THE TABLE'S WAIT IS TAKEN OUT. The trial of B4665 (2) (Dec 8, 2026) had the shop's own wait (src/shop/cap.ts) ask
// the table, before Sal's reach, whether a listed order has a clear place of its list on the felt; an order with
// none waited under the table, unpaid, until the guard took it: a bought thing that did not come (the print of
// B5020 (2): the whiskey bottle after the lighter, taken by the guard 4,504 ticks after its press). The ruling
// B5108: a press on BUY with money is answered on the plate within 60 ticks by the serve beginning or by TABLE'S
// FULL; ORDERED stands only while a serve or a take-off is under way; no order stands waiting while nothing
// moves. So an order with no clear place of its list comes by the floor, as it did before the trial
// (src/scenes/table/bought.ts, `orderChoice`).
//
// ROWS 1 TO 3 OF THIS FILE PINNED THE WAIT AND ARE TAKEN BACK UNDER B5108 (4); each is written anew to what
// stands. Their old names began:
//   1. "... THE ROW FINDS A PAIR THAT WAITS WHILE THE LISTS STILL LEAVE ONE ..."
//   2. "IT WAITS UNDER THE TABLE AND THE GUARD COUNTS IT ..."
//   3. "THE PLACE IS MADE AND IT COMES TO THE FELT ..."
// Old row 3's own matter (a place made later for an order that waited) has nothing left to state: no order of a
// pair waits for a place. Row 4 (THE OTHER PATH) stands as it was written, line for line.
//
// The night of these rows: the picture's table, FIRST bought and at rest where Sal put it, then a second order.
// No man talks and Sal does not deal here. Two orders: the cap's own count (src/shop/cap.ts, B851) is never full
// here, and these rows say nothing of an order the cap holds, of the take-off (B930) or of the guard's limit.
//
// THE PAIRS ARE THE TABLE'S OWN CHOICE, NOT THE ROW'S (the lead's ruling B4838 (1), Dec 9, 2026): every listed
// order is served through the shop's engine as the first, in the catalog's order, and every listed order is
// pressed as the second: every ordered pair. The table is asked its own answer for the second before the press
// (`orderChoice`: "floor" is no clear place of its list, "felt" is a place).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Thing, type World } from "../src/core/world";
import { orderChoice, servePlacesOf, setPictureT } from "../src/scenes/table";
import { stepBought } from "../src/scenes/table/bought";
import { stepPaths } from "../src/scenes/table/cards";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { createShopEngine } from "../src/shop/engine";
import { plateFromWorld } from "../src/shop/plate";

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

/** The lead's bar (B5108 (1)): a press is answered within this many ticks, by the serve beginning or by TABLE'S FULL. The lead's number, none of the shop's. */
const ANSWERED_WITHIN = 60;

/** What one ordered pair did: SECOND pressed with FIRST at rest. */
interface PairRead {
  readonly pair: string;
  /** The table's own answer for the second before the press. */
  readonly answer: string | null;
  /** Ticks from the press to the first tick the serve is the order's; null: not within the bar. */
  readonly begunAfter: number | null;
  readonly paidAsItBegan: boolean;
  /** Ticks from the press to the guard's taking it; null: not within the bar. */
  readonly fullAfter: number | null;
  readonly waitingTicks: number;
  /** The plate's words from the press to the serve's end (or to the bar's end), each once; and the word after. */
  readonly words: string[];
  readonly wordAfter: string;
  readonly fullTicksAfter: number;
  /** Where each thing of the order lies at the end, and whether none of them moved on the last tick. */
  readonly lies: string[];
  readonly still: boolean;
  /** The order's things whose outline, seen from above, touches or overlaps that of another thing lying where it lies (the table's own `footprintOf` and `gapBetween`). */
  readonly touching: string[];
  /** The things not of the order that do not stand where they stood at the press. */
  readonly moved: string[];
  readonly servedTimes: number;
  readonly paidDollars: number;
  readonly price: number;
  readonly guard: string[];
}

const readPair = (first: ShopItemId, second: ShopItemId): PairRead => {
  const night = nightOfOne(first);
  const { shop, w, step, plate, ofOrder } = night;
  const pair = `${second} after ${first}`;
  const answer = orderChoice(w.things.list, second)?.landing.on ?? null;
  const inRoom = (): Thing[] => w.things.list.filter((t) => !!t && t.where !== "away");
  const stood = new Map(inRoom().map((t) => [t.id, [t.where, ...t.p].join(" ")]));
  const dollarsBefore = shop.availableDollars;
  const price = SHOP_ITEMS.find((i) => i.id === second)!.price;
  const order = shop.buyDirect(second).order;
  expect(order, pair).not.toBeNull();
  const pressed = night.tick;
  const mine = () => shop.buying.queue.find((o) => o.orderId === order!.orderId) ?? null;
  let begunAfter: number | null = null; let fullAfter: number | null = null; let paidAsItBegan = false;
  let waitingTicks = 0; let fullTicksAfter = 0;
  const words = new Set<string>();
  while (begunAfter === null && fullAfter === null && night.tick - pressed < ANSWERED_WITHIN) {
    step();
    if (mine()?.phase === "waiting") waitingTicks += 1;
    if (w.shop.serve?.uid === order!.uid) { begunAfter = night.tick - pressed; paidAsItBegan = mine()?.paid === true; }
    else if (shop.fullOrders.some((d) => d.orderId === order!.orderId)) fullAfter = night.tick - pressed;
    words.add(plate(second));
  }
  if (begunAfter !== null) {
    let ran = 0;
    while (!(w.shop.serve === null && shop.buying.queue.length === 0) && ran < 4000) {
      step(); ran += 1;
      if (mine()?.phase === "waiting") waitingTicks += 1;
      if (w.shop.serve !== null || shop.buying.queue.length > 0) words.add(plate(second));
    }
  }
  const wordAfter = plate(second);
  let before: string[] = [];
  if (begunAfter !== null) {
    for (let i = 0; i < 400; i++) {
      before = ofOrder(order!.uid).map((t) => [t.where, ...t.p].join(" "));
      step();
      if (plate(second).startsWith("TABLE'S FULL")) fullTicksAfter += 1;
    }
  }
  const things = ofOrder(order!.uid);
  const touching: string[] = [];
  for (const t of things) {
    for (const o of inRoom()) {
      if (o.data?.bought === order!.uid || o.where !== t.where) continue;
      if (!(gapBetween(footprintOf(t), footprintOf(o)) > 0)) touching.push(`${t.id} and ${o.id}`);
    }
  }
  const moved = inRoom().filter((t) => t.data?.bought !== order!.uid && stood.get(t.id) !== [t.where, ...t.p].join(" ")).map((t) => t.id);
  for (const id of stood.keys()) if (!inRoom().some((t) => t.id === id)) moved.push(`${id} (gone)`);
  return {
    pair, answer, begunAfter, paidAsItBegan, fullAfter, waitingTicks, words: [...words], wordAfter, fullTicksAfter,
    lies: things.map((t) => t.where),
    still: things.map((t) => [t.where, ...t.p].join(" ")).join("|") === before.join("|"),
    touching, moved,
    servedTimes: w.shop.bought.filter((b) => b.uid === order!.uid).length,
    paidDollars: dollarsBefore - shop.availableDollars, price,
    guard: shop.fullOrders.map((d) => d.itemId),
  };
};

/** Every ordered pair, read once, by the first row that asks. */
let READS: PairRead[] | null = null;
const reads = (): PairRead[] => (READS ??= LISTED.flatMap((first) => LISTED.map((second) => readPair(first, second))));
const served = (r: PairRead): boolean => r.begunAfter !== null;
const toldFull = (r: PairRead): boolean => r.begunAfter === null && r.fullAfter !== null;

const ANSWERS = tablesAnswers();
/** The pairs the lists leave with no place: the table's answer is "floor". */
const LEFT = ANSWERS.reduce((n, a) => n + a.floor.length, 0);
/** Row 4's pair: after the first FIRST, in the catalog's order, that leaves a second with no place (with none left, the first listed order). */
const OF = ANSWERS.find((a) => a.floor.length > 0) ?? ANSWERS[0];
const FIRST: ShopItemId = OF.first;
/** The second that has a place after FIRST, by the table's answer; null when none has. */
const COMES: ShopItemId | null = OF.felt[0] ?? null;

describe("no order of a pair waits at the table (B5108): every ordered pair of the listed orders, the second pressed with the first at rest", () => {
  it(`NO PAIR WAITS: of the ${LISTED.length * LISTED.length} ordered pairs of listed orders (the lists leave ${LEFT} with no place by the table's own answer), every second has its serve begun and is paid for within ${ANSWERED_WITHIN} ticks of its press, or is told TABLE'S FULL within ${ANSWERED_WITHIN} ticks and pays nothing; none stands in the line as waiting on any tick`, () => {
    const all = reads();
    expect(all.length, "pairs read").toBe(LISTED.length * LISTED.length);
    const unanswered = all.filter((r) => !(served(r) && r.paidAsItBegan) && !(toldFull(r) && r.paidDollars === 0));
    const waited = all.filter((r) => r.waitingTicks > 0);
    console.log(`MEASURED every ordered pair: ${all.length} pairs, ${all.filter((r) => r.answer === "floor").length} with no place by the table's answer; serve begun within ${ANSWERED_WITHIN} ticks in ${all.filter(served).length} (latest ${Math.max(0, ...all.filter(served).map((r) => r.begunAfter!))} ticks after the press), told TABLE'S FULL in ${all.filter(toldFull).length}, neither in ${all.length - all.filter(served).length - all.filter(toldFull).length}; pairs with a tick as waiting ${waited.length}`);
    expect(unanswered.map((r) => `${r.pair}: neither begun and paid nor told TABLE'S FULL within ${ANSWERED_WITHIN} ticks (plate ${r.words.join(", ")}; ${r.waitingTicks} ticks as waiting)`), `PAIRS NOT ANSWERED WITHIN ${ANSWERED_WITHIN} TICKS: ${unanswered.length} of ${all.length}`).toEqual([]);
    expect(waited.map((r) => `${r.pair}: ${r.waitingTicks} ticks as waiting`), "PAIRS THAT STOOD WAITING").toEqual([]);
  }, 60_000);

  it(`IT COMES TO REST CLEAR OF EVERY OTHER THING AND IS PAID FOR ONCE: every second that is served has its things in the room and at rest, the outline of each (seen from above, the table's own footprintOf and gapBetween) touching that of no other thing lying where it lies, every other thing where it stood at the press, the order served once and the dollars less by its price once; one told TABLE'S FULL has no thing in the room and the dollars as they were; none is left in the line`, () => {
    const all = reads();
    const faults: string[] = [];
    for (const r of all) {
      if (served(r)) {
        if (r.lies.length === 0) faults.push(`${r.pair}: served, no thing of it in the room`);
        if (!r.still) faults.push(`${r.pair}: a thing of it moved on the last tick`);
        if (r.touching.length > 0) faults.push(`${r.pair}: touches ${r.touching.join("; ")}`);
        if (r.moved.length > 0) faults.push(`${r.pair}: not where it stood: ${r.moved.join(", ")}`);
        if (r.servedTimes !== 1) faults.push(`${r.pair}: served ${r.servedTimes} times`);
        if (r.paidDollars !== r.price) faults.push(`${r.pair}: the dollars less by ${r.paidDollars}, its price ${r.price}`);
      } else if (toldFull(r)) {
        if (r.lies.length > 0 || r.paidDollars !== 0 || r.servedTimes !== 0) faults.push(`${r.pair}: told TABLE'S FULL with ${r.lies.length} thing(s) in the room, ${r.paidDollars} dollars taken, served ${r.servedTimes} times`);
      } else faults.push(`${r.pair}: left in the line, neither served nor told TABLE'S FULL (${r.lies.length} thing(s) in the room, ${r.paidDollars} dollars taken)`);
    }
    console.log(`MEASURED every ordered pair at the end: served ${all.filter(served).length}, things of the second in the room ${all.reduce((n, r) => n + r.lies.length, 0)}; pairs touching another thing ${all.filter((r) => r.touching.length > 0).length}, pairs with another thing moved ${all.filter((r) => r.moved.length > 0).length}; faults ${faults.length}`);
    expect(faults, `PAIRS NOT SERVED TO REST CLEAR AND PAID ONCE: ${faults.length} fault(s) in ${all.length} pairs`).toEqual([]);
  }, 60_000);

  it(`WHERE IT COMES IS THE TABLE'S OWN ANSWER AT THE PRESS, AND THE PLATE SAYS SO: a second with a place by the table's answer comes to rest on the felt, every thing of it; one with none comes by the floor, no thing of it on the felt; its plate says ORDERED from the press to the serve's end and BUY on the tick after it, never TABLE'S FULL, and the guard takes none; one told TABLE'S FULL has that on its plate`, () => {
    const all = reads();
    const faults: string[] = [];
    for (const r of all) {
      if (served(r)) {
        if (r.answer === "felt" && !(r.lies.length > 0 && r.lies.every((p) => p === "table"))) faults.push(`${r.pair}: a place by the table's answer, its things lie ${r.lies.join(", ") || "nowhere"}`);
        if (r.answer === "floor" && !(r.lies.length > 0 && r.lies.every((p) => p !== "table"))) faults.push(`${r.pair}: no place by the table's answer, its things lie ${r.lies.join(", ") || "nowhere"}`);
        if (r.answer !== "felt" && r.answer !== "floor") faults.push(`${r.pair}: the table's answer ${r.answer}`);
        if (r.words.join(", ") !== "ORDERED 1") faults.push(`${r.pair}: the plate to the serve's end ${r.words.join(", ")}`);
        if (r.wordAfter !== "BUY 0") faults.push(`${r.pair}: the plate after the serve ${r.wordAfter}`);
        if (r.fullTicksAfter !== 0 || r.guard.length > 0) faults.push(`${r.pair}: ${r.fullTicksAfter} ticks of TABLE'S FULL, the guard took ${r.guard.join(", ") || "none"}`);
      } else if (toldFull(r)) {
        if (r.wordAfter !== "TABLE'S FULL 0") faults.push(`${r.pair}: taken by the guard, its plate ${r.wordAfter}`);
      } else faults.push(`${r.pair}: left in the line, its plate ${r.wordAfter}, the table's answer ${r.answer}`);
    }
    const byFloor = all.filter((r) => served(r) && r.answer === "floor");
    console.log(`MEASURED where every second came: by the floor ${byFloor.length} (their things lie ${[...new Set(byFloor.flatMap((r) => r.lies))].join(", ") || "nowhere"}), to the felt ${all.filter((r) => served(r) && r.answer === "felt").length}; faults ${faults.length}`);
    expect(faults, `PAIRS THAT DID NOT COME AS THE TABLE ANSWERED OR WHOSE PLATE SAID OTHERWISE: ${faults.length} fault(s) in ${all.length} pairs`).toEqual([]);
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
