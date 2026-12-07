// A STORY SET OFF WHOSE NEED TURNS UNTRUE BEFORE ITS FIRST ENTRY (the lead's B1990, point 3).
// kit/02-SUBJECT.md, line 58: "Donnie starts a story only when he is not bluffing". kit/11-TALK.md, section 3:
// "A moment or entry whose `needs` are not all true is not played." The ruling: such a story does not wait and
// is not told. Nothing of it was said, so it goes back among the stories that may be chosen that night, and it
// leaves one note.
// How the row meets the case: a story is set off at a calm table, and its first line begins some ticks later
// (lines of two causes start talk.betweenCausesSeconds apart). One table (the twin) is played plainly to read the
// tick the story is set off on and the tick its first line begins on. A second table, of the same seed, is played
// the same way, but Donnie is bluffing from the tick after the set-off, for less than the time a waiting moment
// takes to go stale: so the need is true when the story is set off and untrue on the tick its first line would begin.
// No tick is written here as a number: each is read off the twin.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createBench, type Bench } from "../src/talk/bench";
import { MOMENT } from "../src/talk/data";
import type { Said } from "../src/talk/facts";
import { TUNING } from "../src/talk/tuning";

const hz = config.clock.tickHz;
const SEED = 1;
const HANDS = 60;
/** Donnie bluffs for this long: shorter than the wait after which a moment not begun is dropped as stale. */
const BLUFF_TICKS = Math.round(TUNING.staleSeconds * hz) - 40;

/** Hands one after another, each with ten quiet seconds in it, until `stop` says so. */
const play = (b: Bench, stop: () => boolean) => {
  for (let hand = 1; hand <= HANDS && !stop(); hand++) {
    b.dealHand(hand);
    for (let i = 0; i < 20 && !stop(); i++) b.run(0.5);
    if (!stop()) b.endHand({ winners: ["Vince"] });
  }
};
const linesOf = (b: Bench, moment: string): Said[] => b.said.filter((s) => s.what === "line" && s.moment === moment);
/** The first line of the first story of Donnie's that is set off before its first line begins. */
const firstLate = (b: Bench): Said | undefined => b.said.find((s) => s.what === "line" && (MOMENT.get(s.moment)?.needs ?? []).includes("donnie_not_bluffing") && !!MOMENT.get(s.moment)?.teller && s.tick > s.setOffTick);

describe("a story set off whose need turns untrue before its first entry is not played and goes back", () => {
  const twin = createBench({ seed: SEED });
  play(twin, () => !!firstLate(twin));
  const first = firstLate(twin) as Said;

  it("the twin: a story of Donnie's is set off with its need true and its first line begins some ticks later", () => {
    expect(first, "a story of Donnie's set off before its first line").toBeTruthy();
    expect(first.lineId).toBe(MOMENT.get(first.moment)?.entries[0].id);
    expect(first.tick).toBeGreaterThan(first.setOffTick);
    expect(first.tick - first.setOffTick).toBeLessThan(BLUFF_TICKS);
  });

  it("Donnie starts to bluff between the set-off and the first line: no line of the story is begun then, and one note is kept", () => {
    const b = createBench({ seed: SEED });
    const from = first.setOffTick + 1;
    const until = first.setOffTick + BLUFF_TICKS;
    // The table as a function of the tick: Donnie is bluffing from the tick after the set-off, for BLUFF_TICKS.
    Object.defineProperty(b.table, "bluffing", { get: () => (b.tick() >= from && b.tick() <= until ? { Donnie: true } : {}), set: () => undefined });
    play(b, () => b.tick() > until + 2);
    // The same night up to the set-off: everything said before it is the twin's.
    const before = (x: Bench) => x.said.filter((s) => s.tick < from).map((s) => `${s.what} ${s.lineId} ${s.tick}`);
    expect(before(b)).toEqual(before(twin));
    // Not told: no line of the story while Donnie bluffs, and none begun late on the first tick he no longer does.
    expect(linesOf(b, first.moment).filter((s) => s.tick <= until + 2).map((s) => s.lineId)).toEqual([]);
    const notes = b.talk.takeNotes().filter((n) => n.moment === first.moment);
    expect(notes.length, "one note").toBe(1);
    expect(notes[0].tick, "on the tick its first line would have begun").toBe(first.tick);
    expect(notes[0].note).toMatch(/not played/);
    expect(notes[0].note).toContain("donnie_not_bluffing");
    expect(notes[0].note).toMatch(/goes back/);

    // It goes back among the stories that may be chosen that night: played on, it is told, from its first entry.
    play(b, () => linesOf(b, first.moment).length >= (MOMENT.get(first.moment)?.entries.filter((e) => e.kind === "line").length ?? 0));
    const told = linesOf(b, first.moment);
    expect(told.length, "the story is told later that night").toBeGreaterThan(0);
    expect(told[0].lineId, "from its first entry").toBe(first.lineId);
    expect(told[0].tick).toBeGreaterThan(until);
    // And it was told once: no line of it twice.
    expect(new Set(told.map((s) => s.lineId)).size).toBe(told.length);
  });
});
