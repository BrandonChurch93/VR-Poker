import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { isPurchaseAudioReady, prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
import { emptyWorld } from "../../src/core/world";
import { createSound } from "../../src/sound";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

afterEach(() => { resetPackCaches(); vi.unstubAllGlobals(); });

it("uses the real packed reader, then releases the last slice without another network ask", async () => {
  const ids = ["G3.07", "G3.08", "G3.10"];
  const site = madeUpSite({ lines: ["E1.01", ...ids], sounds: ["cards.deal"], music: [] });
  const packs = ["probe", "welcome", "effects", "replies"].map(name => "packs/" + name + ".bin");
  const entries: Record<string, number[]> = {};
  const paths = ids.map(id => "audio/opus/voice/" + id + ".ogg");
  const data = [
    ["audio/opus/probe.ogg"], ["audio/opus/voice/E1.01.ogg"],
    site.manifest.items["cards.deal"].pieces.map(p => "audio/opus/" + p.file + ".ogg"), paths,
  ].map((group, i) => {
    const bytes: number[] = [];
    for (const path of group) {
      const part = new Uint8Array(site.files[path] as ArrayBuffer);
      entries[path] = [i, bytes.length, part.length];
      bytes.push(...part);
    }
    return Uint8Array.from(bytes);
  });
  let go!: () => void;
  const effects = new Promise<void>(resolve => { go = resolve; });
  const asked: string[] = [];
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.replace(/^\.\//, "");
    asked.push(path);
    if (path === "audio/manifest.json") return Response.json(site.manifest);
    if (path === "packs/manifest.json") return Response.json({ v: 1, audioPacks: packs, audioIndex: "index" });
    if (path === "index") return Response.json({ v: 1, entries, packs, openingPacks: 2,
      firstLoadPacks: 3, laterVoicePacks: [3], purchaseVoicePacks: [3] });
    if (path === packs[2]) await effects;
    return new Response(data[packs.indexOf(path)]);
  });
  const audio = new FakeAudio();
  const page = createSound({ makeAudio: () => audio }, { shipped: true });
  await page.prepare({ deferLoad: true });
  // Prewarm while the welcome is still cached, before the loader consumes it.
  const warm = prefetchDeferredPacks("./", "first-night", "first");
  await settle();
  expect(isPurchaseAudioReady(paths[0])).toBe(true);
  expect(page.sitDown()).toBe(true);
  await settle();
  const w = emptyWorld(config, 88, "live");
  w.shop.held = [{ uid: "bought.1", item: "ball", stacks: 1 }];
  const before = [...asked];
  for (let tick = 1; tick <= 8; tick++) {
    page.system.draw?.(w, { tick, seed: w.seed, frame: -1, shutter: 0, next: null,
      tier: "rough", diagnostic: "none", captions: true });
    await settle();
  }
  expect(ids.map(id => page.isLineLoaded(id))).toEqual([true, true, true]);
  expect(isPurchaseAudioReady(paths[0])).toBe(false);
  expect(asked).toEqual(before);
  expect(asked.filter(p => p.endsWith(".bin")).sort()).toEqual([...packs].sort());
  expect(audio.decoded).toBe(5); // probe + welcome + three replies, effects still waiting
  go();
  await warm;
  await page.parts().loader!.idle();
  page.standUp();
  expect(asked).toEqual(before);
});
