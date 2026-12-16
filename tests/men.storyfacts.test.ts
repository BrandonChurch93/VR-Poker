// The men's story facts that are no movement of a body (the lead's B8101): ten rows of script/moments.json
// whose `act` says WHEN or WHY a line is said, not how a body moves. Each is read here on the path that
// sets it off: whole nights of the real game (src/game) with the real talk (src/talk) as its hook and the
// game's own made-up player. Nothing here waits on wall time: every reading is in ticks or in the order of
// the night's own list.
//
// The first seven are set off by the game's own happenings (a man's move, a top-up, cards seen, the talk's own
// reply and calm table). The last three are set off by a thing of the room or the hands (the lamp, a stare, the
// beer's cap): here the thing is handed to the game as the player's `thing` by the night's script, and the
// rows marked todo say what no system of this tree gives the game yet.
import { beforeAll, describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import type { GameEvent, ManName } from "../src/game/events";
import { runNight, type NightResult } from "../src/game/night";
import type { ScriptedThing } from "../src/game/player";
import { nightHook } from "../src/talk/hook";
import { LOU_LINES } from "../src/talk/triggers";

const hz = config.clock.tickHz;
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];

type Of<K extends GameEvent["kind"]> = Extract<GameEvent, { kind: K }>;
type Line = Of<"line_said">;
type Move = Of<"move">;

const linesOf = (r: NightResult): Line[] => r.events.filter((e): e is Line => e.kind === "line_said");
const said = (r: NightResult, id: string): Line[] => linesOf(r).filter((e) => e.line.lineId === id);
const place = (r: NightResult, e: GameEvent) => r.events.indexOf(e);
/** The last move in the night's list before this place that the test asks for. */
const moveBefore = (r: NightResult, at: number, which: (m: Move) => boolean): Move | null => {
  for (let i = at - 1; i >= 0; i--) {
    const e = r.events[i];
    if (e.kind === "move" && which(e)) return e;
  }
  return null;
};
const where = (seed: number, e: GameEvent) => `seed ${seed}, hand ${e.hand}, tick ${e.tick}`;

const nights = new Map<number, NightResult>();
beforeAll(() => {
  for (const seed of SEEDS) nights.set(seed, runNight({ seed, hook: nightHook(seed), forReader: false }));
}, 240_000);
const each = () => SEEDS.map((seed) => ({ seed, r: nights.get(seed)! }));

/** One night with things handed to the game as the player's `thing` at set points (the game says `thing_done`, the talk hears it). */
const nightWith = (seed: number, things: ScriptedThing[]) => runNight({ seed, hook: nightHook(seed), forReader: false, things });
const thing = (hand: number, at: ScriptedThing["at"], name: string, man?: ManName): ScriptedThing => ({ hand, at, input: { do: "thing", name, ...(man ? { man } : {}) } as ScriptedThing["input"] });
const thingDone = (r: NightResult, name: string) => r.events.filter((e): e is Of<"thing_done"> => e.kind === "thing_done" && e.name === name);

describe("set off by the game's own happenings (whole nights, seeds 1 to 40)", () => {
  test("the nights went by the rules and each of the seven lines is said in some of them", () => {
    for (const { seed, r } of each()) expect(r.refereeProblems, `seed ${seed}`).toEqual([]);
    for (const id of ["A6.63", "A6.82", "A12.10", "B7.16", "B7.17", "D3.30", "D4.05"]) {
      const inNights = each().filter(({ r }) => said(r, id).length > 0).length;
      expect(inNights, `${id}: nights it is said in`).toBeGreaterThan(0);
    }
  });

  test("A6.63 (Donnie): once a night, on his raise that is the last the round allows; at a later one he says A6.54", () => {
    let later = 0;
    for (const { seed, r } of each()) {
      const lines = said(r, "A6.63");
      expect(lines.length, `seed ${seed}`).toBeLessThanOrEqual(1);
      if (lines.length === 0) continue;
      const line = lines[0];
      expect(line.line.speaker).toBe("Donnie");
      expect(line.line.momentId).toBe("A6.m05");
      // The move that set it off: Donnie's own raise, in the same hand, the last raise the round allows.
      const move = moveBefore(r, place(r, line), (m) => m.seat === "Donnie" && m.move === "raise");
      expect(move, where(seed, line)).not.toBeNull();
      expect(move!.hand, where(seed, line)).toBe(line.hand);
      expect(move!.lastRaiseAllowed, where(seed, line)).toBe(true);
      // After it, tonight: whatever Donnie says of the moment "Raise again (the limit)" is A6.54.
      for (const after of linesOf(r).slice(linesOf(r).indexOf(line) + 1)) {
        if (after.line.speaker !== "Donnie" || after.line.momentId !== "A6.m05") continue;
        expect(after.line.lineId, where(seed, after)).toBe("A6.54");
        const again = moveBefore(r, place(r, after), (m) => m.seat === "Donnie" && m.move === "raise");
        expect(again?.lastRaiseAllowed, where(seed, after)).toBe(true);
        later++;
      }
    }
    // The second half of the row is read on a night that has it: without one this test would say nothing of it.
    expect(later, "A6.54 said by Donnie at a later last raise, over all the nights").toBeGreaterThan(0);
  });

  test("A6.82 (Donnie): said on his own fold, once a night; and he folds a smaller share of his moves than Sal or Vince", () => {
    const folds: Record<string, { folds: number; moves: number }> = { Sal: { folds: 0, moves: 0 }, Vince: { folds: 0, moves: 0 }, Donnie: { folds: 0, moves: 0 } };
    for (const { seed, r } of each()) {
      for (const e of r.events) {
        if (e.kind !== "move" || !(e.seat in folds)) continue;
        folds[e.seat].moves++;
        if (e.move === "fold") folds[e.seat].folds++;
      }
      const lines = said(r, "A6.82");
      expect(lines.length, `seed ${seed}`).toBeLessThanOrEqual(1);
      for (const line of lines) {
        expect(line.line.speaker).toBe("Donnie");
        expect(line.line.momentId).toBe("A6.m06");
        const move = moveBefore(r, place(r, line), (m) => m.seat === "Donnie");
        expect(move?.move, where(seed, line)).toBe("fold");
        expect(move?.hand, where(seed, line)).toBe(line.hand);
      }
    }
    const share = (man: string) => folds[man].folds / folds[man].moves;
    expect(folds.Donnie.folds).toBeGreaterThan(0);
    expect(share("Donnie")).toBeLessThan(share("Sal"));
    expect(share("Donnie")).toBeLessThan(share("Vince"));
  });

  test("A12.10 (Vince): only as the answer to Donnie's A12.09, the next line of the night after it, and not every time", () => {
    let asked = 0;
    let answered = 0;
    for (const { seed, r } of each()) {
      const all = linesOf(r);
      const asks = said(r, "A12.09");
      asked += asks.length;
      for (const line of said(r, "A12.10")) {
        answered++;
        expect(line.line.speaker).toBe("Vince");
        expect(line.line.momentId).toBe("A12.m02");
        const before = all[all.indexOf(line) - 1];
        expect(before?.line.lineId, where(seed, line)).toBe("A12.09");
        expect(before.line.speaker).toBe("Donnie");
        // After Donnie has backed off: it starts later than his line does, never on its tick.
        expect(line.tick, where(seed, line)).toBeGreaterThan(before.tick);
      }
      expect(said(r, "A12.10").length, `seed ${seed}`).toBeLessThanOrEqual(asks.length);
    }
    // About half the time (the row's chance is 0.5): some of Donnie's lines get the answer and some do not.
    expect(answered).toBeGreaterThan(0);
    expect(answered).toBeLessThan(asked);
  });

  test("B7.16 and B7.17 (Vince): after the faces of the player's cards were turned to him in that hand; a strong hand, he folds; a weak one, he puts money in", () => {
    const moves: Record<string, number> = {};
    for (const { seed, r } of each()) {
      for (const [id, code] of [["B7.16", "saw_strong"], ["B7.17", "saw_weak"]] as const) {
        const lines = said(r, id);
        expect(lines.length, `seed ${seed} ${id}`).toBeLessThanOrEqual(1);
        for (const line of lines) {
          expect(line.line.speaker).toBe("Vince");
          expect(line.line.momentId).toBe("B7.m04");
          // His own last move before the line, in the same hand, is the one the game says he made because of what he saw.
          const move = moveBefore(r, place(r, line), (m) => m.seat === "Vince");
          expect(move, where(seed, line)).not.toBeNull();
          expect(move!.hand, where(seed, line)).toBe(line.hand);
          expect(move!.why?.code, where(seed, line)).toBe(code);
          if (id === "B7.16") expect(move!.move, where(seed, line)).toBe("fold");
          else expect(["raise", "bet"], where(seed, line)).toContain(move!.move);
          moves[`${id} ${move!.move}`] = (moves[`${id} ${move!.move}`] ?? 0) + 1;
          // And before that move, in the same hand, the game said his eyes had the cards.
          const seen = r.events.slice(0, place(r, move!)).filter((e) => e.kind === "cards_seen" && e.hand === line.hand && e.by.includes("Vince"));
          expect(seen.length, where(seed, line)).toBeGreaterThan(0);
        }
      }
    }
    expect(moves["B7.16 fold"] ?? 0).toBeGreaterThan(0);
    expect(moves["B7.17 raise"] ?? 0).toBeGreaterThan(0);
  });

  test("D3.30 (Donnie): comes after his D3.27 with nobody's line between them (the player has no way to answer)", () => {
    let both = 0;
    for (const { seed, r } of each()) {
      const all = linesOf(r);
      const lines = said(r, "D3.30");
      expect(lines.length, `seed ${seed}`).toBeLessThanOrEqual(1);
      for (const line of lines) {
        both++;
        expect(line.line.speaker).toBe("Donnie");
        expect(line.line.momentId).toBe("D3.m06");
        const before = all[all.indexOf(line) - 1];
        expect(before?.line.lineId, where(seed, line)).toBe("D3.27");
        expect(before.line.speaker).toBe("Donnie");
        expect(line.tick, where(seed, line)).toBeGreaterThan(before.tick);
        // Nothing the player did stands between the two: no move of his in the night's list.
        const between = r.events.slice(place(r, before) + 1, place(r, line)).filter((e) => e.kind === "move" && e.seat === "You");
        expect(between.length, where(seed, line)).toBe(0);
      }
    }
    expect(both).toBeGreaterThan(0);
  });

  test("D4.05 (Donnie): only after a line that names Lou or the last guy was said that night; Vince's D4.03 only as its answer", () => {
    let answered = 0;
    for (const { seed, r } of each()) {
      const all = linesOf(r);
      const lines = said(r, "D4.05");
      expect(lines.length, `seed ${seed}`).toBeLessThanOrEqual(1);
      for (const line of lines) {
        expect(line.line.speaker).toBe("Donnie");
        expect(line.line.momentId).toBe("D4.m01");
        const named = all.slice(0, all.indexOf(line)).filter((l) => LOU_LINES.includes(l.line.lineId));
        expect(named.length, where(seed, line)).toBeGreaterThan(0);
      }
      for (const answer of said(r, "D4.03")) {
        answered++;
        expect(answer.line.speaker).toBe("Vince");
        const before = all[all.indexOf(answer) - 1];
        expect(before?.line.lineId, where(seed, answer)).toBe("D4.05");
      }
    }
    expect(answered).toBeGreaterThan(0);
  });
});

describe("set off by a thing of the room or the hands, handed to the game by the night's script", () => {
  test("C8.03 (Vince): the lamp going out for the first time tonight starts C8.01, C8.02, C8.03 in that order, and no light comes back before C8.03", () => {
    const seed = 3;
    const r = nightWith(seed, [thing(2, "deal", "lamp.out")]);
    const out = thingDone(r, "lamp.out");
    expect(out.length).toBe(1);
    const all = linesOf(r);
    const rows = all.filter((l) => l.line.momentId === "C8.m01");
    expect(rows.map((l) => `${l.line.lineId} ${l.line.speaker}`)).toEqual(["C8.01 Donnie", "C8.02 Sal", "C8.03 Vince"]);
    expect(rows[0].tick).toBeGreaterThanOrEqual(out[0].tick);
    expect(rows[1].tick).toBeGreaterThan(rows[0].tick);
    expect(rows[2].tick).toBeGreaterThan(rows[1].tick);
    // In the dark: nothing in the night's list turned the lamp back on before Vince's line.
    expect(thingDone(r, "lamp.on").filter((e) => e.tick <= rows[2].tick).length).toBe(0);
    // The same night without the lamp says none of the three.
    const plain = nights.get(seed)!;
    for (const id of ["C8.01", "C8.02", "C8.03"]) expect(said(plain, id).length, id).toBe(0);
  });
  test.todo("C8.03, the giving: a pull of the lamp's chain by a hand gives the game `lamp.out` (on this tree no system does: src/scenes/room turns the lamp, and the game hears nothing of it)");

  test("C11.10 (Donnie): game.stareSeconds of ticks after the player starts to stare at him, the first time tonight; not when the stare ends sooner; never a second time", () => {
    const seed = 3;
    const stareTicks = Math.round(config.game.stareSeconds * hz);
    const r = nightWith(seed, [thing(2, "ante", "stare.start", "Donnie"), thing(4, "ante", "stare.end", "Donnie"), thing(5, "ante", "stare.start", "Donnie")]);
    const starts = thingDone(r, "stare.start");
    expect(starts.length).toBe(2);
    const lines = said(r, "C11.10");
    expect(lines.length).toBe(1);
    expect(lines[0].line.speaker).toBe("Donnie");
    expect(lines[0].line.momentId).toBe("C11.m03");
    // Not before the stare has lasted game.stareSeconds, and before the second stare begins.
    expect(lines[0].tick - starts[0].tick).toBeGreaterThanOrEqual(stareTicks);
    expect(lines[0].tick).toBeLessThan(starts[1].tick);
    // A stare that ends on the tick it began says nothing.
    const short = nightWith(seed, [thing(2, "ante", "stare.start", "Donnie"), thing(2, "ante", "stare.end", "Donnie")]);
    expect(thingDone(short, "stare.start").length).toBe(1);
    expect(said(short, "C11.10").length).toBe(0);
    expect(said(nights.get(seed)!, "C11.10").length).toBe(0);
  });
  test.todo("C11.10, the giving: the player's head turned to Donnie gives the game `stare.start` and `stare.end` (on this tree no system does)");

  test("C4.04 (Vince): said after the game hears the player struggle with the beer's cap, once a night", () => {
    const seed = 3;
    const r = nightWith(seed, [thing(2, "ante", "beer.struggle"), thing(5, "ante", "beer.struggle")]);
    const heard = thingDone(r, "beer.struggle");
    expect(heard.length).toBe(2);
    const lines = said(r, "C4.04");
    expect(lines.length).toBe(1);
    expect(lines[0].line.speaker).toBe("Vince");
    expect(lines[0].line.momentId).toBe("C4.m02");
    expect(lines[0].tick).toBeGreaterThanOrEqual(heard[0].tick);
    expect(lines[0].tick).toBeLessThan(heard[1].tick);
    expect(said(nights.get(seed)!, "C4.04").length).toBe(0);
  });
  test.todo("C4.04, the giving: a hand that holds the beer by its cap for 4 s without the cap coming off gives the game `beer.struggle` (on this tree no system does; the wait that makes it \"a while\" is the giver's to measure)");
});
