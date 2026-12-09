import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module with no types
import { hearing, readSameWords } from "../pipeline/sound/lib/words.mjs";

describe("B4243 / B4289: wordless syllables bah, ohh, ohhh, ooh (F1.07, F1.09, F1.36, F1.37)", () => {
  const cfg = JSON.parse(readFileSync("config/showcase.json", "utf8"));
  const { wordless } = readSameWords(cfg);

  it("lists bah, ohh, ohhh, ooh in elevenlabs.checks.sameWords.wordless.syllables", () => {
    for (const s of ["bah", "ohh", "ohhh", "ooh"]) {
      expect(wordless.syllables).toContain(s);
    }
  });

  it("treats bah, ohh, ohhh, ooh as wordless sounds when wordless is true and as words when wordless is false", () => {
    for (const s of ["Bah.", "Ohh.", "Ohhh.", "Ooh."]) {
      expect(hearing({ spoken: "", heard: s, wordless: true, same: [], syllables: wordless.syllables }).pass).toBe(true);
      expect(hearing({ spoken: "", heard: s, wordless: false, same: [], syllables: wordless.syllables }).pass).toBe(false);
    }
  });
});
