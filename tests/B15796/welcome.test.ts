// Observer, not a prescription for a line that was unavailable at its first tick.
// Same two greeting IDs in each pack. A stub serves all bytes; never pass fetch through.
import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
import { gameSystem } from "../../src/game/system";
import { createSound } from "../../src/sound";
import { FakeAudio, fakeFile, type FakeBuffer } from "../../src/sound/testing/fake-audio";
import { talkJoin } from "../../src/talk";
import { waitForSeat } from "../../src/ui/page/seat-ready";

const first = "E1.01";
const ids = [first, "E1.02"];
const sets = {
  first: { dir: "opus", ext: "ogg", mime: "audio/ogg", probe: "decode-test" },
  second: { dir: "mp3", ext: "mp3", mime: "audio/mpeg", probe: "decode-test" },
};
const items = Object.fromEntries(ids.map((id, i) => [id, {
  kind: "line", pieces: [{ file: "voice/" + id, seconds: 1 + i, loop: null, lufs: -23 }],
}]));
const bins = new Map<string, Uint8Array>();
const entries: Record<string, number[]> = {};
for (const {dir, ext} of Object.values(sets)) {
  for (const probe of [true, false]) {
    const bytes: number[] = [];
    for (const [i, file] of (probe ? ["decode-test"] : ids.map(id => "voice/" + id)).entries()) {
      const body = new Uint8Array(fakeFile(dir, probe ? 0.25 : 1 + i));
      entries["audio/" + dir + "/" + file + "." + ext] = [bins.size, bytes.length, body.length];
      bytes.push(...body);
    }
    bins.set("packs/" + dir + (probe ? "-probe" : "-welcome") + ".bin", Uint8Array.from(bytes));
  }
}
const packs = [...bins.keys()];
const [op, primary, alt, backup] = packs;
const catalog = "packs/index.json";
const ready = async () => {};
afterEach(() => {
  resetPackCaches();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

// A and C differ only in alternate decoder availability. E isolates alternate latency
// from the two initial HTTP refusals; B keeps only the alternate pack reachable.
const arms = [
  { arm: "A rejected late", up: 1000, probe: 6000, mp3: false },
  { arm: "B valid inside lobby", up: Infinity, probe: 1500, mp3: true },
  { arm: "C valid late", up: 1000, probe: 6000, mp3: true },
  { arm: "D healthy", up: 0, probe: 0, mp3: false },
  { arm: "E rejected early", up: 1000, probe: 100, mp3: false },
];

it.each(arms)("first greeting, $arm", async ({arm, up, probe, mp3}) => {
  vi.useFakeTimers({ now: 0, toFake: ["Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  vi.spyOn(performance, "now").mockImplementation(() => Date.now());
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => setTimeout(f, 16));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  const requests: {file: string; ms: number; status: number}[] = [];
  const unexpected: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    const file = String(url).replace(/^\.\//, "");
    if (file === "audio/manifest.json") return Response.json({ version: 1, sets, items });
    if (file === "packs/manifest.json") return Response.json({
      v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json",
      audioPacks: packs, audioIndex: catalog, sizes: {},
    });
    if (file === "packs/face.json") return Response.json({});
    if (file === catalog) return Response.json({ v: 1, packs, entries, firstLoadPacks: 2, openingPacks: 2 });
    const bytes = bins.get(file);
    if (!bytes) { unexpected.push(file); return new Response("", { status: 404 }); }
    const status = file === primary && Date.now() < up ? 503 : 200;
    requests.push({ file, ms: Date.now(), status });
    if (file === alt) await new Promise<void>(r => setTimeout(r, probe));
    return status === 200 ? new Response(bytes.slice()) : new Response("", { status });
  });
  const audio = new FakeAudio();
  if (!mp3) audio.decodes.delete("mp3");
  const decode = vi.spyOn(audio, "decodeAudioData");
  const sound = createSound({ makeAudio: () => audio, now: () => Date.now() / 1000, log: () => {} }, { shipped: true });
  const start = await sound.prepare({ deferLoad: true });
  expect(start).toMatchObject({ state: "ready", set: "first" });
  const loader = sound.parts().loader!;
  const join = talkJoin({ lineReady: sound.lineReady, lineSeconds: sound.lineSeconds });
  const game = gameSystem({ hook: join.hook });
  const systems = makeSystems().systems.map(s => s.name === "game" ? game : s.slot === "talk" ? join.system : s);
  const engine = createEngine({ seed: 2, mode: "live", preset: "night.first", config, systems, autoplay: true });
  const { world } = engine;
  const started = Promise.resolve({state: () => world});
  const opening = new AbortController();
  const format = () => (loader.buffer(first) as FakeBuffer | undefined)?.format ?? "-";
  const timeline: string[] = [];
  const mark = (label: string) => timeline.push([Date.now(), label, loader.fileState(first), format()].join(":"));
  const wants = vi.spyOn(sound, "want");
  const warm = prefetchDeferredPacks("./", "first-night", "first");
  sound.beginLoading();
  let lobby = -1, press = -1;
  const seat = async () => {
    await waitForSeat(started, opening, sound, ready, ready);
    lobby = Date.now();
    mark("lobby");
    if (!sound.sitDown()) throw Error("seat refused");
    await waitForSeat(started, opening, sound, ready, ready, "press");
    press = Date.now();
    mark("press");
    engine.step(1);
    const lines = world.talk.started.filter(x => x.lineId === first);
    const plays = world.sound.events.filter(x => x.id === first && x.action === "play");
    return { tick: world.tick, rows: lines.length, plays: plays.length,
      notLoaded: !!lines[0]?.notLoaded, silent: !!plays[0]?.silent, format: format() };
  };
  const result = seat();
  await vi.advanceTimersByTimeAsync(999);
  mark("before-due");
  await vi.advanceTimersByTimeAsync(3002);
  mark("after-bounds");
  await vi.advanceTimersByTimeAsync(2000);
  mark("settled");
  await warm;
  const tick = await result;
  const times = (file: string) => requests.filter(r => r.file === file).map(r => r.ms);
  const decodes = decode.mock.calls.map(([data]) => new TextDecoder().decode(data));
  console.log(JSON.stringify({arm, timeline, lobby, press, tick, wants: wants.mock.calls.length,
    requests, decodes, unexpected, sibling: loader.fileState(ids[1])}));
  expect(unexpected).toEqual([]);
  expect(sound.started()).toBe(start);
  expect(times(op)).toEqual([0]);
  expect(times(alt)).toEqual(up ? [0] : []);
  expect(times(primary).filter(ms => ms < 1000)).toEqual(up ? [0, 0] : [0]);
  expect(times(primary).filter(ms => ms >= 1000).length).toBeLessThanOrEqual(1);
  expect(times(backup).length).toBeLessThanOrEqual(mp3 ? 1 : 0);
  expect(decodes.filter(s => /^FAKE (opus|mp3) 1 /.test(s)).length).toBeLessThanOrEqual(1);
  expect(tick).toMatchObject({tick: 1, rows: 1, plays: 1, silent: tick.notLoaded});
  expect(lobby).toBeLessThanOrEqual(2000);
  expect(press - lobby).toBeLessThanOrEqual(2000);
  if (tick.format !== "-") expect(format()).toBe(tick.format);
  if (probe <= 1500) expect(tick).toMatchObject({ silent: false, format: mp3 ? "mp3" : "opus" });
  if (probe === 6000 && tick.silent) {
    expect([lobby, press]).toEqual([2000, 4000]);
    expect(tick.format).toBe("-");
    expect(times(primary)).toEqual([0, 0]);
    if (mp3) expect(format()).toBe("mp3");
  }
  sound.standUp();
});
