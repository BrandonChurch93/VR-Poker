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
// lengthened, so it is not a row here. Since B8557 the three rows that play a night to its end have a
// longer wall, NIGHT_OVER_WALL_MS below; no tick bound is changed and seed 122 is still no row.)
// A night here is autoplayed with no press of Buy until it is over, so that the player's dollars at the end are
// what the cards left him and no order waits. Then Buy is pressed for a thing on one tick, and the night is
// played on for longer than a plate's word lasts. The same press on the same night BEFORE its end is the other
// half of each row: it is read (an order, or buy.short), so the silence after the end is the rule's and not the
// press's.
//
// WHICH GUARD THE ROWS SEE (the lead's B2949, 1). Five lines stand between a press after the end and a dollar:
//   A  src/shop/system.ts    the shop reads no press once the night is over (`!gate.nightOver &&`)
//   B  src/shop/buying.ts    no order begins its payment once the night is over (`&& !gate.nightOver`)
//   C  src/shop/buying.ts    every unpaid order is dropped at the night's end (`if (gate.nightOver) {` over the queue)
//   D  src/game/system.ts    the game steps only `if (!night.over)`
//   E  src/game/game.ts      player(): the game refuses every input of the player's once its night is over
// MEASURED Dec 7, 2026, 4:35 to 4:37 PM MT (clock read), in memory, nothing committed, seed 166, Buy pressed for
// the quarters on the tick after the end and 4,000 ticks played on (/tmp probe; the rows themselves for the last):
//   all five out: the dollar MOVES, 160 -> 150, and the order stands in taking_payment for good.
//   A alone back: holds (no event, no order).   B alone back: holds (the order stands queued, no spend).
//   C alone back: holds (the order is dropped on its tick).   E alone back: holds (one spend raised, refused).
//   D alone back: DOES NOT HOLD, 160 -> 150: world.game.over is not yet true on that tick (the view says
//     nightOver; the game's step stops 661 ticks later, when Sal has ended the night), so D is no guard of this.
//   The rows as they stand, with A, B, C and E out: both fall on the dollar itself (160 -> 150, 30 -> 20).
// So A, B, C and E each hold the dollar alone. THE ROWS SEE: A by their event half (seen failing 4:03 PM with A
// alone out: buy.card, buy.short); A and C by their order half (seen failing 4:16 PM with A, B, C out: an order
// in world.shop.orders); and the dollar itself only behind all of A, B, C and E. E is the game's line, not the
// shop's: these rows do not guard it alone, since with E alone out the shop's three still hold.
//
// THE GAME'S REFUSAL (the lead's word, Dec 7, 2026, 4:42 PM MT): one plain row on E with no line taken out. After
// the night's end the price of a thing is given straight to the game's player() as the shop's spend would give
// it (src/game/system.ts: { do: "spend", stacks, to: "house", what }): it returns false, the game says no
// money_spent, and the player's dollars stand. The same spend given 600 ticks into the same night counts, so the
// refusal is the night's end's and not the spend's. SEEN FAILING Dec 7, 2026, 4:50 PM MT (clock read) with E alone
// out, in memory: "returned true, 1 money_spent, dollars 160 -> 150".
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { SHOP_FULL_PLATE_SECONDS } from "../src/shop/cap";
import { priceInStacks, secondsToTicks, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";

const PLATE_TICKS = secondsToTicks(SHOP_FULL_PLATE_SECONDS, config);
const MOST_TICKS = 200_000;
// THE WALL OF THE THREE ROWS THAT PLAY A NIGHT TO ITS END (the lead's B8557, Dec 16, 2026: "longer wall only for the
// three night-over rows, no changing the tick bounds"). The nights are over on ticks 90,194 (seed 166) and 92,591
// (seed 1), 34 to 36 s a row (MEASURED on lead/gameplay d436a9f3), past the 30 s a row has by default. The wall
// is no bar of the game: MOST_TICKS, the tick bound, is as it was, and every row asserts by ticks.
const NIGHT_OVER_WALL_MS = 180_000;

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
  it.each([166, 1])("seed %i: the night played to its end with no press, then Buy pressed for the peanuts, the boombox and the quarters: no event, no order, no dollar (the shop's guards: its read of the presses, and its serve that begins no payment and drops the unpaid at the end)", (seed) => {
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
  }, NIGHT_OVER_WALL_MS);

  it("the game's refusal: after the end of seed 166's night a Buy given straight to the game's player() (a spend of the quarters' price to the house) returns false and raises no spend; the same spend 600 ticks into that night counts", () => {
    const spendOf = (n: ReturnType<typeof nightOf>) => {
      const game = n.night.set.game.night()!.game;
      const stacks = priceInStacks("quarters", config);
      const before = n.dollars();
      const counted = game.player({ do: "spend", stacks, to: "house", what: "quarters" });
      // The game's happenings are shown tick by tick: every money_spent of the next 30 ticks is counted.
      let spent = 0;
      for (let i = 0; i < 30; i++) {
        n.night.engine.step(1);
        spent += n.world.game.happenings.filter((h) => h.kind === "money_spent").length;
      }
      return { counted, stacks, before, after: n.dollars(), spent };
    };
    const early = nightOf(166);
    early.night.engine.step(600);
    expect(early.over()).toBe(false);
    const counted = spendOf(early);
    const late = nightOf(166);
    let ticks = 0;
    while (!late.over() && ticks++ < MOST_TICKS) late.night.engine.step(1);
    expect(late.over()).toBe(true);
    const overOn = late.world.tick - late.night.startTick;
    const refused = spendOf(late);
    console.log(`MEASURED seed 166, a spend of ${refused.stacks} stacks (the quarters, ${price("quarters")} dollars) given to the game's player(): 600 ticks in it returned ${counted.counted}, ${counted.spent} money_spent, dollars ${counted.before} -> ${counted.after}; after the night's end (tick ${overOn}) it returned ${refused.counted}, ${refused.spent} money_spent, dollars ${refused.before} -> ${refused.after}`);
    expect({ counted: counted.counted, spent: counted.spent, took: counted.before - counted.after }, "600 ticks into the night the spend did not count").toEqual({ counted: true, spent: 1, took: price("quarters") });
    expect({ counted: refused.counted, spent: refused.spent, after: refused.after }, "after the night's end the game's player() took the spend").toEqual({ counted: false, spent: 0, after: refused.before });
  }, NIGHT_OVER_WALL_MS);

  it("the same press 600 ticks into the night of seed 166 is read: an order of the peanuts, or buy.short (so the silence after the end is the rule's, not the press's)", () => {
    const n = nightOf(166);
    n.night.engine.step(600);
    expect(n.over()).toBe(false);
    const g = n.pressAndPlay("peanuts", 2);
    expect(g.most.queue > g.before.queue || g.events.includes("buy.short"), `the press of Buy for the peanuts on tick 600 with ${g.before.dollars} dollars: events [${g.events.join(",")}], the queue ${g.before.queue} -> at most ${g.most.queue}`).toBe(true);
  });
});
