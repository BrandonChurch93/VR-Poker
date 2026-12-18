// THE STOP OF A SPOKEN LINE, THROUGH THE LIVE PLAYER (the lead's B10459 and B10470, Dec 17, 2026: "caption and
// actual audio stop including fade"; "Show whether the level cutoff fade admits the next word at the player/mixer").
// The talk stops a line on the first tick its word has ended by (src/talk/captions.ts endOfWordTick). The sound
// does not go silent on that tick: src/sound/system.ts writes a stop row with a fade (TUNING.lineCutFadeSeconds in
// ticks) and src/sound/player.ts ramps the voice straight down to nothing over the longer of that and its least
// fade (TUNING.stopFadeSeconds), then stops the source. Here a line's real length and real word times (the list on
// disk) go through the real sound system and the live player on a made-up AudioContext: no device, no wall time.
// What is read off the player: where in the file the ramp begins and where the source stops. From those and the
// file's own word times: is the stopped word whole at full level, and is anything of the next word let out.
// No tick is written by hand. Nobody here can hear: these are positions and levels, not how it sounds.
import { beforeAll, describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import type { FrameInfo, SpokenLine } from "../src/core/world";
import { createSound, sound as shipped } from "../src/sound";
import { FakeAudio, FakeGain, settle, type FakeBuffer } from "../src/sound/testing/fake-audio";
import { readTheList } from "../src/sound/testing/listread";
import { madeUpSite, stepNight } from "../src/sound/testing/night";
import { lineKey } from "../src/sound/system";
import { TUNING } from "../src/sound/tuning";
import { endOfWordTick, wordTimesOf, type WordTime } from "../src/talk/captions";
import { LINE, LINES } from "../src/talk/data";

const hz = config.clock.tickHz;
const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
const inTicks = (seconds: number) => Math.round(seconds * hz * 1e6) / 1e6;
const FADE_TICKS = Math.max(1, Math.round(TUNING.lineCutFadeSeconds * hz));
/** The ramp as the player makes it, in seconds. */
const RAMP = Math.max(FADE_TICKS / hz, TUNING.stopFadeSeconds);

interface Timed { id: string; seconds: number; times: readonly WordTime[] }
let all: Timed[];
beforeAll(async () => {
  await readTheList();
  all = [];
  for (const row of LINES) {
    const times = wordTimesOf(row.id), seconds = shipped.lineSeconds(row.id);
    if (row.kind === "line" && times && seconds !== undefined) all.push({ id: row.id, seconds, times: times.map((w) => ({ ...w })) });
  }
});

/** One line started on tick BEGIN, a higher line come due `due` ticks in: stopped by the file's word times, played through the live player. */
const BEGIN = 100;
const through = async (line: Timed, due: number) => {
  const len = Math.max(1, Math.round(line.seconds * hz));
  const stop = endOfWordTick(line.id, 0, len, due, line.times);
  const speaker = (LINE.get(line.id) as { speaker: SpokenLine["speaker"] }).speaker;
  const site = madeUpSite({ lines: [line.id], music: [], lineSeconds: line.seconds });
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
  await sound.prepare();
  await sound.parts().loader?.idle();
  sound.sitDown();
  await settle();
  const world = stepNight(1987, "live", BEGIN + len + 30, {
    system: sound.system,
    quietTable: true,
    lines: [{ tick: BEGIN, speaker, lineId: line.id, ticks: len, cut: BEGIN + stop }],
    afterTick(w, tick) {
      audio.advance(1 / hz);
      sound.system.draw?.(w, { ...live, tick, frame: -1 });
    },
  });
  const rows = world.sound.events.filter((e) => e.key === lineKey(speaker));
  const voices = audio.starts.filter((s) => Math.abs((s.buffer as FakeBuffer).duration - line.seconds) < 1e-6);
  expect(voices.length, "one voice for the one line").toBe(1);
  const v = voices[0]!;
  expect(v.stopped, "the stop row stopped it").not.toBeNull();
  const startedAt = v.started!.when - v.started!.offset;
  // The ramp to nothing that ends where the source stops: the player's own calls on the voice's gain.
  const ramps = audio.made.filter((n): n is FakeGain => n instanceof FakeGain).flatMap((g) => g.gain.calls.map((c, i) => ({ c, before: g.gain.calls[i - 1] }))).filter(({ c }) => c.kind === "ramp" && c.value === 0 && Math.abs(c.time - (v.stopped as number)) < 1e-9);
  expect(ramps.length, "one ramp to nothing ends on the source's stop").toBe(1);
  const from = ramps[0]!.before!;
  expect(from.kind).toBe("set");
  // In the file's own time, in ticks: where the ramp begins (still at the level it stood at) and where it is at nothing.
  // (Held to a millionth of a tick: the made-up clock is a sum of sixtieths.)
  const rampFrom = inTicks(from.time - startedAt);
  const rampTo = inTicks((v.stopped as number) - startedAt);
  /** The level at a place in the file, as a share of the level the voice stood at. */
  const levelAt = (ticksIn: number) => Math.min(1, Math.max(0, 1 - (ticksIn - rampFrom) / (rampTo - rampFrom)));
  const said = line.times.filter((w) => inTicks(w.start) < stop).at(-1)!;
  const next = line.times.find((w) => inTicks(w.start) >= stop) ?? null;
  return { len, stop, rows, rampFrom, rampTo, levelAt, said, next, standing: from.value };
};

describe("a spoken line stopped at the end of its word, through the sound's rows and the live player", () => {
  test("D4.05 stopped while 'like' is being said: one stop row on the stop tick with the cut's fade; 'like' is whole at full level; what of 'Florida.' the ramp lets out is measured", async () => {
    const line = all.find((l) => l.id === "D4.05")!;
    const like = line.times[5]!, florida = line.times[6]!;
    expect(like.w).toBe("like");
    const due = Math.floor((inTicks(like.start) + inTicks(like.end)) / 2);
    const r = await through(line, due);
    expect(r.stop).toBe(Math.ceil(inTicks(like.end)));
    // The sound's rows: one play row on the line's first tick, one stop row on the stop tick, gain 0, the cut's fade.
    expect(r.rows.map((e) => [e.action, e.id, e.tick])).toEqual([["play", "D4.05", BEGIN], ["stop", "D4.05", BEGIN + r.stop]]);
    expect(r.rows[1]).toMatchObject({ gain: 0, fadeTicks: FADE_TICKS });
    // The player: the ramp is as long as the longer of the row's fade and the player's least, and begins no sooner than the stop tick in the file.
    expect(r.rampTo - r.rampFrom).toBeCloseTo(RAMP * hz, 6);
    expect(r.rampFrom).toBe(r.stop);
    // 'like' is whole before the ramp begins.
    expect(inTicks(like.end)).toBeLessThanOrEqual(r.rampFrom);
    expect(r.levelAt(inTicks(like.end))).toBe(1);
    // What the ramp lets out of 'Florida.': worked out from the two measured places and the file's time for the word.
    const gap = inTicks(florida.start) - inTicks(like.end);
    const admitted = inTicks(florida.start) < r.rampTo;
    expect(r.next?.w).toBe("Florida.");
    expect(r.levelAt(inTicks(florida.start)) > 0).toBe(admitted);
    console.log(`MEASURED D4.05 through the player: due ${due} ticks in, stop tick ${r.stop}; 'like' ends ${inTicks(like.end).toFixed(2)}, 'Florida.' begins ${inTicks(florida.start).toFixed(2)} (pause ${(gap / hz * 1000).toFixed(1)} ms); the ramp runs ${r.rampFrom.toFixed(2)}..${r.rampTo.toFixed(2)} ticks of the file (${((r.rampTo - r.rampFrom) / hz * 1000).toFixed(1)} ms) from level ${r.standing}; 'Florida.' ${admitted ? `begins under the ramp at ${(r.levelAt(inTicks(florida.start)) * 100).toFixed(0)}% of the level, and ${((r.rampTo - inTicks(florida.start)) / hz * 1000).toFixed(1)} ms of it are let out, falling to nothing` : "does not begin before the voice is at nothing"}`);
  });

  test("two words that touch in the file: the first is whole at full level, and the ramp lets out the start of the second from the full level down", async () => {
    // The first timed line with two words that touch (the second begins where the first ends), stopped while the first is being said.
    let found: { line: Timed; i: number } | null = null;
    for (const line of all) {
      const i = line.times.findIndex((w, k) => k + 1 < line.times.length && inTicks(line.times[k + 1]!.start) <= inTicks(w.end) && Math.ceil(inTicks(w.end)) - 1 > Math.floor(inTicks(w.start)) + 1);
      if (i >= 0) { found = { line, i }; break; }
    }
    expect(found, "the list holds a pair of words that touch").not.toBeNull();
    const { line, i } = found!;
    const first = line.times[i]!, second = line.times[i + 1]!;
    const due = Math.floor(inTicks(first.start)) + 1;
    const r = await through(line, due);
    // The talk's rule for words that touch: the first tick the word has ended by, or the tick before it where
    // that tick would already be inside the next word (less than one tick of the word's end is given up).
    const after = Math.ceil(inTicks(first.end));
    expect(r.stop).toBe(inTicks(second.start) < after ? after - 1 : after);
    expect(r.rows.map((e) => [e.action, e.tick])).toEqual([["play", BEGIN], ["stop", BEGIN + r.stop]]);
    // The ramp begins on the stop tick in the file: all of the first word before that tick is at full level, and
    // what is left of it (less than one tick) goes out in the ramp's first tick.
    expect(r.rampFrom).toBe(r.stop);
    const leftOfFirst = Math.max(0, inTicks(first.end) - r.rampFrom);
    expect(leftOfFirst).toBeLessThan(1);
    expect(r.levelAt(inTicks(first.end))).toBeGreaterThan(1 - 1 / (r.rampTo - r.rampFrom));
    // The second word begins where the first ends: under the ramp, near the full level, and is let out falling to nothing.
    expect(inTicks(second.start)).toBeLessThan(r.rampTo);
    expect(r.levelAt(inTicks(second.start))).toBeGreaterThan(0);
    const out = Math.min(inTicks(second.end), r.rampTo) - Math.max(inTicks(second.start), 0);
    expect(out).toBeGreaterThan(0);
    console.log(`MEASURED touching words through the player: ${line.id} '${first.w}' ends ${inTicks(first.end).toFixed(2)}, '${second.w}' begins ${inTicks(second.start).toFixed(2)}; stop tick ${r.stop}; the ramp runs ${r.rampFrom.toFixed(2)}..${r.rampTo.toFixed(2)}: ${(leftOfFirst / hz * 1000).toFixed(1)} ms of '${first.w}' are inside the ramp; '${second.w}' begins at ${(r.levelAt(inTicks(second.start)) * 100).toFixed(0)}% of the level and ${(out / hz * 1000).toFixed(1)} ms of it are let out, falling to nothing`);
  });

  test("two words with a pause longer than the ramp between them: the voice is at nothing before the second begins", async () => {
    let found: { line: Timed; i: number } | null = null;
    for (const line of all) {
      const i = line.times.findIndex((w, k) => k + 1 < line.times.length && inTicks(line.times[k + 1]!.start) - Math.ceil(inTicks(w.end)) > RAMP * hz + 2 && Math.ceil(inTicks(w.end)) - 1 > Math.floor(inTicks(w.start)) + 1);
      if (i >= 0) { found = { line, i }; break; }
    }
    expect(found, "the list holds a pair of words with such a pause").not.toBeNull();
    const { line, i } = found!;
    const first = line.times[i]!, second = line.times[i + 1]!;
    const r = await through(line, Math.floor(inTicks(first.start)) + 1);
    expect(r.stop).toBe(Math.ceil(inTicks(first.end)));
    expect(inTicks(first.end)).toBeLessThanOrEqual(r.rampFrom);
    expect(r.rampTo).toBeLessThanOrEqual(inTicks(second.start));
    expect(r.levelAt(inTicks(second.start))).toBe(0);
    console.log(`MEASURED separated words through the player: ${line.id} '${first.w}' ends ${inTicks(first.end).toFixed(2)}, '${second.w}' begins ${inTicks(second.start).toFixed(2)}; stop tick ${r.stop}; the ramp runs ${r.rampFrom.toFixed(2)}..${r.rampTo.toFixed(2)}: nothing of '${second.w}' is let out`);
  });
});
