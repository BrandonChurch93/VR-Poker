import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { createLoader, createSound } from "../../src/sound";
import { paidLead } from "../../src/sound/purchases";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const intro = ["E1.02", "E1.03", "E1.04"];
const family = ["G4.01", "G4.04", "G4.02"]; // purchase, use, purchase follower
const order = { uid: "bought.1", item: "hairspray", tick: 30 };
const held = { ...order, stacks: 1 };
const siteOf = () => madeUpSite({
  lines: ["E1.01", ...intro, "D4.02", "A2.01", ...family], sounds: ["cards.deal"], music: [],
});

it("keeps the first paid item, not a pending order, repeat, use or substitute", () => {
  const shop = { orders: [order], held: [held], bought: [{ ...order, uid: "earlier", item: "beer" }] };
  expect(paidLead(shop, 4)).toBe("G2.04");
  expect(paidLead({ ...shop, bought: [{ ...order, item: "flare" }] }, 4)).toBeUndefined();
  expect(paidLead({ ...shop, held: [], bought: [] }, 4)).toBeUndefined();
  for (const night of [0, 1, NaN, 1.5, Infinity]) expect(paidLead(shop, night)).toBeUndefined();
});

it.each(["return", "first", "unknown", "intent", "cancel", "stand", "wanted"] as const)(
  "keeps four occupied slots, every card and every queued file: %s", async (mode) => {
    const site = siteOf();
    const audio = new FakeAudio();
    const cards = site.manifest.items["cards.deal"].pieces.map((p) => p.file);
    const button = "voice/E1.01";
    const release = [button, ...cards].map((file) => site.hold("audio/opus/" + file + ".ogg"));
    const files = () => site.asked.flatMap((url) => {
      const match = /^audio\/opus\/((?:sfx|voice)\/.+)\.ogg$/.exec(url);
      return match ? [match[1]] : [];
    });
    const page = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes }, { shipped: true });
    await page.prepare();
    expect(page.sitDown()).toBe(true);
    const loader = page.parts().loader!;
    const w = emptyWorld(config, 39, "live");
    if (mode !== "unknown") w.game.view = new Game({ seed: w.seed, nightNumber: mode === "first" ? 1 : 2 }).view();
    const draw = () => page.system.draw?.(w, {
      tick: ++w.tick, seed: w.seed, frame: -1, shutter: 0, next: null, tier: "rough", diagnostic: "none", captions: true,
    });
    w.shop.orders = [order];
    if (mode !== "intent") w.shop.held = [held];
    draw();
    if (mode === "cancel") {
      w.shop.orders = [];
      w.shop.held = [];
      draw();
    }
    if (mode === "stand") page.standUp();
    if (mode === "wanted") {
      loader.buffer("E1.03");
      loader.want(["E1.04"]);
    }
    await settle();
    expect(files()).toEqual([button, ...cards.slice(0, 3)]);
    for (const go of release) go();
    await loader.idle();
    const tail = mode === "cancel" || mode === "stand" ? ["A2.01", ...family] : [...family, "A2.01"];
    const afterCards = mode === "return" ? [family[0], ...intro.slice(1), "D4.02", intro[0], ...tail.slice(1)]
      : [...intro, "D4.02", ...tail];
    // Explicit wants and buffer requests can come ahead of the unrequested cards.
    const wanted = ["voice/E1.04", "voice/E1.03"];
    if (mode === "wanted") {
      expect(files()).toEqual([button, ...cards.slice(0, 3), ...wanted, ...cards.slice(3),
        ...[family[0], "D4.02", intro[0], ...tail.slice(1)].map((id) => "voice/" + id)]);
    } else expect(files()).toEqual([button, ...cards, ...afterCards.map((id) => "voice/" + id)]);
    page.standUp();
  },
);

it("never spends a packed reply's place even with a paid lead", async () => {
  const site = siteOf();
  const audio = new FakeAudio();
  const release = ["E1.01", ...intro].map((id) => site.hold("audio/opus/voice/" + id + ".ogg"));
  const loader = createLoader({ fetchBytes: site.fetchBytes, decode: (b) => audio.decodeAudioData(b) }, { packedOpening: () => true });
  await loader.start();
  loader.begin();
  loader.preferPurchases(family, family[0]);
  for (const go of release) go();
  await loader.idle();
  const voices = site.asked.filter((url) => url.includes("/voice/"));
  expect(voices).toEqual(["E1.01", ...intro, "D4.02", ...family, "A2.01"].map((id) => "audio/opus/voice/" + id + ".ogg"));
});

it("leaves an intro retry ahead and cannot spend a second intro slot", async () => {
  const lines = [...intro, "E1.05", "E1.06", "E1.07", "E1.08", "D4.02", "G4.01", "G2.04"];
  const site = madeUpSite({ sounds: [], music: [], lines });
  const audio = new FakeAudio();
  const asks: string[] = [];
  const releases: (() => void)[] = [];
  let now = 0;
  const loader = createLoader({
    now: () => now,
    fetchBytes: async (url) => {
      const id = /voice\/(.+)\.ogg$/.exec(url)?.[1];
      if (id) {
        const first = asks.length === 0;
        asks.push(id);
        await new Promise<void>((go) => releases.push(go));
        if (first) throw new Error("first request lost");
      }
      return site.fetchBytes(url);
    },
    decode: (bytes) => audio.decodeAudioData(bytes),
  });
  const free = async () => {
    releases.shift()!();
    await settle();
  };
  await loader.start();
  loader.begin();
  await settle();
  expect(asks).toEqual(lines.slice(0, 4));
  await free();
  expect(asks.at(-1)).toBe("E1.06");
  loader.preferPurchases(["G4.01"], "G4.01");
  now = 2;
  await free();
  expect(asks.at(-1)).toBe("E1.02");
  await free();
  expect(asks.at(-1)).toBe("G4.01");
  loader.preferPurchases(["G2.04"], "G2.04");
  while (releases.length) await free();
  await loader.idle();
  expect(asks.slice(7)).toEqual(["E1.08", "D4.02", "E1.07", "G2.04"]);
  expect(loader.stats().failedAsks).toBe(1);
});
