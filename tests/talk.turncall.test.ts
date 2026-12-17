// Sal's call of the player's turn when the player has already moved (the lead's B10885 and B10904, Dec 17, 2026).
//
// WHAT WAS FOUND. In a played night a person who folds while a man's bet is still being called was told the amount
// to call AFTER his fold: Sal's call of the player's turn (block A3) is of level 1, was set off when the turn began,
// waited for the bet's call, and was said 81 and 135 ticks after the fold (night.later seeds 166 and 163, MEASURED
// on ABC 85f9888b). The made-up player does the same: in 8 plain nights 7 of 149 calls began after his move.
// WHAT IS HELD. A call of the player's turn (block A3, and E2.m02 or E2.m03 said in its place on a first night)
// that has not begun when the player has moved is not said. A call that has begun is said whole. The next turn of
// his sets its own call off anew, on the same tick too. Nothing of the script, the levels or the order of the
// lines is changed, and a teaching line passed over so is still said the first time its turn is waited out.
// WHERE THE KIT IS SILENT: kit/11-TALK.md has no word on a call of a turn that is already over; rule 1 says a line
// of level 1 always plays. The lead's ruling (B10885): "Correct prompts must not ask a player to call after a fold".
//
// Every tick asked for here is read from the lines said and from config: none is written by hand.
import { describe, expect, test, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createBench, secondNightMemory, type Bench } from "../src/talk/bench";
import { MOMENT } from "../src/talk/data";
import { firstNightMemory, type Happening, type Said, type TalkMemory } from "../src/talk/facts";

// The played night below listens to its talk (the hook, the step and the notes); nothing of the talk is replaced.
const ears = vi.hoisted(() => ({ said: [] as unknown[], heard: [] as unknown[], nights: [] as unknown[] }));
vi.mock("../src/talk/adapter", async (original) => {
  const real = await original<typeof import("../src/talk/adapter")>();
  return {
    ...real,
    talkForANight: (...args: Parameters<typeof real.talkForANight>) => {
      const night = real.talkForANight(...args);
      const t = night.talk;
      const hook = t.hook.bind(t), step = t.step.bind(t);
      t.hook = (tick, hs) => {
        for (const h of hs ?? []) ears.heard.push({ ...h, tick });
        const out = hook(tick, hs);
        ears.said.push(...out);
        return out;
      };
      t.step = (tick) => {
        const out = step(tick);
        ears.said.push(...out);
        return out;
      };
      ears.nights.push(night);
      return night;
    },
  };
});

const hz = config.clock.tickHz;
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const tell = (b: Bench, kind: string, fields: Partial<Happening> = {}) => b.tell(kind as Happening["kind"], fields);
const oneTick = (b: Bench, n = 1) => b.run(n / hz);
const toTheEnd = (b: Bench) => {
  b.run(60);
  b.settle();
};
/** The moments that call the player's turn: block A3, and the two teaching lines said in its place. */
const TURN_CALLS = new Set([...[...MOMENT.values()].filter((m) => m.block === "A3").map((m) => m.id), "E2.m02", "E2.m03"]);
const callsFrom = (b: Bench, from: number) => voices(b.said).filter((s) => s.tick >= from && TURN_CALLS.has(s.moment));
/** One stack before the draw: the amount E2.m03 and A3.m02 are for. */
const ONE_STACK = config.game.stackValue * config.game.betStacksBeforeDraw;
/** How far into his turn the person moves, in ticks: a third of a second (the played nights' own). */
const MOVE_INTO = Math.round(hz / 3);

/** A hand at the table: Donnie bets, his call of it holds the floor, and the turn comes to the player. */
const theTurn = (memory: TalkMemory, toCall: number) => {
  const b = createBench({ seed: 3, memory });
  b.dealHand(1);
  toTheEnd(b);
  expect(b.talk.busy(), "nothing is said or waits before the case begins").toBe(false);
  const from = b.tick();
  tell(b, "move", { who: "Donnie", move: "bet" });
  tell(b, "turn.start", { who: "You", toCall, firstFacingBet: true });
  return { b, from, turnAt: b.tick() };
};
const quiet = (b: Bench) => {
  expect(b.talk.busy(), "the talk has nothing left to say and nothing waiting: it has not stalled").toBe(false);
  expect(b.talk.nextLineTick()).toBeNull();
};

describe("Sal's call of the player's turn when the player has already moved", () => {
  test("A3: the player folds before the call of his turn has begun: the amount is not called after the fold; the fold's own line is said, and the talk goes on", () => {
    const { b, from } = theTurn(secondNightMemory(), ONE_STACK);
    oneTick(b, MOVE_INTO);
    expect(callsFrom(b, from), "the call has not begun when he folds").toEqual([]);
    const foldAt = b.tick();
    tell(b, "move", { who: "You", move: "fold" });
    toTheEnd(b);
    expect(callsFrom(b, from).map((s) => `${s.lineId} +${s.tick - foldAt}`)).toEqual([]);
    const folds = voices(b.said).filter((s) => s.tick >= foldAt && s.moment === "B1.m05");
    expect(folds.length).toBe(1);
    expect(b.said.filter((s) => s.what === "stop" && s.tick >= from && s.level <= 2)).toEqual([]);
    quiet(b);
    console.log(`A3, a fold ${MOVE_INTO} ticks into the turn: calls of the turn said after it: none; the fold's line ${folds[0].speaker} ${folds[0].lineId} +${folds[0].tick - foldAt}`);
  });

  test("E2.m03 in A3's place (a first night): the player folds before the teaching line has begun: it is not said after the fold, and it is said whole on his next turn of that kind, still the first time", () => {
    const { b, from } = theTurn(firstNightMemory(), ONE_STACK);
    oneTick(b, MOVE_INTO);
    expect(callsFrom(b, from)).toEqual([]);
    const foldAt = b.tick();
    tell(b, "move", { who: "You", move: "fold" });
    toTheEnd(b);
    expect(callsFrom(b, from).map((s) => `${s.lineId} +${s.tick - foldAt}`)).toEqual([]);
    quiet(b);
    // The next hand, the same turn, and he waits: the teaching line is said now.
    b.endHand({ winners: ["Donnie"], pot: 40 });
    toTheEnd(b);
    b.dealHand(2);
    toTheEnd(b);
    const again = b.tick();
    tell(b, "turn.start", { who: "You", toCall: ONE_STACK, firstFacingBet: true });
    toTheEnd(b);
    expect(callsFrom(b, again).map((s) => s.lineId)).toEqual(["E2.03"]);
    quiet(b);
  });

  test("E2.m02 in A3.m01's place (a first night, nothing to call): the player moves before it has begun: it is not said after his move, and it is said on his next turn with nothing to call", () => {
    const { b, from } = theTurn(firstNightMemory(), 0);
    oneTick(b, MOVE_INTO);
    expect(callsFrom(b, from)).toEqual([]);
    const moveAt = b.tick();
    tell(b, "move", { who: "You", move: "check" });
    toTheEnd(b);
    expect(callsFrom(b, from).map((s) => `${s.lineId} +${s.tick - moveAt}`)).toEqual([]);
    quiet(b);
    const again = b.tick();
    tell(b, "turn.start", { who: "You", toCall: 0 });
    toTheEnd(b);
    expect(callsFrom(b, again).map((s) => s.lineId)).toEqual(["E2.02"]);
    quiet(b);
  });

  test("a valid call: the player waits, and the call of his turn is said once, whole, after the bet's call", () => {
    const { b, from, turnAt } = theTurn(secondNightMemory(), ONE_STACK);
    toTheEnd(b);
    const calls = callsFrom(b, from);
    expect(calls.length).toBe(1);
    expect(calls[0]).toMatchObject({ level: 1, setOffTick: turnAt });
    expect(MOMENT.get(calls[0].moment)?.block).toBe("A3");
    expect(b.said.filter((s) => s.what === "stop" && s.tick >= from)).toEqual([]);
    quiet(b);
  });

  test("a call that has begun: the player moves three ticks into it, and it is said whole, not stopped", () => {
    const { b, from } = theTurn(secondNightMemory(), ONE_STACK);
    for (let i = 0; i < 40 * hz && callsFrom(b, from).length === 0; i++) oneTick(b);
    const call = callsFrom(b, from)[0];
    expect(call, "the call began").toBeTruthy();
    oneTick(b, 3);
    expect(b.tick()).toBeLessThan(call.endTick);
    tell(b, "move", { who: "You", move: "fold" });
    toTheEnd(b);
    expect(callsFrom(b, from).length).toBe(1);
    expect(b.said.filter((s) => s.what === "stop" && s.lineId === call.lineId)).toEqual([]);
    expect(voices(b.said).filter((s) => s.moment === "B1.m05" && s.tick >= call.endTick).length).toBe(1);
    quiet(b);
  });

  test("a fast next turn: the player calls before the call of his turn has begun, Vince raises and the turn is his again on the same tick: the first turn's call is not said, the second turn's call is, set off by the second turn", () => {
    const { b, from, turnAt } = theTurn(secondNightMemory(), ONE_STACK);
    oneTick(b, MOVE_INTO);
    expect(callsFrom(b, from)).toEqual([]);
    tell(b, "move", { who: "You", move: "call" });
    tell(b, "move", { who: "Vince", move: "raise" });
    const second = b.tick();
    tell(b, "turn.start", { who: "You", toCall: ONE_STACK });
    toTheEnd(b);
    const calls = callsFrom(b, from);
    expect(second).toBeGreaterThan(turnAt);
    expect(calls.map((s) => s.setOffTick)).toEqual([second]);
    expect(MOMENT.get(calls[0].moment)?.block).toBe("A3");
    expect(b.said.filter((s) => s.what === "stop" && s.tick >= from && s.level <= 2)).toEqual([]);
    quiet(b);
  });
  test("the same in one batch of the game's: his call, Vince's raise and his next turn come to the talk's hook together on one tick: the first turn's call is not said, the second turn's is, set off on that tick", () => {
    const { b, from, turnAt } = theTurn(secondNightMemory(), ONE_STACK);
    oneTick(b, MOVE_INTO);
    expect(callsFrom(b, from)).toEqual([]);
    oneTick(b);
    const second = b.tick();
    const batch = [
      { kind: "move", who: "You", move: "call" },
      { kind: "move", who: "Vince", move: "raise" },
      { kind: "turn.start", who: "You", toCall: ONE_STACK },
    ] as unknown as Happening[];
    b.said.push(...b.talk.hook(second, batch));
    toTheEnd(b);
    const calls = callsFrom(b, from);
    expect(second).toBeGreaterThan(turnAt);
    expect(calls.map((s) => s.setOffTick)).toEqual([second]);
    expect(MOMENT.get(calls[0].moment)?.block).toBe("A3");
    expect(b.said.filter((s) => s.what === "stop" && s.tick >= from && s.level <= 2)).toEqual([]);
    quiet(b);
  });
});

describe("the made-up player, a plain night played: night.later seed 2", () => {
  test("where he moves before the call of his turn has begun, the call is not said and is noted; no call of his turn begins on or after a move of his; the game goes on to the next man", { timeout: 900_000 }, async () => {
    const { readTheList } = await import("../src/sound/testing/listread");
    await readTheList();
    ears.said = [];
    ears.heard = [];
    ears.nights = [];
    const night = startNight({ preset: "night.later" as never, seed: 2, autoplay: true });
    const world = night.engine.world;
    type Heard = Happening & { tick: number };
    type Note = { tick: number; moment: string; note: string };
    const notes: Note[] = [];
    const take = () => notes.push(...((ears.nights[0] as { takeNotes(): Note[] }).takeNotes().filter((n) => TURN_CALLS.has(n.moment) && n.note.includes("the turn it calls is over"))));
    /** How long the night is read after the first call passed over: the next men's moves. */
    const PAST = 20 * hz;
    while (world.tick - night.startTick < 45000 && !world.game.over) {
      night.engine.step(1);
      take();
      if (notes.length > 0 && world.tick >= notes[0].tick + PAST) break;
    }
    const heard = ears.heard as Heard[];
    const said = ears.said as Said[];
    expect(notes.length, "the made-up player moved before a call of his turn had begun").toBeGreaterThan(0);
    const first = notes[0];
    // The note is made on the tick the talk was told of his move.
    const move = heard.find((h) => h.kind === "move" && h.who === "You" && h.tick === first.tick);
    expect(move, "the talk was told of his move on the note's tick").toBeDefined();
    // No call of his turn begins on or after a move of his that came since the turn that set it off.
    const late = voices(said).filter((s) => TURN_CALLS.has(s.moment) && heard.some((h) => h.kind === "move" && h.who === "You" && h.tick >= s.setOffTick && h.tick <= s.tick));
    expect(late.map((s) => `${s.lineId}@${s.tick}`)).toEqual([]);
    // The game goes on: a man's move is told after it, and nothing of level 1 or 2 was stopped.
    expect(heard.some((h) => h.kind === "move" && h.who !== "You" && h.tick > first.tick)).toBe(true);
    expect(said.filter((s) => s.what === "stop" && s.level <= 2)).toEqual([]);
    console.log(`night.later seed 2, the made-up player: he moved (${String(move?.move)}) on ${first.tick - night.startTick} before ${first.moment} had begun: not said; calls of his turn said in the reading ${voices(said).filter((s) => TURN_CALLS.has(s.moment)).length}, none on or after a move of his`);
  });
});
