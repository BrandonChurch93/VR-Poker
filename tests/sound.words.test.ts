// The speech-to-text check: the words heard against the row's own, and the rule of two hearings
// (kit/addenda/009, section 5; the manager's call M24). No tool runs here: what a tool heard is given.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
// @ts-expect-error a plain module with no types
import { wordsOf, hearing, twoHearings, rowsInScene, numberWords } from "../pipeline/sound/lib/words.mjs";
// @ts-expect-error a plain module with no types
import { readLanguages, languageOf, languageKey, LANGUAGE_MODEL, MODELS, readData } from "../pipeline/sound/hear.mjs";

const same = JSON.parse(fs.readFileSync("config/showcase.json", "utf8")).elevenlabs.checks.sameWords;
const hear = (spoken: string, heard: string, more: object = {}) => hearing({ spoken, heard, same: same.same, syllables: same.wordless.syllables, ...more });

describe("the words heard against the row's words (kit/addenda/009, section 5)", () => {
  it("compares letters and digits only, case aside; a number is heard as digits or as words", () => {
    expect(wordsOf("[flat, a correction] Sixty.")).toEqual(["sixty"]);
    expect(wordsOf("60.")).toEqual(["sixty"]);
    expect(numberWords(125)).toEqual(["one", "hundred", "twenty", "five"]);
    expect(hear("Vince, about that forty I owe you.", "Vince, about that 40 I owe you.").pass).toBe(true);
    expect(hear("A hundred.", "100").pass).toBe(true);
    expect(hear("That's mine.", "THATS MINE").pass).toBe(true);
  });
  it("spellings that are the same word said are a short list, each logged with who added it", () => {
    expect(hear("Deal 'em.", "Deal them.").pass).toBe(true);
    expect(hear("Gimme two.", "Give me two.").pass).toBe(true);
    for (const s of same.same) expect(String(s.added).length).toBeGreaterThan(5);
  });
  it("laugh and breath syllables are not words where the row asks for a wordless sound, and are words where it does not", () => {
    expect(hear("Allergies.", "Ha ha ha. Allergies.", { wordless: true }).pass).toBe(true);
    expect(hear("Allergies.", "Ha ha ha. Allergies.").pass).toBe(false);
    expect(hear("", "Hmm.", { wordless: true }).pass).toBe(true);
  });
  it("a row heard as its own words only by the second hearing passes, and the record can keep both", () => {
    const first = hear("Ante.", "Handy.");
    const second = hear("Ante.", "Ante.");
    expect(first.pass).toBe(false);
    expect(twoHearings(first, second)).toMatchObject({ pass: true, fault: false, remake: false, by: "the second hearing" });
    expect(twoHearings(hear("Ante.", "Ante."), null)).toMatchObject({ pass: true, by: "the first hearing" });
  });
  it("a word said twice, heard so by both, is a fault of the take; a take is never failed on one hearing alone", () => {
    const a = hear("One.", "One. One.");
    expect(a.twice).toEqual(["one"]);
    expect(twoHearings(a, hear("One.", "1. 1."))).toMatchObject({ pass: false, fault: true, remake: true });
    expect(twoHearings(a, null)).toMatchObject({ pass: null, fault: false, remake: false, listenFirst: true });
    expect(twoHearings(a, hear("One.", "One."))).toMatchObject({ pass: true });
  });
  it("a word missing or a neighbour's word, heard so by both, is a fault", () => {
    expect(twoHearings(hear("Sixty, right.", "Right."), hear("Sixty, right.", "right"))).toMatchObject({ fault: true });
    const stray = hear("Sixty.", "Sixty. I'm", { after: "I'm working on it." });
    expect(stray.neighbour).toEqual(["im"]);
    expect(twoHearings(stray, hear("Sixty.", "60. I'm working", { after: "I'm working on it." }))).toMatchObject({ fault: true, verdict: expect.stringContaining("another row") });
  });
  it("another word in a word's place inside a scene starts no remake; on a line voiced alone it is that line's one remake", () => {
    const a = hear("Bets are twenty now.", "That's a twenty now.");
    const b = hear("Bets are twenty now.", "That's a 20 now.");
    expect(twoHearings(a, b, { alone: false })).toMatchObject({ pass: null, fault: false, remake: false, listenFirst: true });
    expect(twoHearings(a, b, { alone: true })).toMatchObject({ pass: false, fault: false, remake: true, listenFirst: true });
    // Two hearings that differ from the row and from each other: not a failed take, no remake unattended.
    expect(twoHearings(hear("Ante.", "Handy."), hear("Ante.", "Auntie."), { alone: true })).toMatchObject({ pass: null, fault: false, remake: false, listenFirst: true });
  });
  it("finds where each row's words lie in a scene by the words heard, whatever the service's timing data says", () => {
    const words = [
      { w: "Vince,", start: 0.0, end: 0.54 }, { w: "about", start: 0.96, end: 1.32 }, { w: "that", start: 1.32, end: 1.58 }, { w: "40", start: 1.58, end: 2.04 }, { w: "I", start: 2.04, end: 2.38 }, { w: "owe", start: 2.38, end: 2.54 }, { w: "you.", start: 2.54, end: 2.92 },
      { w: "60.", start: 3.4, end: 3.56 }, { w: "60,", start: 4.2, end: 4.44 }, { w: "right.", start: 4.7, end: 4.94 },
    ];
    const rows = [{ id: "D1.01", spoken: "Vince, about that forty I owe you." }, { id: "D1.02", spoken: "Sixty." }, { id: "c", spoken: "" }, { id: "D1.03", spoken: "Sixty, right." }];
    expect(rowsInScene(rows, words)).toEqual([
      { id: "D1.01", first: 0, firstEnd: 0.54, lastStart: 2.54, last: 2.92, heard: 7, of: 7 },
      { id: "D1.02", first: 3.4, firstEnd: 3.56, lastStart: 3.4, last: 3.56, heard: 1, of: 1 },
      { id: "c", first: null, firstEnd: null, lastStart: null, last: null, heard: 0, of: 0 },
      { id: "D1.03", first: 4.2, firstEnd: 4.44, lastStart: 4.7, last: 4.94, heard: 2, of: 2 },
    ]);
  });
});

describe("what the five scenes taught the rule (Dec 2, 2026; Decision B39)", () => {
  it("another word in a word's place at the edge of a cut is not a neighbour's word; a sum of money is its number and word; a laugh row is a laugh", async () => {
    // @ts-expect-error a plain module with no types
    const { hearing, twoHearings, wordsOf } = await import("../pipeline/sound/lib/words.mjs");
    const h = hearing({ spoken: "A signal for what?", heard: "The signal for what?", before: "It's the knee. The knee is a signal." });
    expect(h.neighbour).toEqual([]);
    expect(h.other).toEqual(["the"]);
    expect(twoHearings(h, h)).toMatchObject({ fault: false, remake: false, listenFirst: true });
    // A neighbour's words added at the edge still fail.
    const held = hearing({ spoken: "I was being polite.", heard: "told me that? I was being polite.", before: "You never told me that." });
    expect(held.neighbour).toEqual(["told", "me", "that"]);
    expect(twoHearings(held, held)).toMatchObject({ fault: true });
    expect(wordsOf("That is now a $3 whiskey")).toEqual(wordsOf("That is now a three-dollar whiskey"));
    const laugh = hearing({ spoken: "Heh.", heard: "Heh, heh, heh, heh." });
    expect(laugh).toMatchObject({ pass: true, laugh: 4 });
    expect(hearing({ spoken: "Heh.", heard: "Heh, right." }).pass).toBe(false);
    // B39: "Ah" where the row's sound_lead asks for a sigh is not a word.
    expect(hearing({ spoken: "Vince, again.", heard: "Ah, Vince, again.", wordless: true, syllables: ["ah"] })).toMatchObject({ pass: true, syllablesLeftOut: ["ah"] });
    expect(hearing({ spoken: "Vince, again.", heard: "Ah, Vince, again.", wordless: false, syllables: ["ah"] }).pass).toBe(false);
  });
});

describe("a breath syllable in the place of a word of the row is another word, not a breath left out", () => {
  it("'Ah, here we go.' for 'Oh, here we go.' is the same other word on both hearings: not a fault, to listen to first", async () => {
    // @ts-expect-error a plain module with no types
    const { hearing, twoHearings } = await import("../pipeline/sound/lib/words.mjs");
    const h = hearing({ spoken: "Oh, here we go.", heard: "Ah, here we go.", wordless: true, syllables: ["ah"] });
    expect(h).toMatchObject({ pass: false, missing: ["oh"], other: ["ah"], syllablesLeftOut: [] });
    expect(twoHearings(h, h)).toMatchObject({ fault: false, remake: false, listenFirst: true });
    expect(hearing({ spoken: "Oh, here we go.", heard: "Heh, oh, here we go. Ha ha.", wordless: true }).pass).toBe(true);
  });
});

// The lead's ruling B1368 (3), Dec 6, 2026, 1:15 AM MT: a row that is not in English is heard "with the model of
// many languages, the language handed over and not guessed. ... The language comes from a small table of your own
// under pipeline/sound that names the row and its language, with a test that every row in the table is a row of the
// script; hear.py and hear.mjs take it. The hearing is kept in audio/records/words-heard.json with the model's name
// and the language beside it. The model's licence is STATED by its page and is written so."
describe("the table of the rows' languages (pipeline/sound/row-languages.json; the lead's ruling B1368 (3))", () => {
  const table = readLanguages();
  const script = JSON.parse(fs.readFileSync("script/lines.json", "utf8")) as { id: string; kind: string; spoken?: string; text?: string }[];

  it("every row in the table is a row of the script, a line, with a language of two letters and the ruling that names it", () => {
    const ids = Object.keys(table.rows);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const row = script.find((l) => l.id === id);
      expect(row, id).toBeDefined();
      expect(row!.kind, id).toBe("line");
      expect(table.rows[id].language, id).toMatch(/^[a-z]{2}$/);
      expect(table.rows[id].language, id).not.toBe("en");
      expect(String(table.rows[id].rule), id).toMatch(/the lead's ruling B\d+/);
    }
    expect(ids).toEqual(["D1.157"]);
    expect(languageOf("D1.157")).toBe("sv");
    expect(languageOf("A3.16")).toBeNull();
  });

  it("the model is one of many languages and not one of the two English models; its licence is written as STATED by its page", () => {
    expect(LANGUAGE_MODEL).toBe("small");
    expect(table.model).toBe(LANGUAGE_MODEL);
    expect(MODELS).not.toContain(LANGUAGE_MODEL);
    expect(LANGUAGE_MODEL.endsWith(".en")).toBe(false);
    expect(table.licence).toContain("STATED by the model's page");
    expect(table.modelPage).toBe("https://huggingface.co/Systran/faster-whisper-small");
  });

  it("the hearing is kept by the file's sha256, the model and the language, with the model's name and the language beside it, and its words are the row's", () => {
    expect(languageKey("abc", "sv")).toBe("abc:small:sv");
    const heard = readData().heard as Record<string, { model: string; language?: string; languageBy?: string; file: string; text: string; words: { w: string }[] }>;
    for (const [id, row] of Object.entries(table.rows) as [string, { language: string }][]) {
      const kept = Object.entries(heard).filter(([key, h]) => key.endsWith(`:${LANGUAGE_MODEL}:${row.language}`) && h.file === `audio/voice/cuts/${id}.wav`);
      expect(kept.length, id).toBe(1);
      const h = kept[0]![1];
      expect(h.model, id).toBe(LANGUAGE_MODEL);
      expect(h.language, id).toBe(row.language);
      expect(h.languageBy, id).toContain("not guessed");
      const spoken = script.find((l) => l.id === id)!.spoken ?? script.find((l) => l.id === id)!.text ?? "";
      // Letters of any alphabet, case aside (wordsOf() keeps a to z only, and the row is not in English).
      const letters = (t: string) => t.toLowerCase().split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
      expect(letters(h.text), id).toEqual(letters(spoken));
    }
    // No hearing of an English model carries a language: the two ways are kept apart.
    expect(Object.entries(heard).filter(([key, h]) => key.split(":").length === 2 && h.language).length).toBe(0);
  });
});
