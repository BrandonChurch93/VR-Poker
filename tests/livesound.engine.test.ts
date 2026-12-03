// The sound system in the real engine, beside the real game and the real talk (src/core/systems.ts),
// in the place of the stand-in of src/core/standins/sound.ts. Ticks are stepped here.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { FrameInfo, Mode, SoundEvent } from "../src/core/world";
import { SOUND } from "../src/sound/book";
import { createSound, createSoundSystem } from "../src/sound/index";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";
import { PRESS, fanTurnTicks, system as realRoom } from "../src/scenes/room/index";
import type { System } from "../src/core/world";

const TICKS = 9000;
const night = (seed: number, mode: Mode, sound = createSoundSystem(), standIn = false) => {
  const set = makeSystems();
  const systems = standIn ? set.systems : set.systems.map((s) => (s.slot === "sound" ? sound : s));
  return createEngine({ seed, mode, preset: "night.first", config, systems, autoplay: true });
};
const short = (e: SoundEvent) => `${e.tick} ${e.action} ${e.id} ${e.key ?? ""}`;

describe("the sound system in the engine", () => {
  const mine = night(1987, "capture").step(TICKS).sound.events;
  it("gives the same log for the same night, twice over, and in live play as in capture", () => {
    expect(mine.length).toBeGreaterThan(50);
    expect(JSON.stringify(night(1987, "capture").step(TICKS).sound.events)).toBe(JSON.stringify(mine));
    expect(JSON.stringify(night(1987, "live").step(TICKS).sound.events)).toBe(JSON.stringify(mine));
    expect(JSON.stringify(night(7, "capture").step(TICKS).sound.events)).not.toBe(JSON.stringify(mine));
  }, 30000);
  it("gives the same log whether the ticks ran one at a time or in groups", () => {
    const groups = night(1987, "capture");
    for (const n of [1, 7, 60, 613, 2000, TICKS]) groups.step(Math.min(n, TICKS - groups.world.tick));
    expect(groups.world.tick).toBe(TICKS);
    expect(JSON.stringify(groups.world.sound.events)).toBe(JSON.stringify(mine));
  });
  it("holds every line and every sound of the game that the stand-in's log held, on the same tick", () => {
    const theirs = night(1987, "capture", undefined, true).step(TICKS).sound.events;
    const have = new Set(mine.map(short));
    const lines = theirs.filter((e) => e.kind === "line" && e.action === "play");
    const game = theirs.filter((e) => e.kind === "sound" && !e.loop);
    expect(lines.length).toBeGreaterThan(5);
    expect(game.length).toBeGreaterThan(5);
    for (const e of [...lines, ...game]) expect(have.has(short(e)), short(e)).toBe(true);
  });
  it("names only sounds, lines and music of the lists, with a piece the list holds", () => {
    for (const e of mine) {
      if (e.kind !== "sound") continue;
      const row = SOUND.get(e.id);
      expect(row, e.id).toBeDefined();
      expect(e.take).toBeLessThan(row?.pieces ?? 0);
    }
    expect(mine.filter((e) => e.kind === "music").length).toBeGreaterThan(0);
  });
  it("ticks the fan once on every turn of the room's fan, none missed", () => {
    // The room's stand-in keeps the angle inside one turn; its fan turns once in this many ticks.
    const engine = night(1987, "capture");
    const ticksATurn = Math.round((2 * Math.PI * config.clock.tickHz) / engine.world.room.fan.speed);
    const ticks = mine.filter((e) => e.id === "fan.tick").map((e) => e.tick);
    expect(ticks.length).toBe(Math.floor(TICKS / ticksATurn));
    for (let i = 1; i < ticks.length; i++) expect(ticks[i] - ticks[i - 1]).toBe(ticksATurn);
  });
  it("pushes money harder the more stacks move", () => {
    const pushes = mine.filter((e) => e.id === "money.push");
    expect(pushes.length).toBeGreaterThan(5);
    expect(new Set(pushes.map((e) => e.gain)).size).toBeGreaterThan(3);
  });
  it("played live on a made-up audio context, leaves the night's log and state as they were", async () => {
    const site = madeUpSite({ sounds: [...SOUND.keys()] });
    const audio = new FakeAudio();
    const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
    await sound.prepare();
    await sound.parts().loader?.idle();
    sound.sitDown();
    await settle();
    const engine = night(1987, "live", sound.system);
    const frame: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
    for (let i = 0; i < TICKS; i++) {
      engine.step(1);
      audio.advance(1 / config.clock.tickHz);
      sound.system.draw?.(engine.world, { ...frame, tick: engine.world.tick });
    }
    expect(JSON.stringify(engine.world.sound.events)).toBe(JSON.stringify(mine));
    const silent = night(1987, "live");
    silent.step(TICKS);
    expect(JSON.stringify({ ...engine.world, sound: null })).toBe(JSON.stringify({ ...silent.world, sound: null }));
    // Every play row of a sound that was loaded was started: none was skipped for a missing file or for being late.
    const stats = sound.parts().player?.stats();
    expect(stats?.notLoaded).toBe(0);
    expect(stats?.late).toBe(0);
    expect(stats?.unknown).toBe(mine.filter((e) => e.action === "play" && e.kind === "line" && !["A1.01", "A1.02", "D2.01"].includes(e.id)).length);
    expect(audio.starts.length).toBeGreaterThan(20);
  });
});

// The real room (src/scenes/room) in the place of its stand-in. The room writes some rows of its own
// (the fan's tick, the neon's level on a pull of the chain, the radio's piece); whether it keeps doing so
// is the lead's to rule. Either way each of them is in the log once.
describe("the sound system beside the real room", () => {
  // The lamp is put out and lit again.
  const PULLS = [3000, 6000];
  const pull: System = {
    name: "test.pull",
    slot: "room",
    init() {},
    step(world, _inputs, tick) {
      if (PULLS.includes(tick)) world.hands.presses.push(PRESS.chain);
    },
  };
  /** The other ruling, made up here: the room's own rows of these three kinds are taken out again
   *  before the sound system steps, as if the room wrote none. */
  const ofRoom = (e: SoundEvent) => e.id === "fan.tick" || e.kind === "music" || (e.action === "set" && e.key === "bed.neon");
  let before = 0;
  const mark: System = { name: "test.mark", slot: "room", init: (world) => void (before = world.sound.events.length), step: (world) => void (before = world.sound.events.length) };
  const takeOut = (world: Parameters<System["init"]>[0]) => {
    const kept = world.sound.events.slice(before).filter((e) => !ofRoom(e));
    world.sound.events.length = before;
    world.sound.events.push(...kept);
  };
  const drop: System = { name: "test.drop", slot: "room", init: takeOut, step: takeOut };
  const run = (seed: number, mode: Mode, sound = createSoundSystem(), roomWritesNone = false) => {
    const room = roomWritesNone ? [pull, mark, realRoom, drop] : [pull, realRoom];
    const systems = makeSystems().systems.flatMap((s) => (s.slot === "sound" ? [sound] : s.slot === "room" ? room : [s]));
    return createEngine({ seed, mode, preset: "night.first", config, systems, autoplay: true });
  };
  const engine = run(1987, "capture");
  const log = engine.step(TICKS).sound.events;
  it("gives the same log twice, and in live play as in capture", () => {
    expect(JSON.stringify(run(1987, "capture").step(TICKS).sound.events)).toBe(JSON.stringify(log));
    expect(JSON.stringify(run(1987, "live").step(TICKS).sound.events)).toBe(JSON.stringify(log));
  });
  it("ticks the fan once a turn, not twice", () => {
    const ticks = log.filter((e) => e.id === "fan.tick").map((e) => e.tick);
    const turn = fanTurnTicks(config.clock.tickHz);
    expect(ticks.length).toBe(Math.floor(TICKS / turn));
    for (let i = 1; i < ticks.length; i++) expect(ticks[i] - ticks[i - 1]).toBe(turn);
  });
  it("plays one piece of the radio at a time, the night's first from part way in, with static only in the gap after it (M57)", () => {
    const radio = config.music.radio.map((p) => p.id);
    let open = 0;
    let most = 0;
    for (const e of log) {
      if (e.kind !== "music" || !radio.includes(e.id)) continue;
      open += e.action === "play" ? 1 : e.action === "stop" ? -1 : 0;
      most = Math.max(most, open);
    }
    expect(most).toBe(1);
    const first = log.find((e) => e.kind === "music" && e.action === "play");
    // The night's first piece starts at the room's own place in it and nothing more (the manager's call 191, M101).
    // The room's queue keeps that place only while its first piece plays, and after these ticks it has moved on:
    // so it is read at the night's start, from a night of its own.
    const start = run(1987, "capture").step(1);
    expect(start.room.radioQueue.index).toBe(0);
    expect(start.room.radioQueue.offsetTicks).toBeGreaterThan(0);
    expect(first?.tick).toBe(0);
    expect(first?.offsetTicks).toBe(start.room.radioQueue.offsetTicks);
    expect(first?.offsetTicks).toBe((first?.tick ?? 0) - start.room.radio.since);
    expect(first?.source).toBe("radio");
    // The static (the manager's call M57): none while a piece plays. It starts on the tick a piece stops, and
    // its stop's fade ends on the tick the next piece starts.
    const pieces = log.filter((e) => e.kind === "music" && radio.includes(e.id));
    const statics = log.filter((e) => e.id === "bed.radio_static");
    expect(statics.filter((e) => e.action === "play").length).toBeGreaterThan(0);
    let playing = false;
    for (const e of log) {
      if (e.kind === "music" && radio.includes(e.id)) playing = e.action === "play" ? true : e.action === "stop" ? false : playing;
      if (e.id === "bed.radio_static" && e.action === "play") {
        expect(playing, `static started at tick ${e.tick} while a piece plays`).toBe(false);
        expect(pieces.some((m) => m.action === "stop" && m.tick === e.tick), `static at tick ${e.tick} starts as a piece ends`).toBe(true);
        expect(e.fadeTicks).toBe(Math.round(config.mix.radioStaticFadeSeconds * config.clock.tickHz));
      }
      if (e.id === "bed.radio_static" && e.action === "stop") expect(pieces.some((m) => m.action === "play" && m.tick === e.tick + e.fadeTicks), `static stopped at tick ${e.tick} is gone as the next piece starts`).toBe(true);
    }
  });
  it("sets the neon's hum once for each pull of the lamp's chain", () => {
    expect(engine.world.room.lamp.pulls).toBe(PULLS.length);
    const sets = log.filter((e) => e.key === "bed.neon" && e.action === "set");
    expect(sets.map((e) => e.tick)).toEqual(PULLS);
    // Up when the lamp goes out, down again when it is lit.
    expect(sets[0].gain).toBeGreaterThan(sets[1].gain);
    expect(log.filter((e) => e.id === "bed.neon" && e.action === "play").length).toBe(1);
  });
  it("puts the static where the radio's music is, and the beds at the room's own places", () => {
    const music = log.find((e) => e.kind === "music" && e.action === "play");
    expect(log.find((e) => e.id === "bed.radio_static")?.at).toEqual(music?.at);
    expect(log.find((e) => e.id === "bed.fan_motor")?.at).toEqual(log.find((e) => e.id === "fan.tick")?.at);
  });
  it("holds the same sounds on the same ticks from the same places where the room writes none of them", () => {
    const other = run(1987, "capture", createSoundSystem(), true).step(TICKS).sound.events;
    const fan = (l: SoundEvent[]) => l.filter((e) => e.id === "fan.tick").map((e) => `${e.tick} ${e.at}`);
    expect(fan(other)).toEqual(fan(log));
    // The radio: the same pieces on the same ticks, as far into their files, stopped on the same ticks.
    const music = (l: SoundEvent[]) => l.filter((e) => e.kind === "music").map((e) => `${e.tick} ${e.action} ${e.id} ${e.action === "play" ? `${e.offsetTicks} ${e.at} ${e.source}` : ""}`);
    expect(music(other)).toEqual(music(log));
    expect(music(other).length).toBeGreaterThan(2);
    expect(other.find((e) => e.kind === "music")?.offsetTicks).toBeGreaterThan(0);
    const sets = (l: SoundEvent[]) => l.filter((e) => e.key === "bed.neon" && e.action === "set").map((e) => `${e.tick} ${e.gain}`);
    expect(sets(other)).toEqual(sets(log));
    expect(other.length).toBe(log.length);
  });
  it("starts every bed once", () => {
    for (const id of ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street"]) expect(log.filter((e) => e.id === id && e.action === "play").length, id).toBe(1);
  });
});
