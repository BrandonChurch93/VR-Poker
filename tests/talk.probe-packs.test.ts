// B12801, B12818 (talk_builder, a trial over S5, not landed): a site whose sound is in packs only (the storage-free
// build, or a list of packs that says "compact") and whose list of packs, or list of what is in the packs, is not
// in hand. Both probe files ARE on the site as files of their own, as the build leaves them (tools/build.mjs).
// The start must not answer "ready" on the loose probe there: no pack can be asked for and no other loose file is
// on the site. Where a PACK did not come and the lists are in hand, the loose probe stands in as before; a site
// with its files loose (no packs named, or packs that are an extra) is as before.
//
// REAL: src/sound/index.ts, the loader, src/core/packs.ts, the list of sounds (public/audio/manifest.json).
// MADE UP: the site (fed byte by byte), the audio, the browser's frames, the clocks. Nothing waits on a real clock.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as soundModule from "../src/sound/index";
import { createSound } from "../src/sound/index";
import { FakeAudio, fakeFile } from "../src/sound/testing/fake-audio";
import * as packsModule from "../src/core/packs";
import { getFacesPack, resetPackCaches } from "../src/core/packs";

const { getWatchedAudioTransfers, getWatchedListTransfers } = packsModule as unknown as { getWatchedAudioTransfers?: () => number; getWatchedListTransfers?: () => number };
const { getListWaits } = soundModule as unknown as { getListWaits?: () => number };
/** The trial's number, as src/sound/index.ts holds it (the same as S1's). */
const STALL = 30;
const LIST = "audio/manifest.json";
const MAN = "packs/manifest.json";
const IDX = "packs/audio-index.json";
const P1 = "packs/audio-0.bin";
const P2 = "packs/audio-8.bin";
const NAMES: Record<string, string> = { [LIST]: "sounds", [MAN]: "packs", [IDX]: "index", [P1]: "first", [P2]: "second" };
const text = (o: unknown) => new TextEncoder().encode(typeof o === "string" ? o : JSON.stringify(o));
const BYTES: Record<string, Uint8Array> = { [P1]: new Uint8Array(fakeFile("opus", 0.25)), [P2]: new Uint8Array(fakeFile("mp3", 0.25)) };
BYTES[LIST] = text(readFileSync("public/audio/manifest.json", "utf8"));
BYTES[MAN] = text({ v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: [P1, P2], audioIndex: IDX, sizes: {} });
BYTES[IDX] = text({ v: 1, packs: [P1, P2], firstLoadPacks: 1, entries: { "audio/opus/decode-test.ogg": [0, 0, BYTES[P1].length], "audio/mp3/decode-test.mp3": [1, 0, BYTES[P2].length] } });

/** How the site answers one ask. The last of a file's list is for every ask after it; none given is "ok". */
type How = "ok" | "404" | "500" | "refused" | "no head" | "head only" | "half" | "throws" | "locked" | "one piece";
interface Sent {
  file: string; signal: boolean; cache?: RequestCache; stopped: boolean; over: boolean; said: string; at: number;
  head(): void; bytes(n: number): void; whole(): void; drop(): void;
}
const flush = () => new Promise<void>((go) => setImmediate(go));

const PROBE = "audio/opus/decode-test.ogg";
const PROBE2 = "audio/mp3/decode-test.mp3";
const FACES = "packs/face.json";
const GOOD = { ...BYTES };
const host = (how: Partial<Record<string, How[]>> = {}, o: { embedded: boolean; meta?: boolean; bytes?: Record<string, Uint8Array> } = { embedded: true }) => {
  for (const k of Object.keys(BYTES)) delete BYTES[k];
  Object.assign(BYTES, GOOD, { [PROBE]: GOOD[P1], [PROBE2]: GOOD[P2], [FACES]: text({ v: 1, index: { rows: {} }, rows: {}, sidecars: {} }) }, o.bytes ?? {});
  vi.stubGlobal("__VR_POKER_EMBEDDED__", o.embedded);
  vi.stubGlobal("document", { querySelector: () => (o.meta === false ? null : {}) });
  const heard: Record<string, ((e: { persisted?: boolean }) => void) | undefined> = {};
  vi.stubGlobal("addEventListener", (type: string, fn: (e: { persisted?: boolean }) => void) => { heard[type] = fn; });
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const perf = { ms: 1000 };
  vi.spyOn(performance, "now").mockImplementation(() => perf.ms);
  const clock = { now: 0 };
  let queue: (() => void)[] = [];
  let given = 0;
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => { queue.push(f); return queue.length; });
  vi.stubGlobal("cancelAnimationFrame", () => { queue = []; });
  const sent: Sent[] = [];
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const file = String(url).replace(/^\.\//, "");
    const all = BYTES[file];
    if (!all) return Promise.resolve(new Response("", { status: 404 }));
    const list = how[file] ?? [];
    const way: How = list[Math.min(sent.filter((x) => x.file === file).length, list.length - 1)] ?? "ok";
    const plain = (said: string): Sent => ({ file, signal: init?.signal != null, cache: init?.cache, stopped: false, over: true, said, at: clock.now, head: () => {}, bytes: () => {}, whole: () => {}, drop: () => {} });
    // The fetch itself throws, before any promise is made.
    if (way === "throws") { sent.push(plain("threw")); throw new TypeError("fetch threw"); }
    // An answer whose body cannot be read piece by piece: its reader cannot be taken.
    if (way === "locked") { sent.push(plain("locked")); return Promise.resolve({ ok: true, status: 200, headers: new Headers(), body: { getReader: () => { throw new TypeError("locked"); } } } as unknown as Response); }
    // An answer the browser gives in ONE PIECE (no body to read on its way), and that never comes.
    if (way === "one piece") { const s = plain("one piece, never"); s.over = false; sent.push(s); const never = () => new Promise<never>(() => undefined); return Promise.resolve({ ok: true, status: 200, headers: new Headers(), body: null, json: never, arrayBuffer: never } as unknown as Response); }
    return new Promise<Response>((answer, refuse) => {
      let body!: ReadableStreamDefaultController<Uint8Array>;
      // A body let go of by its reader (no signal was given) closes the request, as the browser does.
      const stream = new ReadableStream<Uint8Array>({ start: (c) => { body = c; }, cancel: () => { if (s.over) return; s.over = true; s.stopped = true; s.said = "let go"; } });
      let at = 0;
      let headed = false;
      const s: Sent = {
        file, signal: init?.signal != null, cache: init?.cache, stopped: false, over: false, said: "open", at: clock.now,
        head: () => { if (!s.over && !headed) { headed = true; answer(new Response(stream)); } },
        bytes: (n) => { s.head(); if (s.over) return; body.enqueue(all.slice(at, at + n)); at += n; if (at >= all.length) { s.over = true; s.said = "whole"; body.close(); } },
        whole: () => s.bytes(all.length),
        drop: () => { if (s.over) return; s.over = true; s.said = "dropped"; if (headed) body.error(new TypeError("network error")); else refuse(new TypeError("Failed to fetch")); },
      };
      init?.signal?.addEventListener("abort", () => {
        if (s.over) return;
        s.over = true;
        s.stopped = true;
        s.said = "stopped";
        const why = new DOMException("The operation was aborted.", "AbortError");
        if (headed) body.error(why); else refuse(why);
      });
      sent.push(s);
      if (way === "ok") s.whole();
      else if (way === "404" || way === "500") { s.over = true; s.said = way; answer(new Response("", { status: Number(way) })); }
      else if (way === "refused") s.drop();
      else if (way === "head only") s.head();
      else if (way === "half") s.bytes(Math.floor(all.length / 2));
    });
  });
  const said: string[] = [];
  const sound = createSound({ makeAudio: () => new FakeAudio(), now: () => clock.now, log: (t: string) => { said.push(t); } }, { shipped: true });
  let start: { state: string; set: string | null; reason?: string } | null = null;
  let answeredAt: number | null = null;
  void sound.prepare({ deferLoad: true }).then((s: { state: string; set: string | null; reason?: string }) => { start = s; answeredAt = clock.now; });
  /** The browser's frames for this many seconds. A hidden page gets none: only the time passes. */
  const frames = async (seconds: number, o: { hidden?: boolean; each?: () => void; until?: () => boolean } = {}) => {
    const from = clock.now;
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      clock.now += 1 / 60;
      perf.ms += 1000 / 60;
      vi.advanceTimersByTime(1000 / 60);
      if (!o.hidden) { const q = queue; queue = []; for (const f of q) { given++; f(); } }
      o.each?.();
      await flush();
      if (o.until?.()) break;
    }
    await flush();
    return clock.now - from;
  };
  const started = () => start !== null;
  const see = () => {
    const s = start as { state: string; set: string | null; reason?: string } | null;
    return {
      state: s?.state ?? "not yet", set: s?.set ?? null, mustFail: sound.mustFail(), at: answeredAt === null ? null : Math.round(answeredAt * 100) / 100,
      why: (s?.reason ?? "").replace(/:.*$/s, "").slice(0, 110),
      asks: sent.map((x) => `${NAMES[x.file] ?? x.file}${x.cache ? " again" : ""}${x.signal ? "*" : ""}: ${x.said}`).join(", "),
      open: sent.filter((x) => !x.over).length, counted: getListWaits?.() ?? -1, watched: getWatchedAudioTransfers?.() ?? -1, lists: getWatchedListTransfers?.() ?? -1, framesWaiting: queue.length,
    };
  };
  return { sent, frames, see, clock, said, sound, started, given: () => given,
    of: (file: string) => sent.filter((s) => s.file === file),
    shut: () => heard.pagehide?.({ persisted: false }), keep: () => heard.pagehide?.({ persisted: true }), show: () => heard.pageshow?.({ persisted: true }) };
};
const loose = async (work: () => Promise<void>) => {
  const seen: unknown[] = [];
  const on = (e: unknown) => { seen.push(e); };
  process.on("unhandledRejection", on);
  try { await work(); for (let i = 0; i < 4; i++) await flush(); } finally { process.off("unhandledRejection", on); }
  return seen.length;
};
const FILES: [string, string][] = [["the list of packs", MAN], ["the list of what is in the packs", IDX]];

afterEach(() => { resetPackCaches(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const COMPACT = JSON.parse(new TextDecoder().decode(GOOD[MAN])) as Record<string, unknown>;
const INDEX = JSON.parse(new TextDecoder().decode(GOOD[IDX])) as Record<string, unknown>;
/** Asks of a sound file as a file of its own, the two probes apart. */
const looseSounds = (h: ReturnType<typeof host>) => h.sent.filter((x) => x.file.startsWith("audio/") && x.file !== LIST && x.file !== PROBE && x.file !== PROBE2).length;
const packsAsked = (h: ReturnType<typeof host>) => h.of(P1).length + h.of(P2).length;
const run = async (how: Partial<Record<string, How[]>>, o: Parameters<typeof host>[1]) => {
  const h = host(how, o);
  await h.frames(400, { until: h.started });
  const s = h.see();
  // What comes after the answer: nothing more may be asked, counted or left with the browser's frames.
  const asksThen = h.sent.length;
  await h.frames(120);
  return { h, s, more: h.sent.length - asksThen, end: h.see() };
};
const failed = (r: Awaited<ReturnType<typeof run>>) => ({
  state: r.s.state, mustFail: r.s.mustFail, sat: r.h.sound.sitDown(), packs: packsAsked(r.h), looseSounds: looseSounds(r.h),
  more: r.more, open: r.end.open, counted: r.end.counted, watched: r.end.watched, frames: r.end.framesWaiting,
});
const FAILED = { state: "nothing-shipped", mustFail: true, sat: false, packs: 0, looseSounds: 0, more: 0, open: 0, counted: 0, watched: 0, frames: 0 };

describe("a site in packs only, both loose probes on it: a list that is not in hand is a failed start, never a night with no sound file", () => {
  const lists: [string, Partial<Record<string, How[]>>, Record<string, Uint8Array>?][] = [
    ["the list of packs refused at every ask", { [MAN]: ["refused"] }],
    ["the list of packs answered 500 at every ask", { [MAN]: ["500"] }],
    ["the list of packs answered 404", { [MAN]: ["404"] }],
    ["the list of packs is not JSON", {}, { [MAN]: text("<html>") }],
    ["the list of packs is of a kind the build does not take", {}, { [MAN]: text({ ...COMPACT, v: 2 }) }],
    ["the list of packs names no list of what is in them", {}, { [MAN]: text({ ...COMPACT, audioIndex: undefined }) }],
    ["the list of what is in the packs refused at every ask", { [IDX]: ["refused"] }],
    ["the list of what is in the packs answered 404", { [IDX]: ["404"] }],
    ["the list of what is in the packs is not JSON", {}, { [IDX]: text("not json") }],
    ["the list of what is in the packs names other packs than the list of packs", {}, { [IDX]: text({ ...INDEX, packs: [P1, "packs/other.bin"] }) }],
    ["the list of what is in the packs is cut short (a size that is not the one named)", {}, { [MAN]: text({ ...COMPACT, sizes: { [IDX]: GOOD[IDX].length + 1 } }) }],
  ];
  for (const [name, how, bytes] of lists) {
    it(`the storage-free build: ${name}`, async () => {
      const r = await run(how, { embedded: true, bytes });
      expect(failed(r)).toEqual(FAILED);
      expect(r.s.at).toBeLessThan(10);
      // Bounded: each probe is asked for LOAD_ASKS times and no more, and never as a loose file.
      expect(r.h.of(PROBE).length + r.h.of(PROBE2).length).toBe(0);
      expect(r.h.sent.length).toBeLessThanOrEqual(8);
    });
  }
  for (const [name, how, bytes] of lists.slice(6)) {
    it(`a list of packs that says "compact", on a page not built storage-free: ${name}`, async () => {
      const r = await run(how, { embedded: false, bytes });
      expect(failed(r)).toEqual(FAILED);
      expect(r.h.of(PROBE).length + r.h.of(PROBE2).length).toBe(0);
    });
  }
  it("the failed start says so in plain words, and a new start on a site that mended is ready from the pack", async () => {
    const r = await run({ [IDX]: ["refused"] }, { embedded: true });
    expect(failed(r)).toEqual(FAILED);
    expect(r.s.why).toContain("no probe file of either set came");
    resetPackCaches();
    vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals();
    const again = await run({}, { embedded: true });
    expect({ state: again.s.state, set: again.s.set, mustFail: again.s.mustFail, loose: again.h.of(PROBE).length, pack: again.h.of(P1).length }).toEqual({ state: "ready", set: "first", mustFail: false, loose: 0, pack: 1 });
  });
});

describe("what stays as it was", () => {
  for (const embedded of [true, false]) {
    const page = embedded ? "the storage-free build" : "a compact list on a page not built storage-free";
    it(`${page}, all well: ready from the pack, the loose probe never asked for`, async () => {
      const r = await run({}, { embedded });
      expect({ state: r.s.state, set: r.s.set, at: r.s.at, loose: r.h.of(PROBE).length, pack: r.h.of(P1).length }).toEqual({ state: "ready", set: "first", at: 0.02, loose: 0, pack: 1 });
    });
    it(`${page}, the lists in hand and the first PACK refused: the loose probe stands in, ready with the first set`, async () => {
      const r = await run({ [P1]: ["refused"] }, { embedded });
      expect({ state: r.s.state, set: r.s.set, mustFail: r.s.mustFail, loose: r.h.of(PROBE).length, pack: r.h.of(P1).length }).toEqual({ state: "ready", set: "first", mustFail: false, loose: 1, pack: 2 });
    });
    it(`${page}, the lists in hand and the first PACK standing still at every ask: stopped twice, then the loose probe stands in`, async () => {
      const r = await run({ [P1]: ["head only"] }, { embedded });
      expect({ state: r.s.state, set: r.s.set, at: r.s.at, loose: r.h.of(PROBE).length, pack: r.h.of(P1).map((x) => x.said) }).toEqual({ state: "ready", set: "first", at: 60.08, loose: 1, pack: ["stopped", "stopped"] });
    });
  }
  it("packs that are an extra beside the loose files (a list that does not say compact), the list of what is in them refused: ready by the loose probe, loose files allowed", async () => {
    const r = await run({ [IDX]: ["refused"] }, { embedded: false, bytes: { [MAN]: text({ ...COMPACT, compact: false }) } });
    expect({ state: r.s.state, set: r.s.set, mustFail: r.s.mustFail, loose: r.h.of(PROBE).length }).toEqual({ state: "ready", set: "first", mustFail: false, loose: 1 });
    expect(await packsModule.canFetchLooseAudio("audio/opus/voice/E1.01.ogg")).toBe(true);
  });
  for (const way of ["refused", "404"] as How[]) {
    it(`a page not built storage-free whose list of packs is ${way}: its files are loose, ready by the loose probe`, async () => {
      const r = await run({ [MAN]: [way] }, { embedded: false });
      expect({ state: r.s.state, set: r.s.set, mustFail: r.s.mustFail, loose: r.h.of(PROBE).length, index: r.h.of(IDX).length }).toEqual({ state: "ready", set: "first", mustFail: false, loose: 1, index: 0 });
      expect(await packsModule.canFetchLooseAudio("audio/opus/voice/E1.01.ogg")).toBe(true);
    });
  }
  it("a page that names no packs at all: no list of packs is asked for, ready by the loose probe", async () => {
    const r = await run({}, { embedded: false, meta: false });
    expect({ state: r.s.state, set: r.s.set, loose: r.h.of(PROBE).length, lists: r.h.of(MAN).length + r.h.of(IDX).length, packs: packsAsked(r.h) }).toEqual({ state: "ready", set: "first", loose: 1, lists: 0, packs: 0 });
  });
  it("the first set's probe does not decode and the lists are in hand: the second set from its pack, as before", async () => {
    const r = await run({}, { embedded: true, bytes: { [P1]: new Uint8Array([1, 2, 3, 4]), [IDX]: text({ ...INDEX, entries: { [PROBE]: [0, 0, 4], [PROBE2]: [1, 0, GOOD[P2].length] } }) } });
    expect({ state: r.s.state, set: r.s.set }).toEqual({ state: "ready", set: "second" });
  });
});

describe("the faces read the same list of packs: the sound's failed start asks for it no more often and takes nothing from them", () => {
  it("the list of what is in the packs refused: the faces' first file still comes, the list of packs asked once", async () => {
    const r = await run({ [IDX]: ["refused"] }, { embedded: true });
    expect(failed(r)).toEqual(FAILED);
    expect(await getFacesPack("./")).not.toBeNull();
    expect(r.h.of(MAN).length).toBe(1);
    expect(r.h.of(FACES).length).toBe(1);
  });
  it("the list of packs refused at every ask: asked as often as its own rule says and no more, the faces get none, no face file asked for", async () => {
    const r = await run({ [MAN]: ["refused"] }, { embedded: true });
    expect(failed(r)).toEqual(FAILED);
    expect(await getFacesPack("./")).toBeNull();
    expect(r.h.of(MAN).length).toBe(3);
    expect(r.h.of(FACES).length).toBe(0);
  });
  it("the faces asked first, then the sound, all well: one ask of the list of packs for both", async () => {
    const h = host({}, { embedded: true });
    expect(await getFacesPack("./")).not.toBeNull();
    await h.frames(5, { until: h.started });
    expect({ state: h.see().state, man: h.of(MAN).length }).toEqual({ state: "ready", man: 1 });
  });
});
