// Real button emitter, loader, player and seat lifecycle. The clock and
// decoder model scheduling only; connected starts are not listening evidence.
import { afterEach, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { createSound, useBook } from "../../src/sound/index";
import { bookFromManifest } from "../../src/sound/manifest";
import { stepWatch, WATCH_PRESS } from "../../src/sound/watch";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../../src/sound/testing/night";

const id = "watch.button";
afterEach(() => useBook(null));

async function visit(delayed = false, short = false) {
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: [id], lines: [], music: [] });
  let open!: () => void;
  const gate = new Promise<void>(resolve => { open = resolve; });
  if (!delayed) open();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes,
    decode: async bytes => {
      const buffer = await audio.decodeAudioData(bytes);
      if (buffer.duration !== .4) return buffer; // let the format probe through
      await gate;
      return short ? audio.createBuffer(2, 1440, 48000) : buffer;
    } }, { shipped: true });
  expect((await sound.prepare()).set).toBe("first");
  const { player, loader } = sound.parts();
  if (!player || !loader) throw Error("missing live player");
  useBook(bookFromManifest(site.manifest));
  expect(sound.sitDown()).toBe(true);
  await settle();
  expect(audio.state).toBe("running");
  audio.advance(1);
  const w = emptyWorld(config, 16341, "live"), ctx = ctxOf(16341);
  w.tick = 100;
  const draw = () => player.sync(w);
  const press = () => {
    w.hands.presses = [WATCH_PRESS];
    const row = stepWatch(w, ctx);
    w.hands.presses = [];
    if (!row) throw Error("missing watch press");
    expect(row).toMatchObject({ id, key: null, loop: false, action: "play", kind: "sound" });
    return row;
  };
  const first = press();
  w.tick++;
  const ready = async () => {
    open();
    await loader.demand(id, first.take);
    await loader.idle();
  };
  if (!delayed) await ready();
  await audio.suspend(); // external, not a visibility-owned pause
  draw();
  if (delayed) {
    expect(player.stats().waitingForFile).toBe(1);
    expect(audio.starts).toHaveLength(0);
    await ready();
    draw();
    expect(player.stats().waitingForFile).toBe(0);
  }
  expect(audio.starts).toHaveLength(1);
  const old = audio.starts[0];
  expect(old.buffer).toBe(loader.buffer(id, first.take));
  expect(old.started).toEqual({ when: audio.currentTime, offset: 0 });
  expect(old.reaches(audio.destination)).toBe(true);
  expect(audio.state).toBe("suspended");
  const back = async () => {
    const log = w.sound.events, before = JSON.stringify(log);
    sound.standUp();
    expect(sound.sitDown()).toBe(true);
    await settle();
    expect(audio.state).toBe("running");
    draw();
    expect(w.sound.events).toBe(log);
    expect(log[0]).toBe(first);
    expect(JSON.stringify(log)).toBe(before);
    console.info(JSON.stringify({ delayed, short, tick: w.tick, when: old.started?.when,
      stop: old.stopped, now: audio.currentTime, connected: old.reaches(audio.destination),
      starts: audio.starts.map(s => s.started) }));
  };
  return { audio, old, draw, back, w, press, first };
}

for (const mode of ["no intervening draw", "delayed decode", "suspended again", "short clip dropped"] as const) {
  it("one watch start after thaw: " + mode, async () => {
    const { audio, old, draw, back, w } = await visit(mode === "delayed decode", mode === "short clip dropped");
    await audio.resume();
    audio.advance(.06);
    w.tick += 3;
    expect(audio.currentTime).toBeGreaterThan(old.started!.when);
    if (mode === "suspended again") await audio.suspend();
    if (mode === "short clip dropped") {
      expect(old.buffer!.duration).toBe(.03);
      draw();
      expect(old.reaches(audio.destination)).toBe(false);
    }
    await back();
    expect(audio.starts).toHaveLength(1);
  });
}

it("exit before any clock advance disconnects now and leaves exactly one eligible return", async () => {
  const { audio, old, back } = await visit();
  await back();
  expect.soft(old.stopped).toBe(old.started!.when);
  expect.soft(old.reaches(audio.destination)).toBe(false);
  expect(audio.starts).toHaveLength(2);
  expect(audio.starts[1].reaches(audio.destination)).toBe(true);
  await back();
  expect(audio.starts).toHaveLength(2);
});

it("only the exact thawed object is consumed, not a second watch row", async () => {
  const { audio, back, w, first, press } = await visit();
  await audio.resume();
  audio.advance(.06);
  const second = press();
  expect(second).not.toBe(first);
  w.tick++;
  await back();
  expect(audio.starts).toHaveLength(2);
  expect(audio.starts[1].reaches(audio.destination)).toBe(true);
  await back();
  expect(audio.starts).toHaveLength(2);
});
