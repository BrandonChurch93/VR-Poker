import { expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createSound } from "../../src/sound";
import { WANTED_HOLD_SECONDS } from "../../src/sound/loader";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { linesSetOff } from "../../src/talk/system";

const pack = vi.hoisted(() => ({
  read: vi.fn<(url: string) => Promise<ArrayBuffer | null>>(),
  resident: false,
}));
vi.mock("../../src/core/packs", async original => ({
  ...await original<typeof import("../../src/core/packs")>(),
  fetchPackedAudio: pack.read,
  isPurchaseAudioReady: () => pack.resident,
  hasPackedOpening: () => true,
}));

const ball = ["G3.07", "G3.08", "G3.10"];
const opening = ["E1.01", "E1.02", "D4.02"];
async function visit(press: string, mp3 = false, leave?: number) {
  const night = startNight({ mode: "live", preset: "night.later", autoplay: false, seed: 1987,
    config: press === "shop.buy:boombox" ? { ...config, game: { ...config.game, startMoney: 10, startRolls: 0, startStacks: 1 } } : config,
    script: [{ tick: 30, presses: [press] }, ...(leave ? [{ tick: leave, presses: ['move:{"do":"leave"}'] }] : [])] });
  const w = night.engine.world;
  const site = madeUpSite({ sounds: ["cards.deal"], music: [],
    lines: [...opening, "G1.01", "G1.02", "G1.03", ...ball, "G3.09"] });
  pack.read.mockImplementation(site.fetchBytes);
  pack.resident = false;
  const audio = new FakeAudio();
  if (mp3) audio.decodes.delete("opus");
  const file = (name: string) => mp3 ? "audio/mp3/" + name + ".mp3" : "audio/opus/" + name + ".ogg";
  const voice = (id: string) => file("voice/" + id);
  const effects = site.manifest.items["cards.deal"].pieces.map(p => file(p.file));
  const releases = effects.map(url => site.hold(url));
  let now = 0;
  const page = createSound({ makeAudio: () => audio, now: () => now }, { shipped: true });
  const read = vi.fn(linesSetOff);
  page.setLinesSetOff(read);
  await page.prepare();
  expect(page.sitDown()).toBe(true);
  const draw = (frame = -1) => page.system.draw?.(w, {
    tick: w.tick, seed: w.seed, frame, shutter: 0, next: null, tier: "rough", diagnostic: "none", captions: true,
  });
  await settle();
  const prefix = ["audio/manifest.json", "audio/opus/probe.ogg", ...(mp3 ? [file("probe")] : []),
    ...opening.map(voice), ...effects.slice(0, 4)];
  night.engine.step(leave ?? 35); // normally skip the exact tick of the shop event, like a multi-tick draw
  pack.resident = true;
  draw(0);
  pack.resident = false;
  draw();
  await settle();
  expect(read).toHaveBeenCalledTimes(1);
  expect(site.asked).toEqual(prefix);
  pack.resident = true;
  const finish = async () => {
    page.standUp();
    for (const release of releases) release();
    await page.parts().loader!.idle();
    expect(new Set(site.asked).size).toBe(site.asked.length);
  };
  return { night, w, page, site, voice, draw, finish, expire: () => { now += WANTED_HOLD_SECONDS; },
    replies: () => site.asked.slice(prefix.length) };
}

for (const mp3 of [false, true]) {
  it.each(["shop.card.pick", "shop.buy:ball", "shop.buy:boombox"])(
    "only the menu answers actually triggered by %s, then any paid replies (mp3=" + mp3 + ")", async press => {
      const { night, w, page, site, voice, draw, finish, replies } = await visit(press, mp3);
      const short = press === "shop.buy:boombox";
      const paid = press === "shop.buy:ball";
      expect(night.set.shop.dispatchedEvents().map(e => e.event)).toEqual(short ? ["buy.card", "buy.short"] : ["buy.card"]);
      expect(w.shop.held.length).toBe(paid ? 1 : 0);
      expect(linesSetOff(w)).toContain("G1.01");
      const release = site.hold(voice("G1.01"));
      for (let i = 0; i < 6; i++) draw();
      expect(replies()).toEqual([voice("G1.01")]);
      release();
      await settle();
      for (let i = 0; i < 6; i++) { draw(); await settle(); }
      const expected = ["G1.01", ...(short ? ["G1.02"] : []), ...(paid ? ball : [])];
      expect(replies()).toEqual(expected.map(voice));
      for (const id of expected) expect(page.isLineLoaded(id)).toBe(true);
      await finish();
    });
}

it.each([31, 36])("no menu, refusal or ball read after Leave at tick %i, before standUp", async tick => {
  const { night, w, draw, replies, finish } = await visit("shop.buy:ball", false, tick);
  expect(w.shop.orders).toHaveLength(1);
  expect(w.shop.held.length).toBe(tick === 31 ? 0 : 1);
  if (tick === 31) draw(); // just an order: even a resident pack cannot infer a menu event
  night.engine.step(2);
  expect(w.game.view?.nightOver).toBe(true);
  expect(w.shop.orders).toHaveLength(0);
  draw();
  await settle();
  expect(replies()).toEqual([]);
  await finish();
});

it("does not extend an expired menu read across draws; standing clears it for the next visit", async () => {
  const { page, draw, expire, replies, voice, finish } = await visit("shop.card.pick");
  expire();
  draw();
  draw();
  page.standUp();
  draw();
  await settle();
  expect(replies()).toEqual([]);
  expect(page.sitDown()).toBe(true);
  draw();
  await settle();
  expect(replies()).toEqual([voice("G1.01")]);
  await finish();
});
