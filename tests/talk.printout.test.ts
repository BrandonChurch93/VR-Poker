// THE TALK'S NOTES IN THE NIGHT'S PRINTOUT (the lead's B1966, point 2).
// The night's printout (src/game/transcript.ts, made by tools/night.mjs) printed only the lines said. A line the
// talk passed over or held back left a note in the talk (takeNotes) and nothing on the paper. The row: by a word
// given (the option talkNotes of nightInWords; --notes to the tool) the notes are printed in tick order as lines
// of their own kind. With no word given nothing of the printout moves by a byte.
// No tick of a night is written here as a number: each is read off the night itself and off config/showcase.json.
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { runNight } from "../src/game/night";
import { gameNumbers } from "../src/game/numbers";
import { nightInWords } from "../src/game/transcript";
import { talkForANight } from "../src/talk/adapter";

const hz = config.clock.tickHz;
const RIGHT_AWAY = Math.round((config.talk.gapSeconds["right away"] ?? 0) * hz);
const n = gameNumbers();
const NOTE_KIND = "The talk notes: ";

const kept = new Map<number, ReturnType<typeof play>>();
const play = (seed: number) => {
  const talk = talkForANight({ seed });
  const night = runNight({ seed, hook: talk });
  const said = talk.takeSaid();
  const notes = talk.takeNotes();
  const options = { title: `seed ${seed}`, refereeProblems: night.refereeProblems };
  return { night, said, notes, without: nightInWords(night.events, n, options), withWord: nightInWords(night.events, n, { ...options, talkNotes: notes }) };
};
const nightOf = (seed: number) => {
  if (!kept.has(seed)) kept.set(seed, play(seed));
  return kept.get(seed) as ReturnType<typeof play>;
};
/** The tick stamped on a printed line, or null for a line with no stamp. */
const tickOf = (line: string): number | null => {
  const m = /^\[\d+:\d+\.\d+ tick\s+(\d+)\]/.exec(line);
  return m ? Number(m[1]) : null;
};

describe("the talk's notes in the night's printout", () => {
  it("seed 3, with the word: the note for B12.06 is printed on the tick it was passed over, in tick order", () => {
    const { said, notes, withWord } = nightOf(3);
    const offer = said.find((s) => s.what === "line" && s.lineId === "B12.05");
    expect(offer, "B12.05 is said").toBeTruthy();
    const tick = (offer as { endTick: number }).endTick + RIGHT_AWAY;
    const lines = withWord.split("\n");
    const mine = lines.filter((l) => l.includes(NOTE_KIND) && l.includes("B12.06"));
    expect(mine.length, "one printed note that names B12.06").toBe(1);
    expect(tickOf(mine[0]), "stamped with the tick it was passed over on").toBe(tick);
    expect(mine[0]).toMatch(/passed over/);
    expect(mine[0]).toContain("moment B12.m01");
    // Tick order: the stamped line before it is not later, the stamped line after it is not earlier.
    const stamped = lines.filter((l) => tickOf(l) !== null);
    const at = stamped.indexOf(mine[0]);
    expect(tickOf(stamped[at - 1]) as number).toBeLessThanOrEqual(tick);
    expect(tickOf(stamped[at + 1]) as number).toBeGreaterThanOrEqual(tick);
    // Every note the talk kept is printed, each once, as a line of the notes' own kind.
    expect(lines.filter((l) => tickOf(l) !== null && l.includes(`] ${NOTE_KIND}`)).length).toBe(notes.length);
    expect(notes.length).toBeGreaterThan(0);
  }, 120_000);

  for (const seed of [2, 3, 1987]) {
    it(`seed ${seed}: with the word every stamped line is in tick order wherever a note stands, and the notes taken out leave the printout without the word`, () => {
      const { withWord, without, notes } = nightOf(seed);
      const lines = withWord.split("\n");
      const stamped = lines.filter((l) => tickOf(l) !== null);
      stamped.forEach((l, i) => {
        if (!l.includes(`] ${NOTE_KIND}`)) return;
        if (i > 0) expect(tickOf(stamped[i - 1]) as number, l).toBeLessThanOrEqual(tickOf(l) as number);
        if (i + 1 < stamped.length && !stamped[i + 1].includes(`] ${NOTE_KIND}`)) expect(tickOf(stamped[i + 1]) as number, l).toBeGreaterThan(tickOf(l) as number);
      });
      // Without the word the printout holds no line of the notes' kind and no word of them.
      expect(without.includes(NOTE_KIND)).toBe(false);
      // With the word: the note lines and the two sentences about them taken out, it is the other, byte for byte.
      const taken = lines.filter((l) => !(tickOf(l) !== null && l.includes(`] ${NOTE_KIND}`)) && !l.startsWith("Lines that start \"The talk notes\"") && !l.startsWith("The talk kept "));
      expect(taken.join("\n")).toBe(without);
      expect(lines.length - taken.length).toBe(notes.length + 2);
    }, 120_000);
  }

  it("without the word the printout does not depend on the notes at all: the option left out and the option empty of meaning give the same bytes", () => {
    const { night } = nightOf(2);
    const options = { title: "seed 2", refereeProblems: night.refereeProblems };
    expect(nightInWords(night.events, n, { ...options, talkNotes: undefined })).toBe(nightInWords(night.events, n, options));
  }, 120_000);

  it("the tool: --notes prints seed 3's note for B12.06; without it the tool's printout holds no note, and is the one with --notes less its notes", () => {
    const run = (...more: string[]) => execFileSync(process.execPath, ["tools/night.mjs", "--seed", "3", "--hook", "src/talk/hook.ts", ...more], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    // The printout is everything up to the tool's own two closing lines ("Saved: ..." and the summary).
    const printout = (text: string) => text.slice(0, text.lastIndexOf("\nSaved: ") + 1);
    const plain = printout(run());
    const noted = printout(run("--notes"));
    expect(plain.includes(NOTE_KIND)).toBe(false);
    expect(noted.split("\n").filter((l) => l.includes(NOTE_KIND) && l.includes("B12.06")).length).toBe(1);
    expect(plain).toBe(nightInWords(nightOf(3).night.events, n, { title: "VR Poker - a night on paper, seed 3", refereeProblems: [], talkNote: "The talk is joined through the hook in src/talk/hook.ts." }) + "\n");
    expect(noted).toBe(nightInWords(nightOf(3).night.events, n, { title: "VR Poker - a night on paper, seed 3", refereeProblems: [], talkNote: "The talk is joined through the hook in src/talk/hook.ts.", talkNotes: nightOf(3).notes }) + "\n");
  }, 120_000);
});
