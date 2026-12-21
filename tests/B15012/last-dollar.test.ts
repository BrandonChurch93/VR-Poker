import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { SpokenLine } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { playerHands } from "../../src/hands/player-script";
import { tablePort } from "../../src/hands/table-port";
import { cardHands, type CardHandStep } from "../../src/shop/cardhands";
import { readTheList } from "../../src/sound/testing/listread";
import { linesSetOff } from "../../src/talk/system";
import { ROWS } from "../../src/talk/triggers";

beforeAll(async () => { console.log((await readTheList()).said); });
afterEach(() => { vi.restoreAllMocks(); });

// Like engine.last-stack, buy by tapping the menu; don't prime the wallet or the talk.
function order(items: string[], open = false) {
  const steps: CardHandStep[] = [];
  const tap = (press: string) => steps.push({ do: "tap", press }, { do: "wait", seconds: 0.35 });
  if (!open) {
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

it.each(["ante", "spending", "call", "before ante"])("Donnie and the last stack: %s", route => {
  const keys = route === "before ante";
  const seed = keys ? 1987 : 6;
  const n = startNight({ mode: "live", seed, byHands: true, preset: "night.first" });
  const w = n.engine.world;
  const items = ["boombox", "boombox", "boombox", keys ? "camera" : "tonic"];
  if (keys || route === "ante") items.push("quarters");
  const card = order(items), last = order(["quarters"], true);
  const play = playerHands(config, tablePort, n.engine.ctx.random);
  let spent = 0;
  n.setSource({ name: "scripted", at(t, world) {
    if (keys || !card.idle() || world.shop.bought.length < items.length ||
        world.game.view?.stage === "keys_offer" || world.game.view?.nightOver) return card.at(t, world);
    const p = world.game.pending;
    if (route === "spending" && p?.actor === "You" && p.what === "turn" && spent === 180)
      return last.at(t, world);
    return play.at(t, world);
  } });

  // Observe the real predicate's return, separately from its choice and the two downstream systems.
  const rule = ROWS.find(r => r.moment === "B5.m03")!;
  const watch = vi.spyOn(rule, "when");
  const events: GameEvent[] = [], starts: SpokenLine[] = [], queued: number[] = [];
  let previous = 0;
  const total = config.game.startMoney + 3 * config.game.menStartMoney;
  while (w.tick < 15000 && !w.game.over && !events.some(e => e.kind === "hand_ended")) {
    const t = w.tick;
    n.engine.step(1);
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind === "money_spent") spent += e.dollars;
    }
    const v = w.game.view!;
    if (v.totalDollars !== total || v.order.reduce((sum, s) => sum + v.seats[s].dollars,
      spent + v.potDollars) !== total) throw Error("Cash mismatch at " + t);
    const count = linesSetOff(w).filter(id => id === "B5.07").length;
    if (count > previous) queued.push(t);
    previous = count;
    starts.push(...w.talk.started.filter(l => l.lineId === "B5.07"));
  }
  const fired = watch.mock.calls.flatMap(([c], i) => watch.mock.results[i].value ? [c.h.tick] : []);
  const plays = w.sound.events.filter(e => e.kind === "line" && e.action === "play" && e.id === "B5.07");
  const all = events.filter(e => e.kind === "player_all_in");
  const ante = events.filter(e => e.kind === "ante_paid" && e.seat === "You");
  const keysAt = events.find(e => e.kind === "keys_offered")?.tick;
  const end = events.find(e => e.kind === "hand_ended")?.tick;
  const lastBuy = events.filter(e => e.kind === "money_spent").at(-1)?.tick;
  console.log(JSON.stringify({ route, seed, spent, total, checked: w.tick, ante, lastBuy, all, fired, queued,
    starts: starts.map(l => [l.setOffTick, l.startTick, l.endTick]), plays: plays.map(e => [e.tick, !!e.silent]),
    keysAt, end, dollars: w.game.view!.seats.You.dollars }));
  expect(card.skipped).toEqual([]);
  expect(last.skipped).toEqual([]);
  expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
  expect(spent).toBe(keys ? 200 : route === "call" ? 180 : 190);
  if (keys) {
    expect(ante).toEqual([]);
    expect(keysAt).toBe(lastBuy);
    expect(events.filter(e => e.kind === "keys_kept")).toHaveLength(1);
    expect({ all, fired, queued, starts, plays }).toEqual({ all: [], fired: [], queued: [], starts: [], plays: [] });
    return;
  }
  expect(ante).toMatchObject([{ dollars: 10, allIn: route === "ante" }]);
  expect(all).toMatchObject([{ firstTonight: true, by: route }]);
  const tick = all[0].tick;
  if (route === "ante") expect(tick).toBe(ante[0].tick);
  else {
    expect(events.find(e => e.kind === "move")).toMatchObject({ seat: "Donnie", move: "bet", dollars: 10 });
    if (route === "spending") {
      expect(tick).toBe(lastBuy);
      expect(events.filter(e => e.kind === "stacks_returned")).toMatchObject([{ seat: "Donnie", dollars: 10 }]);
    }
  }
  expect(end).toBeDefined();
  expect({ fired, queued, starts: starts.length, plays: plays.length })
    .toEqual({ fired: [tick], queued: [tick], starts: 1, plays: 1 });
  const line = starts[0];
  expect(line).toMatchObject({ speaker: "Donnie", momentId: "B5.m03", what: "line", setOffTick: tick });
  expect(line.notLoaded).not.toBe(true);
  // Level 2 can wait for the floor. The configured gap is a minimum; no new global timeout.
  expect(line.startTick).toBeGreaterThanOrEqual(tick + Math.round(config.clock.tickHz * config.talk.gapSeconds["right away"]));
  expect(line.startTick).toBeLessThan(end!);
  expect(plays[0].tick).toBe(line.startTick);
  expect(plays[0].silent).not.toBe(true);
}, 90000);
