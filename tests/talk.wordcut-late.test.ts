// A HELD WORD'S CUT WHEN ROWS ARE READ LATE, AND A SAME-MAN LINE THAT COMES AFTER THE STOP ROW (the lead's mail of
// 6:59 PM MT, Dec 17, 2026, on B11142: "check for late batch reads, guarding against a new same-man line starting
// a tick or more after the stop row over-waiting for the tail"). Made-up player, no device, no wall time. Times are
// places on the made-up clock, in ticks counted from the reading of the first play row; how it is heard: UNKNOWN.
//
// The rule held to here (src/sound/player.ts): a line that was HELD for its file by `held` ticks runs that far
// behind the night. Its stop row marked `atWord` names a place in the line, the row's own tick. So the voice is
// ended `held` ticks after the tick the row is read on time (its own tick + 1), wherever the row is in fact read:
//   - read late by fewer ticks than the hold: still at that place in the file, not later;
//   - read late by the hold or more: at once (the night is at or past that place);
//   - the same man's next line never starts before that tick, and never waits past it;
//   - a line whose play row and stop row are read in one late batch is not played out to the word: it is ended at
//     once, marked or not (nothing stale is brought back).
//
// THE RULE NOW (the lead's B11204, 9:11 PM MT, Dec 17, 2026): the voice is ended at the end of the word IT is saying
// when the stop row is read on time (`restOf` below: the talk's own rule at the voice's own place), not `held`
// ticks after: at once where it stands between two words. Where the text above and the tests say "the hold",
// the wait is now that rest of a word, which is never longer than the hold. Every other point above stands.
import { beforeAll, describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import type { SoundEvent, World } from "../src/core/world";
import { sound as shipped } from "../src/sound";
import { createLoader } from "../src/sound/loader";
import { createPlayer } from "../src/sound/player";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { readTheList } from "../src/sound/testing/listread";
import { madeUpSite } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";
import { endOfWordTick, wordTimesOf } from "../src/talk/captions";

const hz = config.clock.tickHz;
const FADE_TICKS = Math.max(1, Math.round(TUNING.lineCutFadeSeconds * hz));
const ID = "D4.05";
const NEXT = "E1.01";
const STOP = 94; // the stop row's tick, counted from the play row's (the end of 'like' by the list: tests/talk.heldcut.test.ts)
let seconds: number;
beforeAll(async () => {
  await readTheList();
  seconds = shipped.lineSeconds(ID)!;
});

/**
 * THE RULE (the lead's B11204, 9:11 PM MT, Dec 17, 2026): how many ticks a held voice goes on after its marked
 * stop row is read on time. It is the rest of the word the voice is saying then, by the talk's own rule
 * (src/talk/captions.ts, endOfWordTick) asked at the voice's own place in its file; nothing where it stands
 * between two words. The first rule ran it on for the whole hold, to the stop's place in the file: MEASURED on the
 * page's own route that put the rest of the line under the next man (tests/talk.pagewire.test.ts, 6). Not wanted.
 */
const restOf = (held: number) => (held > 0 ? endOfWordTick(ID, 0, Number.MAX_SAFE_INTEGER, STOP - held, wordTimesOf(ID)) - (STOP - held) : 0);
/** A hold that leaves the voice inside a word with a good part of it still to say: found from the list's times, not written by hand. */
const heldInAWord = () => {
  for (let held = 1; held < STOP; held++) if (restOf(held) >= 12) return held;
  throw new Error("no hold leaves the voice 12 ticks or more inside a word");
};

type Opts = {
  /** Ticks the first line's decode is held. 0: not held. */
  held: number;
  /** Ticks the stop row is read after its own time (0: on time, the tick after it is written). */
  stopReadLate?: number;
  /** The same man's next line: its row is written so many ticks after the stop row's tick ... */
  nextAfter?: number;
  /** ... and read so many ticks after its own time. */
  nextReadLate?: number;
  /** The stop row carries no mark (a line stopped at once). */
  unmarked?: boolean;
  /** The first line's play row is not read until the stop row is (one late batch holds both). */
  playWithStop?: boolean;
  /** The player is not stepped for so many ticks after the stop row is read (the page stood still); the audio's clock goes on. */
  stallAfterStop?: number;
};

const night = async (o: Opts) => {
  const site = madeUpSite({ sounds: ["bed.room_tone"], lines: [ID, NEXT], music: [], lineSeconds: seconds });
  const audio = new FakeAudio();
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  // Every line of the made-up site has the one length: all line decodes are held until the release. The next line
  // is first asked for after the release, so it is never the one held for its file.
  const isALine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === String(seconds);
  const loader = createLoader(
    { fetchBytes: site.fetchBytes, decode: async (b) => { if (o.held > 0 && isALine(b)) await gate; return audio.decodeAudioData(b); }, log: () => {}, now: () => 0 },
    { decodedLineBytesPerSecond: audio.sampleRate * 4 },
  );
  loader.begin();
  await settle();
  // The player is handed the list's own checked word times, as the page's loader hands them (loader.lineTiming):
  // the made-up site's list carries none, and a held voice's cut at a word is made by them (the lead's B11204).
  const player = createPlayer({ audio, loader: { ...loader, lineTiming: (id: string) => shipped.lineTiming(id) }, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
  await player.resume();
  const events: SoundEvent[] = [];
  const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
  const row = (id: string) => ({ id, kind: "line", take: 0, key: "line:Sal", source: "Sal.mouth", at: [0, 1.2, -0.6], rate: 1, loop: false, offsetTicks: 0 }) as const;
  const playRow = { ...row(ID), tick: 0, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent;
  const stopRow = { ...row(ID), tick: STOP, action: "stop", gain: 0, fadeTicks: FADE_TICKS, ...(o.unmarked ? {} : { atWord: true }) } as SoundEvent;
  const stopReadAt = 1 + STOP + (o.stopReadLate ?? 0);
  const nextRow = o.nextAfter === undefined ? null : ({ ...row(NEXT), tick: STOP + o.nextAfter, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
  // Rows reach the log in their own order; a row read late sits in the log unread until the player is next stepped,
  // which is what a late batch is: here the log gets it on the tick it is read.
  const nextReadAt = nextRow ? Math.max(stopReadAt, 1 + nextRow.tick + (o.nextReadLate ?? 0)) : NaN;
  if (!o.playWithStop) events.push(playRow);
  player.sync(world);
  await settle();
  let released = false;
  const last = stopReadAt + 14 + (o.nextAfter ?? 0) + (o.nextReadLate ?? 0) + (o.stallAfterStop ?? 0) + Math.min(o.held, 200);
  for (let tick = 2; tick <= last; tick++) {
    audio.advance(1 / hz);
    if (!released && o.held > 0 && tick === 1 + o.held) { release(); released = true; await settle(); }
    if (tick === stopReadAt) {
      if (o.playWithStop) events.push(playRow);
      events.push(stopRow);
    }
    if (nextRow && tick === nextReadAt) events.push(nextRow);
    (world as { tick: number }).tick = tick;
    const stalled = o.stallAfterStop !== undefined && tick > stopReadAt && tick <= stopReadAt + o.stallAfterStop;
    if (!stalled) player.sync(world);
    await settle();
  }
  // In ticks of the made-up clock, counted from the reading of the first play row on time (tick 1 is 0).
  const t = (s: number | null | undefined) => (s === null || s === undefined ? NaN : Math.round(s * hz * 1e6) / 1e6);
  const starts = audio.starts.map((s) => ({ when: t(s.started?.when), offset: t(s.started?.offset), stopped: t(s.stopped as number | null) }));
  return { starts, stats: player.stats() };
};
/** Where in its own file the old voice's ramp begins, and on which tick of the clock. */
const rampOf = (v: { when: number; offset: number; stopped: number }) => ({ on: v.stopped - FADE_TICKS, inFile: v.stopped - FADE_TICKS - v.when + v.offset });

describe("a held word's cut: the stop row read late", () => {
  test("read late by fewer ticks than the rest of the held voice's word: the voice is still ended at that word's end, not later", async () => {
    const rows: string[] = [];
    const inAWord = heldInAWord();
    const cases: [number, number][] = [[6, 1], [6, 3], [6, 5], [inAWord, 1], [inAWord, Math.floor(restOf(inAWord) / 2)], [inAWord, restOf(inAWord) - 1]];
    for (const [held, late] of cases) {
      expect(late, `held ${held}: the case is one of a row read before the word's end`).toBeLessThan(restOf(held));
      const r = await night({ held, stopReadLate: late });
      expect(r.starts.length, `held ${held}, late ${late}`).toBe(1);
      const ramp = rampOf(r.starts[0]);
      rows.push(`held ${held}, the stop row read ${late} tick(s) late: the ramp begins on ${ramp.on}, ${ramp.inFile} ticks into the file (the voice's word ends by ${STOP - held + restOf(held)}; the stop is ${STOP})`);
      expect(ramp.inFile, `held ${held}, late ${late}`).toBeCloseTo(STOP - held + restOf(held), 6);
    }
    console.log("MEASURED the stop row read late, less than the rest of the word:\n" + rows.join("\n"));
  });

  test("read late by the rest of its word or more (a voice between two words: by any number of ticks): the voice is ended on the tick the row is read, as an unheld voice is", async () => {
    const rows: string[] = [];
    for (const [held, late] of [[6, 6], [6, 9], [30, 1], [30, 12], [30, 29], [30, 30], [30, 45]]) {
      expect(late, `held ${held}: the case is one of a row read at or after the word's end`).toBeGreaterThanOrEqual(restOf(held));
      const r = await night({ held, stopReadLate: late });
      const plain = await night({ held: 0, stopReadLate: late });
      const ramp = rampOf(r.starts[0]);
      rows.push(`held ${held}, read ${late} late: the ramp begins on ${ramp.on} (read on ${STOP + late}), ${ramp.inFile} ticks into the file; not held, read ${late} late: on ${rampOf(plain.starts[0]).on}`);
      expect(ramp.on, `held ${held}, late ${late}`).toBeCloseTo(STOP + late, 6);
      expect(rampOf(plain.starts[0]).on, `not held, late ${late}`).toBeCloseTo(STOP + late, 6);
      // Never past the stop's place by more than the row's own lateness less the hold.
      expect(ramp.inFile, `held ${held}, late ${late}`).toBeCloseTo(STOP + late - held, 6);
    }
    console.log("MEASURED the stop row read late, the rest of the word or more:\n" + rows.join("\n"));
  });

  test("the stop row and the same man's next line read in one late batch: the old voice at its word's end, the next line as it ends, no later", async () => {
    const rows: string[] = [];
    for (const [held, late] of [[6, 2], [30, 10], [6, 6], [30, 40], [heldInAWord(), 3]]) {
      const r = await night({ held, stopReadLate: late, nextAfter: 0, nextReadLate: late });
      expect(r.starts.length, `held ${held}, late ${late}`).toBe(2);
      const [old, next] = r.starts;
      const ramp = rampOf(old);
      const due = STOP + Math.max(restOf(held), late);
      rows.push(`held ${held}, both rows read ${late} late (on ${STOP + late}): the old ramp begins on ${ramp.on}, ${ramp.inFile} ticks into its file; the next line starts on ${next.when}, ${next.offset} ticks into its file`);
      expect(ramp.on, `held ${held}, late ${late}: the old voice`).toBeCloseTo(due, 6);
      expect(next.when, `held ${held}, late ${late}: the next line starts as the old one's ramp begins`).toBeCloseTo(due, 6);
      expect(old.stopped - next.when, `held ${held}, late ${late}: together for the ramp only`).toBeCloseTo(FADE_TICKS, 6);
    }
    console.log("MEASURED one late batch with the stop row and the next line:\n" + rows.join("\n"));
  });
});

describe("a held word's cut: the same man's next line comes a tick or more after the stop row", () => {
  test("it starts when the held word's ramp begins, or on its own tick where that is later: never before, never past", async () => {
    const rows: string[] = [];
    for (const held of [6, 30, heldInAWord()]) {
      for (const after of [0, 1, 3, held - 1, held, held + 2, held + 9]) {
        const r = await night({ held, nextAfter: after });
        expect(r.starts.length, `held ${held}, after ${after}`).toBe(2);
        const [old, next] = r.starts;
        const ramp = rampOf(old);
        const own = STOP + after; // the tick the next line's row is read on, on time
        rows.push(`held ${held}, the next row ${after} tick(s) after the stop row: the old ramp begins on ${ramp.on} (${ramp.inFile} into its file); the next line starts on ${next.when} (its own tick ${own}), ${next.offset} into its file, waited ${next.when - own}`);
        expect(ramp.inFile, `held ${held}, after ${after}: the end of the word the held voice was saying`).toBeCloseTo(STOP - held + restOf(held), 6);
        expect(next.offset, `held ${held}, after ${after}: nothing of the next line's head is lost`).toBe(0);
        expect(next.when, `held ${held}, after ${after}: never beside the held word at level`).toBeGreaterThanOrEqual(ramp.on - 1e-6);
        expect(next.when, `held ${held}, after ${after}: no wait past the held word's end`).toBeCloseTo(Math.max(ramp.on, own), 6);
      }
    }
    console.log("MEASURED the same man's next line after the stop row:\n" + rows.join("\n"));
  });

  test("not held: the next line starts on its own tick whatever the gap (the control)", async () => {
    for (const after of [0, 1, 3, 9]) {
      const r = await night({ held: 0, nextAfter: after });
      expect(r.starts.length).toBe(2);
      expect(rampOf(r.starts[0]).on, `after ${after}`).toBeCloseTo(STOP, 6);
      expect(r.starts[1].when, `after ${after}`).toBeCloseTo(STOP + after, 6);
    }
  });

  test("an unmarked stop of a held voice: ended on the row's tick, and the next line a tick or more after starts on its own tick", async () => {
    for (const after of [0, 1, 5]) {
      const r = await night({ held: 30, unmarked: true, nextAfter: after });
      expect(r.starts.length).toBe(2);
      expect(rampOf(r.starts[0]).on, `after ${after}`).toBeCloseTo(STOP, 6);
      expect(r.starts[1].when, `after ${after}`).toBeCloseTo(STOP + after, 6);
      expect(r.starts[1].offset).toBe(0);
    }
  });
});

describe("a held word's cut: nothing stale is brought back", () => {
  test("a line whose play row and stop row are read in one late batch is ended at once, marked or not, and the two are the same", async () => {
    const marked = await night({ held: 0, playWithStop: true });
    const plain = await night({ held: 0, playWithStop: true, unmarked: true });
    console.log(`MEASURED play row and stop row in one batch (read on ${STOP}): marked ${JSON.stringify(marked.starts)}; not marked ${JSON.stringify(plain.starts)}`);
    expect(JSON.stringify(marked.starts)).toBe(JSON.stringify(plain.starts));
    for (const v of marked.starts) expect(v.stopped - v.when, "no more than the ramp sounds").toBeLessThanOrEqual(FADE_TICKS + 1e-6);
  });

  test("the same batch with the file not decoded: the line never starts, marked or not", async () => {
    for (const unmarked of [false, true]) {
      const r = await night({ held: STOP + 60, playWithStop: true, unmarked });
      expect(r.starts.length, unmarked ? "not marked" : "marked").toBe(0);
    }
  });

  // B11221 (the lead, 9:50 PM MT, Dec 17, 2026): the held voice's fall is written on the audio clock when its stop
  // row is read, so it begins at the word's end while the page stands still; before, it began on the first step
  // after the stall (here 40 ticks less the rest of the word, at level, past its word: the failure). The next line is as it was.
  test("the page stands still past the late end: the voice's level falls at its word's end all the same, and the next line starts on the first step after with no wait", async () => {
    // A hold that leaves the voice inside a word: its end is waited for, and falls inside the stall.
    const held = heldInAWord();
    expect(restOf(held)).toBeGreaterThan(0);
    expect(restOf(held)).toBeLessThan(40);
    const r = await night({ held, stallAfterStop: 40, nextAfter: 0 });
    expect(r.starts.length).toBe(2);
    const [old, next] = r.starts;
    console.log(`MEASURED a stall of 40 ticks after the stop row (held ${held}, its word ends ${restOf(held)} ticks on): the old ramp begins on ${rampOf(old).on}; the next line starts on ${next.when}`);
    // The next line's row was read with the stop row, before the stall: it waits for the held word's end and starts on the first step after the stall.
    expect(rampOf(old).on).toBeCloseTo(STOP + restOf(held), 6);
    expect(rampOf(old).inFile).toBeCloseTo(STOP - held + restOf(held), 6);
    expect(next.when).toBeCloseTo(STOP + 41, 6);
  });
});
