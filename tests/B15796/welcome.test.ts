// B15796 #2. Original A-E comparisons plus hard first-tick and transport checks.
// A stub serves all bytes; never pass fetch through.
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
import * as packIO from "../../src/core/packs";
import { TUNING } from "../../src/sound/tuning";

const first = "E1.01";
const prefix = ["A1.01","A1.02","A1.06","A1.10","A1.11","B12.22",first,"E3.02","E3.04","E3.07"];
const sets = {
  first: { dir: "opus", ext: "ogg", mime: "audio/ogg", probe: "decode-test" },
  second: { dir: "mp3", ext: "mp3", mime: "audio/mpeg", probe: "decode-test" },
};
// Tag E1.01 uniquely as the 1-second file. Manifest order, not slice order,
// controls the queue. The original five use exactly their original bytes.
function group(order: string[]) {
  const ids = [first, ...order.filter(id => id !== first)];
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
  return { items: Object.fromEntries(order.map(id => [id, items[id]])), ids, bins, entries, packs, op, primary, alt, backup };
}
const catalog = "packs/index.json";
const unrelated = "packs/independent.bin";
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
  { arm: "Q ten opening keys", up: 1000, probe: 6000, mp3: true },
  { arm: "S slow successful loser", up: 1000, probe: 1800, mp3: true },
  { arm: "F retry still down", up: Infinity, probe: 1800, mp3: true },
];

async function site({arm, up, probe, mp3}: typeof arms[number], order: string[]) {
  const family = group(order);
  const {items, bins, entries, packs, primary, alt, backup} = family;
  if (arm === "global") {
    const bytes = new Uint8Array(fakeFile("opus", 3));
    entries["audio/opus/voice/test.other.ogg"] = [packs.length, 0, bytes.length];
    bins.set(unrelated, bytes);
    packs.push(unrelated);
    items["test.other"] = {kind: "sound", pieces: [{file: "voice/test.other", seconds: 3, loop: null, lufs: -23}]};
  }
  vi.useFakeTimers({ now: 0, toFake: ["Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  vi.spyOn(performance, "now").mockImplementation(() => Date.now());
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => setTimeout(f, 16));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
  const requests: {file: string; ms: number; status: number}[] = [];
  const unexpected: string[] = [];
  const separate = vi.spyOn(packIO, "hasSeparateAudioPack");
  const slices = vi.spyOn(packIO, "fetchPackedAudio");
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
    const status = (file === primary && Date.now() < up) || (file === backup && arm.startsWith("warm ")) ||
      (file === unrelated && Date.now() < 1000) ? 503 : 200;
    requests.push({ file, ms: Date.now(), status });
    if (file === primary && Date.now() >= 1000 && (arm.startsWith("S ") || arm === "reset during" || arm === "joined"))
      await new Promise<void>(r => setTimeout(r, 2800));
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
  return {...family, requests, unexpected, separate, slices, decode, sound, start, loader};
}

it.each(arms)("first greeting, $arm", async ({arm, up, probe, mp3}) => {
  const {ids, op, primary, alt, backup, requests, unexpected, separate, slices, decode, sound, start, loader} =
    await site({arm, up, probe, mp3}, arm.startsWith("Q ") ? prefix : [first, "E1.02"]);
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
  let idle = false;
  void loader.idle().then(() => { idle = true; });
  await vi.advanceTimersByTimeAsync(999);
  mark("before-due");
  await vi.advanceTimersByTimeAsync(3002);
  mark("after-bounds");
  const idleAt4001 = idle;
  await vi.advanceTimersByTimeAsync(2000);
  mark("settled");
  await warm;
  const tick = await result;
  const times = (file: string) => requests.filter(r => r.file === file).map(r => r.ms);
  const decodes = decode.mock.calls.map(([data]) => new TextDecoder().decode(data));
  const recovery = separate.mock.calls.map(([url]) => url.split("/").pop());
  const firstAsks = slices.mock.calls.filter(([url]) => url.endsWith("/voice/E1.01.ogg")).map(([, notice]) => notice);
  const wanted = [...new Set(wants.mock.calls.flatMap(([keys]) => keys))];
  console.log(JSON.stringify({arm, recovery, firstAsks, wanted, idleAt4001, idle, final: format(), stats: loader.stats()}));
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
  const label = arm[0];
  const primaryTimes = label === "D" ? [0] : label === "B" ? [0,0] : [0,0,label === "E" ? 1100 : 1600];
  const codec = "BSF".includes(label) ? "mp3" : "opus";
  expect(times(primary)).toEqual(primaryTimes);
  expect(requests.filter(r => r.file === primary).map(r => r.status)).toEqual(primaryTimes.map(t => t < up ? 503 : 200));
  expect(times(backup)).toEqual(mp3 ? [probe] : []);
  expect(tick).toEqual({tick: 1, rows: 1, plays: 1, notLoaded: false, silent: false, format: codec});
  expect(format()).toBe(codec);
  expect(decodes.filter(s => /^FAKE (opus|mp3) 1 /.test(s))).toEqual(["FAKE " + codec + " 1 1"]);
  expect(wanted).toEqual(up ? [first] : []);
  expect(idleAt4001).toBe(!"ACQS".includes(label));
  expect(idle).toBe(true);
  const expectedSeat: Record<string, number> = {A:1605,B:1500,C:1605,D:0,E:1105,Q:1605,S:1800,F:1800};
  expect([lobby, press]).toEqual([expectedSeat[label], expectedSeat[label]]);
  if (label === "Q") {
    expect(TUNING.loaderParallel).toBe(4);
    expect(recovery).toEqual(prefix.map(id => id + ".ogg"));
    expect(recovery.indexOf(first + ".ogg")).toBeGreaterThanOrEqual(TUNING.loaderParallel);
    expect(firstAsks).toHaveLength(2);
    expect(firstAsks[0]).toMatchObject({ noRequest: true, retryAtMs: 1000 });
    expect(slices.mock.calls.filter(([url]) => url.endsWith("/voice/E1.01.mp3"))).toHaveLength(0);
    expect(prefix.map(id => loader.fileState(id))).toEqual(prefix.map(() => "loaded"));
  }
  sound.standUp();
});

// Single-key transport controls, NOT additional seat polling. Without a
// prefetch or siblings the initial pair belongs to this key unambiguously.
it.each(["reset before", "reset during", "joined", "wrong key", "cap"])("packed control %s", async arm => {
  const reset = arm.startsWith("reset");
  const cap = arm === "cap";
  const wrong = arm === "wrong key";
  const {sound, loader, decode, op, alt, primary, backup, requests, unexpected, slices} =
    await site({arm, up: cap ? Infinity : 1000, probe: cap ? 1800 : 6000, mp3: !cap}, [first]);
  const times = (file: string) => requests.filter(r => r.file === file).map(r => r.ms);
  const to = async (ms: number) => vi.advanceTimersByTimeAsync(ms - Date.now());
  const info = () => slices.mock.calls.filter(([url]) => url.endsWith("/voice/E1.01.ogg")).map(([,notice]) => notice);
  sound.beginLoading();
  await to(1599);
  await sound.buttonReady();
  expect(info()).toEqual([{retryAtMs: 1000}]);
  expect(times(primary)).toEqual([0,0]);
  let idle = false, answered = false;
  void loader.idle().then(() => { idle = true; });
  const original = loader.demand(first);
  void original.then(() => { answered = true; });
  if (arm === "reset before") resetPackCaches();
  await to(1600);
  expect(times(primary)).toEqual([0,0]);
  if (wrong) {
    loader.want(["E1.02"]);
    await loader.demand(first, 1);
  } else {
    // A joined demand alone must work. The repeated requests in this one
    // synchronous burst must all see the same, still-unanswered promise.
    const joined = loader.demand(first);
    if (arm !== "reset before") {
      expect(joined).toBe(original);
      expect(loader.demand(first)).toBe(original);
    }
    if (arm !== "joined") loader.want([first]);
  }
  await to(1601);
  expect(asked()).toEqual([false, false]);
  function asked() { return [answered, idle]; }
  expect(times(primary)).toEqual(wrong || arm === "reset before" ? [0,0] : [0,0,1600]);
  if (arm === "reset during") {
    resetPackCaches();
    loader.want([first]);
    await loader.demand(first);
  }
  await to(4401);
  const at4401 = asked();
  if (arm === "joined") {
    expect(at4401).toEqual([true,false]);
    expect(loader.fileState(first)).toBe("loaded");
  }
  if (reset || wrong) expect(at4401).toEqual([false,false]);
  if (cap) {
    expect(loader.stats().failedAsks).toBe(2);
    await to(5799);
    loader.want([first]);
    await to(5800);
    expect(times(primary)).toEqual([0,0,1600]);
    loader.want([first]);
    await to(5801);
    expect(loader.fileState(first)).toBe("failed");
    expect(loader.stats().failedAsks).toBe(3);
    await to(11000);
    loader.want([first]);
    await loader.demand(first);
  } else await to(6001);
  const decodes = decode.mock.calls.map(([data]) => new TextDecoder().decode(data));
  const state = loader.fileState(first);
  console.log(JSON.stringify({arm, requests, asks: info(), decodes, state, at4401, answered, idle,
    failedAsks: loader.stats().failedAsks, unexpected}));
  expect(asked()).toEqual([true,true]);
  expect(unexpected).toEqual([]);
  expect(times(op)).toEqual([0]);
  expect(times(alt)).toEqual([0]);
  expect(times(primary)).toEqual(cap ? [0,0,1600,5800] : wrong || arm === "reset before" ? [0,0] : [0,0,1600]);
  expect(times(backup)).toEqual(wrong ? [6000] : []);
  expect(decodes.filter(x => /^FAKE (opus|mp3) 1 /.test(x))).toEqual(
    reset || cap ? [] : [wrong ? "FAKE mp3 1 1" : "FAKE opus 1 1"]);
  if (reset) expect(decodes).toEqual(["FAKE opus 0.25 1"]);
  expect(state).toBe(reset ? "waiting" : cap ? "failed" : "loaded");
  expect(loader.stats().failedAsks).toBe(cap ? 3 : arm === "joined" ? 1 : 0);
  sound.standUp();
});

it.each(["warm primary", "warm both"])("voice ask accounting: %s", async arm => {
  const both = arm === "warm both";
  const {sound, loader, requests, unexpected, primary, backup, alt, slices} =
    await site({arm, up: 1000, probe: 100, mp3: true}, [first]);
  await prefetchDeferredPacks("./", "first-night", "first");
  if (both) await packIO.fetchPackedAudio("audio/mp3/voice/E1.01.mp3");
  const before = slices.mock.calls.length;
  sound.beginLoading();
  await vi.advanceTimersByTimeAsync(101);
  const notices = slices.mock.calls.slice(before).filter(([url]) => url.includes("/voice/")).map(([,info]) => info);
  const times = (file: string) => requests.filter(r => r.file === file).map(r => r.ms);
  console.log(JSON.stringify({arm, requests, notices, unexpected, stats: loader.stats()}));
  expect(unexpected).toEqual([]);
  expect(times(primary)).toEqual([0,0]);
  expect(times(alt)).toEqual([0]);
  expect(times(backup)).toEqual(both ? [0,0] : [100,100]);
  expect(notices).toEqual([{noRequest:true, retryAtMs:1000}, both ? {noRequest:true, retryAtMs:1000} : {retryAtMs:1100}]);
  expect(loader.stats().failedAsks).toBe(both ? 0 : 1);
  expect(loader.fileState(first)).toBe("waiting");
  sound.standUp();
});

it("holds a different pack retry after a failed primary while the alternate is pending", async () => {
  const arm = "global";
  const {sound, loader, primary, backup, requests, unexpected} =
    await site({arm, up: Infinity, probe: 6000, mp3: true}, [first]);
  const times = (file: string) => requests.filter(r => r.file === file).map(r => r.ms);
  sound.beginLoading();
  await vi.advanceTimersByTimeAsync(1600);
  expect(times(unrelated)).toEqual([0,0]);
  const joined = loader.demand(first);
  await vi.advanceTimersByTimeAsync(3999);
  loader.want(["test.other"]);
  await vi.advanceTimersByTimeAsync(1);
  expect(times(primary)).toEqual([0,0,1600]);
  expect(times(unrelated)).toEqual([0,0]);
  loader.want(["test.other"]);
  await vi.advanceTimersByTimeAsync(401);
  console.log(JSON.stringify({arm, requests, unexpected, stats: loader.stats()}));
  expect(unexpected).toEqual([]);
  expect(times(unrelated)).toEqual([0,0,5600]);
  expect(times(backup)).toEqual([6000]);
  expect(loader.fileState("test.other")).toBe("loaded");
  expect((loader.buffer(first) as FakeBuffer)?.format).toBe("mp3");
  await joined;
  sound.standUp();
});
