// Joined game + dialogue, not an input-device simulation. The public spend
// input is the boundary under test; no hit, shop order or delivery is faked.
import { expect, it } from "vitest";
import type { Card } from "../../src/game/events";
import type { PlayerInput } from "../../src/game/game";
import { createNight } from "../../src/game/night";
import { talkForANight } from "../../src/talk/adapter";
import { firstNightMemory, type Said } from "../../src/talk/facts";

// Four flushes in deal order, highest for You. Donnie always opens;
// winning the showdown buys a second genuine all-in in this same night.
function deck(): Card[] {
  const suits = ["c", "d", "h", "s"] as const;
  const cards: Card[] = [2, 4, 7, 9, 11].flatMap(rank =>
    suits.map((suit, i) => ({ suit, rank: rank + [0, 3, 1, 2][i]! })));
  for (const suit of suits) for (let rank = 2; rank <= 14; rank++)
    if (!cards.some(c => c.rank === rank && c.suit === suit)) cards.push({ suit, rank });
  expect(cards).toHaveLength(52);
  return cards;
}

const call = (id: string | null) => id === "E2.03" || id === "E2.02" || !!id?.startsWith("A3.");
const pay: PlayerInput = { do: "spend", stacks: 1, to: "Vince", what: "one stack" };

it.each([1, 2])("night %i: spending the last stack retires only an unstarted betting prompt", nightNumber => {
  const seed = 6;
  const memory = { ...firstNightMemory(), nightsPlayed: nightNumber - 1 };
  const hook = talkForANight({ seed, memory });
  const n = createNight({ seed, nightNumber, player: null, hook, stackedDeck: deck });
  const view = () => n.game.view();
  const said: Said[] = [];
  let house = 0;
  const step = (input?: PlayerInput) => {
    if (n.over || n.tick > 40000) throw Error("Unexpected end at " + n.tick);
    const from = n.events.length;
    n.step(input ? [input] : []);
    said.push(...hook.takeSaid());
    for (const e of n.events.slice(from)) if (e.kind === "money_spent" && e.to === "house") house += e.dollars;
    const v = view();
    const total = v.order.reduce((cash, seat) => cash + v.seats[seat].dollars, v.potDollars + house);
    if (total !== 800 || v.totalDollars !== 800) throw Error("Cash mismatch at " + n.tick);
  };
  const wait = (what: string) => {
    while (n.pending()?.actor !== "You") step();
    expect(n.pending()).toEqual({ actor: "You", what });
  };
  const queued = () => hook.talk.linesSetOff().filter(call);
  const traces: { waiting: string[]; remaining: string[]; started: Said[] }[] = [];
  for (const hand of [1, 2, 3]) {
    const rows = () => n.events.filter(e => e.hand === hand);
    wait("ante");
    expect(view().handNumber).toBe(hand);
    const price = hand === 1 ? 18 : hand === 2 ? 2 : 1;
    const paid = n.tick;
    step({ do: "spend", to: "house", stacks: price, what: "bankroll setup" });
    expect(rows().filter(e => e.kind === "money_spent")).toMatchObject([
      { tick: paid, to: "house", stacks: price, dollars: price * 10 },
    ]);
    step({ do: "push_stacks", stacks: 1 });
    wait("turn");
    const offered = n.waitingSince;
    expect(n.tick).toBe(offered + 1);
    expect(rows().filter(e => e.kind === "move" || e.kind === "turn_started" && e.seat === "You"))
      .toMatchObject([
        { kind: "move", seat: "Donnie", move: "bet", dollars: 10, tick: offered },
        { kind: "turn_started", seat: "You", toCallDollars: 10, tick: offered, playersFirstTurnFacingABet: true },
      ]);
    const voices = () => said.filter(s => s.what === "line" && call(s.lineId) && s.setOffTick === offered);
    const waiting = queued();
    expect(waiting).toHaveLength(1);
    expect(voices()).toEqual([]);
    expect(view().seats.You.dollars).toBe(hand === 3 ? 20 : 10);
    const prompt = n.stepNumber;
    const before = view().seats.Vince.dollars;
    if (hand === 3) {
      // A rejected spend, then one leaving enough to call: neither retires it.
      step({ do: "spend", stacks: 3, to: "Vince", what: "over budget" });
      expect(rows().filter(e => e.kind === "move_refused")).toMatchObject([{ reason: "not_now" }]);
      expect(queued()).toEqual(waiting);
      step(pay);
      expect(view().seats.You.dollars).toBe(10);
      expect(view().seats.Vince.dollars).toBe(before + 10);
      expect(n.stepNumber).toBe(prompt);
      expect(queued()).toEqual(waiting);
      expect(rows().some(e => e.kind === "player_all_in")).toBe(false);
      while (!voices().length) step();
      expect(n.tick).toBeLessThan(voices()[0]!.endTick);
      expect(n.stepNumber).toBe(prompt);
    }
    const debit = n.tick;
    step(pay);
    const remaining = queued();
    expect(n.stepNumber).toBeGreaterThan(prompt);
    expect(view().seats.You.dollars).toBe(0);
    expect(view().seats.Vince.dollars).toBe(before + (hand === 3 ? 20 : 10));
    expect(view().potDollars).toBe(40);
    const receipts = rows().filter(e => e.kind === "money_spent" || e.kind === "player_all_in" || e.kind === "stacks_returned");
    expect(receipts).toHaveLength(hand === 3 ? 5 : 4);
    expect(receipts.slice(-3)).toMatchObject([
      { tick: debit, kind: "money_spent", to: "Vince", dollars: 10, stacks: 1 },
      { tick: debit, kind: "player_all_in", by: "spending", amountStacks: 0, firstTonight: hand === 1 },
      { tick: debit, kind: "stacks_returned", seat: "Donnie", stacks: 1, dollars: 10 },
    ]);
    if (hand === 3) expect(hook.talk.saying().some(s => s.lineId === waiting[0])).toBe(true);
    wait("draw");
    step({ do: "knock" });
    wait("show");
    step({ do: "show" });
    while (!rows().some(e => e.kind === "hand_ended")) step();
    expect(rows().filter(e => e.kind === "move" && e.seat === "You")).toEqual([]);
    expect(rows().filter(e => e.kind === "turn_started" && e.seat === "You")).toHaveLength(1);
    expect(rows().filter(e => e.kind === "cards_swapped" && e.seat === "You")).toMatchObject([{ count: 0 }]);
    expect(rows().filter(e => e.kind === "hand_shown" && e.seat === "You")).toHaveLength(1);
    expect(rows().filter(e => e.kind === "pot_pushed")).toMatchObject([{ to: ["You"] }]);
    expect(view().seats.You.dollars).toBe(40);
    const started = voices();
    traces.push({ waiting, remaining, started });
    console.log(JSON.stringify({ seed, nightNumber, hand, offered, waiting, debit, receipts, house, remaining,
      starts: started.map(s => [s.lineId, s.setOffTick, s.tick, s.endTick]),
      progress: rows().filter(e => ["draw_started", "showdown_started", "pot_pushed", "hand_ended"].includes(e.kind)),
      referee: n.result().refereeProblems }));
  }
  expect(n.result().refereeProblems).toEqual([]);
  expect(n.events.filter(e => e.kind === "move_refused")).toHaveLength(1);
  expect(said.filter(s => s.what === "stop" && call(s.lineId))).toEqual([]);
  expect(said.filter(s => s.what === "line" && s.lineId === "B5.07")).toHaveLength(1);
  expect(traces[2]!.started).toHaveLength(1);
  for (const trace of traces.slice(0, 2)) {
    expect.soft(trace.started.map(s => [s.lineId, s.setOffTick, s.tick]), "obsolete betting instructions").toEqual([]);
    expect.soft(trace.remaining, "still queued after spending all-in").toEqual([]);
  }
  if (nightNumber === 1) expect(traces.map(t => t.waiting)).toEqual([["E2.03"], ["E2.03"], ["E2.03"]]);
  else for (const t of traces) expect(t.waiting[0]).toMatch(/^A3\./);
});
