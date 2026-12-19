import { describe, expect, it, vi } from "vitest";
import { syncFencedSound } from "../src/capture/fencedsound";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { emptyWorld, type Mode, type SoundEvent, type System } from "../src/core/world";
import { createSound } from "../src/sound/index";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";

const view = { tier: "rough", diagnostic: "none", captions: true } as const;
const system = (slot: System["slot"], draw = vi.fn()): System => ({ name: slot, slot, init() {}, step() {}, draw });
const line = (tick: number): SoundEvent => ({
  tick, action: "play", kind: "line", id: "A1.01", key: "line:Sal", source: "Sal.mouth",
  at: [0, 1.2, -0.6], gain: 1, take: 0, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0,
});

const page = async () => {
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: ["bed.room_tone"], lines: ["A1.01"], lineSeconds: 0.5, music: [] });
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
  await sound.prepare();
  await sound.parts().loader?.idle();
  return { audio, sound };
};

describe("live desktop sound while the previous picture is still in flight", () => {
  it("only calls the sound slot, at the current tick, without another step or a change to the world", () => {
    const hear = vi.fn(), draw = vi.fn();
    const engine = createEngine({ mode: "live", seed: 23, systems: [system("room", draw), system("sound", hear), system("ui", draw)] });
    const ticks = engine.follow(3000);
    expect(ticks).toBe(config.clock.maxCatchUpTicks);
    const before = JSON.stringify(engine.world);
    syncFencedSound(engine, ticks, view);
    expect(hear).toHaveBeenCalledExactlyOnceWith(engine.world, { ...view, tick: ticks, seed: 23, shutter: 0, frame: -1, next: null });
    expect(draw).not.toHaveBeenCalled();
    expect(JSON.stringify(engine.world)).toBe(before);
  });

  it("does nothing without a followed tick, in a capture, or on autopilot", () => {
    const hear = vi.fn();
    const systems = [system("sound", hear)];
    for (const mode of ["live", "capture", "autopilot"] as Mode[]) {
      syncFencedSound({ systems, world: emptyWorld(config, 23, mode) }, mode === "live" ? 0 : 1, view);
    }
    expect(hear).not.toHaveBeenCalled();
  });

  it("keeps a prepared page silent before the press and after standing up", async () => {
    const { audio, sound } = await page();
    const world = emptyWorld(config, 23, "live");
    world.sound.events.push(line(0));
    world.tick = 1;
    const engine = { systems: [sound.system], world };
    syncFencedSound(engine, 1, view);
    expect(audio.resumes).toBe(0);
    expect(audio.starts).toHaveLength(0);
    expect(sound.sitDown()).toBe(true);
    await settle();
    sound.standUp();
    world.sound.events.push(line(1));
    world.tick++;
    syncFencedSound(engine, 1, view);
    expect(audio.starts).toHaveLength(0);
  });

  it("plays a short, decoded voice once during a 186-tick picture gap, not again on the next draw", async () => {
    const gap = 186;
    const run = async (hearBetween: boolean) => {
      const { audio, sound } = await page();
      expect(sound.sitDown()).toBe(true);
      await settle();
      const world = emptyWorld(config, 23, "live");
      const engine = { systems: [sound.system], world };
      const draw = () => sound.system.draw?.(world, { ...view, tick: world.tick, seed: world.seed, frame: -1, shutter: 0, next: null });
      draw();
      for (let tick = 0; tick < gap; tick++) {
        if (tick === 8) world.sound.events.push(line(tick));
        world.tick++;
        audio.advance(1 / config.clock.tickHz);
        if (hearBetween) syncFencedSound(engine, 1, view);
      }
      const between = audio.starts.length;
      draw();
      draw();
      const stats = sound.parts().player!.stats();
      return { between, after: audio.starts.length, late: stats.late, missing: stats.notLoaded };
    };
    expect(await run(false)).toEqual({ between: 0, after: 0, late: 1, missing: 0 });
    expect(await run(true)).toEqual({ between: 1, after: 1, late: 0, missing: 0 });
  });
});
