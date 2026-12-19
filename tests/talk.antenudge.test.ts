// The ante nudge is not said to a player the game is not waiting on yet (the lead's B8919 and B8932,
// Dec 16, 2026).
//
// What was found. The game waits on the player's ante only when the three men have paid theirs (src/game/game.ts,
// nextAnte; see the correction below). The talk's two nudges (A1.m02, A1.m03) counted game.anteNudgeSeconds from the end of the ante call and
// knew only "the player has not paid". On night.later, seed 93, with a glass, a beer and the dice bought on ticks 30
// to 32, Sal answered the orders while his own ante was due, so his ante waited behind his lines (a man does not
// move while he is saying a line), both nudges came due and were said, and the player's own try to pay on tick 850
// was refused by the game ("not_now") while Sal was asking him for it (that try was no move of the game: see the
// correction below).
//
// What is changed. The adapter tells the talk each man's ante (ante.man) and that the men pay first (hand.start,
// menFirst). A nudge that comes due while a man still owes is not raised; on the tick the last man pays, the two
// nudges are counted again from that tick with the same config numbers. A nudge that has not come due when the
// last man pays keeps its time, so a night where the men pay in time is said as it always was. No word, no level,
// no number and no row is changed, and nothing is armed for a player who has already paid.
//
// One clock (B10230). The 6 and the 15 seconds of
// game.anteNudgeSeconds count from the tick the turn to pay comes to the player, for the words and for the game
// alike. The game already counted so (src/game/night.ts, nudge_due; Sal's knock hangs on it). The talk counted from
// the end of the ante call, and so ran ahead of the game by the ticks the men took to pay. Now the adapter passes
// the game's nudge_due for the ante on as ante.nudge, hand.start says so (nudgesTold), and in such a hand the talk
// arms no timer of its own. The bench rows that tell nothing of the game's nudges are as they were: a feeder with
// no game (the bench, a night on paper) has no other clock than the talk's.
//
// A correction (the lead's 2204, Dec 17, 2026). "The game cannot take the player's ante before the men have paid"
// was read from the refusal on tick 850 above. That press was {do:"ante"}, which is no move the game knows: in the
// ante the game takes push_stacks alone and refuses any other name with "not_now", whoever owes (src/game/game.ts,
// stage "ante"). MEASURED with the move it knows, same night, same tick: the game takes the player's ante on tick
// 850 while Sal still owes. So the turn coming to the player is where the game begins to wait for him, not the
// first tick he can pay on; the second seed-93 test below holds that.
import { describe, expect, test, vi } from "vitest";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import type { GameEvent, TableView as GameView } from "../src/game/events";
import { readTheList } from "../src/sound/testing/listread";
import { talkForANight, toHappenings } from "../src/talk/adapter";
import { createBench, secondNightMemory, type Bench } from "../src/talk/bench";
import type { Happening, Man, Said } from "../src/talk/facts";
import { madeNight, type MadeNight } from "../src/talk/madeplay";

const hz = config.clock.tickHz;
const [FIRST, SECOND] = config.game.anteNudgeSeconds.map((s) => Math.round(s * hz));
const NUDGES = ["A1.m02", "A1.m03"];
const HELD = "so the game is not waiting on the player yet";
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const nudges = (said: Said[]) => voices(said).filter((s) => NUDGES.includes(s.moment));
const tell = (b: Bench, kind: string, fields: Partial<Happening> = {}) => b.tell(kind as Happening["kind"], fields);
const runTo = (b: Bench, tick: number) => b.run((tick - b.tick()) / hz);

/** The ante call of a hand is told and begins (within two seconds): the tick it ends on. */
const callOf = (b: Bench, hand: number, menFirst: boolean, nudgesTold = false): number => {
  const from = b.said.length;
  tell(b, "hand.start", { hand, ...(menFirst ? { menFirst } : {}), ...(nudgesTold ? { nudgesTold } : {}) });
  const limit = b.tick() + 2 * hz;
  let call: Said | undefined;
  while (!(call = voices(b.said.slice(from)).find((s) => s.moment === "A1.m01")) && b.tick() < limit) b.run(1 / hz);
  if (!call) throw new Error("the ante call did not begin within two seconds of hand.start");
  return call.endTick as number;
};
/** A later night's bench with the ante of hand 1 called: the tick the call ends on, which the nudges count from. */
const called = (menFirst: boolean, hand = 1) => {
  const b = createBench({ seed: 5, memory: secondNightMemory() });
  return { b, callEnd: callOf(b, hand, menFirst) };
};
const pays = (b: Bench, man: Man) => tell(b, "ante.man", { who: man });
/** As the game does it: the ante of a hand called, the game tells the nudges itself, and the men pay 0, 30 and 60 ticks after the call's end. */
const calledByGame = (b = createBench({ seed: 5, memory: secondNightMemory() }), hand = 1) => {
  const callEnd = callOf(b, hand, true, true);
  runTo(b, callEnd);
  pays(b, "Donnie");
  runTo(b, callEnd + 30);
  pays(b, "Vince");
  runTo(b, callEnd + 60);
  pays(b, "Sal");
  return { b, callEnd, turn: callEnd + 60 };
};
/** The game's word that its own wait on the player's ante has come due. */
const due = (b: Bench, count: number) => tell(b, "ante.nudge", { count });
const notesOf = (b: Bench) => b.talk.takeNotes().map((n) => n.note);

describe("the bench: what the talk does with what it is told", () => {
  // As it always was: nothing says that the men pay first, and the nudges count from the call's end.
  const old = called(false);
  old.b.run(30);
  const oldNudges = nudges(old.b.said);

  test("told nothing of the men, the two nudges are said as before, counted from the end of the call", () => {
    expect(oldNudges.map((s) => s.moment)).toEqual(NUDGES);
    expect(oldNudges[0].setOffTick).toBe(old.callEnd + FIRST);
    expect(oldNudges[1].setOffTick).toBe(old.callEnd + SECOND);
  });

  test("the men pay before the first nudge comes due: every line is said on the same tick as before", () => {
    const { b, callEnd } = called(true);
    expect(callEnd).toBe(old.callEnd);
    runTo(b, callEnd + 10);
    pays(b, "Donnie");
    runTo(b, callEnd + 100);
    pays(b, "Vince");
    // One tick before the first nudge comes due.
    runTo(b, callEnd + FIRST - 1);
    pays(b, "Sal");
    b.run(30 - (b.tick() - old.callEnd + (old.callEnd - callEnd)) / hz);
    expect(JSON.stringify(voices(b.said))).toBe(JSON.stringify(voices(old.b.said)));
    expect(b.talk.takeNotes().some((n) => n.note.includes(HELD))).toBe(false);
  });

  test("Sal still owes when the first nudge comes due: it is not said; when he pays, both are counted again from that tick", () => {
    const { b, callEnd } = called(true);
    pays(b, "Donnie");
    pays(b, "Vince");
    const paid = callEnd + FIRST + 200; // after the first came due, before the second
    runTo(b, paid);
    expect(nudges(b.said)).toEqual([]);
    const notes = b.talk.takeNotes().filter((n) => n.note.includes(HELD));
    expect(notes.map((n) => [n.moment, n.tick])).toEqual([["A1.m02", callEnd + FIRST]]);
    expect(notes[0].note).toContain("Sal still owes the ante");
    pays(b, "Sal");
    b.run(30);
    const now = nudges(b.said);
    expect(now.map((s) => s.moment)).toEqual(NUDGES);
    expect(now[0].setOffTick).toBe(paid + FIRST);
    expect(now[1].setOffTick).toBe(paid + SECOND);
    // The same wait between the count's start and the words as in the night told nothing.
    expect(now[0].tick - paid).toBe(oldNudges[0].tick - old.callEnd);
    expect(now[1].tick - paid).toBe(oldNudges[1].tick - old.callEnd);
  });

  test("Sal pays after both came due (the night of seed 93): neither is said before, both are counted from his ante", () => {
    const { b, callEnd } = called(true);
    pays(b, "Donnie");
    pays(b, "Vince");
    const paid = callEnd + SECOND + 155;
    runTo(b, paid);
    expect(nudges(b.said)).toEqual([]);
    expect(b.talk.takeNotes().filter((n) => n.note.includes(HELD)).map((n) => n.moment)).toEqual(NUDGES);
    pays(b, "Sal");
    runTo(b, paid + FIRST - 1);
    expect(nudges(b.said)).toEqual([]);
    b.run(30);
    expect(nudges(b.said).map((s) => [s.moment, s.setOffTick])).toEqual([
      ["A1.m02", paid + FIRST],
      ["A1.m03", paid + SECOND],
    ]);
  });

  test("the player pays once he can: no nudge is said at all", () => {
    const { b, callEnd } = called(true);
    pays(b, "Donnie");
    pays(b, "Vince");
    runTo(b, callEnd + SECOND + 155);
    pays(b, "Sal");
    b.run(2.9);
    tell(b, "ante.paid");
    b.run(40);
    expect(nudges(b.said)).toEqual([]);
  });

  test("a player who has already paid is never nudged, whenever the last man pays", () => {
    const { b, callEnd } = called(true);
    pays(b, "Donnie");
    pays(b, "Vince");
    runTo(b, callEnd + FIRST + 30); // the first nudge is held
    tell(b, "ante.paid");
    b.run(1);
    pays(b, "Sal");
    b.run(40);
    expect(nudges(b.said)).toEqual([]);
  });

  test("a new ante call starts clean: nothing held in the hand before is said in the next", () => {
    const { b, callEnd } = called(true);
    pays(b, "Donnie");
    runTo(b, callEnd + SECOND + 10); // both held; Vince and Sal never pay in this hand
    expect(nudges(b.said)).toEqual([]);
    const end2 = callOf(b, 2, true);
    // The hand before's last two men are told now: they are this hand's, and the third still owes.
    pays(b, "Vince");
    pays(b, "Sal");
    runTo(b, end2 + FIRST + 5);
    expect(nudges(b.said)).toEqual([]);
    pays(b, "Donnie");
    b.run(30);
    const now = nudges(b.said);
    expect(now.map((s) => [s.moment, s.setOffTick])).toEqual([
      ["A1.m02", end2 + FIRST + 5 + FIRST],
      ["A1.m03", end2 + FIRST + 5 + SECOND],
    ]);
  });

  test("a hand that is told nothing of the men after one that was: the nudges are said at their old times", () => {
    const { b, callEnd } = called(true);
    pays(b, "Donnie");
    runTo(b, callEnd + FIRST + 10);
    const end2 = callOf(b, 2, false);
    b.run(30);
    expect(nudges(b.said).map((s) => [s.moment, s.setOffTick])).toEqual([
      ["A1.m02", end2 + FIRST],
      ["A1.m03", end2 + SECOND],
    ]);
  });

  test("the shuffle ends it: a nudge held to the shuffle is not said after it, and the hand for the keys has none", () => {
    const { b, callEnd } = called(true);
    pays(b, "Donnie");
    pays(b, "Vince");
    runTo(b, callEnd + FIRST + 10);
    tell(b, "shuffle.start");
    pays(b, "Sal");
    b.run(40);
    expect(nudges(b.said)).toEqual([]);

    const keys = createBench({ seed: 5, memory: secondNightMemory() });
    tell(keys, "hand.start", { hand: 1, keysHand: true, menFirst: true });
    keys.run(5);
    for (const man of ["Donnie", "Vince", "Sal"] as Man[]) pays(keys, man);
    keys.run(40);
    expect(nudges(keys.said)).toEqual([]);
  });

  test("the same things told twice give the same talk, byte for byte", () => {
    const run = () => {
      const { b, callEnd } = called(true);
      pays(b, "Donnie");
      pays(b, "Vince");
      runTo(b, callEnd + SECOND + 155);
      pays(b, "Sal");
      b.run(30);
      return JSON.stringify([b.said, b.talk.takeNotes()]);
    };
    expect(run()).toBe(run());
  });
});

describe("one clock: the game tells the nudges (hand.start with nudgesTold, then ante.nudge)", () => {
  test("the talk arms no timer of its own: with no word from the game nothing is said, where the old clock said both", () => {
    const { b } = calledByGame();
    b.run(40);
    expect(nudges(b.said)).toEqual([]);
    // The control: the same hand told nothing of the game's nudges is still counted by the talk, from the call's end.
    const old = createBench({ seed: 5, memory: secondNightMemory() });
    const callEnd = callOf(old, 1, true);
    for (const [man, after] of [["Donnie", 0], ["Vince", 30], ["Sal", 60]] as [Man, number][]) {
      runTo(old, callEnd + after);
      pays(old, man);
    }
    old.run(40);
    expect(nudges(old.said).map((s) => [s.moment, s.setOffTick])).toEqual([["A1.m02", callEnd + FIRST], ["A1.m03", callEnd + SECOND]]);
  });

  test("each is said on the game's word, on its tick: the seconds count from the turn coming to the player, not from the call", () => {
    const { b, callEnd, turn } = calledByGame();
    runTo(b, turn + FIRST - 1);
    expect(nudges(b.said)).toEqual([]);
    runTo(b, turn + FIRST);
    due(b, 1);
    runTo(b, turn + SECOND);
    due(b, 2);
    b.run(10);
    expect(nudges(b.said).map((s) => [s.moment, s.lineId, s.setOffTick, s.tick])).toEqual([
      ["A1.m02", "A1.10", turn + FIRST, turn + FIRST],
      ["A1.m03", "A1.11", turn + SECOND, turn + SECOND],
    ]);
    // The old clock came due before the game's by just the ticks the men took to pay.
    expect(turn + FIRST - (callEnd + FIRST)).toBe(60);
    expect(nudges(b.said).every((s) => s.level === 1 && s.lands === "starts it")).toBe(true);
  });

  test("a count told a second time in a hand (the game's wait began again) is not said again", () => {
    const { b, turn } = calledByGame();
    runTo(b, turn + FIRST);
    due(b, 1);
    runTo(b, turn + FIRST + 200);
    due(b, 1);
    runTo(b, turn + SECOND);
    due(b, 2);
    b.run(1);
    due(b, 2);
    b.run(30);
    expect(nudges(b.said).map((s) => s.moment)).toEqual(NUDGES);
    expect(notesOf(b).filter((n) => n.includes("a second time in this hand")).length).toBe(2);
  });

  test("the player has paid: the game's word, if it still comes, says nothing; a nudge is never said after the shuffle or the night's end", () => {
    const paid = calledByGame();
    tell(paid.b, "ante.paid");
    runTo(paid.b, paid.turn + FIRST);
    due(paid.b, 1);
    due(paid.b, 2);
    paid.b.run(30);
    expect(nudges(paid.b.said)).toEqual([]);

    const shuffled = calledByGame();
    tell(shuffled.b, "shuffle.start");
    runTo(shuffled.b, shuffled.turn + FIRST);
    due(shuffled.b, 1);
    shuffled.b.run(30);
    expect(nudges(shuffled.b.said)).toEqual([]);

    const over = calledByGame();
    tell(over.b, "night.end");
    runTo(over.b, over.turn + FIRST);
    due(over.b, 1);
    over.b.run(30);
    expect(nudges(over.b.said)).toEqual([]);
  });

  test("told while a man still owes (the game does not, the talk still guards it): not said then, and said when told again after he has paid", () => {
    const b = createBench({ seed: 5, memory: secondNightMemory() });
    const callEnd = callOf(b, 1, true, true);
    pays(b, "Donnie");
    pays(b, "Vince");
    runTo(b, callEnd + FIRST);
    due(b, 1);
    b.run(5);
    expect(nudges(b.said)).toEqual([]);
    expect(notesOf(b).filter((n) => n.includes(HELD)).length).toBe(1);
    pays(b, "Sal");
    b.run(20); // well past both of the old clock's times: nothing is counted again by the talk
    expect(nudges(b.said)).toEqual([]);
    const at = b.tick();
    due(b, 1);
    b.run(5);
    expect(nudges(b.said).map((s) => [s.moment, s.setOffTick])).toEqual([["A1.m02", at]]);
  });

  test("a new ante call starts clean: the first nudge of the next hand is said again, once", () => {
    const { b, turn } = calledByGame();
    runTo(b, turn + FIRST);
    due(b, 1);
    b.run(5);
    tell(b, "ante.paid");
    b.run(5);
    const next = calledByGame(b, 2);
    runTo(b, next.turn + FIRST);
    due(b, 1);
    due(b, 1);
    b.run(10);
    expect(nudges(b.said).map((s) => [s.moment, s.setOffTick])).toEqual([["A1.m02", turn + FIRST], ["A1.m02", next.turn + FIRST]]);
  });

  test("the game's word in a hand that did not say nudgesTold starts nothing: the talk's own clock says each once, at its old time", () => {
    const { b, callEnd } = called(false);
    runTo(b, callEnd + 100);
    due(b, 1);
    due(b, 2);
    b.run(30);
    expect(nudges(b.said).map((s) => [s.moment, s.setOffTick])).toEqual([["A1.m02", callEnd + FIRST], ["A1.m03", callEnd + SECOND]]);
    expect(notesOf(b).filter((n) => n.includes("did not say nudgesTold")).length).toBe(2);
  });

  test("a count the config does not hold starts nothing, and the hand for the keys has no nudge", () => {
    const { b, turn } = calledByGame();
    runTo(b, turn + FIRST);
    for (const count of [0, 3, 1.5]) due(b, count);
    b.run(30);
    expect(nudges(b.said)).toEqual([]);
    expect(notesOf(b).filter((n) => n.includes("game.anteNudgeSeconds has 2 times")).length).toBe(3);

    const keys = createBench({ seed: 5, memory: secondNightMemory() });
    tell(keys, "hand.start", { hand: 1, keysHand: true, menFirst: true, nudgesTold: true });
    keys.run(5);
    for (const man of ["Donnie", "Vince", "Sal"] as Man[]) pays(keys, man);
    due(keys, 1);
    due(keys, 2);
    keys.run(40);
    expect(nudges(keys.said)).toEqual([]);
  });

  test("the same things told twice give the same talk, byte for byte", () => {
    const run = () => {
      const { b, turn } = calledByGame();
      runTo(b, turn + FIRST);
      due(b, 1);
      due(b, 1);
      runTo(b, turn + SECOND);
      due(b, 2);
      b.run(30);
      return JSON.stringify([b.said, b.talk.takeNotes()]);
    };
    expect(run()).toBe(run());
  });
});

describe("the join with the game's events (src/talk/adapter.ts)", () => {
  const seat = () => ({ inHand: true, strength: null, bluffing: false, handKind: null });
  const view = { turn: null, stillIn: ["Donnie", "You", "Vince", "Sal"], seats: { Sal: seat(), Vince: seat(), Donnie: seat(), You: seat() } } as unknown as GameView;
  const ev = (tick: number, kind: string, fields: Record<string, unknown> = {}) => ({ tick, hand: 1, kind, ...fields }) as unknown as GameEvent;

  test("the game reports both ante and turn reminders, including draws and shows for the keys", () => {
    const cfg = { stackValue: 10 };
    expect(toHappenings(ev(9, "nudge_due", { about: "ante", which: 1, seconds: 6 }), view, cfg)).toEqual([{ kind: "ante.nudge", count: 1 }]);
    expect(toHappenings(ev(9, "nudge_due", { about: "ante", which: 2, seconds: 15 }), view, cfg)).toEqual([{ kind: "ante.nudge", count: 2 }]);
    for (const about of ["turn", "draw", "show"]) expect(toHappenings(ev(9, "nudge_due", { about, which: 1, seconds: 12 }), view, cfg)).toEqual([{ kind: "turn.nudge", waitingFor: about, count: 1 }]);
    expect(toHappenings(ev(9, "hand_started", { keysHand: true }), view, cfg)).toEqual([{ kind: "hand.start", hand: 1, keysHand: true, nudgesTold: true }]);
    expect(toHappenings(ev(9, "ante_called", { stacks: 1, dollars: 10 }), view, cfg)).toEqual([{ kind: "hand.start", hand: 1, menFirst: true, nudgesTold: true }]);
  });

  test("a player who tries to pay while Sal still owes is refused by the game and is not asked for his ante; he is asked only after Sal's", () => {
    const night = talkForANight({ seed: 7, memory: secondNightMemory() });
    const lines = [...(night.tell(ev(0, "night_started", { nightNumber: 2, lastNightBust: false }), view) ?? [])];
    const at = (tick: number, kind: string, fields: Record<string, unknown> = {}) => {
      for (let t = night.talk.tick + 1; t < tick; t++) lines.push(...(night.step(t, view) ?? []));
      lines.push(...(night.tell(ev(tick, kind, fields), view) ?? []));
    };
    const to = (tick: number) => {
      for (let t = night.talk.tick + 1; t <= tick; t++) lines.push(...(night.step(t, view) ?? []));
    };
    at(300, "ante_called", { stacks: 1, dollars: 10 });
    const call = lines.find((l) => l.momentId === "A1.m01");
    expect(call).toBeTruthy();
    at(380, "ante_paid", { seat: "Donnie", stacks: 1, dollars: 10, allIn: false });
    at(500, "ante_paid", { seat: "Vince", stacks: 1, dollars: 10, allIn: false });
    // The live player's early try: the game's own answer to it (measured on seed 93, tick 850).
    at(900, "move_refused", { tried: "ante", reason: "not_now", words: "that move means nothing at this point of the hand" });
    to(1500);
    expect(lines.filter((l) => NUDGES.includes(l.momentId as string))).toEqual([]);
    at(1501, "ante_paid", { seat: "Sal", stacks: 1, dollars: 10, allIn: false });
    to(1501 + FIRST - 1);
    expect(lines.filter((l) => NUDGES.includes(l.momentId as string))).toEqual([]);
    // The game's own wait comes due, counted from the tick the turn came to the player (Sal's ante), and says so.
    at(1501 + FIRST, "nudge_due", { about: "ante", which: 1, seconds: config.game.anteNudgeSeconds[0] });
    to(1501 + FIRST + 30);
    const first = lines.filter((l) => NUDGES.includes(l.momentId as string));
    expect(first.map((l) => l.momentId)).toEqual(["A1.m02"]);
    expect(first[0].startTick).toBe(1501 + FIRST);
    // He pays: the second is not said, even if the game's word for it were still to come.
    at(night.talk.tick + 1, "ante_paid", { seat: "You", stacks: 1, dollars: 10, allIn: false });
    at(1501 + SECOND, "nudge_due", { about: "ante", which: 2, seconds: config.game.anteNudgeSeconds[1] });
    to(night.talk.tick + SECOND + 300);
    expect(lines.filter((l) => NUDGES.includes(l.momentId as string)).map((l) => l.momentId)).toEqual(["A1.m02"]);
  });

  test("with no word from the game the talk says no ante nudge of its own, however long the player waits", () => {
    const night = talkForANight({ seed: 7, memory: secondNightMemory() });
    const lines = [...(night.tell(ev(0, "night_started", { nightNumber: 2, lastNightBust: false }), view) ?? [])];
    const at = (tick: number, kind: string, fields: Record<string, unknown> = {}) => {
      for (let t = night.talk.tick + 1; t < tick; t++) lines.push(...(night.step(t, view) ?? []));
      lines.push(...(night.tell(ev(tick, kind, fields), view) ?? []));
    };
    at(300, "ante_called", { stacks: 1, dollars: 10 });
    at(380, "ante_paid", { seat: "Donnie", stacks: 1, dollars: 10, allIn: false });
    at(410, "ante_paid", { seat: "Vince", stacks: 1, dollars: 10, allIn: false });
    at(440, "ante_paid", { seat: "Sal", stacks: 1, dollars: 10, allIn: false });
    for (let t = night.talk.tick + 1; t <= 440 + SECOND + 600; t++) lines.push(...(night.step(t, view) ?? []));
    expect(lines.some((l) => l.momentId === "A1.m01")).toBe(true);
    expect(lines.filter((l) => NUDGES.includes(l.momentId as string))).toEqual([]);
  });
});

describe("the game's own nights", () => {
  /** The nudges of a night that began before the last man of their hand had paid his ante. */
  const beforeTheMen = (night: MadeNight): Said[] => {
    const opens: [number, number][] = []; // [the ante call, the last man's ante]
    let call = -1;
    let owe = 0;
    for (const h of night.told) {
      if (h.kind === "hand.start") {
        call = h.tick;
        owe = h.menFirst ? 3 : 0;
      } else if (h.kind === "ante.man" && --owe === 0) opens.push([call, h.tick]);
    }
    return nudges(night.said).filter((s) => {
      const hand = [...opens].reverse().find(([from]) => from <= s.tick);
      return !hand || s.tick < hand[1];
    });
  };

  /** Each hand with an ante of a made-up night: its call, the men's antes, the game's nudges, the player's ante, the nudges said. */
  const handsOf = (night: MadeNight) => {
    const said = voices(night.said);
    const starts = night.told.filter((h) => h.kind === "hand.start" && !h.keysHand);
    return starts.map((h, i) => {
      const to = starts[i + 1]?.tick ?? Infinity;
      const inHand = (x: { tick: number }) => x.tick >= h.tick && x.tick < to;
      const men = night.told.filter((x) => x.kind === "ante.man" && inHand(x));
      return {
        hand: h.hand,
        from: h.tick,
        to,
        // The line whose end the old clock counted from: the ante call (E2.01 on the first night's first hand).
        callEnd: said.find((x) => inHand(x) && (x.moment === "A1.m01" || x.lineId === "E2.01"))?.endTick ?? -1,
        men,
        turn: men.length === 3 ? men[2].tick : -1,
        told: night.told.filter((x) => x.kind === "ante.nudge" && inHand(x)),
        paid: night.told.find((x) => x.kind === "ante.paid" && inHand(x))?.tick ?? -1,
        nudges: nudges(night.said).filter(inHand),
        lines: said.filter(inHand),
      };
    });
  };
  const WAITS = [FIRST, SECOND];

  test("seeds 1 to 24, the game's own made-up player, whole nights: no nudge begins before the last man's ante of its hand; each is said on the game's word, counted from the turn coming to the player", () => {
    let told = 0;
    let saidCount = 0;
    let oldClockFirst = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const night = madeNight(seed);
      expect(night.told.some((h) => h.kind === "ante.man"), `seed ${seed}`).toBe(true);
      expect(beforeTheMen(night), `seed ${seed}`).toEqual([]);
      // The talk has no clock of its own in these nights: nothing was held, since nothing of its own came due.
      expect(night.notes.filter((n) => n.note.includes(HELD)), `seed ${seed}`).toEqual([]);
      for (const h of handsOf(night)) {
        const where = `seed ${seed}, hand ${h.hand}`;
        // The game's word: each count once in a hand, on the tick its seconds are over, counted from the last man's ante.
        expect(h.told.map((d) => d.count), where).toEqual(h.told.map((_, i) => i + 1));
        for (const d of h.told) expect(d.tick, where).toBe(h.turn + WAITS[(d.count as number) - 1]);
        // The words: only on that word, set off on its tick, and never twice.
        expect(h.nudges.map((n) => [n.moment, n.setOffTick]), where).toEqual(
          h.told.slice(0, h.nudges.length).map((d) => [`A1.m0${(d.count as number) + 1}`, d.tick]),
        );
        for (const n of h.nudges) {
          expect(n.tick, where).toBeGreaterThanOrEqual(n.setOffTick);
          expect(h.paid < 0 || n.tick < h.paid, where).toBe(true);
        }
        // A word of the game that was not said: only because the player paid first.
        if (h.told.length > h.nudges.length) expect(h.paid, where).toBeGreaterThanOrEqual(0);
        told += h.told.length;
        saidCount += h.nudges.length;
        // The control: where the old clock (the call's end and the first of the config's seconds) would have asked.
        if (h.callEnd >= 0 && h.turn >= 0 && (h.paid < 0 || h.paid > h.callEnd + FIRST)) oldClockFirst++;
      }
    }
    expect(told).toBeGreaterThan(0);
    expect(saidCount).toBeGreaterThan(0);
    // The old clock ran ahead of the game's by the ticks the men took to pay, and asked more often than the game knocked.
    expect(oldClockFirst).toBeGreaterThan(told);
    console.log(`MEASURED seeds 1 to 24: the game told ${told} ante nudges, ${saidCount} were said; the old clock's first time came before the player's ante in ${oldClockFirst} hands`);
  });

  test("seed 24, no shop: Donnie pulls out more money, the men's antes wait behind the two lines about it; the old clock came due while two men still owed, the game's does not, and nothing is said", () => {
    // Read before the first change (B8919): the ante was called (A1.01); Donnie pulled out more money and said so
    // (A12.09), Vince answered (A12.10); the talk's own first nudge came due while Vince and Sal had not paid, and
    // A1.10 was said to a player the game was not waiting on. Read after it (397e6eef5c): that nudge was held
    // (one note). Now the talk has no clock here at all: the game counts from Sal's ante and tells nothing before.
    const night = madeNight(24);
    const slow = handsOf(night).filter((h) => h.callEnd >= 0 && h.turn > h.callEnd + FIRST);
    expect(slow.length).toBe(1);
    const h = slow[0];
    expect(h.men.map((m) => m.who)).toEqual(["Donnie", "Vince", "Sal"]);
    const about = h.lines.filter((l) => l.lineId === "A12.09" || l.lineId === "A12.10");
    expect(about.map((l) => l.lineId)).toEqual(["A12.09", "A12.10"]);
    // The antes of Vince and Sal waited behind the two lines: neither is paid before the second line's end.
    expect(about[0].tick).toBeGreaterThanOrEqual(h.callEnd);
    expect(h.men[1].tick).toBeGreaterThanOrEqual(about[1].endTick);
    // The old clock, kept as the control: its first time fell before Vince's ante.
    expect(h.callEnd + FIRST).toBeLessThan(h.men[1].tick);
    // The one clock: nothing told before the turn came to the player and his seconds were over.
    for (const d of h.told) expect(d.tick).toBe(h.turn + WAITS[(d.count as number) - 1]);
    // The player pays inside the first of the seconds, counted from where he could: nothing is told, held or said.
    expect(h.paid).toBeGreaterThan(h.turn);
    expect(h.paid - h.turn).toBeLessThan(FIRST);
    expect(h.told).toEqual([]);
    expect(night.notes.filter((n) => n.note.includes(HELD))).toEqual([]);
    expect(h.nudges).toEqual([]);
    expect(beforeTheMen(night)).toEqual([]);
  });

  test("night.later, seed 93, a glass, a beer and the dice bought on ticks 30 to 32, and the player's try to pay on tick 850: he is refused and is not asked", async () => {
    vi.setConfig({ testTimeout: 600_000 });
    await readTheList();
    const script = [
      { tick: 30, presses: ["shop.buy:glass"] },
      { tick: 31, presses: ["shop.buy:beer"] },
      { tick: 32, presses: ["shop.buy:dice"] },
      { tick: 850, presses: [`move:${JSON.stringify({ do: "ante" })}`] },
    ];
    const night = startNight({ preset: "night.later", seed: 93, mode: "capture", autoplay: true, script });
    const world = night.engine.world as World;
    const begun = new Map<string, { moment: string | null; start: number; end: number; speaker: string }>();
    const early: string[] = [];
    let refused: { tick: number; reason: string } | null = null;
    let salPaid = -1;
    let youPaid = -1;
    let canPay = false;
    while (!world.game.over && youPaid < 0 && world.tick < night.startTick + 4000) {
      night.engine.step(1);
      const pending = world.game.pending as unknown as { actor?: string; what?: string } | null;
      canPay = canPay || (pending?.actor === "You" && pending?.what === "ante");
      for (const e of world.game.happenings as unknown as { kind: string; tick: number; seat?: string; tried?: string; reason?: string }[]) {
        if (e.kind === "move_refused" && e.tried === "ante") refused = { tick: e.tick, reason: e.reason as string };
        if (e.kind === "ante_paid" && e.seat === "Sal") salPaid = world.tick;
        if (e.kind === "ante_paid" && e.seat === "You") youPaid = world.tick;
      }
      for (const l of world.talk.started) {
        const key = `${l.lineId}|${l.startTick}`;
        if (begun.has(key)) continue;
        begun.set(key, { moment: l.momentId ?? null, start: l.startTick, end: l.endTick, speaker: l.speaker });
        if (NUDGES.includes(l.momentId ?? "") && !canPay) early.push(`${l.lineId} on tick ${l.startTick}`);
      }
    }
    // The press above is {do:"ante"}, no move the game knows: the refusal is of that name (see the correction in the
    // header and the next test, which pushes the stacks). What this test holds is the rest.
    // The fault's making is in this night: Sal's ante waits behind his own answers to the orders, past the time
    // of the first nudge (before the change it waited behind the two nudges as well, past the second's).
    expect(refused).toEqual({ tick: 850, reason: "not_now" });
    const callEnd = [...begun.values()].find((l) => l.moment === "A1.m01")?.end as number;
    expect(salPaid).toBeGreaterThan(callEnd + FIRST);
    // And nobody asks the player for his ante before the game waits on him.
    expect(early).toEqual([]);
    expect(youPaid).toBeGreaterThan(salPaid);
    expect([...begun.values()].filter((l) => NUDGES.includes(l.moment ?? ""))).toEqual([]);
  });

  test("night.later, seed 93, the same orders, and the player pushes his ante past the line on tick 850 (a move the game knows): the game takes it while Sal still owes, and he is never asked", async () => {
    vi.setConfig({ testTimeout: 600_000 });
    await readTheList();
    const PUSH = 850;
    const script = [
      { tick: 30, presses: ["shop.buy:glass"] },
      { tick: 31, presses: ["shop.buy:beer"] },
      { tick: 32, presses: ["shop.buy:dice"] },
      { tick: PUSH, presses: [`move:${JSON.stringify({ do: "push_stacks", stacks: config.game.anteStacks })}`] },
    ];
    const night = startNight({ preset: "night.later", seed: 93, mode: "capture", autoplay: false, script });
    const world = night.engine.world as World;
    const refused: string[] = [];
    const told: string[] = [];
    const asked: string[] = [];
    const paid: Record<string, number> = {};
    const seen = new Set<string>();
    let callEnd = -1;
    let turnCame = false;
    let dealt = false;
    while (!world.game.over && !dealt && world.tick < night.startTick + 4000) {
      night.engine.step(1);
      const pending = world.game.pending as unknown as { actor?: string; what?: string } | null;
      turnCame = turnCame || (pending?.actor === "You" && pending?.what === "ante");
      for (const e of world.game.happenings as unknown as { kind: string; tick: number; seat?: string; tried?: string; reason?: string; about?: string; which?: number }[]) {
        if (e.kind === "move_refused") refused.push(`${e.tried} on tick ${e.tick}: ${e.reason}`);
        if (e.kind === "ante_paid" && paid[e.seat as string] === undefined) paid[e.seat as string] = e.tick;
        if (e.kind === "nudge_due" && e.about === "ante") told.push(`${e.which} on tick ${e.tick}`);
        if (e.kind === "deal_started") dealt = true;
      }
      for (const l of world.talk.started) {
        const key = `${l.lineId}|${l.startTick}`;
        if (seen.has(key)) continue;
        seen.add(key);
        if (l.momentId === "A1.m01") callEnd = l.endTick;
        if (NUDGES.includes(l.momentId ?? "")) asked.push(`${l.lineId} on tick ${l.startTick}`);
      }
    }
    // The hand went on to its deal: all four antes are in.
    expect(dealt).toBe(true);
    expect(Object.keys(paid).sort()).toEqual(["Donnie", "Sal", "Vince", "You"]);
    // The game took the push on its tick, with no refusal, while Sal still owed.
    expect(refused).toEqual([]);
    expect(paid.You).toBe(PUSH);
    expect(paid.Sal).toBeGreaterThan(PUSH);
    // The night's making, as in the test above: the push fell after the old clock's first time (the call's end and
    // the first of the config's seconds), with Sal's ante still to come.
    expect(callEnd).toBeGreaterThan(0);
    expect(callEnd + FIRST).toBeLessThan(PUSH);
    // The game never came to wait on him, told no reminder, and none was said.
    expect(turnCame).toBe(false);
    expect(told).toEqual([]);
    expect(asked).toEqual([]);
  });
});

describe("the drawn nights read before the change (seed 1987, the player pays nothing unless a row says so)", () => {
  interface Line { id: string; moment: string | null; setOff: number; start: number; end: number }
  interface Answer { about: string | number; since: number; until: number; lastSeen: number }
  interface Read { callEnd: number; turn: number; due: number[]; youPaid: number; knocks: number[]; answers: Answer[]; lines: Line[] }
  /** One night stepped tick by tick: the game's own words about the ante, Sal's knocks and every line begun. */
  const read = async (preset: string, gag: string | null, ticks: number, payOn = -1): Promise<Read> => {
    await readTheList();
    const script = payOn < 0 ? [] : [{ tick: payOn, presses: [`move:${JSON.stringify({ do: "push_stacks", stacks: config.game.anteStacks })}`] }];
    const night = startNight({ preset, seed: 1987, autoplay: false, ...(gag ? { gag } : {}), script } as never);
    const world = night.engine.world as World;
    const out: Read = { callEnd: -1, turn: -1, due: [], youPaid: -1, knocks: [], answers: [], lines: [] };
    const seen = new Set<string>();
    let knockSince = -1;
    for (let t = 0; t < ticks; t++) {
      night.engine.step(1);
      for (const e of world.game.happenings as unknown as { kind: string; tick: number; seat?: string; about?: string; which?: number }[]) {
        if (e.kind === "nudge_due" && e.about === "ante") out.due[(e.which as number) - 1] = e.tick;
        if (e.kind === "ante_paid" && e.seat === "You") out.youPaid = e.tick;
      }
      const pending = world.game.pending as unknown as { actor?: string; what?: string } | null;
      if (out.turn < 0 && pending?.actor === "You" && pending?.what === "ante") out.turn = world.tick - 1;
      const sal = world.men.Sal;
      if (sal.action === "nudge" && sal.actionSince !== knockSince) out.knocks.push((knockSince = sal.actionSince));
      if (sal.action === "answer") {
        const last = out.answers.at(-1);
        if (last && last.since === sal.actionSince && last.about === sal.args[0] && last.lastSeen === world.tick - 1) {
          last.lastSeen = world.tick;
        } else {
          // Keep the original end, not a shortened one read after an interruption.
          out.answers.push({ about: sal.args[0], since: sal.actionSince, until: sal.actionUntil, lastSeen: world.tick });
        }
      }
      for (const l of world.talk.started) {
        const key = `${l.lineId}|${l.startTick}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.lines.push({ id: l.lineId, moment: l.momentId ?? null, setOff: l.setOffTick as number, start: l.startTick, end: l.endTick });
        if ((l.momentId === "A1.m01" || l.momentId === "E2.m01") && out.turn < 0) out.callEnd = l.endTick;
      }
    }
    return out;
  };
  const asks = (r: Read) => r.lines.filter((l) => NUDGES.includes(l.moment ?? ""));
  // The event from game tick d is first visible in world d + 1. The men take it up on the first
  // puppet step at or after that world tick. Do not infer this deadline from the knocks under test.
  const step = hz / config.clock.puppetStepHz;
  const knockAt = (d: number) => Math.ceil((d + 1) / step) * step;
  const lighterKnocks = (r: Read) => {
    const answers = r.answers.filter((a) => a.about === "use.lighter.flame.sal");
    expect(answers, "one uninterrupted answer to the lighter").toHaveLength(1);
    const [a] = answers;
    expect(a.since).toBeLessThanOrEqual(r.due[0]);
    expect(a.until).toBeGreaterThan(knockAt(r.due[0]));
    expect(a.lastSeen, "Sal finishes the answer").toBeGreaterThanOrEqual(a.until - 1);
    // B12221: drop the conflicting gesture, not the words. No late replay, even if the player
    // pays after the reaction ends. Only a new event can produce a new knock.
    expect(r.knocks).toEqual(r.due.slice(1).map(knockAt));
  };
  /** The line being said on the tick before this one begins, if any (another line than itself). */
  const before = (r: Read, l: Line) => r.lines.filter((o) => o !== l && o.start < l.start && o.end >= l.start);

  const NIGHTS: [string, string, string | null, number, boolean][] = [
    ["a later night, nothing bought", "night.later", null, 1400, false],
    ["the first night, after the house rules", "night.first", null, 4800, false],
    ["a later night, a lighter bought and used on Sal (the orders hold the floor)", "night.later", "use.lighter.flame.sal", 1800, true],
  ];
  test.each(NIGHTS)("%s: both reminders are set off on the game's nudge_due, counted from the turn coming to the player", async (_name, preset, gag, ticks, blocked) => {
    vi.setConfig({ testTimeout: 600_000 });
    const r = await read(preset, gag, ticks);
    expect(r.callEnd).toBeGreaterThan(0);
    expect(r.turn).toBeGreaterThan(r.callEnd);
    // The game's clock: the config's seconds from the tick the wait came to the player.
    expect(r.due).toEqual([r.turn + FIRST, r.turn + SECOND]);
    // The words: one of each, on the game's word.
    const said = asks(r);
    expect(said.map((l) => [l.id, l.setOff])).toEqual([["A1.10", r.due[0]], ["A1.11", r.due[1]]]);
    // The control, the clock the talk had before: it counted from the call's end and came due before the game's.
    expect(r.callEnd + FIRST).toBeLessThan(r.due[0]);
    expect(said[0].setOff - (r.callEnd + FIRST)).toBe(r.turn - r.callEnd);
    for (const l of said) {
      // Never while another line is being said, and never cut short by one.
      expect(before(r, l).filter((o) => o.end > l.start)).toEqual([]);
      expect(r.lines.filter((o) => o !== l && o.start > l.start && o.start < l.end)).toEqual([]);
    }
    if (!blocked) {
      // Nothing holds the floor: the words begin on the tick of the game's word, the tick of Sal's knock's cause.
      expect(said.map((l) => l.start)).toEqual(r.due);
    } else {
      // Blocked by speech: each waits for the line that holds the floor and begins on the tick that line ends.
      for (const l of said) {
        expect(l.start).toBeGreaterThan(l.setOff);
        expect(before(r, l).map((o) => o.end)).toEqual([l.start]);
      }
    }
    if (gag === "use.lighter.flame.sal") lighterKnocks(r);
    else expect(r.knocks).toEqual(r.due.map(knockAt));
  });

  test("blocked by speech and then paid: the reminder that waited behind the orders is dropped, the second is never told, and nothing is said", async () => {
    vi.setConfig({ testTimeout: 600_000 });
    const free = await read("night.later", "use.lighter.flame.sal", 1800);
    const waited = asks(free)[0];
    expect(waited.setOff).toBe(free.due[0]);
    expect(waited.start).toBeGreaterThan(waited.setOff + 1);
    // He pays between the game's word and the tick the words would have begun.
    const payOn = waited.setOff + Math.floor((waited.start - waited.setOff) / 2);
    const r = await read("night.later", "use.lighter.flame.sal", 1800, payOn);
    expect(r.youPaid).toBe(payOn);
    expect(r.due).toEqual([free.due[0]]);
    expect(asks(r)).toEqual([]);
    lighterKnocks(r);
    // He pays before the game's word: no word, no knock, no line.
    const early = await read("night.later", "use.lighter.flame.sal", 1800, free.turn + FIRST - 1);
    expect(early.youPaid).toBe(free.turn + FIRST - 1);
    expect([early.due, asks(early), early.knocks]).toEqual([[], [], []]);
  });

  test("the night begun again from its start gives the same words on the same ticks, byte for byte", async () => {
    vi.setConfig({ testTimeout: 600_000 });
    const a = await read("night.later", "use.lighter.flame.sal", 1800);
    const b = await read("night.later", "use.lighter.flame.sal", 1800);
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    expect(asks(a).length).toBe(2);
  });
});
