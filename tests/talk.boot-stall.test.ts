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

const { getWatchedAudioTransfers } = packsModule as unknown as { getWatchedAudioTransfers?: () => number };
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
type How = "ok" | "404" | "500" | "refused" | "no head" | "head only" | "half";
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
    return new Promise<Response>((answer, refuse) => {
      let body!: ReadableStreamDefaultController<Uint8Array>;
      const stream = new ReadableStream<Uint8Array>({ start: (c) => { body = c; } });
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
      open: sent.filter((x) => !x.over).length, counted: getListWaits?.() ?? -1, watched: getWatchedAudioTransfers?.() ?? -1, framesWaiting: queue.length,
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
const FILES: [string, string][] = [["the list of sounds", LIST], ["the list of packs", MAN], ["the list of what is in the packs", IDX]];

afterEach(() => {
  resetPackCaches();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("B12714: the start's three lists, asks that fail and asks that stand still", () => {
  it("healthy: ready with the first set, one ask of each, nothing stopped, nothing counted or asked of the browser after", async () => {
    const h = host();
    await h.frames(1);
    const at = h.see();
    const givenThen = h.given();
    await h.frames(STALL * 3);
    console.log("B12714 healthy " + JSON.stringify({ at, givenAfter: h.given() - givenThen }));
    expect({ state: at.state, set: at.set, asks: at.asks, open: at.open, counted: at.counted, framesWaiting: at.framesWaiting, givenAfter: h.given() - givenThen })
      .toEqual({ state: "ready", set: "first", asks: "sounds*: whole, packs: whole, index: whole, first*: whole", open: 0, counted: 0, framesWaiting: 0, givenAfter: 0 });
  });

  // FINITE failures: what the start does today is kept (the same asks, the same answer): this trial adds nothing to them.
  for (const [name, file] of FILES) for (const way of ["404", "500", "refused"] as How[]) {
    it(`FAILS (${way}) at every ask, ${name}: the start answers in bounded time; nothing left open, counted or waiting`, async () => {
      const h = host({ [file]: [way] });
      await h.frames(STALL * 4, { until: h.started });
      const end = h.see();
      console.log(`B12714 fails ${NAMES[file]} ${way} ` + JSON.stringify(end));
      expect(end.state).not.toBe("not yet");
      expect({ open: end.open, counted: end.counted, framesWaiting: end.framesWaiting }).toEqual({ open: 0, counted: 0, framesWaiting: 0 });
      expect(end.at).toBeLessThan(10);
    });
  }

  for (const [name, file] of FILES) for (const way of ["no head", "head only", "half"] as How[]) {
    it(`STANDS STILL (${way}) at every ask, ${name}: bounded, and the start answers as a FAILED start, never a silent one`, async () => {
      const h = host({ [file]: [way] });
      await h.frames(600, { until: h.started });
      const end = h.see();
      const givenThen = h.given();
      await h.frames(STALL * 2);
      const later = h.see();
      console.log(`B12714 still ${NAMES[file]} ${way} ` + JSON.stringify({ end, asksLater: later.asks === end.asks ? "the same" : later.asks, givenAfter: h.given() - givenThen }));
      // No ticker left: once the start has answered the browser is asked for no frame more, though a request may still be open.
      expect(h.given() - givenThen).toBe(0);
      expect({ state: end.state, mustFail: end.mustFail, counted: end.counted, framesWaiting: end.framesWaiting }).toEqual({ state: "nothing-shipped", mustFail: true, counted: 0, framesWaiting: 0 });
      expect(later.asks).toBe(end.asks);
    });
  }

  it("the list of sounds, still on its FIRST ask only: stopped after the trial's seconds, asked again at once, ready with the first set", async () => {
    const h = host({ [LIST]: ["half", "ok"] });
    const early = await h.frames(STALL - 1);
    const before = h.see();
    await h.frames(STALL, { until: h.started });
    const end = h.see();
    console.log("B12714 sounds first ask " + JSON.stringify({ early, before, end }));
    expect(before.asks).toBe("sounds*: open");
    expect({ state: end.state, set: end.set, asks: end.asks, open: end.open, counted: end.counted }).toEqual({ state: "ready", set: "first", asks: "sounds*: stopped, sounds*: whole, packs: whole, index: whole, first*: whole", open: 0, counted: 0 });
    expect(end.at).toBeGreaterThan(STALL - 0.1);
    expect(end.at).toBeLessThan(STALL + 0.5);
  });

  it("the list of sounds MOVING slowly (a piece every 25 s, 200 s in all) and LATE (29 s still, then whole): never stopped, one ask", async () => {
    const h = host({ [LIST]: ["no head"] });
    await h.frames(0.1);
    const s = h.of(LIST)[0];
    const piece = Math.ceil(BYTES[LIST].length / 8);
    for (let i = 0; i < 8; i++) { await h.frames(25); s.bytes(piece); }
    await h.frames(1);
    const moving = h.see();
    resetPackCaches(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers();
    const g = host({ [LIST]: ["head only"] });
    await g.frames(STALL - 1);
    g.of(LIST)[0].whole();
    await g.frames(1);
    const late = g.see();
    console.log("B12714 sounds moving, late " + JSON.stringify({ moving, late }));
    for (const end of [moving, late]) expect({ state: end.state, set: end.set, asks: end.asks }).toEqual({ state: "ready", set: "first", asks: "sounds*: whole, packs: whole, index: whole, first*: whole" });
  });

  for (const [name, file] of FILES.slice(1)) {
    it(`${name}, still and then WHOLE 45 s later (a late answer, after the first wait was ended): taken, ready with the first set, asked once`, async () => {
      const h = host({ [file]: ["no head"] });
      await h.frames(45);
      const before = h.see();
      h.of(file)[0].whole();
      await h.frames(2);
      const end = h.see();
      console.log(`B12714 late ${NAMES[file]} ` + JSON.stringify({ before, end }));
      expect(before.state).toBe("not yet");
      expect({ state: end.state, set: end.set, of: h.of(file).length, open: end.open, counted: end.counted, framesWaiting: end.framesWaiting }).toEqual({ state: "ready", set: "first", of: 1, open: 0, counted: 0, framesWaiting: 0 });
    });
  }

  for (const [name, file] of FILES) {
    it(`HIDDEN and KEPT, ${name} standing still: ten minutes with no frame count nothing; seen again, the seconds go on from where they were`, async () => {
      const h = host({ [file]: ["no head"] });
      await h.frames(10);
      h.keep();
      await h.frames(600, { hidden: true });
      h.show();
      const hidden = h.see();
      await h.frames(600, { until: h.started });
      const end = h.see();
      // What the same start takes with no hiding (measured in the STANDS STILL cases above): the list of sounds 94.12 s, the packs' lists 184.18 s.
      const plain = file === LIST ? 94.12 : 184.18;
      console.log(`B12714 hidden ${NAMES[file]} ` + JSON.stringify({ hidden, end, plain }));
      expect({ state: hidden.state, asks: hidden.asks.replace(/\*/g, "") }).toEqual({ state: "not yet", asks: file === LIST ? "sounds: open" : file === MAN ? "sounds: whole, packs: open" : "sounds: whole, packs: whole, index: open" });
      expect({ state: end.state, mustFail: end.mustFail, counted: end.counted, framesWaiting: end.framesWaiting }).toEqual({ state: "nothing-shipped", mustFail: true, counted: 0, framesWaiting: 0 });
      // The hidden ten minutes are not counted and the count does not start again: at most one small step (0.25 s) is counted for them.
      expect(end.at! - 600).toBeGreaterThan(plain - 0.3);
      expect(end.at! - 600).toBeLessThan(plain + 0.1);
    });

    it(`SHUT DOWN for good, ${name} standing still: nothing stopped, nothing asked, no frame asked after; no loose rejection`, async () => {
      const h = host({ [file]: ["no head"] });
      let end = h.see();
      const lost = await loose(async () => {
        await h.frames(10);
        h.shut();
        const givenThen = h.given();
        await h.frames(STALL * 3);
        end = { ...h.see(), givenAfter: h.given() - givenThen } as never;
        for (const s of h.sent) s.drop();
        await h.frames(10);
      });
      const after = h.see();
      console.log(`B12714 shut ${NAMES[file]} ` + JSON.stringify({ end, after, lost }));
      expect({ stopped: h.sent.filter((s) => s.stopped).length, framesWaiting: end.framesWaiting, lost, asksAfter: after.asks.split(", ").length }).toEqual({ stopped: 0, framesWaiting: 0, lost: 0, asksAfter: end.asks.split(", ").length });
      expect((end as unknown as { givenAfter: number }).givenAfter).toBeLessThanOrEqual(1);
    });

    it(`ASKED AFRESH on a working line after ${name} stood still to the failed start (a new visit: the caches cleared): ready with the first set; the old asks' late answers change nothing`, async () => {
      const h = host({ [file]: ["no head"] });
      await h.frames(600, { until: h.started });
      const failed = h.see();
      const old = h.sent.filter((s) => !s.over);
      resetPackCaches(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers();
      const g = host();
      let end = g.see();
      const lost = await loose(async () => {
        await g.frames(1);
        for (const s of old) s.whole();
        await g.frames(STALL * 2);
        end = g.see();
      });
      console.log(`B12714 afresh ${NAMES[file]} ` + JSON.stringify({ failed, oldOpen: old.length, end, lost }));
      expect(failed.state).toBe("nothing-shipped");
      expect({ state: end.state, set: end.set, asks: end.asks, open: end.open, counted: end.counted, framesWaiting: end.framesWaiting, lost }).toEqual({ state: "ready", set: "first", asks: "sounds*: whole, packs: whole, index: whole, first*: whole", open: 0, counted: 0, framesWaiting: 0, lost: 0 });
    });
  }

  it("CLEARED while the list of sounds stands still: its request is let go at the next frame, nothing counted or waiting, no loose rejection", async () => {
    const h = host({ [LIST]: ["half"] });
    let end = h.see();
    const lost = await loose(async () => {
      await h.frames(10);
      resetPackCaches();
      await h.frames(STALL * 2);
      end = h.see();
    });
    console.log("B12714 cleared " + JSON.stringify({ end, lost }));
    expect({ asks: end.asks, counted: end.counted, framesWaiting: end.framesWaiting, lost }).toEqual({ asks: "sounds*: stopped", counted: 0, framesWaiting: 0, lost: 0 });
  });

  it("a sound pack on its way is not this trial's: the probe's pack MOVING slowly (a piece every 25 s) is never taken as a failed ask", async () => {
    const h = host({ [P1]: ["no head"] });
    await h.frames(1);
    const s = h.of(P1)[0];
    const piece = Math.ceil(BYTES[P1].length / 6);
    for (let i = 0; i < 6; i++) { await h.frames(25); s.bytes(piece); }
    await h.frames(1);
    const end = h.see();
    console.log("B12714 pack moving " + JSON.stringify(end));
    expect({ state: end.state, set: end.set, asks: end.asks }).toEqual({ state: "ready", set: "first", asks: "sounds*: whole, packs: whole, index: whole, first*: whole" });
  });
});
