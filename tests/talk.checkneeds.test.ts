// THE CHECKER NAMES A STORY ENTRY BEGUN UNTRUE (the lead's B2047, point 5).
// kit/11-TALK.md, section 3: "A moment or entry whose `needs` are not all true is not played." The lead's B1966
// (3): a story's needs are asked when it is set off and again each time an entry of it is about to begin. The
// checker of section 9 (src/talk/check.ts, brokenRules) reads only the log, and until now the log did not say
// whether a story's needs were true when an entry began. Now the talk writes it down: on the tick an entry of a
// story begins it reads the story's needs once more, apart from the reading that let the entry begin, and marks
// the entry with the names of the ones that are not true (Said.needsUntrue; left out when all are true, so a
// night's log is the same bytes as before). The checker names every entry so marked.
// The rows: a story begun true is not named; the same log with its first line marked untrue by hand (the made
// untrue entry) is named once, by line, story and condition; a story that is not played is not named either.
// Not covered here, by the lead's B1990 (4): the needs of exchanges and other sequences are asked once at
// set-off, so an entry of theirs is not marked.
import { describe, expect, it } from "vitest";
import { createBench, type Bench } from "../src/talk/bench";
import { brokenRules } from "../src/talk/check";
import { MOMENT } from "../src/talk/data";
import type { Said } from "../src/talk/facts";

const SEED = 1;
const HANDS = 60;
const NEED = "donnie_not_bluffing";

/** Hands one after another, each with ten quiet seconds in it, until `stop` says so (as tests/talk.storyneeds.test.ts). */
const play = (b: Bench, stop: () => boolean) => {
  for (let hand = 1; hand <= HANDS && !stop(); hand++) {
    b.dealHand(hand);
    for (let i = 0; i < 20 && !stop(); i++) b.run(0.5);
    if (!stop()) b.endHand({ winners: ["Vince"] });
  }
};
/** The first line of the first story of Donnie's. */
const firstOfDonnies = (b: Bench): Said | undefined => b.said.find((s) => s.what === "line" && (MOMENT.get(s.moment)?.needs ?? []).includes(NEED) && !!MOMENT.get(s.moment)?.teller);
const named = (broken: string[]) => broken.filter((x) => x.includes("a condition of the story is not true"));

describe("brokenRules names an entry of a story begun while a condition of the story is not true", () => {
  const b = createBench({ seed: SEED });
  play(b, () => !!firstOfDonnies(b));
  const first = firstOfDonnies(b) as Said;

  it("a story begun with its conditions true is not marked and not named", () => {
    expect(first, "a story of Donnie's begins on the bench").toBeTruthy();
    expect(first.lineId).toBe(MOMENT.get(first.moment)?.entries[0].id);
    expect(b.said.filter((s) => s.needsUntrue !== undefined).map((s) => s.lineId)).toEqual([]);
    expect(named(brokenRules(b.said, b.happenings))).toEqual([]);
  });

  it("the made untrue entry: the same log with that line marked is named once, by line, story and condition", () => {
    const before = brokenRules(b.said, b.happenings);
    const made: Said[] = b.said.map((s) => (s === first ? { ...s, needsUntrue: [NEED] } : s));
    const after = brokenRules(made, b.happenings);
    const added = after.filter((x) => !before.includes(x));
    expect(added.length, `one line more: ${added.join(" | ")}`).toBe(1);
    expect(added[0]).toContain(first.lineId as string);
    expect(added[0]).toContain(first.moment);
    expect(added[0]).toContain(NEED);
    expect(named(after)).toEqual(added);
  });

  it("a story that is not played is not named: Donnie bluffs from the set-off on and nothing of it is begun or marked", () => {
    const c = createBench({ seed: SEED });
    const from = first.setOffTick + 1;
    const until = first.setOffTick + 200;
    Object.defineProperty(c.table, "bluffing", { get: () => (c.tick() >= from && c.tick() <= until ? { Donnie: true } : {}), set: () => undefined });
    play(c, () => c.tick() > until + 2);
    expect(c.said.filter((s) => s.what === "line" && s.moment === first.moment && s.tick <= until + 2).map((s) => s.lineId)).toEqual([]);
    expect(c.said.filter((s) => s.needsUntrue !== undefined).map((s) => s.lineId)).toEqual([]);
    expect(named(brokenRules(c.said, c.happenings))).toEqual([]);
  });
});
