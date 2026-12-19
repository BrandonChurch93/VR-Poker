// B12862 (talk_builder, a trial, not landed). A PROBE FILE asked for as a file of its own (not out of a pack) that
// never answers, or whose body stands still. It is asked only by the sound's start, before "Sit down": on a site
// with its files loose, and on a site in packs when the pack that holds the probe did not come. Before this trial
// nothing waited for it: the start never answered, with no failed start and no "Retry". With it, the probe is
// waited for as the list of sounds already is (the same seconds, counted by the same frames): let go of when it
// brings no byte, never while it moves, and then a failed ask, asked again by the rules already there.
//
// REAL: src/sound/index.ts, the loader, src/core/packs.ts, the list of sounds (public/audio/manifest.json).
// MADE UP: the site (fed byte by byte), the audio, the browser's frames, the clocks. Nothing waits on a real clock.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as soundModule from "../src/sound/index";
import { createSound } from "../src/sound/index";
import { FakeAudio, fakeFile } from "../src/sound/testing/fake-audio";
import * as packsModule from "../src/core/packs";
import { resetPackCaches } from "../src/core/packs";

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
  file: string; signal: boolean; cache?: RequestCache; stopped: boolean; over: boolean; said: string; at: number; /** When its body was let go of by the reader. */ ended?: number;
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

afterEach(() => {
  resetPackCaches();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

type H = ReturnType<typeof host>;
const LOOSE_SITE = { embedded: false, meta: false };
const CAP = 900;
const seen = async (h: H) => {
  await h.frames(CAP, { until: h.started });
  const s = h.see();
  const sentThen = h.sent.length;
  await h.frames(120);
  const end = h.see();
  return {
    state: s.state, set: s.set, at: s.at, mustFail: s.mustFail, sat: h.sound.sitDown(),
    first: h.of(PROBE).map((x) => x.said), second: h.of(PROBE2).map((x) => x.said),
    more: h.sent.length - sentThen, open: end.open, counted: end.counted, lists: end.lists, frames: end.framesWaiting,
  };
};
const NOTHING_LEFT = { more: 0, open: 0, counted: 0, lists: 0, frames: 0 };

describe("B12862: a probe file of its own that never answers or stands still, before Sit down", () => {
  for (const way of ["no head", "head only", "half"] as How[]) {
    it(`a site with its files loose, BOTH probes ${way} at every ask: each ask let go of after the trial's seconds; a FAILED start in bounded time, never a start that waits with no end`, async () => {
      const h = host({ [PROBE]: [way], [PROBE2]: [way] }, LOOSE_SITE);
      const row = await seen(h);
      console.log(`B12862 loose site, both probes ${way} ` + JSON.stringify(row));
      expect(row).toEqual({ state: "nothing-shipped", set: null, at: 184.18, mustFail: true, sat: false, first: ["stopped", "stopped", "stopped"], second: ["stopped", "stopped", "stopped"], ...NOTHING_LEFT });
      const gaps = [...h.of(PROBE), ...h.of(PROBE2)].map((x) => x.at).sort((a, b) => a - b);
      expect(gaps.length).toBe(6);
    });
  }

  it("a site with its files loose, the FIRST set's probe never answers and the second set's is there: let go of twice, then ready with the second set (as for any failed ask of the first)", async () => {
    const h = host({ [PROBE]: ["no head"] }, LOOSE_SITE);
    const row = await seen(h);
    console.log("B12862 loose site, first probe no head " + JSON.stringify(row));
    expect(row).toEqual({ state: "ready", set: "second", at: 60.08, mustFail: false, sat: true, first: ["stopped", "stopped"], second: ["whole"], ...NOTHING_LEFT });
  });

  it("the first set's probe never answers at the FIRST ask only: let go of after the trial's seconds, asked again at once, ready with the first set", async () => {
    const h = host({ [PROBE]: ["no head", "ok"] }, LOOSE_SITE);
    const row = await seen(h);
    console.log("B12862 loose site, first probe no head once " + JSON.stringify(row));
    expect(row).toEqual({ state: "ready", set: "first", at: 30.05, mustFail: false, sat: true, first: ["stopped", "whole"], second: [], ...NOTHING_LEFT });
  });

  it("a probe that MOVES slowly (a quarter every 25 s) is never let go of: one ask, ready with the first set", async () => {
    const h = host({ [PROBE]: ["head only"] }, LOOSE_SITE);
    let next = 25;
    await h.frames(CAP, { until: h.started, each: () => { if (h.clock.now < next) return; next += 25; for (const s of h.of(PROBE)) if (!s.over) s.bytes(Math.ceil(BYTES[PROBE].length / 4)); } });
    const s = h.see();
    console.log("B12862 loose site, probe slow " + JSON.stringify({ state: s.state, set: s.set, at: s.at, first: h.of(PROBE).map((x) => x.said), open: s.open, counted: s.counted }));
    expect({ state: s.state, set: s.set, first: h.of(PROBE).map((x) => x.said), open: s.open, counted: s.counted }).toEqual({ state: "ready", set: "first", first: ["whole"], open: 0, counted: 0 });
    expect(s.at!).toBeGreaterThan(99.9);
    expect(s.at!).toBeLessThan(100.2);
  });

  it("a page HIDDEN ten minutes while the probe never answers: not let go of meanwhile; seen again, let go of after the seconds that were left", async () => {
    const h = host({ [PROBE]: ["no head"], [PROBE2]: ["no head"] }, LOOSE_SITE);
    await h.frames(10);
    await h.frames(600, { hidden: true });
    expect({ asks: h.of(PROBE).map((x) => x.said), started: h.started() }).toEqual({ asks: ["open"], started: false });
    await h.frames(60, { until: () => h.of(PROBE).length > 1 });
    const second = h.of(PROBE)[1]?.at ?? -1;
    console.log("B12862 hidden " + JSON.stringify({ secondAskAt: Math.round(second * 100) / 100, first: h.of(PROBE).map((x) => x.said) }));
    // The ten hidden minutes count as one small step and no more.
    expect(second - 600).toBeGreaterThan(STALL - 0.5);
    expect(second - 600).toBeLessThan(STALL + 0.1);
  });

  it("a site in packs only, the pack that holds the probe never answers AND the probe file of its own never answers: a failed start in bounded time, nothing left open", async () => {
    const h = host({ [P1]: ["no head"], [P2]: ["no head"], [PROBE]: ["no head"], [PROBE2]: ["no head"] }, { embedded: true });
    const row = await seen(h);
    console.log("B12862 packs only, pack and probe no head " + JSON.stringify({ ...row, packs1: h.of(P1).map((x) => x.said), packs2: h.of(P2).map((x) => x.said) }));
    expect({ state: row.state, mustFail: row.mustFail, sat: row.sat, more: row.more, open: row.open, counted: row.counted, lists: row.lists, frames: row.frames }).toEqual({ state: "nothing-shipped", mustFail: true, sat: false, ...NOTHING_LEFT });
    expect(row.at!).toBeLessThan(CAP);
  });

  it("CONTROL, a site in packs only, the first pack never answers and the probe file of its own is there: ready on it, as before (one ask of the probe)", async () => {
    const h = host({ [P1]: ["no head"] }, { embedded: true });
    const row = await seen(h);
    console.log("B12862 packs only, pack no head, probe there " + JSON.stringify({ ...row, packs1: h.of(P1).map((x) => x.said) }));
    expect({ state: row.state, set: row.set, sat: row.sat, first: row.first, open: row.open, counted: row.counted }).toEqual({ state: "ready", set: "first", sat: true, first: ["whole"], open: 0, counted: 0 });
  });
});
