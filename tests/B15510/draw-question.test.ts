// Real night, rule engine and talk adapter. No injected dialogue or state edits.
// A successful answer ends the need for an unspoken draw question. An invalid
// offer does not, and a line already being said must finish in full.
import { expect, it } from "vitest";
import type { Card } from "../../src/game/events";
import type { PlayerInput } from "../../src/game/game";
import { createNight } from "../../src/game/night";
import { talkForANight } from "../../src/talk/adapter";
import { firstNightMemory, type Said } from "../../src/talk/facts";

// The supported test deck option deals round-robin. Four different flushes
// keep all seats in through the first round; Donnie stands just before You.
function deck(): Card[] {
  const suits = ["c", "d", "h", "s"] as const;
  const cards: Card[] = [2, 4, 7, 9, 11].flatMap(rank =>
    suits.map((suit, i) => ({ rank: rank + i, suit })));
  for (const suit of suits) for (let rank = 2; rank <= 14; rank++) {
    if (!cards.some(c => c.suit === suit && c.rank === rank)) cards.push({ rank, suit });
  }
  expect(cards).toHaveLength(52);
  return cards;
}

const stand: PlayerInput = { do: "knock" };
const trade: PlayerInput = { do: "cards_past_line", cards: [1] };
const question = (id: string | null) => id === "E2.04" || id === "A5.05";
const draw = { actor: "You", what: "draw" };

it.each([
  { seed: 1551001, nightNumber: 1, immediate: stand },
  { seed: 1551002, nightNumber: 2, immediate: trade },
])("night $nightNumber: retire an unspoken draw question only after an accepted answer", ({
  seed, nightNumber, immediate,
}) => {
  const started = performance.now();
  const memory = { ...firstNightMemory(), nightsPlayed: nightNumber - 1 };
  const hook = talkForANight({ seed, memory });
  const night = createNight({ seed, nightNumber, player: null, hook, stackedDeck: deck });
  const said: Said[] = [];
  const step = (input?: PlayerInput) => {
    if (night.over || night.tick >= 30000) throw Error("Unexpected end at " + night.tick);
    night.step(input ? [input] : []);
    said.push(...hook.takeSaid());
  };
  const toDraw = (hand: number) => {
    for (;;) {
      const p = night.pending();
      if (!p) throw Error("Missing prompt at " + night.tick);
      if (p.actor !== "You") { step(); continue; }
      const v = night.game.view();
      if (p.what === "draw") {
        expect(v.handNumber).toBe(hand);
        return;
      }
      if (p.what === "ante") step({ do: "push_stacks", stacks: 1 });
      else if (p.what === "turn" && v.stage === "after_draw") {
        // Fold rather than spend down the bankroll between these three draws.
        step({ do: "cards_past_line", cards: [0, 1, 2, 3, 4] });
      } else if (p.what === "turn") {
        step(v.toCallStacks ? { do: "push_stacks", stacks: v.toCallStacks } : stand);
      } else throw Error("Unexpected player prompt: " + p.what);
    }
  };
  const voices = (id: string, cause: number) =>
    said.filter(s => s.what === "line" && s.lineId === id && s.setOffTick === cause);
  const queued = () => hook.talk.linesSetOff().filter(question);
  const traces: { id: string; asked: Said[]; remaining: string[] }[] = [];
  for (const hand of [1, 2, 3]) {
    toDraw(hand);
    const offered = night.waitingSince;
    expect(night.tick).toBe(offered + 1);
    const handEvents = night.events.filter(e => e.hand === hand);
    const open = handEvents.find(e => e.kind === "draw_started")!;
    expect(voices("A5.01", open.tick)).toHaveLength(1);
    expect(voices("A5.01", open.tick)[0]!.tick).toBeLessThan(offered);
    const change = handEvents.filter(e => e.tick === offered &&
      (e.kind === "cards_swapped" || e.kind === "draw_turn_started"));
    expect(change).toMatchObject([
      { kind: "cards_swapped", seat: "Donnie", count: 0 },
      { kind: "draw_turn_started", seat: "You" },
    ]);
    const waiting = queued();
    expect(waiting).toHaveLength(1);
    if (hand === 1) expect(waiting).toEqual([nightNumber === 1 ? "E2.04" : "A5.05"]);
    const id = waiting[0]!;
    expect(voices(id, offered)).toEqual([]);
    const prompt = night.stepNumber;
    if (hand === 2) {
      const rejected = night.tick;
      step({ do: "cards_past_line", cards: [0, 1, 2, 3] });
      expect(night.events).toContainEqual(expect.objectContaining({
        kind: "move_refused", reason: "too_many_cards", tick: rejected,
      }));
      expect(night.pending()).toEqual(draw);
      expect(night.stepNumber).toBe(prompt);
      expect(night.game.view().seats.You.swapped).toBeNull();
      expect(queued()).toEqual(waiting);
    }
    if (hand !== 1) {
      while (!voices(id, offered).length) step();
      const line = voices(id, offered)[0]!;
      // Answer the second question while Sal speaks, the third after he finishes.
      if (hand === 2) {
        expect(hook.talk.saying().some(v => v.lineId === id)).toBe(true);
        expect(night.tick).toBeLessThan(line.endTick);
      } else while (night.tick <= line.endTick) step();
    }
    expect(night.pending()).toEqual(draw);
    expect(night.stepNumber).toBe(prompt);
    const accepted = night.tick;
    const answer = hand === 1 ? immediate : hand === 2 ? trade : stand;
    const count = answer.do === "knock" ? 0 : 1;
    step(answer);
    const remaining = queued();
    expect(night.events.filter(e => e.hand === hand && e.kind === "cards_swapped" && e.seat === "You"))
      .toMatchObject([{ tick: accepted, count }]);
    expect(night.game.view().seats.You.swapped).toBe(count);
    if (hand === 2) expect(hook.talk.saying().some(v => v.lineId === id)).toBe(true);

    // The next man must wait for level-one speech. Observe beyond it without
    // making time advance by hand or imposing a guessed line duration.
    expect(night.pending()).toEqual({ actor: "Vince", what: "draw" });
    while (night.pending()?.what === "draw" && night.pending()?.actor === "Vince") step();
    expect(voices("A5.18", offered)).toHaveLength(1);
    const response = voices(count ? "A5.26" : "A5.31", accepted);
    expect(response).toHaveLength(1);
    expect(night.tick).toBeGreaterThan(response[0]!.endTick);
    if (hand === 2) expect(voices("A5.32", offered + 1)).toHaveLength(1);
    const asked = voices(id, offered);
    const trace = { hand, offered, waiting, accepted, count, remaining,
      starts: said.filter(s => s.setOffTick >= open.tick && s.setOffTick <= accepted &&
        (s.lineId?.startsWith("A5.") || question(s.lineId)))
        .map(s => [s.lineId, s.what, s.setOffTick, s.tick, s.endTick]) };
    console.log(JSON.stringify({ seed, ...trace }));
    traces.push({ id, asked, remaining });
  }
  console.log(JSON.stringify({ seed, tick: night.tick, elapsedMs: performance.now() - started }));
  expect(night.events.filter(e => e.kind === "move_refused")).toHaveLength(1);
  expect(said.filter(s => s.what === "stop" && (question(s.lineId) || s.lineId?.startsWith("A5.")))).toEqual([]);
  // Assert after collecting all three hands, so a pre-fix failure also
  // records whether the stale lesson used up the next hand's teaching slot.
  expect(traces[0]!.asked, "Sal started the queued question after the guest's draw was accepted").toEqual([]);
  expect(traces[0]!.remaining).toEqual([]);
  expect(traces[1]!.id).toBe(nightNumber === 1 ? "E2.04" : "A5.05");
  expect(traces[2]!.id).toBe("A5.05");
  for (const result of traces.slice(1)) expect(result.asked).toHaveLength(1);
  expect(said.filter(s => s.what === "line" && s.lineId === "E2.04")).toHaveLength(nightNumber === 1 ? 1 : 0);
});
