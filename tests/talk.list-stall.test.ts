// B12714 (talk_builder, a trial over S2, not landed; with B12735, B12747): the three lists the sound's start reads before any sound pack
// (the list of sounds, the list of packs, the list of what is in the packs): asks that FAIL, and asks that STAND
// STILL, each at the sound's own ask of it. src/core/packs.ts is not changed: it still watches sound packs only.
//
// REAL: src/sound/index.ts, the loader, src/core/packs.ts, the list of sounds (public/audio/manifest.json).
// MADE UP: the site (fed byte by byte), the audio, the browser's frames (a hidden page gets none), the clocks.
// Nothing waits on a real clock.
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
  file: string; signal: boolean; cache?: RequestCache; stopped: boolean; over: boolean; said: string; at: number;
  head(): void; bytes(n: number): void; whole(): void; drop(): void;
}
const flush = () => new Promise<void>((go) => setImmediate(go));

const host = (how: Partial<Record<string, How[]>> = {}) => {
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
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
      asks: sent.map((x) => `${NAMES[x.file]}${x.cache ? " again" : ""}${x.signal ? "*" : ""}: ${x.said}`).join(", "),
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

afterEach(() => {
  resetPackCaches();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// B12760. The two lists of the packs, once their HEAD is in: a body that stands still is let go of (the reader's
// cancel), and the ask is a failed ask. With no head, nothing changes (tests/talk.boot-stall.test.ts holds that).
// Nothing waits on a real clock: the frames are given by hand.
describe("B12760: the body of a list of the packs that stands still, moves slowly, breaks, or cannot be read on its way", () => {
  const clean = (e: { open: number; counted: number; lists: number; watched: number; framesWaiting: number }) => ({ open: e.open, counted: e.counted, lists: e.lists, watched: e.watched, framesWaiting: e.framesWaiting });
  const CLEAN = { open: 0, counted: 0, lists: 0, watched: 0, framesWaiting: 0 };

  for (const [name, file] of FILES) for (const way of ["head only", "half"] as How[]) {
    it(`${name}, its body STILL (${way}) at every ask: each is let go of after the trial's seconds and closed; a FAILED start, never a silent one; nothing open, counted or waiting, no frame asked after`, async () => {
      const h = host({ [file]: [way] });
      await h.frames(600, { until: h.started });
      const end = h.see();
      const givenThen = h.given();
      await h.frames(STALL * 2);
      const later = h.see();
      console.log(`B12760 body still ${NAMES[file]} ${way} ` + JSON.stringify({ end, givenAfter: h.given() - givenThen }));
      expect({ state: end.state, mustFail: end.mustFail, saidOfEach: [...new Set(h.of(file).map((s) => s.said))], givenAfter: h.given() - givenThen, asksLater: later.asks === end.asks }).toEqual({ state: "nothing-shipped", mustFail: true, saidOfEach: ["let go"], givenAfter: 0, asksLater: true });
      expect(clean(end)).toEqual(CLEAN);
      const took = h.of(file).map((s, i, all) => (i + 1 < all.length ? all[i + 1].at - s.at : end.at! - s.at));
      for (const t of took) { expect(t).toBeGreaterThan(STALL - 0.1); expect(t).toBeLessThan(STALL + 0.1); }
    });

    it(`${name}, its body still (${way}) on the FIRST ask only: let go of after the trial's seconds, asked again at once, ready with the first set`, async () => {
      const h = host({ [file]: [way, "ok"] });
      await h.frames(120, { until: h.started });
      const end = h.see();
      console.log(`B12760 body first only ${NAMES[file]} ${way} ` + JSON.stringify(end));
      expect({ state: end.state, set: end.set, of: h.of(file).map((s) => s.said) }).toEqual({ state: "ready", set: "first", of: ["let go", "whole"] });
      expect(end.at!).toBeGreaterThan(STALL - 0.1);
      expect(end.at!).toBeLessThan(STALL + 0.5);
      expect(clean(end)).toEqual(CLEAN);
    });
  }

  for (const [name, file] of FILES) {
    it(`${name} MOVING slowly (a piece every 25 s, 300 s in all): never let go of, one ask, ready with the first set`, async () => {
      const h = host({ [file]: ["head only"] });
      await h.frames(1);
      const s = h.of(file)[0];
      const piece = Math.ceil(BYTES[file].length / 12);
      for (let i = 0; i < 12 && !s.over; i++) { await h.frames(25); s.bytes(piece); }
      await h.frames(2);
      const end = h.see();
      console.log(`B12760 body moving ${NAMES[file]} ` + JSON.stringify(end));
      expect({ state: end.state, set: end.set, of: h.of(file).map((x) => x.said) }).toEqual({ state: "ready", set: "first", of: ["whole"] });
      expect(clean(end)).toEqual(CLEAN);
    });

    it(`${name}, HIDDEN and KEPT ten minutes with its body still: not let go of meanwhile; seen again, let go of after the seconds that were left`, async () => {
      const h = host({ [file]: ["half"] });
      await h.frames(10);
      h.keep();
      await h.frames(600, { hidden: true });
      h.show();
      const hidden = h.of(file).map((s) => s.said);
      await h.frames(600, { until: () => h.of(file)[0].over });
      const first = h.clock.now;
      await h.frames(600, { until: h.started });
      const end = h.see();
      console.log(`B12760 body hidden ${NAMES[file]} ` + JSON.stringify({ hidden, firstLetGoAt: Math.round(first * 100) / 100, end }));
      expect(hidden).toEqual(["open"]);
      // The hidden ten minutes count for one small step at most (0.25 s).
      expect(first - 600).toBeGreaterThan(STALL - 0.3);
      expect(first - 600).toBeLessThan(STALL + 0.1);
      expect({ state: end.state, mustFail: end.mustFail }).toEqual({ state: "nothing-shipped", mustFail: true });
      expect(clean(end)).toEqual(CLEAN);
    });

    it(`${name}, SHUT DOWN for good with its body still: the page lets go of nothing and asks nothing; the browser closes it; nothing counted after, no frame asked, no loose rejection`, async () => {
      const h = host({ [file]: ["half"] });
      await h.frames(10);
      const lost = await loose(async () => {
        h.shut();
        await h.frames(STALL * 3);
        const before = h.see();
        expect({ said: h.of(file).map((s) => s.said), lists: before.lists }).toEqual({ said: ["open"], lists: 1 });
        for (const s of h.sent) s.drop();
        await h.frames(STALL);
      });
      const end = h.see();
      const givenThen = h.given();
      await h.frames(STALL);
      console.log(`B12760 body shut ${NAMES[file]} ` + JSON.stringify({ end, lost, givenAfter: h.given() - givenThen }));
      expect({ said: h.of(file).map((s) => s.said), lost, givenAfter: h.given() - givenThen }).toEqual({ said: ["dropped"], lost: 0, givenAfter: 0 });
      expect(clean(end)).toEqual(CLEAN);
    });

    it(`${name}, the packs CLEARED with its body still: let go of at once and closed, nothing asked again, no loose rejection`, async () => {
      const h = host({ [file]: ["half"] });
      await h.frames(10);
      const lost = await loose(async () => {
        resetPackCaches();
        await h.frames(STALL * 3);
      });
      const end = h.see();
      console.log(`B12760 body cleared ${NAMES[file]} ` + JSON.stringify({ end, lost }));
      expect({ said: h.of(file).map((s) => s.said), lost, lists: end.lists, open: end.open, framesWaiting: end.framesWaiting }).toEqual({ said: ["let go"], lost: 0, lists: 0, open: 0, framesWaiting: 0 });
    });

    it(`${name}, its body BREAKS half way at every ask (the line drops): failed asks as before, nothing left counted`, async () => {
      const h = host({ [file]: ["half"] });
      const lost = await loose(async () => {
        for (let i = 0; i < 8 && !h.started(); i++) { await h.frames(2); for (const s of h.of(file)) s.drop(); }
        await h.frames(10);
      });
      const end = h.see();
      console.log(`B12760 body breaks ${NAMES[file]} ` + JSON.stringify({ end, lost }));
      expect({ state: end.state, mustFail: end.mustFail, lost }).toEqual({ state: "nothing-shipped", mustFail: true, lost: 0 });
      expect(clean(end)).toEqual(CLEAN);
    });

    for (const way of ["throws", "locked"] as How[]) it(`${name}, NO LEAK when the ${way === "throws" ? "fetch itself throws" : "body's reader cannot be taken"} at every ask: a failed start in bounded time, nothing counted, no loose rejection`, async () => {
      const h = host({ [file]: [way] });
      const lost = await loose(async () => { await h.frames(60, { until: h.started }); await h.frames(STALL * 2); });
      const end = h.see();
      console.log(`B12760 no leak ${NAMES[file]} ${way} ` + JSON.stringify({ end, lost }));
      expect({ state: end.state, mustFail: end.mustFail, lost }).toEqual({ state: "nothing-shipped", mustFail: true, lost: 0 });
      expect(end.at!).toBeLessThan(10);
      expect(clean(end)).toEqual(CLEAN);
    });

    it(`${name} given in ONE PIECE that never comes (no body to read on its way): not counted here and not let go of; the start is ended by the sound's own wait, as before`, async () => {
      const h = host({ [file]: ["one piece"] });
      await h.frames(10);
      const during = h.see();
      await h.frames(600, { until: h.started });
      const end = h.see();
      const givenThen = h.given();
      await h.frames(STALL * 2);
      console.log(`B12760 one piece ${NAMES[file]} ` + JSON.stringify({ during, end, givenAfter: h.given() - givenThen }));
      expect({ listsDuring: during.lists, state: end.state, mustFail: end.mustFail, lists: end.lists, counted: end.counted, framesWaiting: end.framesWaiting, givenAfter: h.given() - givenThen }).toEqual({ listsDuring: 0, state: "nothing-shipped", mustFail: true, lists: 0, counted: 0, framesWaiting: 0, givenAfter: 0 });
    });
  }
});
