// B15517. Unlike bet-before-service, the wager comes BEFORE Sal has had any
// gap to inspect the full table. Scripted Buy taps, live A/B poker shortcuts.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { pokerKeys } from "../../src/hands/shortcuts";
import { createBuyingState, placePurchaseOrder, stepServeQueue } from "../../src/shop/buying";
import { SHOP_CAP, SHOP_FULL_PLATE_SECONDS, standingOrders } from "../../src/shop/cap";
import { plateFromWorld } from "../../src/shop/plate";
import { readTheList } from "../../src/sound/testing/listread";

it("releases a wager-short order at the first gap, even with no room for a ninth thing", async () => {
  await readTheList();
  const night = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = night.engine.world, shop = night.set.shop.engine(), keys = pokerKeys();
  const presses: string[] = [], prices: string[] = [], bets: number[] = [];
  const answers: { event: number; read: number }[] = [];
  night.setSource({ name: "scripted", at(tick) {
    const input = stillInputs(tick, config);
    input.head.p[2] -= .26;
    input.head.q = [Math.sin(-.5), 0, 0, Math.cos(-.5)];
    input.presses.push(...presses.splice(0));
    return input;
  } });
  const cash = () => w.game.view?.seats.You.dollars;
  const plate = () => plateFromWorld(w.shop, "hairspray").word;
  const stock = () => w.things.list.filter(t => t.data.bought && t.where !== "away").map(t => t.id);
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const lesson = () => w.talk.speaking.find(l => l.momentId === "E2.m02" && !l.cutTick && l.endTick > w.tick);
  const trace = () => JSON.stringify({ t: w.tick, cash: cash(), card: w.shop.card.dollars, plate: plate(),
    queue: shop.buying.queue, pending: w.game.pending, prices, bets, answers, full: shop.fullOrders,
    short: shop.shortOrders, inventory: standingOrders(w.things.list, w.hands.head) });
  const step = (press?: string | null) => {
    if (press === null) throw Error("unavailable shortcut " + trace());
    if (press) presses.push(press);
    night.engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e) + trace());
      if (e.kind === "money_spent") prices.push(e.what + ":" + e.dollars);
      if (e.kind === "move" && e.seat === "You") bets.push(e.dollars);
      if (e.kind === "thing_done" && e.name === "buy.short") answers.push({ event: e.tick, read: w.tick });
    }
  };
  const until = (done: () => boolean) => {
    for (let i = 0; i < 10000 && !done() && !w.game.over; i++) step();
    if (!done()) throw Error(trace());
  };
  until(() => prompt("ante"));
  const items = ["camera", "camera", "boombox", "ball", "ball", "darts"];
  for (const [i, id] of items.entries()) {
    step("shop.buy:" + id);
    until(() => w.shop.bought.length === i + 1);
  }
  expect(prices).toEqual(["camera:40", "camera:40", "boombox:50", "ball:10", "ball:10", "darts:20"]);
  const before = stock();
  expect(before).toHaveLength(SHOP_CAP.things);
  expect(cash()).toBe(30);
  step(keys.press(w, "a"));
  until(() => prompt("turn") && !!lesson());
  const gap = lesson()!.endTick;
  const pot = w.game.view!.potDollars;
  expect([cash(), w.shop.card.dollars, w.game.view!.toCallStacks]).toEqual([20, 20, 0]);
  expect(standingOrders(w.things.list, w.hands.head).some(o => o.mayGo), trace()).toBe(false);
  step("shop.buy:hairspray");
  const wanted = shop.buying.queue[0]!;
  expect(wanted, trace()).toMatchObject({ itemId: "hairspray", paid: false, paidDollars: 20, phase: "queued" });
  expect([cash(), w.shop.card.dollars, plate()]).toEqual([20, 0, "ORDERED"]);
  step(keys.press(w, "b"));
  until(() => bets.length > 0);
  expect(w.tick, trace()).toBeLessThan(gap);
  expect(bets).toEqual([10]);
  expect([cash(), w.game.view!.potDollars, wanted.phase, plate()]).toEqual([10, pot + 10, "queued", "ORDERED"]);
  // On stock code the same order instead changes to waiting on that gap.
  until(() => shop.buying.queue[0]?.phase !== "queued");
  console.log("First gap", trace());
  expect(w.tick).toBeGreaterThanOrEqual(gap);
  expect([plate(), w.shop.card.dollars, cash()], trace()).toEqual(["NO MONEY", 10, 10]);
  const dropped = w.tick;
  expect(shop.shortOrders).toEqual([{ orderId: wanted.orderId, uid: wanted.uid, itemId: "hairspray", tick: dropped }]);
  expect(w.shop.orders).toEqual([]);
  step("shop.buy:lighter");
  expect(shop.buying.queue[0]).toMatchObject({ itemId: "lighter", paid: false, paidDollars: 10 });
  expect([cash(), w.shop.card.dollars]).toEqual([10, 0]);
  until(() => w.tick === dropped + SHOP_FULL_PLATE_SECONDS * config.clock.tickHz - 1);
  expect(plate()).toBe("NO MONEY");
  step();
  expect(plate()).toBe("BUY");
  // The game reads the event in the next step; engine.step increments world.tick after stepping systems.
  expect(answers).toEqual([{ event: dropped, read: dropped + 1 }]);
  expect(shop.raisedEvents.filter(e => e.event === "buy.short")).toHaveLength(1);
  expect([shop.takeOffLog, shop.fullOrders, shop.givenBack]).toEqual([[], [], []]);
  expect(stock()).toEqual(before);
  expect(prices).toHaveLength(items.length);
}, 90000);

it("rechecks restored funds at the gap, waits for room and asks for one price", () => {
  const buying = createBuyingState();
  const wallet = { rolls: 0, looseStacks: 2, potDollars: 40 };
  const order = placePurchaseOrder(buying, wallet, "hairspray", 1).order!;
  const step = (tick: number, talk: boolean, bet = 0, full = true) =>
    stepServeQueue(buying, tick, { salDealing: false, level1TalkActive: talk, playerBetDollars: bet,
      deferSpendToGame: true }, config, wallet, () => ({ waits: full, go: [] }));
  step(2, true);
  wallet.looseStacks = 1;
  wallet.potDollars += 10;
  expect(step(3, true, 10).events).toEqual([]);
  expect(order.phase).toBe("queued");
  wallet.looseStacks += 5;
  wallet.potDollars = 0;
  expect(step(4, false)).toMatchObject({ waits: true, spends: [], events: [] });
  expect(order.betLeftShort).toBeUndefined();
  expect(step(5, false, 0, false).spends).toEqual([{ to: "house", stacks: 2, what: "hairspray" }]);
  expect(step(6, false, 0, false).spends).toEqual([]);
});
