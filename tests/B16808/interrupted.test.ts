// Topology and scheduled automation on a fake clock. No visibility call owns the interruption.
import { afterEach, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { createSound, lineKey, useBook } from "../../src/sound/index";
import { bookFromManifest } from "../../src/sound/manifest";
import { FakeAudio, type FakeGain, type FakeNode, giveWorklet, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";

afterEach(() => useBook(null));

async function speaking() {
  const audio = new FakeAudio();
  const { nodes } = giveWorklet(audio);
  const id = "E1.01";
  const site = madeUpSite({ sounds: [], lines: [id], music: [] });
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes,
    decode: bytes => audio.decodeAudioData(bytes) }, { shipped: true });
  expect((await sound.prepare()).set).toBe("first");
  const { player, loader } = sound.parts();
  if (!player || !loader) throw Error("expected a live player");
  await player.limiterReady;
  useBook(bookFromManifest(site.manifest));
  const sit = async () => {
    expect(sound.sitDown()).toBe(true);
    await settle();
    expect(audio.state).toBe("running");
  };
  await sit();
  await loader.demand(id);
  await loader.idle();
  audio.advance(1);
  const world = emptyWorld(config, 16808, "live");
  world.tick = 100;
  addSound(world, { id, kind: "line", key: lineKey("Donnie"), source: "Donnie.mouth" });
  world.tick++;
  player.sync(world);
  audio.advance(.25);
  const master = (player.master as FakeGain).gain;
  const room = player.room.node as unknown as FakeNode;
  const curve = player.guard as unknown as FakeNode;
  const limiter = nodes[0].node;
  expect(audio.starts).toHaveLength(1);
  const voice = audio.starts[0];
  expect(voice.buffer).toBe(loader.buffer(id, 0));
  expect(voice.started).toEqual({ when: 1, offset: 0 });
  expect(voice.stopped).toBeNull();
  for (const node of [player.buses.voice, player.room.feeds.voice, room, limiter, curve, audio.destination])
    expect(voice.reaches(node)).toBe(true);
  return { audio, nodes, sound, player, world, master, room, curve, limiter, voice, sit };
}

for (const sameNight of [false, true]) {
  it("external interruption at departure, zero elapsed audio time, same night=" + sameNight, async () => {
    const { audio, nodes, sound, player, world, master, room, curve, limiter, voice, sit } = await speaking();
    audio.state = "interrupted";
    const at = audio.currentTime;
    sound.standUp();
    expect(audio.state).toBe("interrupted");
    const close = master.calls.at(-1);
    await sit();
    expect(audio.currentTime).toBe(at);
    expect(audio.starts).toHaveLength(1);
    const reopen = master.calls.slice(-2);
    const history = [room, curve, limiter].map(node => node.reaches(audio.destination));
    console.info({ sameNight, at, stopped: voice.stopped, routed: voice.reaches(audio.destination),
      close, reopen, history, processors: nodes.length });
    expect.soft(voice.stopped).toBe(at);
    expect.soft(voice.connected).toBe(false);
    expect.soft(voice.reaches(audio.destination)).toBe(false);
    expect.soft(close).toEqual({ kind: "set", value: 0, time: at });
    expect.soft(reopen).toEqual([{ kind: "set", value: 0, time: at },
      { kind: "ramp", value: player.masterLevel, time: at + TUNING.bedFadeSeconds }]);
    expect.soft(history).toEqual([false, false, false]);
    expect.soft(nodes.length).toBe(2);
    expect((player.room.feeds.voice as FakeGain).outputs[0]).toBe(player.room.node);
    expect((player.room.feeds.voice as FakeGain).reaches(audio.destination)).toBe(true);
    player.sync(sameNight ? world : emptyWorld(config, 16809, "live"));
    expect(audio.starts).toHaveLength(sameNight ? 2 : 1);
    if (sameNight) {
      const fresh = audio.starts[1];
      expect(fresh.buffer).toBe(voice.buffer);
      expect(fresh.started).toEqual({ when: at, offset: .25 });
      expect(fresh.reaches(player.room.node)).toBe(true);
      expect(fresh.reaches(audio.destination)).toBe(true);
    }
  });
}

it("a running departure keeps the ordinary fade and history", async () => {
  const { sound, player, audio, master, voice, room, nodes } = await speaking();
  sound.standUp();
  const end = audio.currentTime + TUNING.stopFadeSeconds;
  expect(voice.stopped).toBe(end);
  expect(voice.reaches(audio.destination)).toBe(true);
  expect(master.calls.at(-1)).toEqual({ kind: "ramp", value: 0, time: end });
  expect(player.room.node).toBe(room);
  expect(nodes).toHaveLength(1);
});

it("departure does not rebuild or try to reopen a closed context", async () => {
  const { sound, audio, nodes, player, room } = await speaking();
  audio.state = "closed";
  const before = audio.resumes;
  sound.standUp();
  expect(audio.resumes).toBe(before);
  expect(audio.state).toBe("closed");
  expect(player.room.node).toBe(room);
  expect(nodes).toHaveLength(1);
});
