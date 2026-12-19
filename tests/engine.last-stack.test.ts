import { beforeAll, expect, it } from "vitest";
import { nightKeeper, readyForLobby, startsAgain } from "../src/capture/remember";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { GameEvent } from "../src/game/events";
import { playerHands } from "../src/hands/player-script";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardHands, type CardHandStep } from "../src/shop/cardhands";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// Ordinary first night, no picks or preset moves. Queue the orders with a fingertip.
function shop(items: string[], alreadyOpen = false) {
  const steps: CardHandStep[] = [];
  const tap = (press: string) => steps.push({ do: "tap", press }, { do: "wait", seconds: 0.35 });
  if (!alreadyOpen) {
    steps.push({ do: "wait", seconds: 0.5 });
    tap("shop.card.pick");
  }
  let category = "Buy it again";
  for (const id of items) {
    const next = config.shop.items.find(item => item.id === id)!.category;
    if (category !== next) tap("shop.category:" + next);
    category = next;
    tap("shop.tile:" + id);
    tap("shop.buy");
    tap("shop.back");
  }
  steps.push({ do: "rest", hand: "right" });
  return cardHands(steps, tablePort, config, 0);
}

it.each(["spend facing bet", "call", "spend before ante", "leave"])("last stack: %s, then sit again", route => {
  const call = route === "call", leave = route === "leave", active = call || route === "spend facing bet";
  const seed = active ? 6 : 1987;
  const keeper = nightKeeper("live", () => null);
  const sit = () => startNight({ mode: "live", seed, byHands: true, preset: "night.first", memory: keeper.start() });
  const n = sit(), w = n.engine.world;
  const items = ["boombox", "boombox", "boombox", ...(active ? ["tonic"] : ["camera", "quarters"])];
  const card = shop(items);
  const quarters = shop(["quarters"], true);
  const play = playerHands(config, tablePort, n.engine.ctx.random);
  const exit = scriptedHands(config, tablePort, n.engine.ctx.random, [
    { do: "watch", up: true }, { do: "press", item: "watch", seconds: 0.2 },
    { do: "press", item: "leave", seconds: 1.3 }, { do: "rest", hand: "right" }, { do: "watch", up: false },
  ]);
  const events: GameEvent[] = [];
  let spent = 0, refund = 0, start = -1;
  n.setSource({ name: "scripted", at(t, world) {
    if (leave && spent === 200) {
      if (start < 0) start = t;
      return { ...exit.at(t - start, world), tick: t };
    }
    // The player script uses the game's absolute waitingSince. Never let it choose about the keys.
    if (!active || !card.idle() || world.shop.bought.length < items.length ||
        world.game.view?.stage === "keys_offer" || world.game.view?.nightOver) return card.at(t, world);
    const p = world.game.pending;
    if (!call && p?.actor === "You" && p.what === "turn" && spent === 180) return quarters.at(t, world);
    return play.at(t, world);
  } });
  while (!w.game.over && w.tick < 15000) {
    n.engine.step(1);
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind === "money_spent") spent += e.dollars;
      if (e.kind === "player_left") refund += e.givenBack ?? 0;
    }
    const v = w.game.view!;
    const table = v.order.reduce((sum, seat) => sum + v.seats[seat].dollars, v.potDollars);
    if (v.totalDollars !== 800 || table + spent - refund !== 800) throw Error("Cash mismatch at " + w.tick);
  }
  const rows = (kind: GameEvent["kind"]) => events.filter(e => e.kind === kind);
  expect(w.game.over).toBe(true);
  expect(card.skipped).toEqual([]);
  expect(quarters.skipped).toEqual([]);
  expect(spent).toBe(call ? 180 : active ? 190 : 200);
  expect(w.shop.bought.map(b => b.item)).toEqual(leave ? items.slice(0, -1) : active && !call ? [...items, "quarters"] : items);
  expect(w.shop).toMatchObject({ held: [], orders: [], serve: null });
  expect(rows("move_refused")).toEqual([]);
  expect(rows("keys_staked")).toEqual([]);
  expect(rows("keys_offered")).toHaveLength(1);
  const offer = rows("keys_offered")[0].tick;
  if (active) {
    expect(rows("move")[0]).toMatchObject({ seat: "Donnie", move: "bet", dollars: 10 });
    expect(rows("player_all_in")).toMatchObject([{ by: call ? "call" : "spending" }]);
    expect(events.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject(
      call ? [{ move: "call", dollars: 10, allIn: true }] : []);
    if (!call) expect(rows("stacks_returned")).toMatchObject([{ seat: "Donnie", dollars: 10 }]);
    for (const kind of ["ante_paid", "cards_swapped", "hand_shown"] as const)
      expect(events.filter(e => e.kind === kind && e.seat === "You")).toHaveLength(1);
    expect(rows("hand_ended")[0].tick).toBeLessThan(offer);
  } else {
    expect(rows("money_spent").at(-1)?.tick).toBe(offer);
    expect(rows("deal_done")).toHaveLength(0);
  }
  if (leave) {
    expect(rows("player_left")).toMatchObject([{ givenBack: 10, dollars: 10, midHand: false }]);
    expect(n.set.shop.engine().givenBack).toMatchObject([{ item: "quarters", dollars: 10 }]);
    expect(rows("keys_kept")).toHaveLength(0);
  } else {
    expect(n.set.shop.engine().givenBack).toEqual([]);
    expect(rows("keys_kept")).toMatchObject([{ tick: offer + 1200 }]);
  }
  expect(rows("night_ended")).toMatchObject([{
    reason: leave ? "left" : "kept_keys", handsPlayed: active ? 1 : 0, playerDollars: leave ? 10 : 0,
    ...(leave ? { givenBack: 10 } : {}),
  }]);
  expect(readyForLobby(w, true) && startsAgain(w)).toBe(true);
  expect(keeper.keep(w)).toBe(true);
  expect(keeper.keep(w)).toBe(false);
  const next = sit(), fresh = next.engine.world;
  next.setSource(playerHands(config, tablePort, next.engine.ctx.random));
  next.engine.step(1);
  expect(fresh.game.view).toMatchObject({ nightNumber: 2, seats: { You: { dollars: 200 } } });
  expect(fresh.shop).toMatchObject({ bought: [], held: [], orders: [], serve: null });
  const paid: GameEvent[] = [];
  while (fresh.tick < 8000 && fresh.game.view!.seats.You.cards.length < 5) {
    next.engine.step(1);
    for (const e of fresh.game.happenings) if (e.kind === "ante_paid" && e.seat === "You") paid.push(e);
  }
  expect(paid).toMatchObject([{ dollars: 10 }]);
  expect(fresh.game.view!.seats.You.cards).toHaveLength(5);
  expect(fresh.game.view!.seats.You.dollars).toBe(190);
  if (process.env.B12200_TRACE) {
    console.log(route, seed, "spent", spent, "refund", refund, "night 2 ante", paid[0].tick, "five", fresh.tick);
    for (const e of events) if (["move", "player_all_in", "stacks_returned", "money_spent", "hand_ended",
      "keys_offered", "keys_kept", "player_left", "night_ended"].includes(e.kind)) console.log(JSON.stringify(e));
  }
}, 90000);
