import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { isPastLineOf, moneyOf, worthOf } from "../../src/scenes/table/money";

// B14664. Only presses and mouse input: spend the fifteen loose tens, leaving the original roll.
const cases = ["control", "after", "felt", "line", "timeout", "leave", "change", "ante"] as const;
it.each(cases)("last roll: %s", (way) => {
  const night = startNight({ mode: "live", seed: 1, byHands: true });
  const w = night.engine.world;
  const mouse = mouseHands(config, tablePort);
  const presses: string[] = [];
  night.setSource({ name: "mouse", at(tick, world) {
    const input = mouse.at(tick, world);
    input.presses.push(...presses.splice(0));
    return input;
  } });
  const push = (event: MouseEvent) => mouse.push(w.tick, event);
  const initial = ["camera", "extinguisher", "boombox", "hairspray"];
  while (w.tick < 8000 && (w.shop.bought.length !== initial.length || w.shop.serve ||
    (way === "ante" && w.game.view?.potDollars !== 30))) {
    const item = initial[w.tick - 200];
    if (item) presses.push("shop.buy:" + item);
    night.engine.step(1);
  }
  const mine = () => moneyOf(w.things, "You");
  expect(mine().map(t => t.kind)).toEqual(["roll"]);
  const roll = mine()[0]!;
  const [x, y] = mouse.screenOf(roll.p)!;
  const [u, v] = mouse.screenOf([0, roll.p[1], 0.01])!;
  const stackCount = () => w.things.list.filter(t => t.kind === "stack").length;
  const startStacks = stackCount();
  const first = w.tick;
  let debit = -1, release = -1, lost = -1, handed = -1, take = -1, refund = 0, wager = 0;
  let ghost = -1, earlyChange = -1, extra = -1, moves = 0;
  let acrossAtRelease = false, short = 0, breaks = 0;
  let end = "";
  const price = way === "change" ? 10 : 50;
  const before = way !== "after" && way !== "control";
  const across = way === "line" || way === "ante";
  while (!w.game.over && w.tick < first + 3500) {
    const now = w.tick;
    if (now === first) push({ type: "move", x, y });
    if ((before && now === first + 20) || (way === "after" && debit > 0 && now === debit + 5)) push({ type: "down" });
    if (now === first + 70) {
      if (before) expect(roll.heldBy).not.toBeNull();
      if (way !== "ante") presses.push("shop.buy:" + (price === 10 ? "lighter" : "boombox"));
    }
    const base = way === "ante" ? first + 70 : debit;
    if (base > 0) {
      if (way === "leave" && now === base + 160) presses.push('move:{"do":"leave"}');
      if (across && now > base + 80 && now <= base + 140) {
        const f = (now - base - 80) / 60;
        push({ type: "move", x: x + (u - x) * f, y: y + (v - y) * f });
      }
      // Let the mouse hand finish carrying it before opening the grip.
      if ((across && now === base + 210) || ((way === "felt" || way === "change") && now === base + 160)) {
        acrossAtRelease = isPastLineOf("You", [roll.p[0], roll.p[2]]);
        push({ type: "up" });
        release = now;
      }
    }
    night.engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent") { debit = w.tick; moves++; }
      if (e.kind === "roll_broken") breaks++;
      if (e.kind === "thing_done" && e.name === "buy.short") short++;
      if ((e.kind === "move" || e.kind === "ante_paid") && e.seat === "You") {
        wager += e.dollars;
        if (way === "ante") presses.push("shop.buy:boombox");
      }
      if (e.kind === "night_ended") { refund = e.givenBack ?? 0; end = e.reason; }
    }
    if (w.shop.bought.length > initial.length && handed < 0) handed = w.tick;
    if (roll.where === "away" && take < 0) take = w.tick;
    if (before && now >= first + 70 && release < 0 && !roll.heldBy && lost < 0) lost = w.tick;
    if (way === "after" && roll.heldBy && lost < 0) lost = w.tick;
    for (const side of ["left", "right"] as const) {
      if ((w.hands[side].holds === roll.id) !== (roll.heldBy === side) && ghost < 0) ghost = w.tick;
    }
    if (before && debit > 0 && release < 0 && mine().some(t => t.kind === "stack" && t.where !== "man") && earlyChange < 0) earlyChange = w.tick;
    const cash = w.game.view!.seats.You.dollars;
    const held = (w.shop.held ?? []).reduce((s, h) => s + h.stacks * config.game.stackValue, 0);
    if (cash + held + (w.shop.bought.length - initial.length) * price + wager !== 50 && extra < 0) extra = w.tick;
    if (way === "ante" && short) break;
  }
  const dollars = w.game.view!.seats.You.dollars;
  const physical = worthOf(mine()) * config.game.stackValue;
  console.log(way, JSON.stringify({ first, debit, release, acrossAtRelease, lost, ghost, earlyChange, take, handed,
    refund, wager, short, extra, end, dollars, physical, heldBy: roll.heldBy, again: roll.data.handOffAgain }));
  expect({ lost, ghost, earlyChange, extra }).toEqual({ lost: -1, ghost: -1, earlyChange: -1, extra: -1 });
  expect(acrossAtRelease).toBe(across);
  expect(breaks).toBe(1);
  expect(stackCount() - startStacks).toBe(5);
  expect(physical).toBe(dollars);
  if (way === "ante") {
    expect({ wager, short, moves, handed, dollars }).toEqual({ wager: 10, short: 1, moves: 0, handed: -1, dollars: 40 });
    expect(w.game.view!.potDollars).toBe(40);
    return;
  }
  expect(moves).toBe(1);
  expect(wager).toBe(0);
  if (way === "timeout" || way === "leave") {
    expect(roll.heldBy).not.toBeNull();
    expect(end).toBe(way === "leave" ? "left" : "kept_keys");
    expect({ refund, dollars, take, handed }).toEqual({ refund: 50, dollars: 50, take: -1, handed: -1 });
  } else {
    if (before) expect(Number(roll.data.handOffAgain)).toBeGreaterThan(release);
    expect(take).toBeGreaterThan(Math.max(debit, release));
    expect(handed).toBeGreaterThan(take);
    expect(refund).toBe(0);
    expect(dollars).toBe(50 - price);
  }
}, 120_000);
