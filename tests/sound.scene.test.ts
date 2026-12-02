// A conversation cut into one file a row (kit/11-TALK.md, section 7; kit/addenda/004, sections 2 and 4).
// Signals and timing data are made here by arithmetic: nothing is bought and nothing is decoded.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { wordlessFiller, silentMark, textSent, sceneInputs, sceneCharacters, characterKinds, planCuts, checkCuts, clippedRows } from "../pipeline/sound/lib/scene.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const checks = JSON.parse(readFileSync(join(root, "config", "showcase.json"), "utf8")).elevenlabs.checks;
const rate = 48000;
const voices = { Sal: { id: "voice-sal" }, Vince: { id: "voice-vince" } };
type Row = { id: string; speaker: string; kind: string; v4?: string; text?: string; tag?: string | null };
type Timed = { c: string; s: number; e: number };
type Line = { name: string; pass: boolean; detail: string };

/** A scene's sound: a steady tone wherever `bursts` say, nothing at all elsewhere. */
const signal = (seconds: number, bursts: [number, number][]) => {
  const out = new Float32Array(Math.round(seconds * rate));
  for (const [a, b] of bursts) for (let i = Math.round(a * rate); i < Math.round(b * rate) && i < out.length; i++) out[i] = 0.5 * Math.sin((2 * Math.PI * 440 * i) / rate);
  return out;
};
/** A text's characters spread evenly from `s` to `e`. */
const spread = (text: string, s: number, e: number): Timed[] => [...text].map((c, i, all) => ({ c, s: s + ((e - s) * i) / all.length, e: s + ((e - s) * (i + 1)) / all.length }));
/** The service's answer for rows whose characters are timed as given. */
const answerOf = (rows: Row[], timed: Timed[][]) => {
  const all = timed.flat();
  let at = 0;
  const voice_segments = timed.map((t, i) => {
    const seg = { dialogue_input_index: i, character_start_index: at, character_end_index: at + t.length, start_time_seconds: t[0].s, end_time_seconds: t[t.length - 1].e, voice_id: voices[rows[i].speaker as "Sal" | "Vince"].id };
    at += t.length;
    return seg;
  });
  return { alignment: { characters: all.map((x) => x.c), character_start_times_seconds: all.map((x) => x.s), character_end_times_seconds: all.map((x) => x.e) }, voice_segments };
};
const plan = (rows: Row[], timed: Timed[][], mono: Float32Array) => planCuts(rows, sceneInputs(rows, voices), answerOf(rows, timed), mono, rate, checks);
const line = (id: string, speaker: string, v4: string): Row => ({ id, speaker, kind: "line", v4, tag: null });
const passed = (lines: Line[], name: string) => lines.find((l) => l.name === name)?.pass;

describe("what is sent for a row (the Builder's B10; addendum 004, section 4)", () => {
  const cue: Row = { id: "D1.r03", speaker: "Sal", kind: "cue", text: "a real laugh, three or four beats" };
  it("sends a line as its v4 exactly, and a cue or wordless sound as its bracketed text, a space and an ellipsis", () => {
    expect(wordlessFiller).toBe(" ...");
    expect(textSent(line("D1.11", "Sal", "[dry] Deal."))).toBe("[dry] Deal.");
    expect(textSent(cue)).toBe("[a real laugh, three or four beats] ...");
    expect(textSent({ ...cue, kind: "sound" })).toBe("[a real laugh, three or four beats] ...");
  });
  it("counts the filler's four characters in what the scene sends", () => {
    const inputs = sceneInputs([line("a", "Vince", "Hello."), cue], voices);
    expect(inputs.map((i: { voice_id: string }) => i.voice_id)).toEqual(["voice-vince", "voice-sal"]);
    expect(sceneCharacters(inputs)).toBe("Hello.".length + "[a real laugh, three or four beats]".length + 4);
  });
  it("gives a cue or wordless sound no spoken character: its filler is part of its sound", () => {
    const kinds: string[] = characterKinds(cue, textSent(cue));
    expect(kinds).not.toContain("w");
    expect(kinds.slice(-4)).toEqual([" ", "s", "s", "s"]);
  });
  it("counts a letter or a digit as spoken and a punctuation mark as not", () => {
    for (const c of ["a", "Z", "7", "0", "é"]) expect(silentMark.test(c)).toBe(false);
    for (const c of [".", ",", "!", "?", "…", "—", "'", ";", ":"]) expect(silentMark.test(c)).toBe(true);
  });
});

describe("where the cuts go (addendum 004)", () => {
  it("takes the wider of the two measures: sound by level and words by the timing data", () => {
    // Row a: its sound (0.40 to 1.10) is wider than its timing (0.50 to 1.00). Row b: its timing (1.80 to 2.60) is wider than its sound (2.00 to 2.40).
    const rows = [line("a", "Sal", "Hello"), line("b", "Vince", "Yes")];
    const cuts = plan(rows, [spread("Hello", 0.5, 1.0), spread("Yes", 1.8, 2.6)], signal(3, [[0.4, 1.1], [2.0, 2.4]]));
    expect(cuts[0].cut.start).toBeLessThanOrEqual(0.4);
    expect(cuts[0].cut.end).toBeGreaterThanOrEqual(1.1);
    expect(cuts[1].cut.start).toBeLessThanOrEqual(1.8 + 1e-9);
    expect(cuts[1].cut.end).toBeGreaterThanOrEqual(2.6 - 1e-9);
    // The level measure alone would have started b near 1.97 and ended it near 2.52.
    expect(cuts[1].soundCut.start).toBeGreaterThan(1.9);
    expect(cuts[1].soundCut.end).toBeLessThan(2.6);
    expect(cuts[0].boundaryAfter.silent).toBe(true);
    expect(checkCuts(cuts, 3, checks).every((l: Line) => l.pass)).toBe(true);
  });

  it("does not count a punctuation mark: the boundary lies in the silence after the last letter", () => {
    // The timing data gives the full stop of row a the stretch 1.00 to 1.60, which holds the silence and the first 0.10 s of row b's sound.
    const a = [...spread("Go", 0.5, 1.0), { c: ".", s: 1.0, e: 1.6 }];
    const rows = [line("a", "Vince", "Go."), line("b", "Sal", "Ha")];
    const cuts = plan(rows, [a, spread("Ha", 1.6, 2.0)], signal(2.6, [[0.5, 1.0], [1.5, 2.0]]));
    const t = cuts[0].boundaryAfter.t;
    expect(cuts[0].boundaryAfter.silent).toBe(true);
    expect(t).toBeGreaterThan(1.0);
    expect(t).toBeLessThan(1.5); // in the silence, not at 1.60 where the full stop ends, on row b's sound
    expect(cuts[0].letters.end).toBeCloseTo(1.0, 6); // the last letter, not the full stop
    expect(cuts[0].words.end).toBeCloseTo(1.6, 6);
    expect(cuts[1].cut.start).toBeLessThanOrEqual(1.5); // row b keeps the start of its own sound
    expect(clippedRows(cuts)).toEqual([]);
    expect(passed(checkCuts(cuts, 2.6, checks), "no word is clipped")).toBe(true);
    expect(passed(checkCuts(cuts, 2.6, checks), "each cut is placed in silence")).toBe(true);
  });

  it("counts a digit as a spoken character", () => {
    const rows = [line("a", "Vince", "Bet 7"), line("b", "Sal", "No")];
    const cuts = plan(rows, [spread("Bet 7", 0.5, 1.0), spread("No", 1.5, 2.0)], signal(2.5, [[0.5, 1.0], [1.5, 2.0]]));
    expect(cuts[0].letters.end).toBeCloseTo(1.0, 6); // the 7
  });

  it("never takes in a letter of the row beside it", () => {
    // Row a's sound ends 0.05 s before row b's first letter: the 0.12 s kept after a row's sound would reach into b.
    const rows = [line("a", "Sal", "One"), { id: "c", speaker: "Sal", kind: "cue", text: "a laugh" }, line("b", "Vince", "Two")];
    const cue = spread("[a laugh] ...", 1.05, 1.6);
    const cuts = plan(rows, [spread("One", 0.5, 1.0), cue, spread("Two", 1.75, 2.3)], signal(3, [[0.5, 1.0], [1.05, 1.6], [1.75, 2.3]]));
    for (let i = 0; i + 1 < cuts.length; i++) {
      expect(cuts[i].cut.end).toBeLessThanOrEqual(cuts[i + 1].cut.start + 1e-9);
      if (cuts[i + 1].letters) expect(cuts[i].cut.end).toBeLessThanOrEqual(cuts[i + 1].letters.start + 1e-9);
      if (cuts[i].letters) expect(cuts[i + 1].cut.start).toBeGreaterThanOrEqual(cuts[i].letters.end - 1e-9);
    }
    expect(cuts[0].cut.end).toBeLessThanOrEqual(1.05); // stopped in the 0.05 s of silence
    expect(cuts[1].words).toBeNull(); // the cue has no spoken character
    expect(cuts[1].letters).toBeNull();
    expect(cuts[1].sounding).toBe(true); // and is cut by its sound
    expect(cuts[1].cut.start).toBeLessThanOrEqual(1.05 + 1e-9);
    expect(cuts[1].cut.end).toBeGreaterThanOrEqual(1.6 - 1e-9);
    expect(checkCuts(cuts, 3, checks).every((l: Line) => l.pass)).toBe(true);
  });

  it("names the rows with a letter outside their cut, and no others", () => {
    const cut = (id: string, letters: { start: number; end: number } | null, start: number, end: number) => ({ id, letters, cut: { start, end } });
    const cuts = [cut("in", { start: 1.0, end: 2.0 }, 0.9, 2.1), cut("late", { start: 1.0, end: 2.0 }, 1.05, 2.1), cut("early", { start: 1.0, end: 2.0 }, 0.9, 1.9), cut("close", { start: 1.0, end: 2.0 }, 1.015, 1.99), cut("cue", null, 3, 4)];
    expect(clippedRows(cuts)).toEqual(["late", "early"]); // 0.02 s is allowed; a row with no letters cannot be clipped
    expect(clippedRows(cuts, 0)).toEqual(["late", "early", "close"]);
  });

  it("fails a scene with no silence between two rows", () => {
    const rows = [line("a", "Sal", "Run"), line("b", "Vince", "On")];
    const cuts = plan(rows, [spread("Run", 0.5, 1.2), spread("On", 1.2, 2.0)], signal(2.5, [[0.5, 2.0]]));
    expect(cuts[0].boundaryAfter.silent).toBe(false);
    const lines: Line[] = checkCuts(cuts, 2.5, checks);
    expect(passed(lines, "each cut is placed in silence")).toBe(false);
    expect(lines.find((l) => l.name === "each cut is placed in silence")?.detail).toContain("after a");
    expect(lines.every((l) => l.pass)).toBe(false);
  });
});

describe("the timing data covers the words that are said: letters and digits only (Decision B30; addendum 004, section 4)", () => {
  const name = "the timing data covers the words that are said";
  // One line voiced alone: 3.6 s of audio, sound from 0.3 to 3.3 s, silence at both ends.
  const total = 3.6;
  const mono = signal(total, [[0.3, 3.3]]);
  const rows = [line("A5.16", "Sal", "I call.")];
  it("passes a made-up take whose last full stop ends 0.08 s past the end of the audio", () => {
    // The letters end at 3.3 s; the timing data hands the silence after them to the full stop, which ends at 3.68 s.
    const timed = [...spread("I call", 0.3, 3.3), { c: ".", s: 3.3, e: total + 0.08 }];
    const lines: Line[] = checkCuts(plan(rows, [timed], mono), total, checks);
    expect(passed(lines, name)).toBe(true);
    expect(lines.find((l) => l.name === name)?.detail).toContain("only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): A5.16");
    expect(lines.every((l) => l.pass)).toBe(true);
  });
  it("fails a made-up take whose last letter ends past the end of the audio", () => {
    // The same take, but the last letter itself runs to 3.68 s: a word that the audio does not hold whole.
    const timed = [...spread("I cal", 0.3, 3.0), { c: "l", s: 3.0, e: total + 0.08 }, { c: ".", s: total + 0.08, e: total + 0.1 }];
    const lines: Line[] = checkCuts(plan(rows, [timed], mono), total, checks);
    expect(passed(lines, name)).toBe(false);
    expect(lines.find((l) => l.name === name)?.detail).toContain(`rows with a letter or digit timed outside the scene's ${total.toFixed(3)} s: A5.16`);
  });
  it("still fails a digit past the end, and still passes a mark that ends inside the tolerance", () => {
    const digit = [...spread("Bet ", 0.3, 2.0), { c: "5", s: 2.0, e: total + 0.08 }];
    expect(passed(checkCuts(plan([line("A6.22", "Sal", "Bet 5")], [digit], mono), total, checks), name)).toBe(false);
    const inside = [...spread("I call", 0.3, 3.3), { c: ".", s: 3.3, e: total + 0.01 }];
    const lines: Line[] = checkCuts(plan(rows, [inside], mono), total, checks);
    expect(passed(lines, name)).toBe(true);
    expect(lines.find((l) => l.name === name)?.detail).toContain("(Decision B30; kit/addenda/004, section 4): none");
  });
});

describe("a cut is placed by the sound and proven by the words heard (kit/addenda/009, section 3; the manager's call M22)", () => {
  const word = (w: string, start: number, end: number) => ({ w, start, end });
  const planHeard = (rows: Row[], timed: Timed[][], mono: Float32Array, words: { w: string; start: number; end: number }[]) => planCuts(rows, sceneInputs(rows, voices), answerOf(rows, timed), mono, rate, checks, { lead: 0.03, tail: 0.12, reach: 0.1 }, { words, same: [] });
  it("a scene whose timing data is shifted by 0.8 s is still cut in its silences and passes", () => {
    const rows = [line("a", "Sal", "Hello there"), line("b", "Vince", "Yes"), line("c", "Sal", "Fine")];
    const bursts: [number, number][] = [[0.4, 1.1], [1.5, 2.0], [2.5, 3.0]];
    const mono = signal(4, bursts);
    // The service's letters lie 0.8 s after the sound of their words.
    const timed = [spread("Hello there", 1.2, 1.9), spread("Yes", 2.3, 2.8), spread("Fine", 3.3, 3.8)];
    const words = [word("Hello", 0.42, 0.7), word("there", 0.7, 1.08), word("Yes.", 1.52, 1.95), word("Fine.", 2.55, 2.95)];
    const cuts = planHeard(rows, timed, mono, words);
    cuts.forEach((c: { cut: { start: number; end: number }; boundaryAfter: { t: number; silent: boolean; by: string } | null }, i: number) => {
      expect(c.cut.start).toBeLessThanOrEqual(bursts[i][0]);
      expect(c.cut.end).toBeGreaterThanOrEqual(bursts[i][1]);
      if (i > 0) expect(c.cut.start).toBeGreaterThanOrEqual(bursts[i - 1][1]); // nothing of the row before
      if (c.boundaryAfter) expect(c.boundaryAfter).toMatchObject({ silent: true, by: "the words heard" });
    });
    expect(cuts[0].boundaryAfter.t).toBeGreaterThan(1.1);
    expect(cuts[0].boundaryAfter.t).toBeLessThan(1.5);
    expect(cuts[1].boundaryAfter.t).toBeGreaterThan(2.0);
    expect(cuts[1].boundaryAfter.t).toBeLessThan(2.5);
    const lines: Line[] = checkCuts(cuts, 4, checks);
    expect(lines.filter((l) => !l.pass).map((l) => l.name)).toEqual([]);
    expect(passed(lines, "each boundary lies in a measured silence found by the words heard")).toBe(true);
    // The rule it replaces, on the same scene: the first row's cut runs on through the second row's sound.
    const old = plan(rows, timed, mono);
    expect(old[0].cut.end).toBeGreaterThan(2.0);
  });
  it("a lead sound stays in its own row's file, and so does the sound of a cue row", () => {
    // Row b opens with a wordless sound (1.3 to 1.8) before its word (2.1 to 2.6).
    const b: Row & { sound_lead: string } = { ...line("b", "Vince", "[laughs] Yes"), sound_lead: "laughs" };
    const rows = [line("a", "Sal", "Hello"), b];
    const mono = signal(3.2, [[0.3, 0.9], [1.3, 1.8], [2.1, 2.6]]);
    const timed = [spread("Hello", 0.3, 0.9), spread("[laughs] Yes", 1.3, 2.6)];
    const words = [word("Hello.", 0.3, 0.9), word("Yes.", 2.1, 2.6)];
    const cuts = planHeard(rows, timed, mono, words);
    expect(cuts[0].boundaryAfter.t).toBeGreaterThan(0.9);
    expect(cuts[0].boundaryAfter.t).toBeLessThan(1.3);
    expect(cuts[0].boundaryAfter.how).toContain("first measured silence after the last word");
    expect(cuts[1].cut.start).toBeLessThanOrEqual(1.3);
    expect(cuts[1].cut.end).toBeGreaterThanOrEqual(2.6);
    expect(cuts[0].cut.end).toBeLessThanOrEqual(1.3);
    // The same sound with no lead named on the row: the boundary is the last silence before the row's first word.
    const plainRows = [line("a", "Sal", "Hello"), line("b", "Vince", "[laughs] Yes")];
    const plain = planHeard(plainRows, timed, mono, words);
    expect(plain[0].boundaryAfter.t).toBeGreaterThan(1.8);
    expect(plain[0].boundaryAfter.t).toBeLessThan(2.1);
    // A cue row between two lines keeps its own sound: cut after the last word before it and before the first word after it.
    const cue: Row = { id: "r", speaker: "Vince", kind: "cue", text: "a short laugh" };
    const three = [line("a", "Sal", "Hello"), cue, line("c", "Sal", "Yes")];
    const cuts3 = planHeard(three, [spread("Hello", 0.3, 0.9), spread(textSent(cue), 1.3, 1.8), spread("Yes", 2.1, 2.6)], mono, words);
    expect(cuts3[1].cut.start).toBeGreaterThanOrEqual(0.9);
    expect(cuts3[1].cut.start).toBeLessThanOrEqual(1.3);
    expect(cuts3[1].cut.end).toBeGreaterThanOrEqual(1.8);
    expect(cuts3[1].cut.end).toBeLessThanOrEqual(2.1);
  });
  it("a cut that holds a neighbour's word fails, by two hearings; and a join with no measured silence is a fault of the scene", async () => {
    // @ts-expect-error a plain module with no types
    const { hearing, twoHearings } = await import("../pipeline/sound/lib/words.mjs");
    const first = hearing({ spoken: "Sixty.", heard: "Sixty. I'm", after: "I'm working on it." });
    const second = hearing({ spoken: "Sixty.", heard: "60. I'm", after: "I'm working on it." });
    expect(twoHearings(first, second)).toMatchObject({ pass: false, fault: true });
    expect(first.neighbour).toEqual(["im"]);
    // A cut without its first word fails too (both hear it missing).
    expect(twoHearings(hearing({ spoken: "Sixty, right." , heard: "Right." }), hearing({ spoken: "Sixty, right.", heard: "right" }))).toMatchObject({ fault: true });
    // No silence between the words of two rows: the boundary is not silent and the scene's check fails.
    const rows = [line("a", "Sal", "Hello"), line("b", "Vince", "Yes")];
    const cuts = planHeard(rows, [spread("Hello", 0.3, 1.0), spread("Yes", 1.0, 1.6)], signal(2, [[0.3, 1.6]]), [word("Hello.", 0.3, 1.0), word("Yes.", 1.0, 1.6)]);
    expect(cuts[0].boundaryAfter.silent).toBe(false);
    expect(passed(checkCuts(cuts, 2, checks), "each boundary lies in a measured silence found by the words heard")).toBe(false);
  });
});

describe("after a wordless row the join is placed by level, not by where the next word was heard (Decision B68)", () => {
  const word = (w: string, start: number, end: number) => ({ w, start, end });
  /** A scene's sound from stretches of a tone, each with its own level. */
  const stretches = (seconds: number, list: [number, number, number][]) => {
    const out = new Float32Array(Math.round(seconds * rate));
    for (const [a, b, level] of list) for (let i = Math.round(a * rate); i < Math.round(b * rate) && i < out.length; i++) out[i] = level * Math.sin((2 * Math.PI * 440 * i) / rate);
    return out;
  };
  // "Hello", then a laugh of four fading beats (silences of 0.15 to 0.18 s between them), 0.30 s of silence, "Yes".
  const laugh: [number, number, number][] = [[1.3, 1.4, 0.5], [1.55, 1.65, 0.35], [1.8, 1.9, 0.25], [2.08, 2.2, 0.15]];
  const mono = stretches(3.6, [[0.3, 0.9, 0.5], ...laugh, [2.5, 3.0, 0.5]]);
  const sound: Row = { id: "b", speaker: "Vince", kind: "sound", text: "laughs", tag: null };
  const rows = [line("a", "Sal", "Hello"), sound, line("c", "Sal", "Yes")];
  const timed = [spread("Hello", 0.3, 0.9), spread(textSent(sound), 1.3, 2.2), spread("Yes", 2.5, 3.0)];
  const cutsWith = (yesHeardAt: number) => planCuts(rows, sceneInputs(rows, voices), answerOf(rows, timed), mono, rate, checks, { lead: 0.03, tail: 0.12, reach: 0.1 }, { words: [word("Hello.", 0.3, 0.9), word("Yes.", yesHeardAt, 3.0)], same: [] });

  it("a laugh of four fading beats followed by a word heard 0.5 s early keeps its last beat", () => {
    const cuts = cutsWith(2.0); // the word sounds from 2.5 s; the tool heard it start at 2.0 s, inside the laugh
    const join = cuts[1].boundaryAfter;
    expect(join.silent).toBe(true);
    expect(join.afterWordless).toBe(true);
    expect(join.how).toContain("Decision B68");
    expect(join.silenceAt.from).toBeGreaterThanOrEqual(2.19);
    expect(join.silenceAt.to).toBeLessThanOrEqual(2.51);
    expect(join.firstWordHeardAt).toBe(2.0);
    // The laugh's file holds all four beats; the word's file holds none of them and all of the word.
    expect(cuts[1].cut.start).toBeLessThanOrEqual(1.3);
    expect(cuts[1].cut.end).toBeGreaterThanOrEqual(2.2);
    expect(cuts[2].cut.start).toBeGreaterThanOrEqual(2.2);
    expect(cuts[2].cut.start).toBeLessThanOrEqual(2.5);
    expect(cuts[2].cut.end).toBeGreaterThanOrEqual(3.0);
  });

  it("the same join where the word was heard in its place", () => {
    const cuts = cutsWith(2.5);
    expect(cuts[1].boundaryAfter.silenceAt.from).toBeGreaterThanOrEqual(2.19);
    expect(cuts[1].cut.end).toBeGreaterThanOrEqual(2.2);
  });

  it("a join after a row of words is placed as before, by the next row's first word", () => {
    const cuts = cutsWith(2.0);
    expect(cuts[0].boundaryAfter.afterWordless).toBeUndefined();
    expect(cuts[0].boundaryAfter.how).toContain("first measured silence after the last word");
  });
});
