// THE SOUND'S COPY OF THE WORD RULE AGREES WITH THE TALK'S (the lead's B11204, Dec 17, 2026).
// A held voice that is stopped at a word's end is ended by the player at the end of the word IT is saying
// (src/sound/player.ts, restOfWord). The sound imports no talk file, so that rule is the talk's own
// (src/talk/captions.ts, endOfWordTick) written a second time. Here the two are asked the same question for
// every line of the list that has checked word times, on every tick of the line, with the list read from disk
// as the page reads it: they must give the same tick. No tick is written by hand. Nobody here can hear.
import { beforeAll, expect, test } from "vitest";
import { config } from "../src/core/config";
import { sound as shipped } from "../src/sound";
import { restOfWord } from "../src/sound/player";
import { readTheList } from "../src/sound/testing/listread";
import { endOfWordTick, wordTimesOf } from "../src/talk/captions";
import { LINES } from "../src/talk/data";

const hz = config.clock.tickHz;
beforeAll(async () => {
  await readTheList();
});

test("on every tick of every timed line the player's rest of the word is the talk's end of the word, less the place", () => {
  let lines = 0, ticks = 0, inAWord = 0, most = 0;
  const differ: string[] = [];
  const onlyTalk: string[] = [], onlySound: string[] = [];
  for (const row of LINES) {
    if (row.kind !== "line") continue;
    const times = wordTimesOf(row.id), timing = shipped.lineTiming(row.id);
    const soundHas = timing !== undefined && timing.passed === true && timing.words.length > 0;
    if (times && !soundHas) onlyTalk.push(row.id);
    if (!times && soundHas) onlySound.push(row.id);
    if (!times || !soundHas) continue;
    lines++;
    const last = Math.ceil(times[times.length - 1].end * hz) + 2;
    for (let place = 0; place <= last; place++) {
      ticks++;
      const talk = endOfWordTick(row.id, 0, Number.MAX_SAFE_INTEGER, place, times) - place;
      const rest = restOfWord(timing, place, 1, hz);
      if (rest > 0) inAWord++;
      most = Math.max(most, rest);
      if (rest !== talk && differ.length < 12) differ.push(`${row.id} at ${place}: the talk ${talk}, the player ${rest}`);
    }
  }
  console.log(`RECEIPT word rest: lines with checked word times ${lines}; ticks asked ${ticks}; of them inside a word ${inAWord}; the longest rest of a word ${most} ticks; the two differ on ${differ.length} [${differ.join("; ")}]; times the talk has and the player's list has not ${onlyTalk.length} [${onlyTalk.slice(0, 6).join(" ")}]; the other way ${onlySound.length} [${onlySound.slice(0, 6).join(" ")}]`);
  expect(lines).toBeGreaterThan(0);
  expect(inAWord).toBeGreaterThan(0);
  expect(differ).toEqual([]);
  // The two read the one list: neither has word times for a line that the other has not.
  expect(onlyTalk).toEqual([]);
  expect(onlySound).toEqual([]);
});

test("no checked times, times that did not pass, no words, or a row not played at the file's own rate: no rest, the voice is ended on the row's tick", () => {
  const some = LINES.find((row) => row.kind === "line" && wordTimesOf(row.id) && shipped.lineTiming(row.id)?.passed === true);
  expect(some).toBeDefined();
  const timing = shipped.lineTiming(some!.id)!;
  // A tick inside the line's first word, found from the list's own times.
  const first = timing.words[0];
  const place = Math.floor(((first.start + first.end) / 2) * hz);
  expect(restOfWord(timing, place, 1, hz), "the control: inside a word the rest is more than nothing").toBeGreaterThan(0);
  expect(restOfWord(undefined, place, 1, hz)).toBe(0);
  expect(restOfWord({ ...timing, passed: false }, place, 1, hz)).toBe(0);
  expect(restOfWord({ ...timing, words: [] }, place, 1, hz)).toBe(0);
  expect(restOfWord(timing, place, 1.5, hz)).toBe(0);
});
