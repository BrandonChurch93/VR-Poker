// The shop may evict whole orders. The table alone sweeps shards, between hands
// and out of sight (kit 13, section 7). A promised slot is not an empty one.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { InputSource, Quat, Thing } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { capCall, SHOP_CAP, standingOrders } from "../src/shop/cap";
import { plateFromWorld, plateText } from "../src/shop/plate";

/** Only the inputs are scripted. The table lands, breaks and cleans up every bottle. */
const brokenBeers = (seed: number) => {
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const w = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random);
  const presses: string[] = [];
  let look: Quat | null = null;
  const source: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const input = hands.at(tick, world);
      input.presses.push(...presses.splice(0));
      if (look) input.head = { p: input.head.p, q: look };
      return input;
    },
  };
  night.setSource(source);
  const turn = (degrees: number | null) => {
    const a = (degrees ?? 0) * Math.PI / 360;
    look = degrees === null ? null : [0, Math.sin(a), 0, Math.cos(a)];
  };
  const prices: string[] = [];
  const beers: Thing[] = [];
  const swept: { tick: number; stage: string }[] = [];
  const spent: number[] = [];
  const returned: string[] = [];
  const events: string[] = [];
  let most = 0, gone = 0;
  const plate = (item: string) => plateText(plateFromWorld(w.shop, item));
  const play = (ticks: number, until?: () => boolean) => {
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      for (const event of w.game.happenings) {
        if (event.kind === "money_spent") {
          prices.push(`${event.what} ${event.dollars} to ${event.to}`);
          spent.push(w.tick);
        }
        if (event.kind === "deal_done" || event.kind === "hand_ended") events.push(event.kind);
      }
      for (const e of w.things.happened) if (e.what === "came_back" && e.id?.startsWith("bought.")) returned.push(e.id);
      // Count physical objects independently of the eviction calculation.
      const count = w.things.list.filter(t => t.where !== "away" && typeof t.data.bought === "string").length;
      most = Math.max(most, count);
      const now = beers.filter(t => t.where === "away").length;
      if (now > gone) swept.push({ tick: w.tick, stage: String(w.game.view?.stage) });
      gone = now;
      if (until?.()) return true;
    }
    return false;
  };
  play(30);
  presses.push("shop.buy:beer");
  for (let n = 1; n <= SHOP_CAP.things; n++) {
    const id = `bought.${n}`;
    const beer = () => w.things.list.find(t => t.id === id);
    expect(play(6000, () => beer()?.asleep === true && beer()?.where === "table"), id).toBe(true);
    beers.push(beer()!);
    if (n < SHOP_CAP.things) presses.push("shop.buy:beer");
    play(30);
    hands.add([{ do: "take", hand: "right", thing: id }]);
    play(270);
    expect(beer()!.heldBy, id).toBe("right");
    hands.add([{ do: "toss", hand: "right", toward: [2.2, 0.2] }, { do: "rest", hand: "right" }]);
    play(330);
    expect(beer()!.data.broken, id).toBe(true);
  }
  expect(play(120, () => beers.every(t => t.where === "shards"))).toBe(true);
  const beerPrices = beers.map(() => "beer 10 to house");
  expect(prices).toEqual(beerPrices);
  const lighters = () => w.things.list.filter(t => t.kind === "lighter" && typeof t.data.bought === "string" && t.where !== "away");
  const order = () => {
    presses.push("shop.buy:lighter");
    play(3);
    expect(plate("lighter")).toBe("ORDERED");
    expect(play(20000, () => plate("lighter") !== "ORDERED" && lighters().every(t => t.asleep))).toBe(true);
    expect(most, "bought objects, including the pieces").toBeLessThanOrEqual(SHOP_CAP.things);
    return plate("lighter");
  };
  const checkDelivery = () => {
    expect(swept.length).toBeGreaterThan(0);
    expect(swept.every(s => s.stage === "none")).toBe(true);
    expect(spent[beers.length]).toBeGreaterThanOrEqual(swept[0].tick);
    expect(prices).toEqual([...beerPrices, "lighter 10 to house"]);
    expect(lighters().map(t => t.where)).toEqual(["table"]);
    expect(w.shop.orders).toEqual([]);
    expect(returned).toEqual([]);
    expect(most).toBe(SHOP_CAP.things);
  };
  return { w, turn, play, order, checkDelivery, plate, prices, beerPrices, events, swept, presses, lighters, beers };
};

describe("broken orders count until the table sweeps them (B12335)", () => {
  it("neither a new order nor a paid one can evict pieces; an intact order can still go", () => {
    const head = { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] };
    const pieces = Array.from({ length: SHOP_CAP.things }, (_, i) => ({
      id: `bought.${i + 1}`, p: [0, 0.03, 2.5], where: "shards", asleep: true,
      data: { bought: `bought.${i + 1}`, broken: true },
    }));
    for (const viewCounts of [true, false]) {
      const orders = standingOrders(pieces, head, viewCounts);
      expect(orders.length).toBe(SHOP_CAP.things);
      expect(orders.filter(o => o.mayGo)).toEqual([]);
      expect(capCall(orders, 1, () => false)).toEqual({ go: [], waits: true });
    }
    const last = { ...pieces.at(-1)!, where: "floor", data: { bought: "bought.9" }, id: "bought.9" };
    const mixed = standingOrders([...pieces.slice(1), last], head);
    expect(capCall(mixed, 1, () => false)).toEqual({ go: [last.id], waits: false });
  });

  it("an order placed during a hand waits unpaid for cleanup, then buys one lighter", () => {
    const n = brokenBeers(1987);
    n.play(3000, () => n.w.game.view?.stage !== "none");
    n.turn(100);
    n.play(2);
    expect(n.w.game.view?.stage).not.toBe("none");
    expect(n.order()).toBe("BUY");
    n.checkDelivery();
    n.turn(null);
    n.events.length = 0;
    expect(n.play(30000, () => n.events.includes("hand_ended"))).toBe(true);
    n.events.length = 0;
    expect(n.play(6000, () => n.events.includes("deal_done"))).toBe(true);
    n.checkDelivery();
  }, 300_000);

  it("an expired order costs nothing and cannot revive after cleanup or a new press", () => {
    const n = brokenBeers(7);
    // Out of the shop's eviction cone, but not clear of the table's cleanup test.
    n.turn(10);
    n.play(2);
    expect(n.order()).toBe("TABLE'S FULL");
    expect(n.swept).toEqual([]);
    expect(n.prices).toEqual(n.beerPrices);
    expect(n.lighters()).toEqual([]);
    expect(n.w.shop.orders).toEqual([]);
    n.turn(100);
    expect(n.play(30000, () => n.beers.every(t => t.where === "away"))).toBe(true);
    n.turn(null);
    n.play(2);
    expect(n.prices).toEqual(n.beerPrices);
    expect(n.order()).toBe("BUY");
    n.events.length = 0;
    expect(n.play(6000, () => n.events.includes("deal_done"))).toBe(true);
    n.play(300);
    n.checkDelivery();
    expect(n.play(12000, () => n.w.shop.card.dollars === 0)).toBe(true);
    const things = n.w.things.list.length;
    n.presses.push("shop.buy:glass");
    expect(n.play(900, () => n.plate("glass") === "ORDERED")).toBe(false);
    expect(n.w.things.list.length).toBe(things);
    n.checkDelivery();
  }, 300_000);
});
