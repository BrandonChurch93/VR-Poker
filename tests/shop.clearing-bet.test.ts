// B9940. No money is put aside for a predicted move. It can only stop Sal
// removing an older purchase. The full six-order trace lives in takeoff-late-bet.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { TableView } from "../src/game/events";
import { Game } from "../src/game/game";
import { createBuyingState, placePurchaseOrder, stepServeQueue, type ServeGate } from "../src/shop/buying";
import { clearingBetDollars } from "../src/shop/system";

const g = config.game;
const base = new Game({ seed: 7 }).view();
const betting: TableView = {
  ...base, stage: "after_draw", round: "after_draw", turn: "Vince",
  betStacks: g.betStacksAfterDraw, raisesLeftThisRound: g.maxRaisesPerRound,
  seats: { ...base.seats, You: { ...base.seats.You, inHand: true } },
};

describe("what a bet can leave for clearing the table", () => {
  it("counts the opening bet once, and each raise, at the size of the current round", () => {
    expect(clearingBetDollars(betting)).toBe(60);
    expect(clearingBetDollars({ ...betting, round: "before_draw", stage: "before_draw", betStacks: g.betStacksBeforeDraw })).toBe(30);
  });

  it("uses the player's contribution, not the acting man's outstanding call", () => {
    const raised: TableView = {
      ...betting, lastBetOrRaiseBy: "Sal", raisesLeftThisRound: 1,
      seats: { ...betting.seats, Vince: { ...betting.seats.Vince, putInThisRoundStacks: 4 },
        You: { ...betting.seats.You, putInThisRoundStacks: 2 } },
    };
    // Vince is level, the player still owes two and a last raise is possible.
    expect(clearingBetDollars(raised)).toBe(40);
    expect(clearingBetDollars({ ...raised, turn: "You", toCallStacks: 2 })).toBe(40);
    expect(clearingBetDollars({ ...raised, raisesLeftThisRound: 0 })).toBe(20);
    expect(clearingBetDollars({ ...raised, raisesLeftThisRound: 0, turn: "You" })).toBe(0);
    expect(clearingBetDollars({ ...raised, seats: { ...raised.seats, You: { ...raised.seats.You, dollars: 10 } } })).toBe(10);
  });

  it("has no exposure outside betting or after folding, all-in or staking the keys", () => {
    for (const v of [null, base, { ...betting, round: null }, { ...betting, turn: null },
      { ...betting, keysHand: true }, { ...betting, player: { ...betting.player, allIn: true } },
      { ...betting, seats: { ...betting.seats, You: { ...betting.seats.You, inHand: false, folded: true } } }]) {
      expect(clearingBetDollars(v)).toBe(0);
    }
  });
});

const wait = () => {
  const buying = createBuyingState();
  const wallet = { rolls: 0, looseStacks: 5, potDollars: 90 };
  const order = placePurchaseOrder(buying, wallet, "camera", 1).order!;
  const step = (tick: number, extra: Partial<ServeGate> = {}, full = true) =>
    stepServeQueue(buying, tick, { level1TalkActive: false, salDealing: false, deferSpendToGame: true, ...extra },
      config, wallet, () => ({ waits: full, go: [] }));
  expect(step(2).waits).toBe(true);
  expect(order.phase).toBe("waiting");
  return { buying, wallet, order, step };
};

describe("a real bet while an unpaid camera waits for room", () => {
  it("answers short once, only in a free gap, without charging or touching anything", () => {
    const { step, wallet, order, buying } = wait();
    wallet.looseStacks = 3;
    expect(step(3, { playerBetDollars: 20, salDealing: true }).events).toEqual([]);
    expect(step(4, { level1TalkActive: true }).events).toEqual([]);
    expect(step(5, { tableWaitsOnSal: true }).events).toEqual([]);
    const out = step(6);
    expect(out.short).toEqual([{ itemId: order.itemId, orderId: order.orderId, uid: order.uid }]);
    expect([out.events, out.spends, out.evictedUids, out.delivered]).toEqual([["buy.short"], [], [], []]);
    expect(step(7).events).toEqual([]);
    expect(buying.queue).toHaveLength(0);
    expect(wallet).toEqual({ rolls: 0, looseStacks: 3, potDollars: 90 });
  });

  it("checks again after a win at the table and can collect exactly one price", () => {
    const { step, wallet, order } = wait();
    wallet.looseStacks = 3;
    step(3, { playerBetDollars: 20, salTakesMoney: true });
    wallet.looseStacks = 6;
    const back = step(4);
    expect([back.waits, back.events, back.spends]).toEqual([true, [], []]);
    expect(order.betLeftShort).toBeUndefined();
    const free = step(5, {}, false);
    expect(free.spends).toEqual([{ to: "house", stacks: 4, what: "camera" }]);
    expect(order.phase).toBe("taking_payment");
    expect(step(6, {}, false).spends).toEqual([]);
  });

  it("does not answer short for a prediction, an ante, or a move made when already short", () => {
    const { step, wallet, order } = wait();
    expect(step(3, { clearingBetDollars: 50 }).waits).toBe(true);
    wallet.looseStacks = 3;
    expect(step(4, { anteOwedDollars: 10 }).waits).toBe(true);
    wallet.looseStacks = 2;
    expect(step(5, { playerBetDollars: 10 }).waits).toBe(true);
    expect(order.betLeftShort).toBeUndefined();
    expect([order.paid, order.phase]).toEqual([false, "waiting"]);
  });

  it("does not reserve a possible wager when there is already room", () => {
    const { step, wallet } = wait();
    expect(step(3, { clearingBetDollars: 50 }, false).spends).toEqual([{ to: "house", stacks: 4, what: "camera" }]);
    expect(wallet.looseStacks).toBe(5); // the game, not this queue, posts the debit
  });
});
