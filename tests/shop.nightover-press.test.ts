// AFTER THE NIGHT'S END A PRESS OF BUY RAISES NO EVENT AND TAKES NO DOLLAR (the lead's B2911, 1, Dec 7, 2026).
//
// Found while the pins of tests/shop.nomoney.test.ts were read against the shop's rules (the head of that file):
// of 281 presses of Buy that made no order in the nights of seeds 1, 166 and 122, three raised no buy.short, and
// all three fell after the night was over (seed 1 on 33,631 and 33,931, seed 166 on 26,731). The shop reads no
// press once the night is over (src/shop/system.ts, the serve gate's `nightOver`: world.game.over, or the game's
// view says nightOver). No row pinned it; these do.
//
// The nights are those of seeds 166 and 1, where the three presses were found. (Seed 122's night with no press
// runs 144,067 ticks and read 29.1 s alone at 4:02 PM MT, MEASURED, too near the 30 s a row has; no limit is
// lengthened, so it is not a row here.)
// A night here is autoplayed with no press of Buy until it is over, so that the player's dollars at the end are
// what the cards left him and no order waits. Then Buy is pressed for a thing on one tick, and the night is
// played on for longer than a plate's word lasts. The same press on the same night BEFORE its end is the other
// half of each row: it is read (an order, or buy.short), so the silence after the end is the rule's and not the
// press's.
//
// SEEN FAILING Dec 7, 2026 (clock reads), the rows otherwise as they stand:
//   4:03 PM MT, with `!gate.nightOver &&` out of the shop's read of the presses (src/shop/system.ts): both rows
//     of the end fell on their EVENT half (seed 166: buy.card for the peanuts; seed 1: buy.card for the peanuts
//     and buy.short for the boombox). The order half did not fall with that one gate out.
//   4:16 PM MT, with that gate out AND the serve's two gates of the night's end out of src/shop/buying.ts (the
//     `!gate.nightOver` that lets no order begin its payment, and the block that drops every unpaid order at the
//     night's end): both rows fell on BOTH halves, an order standing in world.shop.orders for each of the three
//     things (at most 2 at once on seed 166).
// The DOLLAR ITSELF moved in neither (160 and 30 before and after): what holds it last is the game's own line,
// not the shop's (src/game/system.ts, step: the shop's spends are read only `if (!night.over)`). That line is
// the game's and was not taken out here, so "takes no dollar" is seen failing in these rows only as far as its
// cause in the shop: an order or a spend made after the end.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { SHOP_FULL_PLATE_SECONDS } from "../src/shop/cap";
import { secondsToTicks, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";

const PLATE_TICKS = secondsToTicks(SHOP_FULL_PLATE_SECONDS, config);
const MOST_TICKS = 200_000;

/** A night of the seed, autoplayed; `press(item)` presses Buy for the thing on the next tick alone. */
const nightOf = (seed: number) => {
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  let pressed: string | null = null;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      if (pressed !== null) inputs.presses.push(pressed);
      pressed = null;
      return inputs;
    },
  });
  const over = () => world.game.over || world.game.view?.nightOver === true;
  const dollars = () => world.game.view?.seats.You.dollars ?? -1;
  /** Presses Buy for the thing, plays `ticks` ticks, and says what the shop did in them. */
  const pressAndPlay = (item: ShopItemId, ticks: number) => {
    const eventsBefore = shop.raisedEvents.length;
    const dispatchedBefore = night.set.shop.dispatchedEvents().length;
    const before = { dollars: dollars(), queue: shop.buying.queue.length, orders: world.shop.orders.length, spends: world.shop.spends.length, bought: shop.buying.purchaseHistory.length };
    pressed = `shop.buy:${item}`;
    let most = { queue: before.queue, orders: before.orders, spends: before.spends };
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      most = { queue: Math.max(most.queue, shop.buying.queue.length), orders: Math.max(most.orders, world.shop.orders.length), spends: Math.max(most.spends, world.shop.spends.length) };
    }
    return {
      events: shop.raisedEvents.slice(eventsBefore).map((e) => e.event),
      dispatched: night.set.shop.dispatchedEvents().length - dispatchedBefore,
      before,
      most,
      after: { dollars: dollars(), queue: shop.buying.queue.length, orders: world.shop.orders.length, spends: world.shop.spends.length, bought: shop.buying.purchaseHistory.length },
    };
  };
  return { night, world, shop, over, dollars, pressAndPlay };
};

describe("after the night's end a press of Buy raises no event and takes no dollar (the lead's B2911, 1; kit/13-SHOP.md, section 4)", () => {
  const price = (item: ShopItemId) => SHOP_ITEMS.find((i) => i.id === item)!.price;
  it.each([166, 1])("seed %i: the night played to its end with no press, then Buy pressed for the peanuts, the boombox and the quarters: no event, no order, no dollar", (seed) => {
    const n = nightOf(seed);
    let ticks = 0;
    while (!n.over() && ticks++ < MOST_TICKS) n.night.engine.step(1);
    expect(n.over(), `seed ${seed}'s night was not over in ${MOST_TICKS} ticks`).toBe(true);
    const overOn = n.world.tick - n.night.startTick;
    const had = n.dollars();
    const got = (["peanuts", "boombox", "quarters"] as const).map((item) => ({ item, ...n.pressAndPlay(item, PLATE_TICKS + 30) }));
    console.log(`MEASURED seed ${seed}: the night over on tick ${overOn} with ${had} dollars before the player; Buy pressed after it for ${got.map((g) => `${g.item} (${price(g.item)} dollars): events [${g.events.join(",")}], dollars ${g.before.dollars} -> ${g.after.dollars}, orders at most ${g.most.orders}`).join("; ")}`);
    for (const g of got) {
      expect.soft({ item: g.item, events: g.events, dispatched: g.dispatched }, `the press of Buy for the ${g.item} after the night's end (tick ${overOn}) raised an event`).toEqual({ item: g.item, events: [], dispatched: 0 });
      expect.soft({ item: g.item, most: g.most, after: g.after }, `the press of Buy for the ${g.item} after the night's end made an order, a spend or took a dollar`).toEqual({ item: g.item, most: { queue: g.before.queue, orders: g.before.orders, spends: g.before.spends }, after: g.before });
    }
  });

  it("the same press 600 ticks into the night of seed 166 is read: an order of the peanuts, or buy.short (so the silence after the end is the rule's, not the press's)", () => {
    const n = nightOf(166);
    n.night.engine.step(600);
    expect(n.over()).toBe(false);
    const g = n.pressAndPlay("peanuts", 2);
    expect(g.most.queue > g.before.queue || g.events.includes("buy.short"), `the press of Buy for the peanuts on tick 600 with ${g.before.dollars} dollars: events [${g.events.join(",")}], the queue ${g.before.queue} -> at most ${g.most.queue}`).toBe(true);
  });
});
