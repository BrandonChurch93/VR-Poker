// The music's credits (kit/12-SOUND.md: "The credit lines, by music.creditPattern, are shown on a Credits
// page in the game's help and written in CREDITS.md at the repo root. A build without them is not shipped.").
// The page's lines are made from the config; this test holds them to CREDITS.md letter for letter.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { copy, musicCredits } from "../src/copy";

const inCreditsFile = (): string[] => {
  const text = readFileSync("CREDITS.md", "utf8");
  const music = text.slice(text.indexOf("## Music"), text.indexOf("## Everything else"));
  return music.split("\n").filter((line) => line.startsWith("- ")).map((line) => line.slice(2));
};

describe("the Credits page and the music", () => {
  it("carries five credit lines for the music, and they are CREDITS.md's five, letter for letter and in order", () => {
    const fromFile = inCreditsFile();
    expect(fromFile.length).toBe(5);
    expect(musicCredits()).toEqual(fromFile);
    const onPage = copy.credits.lines.filter((line) => fromFile.includes(line));
    expect(onPage).toEqual(fromFile);
  });

  it("each line is the config's pattern with the piece's own title: the radio's four, then Donnie's tape", () => {
    const titles = [...config.music.radio.map((p) => p.title), config.music.tape.title];
    expect(titles.length).toBe(5);
    expect(new Set(titles).size).toBe(5);
    expect(config.music.creditPattern).toContain("<Title>");
    musicCredits().forEach((line, i) => {
      expect(line).toBe(config.music.creditPattern.replace("<Title>", titles[i]));
      expect(line).toContain(`"${titles[i]}"`);
      expect(line).toContain(config.music.artist);
      expect(line).toContain(config.music.licence);
      expect(line).toContain(config.music.licenceUrl);
      expect(line).not.toContain("<Title>");
    });
  });

  it("no longer says the music is supplied by Brandon Church (a builder's sentence, in no file of the kit)", () => {
    for (const line of copy.credits.lines) expect(line).not.toMatch(/supplied by/);
  });
});
