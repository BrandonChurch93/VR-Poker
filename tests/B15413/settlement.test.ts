import { expect, it } from "vitest";
import { nightKeeper } from "../../src/capture/remember";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import type { System } from "../../src/core/world";
import type { PlayerInput } from "../../src/game/game";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

// Engine-level choices, not a gesture test. Stock shuffle from the documented
// first-hand split in table.leaveaward; add a real menu order before the push.
it("leaves with one split share and one undelivered price, then sits clean", async () => {
  await readTheList();
  const keeper = nightKeeper("live", () => null);
  const sit = () => {
    const set = makeSystems({ playerByHands: true });
    const choices: PlayerInput[] = [];
    const player: System = {
      name: "settlement-player", slot: "moves", init() {},
      step(w) { w.hands.moves.push(...choices.splice(0)); },
    };
    const engine = createEngine({
      seed: 299101, mode: "capture", systems: [...set.systems, player],
      before(w) { w.talk.memory = keeper.start(); },
    });
    const w = engine.world, game = set.game.night()!.game, shop = set.shop.engine();
    const step = (move?: PlayerInput) => {
      if (move) choices.push(move);
      engine.step(1);
      if (game.totalStacks() !== game.expectedTotalStacks()) throw Error("cash imbalance at " + w.tick);
      if (w.hands.presses.length || w.shop.bought.length || shop.buying.purchaseHistory.length)
        throw Error("press or delivery at " + w.tick);
    };
    return { w, game, shop, step };
  };
  const { w, game, shop, step } = sit();
  while (w.game.pending?.what !== "push_pot" && w.tick < 24000) {
    const p = w.game.pending;
    if (p?.actor !== "You" || w.tick - w.game.waitingSince < 90) { step(); continue; }
    const owed = w.game.view!.toCallStacks;
    if (p.what === "ante") step({ do: "push_stacks", stacks: config.game.anteStacks });
    else if (p.what === "turn" && owed) step({ do: "push_stacks", stacks: owed });
    else if (p.what === "turn" || p.what === "draw") step({ do: "knock" });
    else if (p.what === "show") step({ do: "show" });
    else throw Error(p.what);
  }
  const events = game.events;
  expect(events.filter(e => e.kind === "pot_ended")).toMatchObject([{
    hand: 1, endedBy: "showdown", winners: ["Donnie", "You"],
    potStacks: 7, shares: { Donnie: 3, You: 3 }, oddStacksLeft: 1,
  }]);
  const before = game.view();
  expect(before.seats.You.dollars).toBe(180);
  shop.pickUpCard();
  shop.tapCategory("Buy it again");
  shop.tapTile("lighter");
  const { order } = shop.tapBuy();
  expect(order).not.toBeNull();
  shop.putDownCard();
  const uid = order!.uid;
  const requested = w.tick;
  while (!w.shop.held.length && w.game.pending?.what === "push_pot" && w.tick < requested + 900) step();
  console.log("order", { requested, uid, tick: w.tick, pending: w.game.pending, held: w.shop.held });
  expect(w.game.pending?.what).toBe("push_pot");
  expect(w.shop.held).toEqual([{ uid, item: "lighter", stacks: 1 }]);
  expect(game.view().seats.You.dollars).toBe(170);
  expect(game.view().potStacks).toBe(7);
  expect(shop.givenBack).toEqual([]);
  const leave = w.tick;
  step({ do: "leave" });
  expect(game.view().seats.You.dollars).toBe(210);
  while (!w.game.over && w.tick < leave + 4800) step();
  expect(w.game.over).toBe(true);
  const log = events.filter(e => ["pot_ended", "money_spent", "pot_pushed", "player_left",
    "night_ended", "move_refused", "hand_ended"].includes(e.kind));
  console.log(JSON.stringify({ leave, log, refunds: shop.givenBack }));
  expect(log).toMatchObject([
    { kind: "pot_ended" },
    { kind: "money_spent", to: "house", what: "lighter", dollars: 10 },
    { kind: "pot_pushed", tick: leave, to: ["Donnie", "You"] },
    { kind: "player_left", tick: leave, dollars: 210, midHand: false, givenBack: 10 },
    { kind: "night_ended", reason: "left", playerDollars: 210, givenBack: 10 },
  ]);
  expect(shop.givenBack).toMatchObject([{ uid, item: "lighter", dollars: 10, stacks: 1 }]);
  expect(game.view().seats.Donnie.dollars).toBe(before.seats.Donnie.dollars + 30);
  expect([game.view().seats.You.dollars, game.view().potStacks]).toEqual([210, 1]);
  expect([worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))]).toEqual([21, 1]);
  expect(w.shop).toMatchObject({ held: [], orders: [], serve: null, spends: [] });
  expect(shop.buying.queue).toEqual([]);
  expect(shop.buying.looseItems).toEqual([]);
  expect(keeper.keep(w)).toBe(true);
  expect(keeper.keep(w)).toBe(false);
  const next = sit();
  while (next.w.game.pending?.actor !== "You" && next.w.tick < 6000) next.step();
  expect(next.w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  expect(next.game.events.filter(e => e.kind === "night_started")).toMatchObject([{ nightNumber: 2, lastNightBust: false }]);
  expect(next.game.events.filter(e => e.kind === "money_spent")).toEqual([]);
  expect(next.game.view().seats.You.dollars).toBe(200);
  expect(worthOf(moneyOf(next.w.things, "You"))).toBe(20);
  expect(next.w.shop).toMatchObject({ held: [], orders: [], bought: [], serve: null, spends: [] });
  expect(next.shop.givenBack).toEqual([]);
  expect(next.shop.buying.queue).toEqual([]);
  expect(next.shop.buying.looseItems).toEqual([]);
  console.log("next ante", next.w.tick, next.game.view().seats.You.dollars);
}, 110000);
