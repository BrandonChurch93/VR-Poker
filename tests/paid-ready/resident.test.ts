import { expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { createSound } from "../../src/sound";
import { WANTED_HOLD_SECONDS } from "../../src/sound/loader";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

// Keep siteBytes, probe selection, the loader and live draw. Only the pack
// boundary is fake. A read while not resident would show up in site.asked.
const pack = vi.hoisted(() => ({
  read: vi.fn<(url: string) => Promise<ArrayBuffer | null>>(),
  ready: new Set<string>(),
}));
vi.mock("../../src/core/packs", async (original) => ({
  ...await original<typeof import("../../src/core/packs")>(),
  fetchPackedAudio: pack.read,
  isPurchaseAudioReady: (url: string) => pack.ready.has(url),
  hasPackedOpening: () => true,
}));

const ball = { uid: "bought.1", item: "ball", tick: 30 };
const opening = ["E1.01", "E1.02", "D4.02"];
const replies = ["G3.07", "G3.08", "G3.10"];

async function seated(second = false) {
  const site = madeUpSite({ sounds: ["cards.deal"], music: [],
    lines: [...opening, "A2.01", "G2.04", ...replies, "G3.09", "G1.03"] });
  pack.read.mockImplementation(site.fetchBytes);
  pack.ready.clear();
  const audio = new FakeAudio();
  if (second) audio.decodes.delete("opus");
  const file = (name: string) => second ? "audio/mp3/" + name + ".mp3" : "audio/opus/" + name + ".ogg";
  const voice = (id: string) => file("voice/" + id);
  const effects = site.manifest.items["cards.deal"].pieces.map(p => file(p.file));
  const releases = effects.map(url => site.hold(url));
  let gone = false, now = 0;
  const page = createSound({ makeAudio: () => audio, letGo: () => gone, now: () => now }, { shipped: true });
  await page.prepare();
  expect(page.sitDown()).toBe(true);
  const loader = page.parts().loader!;
  const w = emptyWorld(config, 39, "live");
  w.game.view = new Game({ seed: 39, nightNumber: second ? 2 : 1 }).view();
  const draw = (frame = -1) => page.system.draw?.(w, {
    tick: ++w.tick, seed: w.seed, frame, shutter: 0, next: null, tier: "rough", diagnostic: "none", captions: true,
  });
  await settle();
  const prefix = ["audio/manifest.json", "audio/opus/probe.ogg", ...(second ? [file("probe")] : []),
    ...opening.map(voice), ...effects.slice(0, 4)];
  expect(effects.length).toBeGreaterThanOrEqual(4);
  expect(site.asked).toEqual(prefix);
  const finish = async () => {
    page.standUp();
    for (const release of releases) release();
    await loader.idle();
  };
  return { site, audio, page, loader, w, draw, prefix, voice, effects, finish,
    shutdown: () => { gone = true; }, expire: () => { now += WANTED_HOLD_SECONDS; } };
}

it.each([false, true])("paid ball gets only its resident buy and catches while four effects wait (second=%s)", async second => {
  const { site, audio, page, loader, w, draw, prefix, voice, effects, finish } = await seated(second);
  const decoded = audio.decoded;
  for (const id of [...replies, "G2.04", "G1.03"]) pack.ready.add(voice(id));
  w.shop.orders = [ball];
  draw(); // unpaid
  w.shop.held = [{ ...ball, stacks: 1 }];
  draw(0);
  w.mode = "capture";
  draw();
  w.mode = "live";
  pack.ready.clear();
  draw(); // paid before pack completion
  await settle();
  expect(site.asked).toEqual(prefix);
  for (const id of [...replies, "G2.04", "G1.03"]) pack.ready.add(voice(id));
  const release = site.hold(voice(replies[0]));
  for (let i = 0; i < 10; i++) draw();
  expect(site.asked).toEqual([...prefix, voice(replies[0])]);
  const same = loader.demand(replies[0]);
  release();
  await same;
  w.shop.bought = [ball];
  w.shop.held = [];
  w.shop.orders = [{ ...ball, uid: "bought.2", item: "beer" }];
  for (let i = 0; i < 10; i++) { draw(); await settle(); }
  expect(replies.map(id => page.isLineLoaded(id))).toEqual([true, true, true]);
  expect(site.asked).toEqual([...prefix, ...replies.map(voice)]);
  expect(audio.decoded - decoded).toBe(3);
  await finish();
  expect(site.asked.filter(url => url.includes("/sfx/"))).toEqual(effects);
  expect(new Set(site.asked).size).toBe(site.asked.length);
  expect(audio.decoded).toBe(1 + loader.stats().files);
});

it.each(["leave", "shutdown"] as const)("no next paid read on %s with a slice in flight", async mode => {
  const { site, audio, page, loader, w, draw, prefix, voice, finish, shutdown } = await seated();
  const decoded = audio.decoded;
  const before = loader.stats().megabytes;
  const release = site.hold(voice(replies[0]));
  for (const id of replies) pack.ready.add(voice(id));
  w.shop.bought = [ball]; // missed the order and held draws
  draw();
  expect(site.asked).toEqual([...prefix, voice(replies[0])]);
  if (mode === "leave") page.standUp();
  else shutdown();
  release();
  await settle();
  draw();
  await settle();
  expect(site.asked).toEqual([...prefix, voice(replies[0])]);
  const kept = mode === "leave" ? 1 : 0;
  expect(audio.decoded - decoded).toBe(kept);
  const bytes = (site.files[voice(replies[0])] as ArrayBuffer).byteLength;
  expect((loader.stats().megabytes - before) * 1024 * 1024).toBe(kept * bytes);
  await finish();
});

it("expires a missed opportunity until the next visit, not the next order", async () => {
  const { site, page, w, draw, prefix, voice, finish, expire } = await seated();
  w.shop.bought = [ball];
  draw();
  expire();
  for (const id of [...replies, "G1.03"]) pack.ready.add(voice(id));
  draw();
  w.shop.held = [{ ...ball, uid: "bought.2", stacks: 1 }];
  draw();
  await settle();
  expect(site.asked).toEqual([...prefix, voice("G1.03")]);
  page.standUp();
  w.shop.held = [];
  expect(page.sitDown()).toBe(true);
  draw();
  await settle();
  expect(site.asked).toEqual([...prefix, voice("G1.03"), voice("G3.07")]);
  await finish();
});

it("a rejected decode neither latches the reader nor gets retried by later draws", async () => {
  const { site, audio, loader, w, draw, prefix, voice, finish } = await seated();
  for (const id of replies) pack.ready.add(voice(id));
  vi.spyOn(audio, "decodeAudioData").mockRejectedValueOnce(new Error("unreadable"));
  w.shop.held = [{ ...ball, stacks: 1 }];
  for (let i = 0; i < 6; i++) { draw(); await settle(); }
  expect(site.asked).toEqual([...prefix, ...replies.map(voice)]);
  expect(replies.map(id => loader.fileState(id))).toEqual(["undecodable", "loaded", "loaded"]);
  await finish();
});
