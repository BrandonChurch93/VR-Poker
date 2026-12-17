// B10253: an actual menu night, not the made shop. Q29 seed 52: the second darts, ball and
// quarters (first seen at 7831, 8131, 8431) leave together at 18865. The earlier copies were
// charged while these stood in line, so identify the orders, not just the names on the prices.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { guardClockTicks } from "../src/shop/buying";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { plateFromWorld } from "../src/shop/plate";
import { readTheList } from "../src/sound/testing/listread";

it("seed 52: one guard drop and two shortages; only the two shortages reach the game, once", async () => {
  await readTheList();
  const seed = 52;
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  // The still-head path in shop.nomoney-nights: no special presses and no changes to the table or wallet.
  night.setSource({ name: "scripted", at(tick) {
    const inputs = stillInputs(tick, config);
    const n = (tick - night.startTick - 30) / 300;
    if (n >= 0 && Number.isInteger(n)) inputs.presses.push(`shop.buy:${SHOP_ITEMS[(n + seed) % SHOP_ITEMS.length]!.id}`);
    return inputs;
  } });
  const items = ["darts", "ball", "quarters"] as const;
  const plates = () => items.map(item => plateFromWorld(w.shop, item).word);
  const orders = shop.buying;
  const charged = new Set<string>();
  while (!w.game.over && w.tick - night.startTick < 25_000) {
    night.engine.step(1);
    for (const o of orders.queue) if (o.paid) charged.add(o.orderId);
    const first = orders.queue[0];
    if (first?.itemId === "darts" && first.phase === "waiting" && guardClockTicks(first, shop.tick) === 1799) break;
  }
  const before = w.tick;
  expect(orders.queue.map(o => o.itemId)).toEqual(items);
  expect(guardClockTicks(orders.queue[0]!, shop.tick)).toBe(1799);
  expect(orders.queue.map(o => charged.has(o.orderId))).toEqual([false, false, false]);
  expect(plates()).toEqual(["ORDERED", "ORDERED", "ORDERED"]);
  const ids = orders.queue.map(o => o.orderId);
  const short = ["buy.short", "buy.short"];
  const raised = shop.raisedEvents.length;
  for (let age = 0; age <= 180; age++) {
    night.engine.step(1);
    const events = shop.raisedEvents.slice(raised).map(e => [e.tick, e.event]);
    expect(events).toEqual(short.map(name => [before + 1, name]));
    expect(shop.fullOrders.map(o => [o.tick, o.orderId])).toEqual([[before + 1, ids[0]]]);
    expect(shop.shortOrders.map(o => [o.tick, o.orderId])).toEqual(ids.slice(1).map(id => [before + 1, id]));
    const relay = w.game.happenings.flatMap(h => h.kind === "thing_done" && h.name === "buy.short" ? [h.name] : []);
    expect(relay).toEqual(age === 1 ? short : []);
    expect(w.shop.spends).toEqual([]);
    expect(w.game.happenings.some(h => h.kind === "money_spent")).toBe(false);
    expect(plates()).toEqual(age < 180 ? ["TABLE'S FULL", "NO MONEY", "NO MONEY"] : ["BUY", "BUY", "BUY"]);
  }
}, 60_000);
