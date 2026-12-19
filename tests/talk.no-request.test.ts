// B13032 (talk_builder, a trial over S9, not landed). A file's ask of its pack that makes NO request (the pack
// was refused a moment before, and its wait of 1 s or 4 s in src/core/packs.ts is not over) was counted against
// the file like a failed request: of three asks a file has, some were spent on nothing. The trial: such an ask is
// told apart (core/packs.ts says so, read only) and is not counted, three times a file at the most.
//
// REAL: src/sound/index.ts, the loader, the player, src/core/packs.ts. MADE UP: the site (the made-up night's
// files, laid in packs here, as in tests/talk.bed-wake.test.ts), the audio, the frames, the clocks, the rows.
// Nothing waits on a real clock. Nobody here can hear: "started" is a made-up source told to start.
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { fetchPackedAudio, resetPackCaches, watchPageShutdown } from "../src/core/packs";
import { emptyWorld, type SoundEvent, type World } from "../src/core/world";
import { createSound } from "../src/sound/index";
import { createLoader, LOAD_ASKS } from "../src/sound/loader";
import { FakeAudio, settle, type FakeBuffer } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";

const hz = clockNumbers(config).tickHz;
const BEDS = ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street"];
const MAN = "packs/manifest.json";
const IDX = "packs/audio-index.json";
/** The packs of the made-up site: each set's probe alone, the beds and the fan's ticks together (as the stage's
 *  first pack holds them), two plain sounds apart, the rest. */
const PROBE1 = "packs/probe-1.bin", BEDS1 = "packs/beds-1.bin", APART1 = "packs/apart-1.bin", REST1 = "packs/rest-1.bin", PROBE2 = "packs/probe-2.bin", REST2 = "packs/rest-2.bin";
const packOf = (name: string): string => {
  if (name.startsWith("audio/mp3/")) return name.includes("/probe.") ? PROBE2 : REST2;
  if (name.includes("/probe.")) return PROBE1;
  if (/\/sfx\/(bed\.|fan\.tick\.)/.test(name)) return BEDS1;
  if (/\/sfx\/(cards\.deal|money\.push)\./.test(name)) return APART1;
  return REST1;
};
type How = "ok" | "404" | "hold";
interface Sent { file: string; at: number; said: string; over: boolean; whole(): void }
const flush = () => new Promise<void>((go) => setImmediate(go));
const text = (o: unknown) => new TextEncoder().encode(JSON.stringify(o));

const host = async (how: Partial<Record<string, How[]>>, o: { spoil?: string[] } = {}) => {
  const site = madeUpSite({ music: [] });
  const packs = [PROBE1, BEDS1, APART1, REST1, PROBE2, REST2];
  const parts: Record<string, Uint8Array[]> = {};
  const sizes: Record<string, number> = {};
  const entries: Record<string, [number, number, number]> = {};
  for (const [name, bytes] of Object.entries(site.files)) {
    if (typeof bytes === "string") continue;
    const pack = packOf(name);
    // A file that will not decode: the same length, not a sound.
    const body = o.spoil?.some((id) => name.includes(`/sfx/${id}.`)) ? new Uint8Array(bytes.byteLength).fill(120) : new Uint8Array(bytes);
    entries[name] = [packs.indexOf(pack), sizes[pack] ?? 0, body.length];
    (parts[pack] ??= []).push(body);
    sizes[pack] = (sizes[pack] ?? 0) + body.length;
  }
  const BYTES: Record<string, Uint8Array> = { "audio/manifest.json": new TextEncoder().encode(site.files["audio/manifest.json"] as string) };
  for (const pack of packs) { const all = new Uint8Array(sizes[pack]); let at = 0; for (const p of parts[pack]) { all.set(p, at); at += p.length; } BYTES[pack] = all; }
  BYTES[MAN] = text({ v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: packs, audioIndex: IDX, sizes: {} });
  BYTES[IDX] = text({ v: 1, packs, firstLoadPacks: 4, entries });

  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  const heard: Record<string, ((e: { persisted?: boolean }) => void) | undefined> = {};
  vi.stubGlobal("addEventListener", (type: string, fn: (e: { persisted?: boolean }) => void) => { heard[type] = fn; });
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const perf = { ms: 1000 };
  vi.spyOn(performance, "now").mockImplementation(() => perf.ms);
  const clock = { now: 0 };
  let queue: (() => void)[] = [];
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => { queue.push(f); return queue.length; });
  vi.stubGlobal("cancelAnimationFrame", () => { queue = []; });
  const sent: Sent[] = [];
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const file = String(url).replace(/^\.\//, "");
    const all = BYTES[file];
    const ways = how[file] ?? [];
    const way: How = ways[Math.min(sent.filter((x) => x.file === file).length, ways.length - 1)] ?? "ok";
    if (!all || way === "404") { sent.push({ file, at: clock.now, said: "404", over: true, whole: () => {} }); return Promise.resolve(new Response("", { status: 404 })); }
    return new Promise<Response>((answer, refuse) => {
      const s: Sent = { file, at: clock.now, said: "open", over: false, whole: () => { if (s.over) return; s.over = true; s.said = "whole"; answer(new Response(all as unknown as BodyInit)); } };
      init?.signal?.addEventListener("abort", () => { if (s.over) return; s.over = true; s.said = "stopped"; refuse(new DOMException("The operation was aborted.", "AbortError")); });
      sent.push(s);
      if (way === "ok") s.whole();
    });
  });
  const said: string[] = [];
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, now: () => clock.now, log: (t: string) => { said.push(t); } }, { shipped: true });
  let start: { state: string; set: string | null } | null = null;
  void sound.prepare().then((s: { state: string; set: string | null }) => { start = s; });
  let world: World | null = null;
  const frames = async (seconds: number, until?: () => boolean) => {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      clock.now += 1 / 60;
      perf.ms += 1000 / 60;
      audio.advance(1 / 60);
      vi.advanceTimersByTime(1000 / 60);
      const q = queue; queue = []; for (const f of q) f();
      const player = sound.parts().player;
      if (world && player) { world.tick = Math.round(clock.now * hz); player.sync(world); }
      await flush();
      if (until?.()) break;
    }
    await flush();
  };
  const loader = () => sound.parts().loader as NonNullable<ReturnType<typeof sound.parts>["loader"]>;
  const add = (row: Partial<SoundEvent> & { id: string }) => void (world as World).sound.events.push({ action: "play", kind: "sound", at: null, source: "room", gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, tick: (world as World).tick + 1, ...row });
  /** The start, then the seat one second after it; the four beds' rows and one plain sound of the beds' pack (a fan's tick) are read then. */
  const seat = async () => {
    await frames(60, () => start !== null);
    await frames(1);
    const sat = sound.sitDown();
    world = emptyWorld(config, 1987, "live");
    world.tick = Math.round(clock.now * hz);
    for (const id of BEDS) add({ id, loop: true, key: `the bed ${id}` });
    add({ id: "fan.tick" });
    return sat;
  };
  const startsOf = (seconds: number) => audio.starts.filter((s) => Math.abs((s.buffer as FakeBuffer).duration - seconds) < 1e-6).length;
  const see = () => ({
    start: (start as { state: string; set: string | null } | null)?.state ?? "not yet", set: (start as { set: string | null } | null)?.set ?? null,
    beds: BEDS.map((id) => loader().fileState(id, 0)), bedPack: sent.filter((s) => s.file === BEDS1).map((s) => `${Math.round(s.at * 100) / 100} ${s.said}`),
    apartPack: sent.filter((s) => s.file === APART1).length, deal: loader().fileState("cards.deal", 0), tick: loader().fileState("fan.tick", 0),
    bedsStarted: startsOf(8), ticksStarted: startsOf(0.4), failed: loader().stats().failed,
    without: said.filter((t) => /asked \d+ times: the game goes on without/.test(t)).map((t) => t.replace(/^.*without /, "")), undecoded: said.filter((t) => /does not decode/.test(t)).length,
    requests: sent.length,
  });
  return { sent, frames, seat, see, sound, said, of: (file: string) => sent.filter((s) => s.file === file), shut: () => heard.pagehide?.({ persisted: false }) };
};

afterEach(() => {
  resetPackCaches();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const FIVE: How[] = ["404", "404", "404", "404", "404", "ok"];

describe("B13032: an ask of a pack that made no request is not counted against a file", () => {
  const drive = async (how: How[], seconds: number) => {
    const h = await host({ [BEDS1]: how });
    const rows: string[] = [];
    let asks = 0, reqs = 0, free = 0;
    const look = (tag: string) => {
      const l = h.sound.parts().loader;
      const a = l ? l.stats().failedAsks : 0;
      const r = h.of(BEDS1).length;
      if (a === asks && r === reqs) return;
      // An ask was counted and no request of the pack was made since the last look.
      if (a > asks && r === reqs) free += a - asks;
      rows.push(`${tag} asks ${a} requests ${r}`);
      asks = a; reqs = r;
    };
    for (let i = 0; i < 90 && h.see().start === "not yet"; i++) { await h.frames(1 / 60); look(`start+${i}`); }
    expect(await h.seat()).toBe(true);
    look("seat");
    for (let i = 0; i < seconds * 60; i++) { await h.frames(1 / 60); look(`${Math.round((i + 1) / 0.6) / 100}`); }
    return { h, rows, free, at: h.see() };
  };

  it("five times refused, whole at the sixth request: no ask is counted that made no request; the beds are loaded and started once", async () => {
    const d = await drive(FIVE, 40);
    console.log("B13032 five " + JSON.stringify({ rows: d.rows, free: d.free, beds: d.at.beds, bedPack: d.at.bedPack, without: d.at.without, started: d.at.bedsStarted }));
    expect(d.free).toBe(0);
    expect(d.at.beds).toEqual(["loaded", "loaded", "loaded", "loaded"]);
    expect(d.at.bedsStarted).toBe(4);
    expect(d.at.bedPack.filter((r) => r.endsWith("404")).length).toBe(5);
  });

  it("the pack never comes: no ask is counted that made no request, every bed is given up all the same, and the asking ends", async () => {
    const d = await drive(["404"], 180);
    const n = d.at.requests;
    await d.h.frames(240);
    const end = d.h.see();
    console.log("B13032 never " + JSON.stringify({ rows: d.rows, free: d.free, beds: d.at.beds, bedPack: d.at.bedPack, requests: n, endRequests: end.requests }));
    expect(d.free).toBe(0);
    expect(d.at.beds).toEqual(["failed", "failed", "failed", "failed"]);
    expect([...d.at.without].sort()).toEqual([...BEDS].sort());
    expect(d.at.bedsStarted).toBe(0);
    expect(end.requests).toBe(n);
    expect(end.bedPack).toEqual(d.at.bedPack);
  });
});

describe("B13056: \"no request was made\" is told to the ask it is true of, not kept by the file's name", () => {
  const U = "./audio/opus/sfx/a.ogg", PACK = "packs/audio-0.bin";
  /** src/core/packs.ts alone, on a made-up site of one pack that is refused (404) at every request, or held open. */
  const tiny = (o: { hold?: boolean } = {}) => {
    vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
    vi.stubGlobal("document", { querySelector: () => ({}) });
    const heard: Record<string, ((e: { persisted?: boolean }) => void) | undefined> = {};
    vi.stubGlobal("addEventListener", (type: string, fn: (e: { persisted?: boolean }) => void) => { heard[type] = fn; });
    const perf = { ms: 1000 };
    vi.spyOn(performance, "now").mockImplementation(() => perf.ms);
    const BYTES: Record<string, Uint8Array> = {
      [MAN]: text({ v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: [PACK], audioIndex: IDX, sizes: {} }),
      [IDX]: text({ v: 1, packs: [PACK], firstLoadPacks: 1, entries: { "audio/opus/sfx/a.ogg": [0, 0, 4], "audio/opus/sfx/b.ogg": [0, 4, 4] } }),
    };
    const count = { pack: 0 };
    const open: (() => void)[] = [];
    vi.stubGlobal("fetch", (url: string) => {
      const file = String(url).replace(/^\.\//, "");
      if (file === PACK) {
        count.pack++;
        if (o.hold) return new Promise<Response>((answer) => { open.push(() => answer(new Response("", { status: 404 }))); });
        return Promise.resolve(new Response("", { status: 404 }));
      }
      const b = BYTES[file];
      return Promise.resolve(b ? new Response(b as unknown as BodyInit) : new Response("", { status: 404 }));
    });
    watchPageShutdown();
    const ask = async (hops = 0) => {
      const told: { noRequest?: boolean } = {};
      const before = count.pack;
      const got = await fetchPackedAudio(U, told);
      const made = count.pack - before;
      // What reads the answer stands some turns behind the ask (src/sound/index.ts does).
      for (let i = 0; i < hops; i++) await Promise.resolve();
      return { got: got !== null, made, said: told.noRequest === true };
    };
    return { ask, perf, count, open, shut: () => heard.pagehide?.({ persisted: false }) };
  };

  it("one file, two askers: the second asks again the moment the pack fails; the first, which made a request, is not told that it made none", async () => {
    const t = tiny();
    // The first ask: the request and its one repeat at once. An ask inside the pack's wait: no request, and told so.
    const a = await t.ask();
    const b = await t.ask();
    t.perf.ms += 1100;
    const c = await t.ask();
    expect([a.made, a.said, b.made, b.said, c.made, c.said]).toEqual([2, false, 0, true, 1, false]);
    const scan: string[] = [];
    for (let hops = 0; hops <= 12; hops++) {
      t.perf.ms += 4100;
      const d = t.ask(hops);
      const e = fetchPackedAudio(U).then(() => { const told: { noRequest?: boolean } = {}; return fetchPackedAudio(U, told).then(() => told.noRequest === true); });
      const r = await d;
      scan.push(`${hops}: ${r.made} request, told ${r.said}; the second asker told ${await e}`);
      expect([r.made, r.said], `read ${hops} turns behind`).toEqual([1, false]);
    }
    console.log("B13056 two askers " + JSON.stringify(scan));
  });

  it("the pack caches are cleared: nothing told before is carried over; an ask on its way then is not told that it made no request", async () => {
    const t = tiny();
    await t.ask();
    expect((await t.ask()).said).toBe(true);
    resetPackCaches();
    // The wait went with the caches: the next ask makes its requests, and is not told otherwise.
    const after = await t.ask();
    expect([after.made, after.said]).toEqual([2, false]);
    // An ask whose request is on its way when the caches are cleared: null, and not told "no request".
    resetPackCaches();
    const h = tiny({ hold: true });
    const told: { noRequest?: boolean } = {};
    const onItsWay = fetchPackedAudio(U, told);
    for (let i = 0; i < 20 && h.count.pack === 0; i++) await new Promise<void>((go) => setImmediate(go));
    expect(h.count.pack).toBe(1);
    resetPackCaches();
    for (const answer of h.open.splice(0)) answer();
    expect(await onItsWay).toBeNull();
    expect(told.noRequest === true).toBe(false);
  });

  it("the page shut down for good inside the pack's wait: the ask makes no request and is NOT told so (it is counted as any failed ask)", async () => {
    const t = tiny();
    await t.ask();
    t.shut();
    const shut = await t.ask();
    expect([shut.got, shut.made, shut.said]).toEqual([false, 0, false]);
    t.perf.ms += 60000;
    const later = await t.ask();
    expect([later.got, later.made, later.said]).toEqual([false, 0, false]);
  });
});
