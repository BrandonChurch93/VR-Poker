// CONTROLS FOR THE HELD-STOP TRIAL (the lead's B11133, 6:20 PM MT, Dec 17, 2026): the follow-up line's timing and
// overlap, the line that never started, the file that is not there, and standing up. Made-up player, no device, no
// wall time. Times are places on the made-up clock; how any of it is heard: UNKNOWN.
// What the trial changes (src/sound/player.ts, stop branch): a line voice that was HELD for its file is ended by
// a stop row marked `atWord` (the talk's cut at a word's end) that many ticks later. A stop row with no mark, a
// line that never started, a file that is not there and standing up are held to as they are on the parent.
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

/** `unmarked`: the stop row carries no `atWord` (a dropped line, a line stopped at once). Left out: the talk's cut at a word's end. */
type Opts = {
  held: number; next?: "same man" | "other man"; standUpAt?: number; missing?: boolean; more?: number; unmarked?: boolean;
  /** So many ticks after the stop row is read, a second stop row of the same line with NO mark (a hard stop). */
  hardStopAfter?: number;
  /** So many ticks after its own row is read, the next line gets a stop row (its start is cancelled, or it is cut). */
  stopNextAfter?: number;
  /** The line's play row is marked silent, as the talk marks a line whose file was not in at its start. */
  silent?: boolean;
  /** So many ticks after the stop row is read the night's log is a new one (the player left and came back). */
  newLogAfter?: number;
};
const night = async (o: Opts) => {
  const site = madeUpSite({ sounds: ["bed.room_tone"], lines: [ID, NEXT], music: [], lineSeconds: seconds });
  const audio = new FakeAudio();
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  // Every line of the made-up site has the one length: all line decodes are held until the release. The follow-up
  // line is first asked for after the release, so it is never the one held.
  const isALine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === String(seconds);
  const loader = createLoader(
    {
      fetchBytes: async (url: string) => { if (o.missing && url.includes(ID)) throw new Error("404"); return site.fetchBytes(url); },
      decode: async (b) => { if (o.held > 0 && isALine(b)) await gate; return audio.decodeAudioData(b); },
      log: () => {}, now: () => 0,
    },
    { decodedLineBytesPerSecond: audio.sampleRate * 4 },
  );
  loader.begin();
  await settle();
  const stateAtStart = loader.fileState(ID);
  // The player is handed the list's own checked word times, as the page's loader hands them (loader.lineTiming):
  // the made-up site's list carries none, and a held voice's cut at a word is made by them (the lead's B11204).
  const player = createPlayer({ audio, loader: { ...loader, lineTiming: (id: string) => shipped.lineTiming(id) }, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
  await player.resume();
  const events: SoundEvent[] = [];
  const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
  const row = (id: string, key: string, source: string) => ({ id, kind: "line", take: 0, key, source, at: [0, 1.2, -0.6], rate: 1, loop: false, offsetTicks: 0 }) as const;
  events.push({ ...row(ID, "line:Sal", "Sal.mouth"), tick: 0, action: "play", gain: 1, fadeTicks: 0, ...(o.silent ? { silent: true } : {}) } as SoundEvent);
  player.sync(world);
  await settle();
  let released = false;
  const last = 1 + STOP + 12 + (o.more ?? 0) + Math.min(o.held, 200);
  let stoodUpAt = NaN;
  for (let tick = 2; tick <= last; tick++) {
    audio.advance(1 / hz);
    if (!released && o.held > 0 && tick === 1 + o.held) { release(); released = true; await settle(); }
    if (tick === 1 + STOP) {
      events.push({ ...row(ID, "line:Sal", "Sal.mouth"), tick: STOP, action: "stop", gain: 0, fadeTicks: FADE_TICKS, ...(o.unmarked ? {} : { atWord: true }) } as SoundEvent);
      if (o.next === "same man") events.push({ ...row(NEXT, "line:Sal", "Sal.mouth"), tick: STOP, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
      if (o.next === "other man") events.push({ ...row(NEXT, "line:Vince", "Vince.mouth"), tick: STOP, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
    }
    if (o.hardStopAfter !== undefined && tick === 1 + STOP + o.hardStopAfter) events.push({ ...row(ID, "line:Sal", "Sal.mouth"), tick: tick - 1, action: "stop", gain: 0, fadeTicks: FADE_TICKS } as SoundEvent);
    if (o.stopNextAfter !== undefined && tick === 1 + STOP + o.stopNextAfter) events.push({ ...row(NEXT, o.next === "other man" ? "line:Vince" : "line:Sal", "Sal.mouth"), tick: tick - 1, action: "stop", gain: 0, fadeTicks: FADE_TICKS } as SoundEvent);
    if (o.newLogAfter !== undefined && tick === 1 + STOP + o.newLogAfter) (world as unknown as { sound: { events: SoundEvent[] } }).sound = { events: [] };
    (world as { tick: number }).tick = tick;
    if (tick === o.standUpAt) { player.standUp(); stoodUpAt = audio.currentTime; }
    else if (o.standUpAt === undefined || tick < o.standUpAt) player.sync(world);
    await settle();
  }
  // In ticks of the made-up clock, counted from the reading of the play row (tick 1 is 0).
  const t = (s: number | null | undefined) => (s === null || s === undefined ? NaN : Math.round(s * hz * 1e6) / 1e6);
  const first = audio.starts.find((s) => s.buffer !== null && audio.starts.indexOf(s) === 0);
  return { stateAtStart, starts: audio.starts.map((s) => ({ when: t(s.started?.when), offset: t(s.started?.offset), stopped: t(s.stopped as number | null) })), first, stats: player.stats(), stoodUpAt: t(stoodUpAt), sounding: player.sounding() };
};

describe("the held-stop trial: follow-up timing, overlap, the line that never started, the missing file, standing up", () => {
  test("the same man's next line, written on the stop row's tick: it starts at its first sample as the old voice's ramp begins, held or not", async () => {
    const rows: string[] = [];
    for (const held of [0, 2, 6, 30, heldInAWord()]) {
      const r = await night({ held, next: "same man" });
      expect(r.starts.length, `held ${held}`).toBe(2);
      const [old, next] = r.starts;
      const rampFrom = old.stopped - FADE_TICKS;
      rows.push(`held ${held}: the old voice started on ${old.when}, its ramp runs ${rampFrom}..${old.stopped} (${rampFrom - old.when} ticks into its file); the next line started on ${next.when}, ${next.offset} ticks into its file, ${next.when - STOP} tick(s) after its row was read; both sounding ${old.stopped - next.when} ticks, the old one falling all of that time`);
      expect(rampFrom - old.when, `held ${held}: the old voice is ended at the end of the word it is saying when the row is read`).toBeCloseTo(STOP - held + restOf(held), 6);
      expect(next.offset, `held ${held}: the next line loses nothing of its head`).toBe(0);
      expect(next.when - STOP, `held ${held}: the next line waits for the held word's end, no longer`).toBeCloseTo(restOf(held), 6);
      expect(old.stopped - next.when, `held ${held}: the two sound together for the ramp only`).toBeCloseTo(FADE_TICKS, 6);
    }
    console.log("MEASURED the same man's next line:\n" + rows.join("\n"));
  });

  test("another man's line, written on the stop row's tick: it starts on its own tick, and the held voice goes on beside it for the rest of the word it is saying and no more, then the ramp", async () => {
    const rows: string[] = [];
    let between = 0, inAWord = 0;
    for (const held of [0, 2, 6, 30, heldInAWord()]) {
      const r = await night({ held, next: "other man" });
      expect(r.starts.length, `held ${held}`).toBe(2);
      const [old, next] = r.starts;
      rows.push(`held ${held}: the other man's line started on ${next.when} (its row read on ${STOP}), ${next.offset} ticks into its file; the held voice stood at its level ${old.stopped - FADE_TICKS - next.when} tick(s) beside it and then fell for ${FADE_TICKS}`);
      expect(next.when, `held ${held}: the other man is not made to wait`).toBeCloseTo(STOP, 6);
      expect(next.offset).toBe(0);
      expect(old.stopped - FADE_TICKS - next.when, `held ${held}: beside the other man at its level for the rest of its word, no more`).toBeCloseTo(restOf(held), 6);
      expect(restOf(held), `held ${held}: never for longer than the hold`).toBeLessThanOrEqual(held);
      if (held > 0 && restOf(held) === 0) between++;
      if (restOf(held) > 0) inAWord++;
    }
    console.log("MEASURED another man's line (what is left of the cost: the two at full level together for the rest of one word):\n" + rows.join("\n"));
    // Both kinds are among the holds tried: a held voice between two words (nothing beside the other man), and one inside a word.
    expect(between).toBeGreaterThan(0);
    expect(inAWord).toBeGreaterThan(0);
  });

  test("a stop row with no mark (a dropped line, a line stopped at once) is NOT delayed for a held voice: it ends on the row's tick and the next speech starts on its own tick, with no spill", async () => {
    const rows: string[] = [];
    for (const who of ["same man", "other man"] as const) {
      for (const held of [0, 2, 6, 30]) {
        const r = await night({ held, next: who, unmarked: true });
        expect(r.starts.length, `${who}, held ${held}`).toBe(2);
        const [old, next] = r.starts;
        const rampFrom = old.stopped - FADE_TICKS;
        rows.push(`${who}, held ${held}: the old voice's ramp runs ${rampFrom}..${old.stopped} of the night (${rampFrom - old.when} ticks into its file); the next line started on ${next.when}, ${next.offset} ticks into its file; the old one beside it at its level ${rampFrom - next.when} tick(s)`);
        expect(rampFrom, `${who}, held ${held}: ended on the row's own tick`).toBeCloseTo(STOP, 6);
        expect(next.when, `${who}, held ${held}: the next speech is not made to wait`).toBeCloseTo(STOP, 6);
        expect(next.offset).toBe(0);
        expect(old.stopped - next.when, `${who}, held ${held}: together for the ramp only`).toBeCloseTo(FADE_TICKS, 6);
      }
    }
    console.log("MEASURED a stop row with no mark:\n" + rows.join("\n"));
  });

  test("a hard stop while the marked stop waits: a stop row with no mark ends the held voice at once, and nothing is ended later", async () => {
    // A hold that leaves the voice inside a word: the marked stop waits for that word's end, more than 5 ticks on.
    // A stop row with no mark is read 5 ticks after.
    const held = heldInAWord();
    expect(restOf(held), "the marked stop is still waiting when the hard stop comes").toBeGreaterThan(5);
    const r = await night({ held, hardStopAfter: 5 });
    const [old] = r.starts;
    console.log(`MEASURED hard stop 5 ticks after a marked stop (held ${held}, its word ends ${restOf(held)} ticks on): the ramp runs ${old.stopped - FADE_TICKS}..${old.stopped} of the night; sounding ${JSON.stringify(r.sounding)}`);
    expect(r.starts.length).toBe(1);
    expect(old.stopped - FADE_TICKS).toBeCloseTo(STOP + 5, 6);
    expect(r.sounding).toEqual([]);
  });

  test("a cancelled start: the same man's next line, waiting behind the held word, is stopped before it starts: it never starts, and the held word still ends at its own place", async () => {
    const held = heldInAWord();
    expect(restOf(held), "the next line is still waiting when it is stopped").toBeGreaterThan(10);
    const r = await night({ held, next: "same man", stopNextAfter: 10, more: 80 });
    const [old] = r.starts;
    console.log(`MEASURED next line stopped 10 ticks into its wait (held ${held}, its word ends ${restOf(held)} ticks on): voices started ${r.starts.length}; the held voice's ramp runs ${old.stopped - FADE_TICKS}..${old.stopped} of the night (${old.stopped - FADE_TICKS - old.when} ticks into its file); stats waiting for a line ${r.stats.waitingForLine}, for a file ${r.stats.waitingForFile}; sounding ${JSON.stringify(r.sounding)}`);
    expect(r.starts.length).toBe(1);
    expect(old.stopped - FADE_TICKS - old.when).toBeCloseTo(STOP - held + restOf(held), 6);
    expect(r.stats.waitingForLine).toBe(0);
    expect(r.sounding).toEqual([]);
  });

  test("a silent start: a line the talk started silent has no voice, and its marked stop row starts and ends nothing", async () => {
    const r = await night({ held: 0, silent: true, next: "same man" });
    console.log(`MEASURED silent start then a marked stop: voices started ${r.starts.length} (the next line on ${r.starts[0]?.when}, ${r.starts[0]?.offset} ticks into its file); stats skipped ${r.stats.notLoaded}`);
    expect(r.starts.length).toBe(1);
    expect(r.starts[0].when).toBeCloseTo(STOP, 6);
    expect(r.starts[0].offset).toBe(0);
    expect(r.stats.notLoaded).toBe(1);
  });

  test("leaving and coming back while the marked stop waits: the new log silences the held voice at once, and nothing is ended later", async () => {
    const held = heldInAWord();
    expect(restOf(held), "the marked stop is still waiting when the new log comes").toBeGreaterThan(5);
    const r = await night({ held, newLogAfter: 5, more: 60 });
    const [old] = r.starts;
    console.log(`MEASURED a new log 5 ticks after a marked stop (held ${held}, its stop was due on ${STOP + restOf(held)}): the held voice is stopped on ${old.stopped} of the night; sounding ${JSON.stringify(r.sounding)}`);
    expect(r.starts.length).toBe(1);
    expect(old.stopped).toBeLessThanOrEqual(STOP + 5 + Math.ceil(TUNING.stopFadeSeconds * hz) + 1e-6);
    expect(r.sounding).toEqual([]);
  });

  test("never started: a line still held when its stop row is read does not start when its decode lands later", async () => {
    // The decode lands 10 ticks after the stop row, and the night goes on 60 ticks more.
    const r = await night({ held: STOP + 10, more: 60 });
    console.log(`MEASURED still held on its stop row, decode landing 10 ticks after: voices started ${r.starts.length}; stats started ${r.stats.started}, waiting for a file ${r.stats.waitingForFile}, skipped ${r.stats.notLoaded}, late ${r.stats.late}; sounding ${JSON.stringify(r.sounding)}`);
    expect(r.starts.length).toBe(0);
    expect(r.stats.started).toBe(0);
    expect(r.stats.waitingForFile).toBe(0);
    expect(r.sounding).toEqual([]);
  });

  test("the file is not on the site: the line does not sound, its stop row does nothing, and the man's next line starts on its own tick", async () => {
    const r = await night({ held: 0, missing: true, next: "same man" });
    console.log(`MEASURED no file for ${ID} (state at the start '${r.stateAtStart}'): voices started ${r.starts.length} (the next line on ${r.starts[0]?.when}); stats skipped ${r.stats.notLoaded}, late ${r.stats.late}`);
    expect(r.starts.length).toBe(1);
    expect(r.starts[0].when).toBeCloseTo(STOP, 6);
    expect(r.starts[0].offset).toBe(0);
    expect(r.stateAtStart).not.toBe("loaded");
    expect(r.stats.started).toBe(1);
  });

  test("standing up while a held voice's stop is waiting: the voice ends with the master's short fade, at once, and nothing is ended later", async () => {
    // A hold that leaves the voice inside a word: its stop waits for that word's end. The player stands up 5 ticks after the row is read.
    const held = heldInAWord();
    expect(restOf(held), "the marked stop is still waiting when he stands up").toBeGreaterThan(5);
    const r = await night({ held, standUpAt: 1 + STOP + 5 });
    const [old] = r.starts;
    console.log(`MEASURED stood up on ${r.stoodUpAt} with the held voice's stop (held ${held}) waiting for ${STOP + restOf(held)}: the voice is stopped on ${old.stopped} (${((old.stopped - r.stoodUpAt) / hz * 1000).toFixed(0)} ms after standing up; stopFadeSeconds ${TUNING.stopFadeSeconds * 1000} ms); sounding ${JSON.stringify(r.sounding)}`);
    expect(r.starts.length).toBe(1);
    expect((old.stopped - r.stoodUpAt) / hz).toBeCloseTo(TUNING.stopFadeSeconds, 6);
    expect(r.sounding).toEqual([]);
  });
});
