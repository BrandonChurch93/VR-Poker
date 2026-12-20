import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { createLoader, createSound } from "../../src/sound";
import { purchaseReader } from "../../src/sound/purchases";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { coldPage } from "./cold";

afterEach(() => vi.unstubAllGlobals());

const order = { uid: "bought.1", item: "ball", tick: 30 };
const family = ["G3.07", "G3.08", "G3.10", "G3.09"];
const stationary = async (mode: "none" | "cancel" | "intent" | "held" | "bought" | "stand") => {
  const page = createSound();
  const { advance, asks, audio, hz, report } = await coldPage(page);
  const w = emptyWorld(config, 45, "live");
  const draw = (frame = -1) => page.system.draw?.(w, {
    tick: w.tick, seed: w.seed, frame, shutter: 0, next: null, tier: "rough", diagnostic: "none", captions: true,
  });
  // Neither a numbered draw nor a capture lets a purchase into the live queue.
  w.shop.orders = [order];
  draw(0);
  w.mode = "capture";
  draw();
  w.mode = "live";
  w.shop.orders = [];
  const ready: string[] = [];
  for (w.tick = 1; w.tick <= 1154; w.tick++) {
    await advance();
    audio.currentTime = w.tick / hz;
    if (w.tick === 31) {
      if (mode === "held") w.shop.held = [{ ...order, stacks: 1 }];
      else if (mode === "bought") w.shop.bought = [order];
      else if (mode !== "none") w.shop.orders = [order];
    }
    if (w.tick === 32 && mode === "cancel") w.shop.orders = [];
    if (w.tick === 32 && mode === "stand") page.standUp();
    draw();
    await settle(40);
    // At a contact only 12 ticks before the answer, either catcher needs
    // his 24-tick decode already done. The separate face gate still wins.
    if (w.tick === 1117) {
      for (const id of ["G3.08", "G3.10"]) if (page.isLineLoaded(id)) ready.push(id);
      page.setExtraLineReady(() => false);
      expect(page.lineReady("G3.10")).toBe(false);
      page.setExtraLineReady(() => true);
    }
    if (w.tick === 1129) expect(page.lineReady("G3.10")).toBe(ready.includes("G3.10"));
  }
  report(mode);
  page.standUp();
  return { files: asks.map((a) => a.file), ready };
};

it("withdraws a canceled intent without disturbing ordinary order; stand clears even a still-visible order", async () => {
  const none = await stationary("none");
  expect(none.ready).toEqual([]);
  expect(await stationary("cancel")).toEqual(none);
  expect(await stationary("stand")).toEqual(none);
});

it.each(["intent", "held", "bought"] as const)("a draw first seeing %s preloads both catches, no unrelated G/H", async (mode) => {
  const { ready, files } = await stationary(mode);
  expect(ready).toEqual(["G3.08", "G3.10"]);
  expect(files.filter((file) => /^voice\/[GH]/.test(file))).toEqual(family.map((id) => "voice/" + id));
});

it("joins snapshots by uid, retains distinct repeat buys and includes scripted followers and cues", () => {
  const read = purchaseReader();
  const w = emptyWorld(config, 36, "live");
  w.shop.orders = [order];
  w.shop.held = [{ ...order, stacks: 1 }];
  expect(read(w.shop)).toEqual(family);
  expect(read(w.shop)).toBeNull();
  w.shop.bought = [order];
  w.shop.held = [];
  w.shop.orders = [{ ...order, uid: "bought.2" }];
  expect(read(w.shop)).toEqual([...family, "G1.03"]);
  w.shop.bought = [];
  w.shop.orders = [{ ...order, item: "hairspray" }];
  expect(read(w.shop)).toEqual(["G4.01", "G4.04", "G4.03", "G4.05", "G4.08", "G4.09", "G4.10",
    "G4.02", "G4.06", "G4.07", "G4.11"]);
  w.shop.orders = [{ ...order, item: "clippers" }];
  expect(read(w.shop)).toContain("G5.r01");
  w.shop.orders = [{ ...order, item: "tonic" }];
  expect(read(w.shop)).toContain("G5.r02");
});

it("only takes a free ordinary slot after demand, wants, radio, opening replies and played effects", async () => {
  const opening = ["A1.01", "E1.02", "E1.03", "E1.04", "E1.05"];
  const radio = "radio.apero_hour";
  const site = madeUpSite({ sounds: ["cards.deal"], music: [radio],
    lines: [...opening, "A2.01", "G3.01", "G3.13", "G3.14", "G3.15", ...family] });
  const audio = new FakeAudio();
  const asks: string[] = [];
  const release: (() => void)[] = [];
  const loader = createLoader({
    fetchBytes: async (url) => {
      const match = /\/(?:voice|sfx|music)\/(.+)\.ogg$/.exec(url);
      if (match) {
        asks.push(match[1]);
        await new Promise<void>((done) => release.push(done));
      }
      return site.fetchBytes(url);
    },
    decode: (bytes) => audio.decodeAudioData(bytes),
  }, { packedOpening: () => true, decodedLinesMb: 0 });
  await loader.start();
  loader.preferPurchases(["G3.01"]);
  await settle();
  expect(asks).toEqual([]);
  loader.begin();
  await settle();
  loader.buffer("G3.13");
  loader.want([radio, "G3.14"]);
  loader.preferPurchases(family);
  await settle();
  expect(asks).toEqual(opening.slice(0, 4));
  const now = loader.demand("G3.15");
  await settle();
  expect(asks[4]).toBe("G3.15");
  expect(loader.lineReady("G3.10")).toBe(false);
  while (release.length) {
    release.shift()!();
    await settle();
  }
  await now;
  const cards = site.manifest.items["cards.deal"].pieces.map((p) => p.file.split("/")[1]);
  expect(asks).toEqual([...opening.slice(0, 4), "G3.15", radio, "G3.14", "G3.13", "E1.05",
    ...cards, ...family, "A2.01", "G3.01"]);
  // No preference can turn a fetched-but-cold voice into a real decode request.
  loader.preferPurchases(family);
  await settle();
  expect(loader.fileState("G3.10")).toBe("fetched");
});
