// Graph/automation evidence only. A seat departure, not a visibility-only thaw.
import { afterEach, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { createSound, lineKey, useBook } from "../../src/sound/index";
import { bookFromManifest } from "../../src/sound/manifest";
import { FakeAudio, type FakeGain, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";
import { stepWatch, WATCH_PRESS } from "../../src/sound/watch";

const id = "watch.button", line = "E1.01", noise = "bed.radio_static", hiss = "tape.hiss";
afterEach(() => useBook(null));

async function seat() {
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: [id, noise, hiss], lines: [line], music: [] });
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes,
    decode: bytes => audio.decodeAudioData(bytes) }, { shipped: true });
  expect((await sound.prepare()).set).toBe("first");
  const { player, loader } = sound.parts();
  if (!player || !loader) throw Error("no player or loader");
  useBook(bookFromManifest(site.manifest));
  const sit = async () => {
    expect(sound.sitDown()).toBe(true);
    await settle();
    expect(audio.state).toBe("running");
  };
  await sit();
  await Promise.all([noise, hiss, line].map(k => loader.demand(k)));
  await loader.idle();
  audio.advance(1);
  const w = emptyWorld(config, 16432, "live"), ctx = ctxOf(16432);
  w.tick = 100;
  const watch = async (world = w) => {
    world.hands.presses = [WATCH_PRESS];
    const row = stepWatch(world, ctx);
    world.hands.presses = [];
    if (!row) throw Error("watch press missing");
    await loader.demand(id, row.take);
    await loader.idle();
    world.tick++;
    const before = audio.starts.length;
    player.sync(world);
    expect(audio.starts).toHaveLength(before + 1);
    const shot = audio.starts[before];
    expect(shot.buffer).toBe(loader.buffer(id, row.take));
    expect(shot.reaches(audio.destination)).toBe(true);
    return shot;
  };
  const pause = async () => {
    expect(await sound.visibility(true)).toBe(true);
    expect(audio.state).toBe("suspended");
  };
  return { sound, player, audio, w, sit, watch, pause };
}

it("no old watch path at the next press, even before drawing a fresh log", async () => {
  const { sound, audio, watch, pause, sit } = await seat();
  const old = await watch();
  audio.advance(.010);
  await pause();
  const at = audio.currentTime;
  sound.standUp();
  await sit();
  console.info("previous watch", { at, stopped: old.stopped, routed: old.reaches(audio.destination) });
  expect.soft(old.reaches(audio.destination)).toBe(false);
  expect.soft(old.stopped).toBe(at);
  const fresh = await watch(emptyWorld(config, 16433, "live"));
  expect(audio.starts).toHaveLength(2);
  expect(fresh).not.toBe(old);
  expect(old.reaches(audio.destination)).toBe(false);
});

it("no pending duck release from the last seat, dry and wet; radio untouched", async () => {
  const { sound, player, audio, w, pause, sit, watch } = await seat();
  const gains = [player.buses.effects, player.room.feeds.effects].map(n => (n as FakeGain).gain);
  const music = [player.buses.radio, player.room.feeds.radio].map(n => (n as FakeGain).gain);
  const prior = music.map(p => p.calls.length);
  const row = { id: line, kind: "line", key: lineKey("Donnie"), source: "Donnie.mouth" } as const;
  addSound(w, row);
  w.tick++;
  player.sync(w);
  for (const p of gains) expect(p.value).toBeCloseTo(10 ** (-config.mix.voiceOverRestMinDb / 20), 9);
  audio.advance(.2);
  w.tick += 12;
  addSound(w, { ...row, action: "stop" });
  w.tick++;
  player.sync(w);
  const fading = audio.starts[0];
  expect(fading.stopped).toBeCloseTo(audio.currentTime + TUNING.stopFadeSeconds, 9);
  for (const p of gains) expect(p.calls.at(-1)).toEqual({ kind: "ramp", value: 1, time: audio.currentTime + TUNING.duckSeconds });
  audio.advance(.01);
  await pause();
  const at = audio.currentTime;
  sound.standUp();
  await sit();
  await watch(emptyWorld(config, 16433, "live"));
  console.info("fading voice", { at, stopped: fading.stopped, routed: fading.reaches(audio.destination),
    dryWet: gains.map(p => p.calls.at(-1)) });
  expect.soft(fading.reaches(audio.destination)).toBe(false);
  expect.soft(fading.stopped).toBe(at);
  for (const p of gains) {
    expect.soft(p.calls.some(c => c.kind === "cancel" && c.time === at)).toBe(true);
    expect.soft(p.calls.at(-1)).toEqual({ kind: "set", time: at, value: 1 });
  }
  expect(music.map(p => p.calls.length)).toEqual(prior);
});

it("disconnects a falling radio gap and the scheduled cassette hiss before it can begin", async () => {
  const { sound, player, audio, w, pause, sit } = await seat();
  addSound(w, { id: noise, key: noise, source: "radio", loop: true });
  w.tick++;
  player.sync(w);
  audio.advance(.2);
  w.tick += 12;
  addSound(w, { id: hiss, key: "boombox.hiss", loop: true, at: [0,1,-1] });
  w.tick++;
  player.sync(w);
  expect(audio.starts).toHaveLength(2);
  const [gap, future] = audio.starts;
  expect(future.started!.when).toBeGreaterThan(audio.currentTime);
  expect(gap.stopped).toBe(future.started!.when);
  await pause();
  sound.standUp();
  await sit();
  for (const s of [gap, future]) {
    console.info("handoff", s.started, s.stopped, s.reaches(audio.destination));
    expect.soft(s.reaches(audio.destination)).toBe(false);
    expect.soft(s.stopped).toBe(audio.currentTime);
  }
});

it("pause without departing keeps the source; running stand keeps the normal fade", async () => {
  const { sound, player, audio, w, watch, pause } = await seat();
  const old = await watch();
  audio.advance(.01);
  await pause();
  expect(await sound.visibility(false)).toBe(true);
  player.sync(w);
  expect(audio.starts).toHaveLength(1);
  expect(old.stopped).toBeNull();
  expect(old.reaches(audio.destination)).toBe(true);
  sound.standUp();
  expect(old.stopped).toBe(audio.currentTime + TUNING.stopFadeSeconds);
  expect(old.reaches(audio.destination)).toBe(true);
  expect((player.master as FakeGain).gain.calls.at(-1)).toEqual({
    kind: "ramp", value: 0, time: audio.currentTime + TUNING.stopFadeSeconds });
});
