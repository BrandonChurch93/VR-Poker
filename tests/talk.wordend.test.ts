// A line of level 3 or 4 that is stopped for a line of level 1 or 2 stops "at the end of the word being said"
// (kit/11-TALK.md, section 4, Interruption). Where the line is said with its voice file and the list of
// sounds holds checked word times for it, the word is the file's own word. Where it is not, the words are
// shared out over the line's time by characters, as they were before.
// The list is the one on disk (public/audio/manifest.json), read as the page reads it. No tick is written
// here by hand: every expected tick is worked out from the list's own word times and the config's numbers.
import { beforeAll, describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import { sound } from "../src/sound";
import { readTheList } from "../src/sound/testing/listread";
import { createBench, type Bench } from "../src/talk/bench";
import { endOfWordTick, silentSeconds, useWordTimes, wordTimesOf, type WordTime } from "../src/talk/captions";
import { LINE, LINES, MOMENT } from "../src/talk/data";
import type { Said } from "../src/talk/facts";

const hz = config.clock.tickHz;
const T = config.talk;
const sec = (s: number) => Math.round(s * hz);
/** A file's time in ticks, held to a millionth so that a time that falls on a tick is that tick. */
const inTicks = (seconds: number) => Math.round(seconds * hz * 1e6) / 1e6;
const lengthOf = (lineId: string) => Math.max(1, Math.round((sound.lineSeconds(lineId) as number) * hz));
/** The rule as it was, and as it stays for a line with no word times: the words spread evenly by characters. */
const byCharacters = (lineId: string, start: number, end: number, now: number): number => {
  const text = (LINE.get(lineId) as { spoken: string }).spoken;
  const at = Math.floor(((now - start) / (end - start)) * text.length);
  let space = text.indexOf(" ", Math.max(0, at));
  if (space < 0) space = text.length;
  return Math.min(end, Math.max(now, start + Math.ceil((space / text.length) * (end - start))));
};
/** The word of the file that is being said `at` ticks into the line: begun before it, not ended by it. */
const wordAt = (times: readonly WordTime[], at: number) => times.find((w) => inTicks(w.start) < at && at < inTicks(w.end));
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");

/** The list's word times by row, kept here so a test can empty the store and fill it again. */
let listed: Map<string, readonly WordTime[]>;
const fillStore = () => useWordTimes({ items: Object.fromEntries([...listed].map(([id, words]) => [id, { timing: { passed: true, words } }])) });

beforeAll(async () => {
  await readTheList();
  listed = new Map();
  for (const row of LINES) {
    const times = wordTimesOf(row.id);
    if (row.kind === "line" && times && sound.lineSeconds(row.id) !== undefined) listed.set(row.id, times);
  }
});

describe("the end of the word being said, by the voice file's own word times", () => {
  test("the list on disk times the words of D4.05 and D1.127, and of most spoken lines", () => {
    expect(listed.size).toBeGreaterThan(500);
    expect(listed.get("D4.05")?.map((w) => w.w)).toEqual(["I", "heard", "he", "doesn't", "even", "like", "Florida."]);
    expect(listed.get("D1.127")?.map((w) => w.w)).toEqual(["She", "testified."]);
  });

  test("D4.05 stopped while 'like' is being said: the stop is the first tick 'like' has ended by, before 'Florida.' begins", () => {
    const times = listed.get("D4.05") as readonly WordTime[];
    const end = lengthOf("D4.05");
    const like = times[5];
    const florida = times[6];
    expect(like.w).toBe("like");
    // Every tick on which 'like' is being said, the first to the last.
    const first = Math.floor(inTicks(like.start)) + 1;
    const last = Math.ceil(inTicks(like.end)) - 1;
    expect(last).toBeGreaterThan(first);
    for (let due = first; due <= last; due++) {
      const stop = endOfWordTick("D4.05", 0, end, due, times);
      expect(stop, `due ${due}`).toBe(Math.ceil(inTicks(like.end)));
      expect(stop).toBeGreaterThanOrEqual(inTicks(like.end));
      expect(stop).toBeLessThanOrEqual(inTicks(florida.start));
      // The same from any start tick.
      expect(endOfWordTick("D4.05", 5000, 5000 + end, 5000 + due, times)).toBe(5000 + stop);
    }
    // The control: by characters the same due ticks stop inside 'like' on some of them. That is the fault.
    const insideByCharacters = [];
    for (let due = first; due <= last; due++) if (wordAt(times, byCharacters("D4.05", 0, end, due))) insideByCharacters.push(due);
    expect(insideByCharacters.length).toBeGreaterThan(0);
    console.log(`MEASURED D4.05 (${end} ticks): 'like' is being said on ticks ${first}..${last} of the line; with the file's word times every one of them stops on tick ${Math.ceil(inTicks(like.end))}; by characters ${insideByCharacters.length} of ${last - first + 1} stop inside a word of the file`);
  });

  test("a different line, D1.127, stopped while 'testified.' is being said: the stop is the first tick the word has ended by", () => {
    const times = listed.get("D1.127") as readonly WordTime[];
    const end = lengthOf("D1.127");
    const word = times[1];
    const first = Math.floor(inTicks(word.start)) + 1;
    const last = Math.ceil(inTicks(word.end)) - 1;
    let worstByCharacters = 0;
    for (let due = first; due <= last; due++) {
      const stop = endOfWordTick("D1.127", 0, end, due, times);
      expect(stop, `due ${due}`).toBe(Math.min(end, Math.ceil(inTicks(word.end))));
      const old = byCharacters("D1.127", 0, end, due);
      if (wordAt(times, old)) worstByCharacters = Math.max(worstByCharacters, inTicks(word.end) - old);
    }
    // The control: by characters the word is cut with more than half a second of it unsaid.
    expect(worstByCharacters / hz).toBeGreaterThan(0.5);
    console.log(`MEASURED D1.127 (${end} ticks): 'testified.' is being said on ticks ${first}..${last}; with the file's word times every one stops on tick ${Math.min(end, Math.ceil(inTicks(word.end)))}; by characters the worst stop leaves ${((worstByCharacters / hz) * 1000).toFixed(0)} ms of the word unsaid`);
  });

  test("every timed line, every tick a higher line can come due on: never before that tick, never after the line's end, never inside a word, and no word begun after that tick is let through", () => {
    let dues = 0;
    let inWord = 0;
    let between = 0;
    let pairs = 0;
    let touching = 0;
    let wouldCross = 0;
    let gaveUpMost = 0;
    let waitedMost = 0;
    let oldInside = 0;
    for (const [lineId, times] of listed) {
      const end = lengthOf(lineId);
      for (let i = 0; i + 1 < times.length; i++) {
        pairs++;
        if (inTicks(times[i + 1].start) <= inTicks(times[i].end)) touching++;
        if (Math.ceil(inTicks(times[i].end)) > inTicks(times[i + 1].start)) wouldCross++;
      }
      for (let due = 0; due <= end; due++) {
        dues++;
        const stop = endOfWordTick(lineId, 0, end, due, times);
        const at = `${lineId} due ${due} stop ${stop}`;
        expect(stop, at).toBeGreaterThanOrEqual(due);
        expect(stop, at).toBeLessThanOrEqual(end);
        expect(Number.isInteger(stop), at).toBe(true);
        const said = wordAt(times, due);
        if (!said) {
          // No word is being said: the line stops on the tick itself.
          between++;
          expect(stop, at).toBe(due);
        } else {
          inWord++;
          waitedMost = Math.max(waitedMost, stop - due);
          // The word is let out: the stop is at its end, or less than one tick before it where the next word
          // begins on that same end (the two touch in the file) and the end is between two ticks.
          const left = inTicks(said.end) - stop;
          if (left > 0 && stop < end) {
            const next = times[times.indexOf(said) + 1];
            expect(left, at).toBeLessThan(1);
            expect(next && Math.ceil(inTicks(said.end)) > inTicks(next.start), at).toBe(true);
            gaveUpMost = Math.max(gaveUpMost, left);
          }
        }
        // No word that had not begun by the due tick is begun before the stop.
        for (const w of times) if (inTicks(w.start) >= due) expect(inTicks(w.start), `${at}: '${w.w}' is let begin`).toBeGreaterThanOrEqual(stop);
        if (wordAt(times, byCharacters(lineId, 0, end, due))) oldInside++;
      }
    }
    expect(inWord).toBeGreaterThan(0);
    expect(between).toBeGreaterThan(0);
    // The control: the rule by characters does stop inside words of the files, on a large share of the ticks.
    expect(oldInside / dues).toBeGreaterThan(0.2);
    console.log(
      `MEASURED ${listed.size} timed lines, ${dues} due ticks: a word is being said on ${inWord}, none on ${between}; the longest wait for a word's end ${waitedMost} ticks (${(waitedMost / hz).toFixed(3)} s). ` +
        `${pairs} pairs of words that follow each other: ${touching} touch (the next begins on the end), none overlap more; on ${wouldCross} of them the first tick after the end would fall inside the next word, and the stop is the tick before, giving up at most ${((gaveUpMost / hz) * 1000).toFixed(1)} ms of the word's end. ` +
        `By characters ${oldInside} of the ${dues} due ticks (${((100 * oldInside) / dues).toFixed(1)}%) stop inside a word of the file.`,
    );
  });

  test("two words that touch in the file: the stop one tick short of the first word's end is never before the tick the higher line came due on, and never after the next word begins", () => {
    let pairs = 0;
    let cases = 0;
    let onTheDueTick = 0;
    let shortMost = 0;
    for (const [lineId, times] of listed) {
      const end = lengthOf(lineId);
      for (let i = 0; i + 1 < times.length; i++) {
        const begins = inTicks(times[i].start);
        const ends = inTicks(times[i].end);
        const next = inTicks(times[i + 1].start);
        // The pairs the rule gives a tick up on: the first tick the word has ended by lies after the next word's start.
        if (!(Math.ceil(ends) > next)) continue;
        pairs++;
        // Every tick the first word is being said on: begun before it, not ended by it.
        const first = Math.floor(begins) + 1;
        const last = Math.ceil(ends) - 1;
        expect(last, `${lineId} '${times[i].w}'`).toBeGreaterThanOrEqual(first);
        for (let due = first; due <= last; due++) {
          cases++;
          const stop = endOfWordTick(lineId, 0, end, due, times);
          const at = `${lineId} '${times[i].w}' then '${times[i + 1].w}', due ${due}, stop ${stop}`;
          // Never before the request, and the same tick for every request inside the word.
          expect(stop, at).toBeGreaterThanOrEqual(due);
          expect(stop, at).toBe(Math.min(end, Math.floor(ends)));
          // No part of the next word is said before the stop, and less than one tick of this word's end is given up.
          expect(stop, at).toBeLessThanOrEqual(next);
          expect(ends - stop, at).toBeGreaterThanOrEqual(0);
          expect(ends - stop, at).toBeLessThan(1);
          shortMost = Math.max(shortMost, ends - stop);
          // From any start tick the same.
          expect(endOfWordTick(lineId, 7000, 7000 + end, 7000 + due, times), at).toBe(7000 + stop);
          if (stop === due) onTheDueTick++;
        }
        // The closest a request can come: the last tick the word is being said on. There the stop is that very tick.
        expect(endOfWordTick(lineId, 0, end, last, times), `${lineId} '${times[i].w}' on its last tick ${last}`).toBe(Math.min(end, last));
        // The control: one tick later the word has ended and the next has begun, and the stop is at that next word's end, not before it.
        if (last + 1 < end && last + 1 > next && last + 1 < inTicks(times[i + 1].end)) expect(endOfWordTick(lineId, 0, end, last + 1, times), `${lineId} one tick on`).toBeGreaterThanOrEqual(Math.min(end, Math.floor(inTicks(times[i + 1].end))));
      }
    }
    expect(pairs).toBeGreaterThan(0);
    expect(onTheDueTick).toBe(pairs);
    console.log(`MEASURED ${pairs} pairs of touching words where the first tick after the end falls inside the next word; ${cases} due ticks inside the first word of such a pair: the stop is never before the due tick, is the due tick itself on ${onTheDueTick} (the word's last tick, once a pair), never after the next word's start, and gives up at most ${((shortMost / hz) * 1000).toFixed(1)} ms of the word's end`);
  });

  test("a line with no word times is shared out by characters exactly as before, whether or not the store holds times for it", () => {
    for (const lineId of ["D4.05", "D1.127", "C6.01"]) {
      const end = lengthOf(lineId);
      for (let due = 0; due <= end; due++) {
        // Four arguments (every caller before this change) and an explicit null: the rule by characters.
        expect(endOfWordTick(lineId, 0, end, due)).toBe(byCharacters(lineId, 0, end, due));
        expect(endOfWordTick(lineId, 0, end, due, null)).toBe(byCharacters(lineId, 0, end, due));
        expect(endOfWordTick(lineId, 300, 300 + end, 300 + due, null)).toBe(300 + byCharacters(lineId, 0, end, due));
      }
    }
    // A wordless sound has no words: it stops on the tick itself, with times or without.
    const wordless = LINES.find((r) => r.kind !== "line") as (typeof LINES)[number];
    expect(endOfWordTick(wordless.id, 0, 100, 40)).toBe(40);
    expect(endOfWordTick(wordless.id, 0, 100, 40, [{ w: "x", start: 0.1, end: 1.2 }])).toBe(40);
  });
});

describe("the talk stops a line by the file's word times when it is said with its file, and by characters when it is not", () => {
  const withFiles = (seed: number) => createBench({ seed, lineSeconds: (id) => sound.lineSeconds(id) });
  /** D4.05 just started, at a calm table (the first seed of sixty that says it in its first four hands). */
  const sayingD405 = (make: (seed: number) => Bench): { b: Bench; start: number; end: number } => {
    for (let seed = 1; seed <= 60; seed++) {
      const b = make(seed);
      for (let hand = 1; hand <= 4; hand++) {
        b.dealHand(hand);
        b.tell("turn.start", { who: "You", toCall: 0 });
        for (let i = 0; i < 1800; i++) {
          b.run(1 / hz);
          const v = b.talk.saying().find((x) => x.lineId === "D4.05");
          if (v) {
            // Found on the very tick it started on: what is asked of the talk here is asked on that tick.
            expect(v.startTick).toBe(b.tick());
            return { b, start: v.startTick, end: v.endTick };
          }
        }
        b.tell("move", { who: "You", move: "check" });
        b.run(3);
        b.endHand({ winners: ["Sal"], by: "fold" });
      }
    }
    throw new Error("no seed of sixty said D4.05 in its first four hands");
  };
  const wait = sec(T.gapSeconds["right away"]);
  const apart = sec(T.betweenCausesSeconds);
  /**
   * The replay's own case (the lead's B10374): the player eats a peanut three ticks too early for Donnie's
   * answer (C6.m01, level 2, "right away") to start after its own wait, so the answer comes due on the first
   * tick rule 7 lets a line of another cause start: talk.betweenCausesSeconds after D4.05 started.
   */
  const peanutOver = (make: (seed: number) => Bench, onItsFirstTick?: (b: Bench) => void) => {
    const found = sayingD405(make);
    const { b, start } = found;
    onItsFirstTick?.(b);
    // The row's end as it stands after that tick (the night's first-step reading may have written it again).
    const end = b.talk.saying().find((x) => x.lineId === "D4.05")?.endTick ?? found.end;
    expect(MOMENT.get("C6.m01")?.level).toBe(2);
    expect(MOMENT.get("D4.m01")?.level).toBe(3);
    const eat = start + apart - wait - 3;
    while (b.tick() < eat) b.run(1 / hz);
    expect(b.tick()).toBe(eat);
    b.tell("peanut.eat");
    b.run(6);
    const stop = b.said.find((s) => s.what === "stop" && s.lineId === "D4.05") as Said;
    const answer = voices(b.said).find((s) => s.lineId === "C6.01") as Said;
    const row = b.said.find((s) => s.what === "line" && s.lineId === "D4.05" && s.tick === start) as Said;
    return { b, row, start, end, eat, due: Math.max(eat + wait, start + apart), stop, answer };
  };

  test("the interruption of the replay: D4.05 is being said, the player eats a peanut, C6.01 comes due inside 'like'. D4.05 stops when 'like' has ended and C6.01 starts on that tick", () => {
    fillStore();
    const times = listed.get("D4.05") as readonly WordTime[];
    const like = times[5];
    const r = peanutOver(withFiles);
    expect(r.end - r.start).toBe(lengthOf("D4.05"));
    expect(r.due).toBe(r.start + apart);
    expect(wordAt(times, r.due - r.start)?.w).toBe("like");
    expect(r.stop.tick).toBe(r.start + Math.ceil(inTicks(like.end)));
    expect(r.stop.tick).toBe(endOfWordTick("D4.05", r.start, r.end, r.due, times));
    expect(wordAt(times, r.stop.tick - r.start)).toBeUndefined();
    expect(r.stop.tick).toBeLessThan(r.end);
    // The answer is not held back past the word and not dropped: it starts as the line stops.
    expect(r.answer.tick).toBe(r.stop.tick);
    expect(r.answer.level).toBe(2);
    console.log(`MEASURED with word times: D4.05 from tick ${r.start}, peanut eaten ${r.eat - r.start} ticks in, C6.01 due ${r.due - r.start} ticks in (inside 'like', ${like.start}..${like.end} s): stopped ${r.stop.tick - r.start} ticks in, C6.01 starts on the same tick`);
  });

  test("the same interruption with the files' lengths but no word times in the store: the rule by characters, as before, and it stops inside 'like'", () => {
    const times = listed.get("D4.05") as readonly WordTime[];
    useWordTimes(null);
    try {
      const r = peanutOver(withFiles);
      expect(r.end - r.start).toBe(lengthOf("D4.05"));
      expect(r.stop.tick).toBe(byCharacters("D4.05", r.start, r.end, r.due));
      expect(wordAt(times, r.stop.tick - r.start)?.w).toBe("like");
      expect(r.answer.tick).toBe(r.stop.tick);
      console.log(`MEASURED without word times: D4.05 from tick ${r.start}, peanut eaten ${r.eat - r.start} ticks in, C6.01 due ${r.due - r.start} ticks in: stopped ${r.stop.tick - r.start} ticks in, inside 'like'`);
    } finally {
      fillStore();
    }
  });

  test("the same interruption on a night with no voice files (every line its silent length): the rule by characters, though the store holds times for the line", () => {
    fillStore();
    const times = listed.get("D4.05") as readonly WordTime[];
    const r = peanutOver((seed) => createBench({ seed }));
    expect(r.end - r.start).not.toBe(lengthOf("D4.05"));
    expect(r.stop.tick).toBe(byCharacters("D4.05", r.start, r.end, r.due));
    expect(r.stop.tick).not.toBe(endOfWordTick("D4.05", r.start, r.end, r.due, times));
    expect(r.answer.tick).toBe(r.stop.tick);
  });

  // WHERE THE ROW'S TIMING CAME FROM IS KEPT ON THE ROW (the lead's B10459, Dec 17, 2026): the talk does not take a
  // row for one said with its file because its length in ticks is the file's. It keeps, where the row starts, whether
  // the sound said the file was in and gave its seconds, and reads that alone when the row is stopped.
  test("a row said silent because its sound is not loaded, on a night where its silent length and its file's length are the same ticks: the rule by characters", () => {
    fillStore();
    const times = listed.get("D4.05") as readonly WordTime[];
    const silent = silentSeconds("D4.05", config);
    // No file is in; the sound, asked for D4.05's length, gives the very seconds of its silent length.
    const r = peanutOver((seed) => createBench({ seed, lineSeconds: (id) => (id === "D4.05" ? silent : sound.lineSeconds(id)), lineReady: () => false }));
    expect(r.row.notLoaded).toBe(true);
    // The two lengths are the same ticks: nothing but the row's own start tells them apart.
    expect(r.end - r.start).toBe(Math.max(1, Math.round(silent * hz)));
    expect(wordAt(times, r.due - r.start), "a word of the file is being said by the file's times on the due tick").toBeDefined();
    expect(r.stop.tick).toBe(byCharacters("D4.05", r.start, r.end, r.due));
    // The control: the file's word times would have stopped it on another tick.
    expect(endOfWordTick("D4.05", r.start, r.end, r.due, times)).not.toBe(r.stop.tick);
    expect(r.answer.tick).toBe(r.stop.tick);
    console.log(`MEASURED not loaded, equal lengths (${r.end - r.start} ticks): due ${r.due - r.start} ticks in, stopped ${r.stop.tick - r.start} ticks in by characters; the file's word times would have said ${endOfWordTick("D4.05", r.start, r.end, r.due, times) - r.start}`);
  });

  test("a file that comes in after the row has started is not taken up: the row stays the silent one, the reading again on a later tick finds nothing, and it stops by characters", () => {
    fillStore();
    const times = listed.get("D4.05") as readonly WordTime[];
    let filesIn = false;
    let readLater: string[] | null = null;
    const r = peanutOver(
      (seed) => {
        filesIn = false;
        return createBench({ seed, lineSeconds: (id) => sound.lineSeconds(id), lineReady: () => filesIn });
      },
      (b) => {
        // One tick after the row started the files are in, and the talk is asked to read again.
        b.run(1 / hz);
        filesIn = true;
        readLater = b.talk.readAgain();
      },
    );
    expect(readLater).toEqual([]);
    expect(r.row.notLoaded).toBe(true);
    expect(r.end - r.start).toBe(Math.max(1, Math.round(silentSeconds("D4.05", config) * hz)));
    expect(r.stop.tick).toBe(byCharacters("D4.05", r.start, r.end, r.due));
    // The answer started after the files came in and is said with its file.
    expect(r.answer.notLoaded).toBeUndefined();
    expect(r.answer.tick).toBe(r.stop.tick);
    // The control: on this silent row the file's word times would have given another tick, where a word of the file is being said on the due tick.
    if (wordAt(times, r.due - r.start)) expect(endOfWordTick("D4.05", r.start, r.end, r.due, times)).not.toBe(r.stop.tick);
    console.log(`MEASURED late load: D4.05 started silent (${r.end - r.start} ticks), files in one tick later, read again: [${(readLater ?? []).join(", ")}]; due ${r.due - r.start} ticks in, stopped ${r.stop.tick - r.start} ticks in by characters`);
  });

  test("the first-step reading: a row started silent whose file is in on that same tick is read again, takes its file's length, and from then on stops by its file's word times", () => {
    fillStore();
    const times = listed.get("D4.05") as readonly WordTime[];
    const like = times[5];
    let filesIn = false;
    let read: string[] | null = null;
    let silentEnd = -1;
    const r = peanutOver(
      (seed) => {
        filesIn = false;
        return createBench({ seed, lineSeconds: (id) => sound.lineSeconds(id), lineReady: () => filesIn });
      },
      (b) => {
        silentEnd = b.talk.saying().find((x) => x.lineId === "D4.05")?.endTick ?? -1;
        // On the tick the row started the files are in, and the talk is asked to read again (as the talk's system does on the night's first step).
        filesIn = true;
        read = b.talk.readAgain();
        // Once only: a second asking on the same tick reads nothing.
        expect(b.talk.readAgain()).toEqual([]);
      },
    );
    expect(read).toEqual(["D4.05"]);
    expect(silentEnd - r.start).toBe(Math.max(1, Math.round(silentSeconds("D4.05", config) * hz)));
    expect(r.end - r.start).toBe(lengthOf("D4.05"));
    expect(r.row.notLoaded).toBeUndefined();
    expect(r.row.endTick).toBe(r.end);
    expect(wordAt(times, r.due - r.start)?.w).toBe("like");
    expect(r.stop.tick).toBe(r.start + Math.ceil(inTicks(like.end)));
    expect(r.stop.tick).toBe(endOfWordTick("D4.05", r.start, r.end, r.due, times));
    expect(r.answer.tick).toBe(r.stop.tick);
    console.log(`MEASURED first-step reading: D4.05 started silent (${silentEnd - r.start} ticks), read again on its first tick (${r.end - r.start} ticks, its file's); due ${r.due - r.start} ticks in, inside 'like': stopped ${r.stop.tick - r.start} ticks in`);
  });

  test("a different line and a different cause: a line of a short exchange stopped for the game's own call stops by its file's word times", () => {
    fillStore();
    let checked = 0;
    for (let seed = 1; seed <= 40 && checked < 3; seed++) {
      const b = withFiles(seed);
      b.dealHand(1);
      b.tell("turn.start", { who: "You", toCall: 0 });
      let low: { lineId: string; startTick: number; endTick: number } | undefined;
      for (let i = 0; i < 1200 && !low; i++) {
        b.run(1 / hz);
        const v = b.talk.saying().find((x) => x.level >= 3 && x.lineId !== "D4.05" && listed.has(x.lineId));
        // A line of a short exchange with a word of its file being said one written wait from now.
        if (v && MOMENT.get(b.said[b.said.length - 1].moment)?.block === "D1" && b.tick() - v.startTick >= sec(T.betweenCausesSeconds) + 6 && v.endTick - b.tick() >= sec(0.5)) low = v;
      }
      if (!low) continue;
      const times = listed.get(low.lineId) as readonly WordTime[];
      const now = b.tick();
      b.tell("move", { who: "You", move: "check" });
      b.run(10);
      const stop = b.said.find((s) => s.what === "stop" && s.lineId === low?.lineId) as Said;
      const call = voices(b.said).find((s) => s.tick >= now && s.level === 1) as Said;
      const due = now + sec(T.gapSeconds[call.lands as keyof typeof T.gapSeconds] ?? 0);
      expect(low.endTick - low.startTick).toBe(lengthOf(low.lineId));
      expect(stop.tick, `seed ${seed} ${low.lineId}`).toBe(endOfWordTick(low.lineId, low.startTick, low.endTick, due, times));
      expect(stop.tick).toBeGreaterThanOrEqual(due);
      const cut = wordAt(times, stop.tick - low.startTick);
      // No word of the file is cut with a whole tick of it left.
      if (cut) expect(inTicks(cut.end) - (stop.tick - low.startTick)).toBeLessThan(1);
      expect(call.tick).toBe(stop.tick);
      checked++;
      console.log(`MEASURED seed ${seed}: ${low.lineId} (${low.endTick - low.startTick} ticks) stopped for ${call.lineId} due ${due - low.startTick} ticks in: stop ${stop.tick - low.startTick} ticks in; by characters it would have been ${byCharacters(low.lineId, low.startTick, low.endTick, due) - low.startTick}`);
    }
    expect(checked).toBeGreaterThan(0);
  });
});
