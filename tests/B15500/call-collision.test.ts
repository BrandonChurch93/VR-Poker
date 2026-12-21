// Seed 5 first paid turn (B15483), not a draw. Fixed timing, no search,
// state overrides, scripted moves, or second attempt to pay. Game ledger only.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { gameSystem } from "../../src/game/system";
import { movesSystem } from "../../src/hands/moves";
import { pokerKeys, readShortcut } from "../../src/hands/shortcuts";
import { mouseHands, mouseTakesKey } from "../../src/hands/sources/mouse";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { system as ui } from "../../src/ui/system";

const turn = { actor: "You", what: "turn" };
const call = { do: "push_stacks", stacks: 1 };

function collision(early: boolean) {
  const started = performance.now();
  const mouse = mouseHands(config, tablePort);
  const keys = pokerKeys();
  const queued: string[] = [];
  const engine = createEngine({
    seed: 5, mode: "live", autoplay: false,
    systems: [handsSystem(tablePort), movesSystem(tablePort), gameSystem(), ui],
    source: { name: "mouse", at(tick, world) {
      const input = mouse.at(tick, world);
      input.presses.push(...queued.splice(0));
      return input;
    } },
  });
  const w = engine.world;
  const pressA = () => {
    const stamp = keys.press(w, "a");
    if (!stamp) throw Error("A not legal at " + w.tick);
    queued.push(stamp);
    return stamp;
  };
  const money = () => {
    const v = w.game.view!, seat = v.seats.You;
    return {
      bank: seat.stacks, dollars: seat.dollars, hand: seat.putInThisHandStacks,
      round: seat.putInThisRoundStacks, pot: v.potStacks, potDollars: v.potDollars,
      past: v.player.stacksPastTheLine,
    };
  };
  const phase = () => ({
    tick: w.tick, step: w.game.stepNumber, pending: w.game.pending,
    debt: w.game.view?.toCallStacks, money: money(),
  });
  const trace = {
    contacts: [] as unknown[], lifts: [] as unknown[], reader: [] as unknown[],
    payments: [] as unknown[], refused: [] as unknown[],
  };
  const step = () => {
    const tick = w.tick;
    engine.step(1);
    for (const { side } of w.hands.more.knocks) trace.contacts.push({ tick, side });
    for (const { side, struckAt } of w.hands.more.knockMoves) trace.lifts.push({ tick, side, struckAt });
    for (const move of w.hands.moves) trace.reader.push({ tick, move });
    for (const e of w.game.happenings) {
      if (e.kind === "move" && e.seat === "You") trace.payments.push(e);
      if (e.kind === "move_refused") trace.refused.push(e);
    }
  };
  const space = () => {
    expect(mouseTakesKey(w, "Space", false)).toBe(true);
    console.log(JSON.stringify({ spaceDown: phase() }));
    mouse.push(w.tick, { type: "key", code: "Space", down: true });
    step();
    mouse.push(w.tick, { type: "key", code: "Space", down: false });
    step();
  };

  engine.step(211);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  pressA();
  engine.step(1);
  expect(w.game.happenings).toContainEqual(expect.objectContaining({ kind: "ante_paid", seat: "You" }));
  while (w.tick < 989) engine.step(1);
  expect(w.game.pending?.actor).not.toBe("You");
  expect(w.game.stepNumber).toBe(10);
  expect(w.game.nextStepTick).toBe(1009);
  if (early) space();
  while (w.tick < 1010) step();
  expect(w.game.happenings).toContainEqual(expect.objectContaining({
    kind: "turn_started", seat: "You", tick: 1009, toCallStacks: 1, mayCheck: false,
  }));
  expect(w.game.pending).toEqual(turn);
  expect(w.game.stepNumber).toBe(11);
  if (!early) space();
  const at = early ? 1010 : 1031;
  while (w.tick < at) step();
  expect(w.tick).toBe(at);
  expect(w.game.pending).toEqual(turn);
  expect(w.game.stepNumber).toBe(11);
  expect(w.game.view!.toCallStacks).toBe(1);
  const before = money();
  expect(before.bank).toBeGreaterThan(1);
  expect(before.past).toBe(0);
  const price = w.game.view!.toCallDollars;
  expect(price).toBeGreaterThan(0);
  const stamp = pressA();
  const legal = () => readShortcut(w, stamp, config.game.anteStacks);
  expect(stamp).toBe("shortcut:5:1:1:11:turn:a");
  expect(legal()).toEqual(call);
  console.log(JSON.stringify({ beforeA: phase(), stamp, legal: legal() }));
  step();
  const afterA = { ...phase(), legal: legal() };
  const settled = [money()];
  for (let i = 0; i < 30; i++) {
    step();
    settled.push(money());
  }
  console.log(JSON.stringify({ early, afterA, end: phase(), trace, elapsedMs: performance.now() - started }));

  // Establish that this was the precise collision, before judging its result.
  expect(trace.contacts).toEqual([{ tick: at - 2, side: "right" }]);
  expect(trace.lifts).toEqual([{ tick: at, side: "right", struckAt: at - 2 }]);
  expect(trace.reader).toEqual([{ tick: at, move: early ? call : { do: "knock" } }]);
  if (early) {
    expect(trace.refused).toEqual([]);
    expect(trace.payments).toEqual([expect.objectContaining({
      tick: at, move: "call", stacks: 1, dollars: price, stacksSlidBack: 0,
    })]);
    expect(afterA.step).toBe(12);
    expect(afterA.pending).toEqual({ actor: "Vince", what: "turn" });
    expect(afterA.legal).toBeNull();
  } else {
    // Same-prompt knock still owns its tick, even when that knock is illegal.
    expect(trace.payments).toEqual([]);
    expect(trace.refused).toEqual([expect.objectContaining({
      tick: at, tried: "knock", reason: "knock_facing_a_bet",
    })]);
    expect(afterA.pending).toEqual(turn);
    expect(afterA.step).toBe(11);
    expect(afterA.debt).toBe(1);
    expect(afterA.legal).toEqual(call);
  }
  expect(w.game.stepNumber).toBe(afterA.step);
  expect(w.game.pending).toEqual(afterA.pending);
  const paid = {
    bank: before.bank - 1, dollars: before.dollars - price,
    round: before.round + 1, hand: before.hand + 1, pot: before.pot + 1,
    potDollars: before.potDollars + price, past: 0,
  };
  settled.forEach((balance, i) => expect(balance, "ledger at " + (at + i)).toEqual(early ? paid : before));
}

it("a fresh call survives the lift of Space begun before my betting turn", () => collision(true));
it("Space begun on my betting turn still takes priority and is refused once", () => collision(false));
