// B9001: three real Buy taps, then W / H / hold L as Sal serves the second order.
// No game state changes, injected moves, skipped service or synthetic hand steps.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, type Vec3, type World } from "../src/core/world";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { isPastLineOf, moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { oweOf, stepOwed, takeNowOf } from "../src/scenes/table/owed";
import { makeThing } from "../src/scenes/table/things";
import { stepPaths } from "../src/scenes/table/cards";

const leave = (delay: number | "refused", full = false, afterRefusal?: number) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 5, mode: "live", systems, autoplay: false });
  const w = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  const spends: number[] = [], takes: number[] = [], refunds: number[] = [], ended: number[] = [];
  const drift: number[] = [];
  const paid = new Set<string>();
  const lastPrice: number[] = [];
  const refused: string[] = [];
  let kept = false;
  let offered = false;
  let reached = false, left = -1;
  const step = (n: number, until?: () => boolean) => {
    for (let i = 0; i < n && !w.game.over; i++) {
      engine.step(1);
      const v = w.game.view!;
      if (w.hands.autoplay) throw Error("Lost human control");
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") spends.push(e.tick);
        if (e.kind === "keys_offered") offered = true;
        if (e.kind === "keys_kept") kept = true;
        if (e.kind === "move_refused") refused.push(e.tried + ":" + e.reason);
        if (e.kind === "player_left") { left = w.tick; refunds.push(e.givenBack ?? 0); }
        if (e.kind === "night_ended") ended.push(e.givenBack ?? 0);
      }
      const receipt = w.things.owedTaken;
      if (receipt?.tick === w.tick - 1) {
        takes.push(receipt.tick);
        for (const r of w.things.owedTakes!) {
          expect(r.spent).toBe(spends[r.n - 1]);
          expect(w.shop.bought.some(o => o.uid === "bought." + r.n)).toBe(true);
          if (r.n === 9) lastPrice.push(r.things.length);
          for (const id of r.things) {
            expect(paid.has(id)).toBe(false);
            paid.add(id);
          }
        }
      }
      if (full && w.shop.held.some(o => o.uid === "bought.9")) {
        const row = w.things.owed?.find(r => r.n === 9);
        if (w.tick > spends[8]! + 1 && (!row || row.aim || row.take || row.stacks !== 4 ||
            row.spent !== spends[8] || row.since !== spends[8]! + 1)) throw Error("Premature collection at " + w.tick);
      }
      if (!v.nightOver && w.things.owed?.some(r => r.n === 2 && r.take)) reached = true;
      if (v.nightOver && refunds[0]) {
        const pile = moneyOf(w.things, "You");
        const shown = pile.filter(t => t.where === "table" && !drawnOnMove(w, t, w.tick)?.hidden);
        const expected = full ? 40 : 190;
        if (v.seats.You.dollars !== expected || w.shop.card.dollars !== expected ||
            shown.reduce((sum, t) => sum + stacksWorth(t), 0) * config.game.stackValue !== expected ||
            w.hands.left.holds || w.hands.right.holds) drift.push(w.tick);
      }
      if (until?.()) break;
    }
  };
  const button = (down: boolean) => mouse.push(w.tick, { type: down ? "down" : "up" });
  const key = (code: string, wait: number) => {
    mouse.push(w.tick, { type: "key", code, down: true });
    step(3);
    mouse.push(w.tick, { type: "key", code, down: false });
    step(wait);
  };
  const move = (p: Vec3) => {
    const [x, y] = mouse.screenOf(p)!;
    mouse.push(w.tick, { type: "move", x, y });
    step(30);
  };
  const tap = (name: string, first = false) => {
    const spot = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === name)!;
    const [u, v, r, b] = spot.uv;
    move(cardPointOfUv(cardPoseOfWorld(w)!, (u + r) / 2, (v + b) / 2));
    button(true);
    step(8);
    button(false);
    if (first) step(1600, () => w.shop.held.length > 0);
    else step(full ? 95 : 90);
  };
  step(8000, () => w.game.pending?.actor === "You");
  move(w.things.list.find(t => t.kind === "house_card")!.p);
  button(true);
  step(90);
  key("KeyF", 60);
  key("Tab", 10);
  button(false);
  step(30);
  if (full) {
    tap("shop.category:Bad ideas");
    tap("shop.tile:hairspray");
    for (let i = 0; i < 8; i++) tap("shop.buy");
    tap("shop.back");
    tap("shop.tile:extinguisher");
    tap("shop.buy");
  } else {
    tap("shop.tile:lighter");
    tap("shop.buy", true);
    for (let i = 0; i < 2; i++) { step(75); tap("shop.buy"); }
    expect(w.shop.orders.map(o => o.uid)).toEqual(["bought.2", "bought.3"]);
  }
  key("Tab", 1);
  button(true);
  step(3);
  button(false);
  if (full) {
    step(8000, () => w.shop.held.some(o => o.uid === "bought.9"));
    expect(w.shop.held).toEqual([{ uid: "bought.9", item: "extinguisher", stacks: 4 }]);
    expect(w.shop.bought).toHaveLength(8);
    expect(w.shop.serve).toBeNull();
    expect(offered).toBe(true);
    expect(w.game.view!.seats.You.dollars).toBe(0);
  } else step(55);
  let refusedStack: string | undefined;
  if (delay === "refused") {
    // The nine taps exhausted the bank, but four physical stacks are still
    // waiting for the last delivery. Try to ante one during the keys offer.
    expect(w.game.pending?.what).toBe("stake_keys");
    const pot = () => potOf(w.things).map(t => t.id);
    const initial = pot();
    const cash = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table")
      .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0]!;
    move(cash.p);
    button(true);
    step(80);
    expect([w.hands.left.holds, w.hands.right.holds]).toContain(cash.id);
    move([0, config.seat.tableHeightM, 0.09]);
    step(23);
    button(false);
    step(300, () => refused.length > 0);
    expect(refused).toEqual(["push_stacks:not_now"]);
    expect(isPastLineOf("You", [cash.p[0], cash.p[2]])).toBe(true);
    step(200, () => cash.asleep && !isPastLineOf("You", [cash.p[0], cash.p[2]]));
    expect([cash.asleep, cash.owner, cash.where, cash.heldBy, isPastLineOf("You", [cash.p[0], cash.p[2]])])
      .toEqual([true, "You", "table", null, false]);
    expect(w.shop.held.map(o => o.uid)).toEqual(["bought.9"]);
    expect(pot()).toEqual(initial);
    refusedStack = cash.id;
    if (afterRefusal === undefined) {
      step(2700);
      expect(kept).toBe(true);
    }
  }
  const exitDelay = delay === "refused" ? afterRefusal : delay;
  if (exitDelay !== undefined) {
    step(exitDelay);
    key("KeyW", 60);
    key("KeyH", 90);
    expect(w.ui.helpOpen).toBe(true);
    mouse.push(w.tick, { type: "key", code: "KeyL", down: true });
    step(350, () => !!w.game.view?.nightOver);
    mouse.push(w.tick, { type: "key", code: "KeyL", down: false });
  }
  step(5000);
  const bought = w.shop.bought.map(o => o.uid);
  const pile = moneyOf(w.things, "You").reduce((s, t) => s + stacksWorth(t), 0);
  console.log({ delay, left, reached, spends, takes, refunds, ended, pile, bought, firstDrift: drift[0], end: w.tick });
  expect(w.game.over).toBe(true);
  expect(w.shop.held).toEqual([]);
  expect(w.shop.orders).toEqual([]);
  expect(w.shop.serve).toBeNull();
  if (refusedStack !== undefined) {
    expect(refused).toEqual(["push_stacks:not_now"]);
    expect(w.things.owed ?? []).toEqual([]);
    const wasRefunded = refunds[0] === 40;
    expect(paid.has(refusedStack)).toBe(!wasRefunded);
    const inPile = moneyOf(w.things, "You").filter(t => t.id === refusedStack && t.where === "table");
    expect(inPile).toHaveLength(wasRefunded ? 1 : 0);
  }
  return { left, reached, spends, takes, refunds, ended, pile, bought, firstDrift: drift[0], bank: w.game.view!.seats.You.dollars,
    paid: paid.size, lastPrice };
};

describe("the dealer collects only the prices still charged at goodbye", () => {
  it.each([115, 210])("a refunded second lighter stays unpaid (watch delay %i)", delay => {
    const result = leave(delay);
    expect(result).toMatchObject({ reached: false, refunds: [10], ended: [10], bank: 190,
      bought: ["bought.1"], pile: 19, firstDrift: undefined, takes: [4244], spends: [3832, 4534] });
  }, 120_000);

  it("if delivered just before leaving, the second lighter is still collected", () => {
    expect(leave(320)).toMatchObject({ reached: true, refunds: [0], ended: [0], bank: 180,
      bought: ["bought.1", "bought.2"], pile: 18, takes: [4244, 4948], spends: [3832, 4534] });
  }, 120_000);

  it("returns the refused ante for collection after delivery and keeps the keys on timeout", () => {
    const result = leave("refused", true);
    expect(result.spends).toHaveLength(9);
    expect(result.bought).toHaveLength(9);
    expect(result.lastPrice.reduce((sum, n) => sum + n, 0)).toBe(4);
    expect(result).toMatchObject({ refunds: [], bank: 0, pile: 0, paid: 20, firstDrift: undefined });
  }, 120_000);

  it.each([110, 650])("follows the same refused stack through goodbye (delay %i after return)", delay => {
    const result = leave("refused", true, delay);
    const delivered = delay === 650;
    const back = delivered ? 0 : 40;
    expect(result.spends).toHaveLength(9);
    expect(result.bought).toHaveLength(delivered ? 9 : 8);
    expect(result).toMatchObject({ refunds: [back], ended: [back], bank: back, pile: back / 10,
      paid: delivered ? 20 : 16, firstDrift: undefined, lastPrice: delivered ? [2, 2] : [] });
  }, 120_000);

  // With the ante still due the shop charges the last dollars BEFORE it
  // makes room. Previously Sal collected one stack at 9524 and three more
  // at 9824 for a purchase refunded in full on either of the first exits.
  it.each([145, 340, 750])("last four stacks, full table and keys offer (exit delay %i)", delay => {
    const result = leave(delay, true);
    expect(result.spends).toHaveLength(9);
    const delivered = delay === 750;
    expect(result.bought).toHaveLength(delivered ? 9 : 8);
    const back = delivered ? 0 : 40;
    expect(result).toMatchObject({ refunds: [back], ended: [back], bank: back, pile: back / 10,
      paid: delivered ? 20 : 16, firstDrift: undefined, lastPrice: delivered ? [1, 3] : [] });
  }, 120_000);
});

// Separate table contract. In the ordinary mouse run Sal cannot start his take
// while he is serving. Supply the harder ordering here, without changing a live
// engine: the hand is on the way when the game gives the pending price back.
describe("a refund that arrives between reach and touch", () => {
  it("keeps consecutive identical receipts distinct at aim, retry and touch, with an unpaid fine behind", () => {
    const w = emptyWorld(config, 5), clock = clockNumbers();
    const pile = Array.from({ length: 4 }, (_, i) => makeThing(w.things, "stack",
      [-0.26, config.seat.tableHeightM + 0.003 + i * 0.006, 0.34],
      { owner: "You", data: { spot: "pile", pile: 0 } }));
    const price = (tick: number) => oweOf(w.things, { to: "house", what: "lighter", stacks: 1 }, tick)!;
    const first = price(1);
    const second = price(2);
    w.shop.held = [{ uid: "bought.2", item: "lighter", stacks: 1 }];
    stepOwed(w, 2, clock);
    expect(first.aim?.of).toBe(1);
    expect(takeNowOf(w.things, "Sal")).toBe(1);
    const third = price(3);
    w.shop.held = [{ uid: "bought.3", item: "lighter", stacks: 1 }];
    const fine = oweOf(w.things, { to: "Sal", what: "fine", stacks: 1 }, 3)!;
    stepOwed(w, 3, clock);
    expect(first.aim?.of).toBe(2);
    expect(takeNowOf(w.things, "Sal")).toBe(2);
    const reach = (since: number) => {
      first.take = { since, touch: since + 2, letGo: since + 6, things: pile.slice().reverse().map(t => t.id), hold: first.aim!.at };
      w.men.Sal.actionSince = since;
      stepOwed(w, since, clock);
      expect(first.take!.things).toHaveLength(2);
    };
    reach(4);
    w.men.Sal.actionSince = 5;
    stepOwed(w, 5, clock);
    expect(first.noHand).toBe(1);
    expect(w.things.owedTaken).toBeUndefined();
    stepOwed(w, 6, clock);
    reach(7);
    stepOwed(w, 9, clock);
    expect(w.things.owedTakes?.map(r => [r.n, r.spent, r.things])).toEqual([
      [first.n, 0, [pile[3]!.id]], [second.n, 1, [pile[2]!.id]],
    ]);
    expect(w.things.owed).toEqual([third, fine]);
    for (let tick = 10; tick <= 64; tick++) {
      stepPaths(w.things, tick);
      stepOwed(w, tick, clock);
    }
    expect(takeNowOf(w.things, "Sal")).toBe(0);
    expect(moneyOf(w.things, "You")).toEqual(pile.slice(0, 2));
    expect(third).toMatchObject({ since: 3, spent: 2, stacks: 1, aim: null, take: null, takes: 0 });
    expect(fine).toMatchObject({ kind: "fine", stacks: 1, takes: 0, aim: null });
    w.shop.held = [];
    stepOwed(w, 65, clock);
    expect(third.aim?.of).toBe(1);
    expect(fine.aim).toBeNull();
  });

  it("keeps the reach until the refund, drops only that price, and never cancels an unpaid fine", () => {
    const clock = clockNumbers();
    const w = {
      things: { list: [], made: {} },
      men: { Sal: { actionSince: 21 } },
      game: { view: { nightOver: false, totalDollars: 800, potDollars: 30,
        seats: { You: { dollars: 170 }, Sal: { dollars: 210 }, Vince: { dollars: 190 }, Donnie: { dollars: 190 } } } },
    } as unknown as World;
    const price = oweOf(w.things, { to: "house", what: "lighter", stacks: 1 }, 10)!;
    const fine = oweOf(w.things, { to: "Sal", what: "fine", stacks: 2 }, 11)!;
    price.aim = { thing: "stack.You.12", at: [0, 0, 0], of: 1 };
    price.take = { since: 21, touch: 30, letGo: 40, things: ["stack.You.12"], hold: [0, 0, 0] };
    stepOwed(w, 29, clock);
    expect(w.things.owed).toEqual([price, fine]);
    expect(price.take?.touch).toBe(30);
    const before = w.game.view!;
    w.game.view = { ...before, nightOver: true, nightEndReason: "left",
      seats: { ...before.seats, You: { ...before.seats.You, dollars: 180 } } };
    for (const tick of [30, 31, 40, 100]) {
      stepOwed(w, tick, clock);
      expect(w.things.owed).toEqual([fine]);
      expect(fine).toMatchObject({ stacks: 2, to: "Sal", kind: "fine", takes: 0 });
      expect(w.things.owedTaken).toBeUndefined();
    }
  });
});
