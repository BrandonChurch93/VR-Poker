// EXPLORATORY (B11479), NOT a permanent row: the cost of the start's own waits at worst, on the made-up clock.
// The harness is tests/livesound.start-asks.test.ts's, lines 1 to 291, copied as it stands.
// B11417/B11455. The asks of a start's own files, of the pack manifest and of a file (the three asks of B9255) in a
// guest's lobby and night with the browser's requests failing, and what the site's own word (404, 410, 403, a page
// in the file's place, a body that cannot be read, a manifest not taken, a decoder's no) does instead: the real sound (createSound), loader, player, pack reader (src/core/packs.ts) and siteFetch
// over a made-up compact site laid out by the packer's own rule (tools/pack-assets.mjs tierOf), a made-up audio
// context and one made-up clock (the night's tick) for the loader and the pack reader alike. The page's own order
// is kept: prepare({ deferLoad: true }), beginLoading + prefetch, the button, "Sit down", the night, leaving and
// coming back. Nobody here can hear: a row says what was asked, what the loader holds and which sources started.
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { canFetchLooseAudio, fetchPackedAudio, getPackManifest, prefetchDeferredPacks, resetPackCaches } from "../src/core/packs.js";
import { emptyWorld, stillInputs, type FrameInfo, type SoundEvent, type World } from "../src/core/world";
import { createSound, siteFetch } from "../src/sound/index";
import { LOAD_ASKS } from "../src/sound/loader";
import { radioAt, radioGapSeconds } from "../src/sound/radio";
import { TUNING } from "../src/sound/tuning";
import { FakeAudio, settle, type FakeSource } from "../src/sound/testing/fake-audio";
import { ctxOf, madeUpSite } from "../src/sound/testing/night";

const hz = clockNumbers(config).tickHz;
const SEED = 1987;
const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: SEED, tier: "rough", diagnostic: "none", captions: true };
const LIST = "audio/manifest.json";
const MANIFEST = "packs/manifest.json";
const INDEX = "packs/audio-index.json";
const PROBE = "audio/opus/decode-test.ogg";
const PACK = (i: number) => `packs/audio-${i}.bin`;
const BEDS = ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street"];
const PIECE = radioAt(SEED, 1, ctxOf(SEED).clock, config).pieceId as string;
const tierOf = (rel: string): number => {
  if (rel === "decode-test.ogg" || rel.startsWith("sfx/bed.")) return 0;
  if (rel.startsWith("music/")) return 5;
  if (rel.startsWith("voice/")) {
    const block = rel.slice("voice/".length).split(".")[0];
    if (rel === "voice/B12.22.ogg" || ["A1", "E1", "E2", "E3"].includes(block)) return 1;
    if (["A", "B", "C"].includes(block[0]) || ["D1", "D4", "D5", "E1", "E2", "E9"].includes(block)) return 2;
    return 4;
  }
  return rel.startsWith("sfx/") ? 3 : 4;
};
const bytesOf = (f: ArrayBuffer | string): Uint8Array => (typeof f === "string" ? new TextEncoder().encode(f) : new Uint8Array(f));

/** What the made-up browser does with a request: "abort" and "error" reject, a number is that HTTP status,
 *  "garbage" is a 200 that cannot be read, "html" is the site's own page in the file's place. */
type Fault = (file: string, attempt: number, tick: number) => "abort" | "error" | "garbage" | "html" | "rejected" | number | undefined;
/** `standalone`: a site of single files, not the storage-free build: with no word of packs in its page ("no-meta")
 *  or with the word and no pack manifest ("no-manifest"). */
interface Row { fault: Fault; lobby?: number; total: number; away?: [number, number][]; standalone?: "no-meta" | "no-manifest";
  /** Formats this made-up browser refuses to decode. */ noDecode?: string[]; /** Files the site does not have at all (in no pack, no loose copy). */ omit?: (key: string) => boolean;
  /** B11498: what happens to the page at a tick of the night, before that tick's step. */ at?: Record<number, (world: World) => void>;
  /** Called as a wait by the page's timer begins, with its length: what happens to the page DURING that wait. */ inWait?: (ms: number) => void;
  /** B11509: the row is handed the list of requests as soon as it exists, to count them during the night. */ seen?: (calls: { file: string; tick: number; what: string }[]) => void;
  /** B11524: what happens to the page at a tick of the LOBBY (counted from its first), before "Sit down". */ lobbyAt?: Record<number, () => void> }

/** The page's own going away, for a row to call at the ask it chooses: `kept` is a page the browser keeps to bring
 *  back (pagehide with persisted), not kept is the page shutting down for good. */
const page = { hide: (_kept: boolean): void => {}, show: (_persisted: boolean): void => {} };
/** B11509: the requests of the row now running, for a row to count during its night. */
const g0: { calls?: { file: string; tick: number; what: string }[] } = {};

const guest = async (o: Row) => {
  const hides: ((e: { persisted: boolean }) => void)[] = [];
  const shows: ((e: { persisted: boolean }) => void)[] = [];
  vi.stubGlobal("addEventListener", (type: string, heard: (e: { persisted: boolean }) => void) => void (type === "pagehide" ? hides.push(heard) : type === "pageshow" && shows.push(heard)));
  page.hide = (kept) => hides.forEach((heard) => heard({ persisted: kept }));
  page.show = (persisted) => shows.forEach((heard) => heard({ persisted }));
  const made = madeUpSite({ lines: ["A1.01", "A1.02", "B1.01", "D2.01"] });
  const list = JSON.parse(made.files[LIST] as string);
  list.sets.first.probe = "decode-test";
  list.sets.second.probe = "decode-test";
  const loose: Record<string, Uint8Array> = { [LIST]: new TextEncoder().encode(JSON.stringify(list)) };
  const members: { key: string; tier: number; data: Uint8Array }[] = [];
  for (const [url, file] of Object.entries(made.files)) {
    if (url === LIST) continue;
    const second = url.startsWith("audio/mp3/");
    const rel = url.replace(/^audio\/(opus|mp3)\//, "").replace(/^probe\./, "decode-test.");
    const key = `audio/${second ? "mp3" : "opus"}/${rel}`;
    if (o.omit?.(key)) continue;
    if (rel.startsWith("decode-test.") || o.standalone) loose[key] = bytesOf(file);
    members.push({ key, tier: (second ? 6 : 0) + tierOf(rel.replace(/\.mp3$/, ".ogg")), data: bytesOf(file) });
  }
  members.sort((a, b) => a.tier - b.tier || a.key.localeCompare(b.key));
  const tiers = [...new Set(members.map((m) => m.tier))];
  const bins = tiers.map((_, i) => PACK(i));
  const entries: Record<string, [number, number, number]> = {};
  const blobs = tiers.map((t, i) => {
    const group = members.filter((m) => m.tier === t);
    const out = new Uint8Array(group.reduce((n, m) => n + m.data.byteLength, 0));
    let at = 0;
    for (const m of group) {
      entries[m.key] = [i, at, m.data.byteLength];
      out.set(m.data, at);
      at += m.data.byteLength;
    }
    return out;
  });
  const index = { v: 1, packs: bins, firstLoadPacks: tiers.filter((t) => t <= 3).length, entries };
  const manifest = { v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: bins, audioIndex: INDEX,
    sizes: Object.fromEntries(bins.map((b, i) => [b, blobs[i].byteLength])) };
  let tick = 0;
  // The clock moves on a millionth of a millisecond at each reading, as a real one does between two readings.
  let readings = 0;
  vi.spyOn(performance, "now").mockImplementation(() => (tick / hz) * 1000 + ++readings * 1e-6);
  // A wait by the page's timer is a wait of the made-up clock: the tick moves on by it and the waiter goes on.
  vi.stubGlobal("setTimeout", (fn: () => void, ms = 0) => {
    tick += Math.round((ms / 1000) * hz);
    o.inWait?.(ms);
    queueMicrotask(fn);
    return 0;
  });
  if (!o.standalone) vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => (o.standalone === "no-meta" ? null : {}) });
  const calls: { file: string; cache: string; tick: number; what: string }[] = [];
  const forFile = (file: string) => calls.filter((c) => c.file === file);
  o.seen?.(calls);
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const file = url.replace(/^\.\//, "");
    const row = { file, cache: init?.cache ?? "plain", tick, what: "ok" };
    calls.push(row);
    const f = o.fault(file, forFile(file).length, tick);
    if (f !== undefined) row.what = String(f);
    if (f === "abort") throw new DOMException("The user aborted a request.", "AbortError");
    if (f === "error") throw new TypeError("Failed to fetch");
    if (typeof f === "number") return new Response("", { status: f });
    if (f === "garbage") return new Response("{ this is not", { headers: { "content-type": "application/json" } });
    // A pack manifest that reads and that the storage-free build does not take (it names no faces, no index).
    if (f === "rejected") return Response.json({ v: 1, compact: true });
    if (f === "html") return new Response("<!doctype html><title>not here</title>", { headers: { "content-type": "text/html; charset=utf-8" } });
    if (file === MANIFEST && !o.standalone) return Response.json(manifest);
    if (file === INDEX && !o.standalone) return Response.json(index);
    const at = o.standalone ? -1 : bins.indexOf(file);
    if (at >= 0) return new Response(blobs[at] as unknown as BodyInit);
    if (loose[file]) return new Response(loose[file] as unknown as BodyInit, { headers: { "content-type": file.endsWith(".json") ? "application/json" : "audio/ogg" } });
    return new Response("", { status: 404 });
  });
  const site = siteFetch({ packed: fetchPackedAudio, looseAllowed: canFetchLooseAudio, fetch: (url) => fetch(url) });
  const audio = new FakeAudio();
  for (const format of o.noDecode ?? []) audio.decodes.delete(format);
  const said: string[] = [];
  /** B11524: every ask the loader made of the site, by its file (an ask of a file no pack gave costs no request). */
  const fetches: string[] = [];
  // Which file a decoded buffer came from, by the bytes it was decoded from (so that a file decoded twice is seen).
  const urlOfBytes = new Map<ArrayBuffer, string>();
  const urlOfBuffer = new Map<unknown, string>();
  const sound = createSound(
    {
      makeAudio: () => audio,
      log: (t: string) => said.push(t),
      // The page gives the loader no clock of its own: it reads performance.now() / 1000 (src/sound/loader.ts).
      now: () => performance.now() / 1000,
      fetchBytes: async (url: string) => {
        fetches.push(url);
        const data = await site(url);
        if (data) urlOfBytes.set(data, url);
        return data;
      },
      decode: async (bytes: ArrayBuffer) => {
        const buffer = await audio.decodeAudioData(bytes);
        urlOfBuffer.set(buffer, urlOfBytes.get(bytes) ?? `?${bytes.byteLength}`);
        return buffer;
      },
    },
    { shipped: true },
  );
  // THE LOBBY, as src/main.ts orders it on the live page.
  const start = await sound.prepare({ deferLoad: true });
  const startedAt = tick;
  // One preparation in a page's life: asked for again, it is the same one, and no file of the start is asked again.
  const startAsks = calls.length;
  const again = await sound.prepare({ deferLoad: true });
  const out = { start, startedAt, again, askedAgain: calls.length - startAsks, dead: sound.mustFail(start), button: "not asked", calls, forFile, said, fetches, sound, audio, beforeSit: { sources: -1, context: "" } };
  const asks = (files: string[]) => files.map((f) => `${f.replace(/^(packs|audio)\//, "")}: ${forFile(f).map((c) => `${c.cache === "reload" ? "R" : "p"}${c.what === "ok" ? "" : "!"}@${c.tick}`).join(" ") || "-"}`).join("; ");
  if (out.dead) return { ...out, asks, states: {} as Record<string, string[]>, starts: [] as { tick: number; url: string; source: FakeSource }[], loader: null, player: null };
  sound.beginLoading();
  prefetchDeferredPacks();
  let button = "held";
  void sound.buttonReady().then(() => (button = "let go"));
  for (const from = tick, until = tick + (o.lobby ?? 0); tick < until; tick++) {
    o.lobbyAt?.[tick - from]?.();
    await settle(12);
  }
  await settle(40);
  out.button = `${button} at tick ${tick}`;
  // B11524: what the page's audio is at the end of the lobby, before the press.
  out.beforeSit = { sources: audio.starts.length, context: String((audio as unknown as { state?: string }).state) };
  const loader = sound.parts().loader as NonNullable<ReturnType<typeof sound.parts>["loader"]>;
  const ids = Object.keys(list.items as object);
  const states = () => {
    const by: Record<string, string[]> = {};
    for (const id of ids) (by[loader.fileState(id)] ??= []).push(id);
    return by;
  };
  const atButton = states();
  // "SIT DOWN", and the night.
  const base = tick;
  sound.sitDown();
  await settle();
  const player = sound.parts().player as NonNullable<ReturnType<typeof sound.parts>["player"]>;
  const ctx = ctxOf(SEED);
  const world: World = emptyWorld(config, SEED, "live");
  world.room.fan.speed = 4;
  sound.system.init(world, ctx);
  const starts: { tick: number; url: string; source: FakeSource }[] = [];
  let isAway = false;
  for (let n = 1; n <= o.total; n++) {
    tick = base + n;
    world.tick = n;
    o.at?.[n]?.(world);
    world.room.fan.angle += world.room.fan.speed / hz;
    world.room.radio = radioAt(SEED, n, ctx.clock, config);
    if (world.room.radio.pieceId === null) world.room.radioQueue.nextAt = world.room.radio.since + Math.max(1, Math.round(radioGapSeconds() * hz));
    world.talk.started = [];
    sound.system.step(world, stillInputs(n, config), n, ctx);
    audio.advance(1 / hz);
    for (const [leave, back] of o.away ?? []) {
      if (n === leave) {
        sound.standUp();
        isAway = true;
      }
      if (n === back) {
        sound.sitDown();
        await settle();
        isAway = false;
      }
    }
    const before = audio.starts.length;
    if (!isAway) sound.system.draw?.(world, { ...live, tick: n, frame: -1 });
    await settle(12);
    for (const source of audio.starts.slice(before)) starts.push({ tick: n, url: urlOfBuffer.get(source.buffer) ?? "?", source });
  }
  return { ...out, asks, atButton, states: states(), starts, loader, player };
};
type Guest = Awaited<ReturnType<typeof guest>>;
/** The file of an id in the set the start chose (the second set's when the first set's probe did not come). */
const fileOf = (g: Guest, id: string) => {
  const [dir, ext] = g.start.set === "second" ? ["mp3", "mp3"] : ["opus", "ogg"];
  return id.startsWith("radio.") ? `audio/${dir}/music/${id}.${ext}` : `audio/${dir}/sfx/${id}.1.${ext}`;
};
const startsOf = (g: Guest, id: string) => g.starts.filter((s) => s.url === fileOf(g, id));
/** The most sources of one file sounding at once: a source counts from its start until it is stopped. */
const mostAtOnce = (g: Guest, id: string) => {
  let most = 0;
  const mine = startsOf(g, id);
  mine.forEach((s, i) => {
    const running = mine.slice(0, i + 1).filter((p) => p.source.stopped === null || p === s || (p.source.stopped as number) > (s.source.started?.when ?? 0)).length;
    most = Math.max(most, running);
  });
  return most;
};
/** The longest two sources of one file sounded together, in seconds (Infinity: two that were never stopped). */
const overlap = (g: Guest, id: string) => {
  let most = 0;
  const mine = startsOf(g, id);
  mine.forEach((s, i) => {
    for (const p of mine.slice(0, i)) {
      const until = Math.min(p.source.stopped ?? Infinity, s.source.stopped ?? Infinity);
      most = Math.max(most, until - (s.source.started?.when ?? 0));
    }
  });
  return most;
};
const tell = (name: string, g: Guest) => {
  const s = g.loader?.stats();
  const beds = BEDS.map((b) => `${b.replace("bed.", "")} starts@${startsOf(g, b).map((x) => x.tick).join(",") || "-"} sounding ${startsOf(g, b).filter((x) => x.source.stopped === null).length} most ${mostAtOnce(g, b)} together ${overlap(g, b).toFixed(3)}s`).join(" | ");
  const piece = startsOf(g, PIECE);
  console.log(`${name}: start ${g.start.state}/${g.start.set} at tick ${g.startedAt} dead-lobby ${g.dead}; button ${g.button}; end ${JSON.stringify(Object.fromEntries(Object.entries(g.states).map(([k, v]) => [k, v.length])))}${g.states.failed ? ` FAILED ${g.states.failed.join(",")}` : ""}${g.states.waiting ? ` WAITING ${g.states.waiting.join(",")}` : ""}; failed ${s?.failed} failedAsks ${s?.failedAsks} missing ${s?.missing} notLoaded ${g.player?.stats().notLoaded}; BEDS ${beds}; MUSIC ${PIECE} ${g.loader?.fileState(PIECE)} starts@${piece.map((x) => `${x.tick}+${x.source.started?.offset.toFixed(2)}s`).join(",") || "-"} sounding ${piece.filter((x) => x.source.stopped === null).length} most ${mostAtOnce(g, PIECE)} together ${overlap(g, PIECE).toFixed(3)}s; unknown-buffer starts ${g.starts.filter((x) => x.url.startsWith("?")).length}; ASKS ${g.asks([LIST, PROBE, MANIFEST, INDEX, PACK(0), PACK(1), PACK(2), PACK(3), PACK(4), PACK(5)])}; said ${g.said.length}${g.said.length ? ` ${JSON.stringify(g.said.slice(0, 2))}` : ""}`);
};
/** The bars of B11417: no dead lobby, no missing music, no duplicate sound, and nothing left out for good. */
const bars = (g: Guest, returns: number) => {
  expect(g.dead, "DEAD LOBBY: the failed start").toBe(false);
  expect(g.button, "DEAD LOBBY: 'Sit down' held").toMatch(/^let go/);
  expect(g.states.failed ?? [], "left out for good").toEqual([]);
  expect(g.loader?.stats().missing).toBe(0);
  expect(g.loader?.fileState(PIECE), "MISSING MUSIC").toBe("loaded");
  expect(startsOf(g, PIECE).filter((x) => x.source.stopped === null).length, "MUSIC sounding at the end").toBe(1);
  // A duplicate: two sources of one file together for longer than the fade of standing up (the master closes over it).
  expect(overlap(g, PIECE), "DUPLICATE MUSIC").toBeLessThanOrEqual(TUNING.stopFadeSeconds);
  for (const bed of BEDS) {
    expect(startsOf(g, bed).filter((x) => x.source.stopped === null).length, `${bed} sounding at the end`).toBe(1);
    expect(overlap(g, bed), `DUPLICATE ${bed}`).toBeLessThanOrEqual(TUNING.stopFadeSeconds);
    // Once at the sitting and once at each return, or fewer where it came only after a return: never more.
    expect(startsOf(g, bed).length, `${bed} starts`).toBeGreaterThanOrEqual(1);
    expect(startsOf(g, bed).length, `${bed} starts`).toBeLessThanOrEqual(1 + returns);
  }
  expect(g.starts.filter((x) => x.url.startsWith("?")).length).toBe(0);
  // Which set plays is told, not barred: a probe that falls back to a working second set after its asks is a start.
  expect(g.start.state).toBe("ready");
  expect(g.again, "one preparation").toBe(g.start);
  expect(g.askedAgain, "one preparation").toBe(0);
  for (const file of new Set(g.calls.map((c) => c.file))) expect(g.forFile(file).length, `requests of ${file}`).toBeLessThanOrEqual(file.startsWith("packs/") ? 1 + LOAD_ASKS + 4 : LOAD_ASKS);
};
const never: Fault = () => undefined;
const always = (...files: string[]): Fault => (f) => (files.includes(f) ? "abort" : undefined);
const PROBE2 = "audio/mp3/decode-test.mp3";

afterEach(() => {
  resetPackCaches();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const VICTIMS: [string, string[]][] = [
  ["the list of sounds", [LIST]], ["the pack manifest", [MANIFEST]],
];
const AWAY: [number, number][] = [[20, 40], [200, 260]];
/** The first `n` requests of a file aborted. */
const firstN = (file: string, n: number): Fault => (f, attempt) => (f === file && attempt <= n ? "abort" : undefined);
const both = (...faults: Fault[]): Fault => (f, a, t) => faults.map((x) => x(f, a, t)).find((x) => x !== undefined);


describe("B11479 MEASURE: the start's waits at worst (prints, and holds the T5 numbers)", () => {
  const row = async (name: string, fault: Fault) => {
    const g = await guest({ fault, total: 600 });
    const n = (file: string) => g.forFile(file).map((c) => c.tick);
    console.log(`WORST ${name}: start ${g.start.state}/${g.start.set} settled at tick ${g.startedAt} (${g.startedAt / hz} s); list ${JSON.stringify(n(LIST))} probe ${JSON.stringify(n(PROBE))} probe2 ${JSON.stringify(n(PROBE2))} manifest ${JSON.stringify(n(MANIFEST))}`);
    return g;
  };
  it("no fault", async () => void (await row("no fault", () => undefined)));
  it("the list fails twice and comes; the index and both probes fail at every ask", async () => {
    await row("list 2 fails then comes; index, both probes always fail", both(firstN(LIST, 2), (f) => (f === INDEX || f === PROBE || f === PROBE2 ? "abort" : undefined)));
  });
  it("the list fails twice and comes; the index and both probes fail twice and come", async () => {
    await row("list 2 fails then comes; index always fails, probes 2 fails then come", both(firstN(LIST, 2), firstN(PROBE, 2), firstN(PROBE2, 2), (f) => (f === INDEX ? "abort" : undefined)));
  });
  it("everything of the start fails at every ask", async () => {
    await row("list, manifest, index, both probes always fail", (f) => (f === LIST || f === MANIFEST || f === INDEX || f === PROBE || f === PROBE2 ? "abort" : undefined));
  });
  it("the list always fails", async () => void (await row("list always fails", (f) => (f === LIST ? "abort" : undefined))));
  // B11491: the FAILED RESUME. A page the browser keeps (pagehide, persisted) is not let go; its asks go on. What if
  // all three asks fell around the keeping, and the site is whole when the guest is back?
  it("a kept page whose list failed its three asks: the site whole after", async () => {
    const g = await guest({ fault: (f, n) => (f === LIST && n <= 3 ? (n === 2 && page.hide(true), "abort") : undefined), total: 1800, away: [[300, 360], [900, 960]] });
    tell("RESUME kept page, the list failed 3 asks, the site whole after", g);
    const later = await g.sound.prepare({ deferLoad: true });
    console.log(`WORST resume list: start ${g.start.state} settled at tick ${g.startedAt}; prepare asked at the night's end: ${later.state}; list ${JSON.stringify(g.forFile(LIST).map((c) => c.tick))}; dead-lobby ${g.dead}`);
  });
  it("a kept page whose pack manifest failed its three asks: the site whole after", async () => {
    const g = await guest({ fault: (f, n) => (f === MANIFEST && n <= 3 ? (n === 2 && page.hide(true), "abort") : undefined), lobby: hz, total: 1800, away: [[300, 360], [900, 960]] });
    tell("RESUME kept page, the pack manifest failed 3 asks, the site whole after", g);
    console.log(`WORST resume manifest: start ${g.start.state} settled at tick ${g.startedAt}; manifest ${JSON.stringify(g.forFile(MANIFEST).map((c) => c.tick))}; dead-lobby ${g.dead}`);
  });
  // B11509: THE LATE ONE-SHOT. A cue told while its file cannot come (tick 300), the page kept (500) and brought back
  // with the site whole (600), the same cue told anew (1200). The first is not played when its file comes at last.
  it("B11509: a one-shot told while its file could not come is not started when the file comes after the pageshow; the same cue told anew is started once", async () => {
    let whole = false;
    const cue = (tick: number): SoundEvent => ({ tick, id: "cards.deal", kind: "sound", action: "play", take: 0, key: null, source: "table", at: [0, 0.8, 0], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0 });
    const g = await guest({
      fault: (f) => (f === MANIFEST && !whole ? "abort" : undefined),
      lobby: hz,
      total: 1800,
      at: {
        300: (w) => void w.sound.events.push(cue(300)),
        500: () => page.hide(true),
        600: () => { whole = true; page.show(true); page.show(true); },
        1200: (w) => void w.sound.events.push(cue(1200)),
      },
    });
    const deals = g.starts.filter((x) => x.url.includes("cards.deal")).map((x) => x.tick);
    const stats = g.player?.stats() as unknown as { late: number; notLoaded: number; lateRows: { id: string; tick: number; why: string }[]; skipped?: { id: string; tick: number; file: string }[] };
    const mine = (rows: { id: string; tick: number }[] | undefined) => (rows ?? []).filter((r) => r.id === "cards.deal");
    console.log(`ONESHOT manifest asks ${JSON.stringify(g.forFile(MANIFEST).map((c) => `${c.what}@${c.tick}`))}; cards.deal file at the end ${g.loader?.fileState("cards.deal")}; cards.deal sources started at ticks ${JSON.stringify(deals)}; player late ${stats.late} notLoaded ${stats.notLoaded}; its late rows ${JSON.stringify(mine(stats.lateRows))}; its skipped rows ${JSON.stringify(mine(stats.skipped))}`);
    // On every tree: the cue of tick 300 is never started late, whatever came after.
    expect(deals.filter((t) => t > 300 + 60 && t < 1200)).toEqual([]);
    expect(deals.filter((t) => t >= 1200).length).toBeLessThanOrEqual(1);
  });
  // B11509, NOT BUILT (adverse row): files the loader gave up BEFORE the pageshow. Every audio pack fails until the
  // page is brought back (600); the site is whole after; a cue of a given-up file is told at 1200. Prints what is.
  it("B11509 adverse: the audio packs failed every ask until the page was kept and brought back; a cue of a given-up file told after", async () => {
    let whole = false;
    const cue = (tick: number): SoundEvent => ({ tick, id: "cards.deal", kind: "sound", action: "play", take: 0, key: null, source: "table", at: [0, 0.8, 0], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0 });
    const shown = { asks: 0 };
    const g = await guest({
      fault: (f) => (f.startsWith("packs/audio-") && f.endsWith(".bin") && !whole ? "abort" : undefined),
      lobby: hz,
      total: 1800,
      at: {
        500: () => page.hide(true),
        600: () => { whole = true; const n = g0.calls?.length ?? 0; page.show(true); page.show(true); shown.asks = (g0.calls?.length ?? 0) - n; },
        1200: (w) => void w.sound.events.push(cue(1200)),
      },
      seen: (calls) => void (g0.calls = calls),
    });
    const packs = g.calls.filter((c) => c.file.startsWith("packs/audio-") && c.file.endsWith(".bin"));
    const base = g.startedAt;
    const afterShow = packs.filter((c) => whole && c.what === "ok");
    const deals = g.starts.filter((x) => x.url.includes("cards.deal")).map((x) => x.tick);
    console.log(`ADVERSE given-up files: pack asks ${packs.length} (failed ${packs.filter((c) => c.what !== "ok").length}, come ${afterShow.length}), the last at clock tick ${Math.max(-1, ...packs.map((c) => c.tick))} (the night began near ${base}); asks made by the two pageshows ${shown.asks}; at the end loaded ${(g.states.loaded ?? []).length}, failed ${(g.states.failed ?? []).length}, waiting ${(g.states.waiting ?? []).length}; cards.deal file ${g.loader?.fileState("cards.deal")}; cards.deal sources started at ticks ${JSON.stringify(deals)}`);
    // On every tree: the pageshow asks nothing itself.
    expect(shown.asks).toBe(0);
  });
  // B11498, NOT BUILT (adverse rows for the proposal): the sound's own list after a pageshow. Prints what is.
  for (const [name, what] of [["thrown", "abort"], ["404", 404]] as [string, "abort" | number][]) {
    it(`B11498 proposal: the list of sounds ${name} at every ask, the page kept and brought back, prepare() asked again`, async () => {
      const g = await guest({ fault: (f) => (f === LIST ? what : undefined), total: 60 });
      const before = g.forFile(LIST).length;
      page.hide(true);
      page.show(true);
      const again = await g.sound.prepare({ deferLoad: true });
      const audio = g.audio as unknown as { state?: string; starts: unknown[] };
      console.log(`PROPOSAL list ${name}: start ${g.start.state}, dead-lobby ${g.dead}; list asks before the pageshow ${before}, after prepare() asked again ${g.forFile(LIST).length}; prepare() again: ${again.state}, the same answer ${again === g.start}; audio context ${audio.state}, sources started ${audio.starts.length}`);
    });
  }
  // B11498 (trial): the same failure, the page kept at night tick 500 and brought back at 600 (pageshow, persisted).
  it("B11498: the pack manifest failed every ask of the start; the page is kept and brought back at tick 600, the site whole", async () => {
    const before: { asks: number; sources: number; state: string } = { asks: 0, sources: 0, state: "" };
    const after: typeof before = { asks: 0, sources: 0, state: "" };
    const ref: { g?: { calls: unknown[]; audio: { starts: unknown[]; state?: string } } } = {};
    const calls: unknown[] = [];
    const g = await guest({
      fault: (f, n, t) => (calls.push(f), f === MANIFEST && t < 60 ? "abort" : undefined),
      lobby: hz,
      total: 1800,
      at: { 500: () => page.hide(true), 600: () => { before.asks = calls.length; page.show(true); page.show(true); after.asks = calls.length; } },
    });
    void ref;
    void before.sources;
    void after.sources;
    tell("PAGESHOW kept page brought back at 600 after the pack manifest failed", g);
    const m = g.forFile(MANIFEST).map((c) => `${c.what}@${c.tick}`);
    const firstStartAfter = g.starts.filter((x) => x.tick >= g.startedAt + 600).map((x) => `${x.url.replace(/^audio\/(opus|mp3)\//, "")}@${x.tick}`);
    console.log(`PAGESHOW manifest asks ${JSON.stringify(m)}; asks made by the two pageshows themselves ${after.asks - before.asks}; loaded at the end ${(g.states.loaded ?? []).length}, failed ${(g.states.failed ?? []).length}, waiting ${(g.states.waiting ?? []).length}; sources started from the pageshow's tick on ${JSON.stringify(firstStartAfter)}`);
  });
});

// B11524 (trial; the shop wire builder's own scratch rows). THE RADIO'S PIECE LOST FOR THE NIGHT. Every audio pack
// fails while the line is down; the radio's first piece is wanted at once, is asked LOAD_ASKS times in a few
// seconds and is given up ("failed": never asked again, B9255). The line comes back; the page is kept (pagehide,
// persisted) and brought back (pageshow, persisted). The rows say what a bring-back may and may not do.
describe("B11524: a file given up while the line was down, and the page kept and brought back", () => {
  const packFile = (f: string) => f.startsWith("packs/audio-") && f.endsWith(".bin");
  const cue = (tick: number): SoundEvent => ({ tick, id: "cards.deal", kind: "sound", action: "play", take: 0, key: null, source: "table", at: [0, 0.8, 0], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0 });
  /** How many times the loader asked for this id's file (three failed asks are one budget, LOAD_ASKS). */
  const asksOf = (g: Guest, id: string) => g.fetches.filter((url) => url.includes(id)).length;
  const shown = { asks: 0 };
  /** A pageshow that counts the requests made while it is told. */
  const show = (persisted: boolean) => {
    const n = g0.calls?.length ?? 0;
    page.show(persisted);
    shown.asks += (g0.calls?.length ?? 0) - n;
  };
  /** The night: the packs fail until `wholeAt` (never, when null). */
  const down = async (o: { wholeAt: number | null; at?: Record<number, (w: World) => void>; omit?: (key: string) => boolean; cues?: number[]; packsWhole?: boolean; total?: number; lobby?: number; lobbyAt?: Record<number, () => void>; wholeInLobby?: number }) => {
    // Each night is a page of its own: what the last one kept of the site is cleared.
    resetPackCaches();
    let whole = o.packsWhole === true;
    shown.asks = 0;
    const at: Record<number, (w: World) => void> = {};
    const add = (n: number, f: (w: World) => void) => {
      const was = at[n];
      at[n] = (w) => (was?.(w), f(w));
    };
    if (o.wholeAt !== null) add(o.wholeAt, () => void (whole = true));
    for (const [n, f] of Object.entries(o.at ?? {})) add(Number(n), f);
    for (const n of o.cues ?? []) add(n, (w) => void w.sound.events.push(cue(n)));
    const lobbyAt: Record<number, () => void> = { ...o.lobbyAt };
    if (o.wholeInLobby !== undefined) {
      const then = lobbyAt[o.wholeInLobby];
      lobbyAt[o.wholeInLobby] = () => ((whole = true), then?.());
    }
    const g = await guest({ fault: (f) => (packFile(f) && !whole ? "abort" : undefined), lobby: o.lobby ?? hz, lobbyAt, total: o.total ?? 1800, at, omit: o.omit, seen: (calls) => void (g0.calls = calls) });
    const packs = g.calls.filter((c) => packFile(c.file));
    console.log(`B11524 ${expect.getState().currentTestName?.split(" > ").pop()?.slice(0, 60)}: ${PIECE} ${g.loader?.fileState(PIECE)}, asked ${asksOf(g, PIECE)} time(s), started at ${JSON.stringify(startsOf(g, PIECE).map((x) => x.tick))}; pack asks ${packs.length} (failed ${packs.filter((c) => c.what !== "ok").length}), the last at ${Math.max(-1, ...packs.map((c) => c.tick))}; requests in all ${g.calls.length}; asks made by the pageshows ${shown.asks}; end ${JSON.stringify(Object.fromEntries(Object.entries(g.states).map(([k, v]) => [k, v.length])))}; failedAsks ${g.loader?.stats().failedAsks}`);
    return g;
  };
  const kept = { 500: () => page.hide(true), 600: () => (show(true), show(true)) };

  it("THE MEND, brief trouble: the line down until 600, the page kept and brought back at 600: the radio's piece is asked again, comes and sounds once", async () => {
    const g = await down({ wholeAt: 600, at: kept });
    expect(shown.asks, "a pageshow asks nothing itself").toBe(0);
    expect(g.loader?.fileState(PIECE)).toBe("loaded");
    expect(startsOf(g, PIECE).filter((x) => x.source.stopped === null).length).toBe(1);
    expect(mostAtOnce(g, PIECE)).toBe(1);
    expect(g.loader?.stats().failed).toBe(0);
    expect(asksOf(g, PIECE)).toBe(LOAD_ASKS + 1);
  });
  it("no bring-back: the same trouble and no pageshow: the piece stays given up, three asks and no more (B9255)", async () => {
    const g = await down({ wholeAt: 600 });
    expect(g.loader?.fileState(PIECE)).toBe("failed");
    expect(asksOf(g, PIECE)).toBe(LOAD_ASKS);
    expect(startsOf(g, PIECE).map((x) => x.tick)).toEqual([]);
  });
  it("unpersisted: a pageshow that is no bringing back gives no fresh budget", async () => {
    const g = await down({ wholeAt: 600, at: { 600: () => (show(false), show(false)) } });
    expect(shown.asks).toBe(0);
    expect(g.loader?.fileState(PIECE)).toBe("failed");
    expect(asksOf(g, PIECE)).toBe(LOAD_ASKS);
  });
  it("destroyed: a page that went for good (pagehide, not persisted) is given nothing by a pageshow told after, and asks no more", async () => {
    const g = await down({ wholeAt: 600, at: { 500: () => page.hide(false), 600: () => (show(true), show(true)) } });
    expect(shown.asks).toBe(0);
    expect(g.loader?.fileState(PIECE)).toBe("failed");
    expect(asksOf(g, PIECE)).toBe(LOAD_ASKS);
    expect(startsOf(g, PIECE).map((x) => x.tick)).toEqual([]);
  });
  it("back to back, the line still down: two pageshows give one fresh budget (three asks more, not six), and a third pageshow later one more", async () => {
    const two = await down({ wholeAt: null, at: kept });
    expect(shown.asks).toBe(0);
    expect(two.loader?.fileState(PIECE)).toBe("failed");
    expect(asksOf(two, PIECE)).toBe(2 * LOAD_ASKS);
    const three = await down({ wholeAt: null, at: { ...kept, 1200: () => show(true) } });
    expect(shown.asks).toBe(0);
    expect(asksOf(three, PIECE)).toBe(3 * LOAD_ASKS);
    expect(three.loader?.fileState(PIECE)).toBe("failed");
  });
  it("in flight: a pageshow while the piece's asks are still on their way (tick 90) gives it no second budget", async () => {
    const g = await down({ wholeAt: null, at: { 90: () => (show(true), show(true)) } });
    expect(shown.asks).toBe(0);
    expect(g.loader?.fileState(PIECE)).toBe("failed");
    expect(asksOf(g, PIECE)).toBe(LOAD_ASKS);
  });
  it("permanent absence: the piece is in no pack of a whole site; a bring-back makes not one request more than a night with none, and nothing of it sounds", async () => {
    const omit = (key: string) => key.includes(PIECE);
    const none = await down({ wholeAt: null, packsWhole: true, omit });
    const back = await down({ wholeAt: null, packsWhole: true, omit, at: kept });
    expect(shown.asks).toBe(0);
    expect(back.calls.map((c) => `${c.file} ${c.what}`)).toEqual(none.calls.map((c) => `${c.file} ${c.what}`));
    expect(back.loader?.fileState(PIECE)).not.toBe("loaded");
    expect(startsOf(back, PIECE).map((x) => x.tick)).toEqual([]);
    console.log(`B11524 permanent absence: asks of the loader that cost no request: ${asksOf(none, PIECE)} with no pageshow, ${asksOf(back, PIECE)} with; failedAsks ${none.loader?.stats().failedAsks} and ${back.loader?.stats().failedAsks}`);
  });
  it("a late one-shot: a cue told while the line was down (300) is not started when its file comes after the bring-back; told anew (1200) it starts once", async () => {
    const g = await down({ wholeAt: 600, at: kept, cues: [300, 1200] });
    const deals = g.starts.filter((x) => x.url.includes("cards.deal")).map((x) => x.tick);
    console.log(`B11524 late one-shot: cards.deal ${g.loader?.fileState("cards.deal")}, started at ${JSON.stringify(deals)}`);
    expect(deals.filter((t) => t > 300 + 60 && t < 1200)).toEqual([]);
    expect(deals.filter((t) => t >= 1200)).toEqual([1200]);
  });
  it("the lobby: the line down for the lobby's first 9 s, the page kept and brought back there: nothing sounds and the context is not resumed before the press; the night after has its beds and its piece", async () => {
    const g = await down({ wholeAt: null, lobby: 600, wholeInLobby: 540, lobbyAt: { 500: () => page.hide(true), 540: () => (show(true), show(true)) } });
    console.log(`B11524 lobby: before the press ${JSON.stringify(g.beforeSit)}; button ${g.button}; BEDS started ${JSON.stringify(BEDS.map((b) => startsOf(g, b).length))}`);
    expect(shown.asks).toBe(0);
    expect(g.beforeSit).toEqual({ sources: 0, context: "suspended" });
    expect(g.loader?.stats().failed).toBe(0);
    expect(BEDS.map((b) => mostAtOnce(g, b))).toEqual(BEDS.map(() => 1));
    expect(mostAtOnce(g, PIECE)).toBe(1);
  });
  it("a success is never let go: a whole site, the page kept and brought back: not one request more than a night with none", async () => {
    const none = await down({ wholeAt: null, packsWhole: true });
    const back = await down({ wholeAt: null, packsWhole: true, at: kept });
    expect(shown.asks).toBe(0);
    expect(back.calls.map((c) => `${c.file} ${c.what}@${c.tick}`)).toEqual(none.calls.map((c) => `${c.file} ${c.what}@${c.tick}`));
    expect(startsOf(back, PIECE).map((x) => x.tick)).toEqual(startsOf(none, PIECE).map((x) => x.tick));
  });
});
