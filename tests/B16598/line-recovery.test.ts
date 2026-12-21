import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import type { SoundEvent, World } from "../../src/core/world";
import { createLoader } from "../../src/sound/loader";
import { createPlayer } from "../../src/sound/player";
import { FakeAudio } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const id = "A1.01";
const url = "audio/opus/voice/A1.01.ogg";

async function setup(failures: number[], empty = false) {
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: [], music: [] });
  site.files[url] = "FAKE opus 1.5 1 target";
  let attempts = 0, closed = false;
  const said: string[] = [];
  const loader = createLoader({
    fetchBytes: site.fetchBytes, log: t => said.push(t), now: () => 0, letGo: () => closed,
    decode: async b => {
      if (new TextDecoder().decode(b).endsWith("target") && failures.includes(++attempts)) {
        if (empty) return audio.createBuffer(1, 0, audio.sampleRate);
        throw new Error("decoder rejected this call");
      }
      return audio.decodeAudioData(b);
    },
  }, { decodedLinesMb: 0.56, decodedLineBytesPerSecond: audio.sampleRate * 4 });
  loader.begin();
  await loader.idle();
  return { audio, loader, said, close: () => { closed = true; },
    counts: () => [attempts, site.asked.filter(u => u === url).length],
    evict: async () => {
      expect(loader.buffer(id)).toBeDefined();
      loader.want(["D2.01"]);
      await loader.idle();
      expect(loader.fileState(id)).toBe("fetched");
      expect(loader.buffer("D2.01")).toBeDefined();
    } };
}

for (const failure of ["rejected", "empty"]) {
  it(`${failure} after trimming: only a later demand retries, sharing one decode`, async () => {
    const { loader, counts, evict } = await setup([2], failure === "empty");
    await evict();
    loader.want([id]);
    await loader.idle();
    loader.broughtBack();
    for (let i = 0; i < 5; i++) {
      loader.want([id]);
      loader.readBlockedPrefix(true);
      await loader.idle();
    }
    expect(counts()).toEqual([2, 1]);
    await Promise.all([loader.demand(id), loader.demand(id)]);
    expect(counts()).toEqual([3, 1]);
    expect(loader.buffer(id)?.length).toBe(72000);
    expect(loader.stats().decodedLineMegabytes).toBeCloseTo(576000 / 1048576, 9);
  });
}

it("a held line drops on failure; a new spoken row can play from the original bytes", async () => {
  const { loader, audio, counts, evict } = await setup([2]);
  await evict();
  const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
  await player.resume();
  const events: SoundEvent[] = [];
  const draw = (tick: number) => player.sync({ tick, sound: { events },
    hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World);
  const say = (tick: number, change: Partial<SoundEvent> = {}) => events.push({ tick, id, kind: "line", action: "play", take: 0,
    key: "line:Sal", source: "Sal.mouth", at: [0, 1.2, -0.6], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0, ...change });
  say(1);
  draw(2);
  await loader.idle();
  draw(3);
  expect(player.stats()).toMatchObject({ started: 0, waitingForFile: 0 });
  expect(counts()).toEqual([2, 1]);
  expect(loader.lineReady(id)).toBe(true);
  events.push(events[0]!);
  draw(4);
  say(5, { silent: true });
  draw(6);
  say(7, { take: 1 });
  draw(8);
  say(9);
  say(10, { action: "stop" });
  draw(11);
  say(12);
  draw(160);
  await loader.idle();
  expect(counts()).toEqual([2, 1]);
  say(161);
  draw(162);
  await loader.idle();
  draw(163);
  expect(player.stats()).toMatchObject({ started: 1, waitingForFile: 0 });
  expect(counts()).toEqual([3, 1]);
});

it("persistent rejection ends after one extra attempt, including across return", async () => {
  const { loader, counts, evict } = await setup([2, 3]);
  await evict();
  for (let i = 0; i < 6; i++) {
    await loader.demand(id);
    loader.broughtBack();
  }
  expect(counts()).toEqual([3, 1]);
  expect(loader.fileState(id)).toBe("undecodable");
  expect(loader.buffer(id)).toBeUndefined();
});

it("never retries a first bad line", async () => {
  const { loader, counts, said } = await setup([1]);
  loader.want([id]);
  await loader.demand(id);
  expect(counts()).toEqual([1, 1]);
  expect(loader.fileState(id)).toBe("undecodable");
  expect(said).toHaveLength(1);
});

it("proof does not carry over to a replacement under the same name", async () => {
  const { loader, counts } = await setup([2]);
  expect(loader.buffer(id)).toBeDefined();
  loader.release(id);
  await loader.demand(id);
  await loader.demand(id);
  await loader.demand(id);
  expect(counts()).toEqual([2, 2]);
  expect(loader.fileState(id)).toBe("undecodable");
});

it("shutdown prevents a pending recovery from publishing audio", async () => {
  const { loader, counts, close, evict } = await setup([2]);
  await evict();
  await loader.demand(id);
  const next = loader.demand(id);
  close();
  await next;
  await loader.demand(id);
  expect(counts()).toEqual([3, 1]);
  expect(loader.buffer(id)).toBeUndefined();
});
