// B12624 (talk_builder, a trial, not landed): a sound pack whose transfer STANDS STILL is stopped and asked again by
// the rules already there; a transfer that is slow but moving is never stopped.
//
// The real src/core/packs.ts runs here behind a made-up site whose answers the test feeds byte by byte. Nothing
// waits on a clock: "a frame" is one call of watchAudioPackStalls with a number the test counts up, and the
// packs' own waits (1 s, 4 s) read a made-up performance.now.
//
// The rules held:
//   1. stopped only after the trial's seconds of DRAWN frames with not one byte arrived, never before;
//   2. slow but moving: never stopped, one request, the right bytes;
//   3. a page in the background, a paused clock or a long frame counts one small step, not its length;
//   4. a stopped transfer is a failed ask and no more: the same requests, in the same order, as a pack whose asks
//      fail outright (one at once, then only when asked and only after the waits);
//   5. never two transfers of one pack open at a time; what a stopped transfer still sends is dropped;
//   6. a transfer that ended is not stopped afterwards; a pack that came is not asked for again;
//   7. after the page shut down for good nothing is stopped and nothing is asked; cleared caches watch nothing;
//   8. only sound packs are watched, not the list of packs.
import { afterEach, describe, expect, it, vi } from "vitest";
import * as packsModule from "../src/core/packs";
import { fetchPackedAudio, resetPackCaches, watchPageShutdown } from "../src/core/packs";

const { watchAudioPackStalls, getWatchedAudioTransfers } = packsModule as unknown as {
  watchAudioPackStalls?: (now: number) => number;
  getWatchedAudioTransfers?: () => number;
};
/** The trial's number, as src/core/packs.ts holds it. */
const STALL = 30;
const FRAME = 1 / 60;

const A1 = "audio/opus/music/radio.apero_hour.ogg";
const A2 = "audio/opus/music/radio.in_your_arms.ogg";
const B1 = "audio/opus/music/radio.last_kiss_goodnight.ogg";
const catalog = "packs/index.json";
const packA = "packs/audio-5.bin";
const packB = "packs/audio-6.bin";
const files = ["packs/probe.bin", packA, packB];
const index = { v: 1, packs: files, firstLoadPacks: 1, entries: {
  "audio/opus/decode-test.ogg": [0, 0, 1], [A1]: [1, 0, 3], [A2]: [1, 3, 2], [B1]: [2, 0, 6],
} };
const manifest = { v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json",
  audioPacks: files, audioIndex: catalog, sizes: { [files[0]]: 1, [packA]: 5, [packB]: 6 } };
const BYTES: Record<string, number[]> = { [packA]: [10, 11, 12, 13, 14], [packB]: [20, 21, 22, 23, 24, 25] };

interface Sent {
  file: string;
  cache?: RequestCache;
  watched: boolean;
  stopped: boolean;
  over: boolean;
  /** The answer's head arrives (200), nothing of the body yet. */
  head(): void;
  /** n bytes of the body arrive. */
  bytes(n: number): void;
  /** The body's end arrives. */
  end(): void;
  /** The line drops. */
  drop(): void;
}
const host = (o: { hangIndex?: boolean; deaf?: boolean } = {}) => {
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  const heard: Record<string, ((e: { persisted?: boolean }) => void) | undefined> = {};
  vi.stubGlobal("addEventListener", (type: string, fn: (e: { persisted?: boolean }) => void) => {
    heard[type] = fn;
  });
  const perf = { ms: 1000 };
  vi.spyOn(performance, "now").mockImplementation(() => perf.ms);
  const calls: string[] = [];
  const sent: Sent[] = [];
  let mostOpenOfOnePack = 0;
  let indexSignal = false;
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const file = String(url).replace(/^\.\//, "");
    calls.push(file);
    if (file === "packs/manifest.json") return Promise.resolve(Response.json(manifest));
    if (file === catalog) {
      indexSignal = indexSignal || init?.signal != null;
      return o.hangIndex ? new Promise<Response>(() => undefined) : Promise.resolve(Response.json(index));
    }
    if (!BYTES[file]) return Promise.resolve(new Response("", { status: 404 }));
    return new Promise<Response>((answer, refuse) => {
      let body!: ReadableStreamDefaultController<Uint8Array>;
      const stream = new ReadableStream<Uint8Array>({ start: (c) => { body = c; } });
      let at = 0;
      let headed = false;
      const s: Sent = {
        file, cache: init?.cache, watched: init?.signal != null, stopped: false, over: false,
        head: () => { if (!s.over && !headed) { headed = true; answer(new Response(stream)); } },
        bytes: (n) => { s.head(); if (s.over) return; body.enqueue(Uint8Array.from(BYTES[file].slice(at, at + n))); at += n; },
        end: () => { s.head(); if (s.over) return; s.over = true; body.close(); },
        drop: () => { if (s.over) return; s.over = true; if (headed) body.error(new TypeError("network error")); else refuse(new TypeError("Failed to fetch")); },
      };
      init?.signal?.addEventListener("abort", () => {
        if (s.over) return;
        s.stopped = true;
        // A made-up transport that does not heed the stop (B12670): it stays open and may still answer.
        if (o.deaf) return;
        s.over = true;
        const why = new DOMException("The operation was aborted.", "AbortError");
        if (headed) body.error(why); else refuse(why);
      });
      sent.push(s);
      mostOpenOfOnePack = Math.max(mostOpenOfOnePack, sent.filter((x) => x.file === file && !x.over).length);
    });
  });
  const clock = { now: 0 };
  /** Frames drawn for this many seconds: one look a frame. Returns the transfers stopped in them. */
  const frames = async (seconds: number, frame = FRAME) => {
    let stopped = 0;
    for (let i = 0; i < Math.round(seconds / frame); i++) {
      clock.now += frame;
      const now = watchAudioPackStalls!(clock.now);
      stopped += now;
      // Between two frames the page takes in what has arrived.
      if (now) await turns(); else await Promise.resolve();
    }
    await turns();
    return stopped;
  };
  /** Frames until a transfer is stopped; the seconds drawn until then (null: none in `most` seconds). */
  const untilStopped = async (most: number) => {
    const from = clock.now;
    for (let i = 0; i < Math.round(most / FRAME); i++) {
      clock.now += FRAME;
      if (watchAudioPackStalls!(clock.now)) { await turns(); return clock.now - from; }
      await Promise.resolve();
    }
    return null;
  };
  return { calls, sent, perf, clock, frames, untilStopped, of: (file: string) => sent.filter((s) => s.file === file), most: () => mostOpenOfOnePack, hide: () => heard.pagehide?.({ persisted: false }),
    keep: () => heard.pagehide?.({ persisted: true }), show: () => heard.pageshow?.({ persisted: true }), indexSignal: () => indexSignal };
};
const list = (b: ArrayBuffer | null | undefined) => (b ? Array.from(new Uint8Array(b)) : b);
/** Enough turns for what has arrived to be taken in. No clock. */
const turns = async () => {
  for (let i = 0; i < 60; i++) await Promise.resolve();
};
/** A promise's answer if it has one by now. */
const sofar = async <T>(p: Promise<T>): Promise<T | "not yet"> => {
  await turns();
  return Promise.race([p, Promise.resolve("not yet" as const)]);
};

afterEach(() => {
  resetPackCaches();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("B12624: a sound pack whose transfer stands still", () => {
  it("CONTROL, the packs as they are today: a transfer that stands still is waited for without end, one request", async () => {
    const h = host();
    const a = fetchPackedAudio(A1);
    await turns();
    h.of(packA)[0].head();
    await turns();
    expect(await sofar(a)).toBe("not yet");
    expect(h.of(packA).length).toBe(1);
    h.of(packA)[0].bytes(5);
    h.of(packA)[0].end();
    expect(list(await a)).toEqual([10, 11, 12]);
  });

  it("the head came and then nothing: stopped after the trial's seconds of frames and not before, asked again at once, and what comes then is the pack", async () => {
    const h = host();
    const a = fetchPackedAudio(A1);
    await turns();
    h.of(packA)[0].head();
    await turns();
    expect(await h.frames(STALL - 0.1)).toBe(0);
    expect({ stopped: h.of(packA)[0].stopped, requests: h.of(packA).length, answer: await sofar(a) }).toEqual({ stopped: false, requests: 1, answer: "not yet" });
    const after = await h.untilStopped(1);
    expect(after !== null && after < 0.2).toBe(true);
    expect(h.of(packA).map((s) => ({ stopped: s.stopped, cache: s.cache, watched: s.watched }))).toEqual([{ stopped: true, cache: undefined, watched: true }, { stopped: false, cache: "reload", watched: true }]);
    // What the stopped transfer still sends is dropped, and the pack is the second one's.
    h.of(packA)[0].bytes(5);
    h.of(packA)[1].bytes(5);
    h.of(packA)[1].end();
    expect(list(await a)).toEqual([10, 11, 12]);
    expect({ requests: h.of(packA).length, mostOpenAtOnce: h.most(), watchedNow: getWatchedAudioTransfers!() }).toEqual({ requests: 2, mostOpenAtOnce: 1, watchedNow: 0 });
  });

  it("no head at all: stopped the same way", async () => {
    const h = host();
    const a = fetchPackedAudio(A1);
    await turns();
    const after = await h.untilStopped(STALL + 1);
    expect(after !== null && after >= STALL - 0.01 && after < STALL + 0.3).toBe(true);
    expect(h.of(packA).map((s) => s.stopped)).toEqual([true, false]);
    h.of(packA)[1].bytes(5);
    h.of(packA)[1].end();
    expect(list(await a)).toEqual([10, 11, 12]);
  });

  it("slow but moving: one byte each time just before the trial's seconds are over, for the whole pack: never stopped, one request, the right bytes", async () => {
    const h = host();
    const a = fetchPackedAudio(A2);
    await turns();
    let stopped = 0;
    for (let i = 0; i < 5; i++) {
      stopped += await h.frames(STALL - 0.2);
      h.of(packA)[0].bytes(1);
      await turns();
    }
    stopped += await h.frames(STALL - 0.2);
    h.of(packA)[0].end();
    expect(list(await a)).toEqual([13, 14]);
    expect({ stopped, requests: h.of(packA).length, drawn: Math.round(h.clock.now) }).toEqual({ stopped: 0, requests: 1, drawn: Math.round(6 * (STALL - 0.2)) });
  });

  it("partly come, then it stands still: the seconds are counted from the last byte", async () => {
    const h = host();
    const a = fetchPackedAudio(A1);
    await turns();
    h.of(packA)[0].bytes(2);
    expect(await h.frames(STALL - 0.2)).toBe(0);
    h.of(packA)[0].bytes(1);
    await turns();
    const after = await h.untilStopped(STALL + 1);
    expect(after !== null && after >= STALL - 0.01 && after < STALL + 0.3).toBe(true);
    // Asked again whole: the three bytes that came are not kept.
    h.of(packA)[1].bytes(5);
    h.of(packA)[1].end();
    expect(list(await a)).toEqual([10, 11, 12]);
    expect(h.of(packA).length).toBe(2);
  });

  it("the page in the background or the clock paused: ten minutes without a frame count as one small step; a frame a second counts a quarter each", async () => {
    const h = host();
    const a = fetchPackedAudio(A1);
    await turns();
    h.of(packA)[0].head();
    await turns();
    expect(await h.frames(10)).toBe(0);
    // Ten minutes pass with no frame drawn. Then the frames go on.
    h.clock.now += 600;
    expect(await h.frames(STALL - 10 - 0.5)).toBe(0);
    expect({ stopped: h.of(packA)[0].stopped, requests: h.of(packA).length }).toEqual({ stopped: false, requests: 1 });
    // Long frames, one a second: 30 of them are 7.5 s of standing still, not 30.
    const b = fetchPackedAudio(B1);
    await turns();
    h.of(packB)[0].head();
    h.of(packA)[0].bytes(1);
    await turns();
    expect(await h.frames(30, 1)).toBe(0);
    expect(h.of(packB)[0].stopped).toBe(false);
    h.of(packA)[0].bytes(4);
    h.of(packA)[0].end();
    h.of(packB)[0].bytes(6);
    h.of(packB)[0].end();
    expect([list(await a), list(await b)]).toEqual([[10, 11, 12], [20, 21, 22, 23, 24, 25]]);
  });

  it("one pack stands still while another moves: only the one is stopped", async () => {
    const h = host();
    const a = fetchPackedAudio(A1);
    const b = fetchPackedAudio(B1);
    await turns();
    h.of(packA)[0].head();
    await turns();
    for (let i = 0; i < 5; i++) {
      await h.frames(STALL / 4 - 0.05);
      h.of(packB)[0].bytes(1);
      await turns();
    }
    expect({ a: h.of(packA).map((s) => s.stopped), b: h.of(packB).map((s) => s.stopped) }).toEqual({ a: [true, false], b: [false] });
    h.of(packB)[0].bytes(1);
    h.of(packB)[0].end();
    expect(list(await b)).toEqual([20, 21, 22, 23, 24, 25]);
    h.of(packA)[1].bytes(5);
    h.of(packA)[1].end();
    expect(list(await a)).toEqual([10, 11, 12]);
  });

  it("stopped twice is a failed ask like a dropped line: the same requests in the same order, none at once after, one after the wait, and never two open at a time", async () => {
    const run = async (how: "stands still" | "drops") => {
      const h = host();
      const fail = async () => {
        const n = h.of(packA).length;
        if (how === "drops") { h.of(packA)[n - 1].drop(); await turns(); h.of(packA)[n]?.drop(); await turns(); return; }
        await h.untilStopped(STALL + 1);
        await h.untilStopped(STALL + 1);
      };
      const log: unknown[] = [];
      const first = fetchPackedAudio(A1);
      await turns();
      await fail();
      log.push({ answer: await sofar(first), requests: h.of(packA).length, caches: h.of(packA).map((s) => s.cache) });
      // Asked again at once: inside the wait, no request.
      log.push({ answer: await sofar(fetchPackedAudio(A1)), requests: h.of(packA).length });
      // After the first wait (1 s of the page's clock): one request, and it fails the same way: no second one at once.
      h.perf.ms += 1001;
      const third = fetchPackedAudio(A1);
      await turns();
      const before = h.of(packA).length;
      if (how === "drops") h.of(packA)[before - 1].drop(); else await h.untilStopped(STALL + 1);
      log.push({ answer: await sofar(third), requests: h.of(packA).length, caches: h.of(packA).map((s) => s.cache) });
      // Inside the second wait (4 s): nothing. After it: one request, and now the pack comes.
      h.perf.ms += 3000;
      log.push({ answer: await sofar(fetchPackedAudio(A1)), requests: h.of(packA).length });
      h.perf.ms += 1001;
      const last = fetchPackedAudio(A1);
      await turns();
      const s = h.of(packA)[h.of(packA).length - 1];
      s.bytes(5);
      s.end();
      log.push({ answer: list((await last) as ArrayBuffer), requests: h.of(packA).length, mostOpenAtOnce: h.most() });
      resetPackCaches();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
      return log;
    };
    const dropped = await run("drops");
    const stood = await run("stands still");
    expect(stood).toEqual(dropped);
    expect(stood[0]).toEqual({ answer: null, requests: 2, caches: [undefined, "reload"] });
    expect(stood[stood.length - 1]).toEqual({ answer: [10, 11, 12], requests: 4, mostOpenAtOnce: 1 });
  });

  it("the last byte and the end arrive in the frame in which it would have been stopped: not stopped; and a transfer that ended is never stopped afterwards", async () => {
    const h = host();
    const a = fetchPackedAudio(A1);
    await turns();
    h.of(packA)[0].head();
    await turns();
    expect(await h.frames(STALL - 0.05)).toBe(0);
    h.of(packA)[0].bytes(5);
    h.of(packA)[0].end();
    expect(await h.frames(1)).toBe(0);
    expect(list(await a)).toEqual([10, 11, 12]);
    expect(await h.frames(STALL * 3)).toBe(0);
    // The pack is held: its other file is read from it, and it is not asked for again.
    expect(list(await fetchPackedAudio(A2))).toEqual([13, 14]);
    expect({ requests: h.of(packA).length, stopped: h.of(packA)[0].stopped, watchedNow: getWatchedAudioTransfers!() }).toEqual({ requests: 1, stopped: false, watchedNow: 0 });
  });

  it("the page shut down for good while a transfer stands still: nothing is stopped, nothing is asked; cleared caches watch nothing", async () => {
    const h = host();
    watchPageShutdown();
    void fetchPackedAudio(A1);
    await turns();
    h.of(packA)[0].head();
    await turns();
    await h.frames(STALL / 2);
    h.hide();
    expect(await h.frames(STALL * 3)).toBe(0);
    expect({ stopped: h.of(packA)[0].stopped, requests: h.of(packA).length }).toEqual({ stopped: false, requests: 1 });
    resetPackCaches();
    expect(getWatchedAudioTransfers!()).toBe(0);
  });

  it("B12633 (the tester's finding): caches cleared while a pack is on its way: that transfer is let go of at once, not left open, and nothing is asked again", async () => {
    const h = host();
    const a = fetchPackedAudio(A1);
    await turns();
    h.of(packA)[0].bytes(2);
    await turns();
    resetPackCaches();
    expect({ answer: await sofar(a), stopped: h.of(packA)[0].stopped, requests: h.of(packA).length, watchedNow: getWatchedAudioTransfers!() }).toEqual({ answer: null, stopped: true, requests: 1, watchedNow: 0 });
  });

  it("only sound packs are watched: the list of packs on its way is not, and is not stopped", async () => {
    const h = host({ hangIndex: true });
    void fetchPackedAudio(A1);
    await turns();
    expect(await h.frames(STALL * 3)).toBe(0);
    expect({ watchedNow: getWatchedAudioTransfers!(), asksOfTheList: h.calls.filter((c) => c === catalog).length, listGivenASignal: h.indexSignal(), packsAsked: h.sent.length }).toEqual({ watchedNow: 0, asksOfTheList: 1, listGivenASignal: false, packsAsked: 0 });
  });

  it("B12642: 60, 30, 10 and 4 frames a second: stopped after the same seconds of the page's clock, within two frames; at 2 frames a second later (twice as long), never sooner", async () => {
    const took: Record<string, number> = {};
    for (const hz of [60, 30, 10, 4, 2]) {
      const h = host();
      void fetchPackedAudio(A1);
      await turns();
      h.of(packA)[0].head();
      await turns();
      watchAudioPackStalls!(h.clock.now);
      const from = h.clock.now;
      for (let i = 0; i < 100 * hz && !h.of(packA)[0].stopped; i++) {
        h.clock.now += 1 / hz;
        watchAudioPackStalls!(h.clock.now);
        await Promise.resolve();
      }
      took[`${hz} Hz`] = Math.round((h.clock.now - from) * 100) / 100;
      await turns();
      expect(h.of(packA).length).toBe(2);
      resetPackCaches();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
    console.log(`Seconds of the page's clock until a transfer standing still was stopped: ${JSON.stringify(took)}`);
    for (const hz of [60, 30, 10, 4]) {
      expect(took[`${hz} Hz`]).toBeGreaterThanOrEqual(STALL - 0.01);
      expect(took[`${hz} Hz`]).toBeLessThanOrEqual(STALL + 2 / hz + 0.01);
    }
    expect(took["2 Hz"]).toBeGreaterThanOrEqual(2 * STALL - 0.01);
    expect(took["2 Hz"]).toBeLessThanOrEqual(2 * STALL + 1.01);
  });

  it("B12659: a transfer that rests and goes on: a byte every 25 s is never stopped (20 s would have dropped it); a byte every 35 s is stopped at the trial's seconds; with no byte at all the same", async () => {
    const table: Record<string, string> = {};
    for (const gap of [25, 35, 0]) {
      const h = host();
      void fetchPackedAudio(B1);
      await turns();
      h.of(packB)[0].head();
      await turns();
      watchAudioPackStalls!(h.clock.now);
      const from = h.clock.now;
      let stoppedAt: number | null = null;
      for (let k = 0; k < 5 && stoppedAt === null; k++) {
        const t = await h.untilStopped(gap || 100);
        if (t !== null) stoppedAt = h.clock.now - from;
        else h.of(packB)[0].bytes(1);
      }
      table[`a byte every ${gap || "never"}`] = stoppedAt === null ? `not stopped, ${h.of(packB).length} request` : `stopped at ${Math.round(stoppedAt)} s, ${h.of(packB).length} requests`;
      resetPackCaches();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
    expect(table).toEqual({ "a byte every 25": "not stopped, 1 request", "a byte every 35": `stopped at ${STALL} s, 2 requests`, "a byte every never": `stopped at ${STALL} s, 2 requests` });
  });

  it("B12642: the seconds start again with every byte: a second less than the trial's seconds still, a byte, the same again, and so on to the end is never stopped (the rule looks at standing still, not at speed)", async () => {
    const h = host();
    const b = fetchPackedAudio(B1);
    await turns();
    h.of(packB)[0].head();
    await turns();
    let stopped = 0;
    for (let k = 0; k < 6; k++) {
      stopped += await h.frames(STALL - 1);
      h.of(packB)[0].bytes(1);
      await turns();
    }
    h.of(packB)[0].end();
    expect({ stopped, requests: h.of(packB).length, bytes: list(await b) }).toEqual({ stopped: 0, requests: 1, bytes: [20, 21, 22, 23, 24, 25] });
  });
});

// B12670 (the lead's question): the page shuts down, or is kept and brought back, or a new visit opens, while a
// watched transfer has never moved and no more frames are drawn; and an answer that comes late.
describe("B12670: a watched transfer that never moves, no more frames, and a late answer", () => {
  /** Rejections nobody caught, while `work` ran. */
  const loose = async (work: () => Promise<void>) => {
    const seen: unknown[] = [];
    const heard = (e: unknown) => { seen.push(e); };
    process.on("unhandledRejection", heard);
    try {
      await work();
      for (let i = 0; i < 4; i++) await new Promise<void>((go) => setImmediate(go));
    } finally {
      process.off("unhandledRejection", heard);
    }
    return seen.length;
  };

  it("shut down for good with no frame after, then the whole answer comes late: not stopped by the page, one request, taken in as today, nothing more asked", async () => {
    const h = host();
    watchPageShutdown();
    const a = fetchPackedAudio(A1);
    await turns();
    await h.frames(STALL / 2);
    h.hide();
    const callsAtShut = h.calls.length;
    const atShut = { watchedNow: getWatchedAudioTransfers!(), stopped: h.of(packA)[0].stopped, answer: await sofar(a) };
    h.of(packA)[0].bytes(5);
    h.of(packA)[0].end();
    const late = list((await sofar(a)) as ArrayBuffer | null);
    const samePack = list(await fetchPackedAudio(A2));
    const otherPack = await fetchPackedAudio(B1);
    expect({ atShut, late, samePack, otherPack, watchedNow: getWatchedAudioTransfers!(), requestsOfThePack: h.of(packA).length, requestsOfTheOther: h.of(packB).length, askedAfterShut: h.calls.length - callsAtShut })
      .toEqual({ atShut: { watchedNow: 1, stopped: false, answer: "not yet" }, late: [10, 11, 12], samePack: [13, 14], otherPack: null, watchedNow: 0, requestsOfThePack: 1, requestsOfTheOther: 0, askedAfterShut: 0 });
  });

  it("shut down for good, then the browser closes the transfer itself (before a head, or in the body): no answer, not asked again, nothing watched, no rejection left loose", async () => {
    for (const headFirst of [false, true]) {
      const h = host();
      watchPageShutdown();
      const a = fetchPackedAudio(A1);
      await turns();
      if (headFirst) h.of(packA)[0].bytes(2);
      await h.frames(STALL / 2);
      h.hide();
      let answer: unknown = "not yet";
      const left = await loose(async () => {
        h.of(packA)[0].drop();
        answer = await sofar(a);
      });
      const stoppedAfter = await h.frames(STALL * 3);
      h.perf.ms += 60000;
      const again = await fetchPackedAudio(A1);
      expect({ headFirst, answer, left, stoppedAfter, again, watchedNow: getWatchedAudioTransfers!(), requests: h.of(packA).length })
        .toEqual({ headFirst, answer: null, left: 0, stoppedAfter: 0, again: null, watchedNow: 0, requests: 1 });
      resetPackCaches();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
  });

  it("a page the browser KEPT (pagehide, persisted) for ten minutes without a frame and then brought back: the still seconds neither run on nor start again; stopped after the rest of them, then asked again at once", async () => {
    const h = host();
    watchPageShutdown();
    const a = fetchPackedAudio(A1);
    await turns();
    h.of(packA)[0].head();
    await turns();
    await h.frames(10);
    h.keep();
    h.clock.now += 600;
    const whileKept = { watchedNow: getWatchedAudioTransfers!(), stopped: h.of(packA)[0].stopped, requests: h.of(packA).length };
    h.show();
    const took = await h.untilStopped(STALL * 2);
    expect(whileKept).toEqual({ watchedNow: 1, stopped: false, requests: 1 });
    expect(took).not.toBeNull();
    expect(took!).toBeGreaterThan(STALL - 10 - 0.3);
    expect(took!).toBeLessThan(STALL - 10 + 0.3);
    expect(h.of(packA).map((x) => [x.stopped, x.cache])).toEqual([[true, undefined], [false, "reload"]]);
    h.of(packA)[1].bytes(5);
    h.of(packA)[1].end();
    expect({ bytes: list(await a), most: h.most(), watchedNow: getWatchedAudioTransfers!() }).toEqual({ bytes: [10, 11, 12], most: 1, watchedNow: 0 });
  });

  it("a page the browser KEPT, and the answer comes while it is kept: taken in, never stopped, one request", async () => {
    const h = host();
    watchPageShutdown();
    const a = fetchPackedAudio(A1);
    await turns();
    await h.frames(STALL - 1);
    h.keep();
    h.clock.now += 600;
    h.of(packA)[0].bytes(5);
    h.of(packA)[0].end();
    const bytes = list((await sofar(a)) as ArrayBuffer | null);
    h.show();
    const stoppedAfter = await h.frames(STALL * 2);
    expect({ bytes, stoppedAfter, stopped: h.of(packA)[0].stopped, requests: h.of(packA).length, watchedNow: getWatchedAudioTransfers!() })
      .toEqual({ bytes: [10, 11, 12], stoppedAfter: 0, stopped: false, requests: 1, watchedNow: 0 });
  });

  it("a NEW visit (the module loaded afresh) while the old visit's transfer still stands: the new one watches nothing of the old, asks its own one request, and its frames stop nothing of the old; the old one's late answer reaches the old visit only", async () => {
    const h = host();
    watchPageShutdown();
    const a = fetchPackedAudio(A1);
    await turns();
    h.of(packA)[0].head();
    await turns();
    await h.frames(STALL / 2);
    h.hide();
    vi.resetModules();
    const fresh = (await import("../src/core/packs")) as unknown as {
      fetchPackedAudio: typeof fetchPackedAudio; pageShutDown(): boolean; resetPackCaches(): void;
      watchAudioPackStalls(now: number): number; getWatchedAudioTransfers(): number;
    };
    const atOpen = { freshWatched: fresh.getWatchedAudioTransfers(), freshShut: fresh.pageShutDown(), oldWatched: getWatchedAudioTransfers!() };
    const b = fresh.fetchPackedAudio(A1);
    await turns();
    const asked = { requests: h.of(packA).length, freshWatched: fresh.getWatchedAudioTransfers(), most: h.most() };
    h.of(packA)[1].bytes(5);
    h.of(packA)[1].end();
    const freshBytes = list((await sofar(b)) as ArrayBuffer | null);
    let freshStopped = 0;
    for (let i = 0; i < Math.round((STALL * 3) / FRAME); i++) freshStopped += fresh.watchAudioPackStalls(1000 + i * FRAME);
    await turns();
    const oldStill = { stopped: h.of(packA)[0].stopped, answer: await sofar(a), oldWatched: getWatchedAudioTransfers!() };
    h.of(packA)[0].bytes(5);
    h.of(packA)[0].end();
    const oldLate = list((await sofar(a)) as ArrayBuffer | null);
    fresh.resetPackCaches();
    expect({ atOpen, asked, freshBytes, freshStopped, oldStill, oldLate, requests: h.of(packA).length, oldWatched: getWatchedAudioTransfers!(), freshWatched: fresh.getWatchedAudioTransfers() })
      .toEqual({ atOpen: { freshWatched: 0, freshShut: false, oldWatched: 1 }, asked: { requests: 2, freshWatched: 1, most: 2 }, freshBytes: [10, 11, 12], freshStopped: 0,
        oldStill: { stopped: false, answer: "not yet", oldWatched: 1 }, oldLate: [10, 11, 12], requests: 2, oldWatched: 0, freshWatched: 0 });
  });

  it("a transport that does not heed the stop: no longer watched, no second request beside it, and its late answer is taken in as today", async () => {
    const h = host({ deaf: true });
    const a = fetchPackedAudio(A1);
    await turns();
    const stopped = await h.frames(STALL + 1);
    const after = { stopped, told: h.of(packA)[0].stopped, watchedNow: getWatchedAudioTransfers!(), requests: h.of(packA).length, answer: await sofar(a) };
    const later = await h.frames(STALL * 3);
    h.of(packA)[0].bytes(5);
    h.of(packA)[0].end();
    expect({ after, later, bytes: list((await sofar(a)) as ArrayBuffer | null), requests: h.of(packA).length, most: h.most() })
      .toEqual({ after: { stopped: 1, told: true, watchedNow: 0, requests: 1, answer: "not yet" }, later: 0, bytes: [10, 11, 12], requests: 1, most: 1 });
  });

  it("no rejection is left loose: stopped before a head, stopped in the body, both asks stopped, and caches cleared with a transfer open before a head and in the body", async () => {
    const answers: unknown[] = [];
    const left = await loose(async () => {
      for (const part of [0, 2]) {
        const h = host();
        const a = fetchPackedAudio(A1);
        await turns();
        if (part) h.of(packA)[0].bytes(part);
        await h.frames(STALL + 1);
        if (part) h.of(packA)[1].bytes(part);
        await h.frames(STALL + 1);
        answers.push(await sofar(a), h.of(packA).map((x) => x.stopped));
        const c = fetchPackedAudio(B1);
        await turns();
        if (part) h.of(packB)[0].bytes(part);
        await turns();
        resetPackCaches();
        answers.push(await sofar(c), h.of(packB).map((x) => x.stopped), getWatchedAudioTransfers!());
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
      }
    });
    expect({ left, answers }).toEqual({ left: 0, answers: [null, [true, true], null, [true], 0, null, [true, true], null, [true], 0] });
  });
});
