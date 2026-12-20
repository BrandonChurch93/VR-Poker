import { describe, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { createBuyingState, placePurchaseOrder, stepServeQueue, type ServeGate } from "../../src/shop/buying";
import { computeServeGate } from "../../src/shop/system";

const opening = () => {
  const w = emptyWorld(config, config.seed, "live", "night.first");
  const game = new Game({ seed: config.seed });
  game.startNight();
  w.tick = 211;
  Object.assign(w.game, { started: true, pending: game.pending(), view: game.view(), nextStepTick: 130 });
  const sal = w.men.Sal;
  Object.assign(sal, { action: "square the deck", actionSince: 162, actionUntil: 312 });
  const buying = createBuyingState();
  const wallet = { looseStacks: 8, rolls: 1, potDollars: 100 };
  const head = placePurchaseOrder(buying, wallet, "boombox", w.tick - 5).order!;
  placePurchaseOrder(buying, wallet, "glass", w.tick - 4);
  const step = (gate: Partial<ServeGate> = {}) =>
    stepServeQueue(buying, w.tick, { ...computeServeGate(w), ...gate }, config, wallet);
  return { w, sal, buying, wallet, head, step };
};

describe("a price in the opening gap while Sal squares the deck", () => {
  it("asks for the head only, and waits for the hand even after confirmation", () => {
    const { w, sal, head, step, wallet, buying } = opening();
    expect(computeServeGate(w)).toMatchObject({ holdNewPrice: true, openingSquare: true });
    const price = { to: "house", stacks: 5, what: "boombox" };
    expect(step().spends).toEqual([price]);
    expect(wallet.looseStacks).toBe(8);
    w.tick++;
    expect(step({ gameMoneySpent: [price] }).spends).toEqual([]);
    expect(head.paid).toBe(true);
    w.tick++;
    expect(step({ handTakes: { owed: false, priceOwed: true, busy: false, rollBroken: false } }).spends).toEqual([]);
    expect(buying.queue.map(o => o.phase)).toEqual(["taking_payment", "queued"]);
    expect(sal.action).toBe("square the deck");
  });

  it("never borrows an opening from another hand, another step or another gesture", () => {
    const { w, sal, step } = opening();
    const original = w.game.view!;
    w.game.view = { ...original, handNumber: 1 };
    expect(step().spends).toEqual([]);
    w.game.view = { ...original, stage: "deal" };
    expect(step().spends).toEqual([]);
    w.game.view = original;
    for (const what of ["ante", "shuffle", "turn", "deal"] as const) {
      w.game.pending = { actor: "Sal", what };
      expect(step().spends).toEqual([]);
    }
    w.game.pending = { actor: "Sal", what: "start_hand" };
    w.game.nextStepTick = w.tick + 1;
    expect(step().spends).toEqual([]);
    w.game.nextStepTick = w.tick - 1;
    sal.action = "nudge";
    expect(step().spends).toEqual([]);
  });

  it("yields to the opening lines and to each kind of waiting job", () => {
    const { w, sal, step } = opening();
    w.talk.speaking.push({ speaker: "Donnie", what: "line", lineId: "E1.01", momentId: "E1.m01",
      startTick: 100, endTick: 240, cutTick: null });
    expect(step().spends).toEqual([]);
    w.talk.speaking.length = 0;
    sal.inbox.push({ must: true });
    expect(step().spends).toEqual([]);
    sal.inbox.length = 0;
    sal.queue.push({ action: "ante", args: [], ticks: 36 });
    expect(step().spends).toEqual([]);
    sal.queue.length = 0;
    sal.awaits.push({ action: "deal", args: [], since: w.tick });
    expect(step().spends).toEqual([]);
  });

  it("will not cause clearing, break a roll, spend the last stack or touch earlier debt", () => {
    const { w, buying, wallet, step } = opening();
    for (const patch of [{ priceOwed: true }, { busy: true }, { rollBroken: true }, { owed: true }]) {
      expect(step({ handTakes: { owed: false, busy: false, rollBroken: false, ...patch } }).spends).toEqual([]);
    }
    expect(stepServeQueue(buying, w.tick, computeServeGate(w), config, wallet,
      () => ({ waits: false, go: ["older"] })).spends).toEqual([]);
    expect(step({ dealImminent: true }).spends).toEqual([]);
    wallet.looseStacks = 4;
    expect(step().spends).toEqual([]);
    wallet.looseStacks = 5;
    expect(step({ anteOwedDollars: 10 }).spends).toEqual([]);
    wallet.rolls = 0;
    expect(step().spends).toEqual([]);
  });

  it.each([241, 260])("distinguishes an unpaid cancellation from a refund on leaving at %i", leave => {
    const n = startNight({ mode: "live", seed: 1, byHands: true });
    const w = n.engine.world;
    const presses: string[] = [];
    n.setSource({ name: "keys", at: tick => ({ ...stillInputs(tick, config), presses: presses.splice(0) }) });
    const costs: number[] = [];
    while (w.tick < 350) {
      if (w.tick === 200) presses.push("shop.buy:lighter");
      if (w.tick === leave) presses.push('move:{"do":"leave"}');
      n.engine.step(1);
      for (const event of w.game.happenings) if (event.kind === "money_spent") costs.push(w.tick);
      if (w.shop.serve) throw new Error("A delivery began before collection");
    }
    expect(costs).toEqual(leave === 241 ? [] : [243]);
    expect(n.set.shop.engine().givenBack.map(x => x.dollars)).toEqual(leave === 241 ? [] : [10]);
    expect(w.shop.bought).toEqual([]);
    expect(w.shop.orders).toEqual([]);
    expect(w.game.view!.seats.You.dollars).toBe(200);
    expect(w.shop.card.dollars).toBe(200);
  });
});
