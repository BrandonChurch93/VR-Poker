// NO MONEY FOR AN ORDER THAT LEAVES AS ITS PRICE IS ASKED OF THE GAME (the lead's ruling B1537, 3, Dec 6, 2026).
//
// An order's price is asked of the game on one tick (`taking_payment`) and the game answers on the next: the
// stacks taken, the spend refused, or neither (he put the dollars in the pot on the very tick they were asked
// for: nothing is left to take, and no refusal is said). On the two last the order leaves the queue with
// `buy.short`: it left for want of dollars, and by B1537 (3) its thing's plate says NO MONEY for 180 ticks.
//
// The system settles that answer before the tick's presses (`ShopEngine.settlePendingPayment`, src/shop/system.ts),
// and the serve's own step settles it too where nothing did before (`stepServeQueue`). The order was kept for the
// plate by the step alone: one that left in the settling before the presses, as every such order does in a night,
// left with its event and no word on the plate.
//
// MEASURED where it was found, by the shop's builder on the scratch merge 0198ec0d (the join's 4a9d9ac8, the
// shop's 6244d1bf, the hands' 1712449a, the table's 051005be), seed 122, the head still, the whole menu pressed
// round, the list read: the quarters' order goes to taking_payment on tick 22,328 with 20 dollars in his seat;
// on that tick he calls all in with the 20; on 22,329 the order is gone, buy.short is raised, world.shop.short is
// empty and the plate says BUY.
//
// These rows make the three answers by hand on an engine of its own, each by both ways (settled before the
// presses, as the system does; settled by the step), and read the plate from the engine and from the world alone.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { createShopEngine } from "../src/shop";
import { SHOP_FULL_PLATE_SECONDS } from "../src/shop/cap";
import { secondsToTicks, SHOP_ITEMS } from "../src/shop/catalog";
import type { ServeGate } from "../src/shop/buying";
import { plateFromWorld, plateText } from "../src/shop/plate";

const PLATE_TICKS = secondsToTicks(SHOP_FULL_PLATE_SECONDS, config);
const ITEM = "quarters" as const;
const STACKS = SHOP_ITEMS.find((i) => i.id === ITEM)!.price / config.game.stackValue;
const quiet: ServeGate = { level1TalkActive: false, salDealing: false, deferSpendToGame: true, gameMoneySpent: [], gameSpendRefused: false };
const ANSWERS: { name: string; gate: ServeGate; leaves: boolean }[] = [
  { name: "the game neither takes the stacks nor refuses", gate: quiet, leaves: true },
  { name: "the game refuses the spend", gate: { ...quiet, gameSpendRefused: true }, leaves: true },
  { name: "the game takes the stacks", gate: { ...quiet, gameMoneySpent: [{ to: "house", stacks: STACKS, what: ITEM }] }, leaves: false },
];

/** One order brought to `taking_payment`, the game's answer given on the next tick, then quiet ticks; the plate on every tick. */
const play = (answer: ServeGate, settledFirst: boolean) => {
  const shop = createShopEngine({ wallet: { looseStacks: 3, rolls: 0, potDollars: 0 } });
  const world = emptyWorld(config, 1, "capture", "night.first");
  const read = () => {
    shop.syncWorld(world);
    return { engine: plateText(shop.plate(ITEM)), world: plateText(plateFromWorld(world.shop, ITEM)), short: world.shop.short.map((s) => ({ item: s.item, tick: s.tick })) };
  };
  shop.buyDirect(ITEM);
  shop.step(quiet);
  const asked = { phase: shop.buying.queue[0]?.phase, paid: shop.buying.queue[0]?.paid, orderId: shop.buying.queue[0]?.orderId, ...read() };
  // the tick of the answer
  if (settledFirst) shop.settlePendingPayment(answer);
  const inQueueAfterSettling = shop.buying.queue.length;
  shop.step(settledFirst ? { ...answer } : answer);
  const leftOn = shop.tick;
  const onTheAnswer = shop.buying.queue.filter((o) => o.orderId === asked.orderId).map((o) => o.paid);
  const plates = [read()];
  for (let i = 1; i <= PLATE_TICKS + 1; i++) {
    shop.step(quiet);
    plates.push(read());
  }
  return { shop, asked, inQueueAfterSettling, leftOn, onTheAnswer, plates };
};

describe("an order that leaves as its price is asked of the game says NO MONEY on its plate (B1537, 3)", () => {
  it("the order stands in taking_payment, unpaid, the tick before the answer, and its plate says ORDERED", () => {
    const { asked } = play(quiet, true);
    expect(PLATE_TICKS).toBe(180);
    expect(asked).toEqual({ phase: "taking_payment", paid: false, orderId: asked.orderId, engine: "ORDERED", world: "ORDERED", short: [] });
  });

  for (const answer of ANSWERS) {
    for (const settledFirst of [true, false]) {
      const how = settledFirst ? "settled before the presses, as the system does" : "settled by the step";
      it(`${answer.name}, ${how}: ${answer.leaves ? `the order leaves with buy.short, the engine's list of orders that left for want of dollars names it once on that tick, and the plate says NO MONEY on that tick and for ${PLATE_TICKS} ticks, then BUY, from the engine and from the world alone` : "the order is paid and stays, the list names nothing, and the plate says ORDERED and on no tick NO MONEY"}`, () => {
        const { shop, asked, inQueueAfterSettling, leftOn, onTheAnswer, plates } = play(answer.gate, settledFirst);
        const words = (key: "engine" | "world") => {
          const first = plates[0][key];
          const said = plates.findIndex((p) => p[key] !== first);
          return { first, ticks: said < 0 ? plates.length : said, then: said < 0 ? "" : plates[said][key] };
        };
        const got = {
          inQueue: onTheAnswer,
          buyShort: shop.raisedEvents.filter((e) => e.event === "buy.short").length,
          named: shop.shortOrders.filter((d) => d.orderId === asked.orderId).map((d) => ({ item: d.itemId, tick: d.tick })),
          guard: shop.fullOrders.length,
          engine: words("engine"),
          world: words("world"),
          worldList: plates[0].short,
          apart: plates.filter((p) => p.engine !== p.world).length,
        };
        console.log(`MEASURED ${answer.name}, ${how}: in the queue after the settling ${inQueueAfterSettling}, on the answer's tick ${JSON.stringify(got.inQueue)} (paid); buy.short raised ${got.buyShort}; named in the list ${JSON.stringify(got.named)} (the answer's tick ${leftOn}); world.shop.short on that tick ${JSON.stringify(got.worldList)}; the engine's plate ${got.engine.first} for ${got.engine.ticks} ticks then ${got.engine.then || "no other"}; the world's ${got.world.first} for ${got.world.ticks} ticks then ${got.world.then || "no other"}; apart on ${got.apart} ticks`);
        if (answer.leaves) {
          expect(inQueueAfterSettling, "orders in the queue after the settling").toBe(settledFirst ? 0 : 1);
          expect(got).toEqual({
            inQueue: [],
            buyShort: 1,
            named: [{ item: ITEM, tick: leftOn }],
            guard: 0,
            engine: { first: "NO MONEY", ticks: PLATE_TICKS, then: "BUY" },
            world: { first: "NO MONEY", ticks: PLATE_TICKS, then: "BUY" },
            worldList: [{ item: ITEM, tick: leftOn }],
            apart: 0,
          });
        } else {
          expect(got.inQueue, "the order on the answer's tick, paid").toEqual([true]);
          expect([got.buyShort, got.named, got.guard, got.worldList]).toEqual([0, [], 0, []]);
          expect([got.engine.first, got.world.first, got.apart]).toEqual(["ORDERED", "ORDERED", 0]);
          expect(plates.some((p) => p.engine === "NO MONEY" || p.world === "NO MONEY"), "NO MONEY on any tick").toBe(false);
        }
      });
    }
  }
});
