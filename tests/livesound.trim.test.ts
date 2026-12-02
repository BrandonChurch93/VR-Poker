// THE TRIMS AND THE STATIC OF THE GAP (Brandon's notes at Review stop 2; the manager's calls M57 and M58,
// kit/addenda/012, sections 3.3, 3.4 and 5). The numbers live in config `mix` and nowhere in code. The sound
// system writes a sound's trim into its row's gain, and this file holds the page's player and the offline
// mixer to that one number: each plays the row at its gain, with no line of its own.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { addSound, type FrameInfo, type SoundEvent, type System, type World } from "../src/core/world";
import { radioAt as radioPlace } from "../src/scenes/room/index";
import { createSound, createSoundSystem, SOUND } from "../src/sound/index";
import { trimDbOf, trimGainOf } from "../src/sound/levels";
import { gainOfForce } from "../src/sound/log";
import { radioGapSeconds, radioRound } from "../src/sound/radio";
import { FakeAudio, FakeNode, type FakeBuffer, type FakeGain, type FakeSource, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";
// @ts-expect-error plain JavaScript helper
import { RATE, renderMix, voicesOf } from "../tools/lib/mixer.mjs";

const hz = config.clock.tickHz;
const db = (v: number) => Math.pow(10, v / 20);
const dbOf = (gain: number) => 20 * Math.log10(gain);
const TRIMMED = ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street", "bed.radio_static", "fan.tick"] as const;
/** The level of each before its trim: 1, and for the neon the room's own level with the lamp lit. */
const PLAIN: Record<string, number> = { "bed.room_tone": 1, "bed.fan_motor": 1, "bed.neon": 0.6, "bed.street": 1, "bed.radio_static": 1 };
const first = radioRound(1987, 0, config)[0];
const firstTicks = Math.round((config.music.radio.find((p) => p.id === first)?.seconds ?? 0) * hz);
const GAP = Math.round(radioGapSeconds() * hz);
const FADE = Math.round(config.mix.radioStaticFadeSeconds * hz);
/** A made-up night past the first gap of the radio: one piece, the gap, two seconds of the next. */
const night = stepNight(1987, "capture", firstTicks + GAP + 2 * hz, { quietTable: true });
const rows = night.sound.events;
const playOf = (id: string) => rows.find((e) => e.id === id && e.action === "play") as SoundEvent;

describe("the trims of M57 and M58: one number in the config, in the row's gain, for both players", () => {
  it("holds the numbers of the addendum in config mix, and nowhere else", () => {
    expect(config.mix.trimDb).toEqual({ "bed.room_tone": -6, "bed.fan_motor": -3, "bed.neon": -3, "bed.street": -3, "bed.radio_static": -6, "fan.tick": -3 });
    expect(config.mix.radioStaticFadeSeconds).toBe(0.3);
    // An id the config does not name has no trim.
    expect(trimDbOf("cards.deal", config.mix)).toBe(0);
    expect(trimGainOf("cards.deal", config.mix)).toBe(1);
    expect(trimGainOf("cards.deal", undefined)).toBe(1);
    // The static is no longer held on by a number of the code (M57).
    expect((TUNING as Record<string, unknown>).radioStaticAfterSeconds).toBeUndefined();
  });
  it("writes each bed's trim into its row: the level before the trim, times the trim, to six places", () => {
    for (const id of TRIMMED.filter((i) => i !== "fan.tick")) {
      const row = playOf(id);
      expect(row, id).toBeDefined();
      expect(row.gain, id).toBe(Math.round(PLAIN[id] * trimGainOf(id, config.mix) * 1e6) / 1e6);
      expect(dbOf(row.gain / PLAIN[id]), id).toBeCloseTo(config.mix.trimDb[id], 4);
    }
  });
  it("writes the fan tick's trim into every one of its rows, under the spread of its level", () => {
    const ticks = rows.filter((e) => e.id === "fan.tick");
    expect(ticks.length).toBeGreaterThan(10);
    const plain = dbOf(gainOfForce(TUNING.fanTickForce));
    for (const row of ticks) {
      const over = dbOf(row.gain) - plain - config.mix.trimDb["fan.tick"];
      expect(Math.abs(over), `fan.tick at tick ${row.tick}`).toBeLessThanOrEqual(TUNING.levelSpreadDb + 1e-4);
    }
    // The middle of the spread sits at the trim: the mean of many rows is within a third of the spread of it.
    const mean = ticks.reduce((s, r) => s + dbOf(r.gain), 0) / ticks.length;
    expect(Math.abs(mean - plain - config.mix.trimDb["fan.tick"])).toBeLessThan(Math.max(0.05, TUNING.levelSpreadDb / 3));
  });
  it("lifts the neon with the lamp off from its trimmed level, by the room's own step", () => {
    const sets = rows.filter((e) => e.key === "bed.neon" && e.action === "set");
    expect(sets.length).toBe(1);
    const lit = playOf("bed.neon").gain;
    expect(sets[0].gain).toBe(trimGainOf("bed.neon", config.mix));
    expect(sets[0].gain).toBeGreaterThan(lit);
    // The rise is the room's (0.6 to 1), whatever the trim.
    expect(sets[0].gain / lit).toBeCloseTo(1 / 0.6, 5);
  });
});

describe("the page's player and the offline mixer play a trimmed row at the same number", () => {
  const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
  const chain = (source: FakeSource): FakeNode[] => {
    const out: FakeNode[] = [];
    let at: FakeNode = source;
    for (;;) {
      const next = at.outputs.find((o): o is FakeNode => o instanceof FakeNode);
      if (!next || out.length > 12) return out;
      out.push(next);
      at = next;
    }
  };
  /** The page: the real player on the made-up graph; the gain it gives each started bed, in the log's order. */
  const pageGains = async (ticks: number): Promise<{ world: World; gainOf: (id: string) => number }> => {
    const site = madeUpSite({});
    const audio = new FakeAudio();
    const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
    await sound.prepare();
    await sound.parts().loader?.idle();
    sound.sitDown();
    await settle();
    const world = stepNight(1987, "live", ticks, {
      system: sound.system,
      quietTable: true,
      afterTick(w, tick) {
        audio.advance(1 / hz);
        sound.system.draw?.(w, { ...live, tick, frame: -1 });
      },
    });
    const loops = world.sound.events.filter((e) => e.action === "play" && SOUND.get(e.id)?.loop);
    // Every bed of the made-up site is an 8 s file; they start in the log's order.
    const sources = audio.starts.filter((s) => (s.buffer as FakeBuffer).duration === 8);
    return { world, gainOf: (id) => (chain(sources[loops.findIndex((e) => e.id === id)])[0] as FakeGain).gain.value };
  };
  /** The mixer: the loudness of one row mixed alone, before the program's level, in LUFS. */
  const mixedLufs = (row: Partial<SoundEvent>, bed: boolean): number => {
    const tone = new Float32Array(4 * RATE);
    for (let n = 0; n < tone.length; n++) tone[n] = 0.1 * Math.sin((2 * Math.PI * 440 * n) / RATE);
    const out = renderMix({ events: [{ ...row, tick: 0, at: null, source: null, fadeTicks: 0 }], ticks: 4 * hz, tickHz: hz, mix: { ...config.mix, programLufs: -70 }, load: () => tone, bedIds: bed ? new Set([row.id]) : new Set(), reverb: false });
    return out.stats.beforeProgram.lufs;
  };

  it("the page: each bed's gain node stands at its level times the row's trimmed gain", async () => {
    const { world, gainOf } = await pageGains(Math.round(1.5 * hz));
    // The made-up list gives these beds no loudness: each plays at the plain level of its class
    // (mix.bedsBelowVoiceDb down), times the gain its row holds now. The lamp went out half way: the neon's
    // level is its `set` row's by now, the room's level with the lamp off (1) times its trim.
    const plain = db(-config.mix.bedsBelowVoiceDb);
    for (const id of ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street"] as const) {
      const now = world.sound.events.filter((e) => e.key === id && e.action !== "stop").pop() as SoundEvent;
      expect(gainOf(id), id).toBeCloseTo(plain * now.gain, 9);
      expect(dbOf(gainOf(id) / plain), id).toBeCloseTo(config.mix.trimDb[id], 4);
    }
  });
  it("the mixer: the same row comes out its trim under the row at gain 1, bed by bed and for the fan's tick", () => {
    const { voices } = voicesOf(rows, night.tick);
    for (const id of TRIMMED) {
      const row = id === "fan.tick" ? (rows.find((e) => e.id === id) as SoundEvent) : playOf(id);
      // The mixer reads the row's gain off the log and nothing else.
      const voice = voices.find((v: { row: SoundEvent }) => v.row.id === id && v.row.tick === row.tick);
      expect(voice.changes[0].gain, id).toBe(row.gain);
      const bed = id.startsWith("bed.");
      const under = mixedLufs({ id, kind: "sound", gain: row.gain }, bed) - mixedLufs({ id, kind: "sound", gain: 1 }, bed);
      // What the page plays for the same row against the row at gain 1: the row's gain, in decibels.
      // The mixer states a loudness to 0.01: the two agree inside 0.05 dB.
      expect(under, id).toBeCloseTo(dbOf(row.gain), 1);
      if (bed) expect(under, id).toBeCloseTo(config.mix.trimDb[id] + dbOf(PLAIN[id]), 1);
    }
  });
});

describe("the static of the radio sounds only in the gap between two pieces (M57)", () => {
  const statics = rows.filter((e) => e.id === "bed.radio_static");
  const music = rows.filter((e) => e.kind === "music");
  it("none while a piece plays: it starts on the tick the piece stops and is stopped before the next starts", () => {
    expect(music.map((e) => e.action)).toEqual(["play", "stop", "play"]);
    expect(statics.map((e) => e.action)).toEqual(["play", "stop"]);
    expect(statics[0].tick).toBe(music[1].tick);
    expect(statics[1].tick).toBeLessThan(music[2].tick);
    // No row of the static lies inside a piece.
    for (const s of statics) expect(s.tick >= music[1].tick && s.tick <= music[2].tick).toBe(true);
  });
  it("the static's row in the gap carries a place of three numbers, the radio's own", () => {
    expect(statics[0].at).toHaveLength(3);
    expect(statics[0].at).toEqual([...radioPlace]);
    expect(statics[0].at).toEqual(music[0].at);
    expect(statics[0]).toMatchObject({ kind: "sound", loop: true, source: "radio", key: "bed.radio_static" });
  });
  it("the gap's level: 6 dB under the level it had, by the config's trim", () => {
    expect(statics[0].gain).toBe(trimGainOf("bed.radio_static", config.mix));
    expect(dbOf(statics[0].gain)).toBeCloseTo(-6, 4);
  });
  it("the fades: mix.radioStaticFadeSeconds in, the same out, and the fade out ends on the tick the next piece starts", () => {
    expect(FADE).toBe(Math.round(0.3 * hz));
    expect(statics[0].fadeTicks).toBe(FADE);
    expect(statics[1].fadeTicks).toBe(FADE);
    expect(statics[1].tick + statics[1].fadeTicks).toBe(music[2].tick);
    // It holds its level between the two fades: the gap is longer than both.
    expect(statics[1].tick - statics[0].tick).toBeGreaterThan(FADE);
  });
  it("none before the night's first piece", () => {
    const early = stepNight(1987, "capture", 10 * hz, { quietTable: true });
    expect(early.sound.events.filter((e) => e.id === "bed.radio_static")).toEqual([]);
  });
  /** A sound system whose world is changed just before each of its steps, after the made-up night set the radio. */
  const withRoom = (change: (world: World, tick: number) => void): System => {
    const system = createSoundSystem();
    return { ...system, step: (world, inputs, tick, ctx) => (change(world, tick), system.step(world, inputs, tick, ctx)) };
  };
  it("none while the radio is off: with no next piece due, nothing holds the static on after the last piece", () => {
    // The radio goes off as its first piece ends: no piece, and no tick set for a next one.
    const off = withRoom((world, tick) => {
      if (tick < firstTicks) return;
      world.room.radio = { pieceId: null, since: firstTicks };
      world.room.radioQueue.nextAt = 0;
    });
    // Fifteen seconds on: past the ten the static was once held on for (TUNING.radioStaticAfterSeconds, gone).
    const world = stepNight(1987, "capture", firstTicks + 15 * hz, { quietTable: true, system: off });
    expect(world.sound.events.filter((e) => e.kind === "music").map((e) => e.action)).toEqual(["play", "stop"]);
    expect(world.sound.events.filter((e) => e.id === "bed.radio_static")).toEqual([]);
    // And a radio that never plays has none either.
    const never = withRoom((world) => {
      world.room.radio = { pieceId: null, since: 0 };
      world.room.radioQueue.nextAt = 0;
    });
    const silent = stepNight(1987, "capture", 20 * hz, { quietTable: true, system: never });
    expect(silent.sound.events.filter((e) => e.kind === "music" || e.id === "bed.radio_static")).toEqual([]);
  });
  it("none while Donnie's tape plays: a gap of the radio under the tape has no static", () => {
    const tape = config.music.tape.id;
    // The tape starts two seconds before the radio's first piece ends and plays on through the gap.
    const world = stepNight(1987, "capture", firstTicks + GAP + 2 * hz, {
      quietTable: true,
      afterTick(w, tick) {
        if (tick === firstTicks - 2 * hz) addSound(w, { id: tape, kind: "music", key: "tape", source: "thing:boombox", at: [0.4, 0.8, -0.2] });
      },
    });
    expect(world.sound.events.some((e) => e.id === tape && e.action === "play")).toBe(true);
    expect(world.sound.events.filter((e) => e.kind === "music" && e.id !== tape).map((e) => e.action)).toEqual(["play", "stop", "play"]);
    expect(world.sound.events.filter((e) => e.id === "bed.radio_static")).toEqual([]);
  });
  it("stops the static at once when the tape starts in the middle of a gap", () => {
    const tape = config.music.tape.id;
    const at = firstTicks + FADE + 5;
    const world = stepNight(1987, "capture", firstTicks + GAP + 2 * hz, {
      quietTable: true,
      afterTick(w, tick) {
        if (tick === at) addSound(w, { id: tape, kind: "music", key: "tape", source: "thing:boombox", at: [0.4, 0.8, -0.2] });
      },
    });
    const hiss = world.sound.events.filter((e) => e.id === "bed.radio_static");
    expect(hiss.map((e) => e.action)).toEqual(["play", "stop"]);
    // The tape's row is added after the step of tick `at`; the step of the next tick sees it and stops the static.
    expect(hiss[1].tick).toBe(at + 1);
    expect(hiss[1].fadeTicks).toBe(Math.max(1, Math.round(TUNING.stopFadeSeconds * hz)));
  });
});
