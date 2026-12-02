// UNDER A VOICE, THE TWO PLAYERS DO THE SAME (the manager's call M35). kit/12-SOUND.md: while a line
// sounds, the plain sounds stand mix.voiceOverRestMinDb under it. The live player turns its effects
// bus down over TUNING.duckSeconds; the mixer does the same in its own render. This file is the part
// of the two-players test (tests/livesound.levels.test.ts, M31) that compares a LEVEL OVER TIME:
// before the line, 0.2 s into it, 0.2 s after it, and the ramp's length, within the mixer's 1.5 dB.
// The live side is read off the made-up graph: every ramp the player set on its effects bus.
// The mixer's side is `mixerDuckOf` of tools/mix.mjs. Nobody in the build can hear: these are numbers.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { FrameInfo, SoundEvent, World } from "../src/core/world";
import { BED_IDS } from "../src/sound/book";
import { busOf, createSound } from "../src/sound/index";
import { turnedDownUnderVoice } from "../src/sound/levels";
import { FakeAudio, FakeGain, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const MAX_APART_DB = 1.5;
const hz = config.clock.tickHz;
const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
const dbOf = (gain: number) => 20 * Math.log10(Math.max(gain, 1e-9));

/** The made-up line: its row is written in LINE_TICK and its decoded file is LINE_SECONDS long. */
const LINE_TICK = 100;
const LINE_SECONDS = 1.5;
const TICKS = 260;

interface Step { from: number; to: number; a: number; b: number }
/** The gain of a made-up param over time, from the calls the player made on it: held values and straight ramps. */
const gainOverTime = (calls: readonly { kind: string; value: number; time: number }[], first: number) => {
  const steps: Step[] = [];
  let value = first;
  let at = 0;
  for (const c of calls) {
    if (c.kind === "cancel") continue;
    if (c.kind === "set") steps.push({ from: at, to: c.time, a: value, b: value });
    else steps.push({ from: at, to: c.time, a: value, b: c.value });
    value = c.value;
    at = c.time;
  }
  return {
    at(seconds: number): number {
      for (const s of steps) if (seconds >= s.from && seconds < s.to) return s.to === s.from ? s.b : s.a + ((s.b - s.a) * (seconds - s.from)) / (s.to - s.from);
      return value;
    },
    /** Every ramp that changed the value: when it began, how long it took, where it went. */
    ramps: steps.filter((s) => s.a !== s.b).map((s) => ({ fromSeconds: s.from, seconds: s.to - s.from, to: s.b })),
  };
};

/** One night on the made-up graph: a line from LINE_TICK, and what the player did to its effects bus. */
const liveNight = async () => {
  const site = madeUpSite({ lineSeconds: LINE_SECONDS });
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
  await sound.prepare();
  await sound.parts().loader?.idle();
  sound.sitDown();
  await settle();
  const effects = (sound.parts().player?.buses as unknown as Record<string, FakeGain>).effects;
  // What the table's sounds send to the room (M36 point 4): taken before the place, turned with them.
  const feed = (sound.parts().player?.room as unknown as { feeds: Record<string, FakeGain> }).feeds.effects;
  const feedBefore = feed.gain.calls.length;
  const feedFirst = feed.gain.value;
  const before = effects.gain.calls.length;
  const firstGain = effects.gain.value;
  const startedAt = audio.currentTime;
  const world: World = stepNight(1987, "live", TICKS, {
    system: sound.system,
    quietTable: true,
    lines: [{ tick: LINE_TICK, speaker: "Sal", lineId: "A1.01", ticks: Math.round(LINE_SECONDS * hz) }],
    afterTick(w, tick) {
      audio.advance(1 / hz);
      sound.system.draw?.(w, { ...live, tick });
    },
  });
  // The made-up clock stood at `startedAt` when tick 0 began: seconds from tick 0 are the clock's less that.
  const calls = effects.gain.calls.slice(before).map((c) => ({ ...c, time: c.time - startedAt }));
  const feedCalls = feed.gain.calls.slice(feedBefore).map((c) => ({ ...c, time: c.time - startedAt }));
  return { world, gain: gainOverTime(calls, firstGain), feed: gainOverTime(feedCalls, feedFirst), events: world.sound.events as readonly SoundEvent[] };
};

/** The instants both players are read at, in seconds from tick 0. */
const instants = () => {
  const start = LINE_TICK / hz;
  const end = start + LINE_SECONDS;
  return { before: start - 0.1, inside: start + 0.2, after: end + 0.2, start, end };
};

interface Duck { depthDb: number; rampSeconds: number; turned(row: { id: string; kind: string }): boolean; spans: { fromSeconds: number; toSeconds: number }[]; gainAt(seconds: number): number; gainDbAt(seconds: number): number }
type MixerDuckOf = (o: { events: readonly SoundEvent[]; ticks: number; secondsOf(row: SoundEvent): number }) => Duck | Promise<Duck>;
// @ts-expect-error tools/mix.mjs is plain JavaScript with no types of its own.
const mixerModule = async (): Promise<Record<string, unknown>> => (await import("../tools/mix.mjs")) as Record<string, unknown>;
const NO_MIXER = "WAITING ON TOOLS (M35): tools/mix.mjs does not export mixerDuckOf({ events, ticks, secondsOf }) yet, so the mixer's level under a voice cannot be read and the two players are NOT compared here";

/** The two players side by side at the instants, in decibels; what is over MAX_APART_DB apart is named. */
const compare = (liveDbAt: (s: number) => number, mixerDbAt: (s: number) => number) => {
  const t = instants();
  const rows = (["before", "inside", "after"] as const).map((name) => ({ name, seconds: t[name], liveDb: liveDbAt(t[name]), mixerDb: mixerDbAt(t[name]) }));
  return { rows, over: rows.filter((r) => Math.abs(r.liveDb - r.mixerDb) > MAX_APART_DB + 1e-9) };
};

describe("a plain sound under a line, in the live player (M35)", () => {
  it("stands at its own level before the line, mix.voiceOverRestMinDb down 0.2 s into it, and back 0.2 s after it", async () => {
    const { gain } = await liveNight();
    const t = instants();
    expect(dbOf(gain.at(t.before))).toBeCloseTo(0, 6);
    expect(dbOf(gain.at(t.inside))).toBeCloseTo(-config.mix.voiceOverRestMinDb, 6);
    expect(dbOf(gain.at(t.after))).toBeCloseTo(0, 6);
  });
  it("goes down and comes back over TUNING.duckSeconds each, from the frame after the line's row and after the file's end", async () => {
    const { gain } = await liveNight();
    const t = instants();
    expect(gain.ramps.length).toBe(2);
    const [down, up] = gain.ramps;
    expect(down.seconds).toBeCloseTo(TUNING.duckSeconds, 9);
    expect(up.seconds).toBeCloseTo(TUNING.duckSeconds, 9);
    expect(down.to).toBeCloseTo(Math.pow(10, -config.mix.voiceOverRestMinDb / 20), 12);
    expect(up.to).toBe(1);
    // "A line sounds": from the frame in which its row is begun to the first frame at or after the end of its decoded file. Never over one tick late.
    expect(down.fromSeconds).toBeGreaterThanOrEqual(t.start - 1e-9);
    expect(down.fromSeconds).toBeLessThanOrEqual(t.start + 1 / hz + 1e-9);
    expect(up.fromSeconds).toBeGreaterThanOrEqual(t.end - 1e-9);
    expect(up.fromSeconds).toBeLessThanOrEqual(t.end + 2 / hz + 1e-9);
    console.log(`Under a voice, the live player, MEASURED on the made-up graph: the line's row in tick ${LINE_TICK} (${t.start.toFixed(4)} s), its file ${LINE_SECONDS} s; down from ${down.fromSeconds.toFixed(4)} s over ${down.seconds.toFixed(3)} s to ${dbOf(down.to).toFixed(2)} dB; back from ${up.fromSeconds.toFixed(4)} s over ${up.seconds.toFixed(3)} s.`);
  });
  it("turns what the table's sounds send to the room with them: the same level at the same instants, the same ramps (M36 point 4)", async () => {
    const { gain, feed } = await liveNight();
    const t = instants();
    expect(dbOf(feed.at(t.before))).toBeCloseTo(0, 6);
    expect(dbOf(feed.at(t.inside))).toBeCloseTo(-config.mix.voiceOverRestMinDb, 6);
    expect(dbOf(feed.at(t.after))).toBeCloseTo(0, 6);
    expect(feed.ramps).toEqual(gain.ramps);
    // Read every 10 ms over the whole night: the room's share never stands apart from the dry sound's.
    let widest = 0;
    for (let s = 0; s < TICKS / hz; s += 0.01) widest = Math.max(widest, Math.abs(dbOf(feed.at(s)) - dbOf(gain.at(s))));
    expect(widest).toBe(0);
    console.log(`Under a voice, the room's share in the live player, MEASURED on the made-up graph: the table's sounds ${dbOf(gain.at(t.before)).toFixed(2)} dB before the line, ${dbOf(gain.at(t.inside)).toFixed(2)} dB 0.2 s into it, ${dbOf(gain.at(t.after)).toFixed(2)} dB 0.2 s after it; what they send to the room ${dbOf(feed.at(t.before)).toFixed(2)}, ${dbOf(feed.at(t.inside)).toFixed(2)}, ${dbOf(feed.at(t.after)).toFixed(2)} dB; the widest the two stand apart over the night, read every 10 ms, ${widest.toFixed(2)} dB.`);
  });
  it("turns down the rows of its effects bus and no other: one rule, turnedDownUnderVoice of src/sound/levels.ts", () => {
    const rows = [
      { id: "cards.deal", kind: "sound", turned: true },
      { id: "money.push", kind: "sound", turned: true },
      { id: "bed.room_tone", kind: "sound", turned: false },
      { id: "bed.radio_static", kind: "sound", turned: false },
      { id: "tape.hiss", kind: "sound", turned: false },
      { id: config.music.radio[0].id, kind: "music", turned: false },
      { id: "A1.01", kind: "line", turned: false },
    ] as const;
    for (const r of rows) {
      expect(turnedDownUnderVoice(r, BED_IDS), r.id).toBe(r.turned);
      expect(busOf(r) === "effects", r.id).toBe(r.turned);
    }
  });
});

describe("a plain sound under a line, the mixer beside the live player (M35)", () => {
  it("fails on one instant that is over 1.5 dB apart, and on none at 1.5 dB (the check of the check)", () => {
    const t = instants();
    const liveDb = (s: number) => (s > t.start && s < t.end ? -10 : 0);
    expect(compare(liveDb, liveDb).over).toEqual([]);
    expect(compare(liveDb, (s) => liveDb(s) + 1.5).over).toEqual([]);
    const apart = compare(liveDb, (s) => (s > t.start && s < t.end ? -8.4 : 0));
    expect(apart.over.map((r) => r.name)).toEqual(["inside"]);
    // A mixer that does not turn the sound down at all is caught.
    expect(compare(liveDb, () => 0).over.map((r) => r.name)).toEqual(["inside"]);
  });
  it("gives a plain sound the same level over time in both players, within 1.5 dB, and the same ramp", async (ctx) => {
    const mixerDuckOf = (await mixerModule()).mixerDuckOf as MixerDuckOf | undefined;
    if (typeof mixerDuckOf !== "function") {
      console.log(NO_MIXER);
      ctx.skip();
      return;
    }
    const { gain, events } = await liveNight();
    // The length of a line's decoded file, as the live player has it. Only lines are asked.
    const duck = await mixerDuckOf({ events, ticks: TICKS, secondsOf: () => LINE_SECONDS });
    const c = compare((s) => dbOf(gain.at(s)), (s) => duck.gainDbAt(s));
    console.log(`Under a voice, the two players, MEASURED: ${c.rows.map((r) => `${r.name} (${r.seconds.toFixed(3)} s) live ${r.liveDb.toFixed(2)} dB, mixer ${r.mixerDb.toFixed(2)} dB`).join("; ")}. The ramp: live ${gain.ramps[0].seconds.toFixed(3)} s, mixer ${duck.rampSeconds.toFixed(3)} s. The depth: live ${config.mix.voiceOverRestMinDb} dB, mixer ${duck.depthDb} dB.`);
    expect(c.over.map((r) => `${r.name}: live ${r.liveDb.toFixed(2)} dB, mixer ${r.mixerDb.toFixed(2)} dB`), "instants over 1.5 dB apart").toEqual([]);
    expect(duck.rampSeconds).toBeCloseTo(gain.ramps[0].seconds, 6);
    expect(Math.abs(duck.depthDb - config.mix.voiceOverRestMinDb)).toBeLessThanOrEqual(MAX_APART_DB);
    // One span, the line's: it starts within a tick of the live player's and ends within two.
    expect(duck.spans.length).toBe(1);
    expect(Math.abs(duck.spans[0].fromSeconds - gain.ramps[0].fromSeconds)).toBeLessThanOrEqual(1 / hz + 1e-9);
    expect(Math.abs(duck.spans[0].toSeconds - gain.ramps[1].fromSeconds)).toBeLessThanOrEqual(2 / hz + 1e-9);
    // The same rows are turned in both.
    for (const row of [{ id: "cards.deal", kind: "sound" }, { id: "bed.room_tone", kind: "sound" }, { id: "bed.radio_static", kind: "sound" }, { id: "tape.hiss", kind: "sound" }, { id: config.music.radio[0].id, kind: "music" }, { id: "A1.01", kind: "line" }] as const)
      expect(duck.turned(row), row.id).toBe(busOf(row) === "effects");
  });
});
