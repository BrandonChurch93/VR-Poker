// The speech-to-text check: the words heard against the row's own, and the rule of two hearings
// (kit/addenda/009, section 5; the manager's call M24). No tool runs here: what a tool heard is given.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
// @ts-expect-error a plain module with no types
import { wordsOf, hearing, twoHearings, rowsInScene, numberWords } from "../pipeline/sound/lib/words.mjs";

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
