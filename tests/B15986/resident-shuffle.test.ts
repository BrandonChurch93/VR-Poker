// Readiness only. B15970/B15967 observed A2.m01 set off at 3629, A2.01
// started at 3648. Supply that ID at the talk reader boundary, not a replay.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { isPackedAudioReady, prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
import { createSound } from "../../src/sound";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";

afterEach(() => { resetPackCaches(); vi.unstubAllGlobals(); });
const id = "A2.01";
const sha = (data: Uint8Array) => createHash("sha256").update(data).digest("hex");
const voice = "14066d24fc3da514bf8729a9c35b8e139247f77644a9e482111a230f8a6ff54e";

async function check(control: boolean) {
  const { sets, items }: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const rows = ["E1.01", id, "cards.deal"];
  const manifest = { version: 1, sets, items: Object.fromEntries(rows.map(k => [k, items[k]])) };
  const packs = ["beds", "welcome", "first-night", "effects"].map(k => "packs/" + k + ".bin");
  const entries: Record<string, number[]> = {};
  const data = [[sets.first!.probe], ...rows.map(k => items[k].pieces.map(p => p.file))].map((group, i) => {
    let offset = 0;
    return Uint8Array.from(Buffer.concat(group.map(file => {
      const key = "audio/opus/" + file + ".ogg";
      const bytes = readFileSync("public/" + key);
      entries[key] = [i, offset, bytes.length];
      offset += bytes.length;
      return bytes;
    })));
  });
  expect(sha(data[2])).toBe(voice);
  const requests: string[] = [];
  let allowVoice!: () => void, allowEffects!: () => void;
  const speech = new Promise<void>(resolve => { allowVoice = resolve; });
  const effects = new Promise<void>(resolve => { allowEffects = resolve; });
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.replace(/^\.\//, "");
    requests.push(path);
    if (path === "audio/manifest.json") return Response.json(manifest);
    if (path === "packs/manifest.json") return Response.json({ v: 1, audioPacks: packs, audioIndex: "index" });
    if (path === "index") return Response.json({ v: 1, entries, packs, openingPacks: 2, firstLoadPacks: 4 });
    if (path === packs[2]) await speech;
    if (path === packs[3]) await effects;
    return new Response(data[packs.indexOf(path)]);
  });
  // The device is a graph stub. No fake files or mock decoder: pass only
  // the actual unpacked compressed bytes to FFmpeg, returning its PCM.
  const audio = new FakeAudio();
  const lengths: number[] = [];
  const page = createSound({
    makeAudio: () => audio,
    decode: async bytes => {
      const input = new Uint8Array(bytes);
      const raw = execFileSync("ffmpeg", ["-v", "error", "-xerror", "-threads", "1",
        "-i", "pipe:0", "-ac", "1", "-ar", "48000", "-f", "f32le", "pipe:1"],
        { input, maxBuffer: 8 * 1024 * 1024 });
      const pcm = new Float32Array(Uint8Array.from(raw).buffer);
      if (sha(input) === voice) lengths.push(pcm.length);
      return { duration: pcm.length / 48000, length: pcm.length, sampleRate: 48000,
        numberOfChannels: 1, getChannelData: () => pcm };
    },
  }, { shipped: true });
  expect((await page.prepare({ deferLoad: true })).state).toBe("ready");
  const warm = prefetchDeferredPacks("./", "first-night", "first");
  const loader = page.parts().loader!;
  const world = emptyWorld(config, 17, "live");
  const url = "./audio/opus/voice/A2.01.ogg";
  let queued = true;
  page.setLinesSetOff(() => queued ? [id] : []);
  const draw = async (frame = -1) => {
    page.system.draw?.(world, { tick: world.tick, seed: world.seed, frame, shutter: 0,
      next: null, tier: "rough", diagnostic: "none", captions: true });
    await settle();
  };
  try {
    expect(page.sitDown()).toBe(true);
    await settle();
    expect(page.isLineLoaded("E1.01")).toBe(true);
    expect(loader.stats().buttonDone).toBe(true);
    expect(requests.filter(p => p.endsWith(".bin")).sort()).toEqual([...packs].sort());
    const before = [...requests];
    expect(isPackedAudioReady(url)).toBe(false);
    await draw();
    expect(loader.fileState(id)).toBe("waiting");
    allowVoice();
    await settle();
    expect(isPackedAudioReady(url)).toBe(true);
    await draw(0);
    page.standUp();
    await draw();
    expect(loader.fileState(id)).toBe("waiting");
    expect(page.sitDown()).toBe(true);
    queued = false;
    await draw();
    expect(loader.fileState(id)).toBe("waiting");
    expect(lengths).toEqual([]);
    queued = true;
    // Positive control: give exactly this job to the existing resident
    // reader directly. The other case must reach it through live draw.
    if (control) loader.readFarewell([id]);
    for (let tick = 3629; tick < 3648; tick++) {
      world.tick = tick;
      await draw();
    }
    expect(requests).toEqual(before);
    expect(loader.fileState("cards.deal")).toBe("waiting");
    expect(loader.stats().undecodable).toBe(0);
    expect(audio.starts).toHaveLength(0);
    const result = { ready: page.lineReady(id), state: loader.fileState(id), lengths: [...lengths] };
    console.log(JSON.stringify({ control, ...result, requests, effects: loader.fileState("cards.deal") }));
    expect(result).toEqual({ ready: true, state: "loaded", lengths: [expect.any(Number)] });
    expect(Math.abs(lengths[0] / 48000 - items[id].pieces[0].seconds)).toBeLessThan(0.02);
  } finally {
    page.standUp();
    allowVoice();
    allowEffects();
    await warm;
    await loader.idle();
  }
}

it("control: the resident shuffle slice decodes once beside blocked effects", () => check(true));
it("live draw reads the queued shuffle before its turn while effects wait", () => check(false));
