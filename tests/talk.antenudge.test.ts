// The ante nudge is not said to a player whose ante the game cannot take yet (the lead's B8919 and B8932,
// Dec 16, 2026).
//
// What was found. The game takes the player's ante only when the three men have paid theirs (src/game/game.ts,
// nextAnte). The talk's two nudges (A1.m02, A1.m03) counted game.anteNudgeSeconds from the end of the ante call and
// knew only "the player has not paid". On night.later, seed 93, with a glass, a beer and the dice bought on ticks 30
// to 32, Sal answered the orders while his own ante was due, so his ante waited behind his lines (a man does not
// move while he is saying a line), both nudges came due and were said, and the player's own try to pay on tick 850
// was refused by the game ("not_now") while Sal was asking him for it.
//
// What is changed. The adapter tells the talk each man's ante (ante.man) and that the men pay first (hand.start,
// menFirst). A nudge that comes due while a man still owes is not raised; on the tick the last man pays, the two
// nudges are counted again from that tick with the same config numbers. A nudge that has not come due when the
// last man pays keeps its time, so a night where the men pay in time is said as it always was. No word, no level,
// no number and no row is changed, and nothing is armed for a player who has already paid.
import { describe, expect, test, vi } from "vitest";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import type { GameEvent, TableView as GameView } from "../src/game/events";
import { readTheList } from "../src/sound/testing/listread";
import { talkForANight } from "../src/talk/adapter";
import { createBench, secondNightMemory, type Bench } from "../src/talk/bench";
import type { Happening, Man, Said } from "../src/talk/facts";
import { madeNight, type MadeNight } from "../src/talk/madeplay";

const hz = config.clock.tickHz;
const [FIRST, SECOND] = config.game.anteNudgeSeconds.map((s) => Math.round(s * hz));
const NUDGES = ["A1.m02", "A1.m03"];
const HELD = "so the game cannot take the player's yet";
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const nudges = (said: Said[]) => voices(said).filter((s) => NUDGES.includes(s.moment));
const tell = (b: Bench, kind: string, fields: Partial<Happening> = {}) => b.tell(kind as Happening["kind"], fields);
const runTo = (b: Bench, tick: number) => b.run((tick - b.tick()) / hz);

/** The ante call of a hand is told and begins (within two seconds): the tick it ends on. */
const callOf = (b: Bench, hand: number, menFirst: boolean): number => {
  const from = b.said.length;
  tell(b, "hand.start", { hand, ...(menFirst ? { menFirst } : {}) });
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

describe("the join with the game's events (src/talk/adapter.ts)", () => {
  const seat = () => ({ inHand: true, strength: null, bluffing: false, handKind: null });
  const view = { turn: null, stillIn: ["Donnie", "You", "Vince", "Sal"], seats: { Sal: seat(), Vince: seat(), Donnie: seat(), You: seat() } } as unknown as GameView;
  const ev = (tick: number, kind: string, fields: Record<string, unknown> = {}) => ({ tick, hand: 1, kind, ...fields }) as unknown as GameEvent;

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
    to(1501 + FIRST + 30);
    const first = lines.filter((l) => NUDGES.includes(l.momentId as string));
    expect(first.map((l) => l.momentId)).toEqual(["A1.m02"]);
    expect(first[0].startTick).toBeGreaterThanOrEqual(1501 + FIRST);
    // He pays: the second is not said.
    at(night.talk.tick + 1, "ante_paid", { seat: "You", stacks: 1, dollars: 10, allIn: false });
    to(night.talk.tick + SECOND + 300);
    expect(lines.filter((l) => NUDGES.includes(l.momentId as string)).map((l) => l.momentId)).toEqual(["A1.m02"]);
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

  test("seeds 1 to 24, the game's own made-up player, whole nights: no nudge begins before the last man's ante of its hand", () => {
    for (let seed = 1; seed <= 24; seed++) {
      const night = madeNight(seed);
      expect(night.told.some((h) => h.kind === "ante.man"), `seed ${seed}`).toBe(true);
      expect(beforeTheMen(night), `seed ${seed}`).toEqual([]);
    }
  });

  test("seed 24, no shop: Donnie pulls out more money, the men's antes wait behind the two lines about it, and the nudge that came due is not said", () => {
    // Read before the change: the ante is called on tick 50,411 (A1.01, to 50,483); Donnie pulls out more money and
    // says so (A12.09, to 50,709), Vince answers (A12.10, to 50,850); the first nudge came due on 50,843 and A1.10
    // was said from 50,850 to 50,982, while Vince and Sal had not paid and the game could not take the player's ante.
    const night = madeNight(24, null, 51_200);
    const held = night.notes.filter((n) => n.note.includes(HELD));
    expect(held.map((n) => [n.moment, n.tick])).toEqual([["A1.m02", 50_843]]);
    expect(held[0].note).toContain("Sal and Vince still owe the ante");
    const told = (kind: string, who?: string) => night.told.find((h) => h.tick >= 50_411 && h.kind === kind && (who === undefined || h.who === who))?.tick;
    expect([told("ante.man", "Donnie"), told("ante.man", "Vince"), told("ante.man", "Sal")]).toEqual([50_483, 50_850, 50_880]);
    // The player pays 203 ticks after he can, well inside the first nudge's seconds counted from there: none is said.
    expect(told("ante.paid")).toBe(51_083);
    expect(nudges(night.said).filter((s) => s.tick >= 50_411)).toEqual([]);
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
    // The fault's making is in this night: Sal's ante waits behind his own answers to the orders, past the time
    // of the first nudge (before the change it waited behind the two nudges as well, past the second's).
    expect(refused).toEqual({ tick: 850, reason: "not_now" });
    const callEnd = [...begun.values()].find((l) => l.moment === "A1.m01")?.end as number;
    expect(salPaid).toBeGreaterThan(callEnd + FIRST);
    // And nobody asks the player for an ante he cannot pay.
    expect(early).toEqual([]);
    expect(youPaid).toBeGreaterThan(salPaid);
    expect([...begun.values()].filter((l) => NUDGES.includes(l.moment ?? ""))).toEqual([]);
  });
});
