// The manager's call M48 (Dec 2, 2026, 10:04 AM MT): for the eight rows whose own words name sounds apart in time
// (M44 and M47), the remake of a take that failed "one sound, no hole" gets the manager's sentence in place of the
// buyer's. No call, no sound file: the rules are pure. The last test reads the list of sounds to prove "no other row".
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// @ts-expect-error a plain module of the pipeline
import { remakeWords, NAMED_APART_SENTENCE, ONE_SOUND_SENTENCE, SEPARATE_SENTENCE } from "../pipeline/sound/lib/remakewords.mjs";
// @ts-expect-error a plain module of the pipeline
import { NAMED_APART } from "../pipeline/sound/lib/pieces.mjs";

const EIGHT = ["crackers.string", "tape.load", "coins.scatter", "camera.shot", "flare.strike", "tonic.splash", "tonic.grow", "rocket.launch"];
const HOLE = "one sound, no hole";
const row = (id: string) => ({ id, prompt: `The words of ${id}.` });

describe("the remake's words (kit/12-SOUND.md, section 4; M48)", () => {
  it("the sentence is the manager's, word for word, and it is not the buyer's", () => {
    expect(NAMED_APART_SENTENCE).toBe("Every sound named here is heard, each closely after the one before, with no long silence between them.");
    expect(ONE_SOUND_SENTENCE).toBe("One single continuous sound from start to finish, with no pause in it.");
  });
  it("each of the eight rows gets the manager's sentence after its own words, and not the buyer's", () => {
    expect(Object.keys(NAMED_APART).sort()).toEqual([...EIGHT].sort());
    for (const id of EIGHT) {
      const words = remakeWords(row(id), HOLE);
      expect(words, id).toBe(`The words of ${id}. ${NAMED_APART_SENTENCE}`);
      expect(words.includes(ONE_SOUND_SENTENCE), id).toBe(false);
      // The note on the ledger after `roads --none` begins with the same check's name.
      expect(remakeWords(row(id), `${HOLE}; no cut of the take passes`), id).toBe(words);
    }
  });
  it("a row that is not one of the eight gets the buyer's sentence as before, and never the manager's", () => {
    for (const id of ["coins.break", "rocket.skitter", "ext.start", "clip.on", "dice.floor", "beer.cap", "menu.pick"]) {
      const words = remakeWords(row(id), HOLE);
      expect(words, id).toBe(`The words of ${id}. ${ONE_SOUND_SENTENCE}`);
      expect(words.includes(NAMED_APART_SENTENCE), id).toBe(false);
    }
  });
  it("nothing else of the remake changes: the other checks' words are as they were, for the eight too", () => {
    for (const id of ["crackers.string", "menu.pick"]) {
      expect(remakeWords(row(id), "separate pieces"), id).toBe(`The words of ${id}. ${SEPARATE_SENTENCE}`);
      expect(remakeWords(row(id), "length"), id).toBeNull();
      expect(remakeWords(row(id), "not silent"), id).toBeNull();
    }
  });
  it("over the whole list of sounds: the eight rows get the manager's sentence and no other row does; no word of a row changes", () => {
    const sounds = JSON.parse(readFileSync(join(__dirname, "..", "sound/sounds.json"), "utf8")).sounds as { id: string; prompt: string }[];
    const got = sounds.filter((s) => remakeWords(s, HOLE).endsWith(NAMED_APART_SENTENCE)).map((s) => s.id);
    expect(got.sort()).toEqual([...EIGHT].sort());
    for (const s of sounds) {
      const words = remakeWords(s, HOLE) as string;
      expect(words.startsWith(`${s.prompt} `), s.id).toBe(true);
      expect(words.slice(s.prompt.length + 1), s.id).toBe(EIGHT.includes(s.id) ? NAMED_APART_SENTENCE : ONE_SOUND_SENTENCE);
    }
  });
});
