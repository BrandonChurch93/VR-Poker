// B15831: M57 scheduling boundary. No waveform, listening or device claim.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { initRoom, stepRoom } from "../../src/scenes/room/room";
import { createShopEngine } from "../../src/shop/engine";
import { createSound, STATIC_KEY } from "../../src/sound/index";
import { FakeAudio, type FakeGain, fakeFile, fakeSite, settle } from "../../src/sound/testing/fake-audio";

it("a warm Play one tick into the static fall never overlaps that fall with tape music or hiss", async () => {
  const seed = 1987, hz = config.clock.tickHz, tape = config.music.tape.id;
  const targets = [STATIC_KEY, tape, "tape.hiss"];
  const audio = new FakeAudio();
  // Stock timing, loop boundaries and level metadata. Only fake decoder descriptors,
  // never replacement audio. No changes to the room, log, radio queue or clocks.
  const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const ids = [...targets, "tape.buttons", "bed.room_tone", "bed.street", "bed.neon",
    "bed.fan_motor", "fan.tick", ...config.music.radio.map(p => p.id)];
  const items = Object.fromEntries(ids.map(id => [id, list.items[id]]));
  const files: Record<string, string | ArrayBuffer> = {
    "audio/manifest.json": JSON.stringify({version: list.version, sets: list.sets, items}),
  };
  for (const set of [list.sets.first, list.sets.second]) {
    const path = (file: string) => "audio/" + set.dir + "/" + file + "." + set.ext;
    files[path(set.probe)] = fakeFile(set.dir, 0.25);
    for (const item of Object.values(items)) for (const p of item.pieces)
      files[path(p.file)] = fakeFile(set.dir, p.seconds, 2);
  }
  const sound = createSound({makeAudio: () => audio, now: () => audio.currentTime,
    log: () => {}, fetchBytes: fakeSite(files).fetchBytes, decode: b => audio.decodeAudioData(b)}, {shipped: true});
  await sound.prepare({deferLoad: true});
  const shop = createShopEngine();
  let seen = 0, press = -1;
  const engine = createEngine({seed, mode: "live", systems: [
    {name: "room", slot: "room", init: initRoom, step: stepRoom},
    // Same stock Play action as shop.tapeend, not a hand/physics simulation.
    {name: "shop", slot: "shop", init() {}, step(w, _inputs, tick) {
      if (tick === press) shop.useItem({item: "boombox", kind: "play"});
      shop.step();
      seen = shop.syncWorld(w, seen);
    }},
    sound.system,
  ]});
  const {world} = engine;
  sound.beginLoading();
  await sound.buttonReady();
  sound.sitDown();
  await settle(100);
  const loader = sound.parts().loader!;
  const draw = async () => {
    engine.step(1);
    audio.advance(1 / hz);
    engine.draw({tick: world.tick, frame: -1, shutter: 0, next: null, seed, tier: "rough", diagnostic: "none", captions: true});
    await settle(12);
  };
  while (world.tick < 4984) await draw();
  for (const id of targets) await loader.demand(id);
  await draw();
  const stop = world.sound.events.find(r => r.id === STATIC_KEY && r.action === "stop")!;
  expect([stop.tick, stop.fadeTicks, world.room.radioQueue.nextAt]).toEqual([4984, 18, 5002]);
  press = stop.tick + 1;
  expect(world.tick).toBe(press);
  const buffers = targets.map(id => loader.buffer(id, 0));
  expect(buffers.every(Boolean)).toBe(true);
  await draw();
  expect(world.shop.boomboxPlaying).toBe(true);
  const rows = world.sound.events.filter(r => targets.includes(r.id)).map(
    ({id,key,action,tick,gain,fadeTicks}) => ({id,key,action,tick,gain,fadeTicks}));
  const describe = (id: string, i: number) => {
    const sources = audio.starts.filter(s => s.buffer === buffers[i]);
    expect(sources.length, id).toBe(1);
    const s = sources[0];
    const calls = (s.outputs[0] as FakeGain).gain.calls;
    return {id, start: s.started!, stop: s.stopped, calls};
  };
  const [noise, music, hiss] = targets.map(describe);
  const overlap = [music, hiss].map(s => noise.stop! - s.start.when);
  console.log(JSON.stringify({rows, noise, music, hiss, overlap, now: audio.currentTime}));
  expect(rows.filter(r => r.tick === press && r.action === "play").map(r => r.id).sort()).toEqual([tape,"tape.hiss"].sort());
  expect(noise.calls.at(-2)!.value).toBeGreaterThan(0);
  expect(noise.calls.at(-1)!.value).toBe(0);
  expect(noise.calls.at(-1)!.time).toBeCloseTo(noise.stop!,9);
  for (const s of [music, hiss]) {
    expect(s.calls.at(-1)!.value).toBeGreaterThan(0);
    expect(s.stop).toBeNull();
  }
  expect(Math.max(...overlap), "static must be gone when either cassette source starts").toBeLessThanOrEqual(1e-9);
});
