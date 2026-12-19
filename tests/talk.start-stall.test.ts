// B12689 (talk_builder, a trial over S1, not landed): the probe's pack is asked by the sound's START, before the page
// draws a frame, so S1's count (made in the sound's draw) never sees it: a probe pack that stands still held the
// start for ever. Here the browser's own frames (requestAnimationFrame) count until the start has answered.
//
// REAL: src/sound/index.ts, the loader, src/core/packs.ts, the list of sounds (public/audio/manifest.json).
// MADE UP: the site (two packs, each one set's probe, fed byte by byte), the audio, the browser's frames (one call
// of `frames` gives them; a hidden page gets none), the clocks. Nothing waits on a real clock.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createSound } from "../src/sound/index";
import { FakeAudio, fakeFile } from "../src/sound/testing/fake-audio";
import * as packsModule from "../src/core/packs";
import { prefetchDeferredPacks, resetPackCaches } from "../src/core/packs";

const { getWatchedAudioTransfers } = packsModule as unknown as { getWatchedAudioTransfers?: () => number };
/** The trial's number, as src/core/packs.ts holds it. */
const STALL = 30;
const listText = readFileSync("public/audio/manifest.json", "utf8");
const P1 = "packs/audio-0.bin";
const PO = "packs/audio-1.bin";
const P2 = "packs/audio-8.bin";
const catalog = "packs/audio-index.json";
const BYTES: Record<string, Uint8Array> = { [P1]: new Uint8Array(fakeFile("opus", 0.25)), [PO]: new Uint8Array(fakeFile("opus", 1)), [P2]: new Uint8Array(fakeFile("mp3", 0.25)) };
const index = { v: 1, packs: [P1, PO, P2], firstLoadPacks: 2, entries: {
  "audio/opus/decode-test.ogg": [0, 0, BYTES[P1].length], "audio/opus/voice/E1.01.ogg": [1, 0, BYTES[PO].length], "audio/mp3/decode-test.mp3": [2, 0, BYTES[P2].length],
} };
const manifest = { v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: [P1, PO, P2], audioIndex: catalog, sizes: {} };

interface Sent {
  file: string; cache?: RequestCache; stopped: boolean; over: boolean; at: number;
  head(): void; bytes(n: number): void; whole(): void; drop(): void;
}
const flush = () => new Promise<void>((go) => setImmediate(go));

const host = (o: { hangIndex?: boolean } = {}) => {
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
  let most = 0;
  const indexAsks: { watched: boolean; stopped: boolean }[] = [];
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const file = String(url).replace(/^\.\//, "");
    if (file === "audio/manifest.json") return Promise.resolve(new Response(listText));
    if (file === "packs/manifest.json") return Promise.resolve(Response.json(manifest));
    if (file === catalog) {
      indexAsks.push({ watched: init?.signal != null, stopped: false });
      const mine = indexAsks[indexAsks.length - 1];
      if (!o.hangIndex || indexAsks.length > 1) return Promise.resolve(Response.json(index));
      return new Promise<Response>((_, refuse) => { init?.signal?.addEventListener("abort", () => { mine.stopped = true; refuse(new DOMException("The operation was aborted.", "AbortError")); }); });
    }
    if (!BYTES[file]) return Promise.resolve(new Response("", { status: 404 }));
    return new Promise<Response>((answer, refuse) => {
      let body!: ReadableStreamDefaultController<Uint8Array>;
      const stream = new ReadableStream<Uint8Array>({ start: (c) => { body = c; } });
      let at = 0;
      let headed = false;
      const s: Sent = {
        file, cache: init?.cache, stopped: false, over: false, at: clock.now,
        head: () => { if (!s.over && !headed) { headed = true; answer(new Response(stream)); } },
        bytes: (n) => { s.head(); if (s.over) return; body.enqueue(BYTES[file].slice(at, at + n)); at += n; if (at >= BYTES[file].length) { s.over = true; body.close(); } },
        whole: () => s.bytes(BYTES[file].length),
        drop: () => { if (s.over) return; s.over = true; if (headed) body.error(new TypeError("network error")); else refuse(new TypeError("Failed to fetch")); },
      };
      init?.signal?.addEventListener("abort", () => {
        if (s.over) return;
        s.over = true;
        s.stopped = true;
        const why = new DOMException("The operation was aborted.", "AbortError");
        if (headed) body.error(why); else refuse(why);
      });
      sent.push(s);
      most = Math.max(most, sent.filter((x) => x.file === file && !x.over).length);
    });
  });
  const said: string[] = [];
  const sound = createSound({ makeAudio: () => new FakeAudio(), now: () => clock.now, log: (t: string) => { said.push(t); } }, { shipped: true });
  let start: { state: string; set: string | null } | null = null;
  void sound.prepare({ deferLoad: true }).then((s: { state: string; set: string | null }) => { start = s; });
  /** The browser's frames for this many seconds. A hidden page gets none: only the time passes. `each` runs after every frame. */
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
  const see = () => ({
    state: (start as { state: string } | null)?.state ?? "not yet", set: (start as { set: string | null } | null)?.set ?? null, mustFail: sound.mustFail(),
    asks: sent.map((s) => `${s.file === P1 ? "first" : s.file === PO ? "opening" : "second"}${s.cache ? " again" : ""}: ${s.stopped ? "stopped" : s.over ? "over" : "open"}`),
    stopped: sent.filter((s) => s.stopped).length, watched: getWatchedAudioTransfers?.() ?? -1, framesWaiting: queue.length, most,
  });
  return { sent, frames, see, clock, said, sound, indexAsks, started: () => start !== null, given: () => given,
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

afterEach(() => {
  resetPackCaches();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("B12689: the probe's pack stands still before the start has answered", () => {
  it("healthy: the start answers with the first set, nothing stopped, one request, and no frame is asked of the browser after it", async () => {
    const h = host();
    await h.frames(0.1);
    h.of(P1)[0].whole();
    await h.frames(0.5);
    const at = h.see();
    await h.frames(STALL * 2);
    const givenAtStart = h.given();
    await h.frames(STALL * 2);
    console.log("B12689 healthy " + JSON.stringify({ at, later: h.see(), given: h.given() }));
    // POST-LOAD CONTROL: once the start has answered the browser is asked for no frame more.
    expect(h.given()).toBe(givenAtStart);
    expect({ state: at.state, set: at.set, stopped: at.stopped, asks: at.asks, framesWaiting: at.framesWaiting }).toEqual({ state: "ready", set: "first", stopped: 0, asks: ["first: over"], framesWaiting: 0 });
  });

  for (const [name, feed] of [["no head at all", (s: Sent) => { void s; }], ["a head and no byte", (s: Sent) => s.head()], ["some bytes and then nothing", (s: Sent) => s.bytes(Math.floor(BYTES[P1].length / 2))]] as [string, (s: Sent) => void][]) {
    it(`${name}, on the first ask only: stopped after the trial's seconds of the browser's frames, asked again at once, and the start answers with the first set`, async () => {
      const h = host();
      await h.frames(0.1);
      feed(h.of(P1)[0]);
      const early = await h.frames(STALL - 1);
      const before = h.see();
      const took = early + (await h.frames(5, { until: () => h.of(P1).length > 1 }));
      const mid = h.see();
      h.of(P1)[1].whole();
      await h.frames(0.5);
      const end = h.see();
      await h.frames(STALL * 2);
      console.log(`B12689 first ask only (${name}) ` + JSON.stringify({ took, before, mid, end, later: h.see() }));
      expect(before.stopped).toBe(0);
      expect(took).toBeGreaterThan(STALL - 0.3);
      expect(took).toBeLessThan(STALL + 0.3);
      expect({ state: end.state, set: end.set, asks: end.asks, most: end.most, watched: end.watched, framesWaiting: end.framesWaiting })
        .toEqual({ state: "ready", set: "first", asks: ["first: stopped", "first again: over"], most: 1, watched: 0, framesWaiting: 0 });
    });
  }

  it("EVERY ask of the first set's probe pack stands still, the second set's is healthy: bounded, and the start answers", async () => {
    const h = host();
    const took = await h.frames(600, { each: () => { for (const s of h.of(P2)) if (!s.over) s.whole(); }, until: () => h.started() });
    const end = h.see();
    await h.frames(STALL * 2);
    console.log("B12689 every first ask " + JSON.stringify({ took, end, later: h.see(), said: h.said }));
    expect(h.started()).toBe(true);
    expect(end.framesWaiting).toBe(0);
    expect(end.most).toBe(1);
  });

  it("EVERY ask of both sets' probe packs stands still: bounded, the start answers as a FAILED start (never a silent one), nothing left open, no frame asked after", async () => {
    const h = host();
    const left = await loose(async () => {
      const took = await h.frames(900, { until: () => h.started() });
      const end = h.see();
      await h.frames(STALL * 2);
      console.log("B12689 every ask of both " + JSON.stringify({ took, end, later: h.see(), said: h.said }));
      expect({ state: end.state, mustFail: end.mustFail, most: end.most, watched: end.watched, framesWaiting: end.framesWaiting, open: end.asks.filter((a) => a.endsWith("open")).length })
        .toEqual({ state: "nothing-shipped", mustFail: true, most: 1, watched: 0, framesWaiting: 0, open: 0 });
    });
    expect(left).toBe(0);
  });

  it("HIDDEN: ten minutes with no frame of the browser count nothing; seen again, it is stopped after the trial's seconds of frames", async () => {
    const h = host();
    await h.frames(0.1);
    h.of(P1)[0].head();
    await h.frames(10);
    await h.frames(600, { hidden: true });
    const hidden = h.see();
    const took = await h.frames(STALL * 2, { until: () => h.of(P1).length > 1 });
    console.log("B12689 hidden " + JSON.stringify({ hidden, took, end: h.see() }));
    expect({ state: hidden.state, stopped: hidden.stopped, asks: hidden.asks }).toEqual({ state: "not yet", stopped: 0, asks: ["first: open"] });
    expect(took).toBeGreaterThan(STALL - 10 - 0.5);
    expect(took).toBeLessThan(STALL - 10 + 0.5);
  });

  it("MOVING: a piece every 25 s until it is whole: never stopped, one request, the first set", async () => {
    const h = host();
    await h.frames(0.1);
    const s = h.of(P1)[0];
    const piece = Math.ceil(BYTES[P1].length / 5);
    for (let i = 0; i < 5; i++) { await h.frames(25); s.bytes(piece); }
    await h.frames(0.5);
    const end = h.see();
    console.log("B12689 moving " + JSON.stringify(end));
    expect({ state: end.state, set: end.set, stopped: end.stopped, asks: end.asks, framesWaiting: end.framesWaiting }).toEqual({ state: "ready", set: "first", stopped: 0, asks: ["first: over"], framesWaiting: 0 });
  });

  it("LATE: it stands still a second less than the trial's seconds and then comes whole: not stopped, one request, the first set", async () => {
    const h = host();
    await h.frames(0.1);
    h.of(P1)[0].head();
    await h.frames(STALL - 1);
    h.of(P1)[0].whole();
    await h.frames(0.5);
    const end = h.see();
    console.log("B12689 late " + JSON.stringify(end));
    expect({ state: end.state, set: end.set, stopped: end.stopped, asks: end.asks, framesWaiting: end.framesWaiting }).toEqual({ state: "ready", set: "first", stopped: 0, asks: ["first: over"], framesWaiting: 0 });
  });

  it("SHUT DOWN for good while it stands still: nothing is stopped, nothing asked, and the browser is asked for no more frames", async () => {
    const h = host();
    await h.frames(0.1);
    h.of(P1)[0].head();
    await h.frames(10);
    h.shut();
    const left = await loose(async () => { await h.frames(STALL * 3); });
    const mid = h.see();
    const givenThen = h.given();
    h.of(P1)[0].drop();
    await h.frames(STALL * 3);
    const end = h.see();
    console.log("B12689 shut " + JSON.stringify({ mid, end, givenAfter: h.given() - givenThen, said: h.said }));
    expect({ left, stopped: mid.stopped, asks: mid.asks, framesWaiting: mid.framesWaiting, endAsks: end.asks, endWatched: end.watched, givenAfter: h.given() - givenThen })
      .toEqual({ left: 0, stopped: 0, asks: ["first: open"], framesWaiting: 0, endAsks: ["first: over"], endWatched: 0, givenAfter: 0 });
  });

  it("STOPPED, the new flight on its way, then shut down for good: the new flight is not stopped; the browser closes it: no more asks, no loose rejection", async () => {
    const h = host();
    await h.frames(0.1);
    await h.frames(STALL + 2, { until: () => h.of(P1).length > 1 });
    h.of(P1)[1].head();
    await h.frames(1);
    h.shut();
    await h.frames(STALL * 3);
    const mid = h.see();
    const left = await loose(async () => { h.of(P1)[1].drop(); await h.frames(STALL * 3); });
    const end = h.see();
    console.log("B12689 stopped then shut " + JSON.stringify({ mid, end, left, said: h.said }));
    expect({ left, midAsks: mid.asks, endAsks: end.asks, watched: end.watched, framesWaiting: end.framesWaiting, most: end.most })
      .toEqual({ left: 0, midAsks: ["first: stopped", "first again: open"], endAsks: ["first: stopped", "first again: over"], watched: 0, framesWaiting: 0, most: 1 });
  });

  it("KEPT by the browser ten minutes (no frame) and brought back: the seconds neither run on nor start again", async () => {
    const h = host();
    await h.frames(0.1);
    h.of(P1)[0].head();
    await h.frames(10);
    h.keep();
    await h.frames(600, { hidden: true });
    const kept = h.see();
    h.show();
    const took = await h.frames(STALL * 2, { until: () => h.of(P1).length > 1 });
    h.of(P1)[1].whole();
    await h.frames(0.5);
    const end = h.see();
    console.log("B12689 kept " + JSON.stringify({ kept, took, end }));
    expect(kept.stopped).toBe(0);
    expect(took).toBeGreaterThan(STALL - 10 - 0.5);
    expect(took).toBeLessThan(STALL - 10 + 0.5);
    expect({ state: end.state, set: end.set, asks: end.asks }).toEqual({ state: "ready", set: "first", asks: ["first: stopped", "first again: over"] });
  });

  it("RESET CONTROL: the packs are cleared while the start's pack stands still: let go of at once, the browser is asked for no more frames, no loose rejection", async () => {
    const h = host();
    await h.frames(0.1);
    h.of(P1)[0].head();
    await h.frames(10);
    const left = await loose(async () => { resetPackCaches(); await h.frames(STALL * 3); });
    const end = h.see();
    console.log("B12689 reset " + JSON.stringify(end));
    expect({ left, asks: end.asks, watched: end.watched, framesWaiting: end.framesWaiting }).toEqual({ left: 0, asks: ["first: stopped"], watched: 0, framesWaiting: 0 });
  });

  it("B12697, the OPENING's pack, asked after the start has answered (the page's prefetch) and standing still: the start's count is over, asks the browser for no frame and stops nothing (that pack is counted by the sound's own draw, S1)", async () => {
    const h = host();
    await h.frames(0.1);
    h.of(P1)[0].whole();
    await h.frames(0.5);
    expect(h.see().state).toBe("ready");
    void prefetchDeferredPacks("./", undefined, "first");
    await h.frames(0.1);
    h.of(PO)[0].head();
    const givenThen = h.given();
    await h.frames(STALL * 3);
    const end = h.see();
    console.log("B12697 opening after the start " + JSON.stringify({ end, givenAfterStart: h.given() - givenThen }));
    expect({ stopped: end.stopped, asks: end.asks, watched: end.watched, framesWaiting: end.framesWaiting, givenAfterStart: h.given() - givenThen })
      .toEqual({ stopped: 0, asks: ["first: over", "opening: open"], watched: 1, framesWaiting: 0, givenAfterStart: 0 });
  });

  it("B12697, the LIST OF PACKS (audio-index) never answers: what is seen (this trial watches sound packs only)", async () => {
    const h = host({ hangIndex: true });
    const took = await h.frames(600, { until: () => h.started() });
    const end = h.see();
    console.log("B12697 index hangs " + JSON.stringify({ took, end, indexAsks: h.indexAsks, given: h.given() }));
    expect(end.most).toBeLessThanOrEqual(1);
  });
});
