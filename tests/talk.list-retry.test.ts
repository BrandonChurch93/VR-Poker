// B12851 (talk_builder, a trial over S8, not landed). After a start that ended on a list of the packs that stood
// still: what "Retry" then does at the same addresses, and that the mark of a list that stood still is one start's
// own. "Retry" is location.reload() (src/ui/page/page.ts, read): a new document, with new modules and nothing
// kept. The two other ways a new start can come on a page are held here too: the packs cleared, and nothing
// cleared. Both loose probe files are on the site in every case, and the site is in packs only (storage-free).
//
// REAL: src/sound/index.ts, the loader, src/core/packs.ts, the list of sounds (public/audio/manifest.json).
// MADE UP: the site (fed byte by byte), the audio, the browser's frames, the clocks. Nothing waits on a real clock.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as soundModule from "../src/sound/index";
import { siteFetch } from "../src/sound/index";
import { PackedAudioUnavailable } from "../src/sound/loader";
import { FakeAudio, fakeFile } from "../src/sound/testing/fake-audio";
import * as packsModule from "../src/core/packs";
import { resetPackCaches } from "../src/core/packs";

/** The modules of one document. A Retry is a new document (location.reload): new modules, nothing kept. */
interface Doc { sound: typeof soundModule; packs: typeof packsModule }
const HERE: Doc = { sound: soundModule, packs: packsModule };
const newDocument = async (): Promise<Doc> => {
  vi.resetModules();
  return { sound: await import("../src/sound/index"), packs: await import("../src/core/packs") };
};
/** The trial's own, read so that an older tree answers -1 and does not break the file. */
const stoodStill = (d: Doc): number => Number((d.packs as unknown as { packListStoodStill?: () => number | boolean }).packListStoodStill?.() ?? -1);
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
  file: string; signal: boolean; cache?: RequestCache; stopped: boolean; over: boolean; said: string; at: number; /** When its body was let go of by the reader. */ ended?: number;
  head(): void; bytes(n: number): void; whole(): void; drop(): void;
}
const flush = () => new Promise<void>((go) => setImmediate(go));

const PROBE = "audio/opus/decode-test.ogg";
const PROBE2 = "audio/mp3/decode-test.mp3";
const FACES = "packs/face.json";
const GOOD = { ...BYTES };
const host = (how: Partial<Record<string, How[]>> = {}, o: { embedded: boolean; meta?: boolean; bytes?: Record<string, Uint8Array>; doc?: Doc; perf?: { ms: number }; clock?: { now: number }; also?: (d: Doc) => void } = { embedded: true }) => {
  const doc = o.doc ?? HERE;
  const { getWatchedAudioTransfers, getWatchedListTransfers } = doc.packs as unknown as { getWatchedAudioTransfers?: () => number; getWatchedListTransfers?: () => number };
  const { getListWaits } = doc.sound as unknown as { getListWaits?: () => number };
  for (const k of Object.keys(BYTES)) delete BYTES[k];
  Object.assign(BYTES, GOOD, { [PROBE]: GOOD[P1], [PROBE2]: GOOD[P2], [FACES]: text({ v: 1, index: { rows: {} }, rows: {}, sidecars: {} }) }, o.bytes ?? {});
  vi.stubGlobal("__VR_POKER_EMBEDDED__", o.embedded);
  vi.stubGlobal("document", { querySelector: () => (o.meta === false ? null : {}) });
  const heard: Record<string, ((e: { persisted?: boolean }) => void) | undefined> = {};
  vi.stubGlobal("addEventListener", (type: string, fn: (e: { persisted?: boolean }) => void) => { heard[type] = fn; });
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const perf = o.perf ?? { ms: 1000 };
  vi.spyOn(performance, "now").mockImplementation(() => perf.ms);
  const clock = o.clock ?? { now: 0 };
  const born = clock.now;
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
      const stream = new ReadableStream<Uint8Array>({ start: (c) => { body = c; }, cancel: () => { if (s.over) return; s.over = true; s.stopped = true; s.said = "let go"; s.ended = clock.now; } });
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
  const sound = doc.sound.createSound({ makeAudio: () => new FakeAudio(), now: () => clock.now, log: (t: string) => { said.push(t); } }, { shipped: true });
  let start: { state: string; set: string | null; reason?: string } | null = null;
  let answeredAt: number | null = null;
  void sound.prepare({ deferLoad: true }).then((s: { state: string; set: string | null; reason?: string }) => { start = s; answeredAt = clock.now - born; });
  // Other callers of the same lists, at the same moment as the sound's start.
  o.also?.(doc);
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
  return { sent, frames, see, clock, perf, said, sound, started, given: () => given,
    of: (file: string) => sent.filter((s) => s.file === file),
    shut: () => heard.pagehide?.({ persisted: false }), keep: () => heard.pagehide?.({ persisted: true }), show: () => heard.pageshow?.({ persisted: true }) };
};
const FILES: [string, string][] = [["the list of packs", MAN], ["the list of what is in the packs", IDX]];


afterEach(() => {
  resetPackCaches();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

type H = ReturnType<typeof host>;
const r2 = (n: number | null | undefined) => (n == null ? null : Math.round(n * 100) / 100);
/** Two other callers of the lists at the moment of the start: the faces, and the packs asked for ahead. */
const others = (d: Doc) => { void d.packs.getFacesPack(); void d.packs.prefetchDeferredPacks(); };
/** A body that comes slowly and whole: a quarter of it every 25 s, to every ask of it that is open. */
const slowly = (h: H, file: string) => {
  let next = h.clock.now + 25;
  return () => {
    if (h.clock.now < next) return;
    next += 25;
    for (const s of h.of(file)) if (!s.over) s.bytes(Math.ceil(BYTES[file].length / 4));
  };
};
const row = (h: H) => {
  const s = h.see();
  return {
    state: s.state, set: s.set, at: s.at, sat: h.sound.sitDown(), packs: h.of(MAN).length, index: h.of(IDX).length, first: h.of(P1).length, looseProbes: h.of(PROBE).length + h.of(PROBE2).length,
    letGo: [...h.of(MAN), ...h.of(IDX)].filter((x) => x.ended !== undefined).length, open: s.open, counted: s.counted, lists: s.lists,
  };
};
/** The first visit: the list stands still at every ask, with the two other callers there. Ended at the failed start. */
const endedOnStillList = async (file: string) => {
  const h = host({ [file]: ["head only"] }, { embedded: true, also: others });
  await h.frames(400, { until: h.started });
  const end = h.see();
  const seen = row(h);
  expect({ state: seen.state, at: seen.at, sat: seen.sat, asked: h.of(file).length, letGo: seen.letGo, looseProbes: seen.looseProbes, open: seen.open, why: end.why, count: stoodStill(HERE) })
    .toEqual({ state: "nothing-shipped", at: 60.08, sat: false, asked: 2, letGo: 2, looseProbes: 0, open: 0, why: "no probe file of either set came (asked 3 times)", count: 2 });
  // No new word reached the page's log.
  expect(h.said.filter((t) => /stood still|listAsks|listsOver/.test(t))).toEqual([]);
  return h;
};

describe("B12851: Retry after a start ended by a list of the packs that stood still, the same addresses", () => {
  for (const [name, file] of FILES) {
    it(`${name}: Retry (a new document), three callers at once, the body slow but whole: one ask of each list, never let go of, ready from the pack`, async () => {
      const first = await endedOnStillList(file);
      const doc = await newDocument();
      const h = host({ [file]: ["head only"] }, { embedded: true, doc, also: others });
      await h.frames(400, { until: h.started, each: slowly(h, file) });
      await h.frames(30);
      const seen = row(h);
      doc.packs.resetPackCaches();
      console.log(`B12851 retry new document ${NAMES[file]} ` + JSON.stringify(seen));
      expect(seen).toEqual({ state: "ready", set: "first", at: seen.at, sat: true, packs: 1, index: 1, first: 1, looseProbes: 0, letGo: 0, open: 0, counted: 0, lists: 0 });
      expect(seen.at!).toBeGreaterThan(99.9);
      expect(seen.at!).toBeLessThan(100.2);
      expect(first.sent.filter((x) => !x.over).length).toBe(0);
    });

    it(`${name}: the same page, the packs CLEARED, a new start with the two other callers and the slow body: its own one ask of each list, ready from the pack`, async () => {
      const first = await endedOnStillList(file);
      resetPackCaches();
      const h = host({ [file]: ["head only"] }, { embedded: true, perf: first.perf, clock: first.clock, also: others });
      await h.frames(400, { until: h.started, each: slowly(h, file) });
      await h.frames(30);
      const seen = row(h);
      console.log(`B12851 cleared, new start ${NAMES[file]} ` + JSON.stringify(seen));
      expect(seen).toEqual({ state: "ready", set: "first", at: seen.at, sat: true, packs: 1, index: 1, first: 1, looseProbes: 0, letGo: 0, open: 0, counted: 0, lists: 0 });
      expect(seen.at!).toBeGreaterThan(99.9);
      expect(seen.at!).toBeLessThan(100.2);
    });

    it(`${name}: the same page, NOTHING cleared, a new start at once: what stood still before is not its own; it asks as a start does (its wait, then the list once more), the body slow but whole: ready from the pack`, async () => {
      const first = await endedOnStillList(file);
      const startedAt = first.clock.now;
      const h = host({ [file]: ["head only"] }, { embedded: true, perf: first.perf, clock: first.clock });
      await h.frames(400, { until: h.started, each: slowly(h, file) });
      await h.frames(30);
      const seen = row(h);
      console.log(`B12851 nothing cleared, new start ${NAMES[file]} ` + JSON.stringify({ ...seen, listAskedAfter: r2(h.of(file)[0].at - startedAt) }));
      expect({ state: seen.state, set: seen.set, sat: seen.sat, asked: h.of(file).length, first: seen.first, looseProbes: seen.looseProbes, letGo: seen.letGo, open: seen.open, counted: seen.counted, lists: seen.lists })
        .toEqual({ state: "ready", set: "first", sat: true, asked: 1, first: 1, looseProbes: 0, letGo: 0, open: 0, counted: 0, lists: 0 });
      // Not ended at once: the list is asked for after the start's own wait (4 s), and its last piece comes at 100 s.
      const askedAfter = h.of(file)[0].at - startedAt;
      expect(askedAfter).toBeGreaterThan(3.9);
      expect(askedAfter).toBeLessThan(4.2);
      expect(seen.at!).toBeGreaterThan(99.9);
      expect(seen.at!).toBeLessThan(100.2);
    });

    it(`${name}: the same page, nothing cleared, and the list stands still AGAIN in the new start: let go of in THIS start, which ends on it with no further ask; the count on the private error is the real one, 3`, async () => {
      const first = await endedOnStillList(file);
      const h = host({ [file]: ["head only"] }, { embedded: true, perf: first.perf, clock: first.clock });
      await h.frames(400, { until: h.started });
      const sentThen = h.sent.length;
      await h.frames(120);
      const seen = row(h);
      console.log(`B12851 nothing cleared, still again ${NAMES[file]} ` + JSON.stringify({ ...seen, count: stoodStill(HERE), why: h.see().why }));
      expect({ state: seen.state, sat: seen.sat, at: seen.at, asked: h.of(file).length, letGo: seen.letGo, looseProbes: seen.looseProbes, more: h.sent.length - sentThen, open: seen.open, counted: seen.counted, lists: seen.lists, count: stoodStill(HERE), why: h.see().why })
        .toEqual({ state: "nothing-shipped", sat: false, at: 34.05, asked: 1, letGo: 1, looseProbes: 0, more: 0, open: 0, counted: 0, lists: 0, count: 3, why: "no probe file of either set came (asked 3 times)" });
    });
  }

  it("the private error: it carries the mark and the real number of asks; its words are the ones it had; with no list that stood still it carries neither", async () => {
    vi.stubGlobal("document", { querySelector: () => ({}) });
    const io = { packed: async () => null, looseAllowed: async () => false, fetch: async () => { throw new Error("the site is not asked"); } };
    const marked = await siteFetch({ ...io, listsOver: async () => 2 } as unknown as Parameters<typeof siteFetch>[0])("./audio/opus/decode-test.ogg").catch((e: unknown) => e);
    const plain = await siteFetch({ ...io, listsOver: async () => 0 } as unknown as Parameters<typeof siteFetch>[0])("./audio/opus/decode-test.ogg").catch((e: unknown) => e);
    const none = await siteFetch(io as unknown as Parameters<typeof siteFetch>[0])("./audio/opus/decode-test.ogg").catch((e: unknown) => e);
    const words = "no pack gave it: a pack or the list of packs did not come, or the file is in no pack";
    const of = (e: unknown) => ({ kind: e instanceof PackedAudioUnavailable, words: (e as Error).message, listsOver: (e as { listsOver?: unknown }).listsOver, listAsks: (e as { listAsks?: unknown }).listAsks });
    expect(of(marked)).toEqual({ kind: true, words, listsOver: true, listAsks: 2 });
    expect(of(plain)).toEqual({ kind: true, words, listsOver: undefined, listAsks: undefined });
    expect(of(none)).toEqual({ kind: true, words, listsOver: undefined, listAsks: undefined });
  });
});
