// kit/13-SHOP §4. Unlike the funded retry in buy-again, an ante now puts the same
// item out of reach. The remaining money must still buy something else.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, worthOf } from "../../src/scenes/table/money";
import { SHOP_WAIT_LIMIT_SECONDS } from "../../src/shop/cap";
import { plateFromWorld } from "../../src/shop/plate";

it("expires an unpaid camera, declines its short retry and deals for keys after the last $30 buys tonic", () => {
  const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world, shop = night.set.shop.engine();
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random);
  const keys = pokerKeys(), presses: string[] = [];
  let lookAway = false;
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const input = hands.at(tick, world);
      input.presses.push(...presses.splice(0));
      if (lookAway) input.head = { p: input.head.p, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] };
      return input;
    },
  });
  const dollars = () => w.game.view!.seats.You.dollars;
  const pile = () => worthOf(moneyOf(w.things, "You")) * config.game.stackValue;
  const camera = () => plateFromWorld(w.shop, "camera").word;
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const charges: string[] = [], play: string[] = [], requests: string[] = [];
  const orders = new Set<string>();
  let expired = false;
  function step() {
    night.engine.step(1);
    for (const p of w.shop.spends) requests.push(p.what);
    for (const o of shop.buying.queue) {
      orders.add(o.orderId);
      if (o.itemId === "camera" && (expired || o.paid)) throw Error("Camera revived or paid at " + w.tick);
    }
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind === "money_spent") charges.push(e.what + " " + e.dollars + " " + e.to);
      if (e.kind === "ante_paid" && e.seat === "You") play.push("ante " + e.dollars);
      if (e.kind === "move" && e.seat === "You") play.push(e.move + " " + e.dollars);
      if (e.kind === "thing_done" && e.name === "buy.short") play.push(e.name);
      if (e.kind === "deal_done" || e.kind === "hand_ended" || e.kind === "out_of_money" ||
          e.kind === "keys_offered" || e.kind === "keys_staked") play.push(e.kind);
    }
  }
  function until(label: string, done: () => boolean) {
    for (let i = 0; i < 8000 && !done(); i++) step();
    if (!done()) throw Error(JSON.stringify({ label, tick: w.tick, play, charges, pending: w.game.pending,
      dollars: dollars(), card: w.shop.card, waiting: w.shop.orders, skipped: hands.skipped }));
  }
  function key(k: string) {
    const action = keys.press(w, k);
    expect(action, k).toBeTruthy();
    presses.push(action!);
    step();
  }
  function buy(item: string) {
    presses.push("shop.tile:" + item);
    step();
    expect(w.shop.card.selected).toBe(item);
    presses.push("shop.buy");
    step();
  }

  until("called ante", () => prompt("ante"));
  expect(dollars()).toBe(200);
  const bottles: string[] = [];
  for (let i = 0; i < 8; i++) {
    buy("whiskey_bottle");
    until("delivery " + i, () => w.shop.bought.length === i + 1);
    const { uid, item } = w.shop.bought[i];
    expect(item).toBe("whiskey_bottle");
    bottles.push(uid);
    const bottle = () => w.things.list.find(t => t.data.bought === uid);
    until(uid + " at rest", () => bottle()?.where === "table" && !!bottle()?.asleep);
    hands.add([{ do: "take", hand: "right", thing: bottle()!.id }]);
    until(uid + " held", () => hands.idle() && bottle()?.heldBy === "right");
    hands.add([{ do: "toss", hand: "right", toward: [1.4, 1.1] }, { do: "rest", hand: "right" }]);
    until(uid + " broken", () => hands.idle() && bottle()?.where === "shards");
  }
  const shards = () => w.things.list.filter(t => t.where === "shards" && bottles.includes(String(t.data.bought)));
  expect(new Set(bottles).size).toBe(8);
  expect(shards()).toHaveLength(8);
  expect(dollars()).toBe(40);
  buy("camera");
  const old = shop.buying.queue[0];
  expect(old).toMatchObject({ itemId: "camera", paid: false, paidDollars: 40 });
  expect(camera()).toBe("ORDERED");
  expect(w.shop.card.dollars).toBe(0);
  until("unpaid expiry", () => camera() === "TABLE'S FULL");
  expired = true;
  expect(w.tick - old.orderedAtTick).toBeGreaterThanOrEqual(SHOP_WAIT_LIMIT_SECONDS * config.clock.tickHz);
  expect(shop.fullOrders.map(o => o.orderId)).toEqual([old.orderId]);
  expect(old.paid).toBe(false);
  expect(shards()).toHaveLength(8);
  expect(shop.buying.queue).toEqual([]);
  expect([dollars(), pile(), w.shop.card.dollars]).toEqual([40, 40, 40]);
  expect(prompt("ante")).toBe(true);
  console.log("Unpaid expiry", old.orderId, old.orderedAtTick, w.tick, dollars());

  key("a");
  until("first betting turn", () => prompt("turn"));
  expect(camera()).toBe("BUY");
  expect([dollars(), w.shop.card.dollars]).toEqual([30, 30]);
  const turn = w.game.stepNumber;
  buy("camera");
  until("struck Buy answered", () => play.includes("buy.short"));
  expect(camera()).toBe("BUY");
  expect(orders.size).toBe(9);
  expect([dollars(), pile(), w.shop.card.dollars]).toEqual([30, 30, 30]);
  expect(w.game.stepNumber).toBe(turn);
  expect(prompt("turn")).toBe(true);
  console.log("Short camera retry", w.tick, play.slice(), turn, dollars(), pile(), w.shop.card.dollars);
  key("x");
  lookAway = true;
  until("second ante", () => prompt("ante") && w.game.view?.handNumber === 2);
  expect(shards()).toHaveLength(0);
  expect(dollars()).toBe(30);
  lookAway = false;
  buy("tonic");
  const fresh = shop.buying.queue[0];
  expect(fresh).toMatchObject({ itemId: "tonic", paidDollars: 30 });
  expect(fresh.orderId).not.toBe(old.orderId);
  // nextOrderUid reuses the vacant delivery slot, never the transaction.
  expect(fresh.uid).toBe(old.uid);
  expect(fresh.orderId).toBe("order_10");
  until("keys offered", () => prompt("stake_keys"));
  expect(dollars()).toBe(0);
  key("y");
  until("new deal and tonic", () => play.filter(p => p === "deal_done").length === 2 && w.shop.bought.length === 9);
  expect(w.game.view).toMatchObject({ handNumber: 2, keysHand: true, potStacks: 3 * config.game.keysMatchStacks });
  expect(play).toEqual(["ante 10", "deal_done", "buy.short", "fold 0", "hand_ended",
    "out_of_money", "keys_offered", "keys_staked", "deal_done"]);
  expect(requests).toEqual([...Array(8).fill("whiskey_bottle"), "tonic"]);
  expect(charges).toEqual([...Array(8).fill("whiskey_bottle 20 house"), "tonic 30 house"]);
  expect(w.shop.bought.map(o => o.uid)).toEqual([...bottles, fresh.uid]);
  expect(w.shop.bought.map(o => o.item)).toEqual(requests);
  expect(fresh.paid).toBe(true);
  expect(old.paid).toBe(false);
  expect(w.things.list.some(t => t.data.bought === fresh.uid && t.kind === "tonic")).toBe(true);
  expect(orders.size).toBe(10);
  expect([dollars(), pile(), w.shop.card.dollars]).toEqual([0, 0, 0]);
  expect([w.shop.orders, shop.buying.queue, hands.skipped]).toEqual([[], [], []]);
  expect(w.shop.serve).toBeNull();
  console.log("Second deal", w.tick, play, charges, w.shop.bought.map(o => o.uid), dollars());
}, 120_000);
