// THE GUARD ON A WAIT, over a whole night (the lead's ruling B907, 2a and 3).
//
// The still-head night of seed 1 with the whole menu round and round, through the game's own spend: the night
// in which, before the guard, one order waited 783.83 s to the night's end with seven queued behind it
// (pipeline/look/bench/shop_tools/capnights.ts, --menu all --to end). The list is read first (B813), so the
// night is the page's night and not Node's night of silent lengths.
//
// The shorter nights of a wait (an order behind goes on; a paid order past the limit) are in tests/shop.cap.test.ts.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { SHOP_CAP, SHOP_FULL_PLATE_SECONDS, SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { SHOP_ITEMS, secondsToTicks, type ShopItemId } from "../src/shop/catalog";
import { plateFromWorld } from "../src/shop/plate";
import { readTheList } from "../src/sound/testing/listread";
import { SERVE_PUSH_TICKS, SERVE_RETURN_TICKS } from "../src/scenes/sal/built/serve";
import { readStands } from "./shop.stand-helper";

/** 30 s of ticks: written out, so that this file fails by its counts on a commit that has no guard. */
const LIMIT = 1_800;
/** 3 s of ticks. */
const FULL = 180;

/**
 * THE TWO NIGHTS (the shop's builder, Dec 16, 2026; the lead's joined run 652 on lead/gameplay 6d1c26d8: "0 orders
 * dropped"). MEASURED on 6d1c26d8: with the head still and level, what has no clear place on the felt is served by
 * the floor beside the chair (the peanuts, the fifth order, and all after them); a level head does not see it
 * there, the cap sends the oldest of it away for the next order, and no order stands to the limit (the longest
 * first in line with Sal free 751 ticks): the guard has nothing to drop. That night is kept as it was, with the
 * count of Sal's free ticks as it was. The night that jams is the second: the same presses with the head turned
 * down HEAD_DOWN_DEGREES at the table (the head of tests/shop.heldback.test.ts), which has the felt and the floor
 * by the chair in view, so nothing may go. There Sal is free, as the engine counts it since B8470
 * (src/shop/buying.ts, `salKept`), on a tick with no level-1 line, no deal, his hands in no move of the game's or
 * take of a price, and the table not waiting on him. The night is 85,993 ticks (MEASURED), so its wall is longer;
 * the wall is no bar of the game.
 */
const HEAD_DOWN_DEGREES = 35;
/** A head turned down `deg` degrees about the axis across the seat. */
const headDown = (deg: number): [number, number, number, number] => [Math.sin((-deg * Math.PI) / 360), 0, 0, Math.cos((-deg * Math.PI) / 360)];
/** The most ticks an order stands first in line in the night that jams, kept ticks and all: 150 s. MEASURED 7,325 (the tonic). */
const FIRST_IN_LINE_MOST = 9_000;
const NIGHTS = [
  { name: "the still-head night", downDeg: 0, kept: "talk" as const, jams: false, wallMs: 120_000, closes: "the cap makes room by the floor and no order comes to the limit" },
  { name: `the night of a head turned down ${HEAD_DOWN_DEGREES} degrees at the table`, downDeg: HEAD_DOWN_DEGREES, kept: "hands" as const, jams: true, wallMs: 600_000, closes: "the guard drops orders, each plate says TABLE'S FULL for its 180 ticks, and none stands first in line over 9,000 ticks" },
];

describe("the guard on a wait (B907, 2a), a whole night", () => {
  it(`the limit is ${LIMIT} ticks and a plate says TABLE'S FULL for ${FULL}`, () => {
    expect(secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config)).toBe(LIMIT);
    expect(secondsToTicks(SHOP_FULL_PLATE_SECONDS, config)).toBe(FULL);
  });

  for (const row of NIGHTS) it(`${row.name} of seed 1, the whole menu round and round, through the game's own spend: no order is first in line with Sal free to serve it, "queued" or "waiting", over ${LIMIT} ticks (B993, 3: an order's clock does not run while it stands behind an earlier one; B1650, 4: nor while a level-1 line is said or Sal deals${row.kept === "hands" ? "; B8470: nor while his hands are in a move of the game's or a take of a price, or the table waits on him" : ""}), the card's dollars are the game's less the orders not yet paid for on every tick, and every thing's plate says what its order does on every tick; ${row.closes}`, async () => {
    const read = await readTheList();
    console.log(`list read: ${read.said}`);
    const seed = 1;
    const night = startNight({ preset: "night.later", seed, autoplay: true });
    const world = night.engine.world;
    const shop = night.set.shop.engine();
    // The table gives no thing on this night (B1427, 4): the guard is read on a table where no thing may be taken off
    // by hand. The same nights on the table's own answer are tests/shop.takeoff-table.test.ts.
    shop.mayTakeOff = () => false;
    const items = SHOP_ITEMS.map((i) => i.id);
    const price = new Map<string, number>(SHOP_ITEMS.map((i) => [i.id, i.price]));
    let presses = 0;
    night.setSource({
      name: "scripted",
      at: (tick) => {
        const inputs = stillInputs(tick, config);
        if (row.downDeg !== 0) inputs.head = { p: inputs.head.p, q: headDown(row.downDeg) } as typeof inputs.head;
        const n = (tick - night.startTick - 30) / 300;
        if (n >= 0 && Number.isInteger(n)) { inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`); presses += 1; }
        return inputs;
      },
    });
    // Counted by this test, an order by its orderId (its uid goes to a later order once it is dropped).
    const held = new Map<string, { item: string; ticks: number; first: number; free: number; finishing: number; phase: string; paid: boolean }>();
    // The gate of each tick, as the shop was stepped with it: is a level-1 line said, does Sal deal (B1650, 4).
    let salKept = false;
    // B9375: his body still in the serve of the thing before (the gate's `salServes` a uid) with no order in hand:
    // no order is asked or begun on such a tick, and the engine's clock stands on it. Counted apart, and barred below
    // by the length of that move (the men's own two counts), so that no idle wait hides in it.
    let salFinishing = false;
    const stepWas = shop.step.bind(shop);
    shop.step = (gate) => {
      salKept = gate?.level1TalkActive === true || gate?.salDealing === true || (row.kept === "hands" && (gate?.salTakesMoney === true || gate?.tableWaitsOnSal === true));
      salFinishing = typeof gate?.salServes === "string" && !shop.buying.queue.some((o) => o.phase === "taking_payment" || o.phase === "reaching_under" || o.phase === "sliding");
      return stepWas(gate);
    };
    let longestFinishing = 0; let longestFinishingWas = "";
    const stands = readStands(shop);
    let madeRoomFor = 0;
    let longestFree = 0; let longestFreeWas = "";
    const served = new Set<string>();
    let longest = 0; let longestWas = ""; let longestFirst = 0; let longestFirstWas = ""; let mostInLine = 0; let mostStanding = 0; let orders = 0;
    // The guard's drops as the world alone shows them: an order in world.shop.orders on the tick before, in
    // neither world.shop.orders nor world.shop.serve on this one, the night not over, LIMIT ticks after its press.
    let before = new Map<string, { item: string; tick: number }>();
    const worldDrops: { item: string; at: number; pressed: number }[] = [];
    const lastDrop = new Map<string, number>();
    const lastPress = new Map<string, number>();
    const plateTicks = { BUY: 0, ORDERED: 0, "TABLE'S FULL": 0, "NO MONEY": 0 };
    let mostOrdersOfOne = 0;
    while (!world.game.over && world.tick - night.startTick < 400_000) {
      night.engine.step(1);
      const tick = world.tick - night.startTick;
      madeRoomFor += world.shop.gone?.length ?? 0;
      const standing = world.things.list.filter((t) => t.where !== "away" && typeof t.data?.bought === "string").length;
      mostStanding = Math.max(mostStanding, standing);
      expect(standing, `tick ${tick}: bought things in the room`).toBeLessThanOrEqual(SHOP_CAP.things);
      // (1) no order first in line with Sal free, queued or waiting, over the limit (B993, 3; B1650, 4). Counted by
      // this test from the queue and the tick's gate alone: an order is first in line on a tick when no order
      // stands before it in the queue; Sal is free on a tick when no level-1 line is said and he does not deal.
      stands.after(tick);
      mostInLine = Math.max(mostInLine, shop.buying.queue.length);
      for (const [at, o] of shop.buying.queue.entries()) {
        let row = held.get(o.orderId);
        if (!row) { row = { item: o.itemId, ticks: 0, first: 0, free: 0, finishing: 0, phase: o.phase, paid: o.paid }; held.set(o.orderId, row); orders += 1; }
        row.phase = o.phase; row.paid = o.paid;
        if (o.phase === "queued" || o.phase === "waiting") {
          row.ticks += 1;
          if (row.ticks > longest) { longest = row.ticks; longestWas = `${o.itemId} (${o.orderId})`; }
          if (at === 0) {
            row.first += 1;
            if (row.first > longestFirst) { longestFirst = row.first; longestFirstWas = `${o.itemId} (${o.orderId})`; }
            if (!salKept && !salFinishing) row.free += 1;
            if (!salKept && salFinishing) {
              row.finishing += 1;
              if (row.finishing > longestFinishing) { longestFinishing = row.finishing; longestFinishingWas = `${o.itemId} (${o.orderId})`; }
              expect(row.finishing, `tick ${tick}: ${o.itemId} (${o.orderId}) first in line with his body still in the serve of the thing before, this many ticks`).toBeLessThanOrEqual(SERVE_PUSH_TICKS + SERVE_RETURN_TICKS);
            }
            if (row.free > longestFree) { longestFree = row.free; longestFreeWas = `${o.itemId} (${o.orderId})`; }
            expect(row.free, `tick ${tick}: ${o.itemId} (${o.orderId}) has been first in line with Sal free, "queued" or "waiting", this many ticks (first in line ${row.first}, in the queue ${row.ticks})`).toBeLessThanOrEqual(LIMIT);
          }
        }
      }
      for (const b of world.shop.bought) served.add(b.uid);
      // (2) the card's dollars: the game's dollars on the table that are not in the pot, less the orders not yet paid for
      const unpaid = shop.buying.queue.filter((o) => !o.paid).reduce((n, o) => n + (price.get(o.itemId) ?? 0), 0);
      const games = world.game.view?.seats.You.dollars ?? 0;
      expect(world.shop.card.dollars, `tick ${tick}: the card's dollars against the game's ${games} less ${unpaid} not yet paid for`).toBe(Math.max(0, games - unpaid));
      // (3) the plates, from the world's own lists
      const now = new Map<string, { item: string; tick: number }>(world.shop.orders.map((o) => [`${o.uid}@${o.tick}`, { item: o.item, tick: o.tick }]));
      for (const [key, o] of now) if (!before.has(key)) lastPress.set(o.item, tick);
      for (const [key, o] of before) {
        // The night's end is the first of the view's and the game's own (B1345, 2): an order dropped with the night is no drop of the guard's.
        if (now.has(key) || world.shop.serve?.uid === key.split("@")[0] || world.game.over || world.game.view?.nightOver === true) continue;
        const age = shop.tick - o.tick;
        // An order that leaves for want of dollars on this tick (the engine's own list of them) is no drop of the
        // guard's, however old: with the price taken before the reach (B9264) an order can stand behind others past
        // the limit and then be asked for its price. Its plate is NO MONEY, below.
        const uid = key.split("@")[0];
        if (shop.shortOrders.some((f) => f.uid === uid && f.tick - night.startTick === tick)) continue;
        if (age >= LIMIT) { worldDrops.push({ item: o.item, at: tick, pressed: o.tick }); lastDrop.set(o.item, tick); }
      }
      before = now;
      for (const item of items) {
        const n = world.shop.orders.filter((o) => o.item === item).length + (world.shop.serve?.item === item ? 1 : 0);
        const dropped = lastDrop.get(item);
        const full = dropped !== undefined && tick - dropped < FULL && !((lastPress.get(item) ?? -1) > dropped);
        // NO MONEY (B1537, 3): for FULL ticks from the tick an order of it left for want of dollars (the engine's
        // own list of them), unless an order of it was made since; the later of the two words says.
        const left = shop.shortOrders.filter((o) => o.itemId === item).at(-1);
        const leftAt = left ? left.tick - night.startTick : undefined;
        const short = leftAt !== undefined && tick - leftAt < FULL && !((lastPress.get(item) ?? -1) > leftAt);
        const word = short && (!full || (leftAt as number) > (dropped as number)) ? "NO MONEY" : full ? "TABLE'S FULL" : n > 0 ? "ORDERED" : "BUY";
        const plate = shop.plate(item as ShopItemId);
        expect(plate, `tick ${tick}: the plate of ${item}`).toEqual({ word, orders: n });
        // and the plate a drawing reads from the world alone (B930, 3) is that plate
        expect(plateFromWorld(world.shop, item), `tick ${tick}: the plate of ${item} read from the world`).toEqual(plate);
        plateTicks[plate.word] += 1;
        mostOrdersOfOne = Math.max(mostOrdersOfOne, n);
      }
    }
    expect(world.game.over, "the night ends").toBe(true);
    // What the guard dropped, by the engine's own list and by the world's lists: the same orders.
    expect(worldDrops.map((d) => d.item)).toEqual(shop.fullOrders.map((d) => d.itemId));
    if (row.jams) {
      // The night jams: all that was bought is in the head's view, nothing may go, and the guard has to act.
      expect(shop.fullOrders.length, "orders the guard dropped").toBeGreaterThan(0);
      expect(plateTicks["TABLE'S FULL"], "ticks a plate said TABLE'S FULL").toBe(shop.fullOrders.length * FULL);
      expect(longestFree, "the guard acts on the limit's own tick").toBe(LIMIT);
      expect(longestFirst, `the longest an order stood first in line, kept ticks and all (${longestFirstWas})`).toBeLessThanOrEqual(FIRST_IN_LINE_MOST);
    } else {
      // The night does not jam: what has no clear place on the felt lies by the floor (src/scenes/table/bought.ts,
      // orderChoice), a still head does not see it there, and the cap sends the oldest of it away for the next.
      expect(madeRoomFor, "orders the cap sent away to make room").toBeGreaterThan(0);
      expect(longestFree, "no order came to the limit").toBeLessThan(LIMIT);
    }
    const ticks = world.tick - night.startTick;
    console.log(`MEASURED ${row.name} of seed 1: the most ticks an order stood first in line with his body still in the serve of the thing before: ${longestFinishing} (${longestFinishingWas}), the bar ${SERVE_PUSH_TICKS + SERVE_RETURN_TICKS}`);
    console.log(`MEASURED ${row.name} of seed 1 with the guard: ${ticks} ticks, ${madeRoomFor} orders sent away by the cap, ${presses} presses, ${orders} orders, ${served.size} served, ${shop.fullOrders.length} dropped by the guard (${shop.fullOrders.map((d) => `${d.itemId} on tick ${d.tick - night.startTick}`).join(", ")}); the longest an order was "queued" or "waiting": ${longest} ticks, ${longestWas}; the longest first in line: ${longestFirst} ticks, ${longestFirstWas}; the longest first in line with Sal free: ${longestFree} ticks, ${longestFreeWas}; most orders in the queue at once ${mostInLine}; most standing ${mostStanding}; plate ticks over the ${items.length} things: BUY ${plateTicks.BUY}, ORDERED ${plateTicks.ORDERED}, TABLE'S FULL ${plateTicks["TABLE'S FULL"]}; most orders of one thing at once ${mostOrdersOfOne}.`);
    console.log(stands.say(`${row.name} of seed 1, the whole menu round and round (tests/shop.guard.test.ts)`));
  }, row.wallMs);
});
