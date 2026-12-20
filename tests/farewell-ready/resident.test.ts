// Fast watch Leave, while four background jobs are still on one unrelated
// pack. The voice pack already arrived. Keep the real pack reader, talk,
// clock, sound rows and player; replace only the network and audio device.
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
import { createSound, sound } from "../../src/sound";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { linesSetOff } from "../../src/talk/system";

afterEach(() => { vi.restoreAllMocks(); resetPackCaches(); vi.unstubAllGlobals(); });

const bye = ["E9.03", "E9.04", "E9.05"];
const welcome = ["E1.01", "E1.02"];

async function visit(control: boolean) {
  const { sets, items }: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const rows = [...welcome, "E9.01", ...bye, "cards.deal"];
  const manifest = { version: 1, sets, items: Object.fromEntries(rows.map(id => [id, items[id]])) };
  const files = (ids: string[]) => ids.flatMap(id => items[id].pieces.map(p => ({
    file: p.file, seconds: p.seconds, id,
  })));
  const packs = ["beds", "welcome", "first-night", "effects"].map(id => "packs/" + id + ".bin");
  const entries: Record<string, number[]> = {};
  const clips = new Map<string, { id: string; seconds: number }>();
  const data = [
    [{ file: sets.first!.probe, id: "probe", seconds: 0.25 }],
    files(welcome), files(["E9.01", ...bye]), files(["cards.deal"]),
  ].map((group, i) => {
    let offset = 0;
    return Uint8Array.from(Buffer.concat(group.map(clip => {
      const key = "audio/opus/" + clip.file + ".ogg";
      const bytes = readFileSync("public/" + key);
      entries[key] = [i, offset, bytes.length];
      offset += bytes.length;
      clips.set(bytes.toString("base64"), clip);
      return bytes;
    })));
  });
  const requests: string[] = [];
  let release!: () => void;
  const effects = new Promise<void>(resolve => { release = resolve; });
  let resident = false;
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.replace(/^\.\//, "");
    requests.push(path);
    if (path === "audio/manifest.json") return Response.json(manifest);
    if (path === "packs/manifest.json") return Response.json({ v: 1, audioPacks: packs, audioIndex: "index" });
    if (path === "index") return Response.json({ v: 1, entries, packs, openingPacks: 2, firstLoadPacks: 4 });
    if (path === packs[3]) await effects;
    if (path === packs[2]) resident = true;
    return new Response(data[packs.indexOf(path)]);
  });
  const audio = new FakeAudio();
  const ids = new Map<unknown, string>();
  const page = createSound({
    makeAudio: () => audio,
    decode: async bytes => {
      const clip = clips.get(Buffer.from(bytes).toString("base64"))!;
      const buffer = audio.createBuffer(1, Math.round(clip.seconds * audio.sampleRate), audio.sampleRate);
      ids.set(buffer, clip.id);
      return buffer;
    },
  }, { shipped: true });
  await page.prepare({ deferLoad: true });
  const warm = prefetchDeferredPacks("./", "first-night", "first");
  await settle();
  expect(resident).toBe(true);
  expect(page.sitDown()).toBe(true);
  await settle();
  const loader = page.parts().loader!;
  // The engine takes its two sound readers from the page singleton.
  vi.spyOn(sound, "lineReady").mockImplementation(page.lineReady);
  vi.spyOn(sound, "lineSeconds").mockImplementation(page.lineSeconds);
  page.setLinesSetOff(linesSetOff);
  const { engine } = startNight({ mode: "live", preset: "night.first", seed: 1987,
    autoplay: false, script: [{ tick: 290, presses: ["watch.leave"] }] });
  const w = engine.world;
  const before = [...requests];
  const starts: [number, string][] = [];
  let n = 0, queued = -1, released = -1, demand = 0;
  try {
    while (w.tick < 1500 && !w.game.over) {
      engine.step(1);
      audio.advance(1 / config.clock.tickHz);
      if (queued < 0 && linesSetOff(w).includes(bye[0])) {
        queued = w.tick;
        expect(w.game.view?.nightOver).toBe(true);
      }
      // Positive control: existing API, one resident slice per draw.
      if (control && queued >= 0 && demand < bye.length) void loader.demand(bye[demand++]);
      page.system.draw?.(w, { tick: w.tick, seed: w.seed, frame: -1, shutter: 0, next: null,
        tier: "rough", diagnostic: "none", captions: true });
      await settle();
      for (; n < audio.starts.length; n++) starts.push([w.tick, ids.get(audio.starts[n].buffer)!]);
      if (w.talk.started.some(l => l.lineId === bye[1])) {
        released = w.tick;
        release();
        await warm;
        await settle();
      }
    }
    const rows = w.sound.events.filter(r => r.action === "play" && bye.includes(r.id))
      .map(r => [r.tick, r.id, !!r.silent]);
    console.log(JSON.stringify({ control, queued, released, rows, starts, requests, skipped: page.stats().player?.skipped }));
    expect(queued).toBeGreaterThan(0);
    expect(released).toBeGreaterThan(queued);
    expect(requests).toEqual(before);
    expect(requests.filter(p => p.endsWith(".bin")).sort()).toEqual([...packs].sort());
    expect(rows.map(r => r[1])).toEqual(bye);
    expect(starts.map(([, id]) => id).filter(id => bye.includes(id))).toEqual(bye);
    expect(rows.map(r => r[2])).toEqual([false, false, false]);
  } finally {
    page.standUp();
    release();
    await warm;
    await loader.idle();
  }
}

it("control: resident farewell slices are playable without a new fetch", () => visit(true));
it("plays the queued farewell from the resident first-night pack while effects wait", () => visit(false));
