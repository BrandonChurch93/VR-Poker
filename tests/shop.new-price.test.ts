import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { createShopEngine } from "../src/shop";
import { computeServeGate } from "../src/shop/system";

const scene = () => {
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.tick = 100;
  const shop = createShopEngine({ wallet: { looseStacks: 5, rolls: 0, potDollars: 0 } });
  shop.buyDirect("glass");
  shop.buyDirect("beer");
  return { world, shop };
};

describe("only a fresh price needs Sal free to take it", () => {
  it("keeps the queue's handoff on the serve exit, not a later tick of the pose", () => {
    const { world, shop } = scene();
    const sal = world.men.Sal;
    sal.before = { action: "serve", variant: 0, since: 16, line: null, lineSince: 0 };
    sal.action = "puff his cigar";
    sal.actionSince = world.tick + 1;
    sal.actionUntil = world.tick + 177;
    const handoff = computeServeGate(world);
    expect(handoff.holdNewPrice).toBeFalsy();
    expect(shop.step(handoff).serve.spends).toEqual([{ to: "house", stacks: 1, what: "glass" }]);
    world.tick++;
    expect(computeServeGate(world).holdNewPrice).toBe(true);
  });

  it("keeps the head unpaid across consecutive actions and still settles an earlier debit", () => {
    const { world, shop } = scene();
    const sal = world.men.Sal;
    for (const action of ["puff his cigar", "nudge"]) {
      sal.action = action;
      sal.actionUntil = world.tick + 1;
      const gate = computeServeGate(world);
      expect(gate.salTakesMoney).toBe(false);
      expect(shop.step(gate).serve.spends).toEqual([]);
      expect(shop.buying.queue.map(o => [o.itemId, o.phase, !!o.paid])).toEqual([
        ["glass", "queued", false], ["beer", "queued", false],
      ]);
      world.tick++;
    }
    const price = { to: "house" as const, stacks: 1, what: "glass" };
    expect(shop.step(computeServeGate(world)).serve.spends).toEqual([price]);
    world.tick++;
    sal.action = "sip";
    sal.actionUntil = world.tick + 30;
    const settled = shop.step({ ...computeServeGate(world), gameMoneySpent: [price] });
    expect(settled.serve.spends).toEqual([]);
    expect(shop.buying.queue.map(o => !!o.paid)).toEqual([true, false]);
  });

  it("takes the first price while speaking even when his turn falls inside the line", () => {
    const { world, shop } = scene();
    world.game.pending = { actor: "Sal", what: "turn" };
    world.game.nextStepTick = 120;
    world.talk.speaking.push({ speaker: "Sal", what: "line", lineId: "test", momentId: null,
      startTick: 96, endTick: 132, cutTick: null });
    expect(shop.step(computeServeGate(world)).serve.spends).toEqual([{ to: "house", stacks: 1, what: "glass" }]);
    expect(shop.buying.queue.map(o => o.phase)).toEqual(["taking_payment", "queued"]);
  });

  it("gives a due turn held by Sal's own speech priority over a fresh price", () => {
    const { world, shop } = scene();
    world.game.pending = { actor: "Sal", what: "turn" };
    world.game.nextStepTick = world.tick;
    world.talk.speaking.push({ speaker: "Sal", what: "line", lineId: "test", momentId: null,
      startTick: 96, endTick: 132, cutTick: null });
    const gate = computeServeGate(world);
    expect(gate.tableWaitsOnSal).toBe(true);
    expect(shop.step(gate).serve.spends).toEqual([]);
    expect(shop.buying.queue.map(o => o.phase)).toEqual(["queued", "queued"]);
  });

  it("does not reserve a turn at another seat or one after the line", () => {
    const { world } = scene();
    world.talk.speaking.push({ speaker: "Sal", what: "line", lineId: "test", momentId: null,
      startTick: 96, endTick: 132, cutTick: null });
    world.game.pending = { actor: "Vince", what: "turn" };
    world.game.nextStepTick = 120;
    expect(computeServeGate(world).holdNewPrice).toBeFalsy();
    world.game.pending = { actor: "Sal", what: "turn" };
    world.game.nextStepTick = 132;
    expect(computeServeGate(world).holdNewPrice).toBeFalsy();
  });
});

const finishingTake = () => {
  const { world, shop } = scene();
  shop.tick = world.tick;
  const payment = shop.step(computeServeGate(world)).serve.spends;
  expect(payment).toEqual([{ to: "house", stacks: 1, what: "glass" }]);
  world.tick++;
  shop.step({ ...computeServeGate(world), gameMoneySpent: payment });
  expect(shop.buying.queue[0].paid).toBe(true);
  shop.tick = world.tick = 403;
  const sal = world.men.Sal;
  sal.action = "idle";
  sal.actionSince = world.tick + 1;
  sal.actionUntil = sal.actionSince + 16;
  sal.before = { action: "take the money", variant: 0, since: 104, line: null, lineSince: 0, span: 300 };
  world.game.pending = { actor: "Sal", what: "turn" };
  world.game.nextStepTick = 260;
  world.game.waitingSince = 182;
  world.talk.speaking.push({ speaker: "Sal", what: "line", lineId: "G1.01", momentId: "G1.m01",
    startTick: 90, endTick: 415, cutTick: null });
  return { shop, world, sal };
};

describe("a paid reach while Sal's own line holds his turn", () => {
  it("continues only the collected order, without admitting another spend", () => {
    const { shop, world } = finishingTake();
    const gate = computeServeGate(world);
    expect(gate.tableWaitsOnSal).toBe(true);
    expect(gate.paidTakeSince).toBe(104);
    expect(shop.step(gate).serve.spends).toEqual([]);
    expect(shop.buying.queue.map(o => [o.phase, !!o.paid])).toEqual([["reaching_under", true], ["queued", false]]);
    expect(scene().shop.step(gate).serve.spends).toEqual([]);
  });

  it("does not start a paid reach over Sal's own level-two poker talk", () => {
    const { shop, world } = finishingTake();
    Object.assign(world.talk.speaking[0], { lineId: "B4.07", momentId: "B4.m03" });
    const gate = computeServeGate(world);
    expect(gate.tableWaitsOnSal).toBe(true);
    expect(gate.paidTakeSince).toBeUndefined();
    expect(shop.step(gate).serve.spends).toEqual([]);
    expect(shop.buying.queue.map(o => [o.phase, !!o.paid])).toEqual([["taking_payment", true], ["queued", false]]);
  });

  it("keeps waiting for money, busy hands, a deal, or a different take", () => {
    for (const obstacle of ["price", "owed", "busy", "deal", "old", "priority"]) {
      const { shop, world } = finishingTake();
      const gate = computeServeGate(world);
      expect(gate.paidTakeSince).toBe(104);
      const stopped = { ...gate, handTakes: { ...gate.handTakes!, busy: obstacle === "busy",
        priceOwed: obstacle === "price", owed: obstacle === "owed" }, salDealing: obstacle === "deal",
        level1TalkActive: obstacle === "priority", paidTakeSince: obstacle === "old" ? 80 : 104 };
      expect(shop.step(stopped).serve.spends).toEqual([]);
      expect(shop.buying.queue[0].phase, obstacle).toBe("taking_payment");
    }
  });

  it("doesn't treat a new step, ante, queued action or other voice as a gap", () => {
    for (const obstacle of ["step", "ante", "queue", "must", "awaits", "cut", "expired", "other", "priority", "later", "silent"]) {
      const { shop, world, sal } = finishingTake();
      const line = world.talk.speaking[0];
      if (obstacle === "step") world.game.waitingSince = world.tick;
      if (obstacle === "ante") world.game.pending = { actor: "Sal", what: "ante" };
      if (obstacle === "queue") sal.queue.push({ action: "call", args: [], ticks: 52 });
      if (obstacle === "must") sal.inbox.push({ action: "call", must: true });
      if (obstacle === "awaits") sal.awaits.push({ action: "call", args: [], since: 401 });
      if (obstacle === "cut") line.cutTick = world.tick;
      if (obstacle === "expired") line.endTick = world.tick + 1;
      if (obstacle === "other") line.speaker = "Vince";
      if (obstacle === "priority") Object.assign(line, { momentId: "A1.m01", lineId: "A1.01" });
      if (obstacle === "later") sal.actionSince--;
      if (obstacle === "silent") world.talk.speaking.length = 0;
      const gate = computeServeGate(world);
      expect(gate.paidTakeSince, obstacle).toBeUndefined();
      expect(shop.step(gate).serve.spends).toEqual([]);
      expect(shop.buying.queue[0].phase, obstacle).toBe("taking_payment");
    }
  });
});
