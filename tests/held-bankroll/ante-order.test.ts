import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, worthOf } from "../../src/scenes/table/money";

// B14671. The game processes hand moves before shop spends on one tick. To
// make the purchase break the roll instead, pay the ante on the next tick.
it.each(["ante", "purchase"])("%s breaks the roll: only the breaking payment decides the handoff", (first) => {
  const night = startNight({ mode: "live", seed: 1, byHands: true });
  const w = night.engine.world;
  const mouse = mouseHands(config, tablePort);
  const orders = ["camera", "extinguisher", "boombox", "hairspray"];
  let due = -1;
  night.setSource({ name: "mouse", at(tick, world) {
    const input = mouse.at(tick, world);
    const item = orders[tick - 200];
    if (item) input.presses.push("shop.buy:" + item);
    if (tick === 4664) input.presses.push("shop.buy:lighter");
    if (tick === due) input.presses.push('move:{"do":"push_stacks","stacks":1}');
    return input;
  } });
  night.engine.step(4400);
  const [roll] = moneyOf(w.things, "You");
  expect(roll.kind).toBe("roll");
  const [x, y] = mouse.screenOf(roll.p)!;
  mouse.push(w.tick, { type: "move", x, y });
  mouse.push(w.tick + 20, { type: "down" });
  night.engine.step(265);
  expect(roll.heldBy).not.toBeNull();
  expect(w.game.view!.potDollars).toBe(30);
  expect(w.shop.spends).toMatchObject([{ what: "lighter", stacks: 1, to: "house" }]);
  due = w.tick + Number(first === "purchase");
  night.engine.step(1);
  expect(w.game.happenings.map(e => e.kind)).toEqual(first === "ante"
    ? ["roll_broken", "ante_paid", "money_spent"]
    : ["roll_broken", "money_spent"]);
  expect(w.shop.held).toMatchObject([{ item: "lighter", stacks: 1 }]);
  night.engine.step(1);
  if (first === "purchase") expect(w.game.happenings.map(e => e.kind)).toEqual(["ante_paid"]);
  expect(w.game.view!.potDollars).toBe(40);
  expect(w.game.view!.seats.You.dollars).toBe(30);
  night.engine.step(250);
  console.log({ first, at: w.tick, handoff: roll.data.handOffAt, missed: roll.data.handOffMissed, held: roll.heldBy });
  if (first === "ante") {
    expect(roll.data.handOffMissed).toBeUndefined();
    expect(roll.data.handOffAt).toBe(4788);
    expect(roll.where).toBe("away");
  } else {
    expect(roll.data.handOffAt).toBeUndefined();
    expect(roll.heldBy).not.toBeNull();
    mouse.push(w.tick, { type: "up" });
  }
  for (let k = 0; k < 4000 && w.shop.bought.length < 5; ++k) night.engine.step(1);
  expect(w.shop.bought[4]?.item).toBe("lighter");
  expect(worthOf(moneyOf(w.things, "You"))).toBe(3);
  expect(w.game.view!.seats.You.dollars).toBe(30);
}, 120_000);
