import { afterEach, expect, it, vi } from "vitest";
import { fetchPackedAudio, getRetainedAudioPackCount, isPackedAudioReady, isPurchaseAudioReady, resetPackCaches } from "../../src/core/packs";
import { settle } from "../../src/sound/testing/fake-audio";

afterEach(() => { resetPackCaches(); vi.unstubAllGlobals(); });

const first = "audio/opus/voice/E9.03.ogg";
const next = "audio/opus/voice/E9.04.ogg";
const pack = "packs/night.bin";

function host() {
  const calls: string[] = [];
  let release!: (bytes: Uint8Array<ArrayBuffer>) => void;
  const body = new Promise<Uint8Array<ArrayBuffer>>(resolve => { release = resolve; });
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.replace(/^\.\//, "");
    calls.push(path);
    if (path === "packs/manifest.json") return Response.json({ v: 1, audioPacks: [pack], audioIndex: "index" });
    if (path === "index") return Response.json({ v: 1, packs: [pack], entries: { [first]: [0, 0, 1], [next]: [0, 1, 1] } });
    return new Response(await body);
  });
  return { calls, release };
}

it("checks only completed packs, never starts a fetch and forgets the last slice", async () => {
  const { calls, release } = host();
  expect(isPackedAudioReady(next)).toBe(false);
  expect(calls).toEqual([]);
  const pending = fetchPackedAudio(first);
  await settle();
  expect(calls).toEqual(["packs/manifest.json", "index", pack]);
  expect(isPackedAudioReady(next)).toBe(false);
  release(Uint8Array.of(11, 22));
  expect(await pending).toEqual(Uint8Array.of(11).buffer);
  expect(isPackedAudioReady(next)).toBe(true);
  expect(isPurchaseAudioReady(next)).toBe(false);
  expect(isPackedAudioReady("audio/mp3/voice/E9.04.mp3")).toBe(false);
  expect(await fetchPackedAudio(next)).toEqual(Uint8Array.of(22).buffer);
  expect(getRetainedAudioPackCount()).toBe(0);
  expect(isPackedAudioReady(next)).toBe(false);
  expect(calls).toEqual(["packs/manifest.json", "index", pack]);
});

it.each(["truncated", "reset before", "reset after"])("no stale readiness: %s", async when => {
  const { calls, release } = host();
  const pending = fetchPackedAudio(first);
  await settle();
  expect(calls.at(-1)).toBe(pack);
  if (when === "reset before") resetPackCaches();
  release(when === "truncated" ? Uint8Array.of(11) : Uint8Array.of(11, 22));
  if (when === "reset after") {
    expect(await pending).not.toBeNull();
    expect(isPackedAudioReady(next)).toBe(true);
    resetPackCaches();
  } else expect(await pending).toBeNull();
  expect(isPackedAudioReady(next)).toBe(false);
  expect(calls.filter(p => p === pack)).toHaveLength(when === "truncated" ? 2 : 1);
});
