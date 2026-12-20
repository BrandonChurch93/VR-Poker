// B14717: measure live source times, not just event times. No browser, samples or wall clock.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { initRoom, stepRoom } from "../../src/scenes/room/room";
import { createSound, STATIC_KEY } from "../../src/sound/index";
import { FakeAudio, settle, type FakeSource } from "../../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";

const seed = 1987;
const hz = config.clock.tickHz;
const fade = Math.round(config.mix.radioStaticFadeSeconds * hz);
const floor = TUNING.stopFadeSeconds;

// First song late to the seat, next song prefetched normally. The real room chooses
// both songs and the gap. Only the draw that reads the static stop is batched.
async function visit(lag: number, interrupt = false) {
  const ctx = ctxOf(seed);
  const world = emptyWorld(config, seed, "live");
  const audio = new FakeAudio();
  const site = madeUpSite();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  let tick = 0;
  const sound = createSound({
    makeAudio: () => audio,
    now: () => tick / hz,
    log: () => {},
    fetchBytes: async (url) => {
      if (url.includes("/music/")) await gate;
      return site.fetchBytes(url);
    },
    decode: (bytes) => audio.decodeAudioData(bytes),
  }, { shipped: true });
  await sound.prepare({ deferLoad: true });
  initRoom(world, ctx);
  sound.system.init(world, ctx);
  sound.beginLoading();
  await sound.buttonReady();
  sound.sitDown();
  await settle();
  const loader = sound.parts().loader!;
  const starts: { id: string; tick: number; source: FakeSource }[] = [];
  let stop = Infinity;
  const ready = 2 * hz;
  for (; tick <= Math.min(5100, stop + Math.max(lag, fade) + 2); tick++) {
    world.tick = tick;
    const inputs = stillInputs(tick, config);
    stepRoom(world, inputs, tick, ctx);
    sound.system.step(world, inputs, tick, ctx);
    if (world.room.radio.pieceId === null) stop = world.room.radioQueue.nextAt - fade;
    world.tick++;
    audio.advance(1 / hz);
    if (tick === ready) { release(); await settle(100); }
    if (interrupt && tick === stop - 10) sound.standUp();
    if (interrupt && tick === stop - 5) { sound.sitDown(); await settle(); }
    if (tick >= stop && tick < stop + lag) continue;
    const before = audio.starts.length;
    sound.system.draw?.(world, { tick, frame: -1, shutter: 0, next: null, seed, tier: "rough", diagnostic: "none", captions: true });
    await settle(12);
    for (const source of audio.starts.slice(before)) {
      const id = Object.keys(site.manifest.items).find((name) => loader.buffer(name, 0) === source.buffer);
      if (id) starts.push({ tick, id, source });
    }
  }
  const music = starts.filter((s) => s.id.startsWith("radio."));
  const noise = starts.filter((s) => s.id === STATIC_KEY);
  const events = world.sound.events.filter((r) => r.kind === "music" || r.id === STATIC_KEY);
  expect(events.map((r) => [r.tick, r.action, r.id, r.fadeTicks])).toEqual([
    [0, "play", "radio.in_your_arms", 0],
    [4885, "stop", "radio.in_your_arms", 3],
    [4885, "play", STATIC_KEY, fade],
    [4984, "stop", STATIC_KEY, fade],
    [5002, "play", "radio.niles_blues", 0],
  ]);
  expect(music.map((s) => s.tick)).toEqual([ready, stop + Math.max(lag, fade)]);
  expect(music[0].source.started!.offset).toBeCloseTo((events[0].offsetTicks + ready) / hz, 9);
  const expectedWait = Math.max(0, floor - Math.max(fade - lag, 0) / hz);
  if (expectedWait === 0) expect(music[1].source.started!.offset).toBe(0);
  else {
    const readAt = (music[1].tick + 1) / hz;
    expect(noise.at(-1)!.source.stopped! - (stop + lag + 1) / hz).toBeCloseTo(floor, 9);
    expect(music[1].source.started!.when).toBeCloseTo(readAt + expectedWait, 9);
    expect(music[1].source.started!.offset).toBeCloseTo(expectedWait, 9);
  }
  if (!interrupt) {
    for (const id of ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street"]) {
      expect(starts.filter((s) => s.id === id).map((s) => s.tick)).toEqual([0]);
    }
  }
  expect(noise.map((s) => s.tick)).toEqual(interrupt ? [4885, stop - 5] : [4885]);
  if (interrupt) expect(noise[0].source.stopped).toBeCloseTo((stop - 10 + 1) / hz + floor, 9);
  return noise.at(-1)!.source.stopped! - music[1].source.started!.when;
}

it.each([0, config.clock.maxCatchUpTicks - 1, 12, 15])("ends static exactly at the next song with %i elapsed ticks", async (lag) => {
  expect(await visit(lag)).toBeCloseTo(0, 9);
});

it("keeps the stop floor and seeks past only the remaining fade if the gap is too short", async () => {
  expect(await visit(fade - 1)).toBeCloseTo(0, 9);
  expect(await visit(fade + 3)).toBeCloseTo(0, 9);
});

it("standing up in the gap and returning leaves one active fade, not two", async () => {
  expect(await visit(3, true)).toBeCloseTo(0, 9);
});
