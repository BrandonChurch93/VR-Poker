import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf } from "../../src/scenes/table/money";
import { handsPress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// Same purchases as lastten.hands, no world writes. Here the grip predates
// Sal's decision, rather than trying to lift money he has already charged.
it.each(["ante", "turn", "purchase"])("no fine on his last stack already lifted at the %s", phase => {
  const night = startNight({ mode: "live", byHands: true, seed: 1 });
  const w = night.engine.world, shop = night.set.shop.engine();
  const mouse = mouseHands(config, tablePort);
  const presses: string[] = [];
  const push = (e: MouseEvent) => mouse.push(w.tick, e);
  const items = ["boombox", "camera", "extinguisher", "clippers", ...(phase === "ante" ? ["tonic"] : ["beer", "lighter"])];
  night.setSource({ name: "mouse", at(tick, world) {
    const input = mouse.at(tick, world);
    input.presses.push(...presses.splice(0));
    return input;
  } });
  const mine = () => moneyOf(w.things, "You");
  const dollars = () => w.game.view?.seats.You.dollars;
  const spent: number[] = [], takes: number[] = [], prices: number[] = [], moves: string[] = [];
  const calls: number[] = [], looks = new Set<number>();
  let ante = false, ready = false;
  const step = (n: number) => {
    for (let i = 0; i < n && !w.game.over; i++) {
      const item = items[w.tick - 200];
      if (item) presses.push("shop.buy:" + item);
      if (phase === "turn" && !ante && w.game.view?.potDollars === 3 * config.game.anteStacks * config.game.stackValue) {
        presses.push('move:{"do":"push_stacks","stacks":1}');
        ante = true;
      }
      night.engine.step(1);
      if (!ready) continue;
      if (w.men.Sal.lookAt === "bare-felt") looks.add(w.men.Sal.lookSince);
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent" && e.what === "fine") spent.push(w.tick);
        if (e.kind === "money_spent" && e.to === "house") prices.push(w.tick);
        if (e.kind === "move" && e.seat === "You" && e.move === "call" && e.allIn) calls.push(e.stacks);
        if ((e.kind === "move" && e.seat === "You") || e.kind === "move_refused" || e.kind === "night_ended") moves.push(JSON.stringify(e));
      }
      const take = w.things.owedTaken;
      if (take?.kind === "fine" && !takes.includes(take.tick)) takes.push(take.tick);
    }
  };
  const log = (label: string) => console.log(phase, label, JSON.stringify({
    tick: w.tick, stage: w.game.view?.stage, turn: w.game.view?.turn, call: w.game.view?.toCallStacks,
    bought: w.shop.bought.length, dollars: dollars(), pile: mine().map(t => [t.id, t.heldBy, t.where]),
    bare: w.shop.salBareFeltAt, spent, takes, moves, owed: w.things.owed?.map(t => [t.what, t.stacks]),
    looks: [...looks], prices, calls, events: shop.raisedEvents.filter(e => e.event.includes("sal") || e.event.includes("donnie")).map(e => [e.tick, e.event]),
  }));
  const count = phase === "purchase" ? 2 : 1;
  while (!w.game.over && w.tick < 14000 && !(mine().length === count && w.shop.bought.length === items.length &&
    !w.shop.serve && !w.things.owed?.length && (phase !== "turn" || w.game.view?.turn === "You"))) step(1);
  log("ready");
  expect(mine().map(t => t.kind)).toEqual(Array(count).fill("stack"));
  expect(dollars()).toBe(count * config.game.stackValue);
  if (phase === "turn") expect(w.game.view?.toCallStacks).toBe(1);
  ready = true;
  const stack = mine().sort((a, b) => b.p[1] - a.p[1])[0]!;
  const at = mouse.screenOf(stack.p)!;
  push({ type: "move", x: at[0], y: at[1] }); step(20);
  push({ type: "down" }); step(60);
  expect(stack.heldBy).not.toBeNull();
  presses.push(handsPress({ kind: "fist", man: "Sal" }));
  if (phase === "purchase") presses.push("shop.buy:glass", handsPress({ kind: "fist", man: "Donnie" }));
  step(240);
  presses.push(handsPress({ kind: "slap", man: "Sal" }));
  if (phase === "purchase") presses.push(handsPress({ kind: "slap", man: "Donnie" }));
  step(phase === "purchase" ? 2200 : 1100);
  log("held");
  expect(stack.heldBy).not.toBeNull();
  expect(mine().map(t => t.id)).toEqual([stack.id]);
  expect(dollars()).toBe(config.game.stackValue);
  expect(w.shop.salBareFeltAt).toBeDefined();
  if (phase === "turn" && potOf(w.things).length) {
    const to = mouse.screenOf(potOf(w.things)[0]!.p)!;
    for (let k = 1; k <= 30; k++) {
      push({ type: "move", x: at[0] + (to[0] - at[0]) * k / 30, y: at[1] + (to[1] - at[1]) * k / 30 });
      step(2);
    }
    step(20);
  }
  push({ type: "up" }); step(1200);
  log("released");
  expect(spent).toEqual([]);
  expect(takes).toEqual([]);
  expect(shop.raisedEvents.some(e => e.event === "temper.sal.3")).toBe(false);
  expect(w.things.owed ?? []).toEqual([]);
  expect(calls).toEqual(phase === "turn" ? [1] : []);
  expect(moves).toHaveLength(calls.length);
  expect(prices).toHaveLength(phase === "purchase" ? 1 : 0);
  if (phase === "purchase") {
    expect(w.shop.bought).toHaveLength(items.length + 1);
    expect(shop.raisedEvents.filter(e => e.event === "temper.donnie.3")).toHaveLength(1);
  }
  expect(dollars()).toBe(phase === "turn" ? 0 : config.game.stackValue);
}, 120_000);
