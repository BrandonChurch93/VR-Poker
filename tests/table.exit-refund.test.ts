// B9001: three real Buy taps, then W / H / hold L as Sal serves the second order.
// No game state changes, injected moves, skipped service or synthetic hand steps.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3, World } from "../src/core/world";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { moneyOf, stacksWorth } from "../src/scenes/table/money";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { oweOf, stepOwed } from "../src/scenes/table/owed";

const leave = (delay: number) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 5, mode: "live", systems, autoplay: false });
  const w = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  const spends: number[] = [], takes: number[] = [], refunds: number[] = [], ended: number[] = [];
  const drift: number[] = [];
  let reached = false, left = -1;
  const step = (n: number, until?: () => boolean) => {
    for (let i = 0; i < n && !w.game.over; i++) {
      engine.step(1);
      const v = w.game.view!;
      if (w.hands.autoplay) throw Error("Lost human control");
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") spends.push(e.tick);
        if (e.kind === "player_left") { left = w.tick; refunds.push(e.givenBack ?? 0); }
        if (e.kind === "night_ended") ended.push(e.givenBack ?? 0);
      }
      const receipt = w.things.owedTaken;
      if (receipt?.tick === w.tick - 1) takes.push(receipt.tick);
      if (!v.nightOver && w.things.owed?.some(r => r.n === 2 && r.take)) reached = true;
      if (v.nightOver && refunds[0]) {
        const pile = moneyOf(w.things, "You");
        const shown = pile.filter(t => t.where === "table" && !drawnOnMove(w, t, w.tick)?.hidden);
        if (v.seats.You.dollars !== 190 || w.shop.card.dollars !== 190 ||
            shown.reduce((sum, t) => sum + stacksWorth(t), 0) !== 19 ||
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
    else step(90);
  };
  step(8000, () => w.game.pending?.actor === "You");
  move(w.things.list.find(t => t.kind === "house_card")!.p);
  button(true);
  step(90);
  key("KeyF", 60);
  key("Tab", 10);
  button(false);
  step(30);
  tap("shop.tile:lighter");
  tap("shop.buy", true);
  for (let i = 0; i < 2; i++) { step(75); tap("shop.buy"); }
  expect(w.shop.orders.map(o => o.uid)).toEqual(["bought.2", "bought.3"]);
  key("Tab", 1);
  button(true);
  step(3);
  button(false);
  step(55 + delay);
  key("KeyW", 60);
  key("KeyH", 90);
  expect(w.ui.helpOpen).toBe(true);
  mouse.push(w.tick, { type: "key", code: "KeyL", down: true });
  step(350, () => !!w.game.view?.nightOver);
  mouse.push(w.tick, { type: "key", code: "KeyL", down: false });
  step(5000);
  const bought = w.shop.bought.map(o => o.uid);
  const pile = moneyOf(w.things, "You").reduce((s, t) => s + stacksWorth(t), 0);
  console.log({ delay, left, reached, spends, takes, refunds, ended, pile, bought, firstDrift: drift[0], end: w.tick });
  expect(w.game.over).toBe(true);
  expect(w.shop.held).toEqual([]);
  expect(w.shop.orders).toEqual([]);
  expect(w.shop.serve).toBeNull();
  return { left, reached, spends, takes, refunds, ended, pile, bought, firstDrift: drift[0], bank: w.game.view!.seats.You.dollars };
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
});

// Separate table contract. In the ordinary mouse run Sal cannot start his take
// while he is serving. Supply the harder ordering here, without changing a live
// engine: the hand is on the way when the game gives the pending price back.
describe("a refund that arrives between reach and touch", () => {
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
