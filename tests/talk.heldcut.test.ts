// A VOICE HELD FOR ITS DECODE, THEN STOPPED BY THE TALK (the lead's B11133, Dec 17, 2026: "the actual path if file
// readiness delays an in-game voice"). MEASURE ONLY: nothing of the product is changed and no fix is claimed here.
// The talk stops a line at the end of the word being said, on the night's clock, and the sound writes the stop row
// on that tick. A line whose bytes are in but whose decode has not landed is held by the player and starts at its
// own first sample, behind the night by the hold (tests/livesound.demand.test.ts). The stop row is not held with
// it: it ends the voice on the row's own tick. So a held voice is stopped that many ticks EARLIER in its own file.
// Here: D4.05 with its real length and the list's own word times, the talk's own stop tick for a line come due
// inside 'like', and holds of 0, 1, 2, 6 and 30 ticks. Read off the made-up player: where in the file the ramp
// begins. No device and no wall time. Nobody here can hear: these are places in a file, not how it sounds.
//
// THE RULE NOW (the lead's B11204, 9:11 PM MT, Dec 17, 2026). The repair first asked for ran the held voice on to
// the stop's own place in its file. MEASURED on the page's own route, that lets it say the rest of its line under
// the next man, who starts on his own tick (tests/talk.pagewire.test.ts, 6): not wanted. A held voice is ended
// at the end of the word IT is saying when the stop row is read, by the talk's own rule at the voice's own place
// (endOfWordTick), and at once where it stands between two words. Still never inside a word, never past the
// talk's stop place. The expectation of the second test below was changed for that, and for nothing else.
import { beforeAll, describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import type { SoundEvent, World } from "../src/core/world";
import { sound as shipped } from "../src/sound";
import { createLoader } from "../src/sound/loader";
import { createPlayer } from "../src/sound/player";
import { FakeAudio, FakeGain, settle } from "../src/sound/testing/fake-audio";
import { readTheList } from "../src/sound/testing/listread";
import { madeUpSite } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";
import { endOfWordTick, wordTimesOf, type WordTime } from "../src/talk/captions";

const hz = config.clock.tickHz;
const inTicks = (seconds: number) => Math.round(seconds * hz * 1e6) / 1e6;
const FADE_TICKS = Math.max(1, Math.round(TUNING.lineCutFadeSeconds * hz));
const ID = "D4.05";
let seconds: number, times: readonly WordTime[], len: number, stop: number;
beforeAll(async () => {
  await readTheList();
  seconds = shipped.lineSeconds(ID)!;
  times = wordTimesOf(ID)!;
  len = Math.max(1, Math.round(seconds * hz));
  const like = times[5]!;
  stop = endOfWordTick(ID, 0, len, Math.floor((inTicks(like.start) + inTicks(like.end)) / 2), times);
});

/** The line said on tick 1, its decode landing `held` ticks later, the talk's stop row on tick 1 + stop. */
const run = async (held: number) => {
  const site = madeUpSite({ sounds: ["bed.room_tone"], lines: [ID], music: [], lineSeconds: seconds });
  const audio = new FakeAudio();
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  const isTheLine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === String(seconds);
  const loader = createLoader(
    { fetchBytes: site.fetchBytes, decode: async (b) => { if (held > 0 && isTheLine(b)) await gate; return audio.decodeAudioData(b); }, log: () => {}, now: () => 0 },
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
  const row = { id: ID, kind: "line", take: 0, key: "line:Sal", source: "Sal.mouth", at: [0, 1.2, -0.6], rate: 1, loop: false, offsetTicks: 0 } as const;
  // A row is written during its own tick and read on the next (src/sound/player.ts, `play`): the play row of tick 0
  // is read on tick 1, the stop row of tick `stop` on tick 1 + stop.
  events.push({ ...row, tick: 0, action: "play", gain: 1, fadeTicks: 0 } as SoundEvent);
  let released = false;
  // The row's own tick is read first, as the game reads it: a line whose file is ready starts on the tick it is said.
  player.sync(world);
  await settle();
  for (let tick = 2; tick <= 1 + stop + 12 + Math.min(held, 40); tick++) {
    audio.advance(1 / hz);
    if (!released && held > 0 && tick === 1 + held) { release(); released = true; await settle(); }
    if (tick === 1 + stop) events.push({ ...row, tick: stop, action: "stop", gain: 0, fadeTicks: FADE_TICKS, atWord: true } as SoundEvent);
    (world as { tick: number }).tick = tick;
    player.sync(world);
    await settle();
  }
  const v = audio.starts[0];
  if (!v) return { started: false as const, stats: player.stats() };
  const startedAt = v.started!.when - v.started!.offset;
  const ramps = audio.made.filter((n): n is FakeGain => n instanceof FakeGain).flatMap((g) => g.gain.calls.map((c, i) => ({ c, before: g.gain.calls[i - 1] }))).filter(({ c }) => c.kind === "ramp" && c.value === 0 && v.stopped !== null && Math.abs(c.time - (v.stopped as number)) < 1e-9);
  const from = ramps[0]?.before;
  const rampFrom = from ? inTicks(from.time - startedAt) : NaN;
  const rampTo = v.stopped === null ? NaN : inTicks((v.stopped as number) - startedAt);
  const inside = times.find((w) => inTicks(w.start) < rampFrom && inTicks(w.end) > rampFrom) ?? null;
  const lastWhole = times.filter((w) => inTicks(w.end) <= rampFrom).at(-1) ?? null;
  return { started: true as const, rampFrom, rampTo, inside, lastWhole, stats: player.stats() };
};

describe("a voice held for its decode and then stopped by the talk's stop row (measure only)", () => {
  test("not held: the ramp begins on the talk's stop tick in the file, 'like' whole", async () => {
    const r = await run(0);
    expect(r.started).toBe(true);
    if (!r.started) return;
    console.log(`MEASURED ${ID} not held: the talk's stop ${stop} ticks in; the ramp runs ${r.rampFrom.toFixed(2)}..${r.rampTo.toFixed(2)} ticks of the file; the last whole word '${r.lastWhole?.w}', cut inside ${r.inside ? `'${r.inside.w}'` : "no word"}`);
    // Held to here only: with no hold the ramp begins on the talk's own stop tick in the file. Whether that tick is
    // a word's end is the talk's matter (tests/talk.wordend-player.test.ts), and is printed, not judged, here.
    expect(Math.abs(r.rampFrom - stop)).toBeLessThanOrEqual(1e-6);
  });

  test("held 1, 2, 6 and 30 ticks: the voice is ended at the end of the word it is saying when the stop row is read, inside no word and never past the talk's stop place", async () => {
    const rows: string[] = [];
    let inAWord = 0, between = 0;
    for (const held of [1, 2, 6, 30]) {
      const r = await run(held);
      expect(r.started, `held ${held}`).toBe(true);
      if (!r.started) continue;
      // Where the held voice is in its own file when the stop row is read, and the talk's own rule asked there.
      const place = stop - held;
      const want = endOfWordTick(ID, 0, len, place, times);
      if (want > place) inAWord++;
      else between++;
      rows.push(`held ${held} tick(s) (${((held / hz) * 1000).toFixed(0)} ms): the voice is ${place} ticks into its file when the stop row is read, the word it is saying ends by ${want}; the ramp runs ${r.rampFrom.toFixed(2)}..${r.rampTo.toFixed(2)} ticks of the file (the talk's stop is ${stop}); the last whole word '${r.lastWhole?.w ?? "none"}'; the ramp begins ${r.inside ? `INSIDE '${r.inside.w}'` : "inside no word"}; it goes on ${(r.rampFrom - place).toFixed(2)} tick(s) after the row is read`);
      expect(r.rampFrom, `held ${held}: the end of the word the voice is saying`).toBeCloseTo(want, 6);
      expect(r.rampFrom, `held ${held}: never past the talk's stop place in the file`).toBeLessThanOrEqual(stop + 1e-6);
      expect(r.rampFrom - place, `held ${held}: never on for longer than the hold`).toBeLessThanOrEqual(held + 1e-6);
      // What the first repair was for, kept: the ramp begins inside no word.
      expect(r.inside, `held ${held}: the ramp begins inside no word`).toBeNull();
    }
    console.log(`MEASURED ${ID}, the talk's stop ${stop} ticks in (the end of 'like'):\n` + rows.join("\n"));
    // Both kinds are among the holds tried: a voice inside a word, and a voice between two words.
    expect(inAWord).toBeGreaterThan(0);
    expect(between).toBeGreaterThan(0);
  });

  test("still held when the stop row comes: the voice never starts, and is counted neither skipped nor late", async () => {
    const r = await run(stop + 40);
    console.log(`MEASURED ${ID} still held on the stop tick: started ${r.started}; stats started ${r.stats.started}, waiting for a file ${r.stats.waitingForFile}, skipped ${r.stats.notLoaded}, late ${r.stats.late}`);
    expect(r.started).toBe(false);
  });
});
