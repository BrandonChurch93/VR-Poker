import { expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { createSound } from "../../src/sound";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const pack = vi.hoisted(() => ({ ready: new Set<string>(),
  read: vi.fn<(url: string) => Promise<ArrayBuffer | null>>() }));
vi.mock("../../src/core/packs", async original => ({
  ...await original<typeof import("../../src/core/packs")>(),
  isPackedAudioReady: (url: string) => pack.ready.has(url),
  fetchPackedAudio: pack.read,
  hasPackedOpening: () => true,
}));

it.each(["opus", "mp3"])("only a live queued farewell can use one resident slot (%s)", async codec => {
  const bye = ["E9.03", "E9.04", "E9.05"];
  const site = madeUpSite({ sounds: ["cards.deal"], music: [], lines: ["E1.01", ...bye, "E9.01", "G1.01"] });
  pack.read.mockImplementation(site.fetchBytes);
  pack.ready.clear();
  const audio = new FakeAudio();
  if (codec === "mp3") audio.decodes.delete("opus");
  const file = (name: string) => "audio/" + codec + "/" + name + (codec === "opus" ? ".ogg" : ".mp3");
  const voice = (id: string) => file("voice/" + id);
  const effects = site.manifest.items["cards.deal"].pieces.map(p => file(p.file));
  const releases = effects.map(url => site.hold(url));
  const page = createSound({ makeAudio: () => audio }, { shipped: true });
  const w = emptyWorld(config, 1987, "live");
  const view = new Game({ seed: 1987, nightNumber: 1 }).view();
  w.game.view = view;
  let queued: string[] = [bye[0]];
  page.setLinesSetOff(() => queued);
  const draw = (frame = -1) => page.system.draw?.(w, {
    tick: ++w.tick, seed: w.seed, frame, shutter: 0, next: null, tier: "rough", diagnostic: "none", captions: true,
  });
  await page.prepare();
  expect(page.sitDown()).toBe(true);
  await settle();
  const before = site.asked.length;
  expect(site.asked.slice(-4)).toEqual(effects.slice(0, 4));
  const release = site.hold(voice(bye[0]));
  try {
    for (const id of [...bye, "E9.01", "G1.01"]) pack.ready.add(voice(id));
    draw(); // still playing
    w.game.view = { ...view, nightOver: true };
    draw(0); // not a live draw
    queued = ["E9.01", "G1.01"];
    draw(); // no inferred sequence from a conditional line or a menu
    queued = [bye[0]];
    pack.ready.clear();
    draw(); // transfer still pending
    await settle();
    expect(site.asked).toHaveLength(before);
    for (const id of bye) pack.ready.add(voice(id));
    for (let i = 0; i < 8; i++) draw();
    expect(site.asked.slice(before)).toEqual([voice(bye[0])]);
    const same = page.parts().loader!.demand(bye[0]);
    page.standUp();
    release();
    await same;
    draw();
    queued = [];
    expect(page.sitDown()).toBe(true);
    draw();
    await settle();
    expect(site.asked.slice(before)).toEqual([voice(bye[0])]);
    // The first draw may have missed the queue. Only the not-yet-said
    // followers of the actual sequence speaking now should still be read.
    w.talk.speaking = [{ lineId: bye[0], speaker: "Sal", what: "line", momentId: "E9.m02",
      startTick: w.tick, endTick: w.tick + 60, cutTick: null }];
    draw();
    await settle();
    expect(site.asked.slice(before)).toEqual(bye.slice(0, 2).map(voice));
    draw();
    await settle();
    expect(site.asked.slice(before)).toEqual(bye.map(voice));
  } finally {
    page.standUp();
    release();
    for (const done of releases) done();
    await page.parts().loader!.idle();
  }
});
