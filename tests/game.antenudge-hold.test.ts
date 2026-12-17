// THE ANTE'S NUDGE AND A PLAYER WHO IS ALREADY PAYING (the lead's B10269, Dec 17, 2026; a private trial).
//
// The game counts the ante's nudges from the tick the turn to pay comes to the player (game.anteNudgeSeconds) and
// tells each as nudge_due; the reminder line and Sal's knock hang on that one word. Two things, in src/game/night.ts:
//   A. The ante's nudge is told after the tick's own moves have been tried: an ante taken on the very tick the wait
//      runs out is not nudged.
//   B. A stack of his that already lies past his line, let go, waiting out the reader's commit time
//      (`world.hands.reading`, handed to `Night.step` by src/game/system.ts), holds the nudge: once for a nudge, and
//      never past the commit tick the reader named on the tick the wait ran out.
// THE BARS, by ticks. No tick is written down here: each is read from an idle night of the same seed.
//   1. An idle player is nudged on the same ticks as before, with a reading or without one that would pay.
//   2. No hold without end: a reading that slides on every tick delays each nudge by the commit time exactly.
//   3. Nothing in a reading pays an ante or tells the game a move: only a committed move does.
//   4. A reading that is stale, not whole or no ante holds nothing. A hold never begins after its nudge was told.
//   5. A stack taken back, and a push refused at its commit, are nudged on that same tick.
//   6. Leaving the table is no payment, and nothing is told after it.
//   7. No hold of one ante is carried to the next ante, and the nudges of his turn keep their own ticks.
//   8. The nudges of a turn are told where they were: before that tick's moves.
import { describe, expect, it } from "vitest";
import type { GameEvent } from "../src/game/events";
import type { PlayerInput } from "../src/game/game";
import { createNight, type Night, type PendingRead } from "../src/game/night";
import { gameNumbers, ticksOf } from "../src/game/numbers";

const n = gameNumbers();
const COMMIT = ticksOf(n, n.commitSeconds);
const SEEDS = [93, 1987, 7];
const ante: PlayerInput = { do: "push_stacks", stacks: n.anteStacks };
const knock: PlayerInput = { do: "knock" };
const leave: PlayerInput = { do: "leave" };

interface Tick { given?: readonly PlayerInput[]; reading?: readonly PendingRead[] }
interface Played { night: Night; turn: number; events: GameEvent[]; due: number[]; paid: number; refused: number[] }
/**
 * One night with nobody playing for the player, to the end of its first ante (the second ante call, the night's
 * end, or `more` ticks after the turn to pay came). `plan` gives each tick's committed moves and what the reader holds.
 */
const play = (seed: number, plan: (tick: number, turn: number) => Tick = () => ({}), more = 1400): Played => {
  const night = createNight({ seed, player: null });
  let turn = -1;
  for (let i = 0; i < 200000 && !night.over; i++) {
    const p = night.pending();
    if (turn < 0 && p?.actor === "You" && p.what === "ante") turn = night.tick;
    const t = night.tick;
    const { given, reading } = turn >= 0 ? plan(t, turn) : {};
    night.step(given, reading);
    if (night.events.filter((e) => e.kind === "ante_called").length > 1) break;
    if (turn >= 0 && t > turn + more) break;
  }
  const second = night.events.findIndex((e, i) => e.kind === "ante_called" && night.events.slice(0, i).some((b) => b.kind === "ante_called"));
  const events = second < 0 ? [...night.events] : night.events.slice(0, second);
  return {
    night,
    turn,
    events,
    due: events.filter((e) => e.kind === "nudge_due" && e.about === "ante").map((e) => e.tick),
    paid: events.find((e) => e.kind === "ante_paid" && e.seat === "You")?.tick ?? -1,
    refused: events.filter((e) => e.kind === "move_refused").map((e) => e.tick),
  };
};
const still = (since: number, stacks = n.anteStacks): PendingRead => ({ sinceTick: since, commitTick: since + COMMIT, input: { do: "push_stacks", stacks } });
/** The events with the line_said rows left out (the night has no hook here: there are none) and as text. */
const text = (events: readonly GameEvent[]) => events.map((e) => JSON.stringify(e));

describe.each(SEEDS)("the ante's nudge and a player who is already paying, seed %i", (seed) => {
  const idle = play(seed);
  const [d1, d2] = idle.due;

  it("an idle player: two nudges, the config's own seconds after the turn came, never paid, no hold", () => {
    expect(idle.due.length).toBe(n.anteNudgeSeconds.length);
    expect(idle.due.length).toBe(2);
    expect(d2 - d1).toBe(ticksOf(n, n.anteNudgeSeconds[1]) - ticksOf(n, n.anteNudgeSeconds[0]));
    expect(idle.paid).toBe(-1);
    expect(idle.night.lastNudgeHold).toBeNull();
    // told nothing of the reader, and told an empty list on every tick: the same night
    expect(text(play(seed, () => ({ reading: [] })).events)).toEqual(text(idle.events));
  });

  it("A: an ante committed on the very tick the wait runs out is taken and not nudged; one tick later it is nudged first", () => {
    const on = play(seed, (t) => (t === d1 ? { given: [ante] } : {}));
    expect(on.paid).toBe(d1);
    expect(on.due).toEqual([]);
    const after = play(seed, (t) => (t === d1 + 1 ? { given: [ante] } : {}));
    expect(after.due).toEqual([d1]);
    expect(after.paid).toBe(d1 + 1);
    const before = play(seed, (t) => (t === d1 - 1 ? { given: [ante] } : {}));
    expect(before.due).toEqual([]);
    expect(before.paid).toBe(d1 - 1);
    // the second nudge the same
    const on2 = play(seed, (t) => (t === d2 ? { given: [ante] } : {}));
    expect(on2.due).toEqual([d1]);
    expect(on2.paid).toBe(d2);
  });

  it("A: a move that is refused on that tick does not stop the nudge: he is refused and nudged on the same tick", () => {
    const r = play(seed, (t) => (t === d1 ? { given: [knock] } : {}));
    expect(r.refused).toEqual([d1]);
    expect(r.due).toEqual([d1, d2]);
    expect(r.paid).toBe(-1);
  });

  it("B: a stack let go before the wait runs out, still in reading: no nudge, and the ante is taken on the reader's commit tick", () => {
    for (const early of [1, 30, COMMIT - 1]) {
      const since = d1 - early;
      const r = play(seed, (t) => (t >= since && t < since + COMMIT ? { reading: [still(since)] } : t === since + COMMIT ? { given: [ante] } : {}));
      expect(r.due, `let go ${early} ticks before`).toEqual([]);
      expect(r.paid).toBe(since + COMMIT);
      expect(r.night.lastNudgeHold).toEqual({ hand: 1, which: 1, dueTick: d1, untilTick: since + COMMIT, endTick: since + COMMIT, ended: "wait_over" });
      // The same ante committed on the same tick with no reading at all: the one difference is the nudge.
      const bare = play(seed, (t) => (t === since + COMMIT ? { given: [ante] } : {}));
      expect(bare.due).toEqual([d1]);
      expect(text(r.events)).toEqual(text(bare.events.filter((e) => e.kind !== "nudge_due")));
    }
  });

  it("B: no hold without end. A reading that slides on every tick delays each nudge by the commit time exactly, and pays nothing", () => {
    const r = play(seed, (t) => ({ reading: [{ sinceTick: t, commitTick: t + COMMIT, input: ante }] }));
    expect(r.due).toEqual([d1 + COMMIT, d2 + COMMIT]);
    expect(r.paid).toBe(-1);
    expect(r.night.lastNudgeHold).toEqual({ hand: 1, which: 2, dueTick: d2, untilTick: d2 + COMMIT, endTick: d2 + COMMIT, ended: "time_ran_out" });
    // but for the two ticks, the idle night
    const moved = (e: GameEvent) => (e.kind === "nudge_due" ? { ...e, tick: e.tick - COMMIT } : e);
    expect(text(r.events.map(moved))).toEqual(text(idle.events));
  });

  it("B: a stack taken back is nudged on the tick the reader lets it go; the second nudge keeps its own tick", () => {
    const r = play(seed, (t) => (t >= d1 - 30 && t < d1 + 10 ? { reading: [still(d1 - 30)] } : {}));
    expect(r.due).toEqual([d1 + 10, d2]);
    expect(r.paid).toBe(-1);
    expect(r.night.lastNudgeHold?.ended).toBe("not_pending");
  });

  it("B: a push that is refused at its commit is nudged on that same tick", () => {
    const since = d1 - 30;
    const r = play(seed, (t) => (t >= since && t < since + COMMIT ? { reading: [still(since)] } : t === since + COMMIT ? { given: [knock] } : {}));
    expect(r.refused).toEqual([since + COMMIT]);
    expect(r.due).toEqual([since + COMMIT, d2]);
    expect(r.paid).toBe(-1);
  });

  it("B: stale readings, readings that are not whole and readings that are no ante hold nothing and pay nothing: the idle night, event for event", () => {
    const rows: [string, (t: number) => unknown][] = [
      ["a commit tick long past", () => [{ sinceTick: 1, commitTick: 2, input: ante }]],
      ["a commit on this very tick", (t) => [{ sinceTick: t - COMMIT, commitTick: t, input: ante }]],
      ["let go in ticks to come", (t) => [{ sinceTick: t + 5, commitTick: t + 5 + COMMIT, input: ante }]],
      ["a commit further off than one commit time", (t) => [{ sinceTick: t, commitTick: t + COMMIT + 1, input: ante }]],
      ["cards past the line", (t) => [{ sinceTick: t - 1, commitTick: t + 20, input: { do: "cards_past_line", cards: [] } }]],
      ["a knock", (t) => [{ sinceTick: t - 1, commitTick: t + 20, input: knock }]],
      ["leaving", (t) => [{ sinceTick: t - 1, commitTick: t + 20, input: leave }]],
      ["pushes of 0, of half a stack and of -1", (t) => [0, 0.5, -1].map((stacks) => ({ sinceTick: t - 1, commitTick: t + 20, input: { do: "push_stacks", stacks } }))],
      ["a push with no count", (t) => [{ sinceTick: t - 1, commitTick: t + 20, input: { do: "push_stacks" } }]],
      ["nothing where a reading should be", () => [null, undefined, {}, 7, "push"]],
      ["no move", (t) => [{ sinceTick: t - 1, commitTick: t + 20 }]],
      ["ticks that are no numbers", () => [{ sinceTick: NaN, commitTick: NaN, input: ante }, { sinceTick: "1", commitTick: "2", input: ante }]],
      ["ticks with a fraction", (t) => [{ sinceTick: t - 0.5, commitTick: t + 9.5, input: ante }]],
      ["a reading that is no list", () => "push"],
    ];
    for (const [name, reading] of rows) {
      const r = play(seed, (t) => ({ reading: reading(t) as PendingRead[] }));
      expect(text(r.events), name).toEqual(text(idle.events));
      expect(r.night.lastNudgeHold, name).toBeNull();
    }
  });

  it("B: a hold never begins after its nudge was told, and the second nudge is held in its own right", () => {
    const late = d1 + 5;
    const r = play(seed, (t) => (t >= late && t < late + COMMIT ? { reading: [still(late)] } : t === late + COMMIT ? { given: [ante] } : {}));
    expect(r.due).toEqual([d1]);
    expect(r.paid).toBe(late + COMMIT);
    expect(r.night.lastNudgeHold).toBeNull();
    const since = d2 - 10;
    const two = play(seed, (t) => (t >= since && t < since + COMMIT ? { reading: [still(since)] } : t === since + COMMIT ? { given: [ante] } : {}));
    expect(two.due).toEqual([d1]);
    expect(two.paid).toBe(since + COMMIT);
    expect(two.night.lastNudgeHold).toEqual({ hand: 1, which: 2, dueTick: d2, untilTick: since + COMMIT, endTick: since + COMMIT, ended: "wait_over" });
  });

  it("leaving the table is no payment: on the due tick and inside a hold, no ante of his is paid and nothing is told after it", () => {
    const on = play(seed, (t) => (t === d1 ? { given: [leave] } : {}));
    const inHold = play(seed, (t) => (t >= d1 - 30 && t < d1 - 30 + COMMIT ? { reading: [still(d1 - 30)], given: t === d1 + 10 ? [leave] : [] } : {}));
    for (const [r, left] of [[on, d1], [inHold, d1 + 10]] as const) {
      expect(r.paid).toBe(-1);
      expect(r.events.some((e) => e.kind === "ante_paid" && e.seat === "You")).toBe(false);
      expect(r.events.find((e) => e.kind === "player_left")?.tick).toBe(left);
      expect(r.due).toEqual([]);
      expect(r.events.filter((e) => e.kind === "nudge_due" && e.tick >= left)).toEqual([]);
      expect(r.night.over).toBe(true);
    }
    expect(inHold.night.lastNudgeHold).toEqual({ hand: 1, which: 1, dueTick: d1, untilTick: d1 - 30 + COMMIT, endTick: d1 + 10, ended: "wait_over" });
  });
});

describe("a hold ends with its own ante, and his turn's nudges keep their ticks", () => {
  /** A night whose player pays each ante by a stack held `COMMIT` ticks in reading, and never moves on his turn. */
  const twoHands = (seed: number, heldReading: boolean, staleAfter: boolean) => {
    const night = createNight({ seed, player: null });
    const hands: { hand: number; turn: number; paid: number; due: number[]; holdAtPay: unknown }[] = [];
    let cur: (typeof hands)[number] | null = null;
    let since = -1;
    let stale: PendingRead | null = null;
    let from = 0;
    let turnNudges: number[] = [];
    let turnCame = -1;
    for (let i = 0; i < 400000 && !night.over && hands.length < 3; i++) {
      const p = night.pending();
      const t = night.tick;
      let given: PlayerInput[] = [];
      let reading: PendingRead[] = [];
      if (p?.actor === "You" && p.what === "ante") {
        if (!cur) { cur = { hand: night.game.view().handNumber, turn: t, paid: -1, due: [], holdAtPay: null }; since = -1; }
        if (cur.hand === 1) {
          // hand 1: the stack is let go 20 ticks before the first nudge is due
          const due1 = cur.turn + ticksOf(n, n.anteNudgeSeconds[0]);
          if (since < 0 && t >= due1 - 20) since = t;
          if (since >= 0 && t < since + COMMIT && heldReading) reading = [still(since)];
          if (since >= 0 && t === since + COMMIT) { given = [ante]; stale = still(since); }
        } else if (staleAfter && stale) reading = [stale];
        // hand 2: he is idle (the reading of hand 1 is handed in again on every tick where staleAfter)
      } else if (p?.actor === "You" && p.what === "turn") {
        if (turnCame < 0) turnCame = t;
        if (turnNudges.length >= 1) given = [{ do: "cards_past_line", cards: [] }];
      }
      night.step(given, reading);
      for (const e of night.events.slice(from)) {
        if (cur && e.kind === "nudge_due" && e.about === "ante") cur.due.push(e.tick);
        if (cur && e.kind === "ante_paid" && e.seat === "You") { cur.paid = e.tick; cur.holdAtPay = night.lastNudgeHold ? { ...night.lastNudgeHold } : null; }
        if (e.kind === "nudge_due" && e.about === "turn") turnNudges.push(e.tick);
        if (e.kind === "hand_started" && cur) { hands.push(cur); cur = null; }
      }
      from = night.events.length;
      if (cur && cur.hand === 2 && cur.due.length === 2) { hands.push(cur); break; }
    }
    return { hands, turnNudges, turnCame, events: [...night.events], last: night.lastNudgeHold };
  };

  it.each([93, 1987])("seed %i: hand 1's ante is held and paid; hand 2's idle ante is nudged on its own ticks though hand 1's reading is still handed in", (seed) => {
    const held = twoHands(seed, true, true);
    const bare = twoHands(seed, false, false);
    expect(held.hands[0].due).toEqual([]);
    expect(bare.hands[0].due.length).toBe(1);
    expect(held.hands[0].paid).toBe(bare.hands[0].paid);
    expect((held.hands[0].holdAtPay as { ended: string }).ended).toBe("wait_over");
    // his turn in hand 1: the first nudge of the turn on the config's own tick after the turn came, in both nights
    expect(held.turnCame).toBeGreaterThan(held.hands[0].paid);
    expect(held.turnCame).toBe(bare.turnCame);
    expect(held.turnNudges.length).toBeGreaterThan(0);
    expect(held.turnNudges).toEqual(bare.turnNudges);
    expect(held.turnNudges[0]).toBe(held.turnCame + ticksOf(n, n.turnNudgeSeconds[0]) - 1);
    console.log(`MEASURED seed ${seed}: hand 1 paid ${held.hands[0].paid} (held from ${(held.hands[0].holdAtPay as { dueTick: number }).dueTick}); his turn came ${held.turnCame}, its nudges ${held.turnNudges.join(", ")}; hand 2 turn to pay ${held.hands.find((h) => h.hand === 2)?.turn}, nudged ${held.hands.find((h) => h.hand === 2)?.due.join(", ")}`);
    // hand 2: an idle player, nudged on the config's two times after his turn to pay came, hold or no hold before
    const two = held.hands.find((h) => h.hand === 2);
    expect(two, "the night reached a second ante").toBeDefined();
    expect(two!.due).toEqual(n.anteNudgeSeconds.map((s) => two!.turn + ticksOf(n, s) - 1));
    // the hold of hand 1 is still the last one: hand 2 began none
    expect(held.last).toMatchObject({ hand: 1, ended: "wait_over" });
    // and but for hand 1's nudge the two nights are one night
    expect(text(held.events)).toEqual(text(bare.events.filter((e) => !(e.kind === "nudge_due" && e.about === "ante" && e.hand === 1))));
  });

  it("the nudges of a turn are told where they were: a move committed on the tick a turn's wait runs out is nudged first", () => {
    const night = createNight({ seed: 93, player: null });
    let turnDue = -1;
    let from = 0;
    const seen: string[] = [];
    for (let i = 0; i < 400000 && !night.over && seen.length === 0; i++) {
      const p = night.pending();
      const t = night.tick;
      let given: PlayerInput[] = [];
      if (p?.actor === "You" && p.what === "ante") given = [ante];
      else if (p?.actor === "You" && p.what === "turn") {
        if (turnDue < 0) turnDue = night.nextNudgeTick ?? -1;
        if (t === turnDue) given = [{ do: "cards_past_line", cards: [] }];
      }
      night.step(given);
      for (const e of night.events.slice(from)) if (turnDue >= 0 && e.tick === turnDue && (e.kind === "nudge_due" || (e.kind === "move" && e.seat === "You"))) seen.push(e.kind);
      from = night.events.length;
    }
    expect(turnDue).toBeGreaterThan(0);
    expect(seen).toEqual(["nudge_due", "move"]);
  });
});
