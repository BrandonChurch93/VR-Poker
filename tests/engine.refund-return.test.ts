import { beforeAll, expect, it } from "vitest";
import { nightKeeper, readyForLobby, startsAgain } from "../src/capture/remember";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { GameEvent } from "../src/game/events";
import { STORAGE_KEY, type Store } from "../src/core/storage";
import type { SpokenLine } from "../src/core/world";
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

// kit/11 §5: remember whether he ENDED out of money, not whether he got the offer.
// The same physical shop sequence as engine.last-stack; no deck, move or memory override.
it.each(["refund", "keep", "loss"])("last stack: %s, serialize, sit again and hear the right greeting", route => {
  const seed = route === "loss" ? 2 : 1987;
  const bag = new Map<string, string>();
  let writes = 0;
  const store: Store = {
    getItem: k => bag.get(k) ?? null,
    setItem(k, v) { writes++; bag.set(k, v); },
  };
  const keeper = nightKeeper("live", () => store);
  const sit = (memory: ReturnType<typeof keeper.start>) =>
    startNight({ mode: "live", byHands: true, autoplay: false, preset: "night.first", seed, memory });
  const n = sit(keeper.start()), w = n.engine.world;
  const items = ["boombox", "boombox", "boombox", "camera", "quarters"];
  const card = shop(items);
  const hand = scriptedHands(config, tablePort, n.engine.ctx.random);
  const events: GameEvent[] = [], closing: SpokenLine[] = [], greeting: SpokenLine[] = [];
  let spent = 0, returned = 0, switchAt = -1, draw = false, reveal = false;
  n.setSource({ name: "scripted", at(t, world) {
    if (spent < 200 || route === "keep") return card.at(t, world);
    if (switchAt < 0) {
      switchAt = t;
      if (route === "refund") hand.add([
        { do: "watch", up: true }, { do: "press", item: "watch", seconds: .2 },
        { do: "press", item: "leave", seconds: 1.3 }, { do: "rest", hand: "right" }, { do: "watch", up: false },
      ]);
      else hand.add([{ do: "take", hand: "left", thing: "keys" }, { do: "put", hand: "left", at: [0, .1] }, { do: "rest", hand: "left" }]);
    }
    const p = world.game.pending;
    if (route === "loss" && hand.idle() && p?.actor === "You") {
      if (!draw && p.what === "draw") {
        draw = true;
        hand.add([{ do: "knock", hand: "left" }, { do: "rest", hand: "left" }]);
      } else if (!reveal && p.what === "show") {
        reveal = true;
        hand.add([{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" },
          { do: "show", hand: "right", seconds: 2.4 }]);
      }
    }
    return { ...hand.at(t - switchAt, world), tick: t };
  } });
  while (!readyForLobby(w, false) && w.tick < 15000) {
    n.engine.step(1);
    for (const a of w.game.happenings) {
      events.push(a);
      if (a.kind === "money_spent") spent += a.dollars;
      if (a.kind === "player_left") returned += a.givenBack ?? 0;
    }
    closing.push(...w.talk.started.filter(l => /^(E9|B12)\./.test(l.lineId)));
    const v = w.game.view!;
    if (v.order.reduce((sum, s) => sum + v.seats[s].dollars, v.potDollars) + spent - returned !== 800)
      throw Error("money at " + w.tick);
  }
  const rows = (kind: GameEvent["kind"]) => events.filter(e => e.kind === kind);
  const compact = (lines: SpokenLine[]) => lines.map(l => [l.lineId, l.startTick, l.endTick, l.cutTick, !!l.notLoaded]);
  console.log(JSON.stringify({ route, end: w.tick, spent, returned, closing: compact(closing),
    receipt: events.filter(a => ["out_of_money","keys_offered","keys_kept","keys_lost","keys_staked","player_left","night_ended"].includes(a.kind)),
    pending: w.game.pending, skipped: hand.skipped, lamp: w.room.lamp.level }));
  expect(readyForLobby(w, false) && startsAgain(w)).toBe(true);
  expect(w.room.lamp.level).toBe(0);
  expect([card.skipped, hand.skipped, rows("move_refused")]).toEqual([[], [], []]);
  expect(spent).toBe(200);
  expect(rows("keys_offered")).toHaveLength(1);
  const offer = rows("keys_offered")[0].tick;
  expect(rows("money_spent").at(-1)).toMatchObject({ tick: offer, dollars: 10, what: "quarters" });
  expect(rows("out_of_money")).toMatchObject([{ tick: offer }]);
  const refund = route === "refund", bust = !refund;
  expect(rows("keys_staked")).toHaveLength(route === "loss" ? 1 : 0);
  expect(rows("keys_lost")).toHaveLength(route === "loss" ? 1 : 0);
  expect(rows("keys_kept")).toMatchObject(route === "keep" ? [{ tick: offer + config.game.keysHoldSeconds * config.clock.tickHz }] : []);
  expect(rows("player_left")).toMatchObject(refund ? [{ givenBack: 10, dollars: 10, midHand: false }] : []);
  expect(n.set.shop.engine().givenBack).toMatchObject(refund ? [{ item: "quarters", dollars: 10 }] : []);
  expect(rows("night_ended")).toMatchObject([{
    reason: refund ? "left" : route === "keep" ? "kept_keys" : "lost_keys_hand",
    playerDollars: refund ? 10 : 0, ...(refund ? { givenBack: 10 } : {}),
  }]);
  expect(w.game.view!.seats.You.dollars).toBe(refund ? 10 : 0);
  expect(keeper.keep(w)).toBe(true);
  expect(keeper.keep(w)).toBe(false);
  expect(keeper.kept()).toBe("storage");
  expect(writes).toBe(1);
  const saved = JSON.parse(bag.get(STORAGE_KEY)!);
  const memory = nightKeeper("live", () => store).start();
  expect(memory).toEqual(w.talk.memory);
  const b = sit(memory), fresh = b.engine.world;
  const started: GameEvent[] = [];
  while (fresh.tick < 6000 && fresh.game.pending?.actor !== "You") {
    b.engine.step(1);
    started.push(...fresh.game.happenings.filter(a => a.kind === "night_started"));
    greeting.push(...fresh.talk.started.filter(l => /^(E1\.|E3\.|B12\.22$)/.test(l.lineId)));
  }
  const plays = fresh.sound.events.filter(s => s.kind === "line" && s.action === "play" && /^(E1\.|E3\.|B12\.22$)/.test(s.id));
  console.log(JSON.stringify({ route, savedBust: saved.lastNightBust, writes, started, greeting: compact(greeting),
    plays: plays.map(a => [a.id, a.tick, !!a.silent]), bank: fresh.game.view!.seats.You.dollars, pending: fresh.game.pending }));
  expect(fresh.game.pending).toMatchObject({ actor: "You", what: "ante" });
  expect(fresh.game.view).toMatchObject({ nightNumber: 2, seats: { You: { dollars: 200 } } });
  expect(fresh.shop).toMatchObject({ bought: [], held: [], orders: [], serve: null });
  expect(saved).toMatchObject({ nightsPlayed: 1, lastNightBust: bust });
  expect(memory.lastNightBust).toBe(bust);
  expect(started).toMatchObject([{ nightNumber: 2, lastNightBust: bust, startDollars: 200 }]);
  if (bust) expect(greeting).toMatchObject([{ momentId: "B12.m06", lineId: "B12.22", speaker: "Sal" }]);
  else {
    const names = ["E3.02", "E3.04", "E3.07"];
    expect([1, 2]).toContain(greeting.length);
    expect(greeting.every(l => l.momentId === "E3.m01")).toBe(true);
    expect(greeting.map(l => l.lineId)).toEqual(names.filter(id => greeting.some(l => l.lineId === id)));
  }
  expect(greeting.every(l => !l.notLoaded && l.cutTick === null)).toBe(true);
  expect(plays.map(a => [a.id, a.tick, !!a.silent])).toEqual(greeting.map(l => [l.lineId, l.startTick, false]));
}, 48_000);
