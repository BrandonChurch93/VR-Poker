// B15852: decode admission after first sight in a catch-up draw. No PCM,
// browser, overlap or acoustic claim. Each case starts with a cold deck file.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config, clockNumbers } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio } from "../../src/sound/testing/fake-audio";

const music = config.music.tape.id, hiss = "tape.hiss", bed = "bed.radio_static";
const hz = config.clock.tickHz, press = 4985;
const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")).items;
const origin = (id: string): number => manifest[id].pieces[0].loop?.start ?? 0;

async function grouped(age: number, pending: string[]) {
  const cold = new Set(pending);
  const audio = new FakeAudio();
  const buffers = new Map([music, hiss, bed].map(id => [id,
    audio.createBuffer(1, Math.round(manifest[id].pieces[0].seconds * 1000), 1000)] as const));
  const player = createPlayer({audio, config, clock: clockNumbers(config), guard: false, loader: {
    pieces: id => manifest[id]?.pieces ?? [],
    buffer: id => cold.has(id) ? undefined : buffers.get(id),
    fileState: id => cold.has(id) ? "waiting" : "loaded",
    want: () => {}, release: () => {},
  }});
  await player.resume();
  let w = emptyWorld(config, 1987, "live");
  const sync = (tick: number, elapsed = (tick - w.tick) / hz) => {
    audio.advance(elapsed);
    w.tick = tick;
    player.sync(w);
  };
  const starts = (id: string) => audio.starts.filter(s => s.buffer === buffers.get(id));
  // Use the already-active gap and advance the very same events array.
  w.tick = 4885;
  audio.advance(w.tick / hz);
  addSound(w, {id: bed, key: bed, loop: true, source: "radio", fadeTicks: 18});
  sync(4886);
  sync(4984);
  addSound(w, {id: bed, key: bed, action: "stop", fadeTicks: 18});
  sync(press);
  addSound(w, {id: hiss, key: "boombox.hiss", source: "thing:bought.1", loop: true});
  addSound(w, {id: music, key: "boombox.tape", kind: "music", source: "thing:bought.1"});
  const first = press + age + 1;
  sync(first);
  const seen = audio.currentTime;
  const until = starts(bed)[0].stopped!;
  expect(until - seen).toBeCloseTo(0.05, 9);
  for (const id of pending) expect(starts(id)).toHaveLength(0);
  const check = (id: string, offset: number, at: number) => {
    expect(starts(id)).toHaveLength(1);
    const start = starts(id)[0].started!;
    console.log(JSON.stringify({age, first, observed: w.tick, id, seen, until, start}));
    expect(start.when).toBeCloseTo(at, 9);
    expect(start.offset).toBeCloseTo(origin(id) + offset, 9);
  };
  const release = (id: string, since: number, elapsed?: number) => {
    cold.delete(id);
    sync(first + since, elapsed);
  };
  const replay = () => {
    const next = emptyWorld(config, 1987, "live");
    next.sound.events.push(...w.sound.events);
    next.tick = w.tick;
    w = next;
    player.sync(w);
  };
  return {seen, until, check, release, replay, audio};
}

it.each([1, 2, 3])("A=%i: music decoded one tick after sight keeps its head with already warm hiss", async age => {
  const r = await grouped(age, [music]);
  r.release(music, 1);
  r.check(music, 0, r.until);
  r.check(hiss, 0, r.until);
});

it("separate decodes at +1 and +3 retain both original origins through the exact gate", async () => {
  const r = await grouped(3, [music, hiss]);
  r.release(music, 1);
  r.release(hiss, 3);
  r.check(music, 0, r.until);
  r.check(hiss, 0, r.until);
});

it("A=4 is outside the catch-up window even if ready before zero", async () => {
  expect(config.clock.maxCatchUpTicks).toBe(4);
  const r = await grouped(4, [music]);
  r.release(music, 1);
  r.check(music, 5 / hz, r.until);
});

it("the audio deadline alone expires a held grouped attack", async () => {
  const r = await grouped(1, [music]);
  r.release(music, 1, .06);
  r.check(music, 2 / hz, r.audio.currentTime);
});

it("the tick deadline alone expires a held grouped attack on a frozen clock", async () => {
  const r = await grouped(2, [hiss]);
  r.release(hiss, 4, 0);
  r.check(hiss, 6 / hz, r.until);
});

it("replaying the same held row object in a changed log inherits no grouped credit", async () => {
  const r = await grouped(1, [music]);
  r.replay();
  // On replay music is still unavailable. Release it only on the following draw.
  r.release(music, 1);
  r.check(music, 2 / hz, r.audio.currentTime);
});
