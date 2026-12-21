import { expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { createSound } from "../../src/sound";
import { lineKey } from "../../src/sound/system";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

// Observe every slice taken, including any attempted non-resident read.
const pack = vi.hoisted(() => ({
  ready: new Set<string>(),
  read: vi.fn<(url: string) => Promise<ArrayBuffer | null>>(),
}));
vi.mock("../../src/core/packs", async actual => ({
  ...await actual<typeof import("../../src/core/packs")>(),
  fetchPackedAudio: pack.read,
  isPackedAudioReady: (url: string) => pack.ready.has(url),
  isPurchaseAudioReady: (url: string) => pack.ready.has(url),
  hasPackedOpening: () => true,
}));

const check = "A6.08", fold = "A6.76", shuffle = "A2.01", gesture = "F1.23";
const paid = "G3.07", farewell = "E9.03", other = "A3.01", deferred = "A6.11";

async function seat(mp3 = false) {
  const lines = [check, fold, shuffle, gesture, paid, farewell, other, deferred, "A6.23"];
  const site = madeUpSite({ sounds: ["cards.deal"], music: [], lines, afterFirstLoad: [deferred] });
  pack.read.mockImplementation(site.fetchBytes);
  pack.ready.clear();
  const audio = new FakeAudio();
  if (mp3) audio.decodes.delete("opus");
  const file = (name: string) => mp3 ? "audio/mp3/" + name + ".mp3" : "audio/opus/" + name + ".ogg";
  const voice = (id: string) => file("voice/" + id);
  const effects = site.manifest.items["cards.deal"].pieces.map(p => file(p.file));
  const release = effects.map(url => site.hold(url));
  const w = emptyWorld(config, 16359, "live");
  const view = new Game({ seed: w.seed, nightNumber: 1 }).view();
  w.game.view = view;
  const page = createSound({ makeAudio: () => audio, now: () => audio.currentTime }, { shipped: true });
  const queued: string[] = [], gestures: string[] = [];
  page.setLinesSetOff(() => queued);
  page.setSoundsWanted(() => gestures);
  await page.prepare();
  expect(page.sitDown()).toBe(true);
  await settle();
  expect(site.asked.slice(-4)).toEqual(effects.slice(0, 4));
  const before = site.asked.length;
  const read = () => site.asked.slice(before);
  const local = (...ids: string[]) => ids.forEach(id => pack.ready.add(voice(id)));
  const draw = async (frame = -1) => {
    audio.advance(1 / config.clock.tickHz);
    page.system.draw!(w, { tick: ++w.tick, seed: w.seed, frame, shutter: 0, next: null,
      tier: "rough", diagnostic: "none", captions: true });
    await settle();
  };
  const finish = async () => {
    page.standUp();
    release.forEach(end => end());
    await page.parts().loader!.idle();
    expect(new Set(site.asked).size).toBe(site.asked.length);
  };
  return { page, audio, w, view, site, read, voice, local, queued, gestures, draw, finish };
}

it.each([false, true])("one slot: paid > shuffle > chosen moves > gesture, mp3=%s", async mp3 => {
  const { w, read, local, voice, queued, gestures, draw, finish } = await seat(mp3);
  try {
    local(paid, check, shuffle, gesture, fold, other, deferred, "A6.23");
    w.shop.bought = [{ uid: "bought.1", item: "ball", tick: 0 }];
    queued.push(check, other, shuffle, check, deferred, fold);
    gestures.push(gesture);
    const order = [paid, shuffle, check, fold, gesture];
    for (let i = 1; i <= order.length; i++) {
      await draw();
      expect(read()).toEqual(order.slice(0, i).map(voice));
    }
    await draw();
    expect(read()).toEqual(order.map(voice));
  } finally { await finish(); }
});

it("does not fetch a missing, deferred, non-local, withdrawn or unrelated line", async () => {
  const { w, view, read, local, voice, queued, draw, page, finish } = await seat();
  try {
    local(other, deferred, "A6.99");
    queued.push(check, "A6.99", other, deferred);
    await draw(); // check not local yet
    queued.shift();
    local(check);
    await draw(); // no carryover after withdrawal
    queued.push(check);
    await draw(0);
    w.mode = "capture";
    await draw();
    w.mode = "live";
    w.game.view = { ...view, nightOver: true };
    await draw();
    expect(read()).toEqual([]);
    local(farewell);
    queued.push(farewell);
    await draw();
    expect(read()).toEqual([voice(farewell)]);
    w.game.view = view;
    page.standUp();
    await draw();
    expect(read()).toEqual([voice(farewell)]);
  } finally { await finish(); }
});

it("a queued local read stays single in flight; a canceled follower never starts", async () => {
  const { w, audio, site, read, local, voice, queued, draw, finish } = await seat();
  const release = site.hold(voice(check));
  try {
    local(check, fold);
    w.talk.coming = [{ lineId: check, speaker: "Donnie", what: "line", momentId: "A6.m01",
      startTick: 12, endTick: 52, cutTick: null }];
    queued.push(fold);
    for (let n = 0; n < 5; n++) await draw();
    expect(read()).toEqual([voice(check)]);
    queued.length = 0;
    w.talk.coming = [];
    release();
    await settle();
    for (let n = 0; n < 15; n++) await draw();
    expect(read()).toEqual([voice(check)]);
    expect(audio.starts).toHaveLength(0);
  } finally { release(); await finish(); }
});

it("a silent cue cannot be replayed when its pack becomes local after the cue", async () => {
  const { w, audio, read, local, queued, draw, finish } = await seat();
  try {
    queued.push(check);
    await draw();
    queued.length = 0;
    addSound(w, { kind: "line", id: check, silent: true, key: lineKey("Donnie"), source: "Donnie.mouth" });
    await draw();
    local(check);
    await draw();
    expect(read()).toEqual([]);
    expect(audio.starts).toHaveLength(0);
  } finally { await finish(); }
});
