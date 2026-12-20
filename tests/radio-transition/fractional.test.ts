// B14721: drive the live accumulator rather than rounding each frame to a whole tick.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { addSound, emptyWorld } from "../../src/core/world";
import { initRoom, stepRoom } from "../../src/scenes/room/room";
import { createSound, RADIO_KEY, STATIC_KEY } from "../../src/sound/index";
import { FakeAudio, type FakeGain, type FakeSource, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";

const seed = 1987;
const hz = config.clock.tickHz;
const song = "radio.niles_blues";
const expected = { uniform: 1 / 120, uneven: 0.008 };

async function join(cadence: keyof typeof expected, mode: "live" | "late file" | "return" = "live") {
  const audio = new FakeAudio();
  const site = madeUpSite();
  let release!: () => void;
  const ready = new Promise<void>((resolve) => { release = resolve; });
  const sound = createSound({
    makeAudio: () => audio,
    now: () => audio.currentTime,
    log: () => {},
    fetchBytes: async (url) => {
      if (mode === "late file" && url.includes(song)) await ready;
      return site.fetchBytes(url);
    },
    decode: (bytes) => audio.decodeAudioData(bytes),
  }, { shipped: true });
  await sound.prepare({ deferLoad: true });
  const engine = createEngine({ seed, mode: "live", systems: [
    { name: "room", slot: "room", init: initRoom, step: stepRoom }, sound.system,
  ] });
  const { world } = engine;
  sound.beginLoading();
  await sound.buttonReady();
  sound.sitDown();
  await settle(100);
  const { player, loader } = sound.parts();
  const music: FakeSource[] = [];
  const noise: FakeSource[] = [];
  while (world.tick < (mode === "late file" ? 5015 : 5003)) {
    const tick = world.tick;
    const dt = cadence === "uniform" && tick >= 4984 ? 1 / 72
      : tick === 4984 ? 4 / hz + 0.008 : tick === 5002 ? 1 / hz - 0.008 : 1 / hz;
    engine.follow(dt * 1000);
    if (mode === "return" && tick === 5002) {
      sound.standUp();
      audio.advance(0.5);
      sound.sitDown();
      await settle(50);
    }
    audio.advance(dt);
    if (world.tick === 5015) { release(); await settle(100); }
    const before = audio.starts.length;
    engine.draw({ tick: world.tick, frame: -1, shutter: 0, next: null, seed, tier: "rough", diagnostic: "none", captions: true });
    await settle(12);
    for (const source of audio.starts.slice(before)) {
      if (source.buffer === loader!.buffer(song, 0)) music.push(source);
      if (source.buffer === loader!.buffer(STATIC_KEY, 0)) noise.push(source);
    }
  }
  expect(world.sound.events.filter((r) => r.kind === "music" || r.id === STATIC_KEY).map((r) => r.tick))
    .toEqual([0, 4885, 4885, 4984, 5002]);
  expect(music).toHaveLength(1);
  expect(noise).toHaveLength(mode === "return" ? 2 : 1);
  return { audio, sound, player: player!, world, music: music[0], noise: noise.at(-1)! };
}

it.each(["uniform", "uneven"] as const)("seeks over just the positive tail and starts its ramp there: %s", async (cadence) => {
  const { audio, music, noise, player, world } = await join(cadence);
  const wait = expected[cadence];
  const start = music.started!;
  const fall = (noise.outputs[0] as FakeGain).gain.calls.slice(-2);
  expect(fall[0].value).toBeGreaterThan(0);
  expect(fall[1].value).toBe(0);
  expect(fall[1].time).toBeCloseTo(noise.stopped!, 9);
  expect(start.when).toBeCloseTo(noise.stopped!, 9);
  expect(start.when - audio.currentTime).toBeCloseTo(wait, 9);
  expect(start.offset).toBeCloseTo(wait, 9);
  const rise = (music.outputs[0] as FakeGain).gain.calls.slice(-2);
  expect(rise[0]).toEqual({ kind: "set", value: 0, time: start.when });
  expect(rise[1].kind).toBe("ramp");
  expect(rise[1].time - start.when).toBeCloseTo(TUNING.stopFadeSeconds, 9);
  // Seek consumes the wait, so the file expires at its original end, not a frame later.
  audio.advance(music.buffer!.duration - 0.001);
  player.sync(world);
  expect(player.sounding()).toContain(RADIO_KEY);
  audio.advance(0.002);
  player.sync(world);
  expect(player.sounding()).not.toContain(RADIO_KEY);
});

it.each(["stand up", "stop", "new log"] as const)("withdraws the scheduled source before its first sample: %s", async (how) => {
  const { audio, sound, music, player, world } = await join("uneven");
  expect(music.started!.when).toBeGreaterThan(audio.currentTime);
  if (how === "stand up") sound.standUp();
  if (how === "stop") {
    addSound(world, { action: "stop", id: song, key: RADIO_KEY, kind: "music" });
    player.sync(world);
  }
  if (how === "new log") {
    player.sync(emptyWorld(config, seed + 1, "live"));
    expect(music.connected).toBe(false);
  }
  expect(music.stopped).toBe(audio.currentTime);
  expect(player.sounding()).not.toContain(RADIO_KEY);
});

it("a late load does not wait or seek twice", async () => {
  const { music, audio } = await join("uneven", "late file");
  expect(music.started!.when).toBe(audio.currentTime);
  expect(music.started!.offset).toBeCloseTo(12 / hz, 9);
});

it("a silent replay of the gap after standing up does not defer the song", async () => {
  const { music, noise, audio } = await join("uneven", "return");
  expect((noise.outputs[0] as FakeGain).gain.calls.slice(-2).map((c) => c.value)).toEqual([0, 0]);
  expect(music.started).toEqual({ when: audio.currentTime, offset: 0 });
});
