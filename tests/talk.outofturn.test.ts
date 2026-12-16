// "Not your turn" is not said once the turn is the player's (the lead's B8890, Dec 16, 2026).
//
// What was found. The answer to a move out of turn (B10.m01, line B10.01) is of level 2 and lands "cuts in". A
// level 2 moment waits for the calls of level 1 (kit/11-TALK.md, section 4, rule 1; the lead's ruling B394, point 3
// (b)), and a man's step waits only until those calls are said (engine.ts, mayMove). So with a call waiting when the
// player moves out of turn, the men go on one after the other, each move brings its own call, and the answer is
// still waiting when the turn comes round to the player. It was then said in his own turn, right after Sal's
// "Ten to you": false by its own words. Seen in the game's own night with the game's own made-up player (seed 7,
// hand 1), which is the first test below.
//
// What is changed. On the tick the player's turn starts, a B10.m01 that has not begun is not said. Nothing else:
// no level, no word, no gap, no other moment; a B10.01 that has begun is said to its end; and one that was not said
// is not counted as said tonight, so his next move out of turn is answered as before.
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import { createBench, secondNightMemory, type Bench } from "../src/talk/bench";
import type { Happening, Said } from "../src/talk/facts";
import { madeNight, type MadeNight } from "../src/talk/madeplay";

const hz = config.clock.tickHz;
const MOMENT = "B10.m01";
const LINE = "B10.01";
const NOT_SAID = "not said: it is the player's turn now";
const HAND_OVER = "not said: the hand it was for is over";
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const tell = (b: Bench, kind: string, fields: Partial<Happening> = {}) => b.tell(kind as Happening["kind"], fields);

/** The ticks on which it is the player's turn in a betting round: from his turn's start to his move (or the pot's end). */
const playersTurns = (night: MadeNight): [number, number][] => {
  const spans: [number, number][] = [];
  let from: number | null = null;
  for (const h of night.told) {
    if (h.kind === "turn.start" && h.who === "You") from = h.tick;
    else if (from !== null && ((h.kind === "move" && h.who === "You") || h.kind === "pot.end" || h.kind === "hand.start")) {
      spans.push([from, h.tick]);
      from = null;
    }
  }
  if (from !== null) spans.push([from, Number.POSITIVE_INFINITY]);
  return spans;
};
/**
 * The B10.01 lines that began after the player's turn had started. Not the tick it starts on: a line can come free
 * and begin on a tick while it is still the turn of the man before him, and that man then moves on the same tick
 * (seed 204: B10.01 and Donnie's call both on tick 11,561). Such a line was true as it began and is not cut.
 */
const saidInHisTurn = (night: MadeNight): Said[] => {
  const spans = playersTurns(night);
  return voices(night.said).filter((s) => s.lineId === LINE && spans.some(([a, b]) => s.tick > a && s.tick < b));
};
/** The B10.01 lines that began after the pot of the hand they were set off in had ended, or in a later hand. */
const saidAfterItsHand = (night: MadeNight): Said[] =>
  voices(night.said).filter((s) => s.lineId === LINE && night.told.some((h) => (h.kind === "pot.end" || h.kind === "hand.start") && h.tick >= s.setOffTick && h.tick <= s.tick));

describe("the game's own night, the game's own made-up player", () => {
  // Seed 7, hand 1 (read before the change): Vince folds, it is Sal's turn, and one tick later the player knocks
  // out of turn. Vince's call of his fold is waiting its beat, so the answer waits; Sal raises, Donnie calls, each
  // with a call of level 1; the turn comes to the player; Sal says "Ten to you" (A3.07); and then B10.01 began,
  // 6.78 s after the knock, in the player's turn.
  const night = madeNight(7, null, 7000);
  const outOfTurn = night.told.filter((h) => h.kind === "move.out_of_turn");

  test("the player does move out of turn in Sal's turn, with a call of level 1 waiting", () => {
    expect(outOfTurn.length).toBeGreaterThan(0);
    const at = outOfTurn[0].tick;
    const turnBefore = [...night.told].reverse().find((h) => h.kind === "turn.start" && h.tick <= at);
    expect(turnBefore?.who).toBe("Sal");
    // The call that goes first: set off before the knock, begun after it.
    const ahead = voices(night.said).filter((s) => s.level === 1 && s.setOffTick <= at && s.tick > at);
    expect(ahead.length).toBeGreaterThan(0);
  });

  test("the turn comes round to him before the answer could be said, and it is not said in his turn", () => {
    const at = outOfTurn[0].tick;
    const his = night.told.find((h) => h.kind === "turn.start" && h.who === "You" && h.tick > at) as Happening;
    expect(his).toBeTruthy();
    // Nothing of B10.m01 began between the knock and his turn, and nothing of it begins in his turn.
    expect(voices(night.said).filter((s) => s.moment === MOMENT && s.tick >= at && s.tick < his.tick)).toEqual([]);
    expect(saidInHisTurn(night)).toEqual([]);
    // It left a note, on the tick his turn started, so a reader of the night can tell why it is missing.
    expect(night.notes.filter((n) => n.moment === MOMENT && n.note.includes(NOT_SAID)).map((n) => n.tick)).toEqual([his.tick]);
  });

  test("the lines around it are said on the same ticks as before: nothing else is moved or lost", () => {
    const at = outOfTurn[0].tick;
    // Read before the change, this night began these lines after the knock, on these ticks counted from it, with
    // B10.01 on tick 407 (6.78 s, in his turn, which ran from tick 215 to his call on tick 557). All are of level 1.
    const lines = voices(night.said).filter((s) => s.tick > at && s.tick <= at + 11 * hz).map((s) => [s.lineId, s.level, s.tick - at]);
    expect(lines).toEqual([
      ["A6.70", 1, 44],
      ["A6.45", 1, 134],
      ["A6.43", 1, 227],
      ["A3.07", 1, 317],
      ["B1.07", 1, 569],
      ["A5.01", 1, 659],
    ]);
    // The game went on as it did: his turn started and he moved on the same ticks.
    expect(night.told.filter((h) => h.tick > at && h.tick <= at + 11 * hz && (h.kind === "turn.start" || h.kind === "move")).map((h) => [h.kind, h.who, h.tick - at])).toEqual([
      ["move", "Sal", 116],
      ["turn.start", "Donnie", 116],
      ["move", "Donnie", 215],
      ["turn.start", "You", 215],
      ["move", "You", 557],
    ]);
  });
});

describe("many nights", () => {
  // Read before the change: of these seeds, 7 and 23 began B10.01 in the player's turn.
  const nights = Array.from({ length: 24 }, (_, i) => madeNight(i + 1));

  test("B10.01 never begins once the player's turn has started", () => {
    for (const night of nights) expect(saidInHisTurn(night), `seed ${night.seed}`).toEqual([]);
  });

  test("B10.01 never begins after the pot of its hand has ended, nor in a later hand", () => {
    for (const night of nights) expect(saidAfterItsHand(night), `seed ${night.seed}`).toEqual([]);
    // Seeds 77 and 392, read before the change: begun 7.28 s and 5.92 s after the knock, after the pot had ended.
    for (const seed of [77, 392]) expect(saidAfterItsHand(madeNight(seed)), `seed ${seed}`).toEqual([]);
  });

  test("where it was true it is still said, and at once when nothing is in its way", () => {
    const said = nights.map((night) => voices(night.said).find((s) => s.lineId === LINE)).filter((s): s is Said => !!s);
    expect(said.length).toBeGreaterThan(12);
    expect(said.some((s) => s.tick === s.setOffTick)).toBe(true);
  });

  test("once a night at most, as the script has it", () => {
    for (const night of nights) expect(voices(night.said).filter((s) => s.lineId === LINE).length, `seed ${night.seed}`).toBeLessThanOrEqual(1);
  });
});

describe("on the bench, one happening at a time", () => {
  /** Lets ticks pass until no line is being said and none has begun within talk.betweenCausesSeconds (rule 7). */
  const quiet = (b: Bench) => {
    const calm = () => b.talk.saying().length === 0 && !voices(b.said).some((s) => s.tick > b.tick() - Math.round(config.talk.betweenCausesSeconds * hz));
    for (let i = 0; i < 120 * hz && !calm(); i++) b.run(1 / hz);
    expect(calm(), "the table is quiet").toBe(true);
  };
  /** A hand dealt, Donnie's turn, the table quiet. */
  const donniesTurn = (): Bench => {
    const b = createBench({ seed: 3, memory: secondNightMemory() });
    b.dealHand(1);
    tell(b, "turn.start", { who: "Donnie", toCall: 0 });
    b.settle();
    quiet(b);
    return b;
  };
  const lineOf = (b: Bench, id: string) => voices(b.said).find((s) => s.lineId === id);
  const notes = (b: Bench) => b.talk.takeNotes().filter((n) => n.moment === MOMENT && n.note.includes(NOT_SAID));

  test("with nothing in its way it is said on the tick of the move, as before", () => {
    const b = donniesTurn();
    const at = b.tick();
    tell(b, "move.out_of_turn");
    b.run(1 / hz);
    const line = lineOf(b, LINE) as Said;
    expect(line).toBeTruthy();
    expect([line.setOffTick, line.tick]).toEqual([at, at]);
    expect(notes(b)).toEqual([]);
  });

  test("waiting behind a call when his turn starts, it is not said; his next move out of turn is answered", () => {
    const b = donniesTurn();
    // Donnie bets: his call (level 1) is set off. On the same tick the player moves out of turn.
    tell(b, "move", { who: "Donnie", move: "bet" });
    tell(b, "move.out_of_turn");
    expect(lineOf(b, LINE)).toBeUndefined();
    // The turn is the player's before the call is over.
    tell(b, "turn.start", { who: "You", toCall: 1 });
    b.run(20);
    b.settle();
    expect(lineOf(b, LINE)).toBeUndefined();
    expect(notes(b).length).toBe(1);
    // He calls, it is Vince's turn, and he moves out of turn again: now the line is true, and it is said at once.
    tell(b, "move", { who: "You", move: "call" });
    b.settle();
    tell(b, "turn.start", { who: "Vince", toCall: 1 });
    b.settle();
    quiet(b);
    const at = b.tick();
    tell(b, "move.out_of_turn");
    b.run(1 / hz);
    const line = lineOf(b, LINE) as Said;
    expect(line).toBeTruthy();
    expect([line.setOffTick, line.tick]).toEqual([at, at]);
  });

  test("waiting behind a call while it is still not his turn, it is said after the call, as before", () => {
    const b = donniesTurn();
    tell(b, "move", { who: "Donnie", move: "bet" });
    const at = b.tick();
    tell(b, "move.out_of_turn");
    tell(b, "turn.start", { who: "Vince", toCall: 1 });
    b.run(20);
    b.settle();
    const line = lineOf(b, LINE) as Said;
    expect(line).toBeTruthy();
    expect(line.setOffTick).toBe(at);
    expect(line.tick).toBeGreaterThan(at);
    // It began as a line of level 1 ended, never over one.
    const over = voices(b.said).filter((s) => s !== line && s.level === 1 && s.tick < line.tick && s.endTick > line.tick);
    expect(over).toEqual([]);
    expect(notes(b)).toEqual([]);
  });

  test("waiting when the pot ends, it is not said after it nor in the next hand; a move out of turn in the next hand is answered", () => {
    const b = donniesTurn();
    const from = b.tick();
    // Donnie bets (his call is set off), the player moves out of turn, and the hand is over on the same tick.
    tell(b, "move", { who: "Donnie", move: "bet" });
    tell(b, "move.out_of_turn");
    b.endHand({ winners: ["Donnie"], by: "fold", lastBetBy: "Donnie" });
    tell(b, "hand.start", { hand: 2 });
    b.run(30);
    b.settle();
    expect(lineOf(b, LINE)).toBeUndefined();
    const over = b.talk.takeNotes().filter((n) => n.moment === MOMENT && n.note.includes(HAND_OVER));
    expect(over.map((n) => n.tick)).toEqual([from]);
    // Hand 2: the ante is paid, the cards are dealt, it is Vince's turn, and the player moves out of turn.
    tell(b, "ante.paid");
    tell(b, "shuffle.start");
    tell(b, "deal.done");
    tell(b, "round.start", { round: "before_draw", playerIn: true });
    tell(b, "turn.start", { who: "Vince", toCall: 0 });
    b.settle();
    quiet(b);
    const at = b.tick();
    tell(b, "move.out_of_turn");
    b.run(1 / hz);
    const line = lineOf(b, LINE) as Said;
    expect(line).toBeTruthy();
    expect([line.setOffTick, line.tick]).toEqual([at, at]);
  });

  test("a B10.01 that has begun is said to its end when his turn starts in the middle of it", () => {
    const b = donniesTurn();
    tell(b, "move.out_of_turn");
    b.run(4 / hz);
    const line = lineOf(b, LINE) as Said;
    expect(line).toBeTruthy();
    expect(b.tick()).toBeLessThan(line.endTick);
    tell(b, "turn.start", { who: "You", toCall: 0 });
    b.run(20);
    b.settle();
    expect(b.said.filter((s) => s.what === "stop" && s.lineId === LINE)).toEqual([]);
    expect(notes(b)).toEqual([]);
  });
});
