import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { createBuyingState, placePurchaseOrder, stepServeQueue } from "../../src/shop/buying";
import { secondsToTicks } from "../../src/shop/catalog";
import { computeServeGate } from "../../src/shop/system";

const slide = secondsToTicks(config.shop.slideAcrossSeconds);
const stride = config.clock.tickHz / config.clock.puppetStepHz;
const reach = secondsToTicks(config.shop.reachUnderSeconds);

// Start at the final tick of a paid reach. Nothing about the item or its price
// should be reconsidered when the dealer checks whether his hands are needed.
const scene = (actor: "Donnie" | "Vince" | "Sal" | "You" = "Donnie") => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  const buying = createBuyingState();
  const wallet = { looseStacks: 5, rolls: 0, potDollars: 0 };
  const order = placePurchaseOrder(buying, wallet, "glass", 1).order!;
  stepServeQueue(buying, 2, { salDealing: false, level1TalkActive: false }, config, wallet);
  expect(order.paid).toBe(true);
  w.tick = order.phaseSinceTick + reach - 1;
  w.game.view = { ...new Game({ seed: w.seed }).view(), round: "before_draw", turn: actor, betStacks: 1 };
  w.game.pending = { what: "turn", actor };
  w.game.nextStepTick = Math.floor((w.tick + slide) / stride) * stride;
  w.shop.serve = { item: order.itemId, uid: order.uid, phase: "reaching_under", since: order.phaseSinceTick };
  w.men.Sal.action = "serve";
  w.men.Sal.args = [order.uid, "reaching_under"];
  w.men.Sal.from = [0];
  const step = () => stepServeQueue(buying, w.tick + 1, computeServeGate(w), config, wallet);
  return { w, order, step, buying, wallet };
};

it.each(["Donnie", "Vince"] as const)("finishes by the first puppet step of %s's check or bet", actor => {
  const { w, order, step, buying, wallet } = scene(actor);
  const start = w.tick;
  expect(computeServeGate(w).gameStepDueInTicks).toBe(w.game.nextStepTick! - start);
  const out = step();
  expect(out.spends).toEqual([]);
  expect(out.sounds.map(s => s.id)).toEqual(["shop.slide"]);
  expect(order.phase).toBe("sliding");
  while (++w.tick < start + slide) expect(step().delivered).toEqual([]);
  expect(step().delivered.map(d => d.orderId)).toEqual([order.orderId]);
  expect(buying.purchaseHistory.map(p => p.uid)).toEqual([order.uid]);
  expect(wallet.looseStacks).toBe(4);
});

it("keeps an earlier puppet step, a possible fold, a draw and a freshly ordered action clear", () => {
  const earlier = scene();
  earlier.w.game.nextStepTick = earlier.w.game.nextStepTick! - 1;
  const fold = scene();
  fold.w.game.view = { ...fold.w.game.view!, toCallStacks: 1 };
  const draw = scene();
  draw.w.game.pending = { actor: "Donnie", what: "draw" };
  const fresh = scene();
  fresh.w.game.waitingSince = fresh.w.tick;
  const wrong = scene();
  wrong.w.men.Sal.args = ["bought.99"];
  const busy = scene();
  busy.w.men.Sal.busyUntil = busy.w.tick + 1;
  const line = scene();
  line.w.talk.speaking.push({ speaker: "Sal", lineId: "E1.01", momentId: "E1.m01", what: "line",
    startTick: 10, setOffTick: 9, endTick: line.w.tick + 10, cutTick: null });
  for (const s of [scene("Sal"), scene("You"), earlier, fold, draw, fresh, wrong, busy, line]) {
    expect(s.step().sounds).toEqual([]);
    expect(s.order.phase).toBe("reaching_under");
  }
});
