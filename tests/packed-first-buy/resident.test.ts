import { afterEach, expect, it, vi } from "vitest";
import { fetchPackedAudio, isPurchaseAudioReady, prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";

const file = "audio/opus/voice/G3.07.ogg";
const packs = ["room", "welcome", "effects", "reply", "stories", "deferred", "mixed", "music"].map(s => "packs/" + s + ".bin");
const entries = {
  "audio/opus/decode-test.ogg": [0, 0, 1],
  "audio/opus/voice/A1.01.ogg": [1, 0, 1],
  "audio/opus/sfx/cards.deal.1.ogg": [2, 0, 1],
  [file]: [3, 0, 1], "audio/opus/voice/G3.08.ogg": [3, 1, 1],
  "audio/opus/voice/F1.01.ogg": [4, 0, 1],
  "audio/opus/voice/G3.99.ogg": [5, 0, 1],
  "audio/mp3/voice/G3.07.mp3": [6, 0, 1], "audio/opus/voice/G3.07.json": [6, 1, 1],
  "audio/opus/music/song.ogg": [7, 0, 1],
};
const host = (hints: number[] | undefined, reply: () => Promise<Response>) => {
  vi.stubGlobal("document", { querySelector: () => ({}) });
  const calls: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    const p = url.replace(/^\.\//, "");
    calls.push(p);
    if (p === "packs/manifest.json") return Response.json({ v: 1, audioPacks: packs, audioIndex: "index" });
    if (p === "index") return Response.json({ v: 1, entries, packs, openingPacks: 2, firstLoadPacks: 3,
      laterVoicePacks: [3, 4, 6, 7], purchaseVoicePacks: hints });
    if (p === packs[3]) return reply();
    return new Response(Uint8Array.of(1));
  });
  return calls;
};
const full = async () => new Response(Uint8Array.of(1, 2));
const warm = () => prefetchDeferredPacks("./", "first-night", "first");
afterEach(() => { resetPackCaches(); vi.unstubAllGlobals(); });

it.each([{ hints: undefined }, { hints: [0, 1] }, { hints: [5] }, { hints: [6, 7] }, { hints: [3, 4] }])(
  "does not infer a purchase group from an old or unsafe hint: $hints", async ({ hints }) => {
    const calls = host(hints, full);
    await warm();
    expect(calls.filter(p => p.endsWith(".bin"))).toEqual([packs[1], packs[2], packs[3], packs[4]]);
    expect(isPurchaseAudioReady(file)).toBe(false);
  });

it("does not call a complete first slice resident when the pack is truncated twice", async () => {
  const calls = host([3], async () => new Response(Uint8Array.of(1)));
  await warm();
  expect(isPurchaseAudioReady(file)).toBe(false);
  expect(calls.filter(p => p === packs[3])).toHaveLength(2);
});

it("does not spend a second request when a file shares a pending pack; reset rejects a late response", async () => {
  let release!: () => void;
  const held = new Promise<void>(r => { release = r; });
  const calls = host([3], async () => { await held; return full(); });
  const visit = warm();
  await vi.waitFor(() => expect(calls).toContain(packs[4]));
  const clip = fetchPackedAudio(file);
  expect(isPurchaseAudioReady(file)).toBe(false);
  resetPackCaches();
  release();
  await visit;
  expect(await clip).toBeNull();
  expect(isPurchaseAudioReady(file)).toBe(false);
  expect(calls.filter(p => p === packs[3])).toHaveLength(1);
});

it("leaves the narrow opening warm alone, and forgets a validated direct hit on reset", async () => {
  const calls = host([3], full);
  await prefetchDeferredPacks();
  expect(calls).not.toContain(packs[3]);
  expect(isPurchaseAudioReady(file)).toBe(false);
  await fetchPackedAudio(file);
  expect(isPurchaseAudioReady(file)).toBe(true);
  resetPackCaches();
  expect(isPurchaseAudioReady(file)).toBe(false);
});
