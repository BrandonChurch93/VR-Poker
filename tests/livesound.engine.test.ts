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
  });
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
