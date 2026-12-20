import { describe, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { createBuyingState, placePurchaseOrder, stepServeQueue, type ServeGate } from "../../src/shop/buying";
import { computeServeGate } from "../../src/shop/system";

const scene = () => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  w.tick = 180;
  w.men.Sal.action = "puff his cigar";
  w.men.Sal.actionSince = 130;
  w.men.Sal.actionUntil = 200;
  const sale = { uid: "bought.1", item: "boombox", tick: 120 };
  w.shop.bought.push(sale);
  w.talk.speaking.push({ speaker: "Donnie", lineId: "G3.17", momentId: "G3.m16",
    what: "line", setOffTick: 119, startTick: 120, endTick: 220, cutTick: null });
  const buying = createBuyingState();
  buying.purchaseHistory.push({ uid: sale.uid, itemId: "boombox", tick: sale.tick, priceDollars: 50 });
  buying.boughtThisNight.add("boombox");
  const wallet = { looseStacks: 10, rolls: 1, potDollars: 100 };
  const order = (item: "boombox" | "beer" = "boombox", tick = w.tick) =>
    placePurchaseOrder(buying, wallet, item, tick).order!;
  const step = (gate: Partial<ServeGate> = {}) =>
    stepServeQueue(buying, w.tick, { ...computeServeGate(w), ...gate }, config, wallet);
  return { w, sale, buying, wallet, order, step };
};

describe("reordering while the last delivery is being answered", () => {
  it("asks once on a fresh tap, then waits for actual collection", () => {
    const { w, sale, order, step, wallet } = scene();
    const gate = computeServeGate(w);
    expect(gate.holdNewPrice).toBe(true);
    expect(gate.repeatOf).toEqual(sale);
    const head = order();
    const price = { stacks: 5, to: "house", what: "boombox" };
    expect(step({ ...gate, anteOwedDollars: 10 }).spends).toEqual([price]);
    expect(wallet.looseStacks).toBe(10);
    w.tick++;
    expect(step({ gameMoneySpent: [price] }).spends).toEqual([]);
    expect(head.paid).toBe(true);
    expect(head.phase).toBe("taking_payment");
  });

  it("uses buy.again only when the delivered item was itself a repeat", () => {
    const { w, sale, order, step } = scene();
    Object.assign(w.talk.speaking[0], { lineId: "G1.03", momentId: "G1.m03", speaker: "Sal" });
    expect(computeServeGate(w).repeatOf).toBeUndefined();
    w.shop.bought.unshift({ ...sale, uid: "earlier", tick: 30 });
    expect(computeServeGate(w).repeatOf).toEqual(sale);
    order();
    expect(step().spends).toHaveLength(1);
  });

  it("does not let a repeat jump a different head or use a pre-delivery tap", () => {
    const a = scene();
    a.order("beer");
    a.order();
    expect(a.step().spends).toEqual([]);
    const b = scene();
    b.order("boombox", b.sale.tick);
    expect(b.step().spends).toEqual([]);
    const c = scene();
    c.order();
    c.buying.purchaseHistory[0].uid = "other";
    expect(c.step().spends).toEqual([]);
  });

  it("rejects a cut, stale, unstarted, ended or mismatched reply", () => {
    for (const edit of [{ cutTick: 179 }, { setOffTick: 118 }, { startTick: 181 },
      { endTick: 180 }, { speaker: "Sal" }, { momentId: "G1.m03" }, { lineId: "G1.03" }]) {
      const { w, order, step } = scene();
      Object.assign(w.talk.speaking[0], edit);
      order();
      expect(step().spends).toEqual([]);
    }
  });

  it("keeps other gestures, due actions, and the game's talk ahead of a repeat", () => {
    const { w, order, step } = scene();
    order();
    for (const action of ["nudge", "sip", "break a roll"]) {
      w.men.Sal.action = action;
      expect(step().spends).toEqual([]);
    }
    w.men.Sal.action = "puff his cigar";
    w.game.pending = { actor: "Sal", what: "turn" };
    w.game.nextStepTick = w.tick;
    expect(step().spends).toEqual([]);
    w.game.nextStepTick = w.tick + 20;
    w.talk.speaking.push({ ...w.talk.speaking[0], momentId: "A1.m01" });
    expect(step().spends).toEqual([]);
  });

  it("cannot spend the ante, break a roll, use pot money, or force all-in early", () => {
    const { wallet, order, step } = scene();
    order();
    wallet.looseStacks = 4;
    expect(step().spends).toEqual([]);
    wallet.looseStacks = 5;
    expect(step({ anteOwedDollars: 10 }).spends).toEqual([]);
    wallet.rolls = 0;
    expect(step().spends).toEqual([]);
  });

  it("respects clearing, service, money, deal and betting guards", () => {
    for (const gate of [{ takeOffRuns: true }, { salServes: "other" }, { salTakesMoney: true },
      { salDealing: true }, { dealImminent: true }, { tableWaitsOnSal: true }, { nightOver: true },
      { playerBetDollars: 10 }, { clearingBetDollars: 20 },
      { handTakes: { owed: false, busy: false, rollBroken: true } }]) {
      const { order, step } = scene();
      order();
      expect(step(gate).spends).toEqual([]);
    }
    for (const cap of [{ waits: true, go: [] }, { waits: false, go: ["bought.1"] }]) {
      const { w, buying, wallet, order } = scene();
      order();
      expect(stepServeQueue(buying, w.tick, computeServeGate(w), config, wallet, () => cap).spends).toEqual([]);
    }
  });
});
