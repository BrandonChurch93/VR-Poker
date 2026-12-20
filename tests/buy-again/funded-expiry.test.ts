import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Quat, Thing } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import type { PendingServe } from "../../src/shop/buying";
import { SHOP_CAP } from "../../src/shop/cap";
import { plateFromWorld, plateText } from "../../src/shop/plate";

// The ordinary seed-7 player bets his last two stacks. Fold instead, without changing the expiry.
it("only a fresh paid order can deliver after eight broken beers block a lighter", () => {
  const night = startNight({ preset: "night.later", seed: 7, autoplay: true });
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
  const shop = night.set.shop.engine();
  const orders = () => shop.buying.queue.filter(o => o.itemId === "lighter");
  const lighters = () => w.things.list.filter(t => t.kind === "lighter" && typeof t.data.bought === "string" && t.where !== "away");
  const plate = () => plateText(plateFromWorld(w.shop, "lighter"));
  const bank = () => w.game.view!.seats.You.dollars;
  const setupRefusals: string[] = [];
  let old: PendingServe | undefined, fresh: PendingServe | undefined;
  let expired = false, folded = false, blocked = false, deal = false;
  let spent = -1, taken = -1, swept = 0, most = 0;
  const play = (ticks: number, until?: () => boolean) => {
    for (let i = 0; i < ticks; i++) {
      const before = bank();
      const p = w.game.pending;
      const folding = expired && !folded && p?.actor === "You" && p.what === "turn" && w.game.view?.stage === "after_draw";
      if (folding) presses.push('move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
      night.engine.step(1);
      if (blocked && beers.some(t => t.where !== "shards")) throw Error("lost shards before expiry at " + w.tick);
      const abandoned = old;
      if (abandoned && (abandoned.paid || abandoned.phase === "delivered" || (expired && orders().some(o => o.orderId === abandoned.orderId))))
        throw Error("expired order revived at " + w.tick);
      const full = blocked && plate() === "TABLE'S FULL";
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") {
          if (expired || full) throw Error(JSON.stringify(e));
          setupRefusals.push(e.tick + ":" + e.reason);
        }
        if (e.kind === "move" && e.seat === "You" && e.move === "fold" && expired) {
          expect(folding).toBe(true);
          expect(e).toMatchObject({ round: "after_draw", tick: w.tick - 1, dollars: 0, stacks: 0 });
          folded = true;
        }
        if (e.kind === "money_spent") {
          prices.push(`${e.what} ${e.dollars} to ${e.to}`);
          if (e.what === "lighter") {
            expect(fresh).toBeDefined();
            expect(orders()).toHaveLength(1);
            expect(orders()[0]).toBe(fresh);
            expect(fresh!.paid).toBe(true);
            expect(spent).toBe(-1);
            expect(e).toMatchObject({ to: "house", stacks: 1, dollars: 10 });
            expect(bank()).toBe(before - 10);
            spent = e.tick;
          }
        }
        if (e.kind === "deal_done") deal = true;
      }
      if (folding) expect(folded).toBe(true);
      for (const receipt of w.things.owedTakes ?? []) {
        if (receipt.tick !== w.tick - 1 || receipt.what !== "lighter") continue;
        expect(taken).toBe(-1);
        expect(spent).toBeGreaterThanOrEqual(0);
        expect(orders()).toHaveLength(1);
        expect(orders()[0]).toBe(fresh);
        expect(fresh!.paid).toBe(true);
        expect(receipt).toMatchObject({ kind: "purchase", to: "house", hand: config.game.dealer, spent, left: 0 });
        expect(receipt.things).toHaveLength(1);
        taken = receipt.tick;
      }
      if (w.shop.bought.some(b => b.item === "lighter") && (fresh?.phase !== "delivered" || taken < 0))
        throw Error("unpaid delivery at " + w.tick);
      if (!fresh && lighters().length) throw Error("unexpected lighter at " + w.tick);
      for (const e of w.things.happened) if (e.what === "came_back" && e.id?.startsWith("bought."))
        throw Error("returned " + e.id);
      most = Math.max(most, w.things.list.filter(t => t.where !== "away" && typeof t.data.bought === "string").length);
      const gone = beers.filter(t => t.where === "away").length;
      if (gone > swept) {
        expect(folded).toBe(true);
        expect(w.game.view?.stage).toBe("none");
        swept = gone;
      }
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
  expect(beers).toHaveLength(8);
  const order = () => {
    presses.push("shop.buy:lighter");
    play(3);
    expect(plate()).toBe("ORDERED");
    expect(orders()).toHaveLength(1);
    return orders()[0];
  };
  const done = () => plate() !== "ORDERED" && lighters().every(t => t.asleep);
  blocked = true;
  turn(10);
  play(2);
  old = order();
  expect(play(20000, done)).toBe(true);
  expect(plate()).toBe("TABLE'S FULL");
  expect(w.tick - old.orderedAtTick).toBeGreaterThan(5400);
  expect(old).toMatchObject({ orderId: "order_9", uid: "bought.9", paid: false });
  expect(shop.fullOrders).toContainEqual(expect.objectContaining({ orderId: old.orderId, uid: old.uid }));
  expect(orders()).toEqual([]);
  expect(w.shop.orders).toEqual([]);
  expect(prices).toEqual(beerPrices);
  expect(swept).toBe(0);
  console.log("Before expiry only: refused moves", setupRefusals);
  expired = true;
  blocked = false;
  turn(100);
  expect(play(30000, () => beers.every(t => t.where === "away"))).toBe(true);
  expect(folded).toBe(true);
  expect(swept).toBe(8);
  turn(null);
  play(2);
  expect(prices).toEqual(beerPrices);
  expect(bank()).toBeGreaterThanOrEqual(10);
  fresh = order();
  // No first object was issued. The new order can claim the same provisional object name.
  expect(fresh.orderId).not.toBe(old.orderId);
  expect(fresh).toMatchObject({ orderId: "order_10", uid: old.uid, paidDollars: 10, paidStacks: 1 });
  expect(play(20000, done)).toBe(true);
  expect(plate()).toBe("BUY");
  const delivered = () => {
    expect(most).toBe(8);
    expect(spent).toBeGreaterThanOrEqual(fresh!.orderedAtTick);
    expect(taken).toBeGreaterThan(spent);
    expect(prices).toEqual([...beerPrices, "lighter 10 to house"]);
    expect(fresh).toMatchObject({ phase: "delivered", paid: true });
    expect(fresh!.phaseSinceTick).toBeGreaterThan(taken);
    expect(w.shop.bought.filter(b => b.item === "lighter")).toEqual([
      { item: "lighter", uid: fresh!.uid, tick: fresh!.phaseSinceTick },
    ]);
    expect(lighters().map(t => [t.id, t.where, t.asleep])).toEqual([[fresh!.uid, "table", true]]);
    expect(w.shop.orders).toEqual([]);
  };
  delivered();
  deal = false;
  expect(play(6000, () => deal)).toBe(true);
  play(300);
  delivered();
}, 300_000);
