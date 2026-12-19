// kit/09 #4. Physical scripted hands from the ante on, not move presses.
// Join the actual reader, game, talk and sound log on their causal ticks.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readCards } from "../src/core/address";
import { config } from "../src/core/config";
import type { SpokenLine } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const push = (stacks: number): PlayerInput => ({ do: "push_stacks", stacks });
const knock = { do: "knock" } as const;
const trade = (cards: number[]): PlayerInput => ({ do: "cards_past_line", cards });

function play(seed: number, ace = false) {
  const n = startNight({ preset: "night.later", seed, autoplay: false, byHands: true,
    ...(ace ? { cards: readCards("As,9d,7s,5c,2h").cards } : {}) });
  const { engine } = n, w = engine.world;
  const h = scriptedHands(config, tablePort, engine.ctx.random);
  n.setSource(h);
  const laid: string[] = [], events: GameEvent[] = [], lines: SpokenLine[] = [];
  const view = () => w.game.view!;
  const cash = () => [view().seats.You.stacks, view().potStacks];
  const past = () => tablePort.pastTheLine(w);
  const step = (acting = false) => {
    engine.step(1);
    if (!acting && w.hands.moves.length) expect(w.hands.moves).toEqual([]);
    events.push(...w.game.happenings);
    lines.push(...w.talk.started);
  };
  const until = (ready: () => boolean, limit = 3600) => {
    while (!ready() && --limit > 0) step();
    expect(ready(), "tick " + w.tick + ": " + JSON.stringify(w.game.pending)).toBe(true);
  };
  const turn = (what = "turn") => until(() => h.idle() && w.game.pending?.actor === "You" && w.game.pending.what === what);
  const money = () => {
    for (const s of ["You", "Sal", "Vince", "Donnie"] as const)
      expect(worthOf(moneyOf(w.things, s)), s).toBe(view().seats[s].stacks);
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
  };
  const act = (input: PlayerInput, expected: Partial<GameEvent>) => {
    until(h.idle);
    const moves = scriptFor(config, tablePort, w, input, h.holding("right") === "fan.You", laid);
    expect(moves?.length).toBeGreaterThan(0);
    h.add(moves!);
    let before: number[] = [], prompt = -1;
    do {
      before = cash();
      prompt = w.game.stepNumber;
      step(true);
    } while (!w.hands.moves.length && w.tick < 10000);
    expect(h.skipped).toEqual([]);
    expect(w.hands.moves).toEqual([input]);
    const e = w.game.happenings.find(e => e.kind === "move_refused" ||
      ((e.kind === "move" || e.kind === "cards_swapped" || e.kind === "ante_paid") && e.seat === "You"));
    expect(e).toMatchObject({ tick: w.tick - 1, ...expected });
    const paid = e?.kind === "move" || e?.kind === "ante_paid" ? e.stacks : 0;
    expect(cash()).toEqual([before[0] - paid, before[1] + paid]);
    expect(w.game.stepNumber).toBe(prompt + (e?.kind === "move_refused" ? 0 : 1));
    money();
    console.log("QA4", seed, w.tick - 1, input, expected, before, cash(), prompt, w.game.stepNumber);
    return w.tick - 1;
  };
  function answer(tick: number, ...ids: string[]) {
    const heard = lines.filter(l => l.setOffTick === tick);
    expect(heard.map(l => l.lineId)).toEqual(ids);
    if (!ids.length) console.log("ANSWER", tick, "none");
    for (const l of heard) {
      expect(l.notLoaded).not.toBe(true);
      expect(w.sound.events.filter(s => s.tick === l.startTick && s.kind === "line" &&
        s.action === "play" && !s.silent && s.id === l.lineId)).toHaveLength(1);
      console.log("ANSWER", tick, l.speaker, l.lineId, l.startTick);
    }
  }
  const settle = () => {
    for (let i = 0; i < 540; i++) step();
    money();
    expect(past().money).toEqual([]);
    expect(h.skipped).toEqual([]);
  };
  turn("ante");
  act(push(1), { kind: "ante_paid", stacks: 1 });
  turn();
  return { w, view, turn, act, until, cash, past, events, answer, settle };
}

it("an out-of-turn stack returns; the next legal call pays only two", () => {
  const b = play(23);
  b.act(knock, { kind: "move", move: "check" });
  const t = b.act(push(1), { kind: "move_refused", reason: "out_of_turn" });
  expect(b.w.game.pending?.actor).not.toBe("You");
  const id = b.past().money[0].id;
  b.turn();
  b.answer(t, "B10.01");
  expect(b.past().money).toEqual([]);
  expect(moneyOf(b.w.things, "You").some(o => o.id === id)).toBe(true);
  expect(b.view().toCallStacks).toBe(2);
  const call = b.act(push(2), { kind: "move", move: "call", stacks: 2, stacksSlidBack: 0 });
  b.settle();
  b.answer(call, "B1.07");
});

it("a knock cannot pay a bet; the stack can", () => {
  const b = play(1);
  const refused = b.act(knock, { kind: "move_refused", reason: "knock_facing_a_bet" });
  const t = b.act(push(1), { kind: "move", move: "call", stacks: 1 });
  b.settle();
  b.answer(refused);
  b.answer(t, "B1.09");
});

it("short stays live through three reminders; one more pays exactly two", () => {
  const b = play(23);
  b.act(knock, { kind: "move", move: "check" });
  b.turn();
  expect(b.view().toCallStacks).toBe(2);
  const due = config.game.turnNudgeSeconds.map(s => b.w.game.waitingSince + s * config.clock.tickHz);
  const before = b.cash(), prompt = b.w.game.stepNumber;
  const t = b.act(push(1), { kind: "move_refused", reason: "too_few" });
  const stack = b.past().money;
  expect(stack).toHaveLength(1);
  b.until(() => b.w.tick > due[2] + 3 * config.clock.tickHz);
  b.answer(t);
  expect(b.cash()).toEqual(before);
  expect(b.w.game.stepNumber).toBe(prompt);
  expect(b.past().money).toEqual(stack);
  expect(b.view().player.stacksPastTheLine).toBe(1);
  expect(b.events.filter(e => e.kind === "nudge_due").map(e => e.tick)).toEqual(due);
  b.answer(due[0], "B6.01");
  b.answer(due[1], "B6.04");
  b.answer(due[2], "B6.08", "B6.r01");
  const call = b.act(push(1), { kind: "move", move: "call", stacks: 2, stacksSlidBack: 0 });
  b.settle();
  b.answer(call, "B1.07");
});

it("four offered to open: one bet, three back", () => {
  const b = play(2);
  const t = b.act(push(4), { kind: "move", move: "bet", stacks: 1, stacksSlidBack: 3 });
  b.settle();
  b.answer(t, "B1.04", "B5.01");
  expect(b.events.some(e => e.kind === "stacks_returned")).toBe(false);
});

it("last allowed raise after Sal, and no third raise after the cap", () => {
  const a = play(5);
  a.act(push(1), { kind: "move", move: "call" });
  a.turn();
  expect(a.view().raisesLeftThisRound).toBe(1);
  const raise = a.act(push(2), { kind: "move", move: "raise", stacks: 2, lastRaiseAllowed: true });
  a.settle();
  a.answer(raise, "B1.10", "B5.04", "B5.09");
  const b = play(70);
  b.act(knock, { kind: "move", move: "check" });
  b.turn();
  expect(b.view()).toMatchObject({ raisesLeftThisRound: 0, toCallStacks: 3 });
  const call = b.act(push(4), { kind: "move", move: "call", stacks: 3, stacksSlidBack: 1 });
  b.settle();
  b.answer(call, "B1.07", "B5.01");
  expect(b.events.filter(e => e.kind === "move" && e.move === "raise")).toHaveLength(config.game.maxRaisesPerRound);
});

it.each([false, true])("four refused, take one back and swap three (retain ace: %s)", ace => {
  const b = play(2, ace);
  b.act(ace ? push(1) : knock, { kind: "move", move: ace ? "call" : "check" });
  b.turn("draw");
  const cards = () => b.view().seats.You.cards;
  const original = [...cards()], places = ace ? [1, 2, 3, 4] : [0, 1, 2, 3];
  expect(original.some(c => c.rank === 14)).toBe(ace);
  const t = b.act(trade(places), { kind: "move_refused", reason: "too_many_cards" });
  b.until(() => b.w.tick > t + 250);
  b.answer(t, "A5.32");
  expect(cards()).toEqual(original);
  expect(tablePort.playerCards(b.w).filter(c => c.pastLine)).toHaveLength(4);
  expect(b.w.game.pending).toMatchObject({ actor: "You", what: "draw" });
  const three = places.slice(0, 3);
  const swap = b.act(trade(three), { kind: "cards_swapped", count: 3 });
  b.settle();
  b.answer(swap, "A5.28");
  expect(cards()).toHaveLength(5);
  expect(cards().map((c, i) => c.rank !== original[i].rank || c.suit !== original[i].suit))
    .toEqual(original.map((_, i) => three.includes(i)));
  expect(b.events.filter(e => e.kind === "cards_swapped" && e.seat === "You")).toHaveLength(1);
  expect(new Set(b.w.things.list.filter(t => t.kind === "card").map(t => t.id)).size).toBe(52);
  if (!ace) {
    b.turn();
    expect(b.view()).toMatchObject({ toCallStacks: 0, betStacks: 2 });
    const over = b.act(push(4), { kind: "move", move: "bet", stacks: 2, stacksSlidBack: 2 });
    b.settle();
    b.answer(over, "B1.04", "B5.02");
  }
});
