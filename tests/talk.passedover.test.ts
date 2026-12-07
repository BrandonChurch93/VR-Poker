// A LINE PASSED OVER LEAVES A NOTE (the lead's B1954, point 2).
// A moment's row may refuse one of its lines on the tick it would begin (Fire.lineIf; B1454, 5): the line is then
// passed over unsaid and the moment goes on from its next line. Until now nothing was written of it, so a reader of
// the night could not tell why the line was missing. The row: the talk keeps a note of it, with the line's id, the
// tick it was passed over on and the reason in plain words.
// Read on seed 3's night on paper (src/game/night.ts with the talk as its hook), where the player puts his keys
// past the line while Sal is saying B12.05 and Donnie's B12.06 is passed over.
// No tick of the night is written here as a number: each is read off the night itself and off config/showcase.json.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { runNight } from "../src/game/night";
import { talkForANight } from "../src/talk/adapter";
import type { TalkNote } from "../src/talk/engine";
import type { Said } from "../src/talk/facts";

const hz = config.clock.tickHz;
const RIGHT_AWAY = Math.round((config.talk.gapSeconds["right away"] ?? 0) * hz);

/** Seed 3's night on paper: everything the talk said, its notes, and the tick the keys went past the line. */
const seedThree = (() => {
  let kept: { said: Said[]; notes: (TalkNote & { lineId?: string })[]; keysInTick: number | null } | null = null;
  return () => {
    if (kept) return kept;
    const talk = talkForANight({ seed: 3 });
    const night = runNight({ seed: 3, hook: talk });
    const keysIn = night.events.find((e) => e.kind === "keys_staked");
    kept = { said: talk.takeSaid(), notes: talk.takeNotes(), keysInTick: keysIn ? keysIn.tick : null };
    return kept;
  };
})();

describe("a line passed over leaves a note", () => {
  it("seed 3: the keys go past the line while B12.05 is being said, B12.05 runs to its end and B12.06 is not begun", () => {
    const { said, keysInTick } = seedThree();
    const lines = said.filter((s) => s.what === "line");
    const offer = lines.find((s) => s.lineId === "B12.05") as Said;
    expect(offer, "B12.05 is said").toBeTruthy();
    expect(keysInTick, "the keys go past the line").not.toBeNull();
    expect((keysInTick as number) > offer.tick && (keysInTick as number) < offer.endTick, "while B12.05 is being said").toBe(true);
    expect(said.some((s) => s.what === "stop" && s.lineId === "B12.05"), "B12.05 is not cut").toBe(false);
    expect(lines.some((s) => s.lineId === "B12.06"), "B12.06 is not begun").toBe(false);
    expect(lines.some((s) => s.lineId === "B12.07" && s.tick > offer.endTick), "B12.07 is begun after it").toBe(true);
  }, 120_000);

  it("seed 3: one note is kept for B12.06, with its id, the tick it was passed over on and the reason", () => {
    const { said, notes } = seedThree();
    const lines = said.filter((s) => s.what === "line");
    const offer = lines.find((s) => s.lineId === "B12.05") as Said;
    const next = lines.find((s) => s.lineId === "B12.07") as Said;
    const mine = notes.filter((n) => n.moment === "B12.m01");
    expect(mine.map((n) => n.lineId), "one note of B12.m01, and it names the line").toEqual(["B12.06"]);
    const note = mine[0];
    // The tick: the one B12.06 would have begun on, "right away" after the end of B12.05, and before B12.07 begins.
    expect(note.tick, "the tick it would have begun on").toBe(offer.endTick + RIGHT_AWAY);
    expect(note.tick).toBeLessThan(next.tick);
    // The reason, in plain words: the line's id, that it was not said, and what made it senseless.
    expect(note.note).toContain("B12.06");
    expect(note.note).toMatch(/passed over/);
    expect(note.note).toMatch(/keys/);
  }, 120_000);

  it("seed 2: the keys are never past the line, every line of B12.m01 is said and no note is kept for it", () => {
    const talk = talkForANight({ seed: 2 });
    runNight({ seed: 2, hook: talk });
    const lines = talk.takeSaid().filter((s) => s.what === "line" && s.moment === "B12.m01").map((s) => s.lineId);
    expect(lines).toEqual(["B12.04", "B12.05", "B12.06", "B12.07", "B12.08"]);
    expect(talk.takeNotes().filter((n) => n.moment === "B12.m01")).toEqual([]);
  }, 120_000);
});
