// B12735 (talk_builder, a trial over S2, not landed): the seat tester's finding in a real browser. Before "Sit down"
// the page draws ONE still frame and no more (src/capture/api.ts, frozenIdle), so the sound's draw does not run and
// S1's count is not made; S2's count ended when the start answered. A sound pack asked between the two (the sound's
// first files, begun at the first drawn frame) that stood still was never stopped, and "Sit down" stayed off.
// Here the browser's frames count for as long as an ask of a pack made by the sound has not answered.
//
// REAL: src/sound/index.ts, the loader, src/core/packs.ts, the list of sounds (public/audio/manifest.json).
// MADE UP: the site (three packs fed byte by byte: the first set's probe with the five beds and the fan's ticks;
// every other file of the first set; the second set's probe), the audio, the browser's frames, the clocks.
// The page's draw is NEVER called here: no frame of the game is drawn, as before the seat. Nothing waits on a real clock.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createSound } from "../src/sound/index";
import { FakeAudio, fakeFile } from "../src/sound/testing/fake-audio";
import * as packsModule from "../src/core/packs";
import { prefetchDeferredPacks, resetPackCaches } from "../src/core/packs";

const { getWatchedAudioTransfers, watchAudioPackStalls } = packsModule as unknown as { getWatchedAudioTransfers?: () => number; watchAudioPackStalls?: (now: number) => number };
/** The trial's number, as src/core/packs.ts holds it. */
const STALL = 30;
const listText = readFileSync("public/audio/manifest.json", "utf8");
const list = JSON.parse(listText) as { items: Record<string, { kind: string; pieces: { file: string }[] }> };
const P0 = "packs/audio-0.bin";
const P1 = "packs/audio-1.bin";
const P2 = "packs/audio-8.bin";
const catalog = "packs/audio-index.json";
const LOOSE = "audio/opus/decode-test.ogg";
const NAMES: Record<string, string> = { [P0]: "audio-0", [P1]: "audio-1", [P2]: "second", [LOOSE]: "loose probe" };
const inRoomPack = (id: string) => /^bed\.(room_tone|fan_motor|neon|street|radio_static)$/.test(id) || id === "fan.tick";
const one = new Uint8Array(fakeFile("opus", 0.05));
const entries: Record<string, [number, number, number]> = { [LOOSE]: [0, 0, one.length] };
const ends = [one.length, 0, 0];
for (const [id, item] of Object.entries(list.items)) for (const piece of item.pieces) {
  const pack = inRoomPack(id) ? 0 : 1;
  entries[`audio/opus/${piece.file}.ogg`] = [pack, ends[pack], one.length];
  ends[pack] += one.length;
}
const mp3 = new Uint8Array(fakeFile("mp3", 0.05));
entries["audio/mp3/decode-test.mp3"] = [2, 0, mp3.length];
const packOf = (n: number) => { const all = new Uint8Array(n); for (let at = 0; at < n; at += one.length) all.set(one, at); return all; };
const BYTES: Record<string, Uint8Array> = { [P0]: packOf(ends[0]), [P1]: packOf(ends[1]), [P2]: mp3, [LOOSE]: one };
const index = { v: 1, packs: [P0, P1, P2], firstLoadPacks: 2, entries };
const manifest = { v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: [P0, P1, P2], audioIndex: catalog, sizes: {} };
const inRoom = Object.values(entries).filter((e) => e[0] === 0).length;

interface Sent { file: string; cache?: RequestCache; stopped: boolean; over: boolean; at: number; end: number | null; head(): void; bytes(n: number): void; whole(): void; drop(): void }
const flush = () => new Promise<void>((go) => setImmediate(go));

/** `still`: every ask of the room's pack (audio-0) brings half of it and stands still. `looseProbe`: the site has the first set's probe as a file too. */
const host = (o: { still?: boolean; looseProbe?: boolean; opening?: "first ask still" | "by hand" } = {}) => {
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
    if (file === "audio/manifest.json") return Promise.resolve(new Response(listText));
    if (file === "packs/manifest.json") return Promise.resolve(Response.json(manifest));
    if (file === catalog) return Promise.resolve(Response.json(index));
    const all = BYTES[file];
    if (!all || (file === LOOSE && !o.looseProbe)) return Promise.resolve(new Response("", { status: 404 }));
    return new Promise<Response>((answer, refuse) => {
      let body!: ReadableStreamDefaultController<Uint8Array>;
      const stream = new ReadableStream<Uint8Array>({ start: (c) => { body = c; } });
      let at = 0;
      let headed = false;
      const done = () => { s.over = true; s.end = clock.now; };
      const s: Sent = {
        file, cache: init?.cache, stopped: false, over: false, at: clock.now, end: null,
        head: () => { if (!s.over && !headed) { headed = true; answer(new Response(stream)); } },
        bytes: (n) => { s.head(); if (s.over) return; body.enqueue(all.slice(at, at + n)); at += n; if (at >= all.length) { done(); body.close(); } },
        whole: () => s.bytes(all.length),
        drop: () => { if (s.over) return; done(); if (headed) body.error(new TypeError("network error")); else refuse(new TypeError("Failed to fetch")); },
      };
      init?.signal?.addEventListener("abort", () => {
        if (s.over) return;
        done();
        s.stopped = true;
        const why = new DOMException("The operation was aborted.", "AbortError");
        if (headed) body.error(why); else refuse(why);
      });
      sent.push(s);
      if (file === P0 && o.still) s.bytes(Math.floor(all.length / 2));
      else if (file === P1 && o.opening === "first ask still" && sent.filter((x) => x.file === P1).length === 1) s.bytes(Math.floor(all.length / 2));
      else if (file === P1 && o.opening === "by hand") s.head();
      else s.whole();
    });
  });
  const said: string[] = [];
  const sound = createSound({ makeAudio: () => new FakeAudio(), now: () => clock.now, log: (t: string) => { said.push(t); } }, { shipped: true });
  let start: { state: string; set: string | null } | null = null;
  let startAt: number | null = null;
  let buttonAt: number | null = null;
  void sound.prepare({ deferLoad: true }).then((s: { state: string; set: string | null }) => { start = s; startAt = clock.now; });
  /** The browser's frames for this many seconds; the game draws nothing. A hidden page gets none: only the time passes. */
  const frames = async (seconds: number, f: { hidden?: boolean; each?: () => void; until?: () => boolean } = {}) => {
    const from = clock.now;
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      clock.now += 1 / 60;
      perf.ms += 1000 / 60;
      vi.advanceTimersByTime(1000 / 60);
      if (!f.hidden) { const q = queue; queue = []; for (const fn of q) { given++; fn(); } }
      f.each?.();
      await flush();
      if (f.until?.()) break;
    }
    await flush();
    return clock.now - from;
  };
  const r = (n: number | null) => (n === null ? null : Math.round(n * 100) / 100);
  /** The page's first drawn frame: the sound's first files are begun, and "Sit down" waits for the button's share. */
  const firstFrame = () => { sound.beginLoading(); void sound.buttonReady().then(() => { buttonAt = clock.now; }); };
  const see = () => ({
    state: (start as { state: string } | null)?.state ?? "not yet", set: (start as { set: string | null } | null)?.set ?? null, mustFail: sound.mustFail(), startAt: r(startAt), buttonAt: r(buttonAt),
    asks: sent.map((s) => `${NAMES[s.file]}${s.cache ? " again" : ""} ${r(s.at)}: ${s.stopped ? `stopped ${r(s.end)}` : s.over ? "over" : "open"}`),
    stopped: sent.filter((s) => s.stopped).length, open: sent.filter((s) => !s.over).length, watched: getWatchedAudioTransfers?.() ?? -1, framesWaiting: queue.length,
    without: said.filter((t) => /goes on without/.test(t)).length, withoutOfRoom: said.filter((t) => /goes on without (bed\.|fan\.tick)/.test(t)).length,
  });
  return { sent, frames, see, clock, said, sound, firstFrame, started: () => start !== null, given: () => given, button: () => buttonAt !== null,
    of: (file: string) => sent.filter((s) => s.file === file),
    shut: () => heard.pagehide?.({ persisted: false }), keep: () => heard.pagehide?.({ persisted: true }), show: () => heard.pageshow?.({ persisted: true }) };
};

afterEach(() => {
  resetPackCaches();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("B12735: a sound pack asked between the start's answer and \"Sit down\" stands still, and the game draws no frame", () => {
  it("healthy control: ready with the first set, the button's share in, nothing stopped, and no frame asked of the browser once nothing is waited for", async () => {
    const h = host({ looseProbe: true });
    await h.frames(1, { until: h.started });
    await h.frames(7);
    h.firstFrame();
    await h.frames(5);
    const at = h.see();
    const givenThen = h.given();
    await h.frames(STALL * 3);
    console.log("B12735 healthy " + JSON.stringify({ at, givenAfter: h.given() - givenThen, inRoom }));
    expect({ state: at.state, set: at.set, stopped: at.stopped, open: at.open, button: at.buttonAt !== null, without: at.without, framesWaiting: at.framesWaiting, givenAfter: h.given() - givenThen })
      .toEqual({ state: "ready", set: "first", stopped: 0, open: 0, button: true, without: 0, framesWaiting: 0, givenAfter: 0 });
  });

  it("the tester's case: EVERY ask of audio-0 stands still, the first set's probe is on the site as a file too: the ask made at the first drawn frame is stopped after the trial's seconds with no frame of the game drawn, \"Sit down\" comes on, and the asks are bounded", async () => {
    const h = host({ still: true, looseProbe: true });
    await h.frames(STALL * 3, { until: h.started });
    const atStart = h.see();
    await h.frames(7);
    h.firstFrame();
    await h.frames(STALL * 2, { until: h.button });
    const atButton = h.see();
    await h.frames(900);
    const end = h.see();
    const givenThen = h.given();
    await h.frames(STALL * 2);
    console.log("B12735 tester " + JSON.stringify({ atStart, atButton, end, givenAfter: h.given() - givenThen }));
    expect({ state: atStart.state, set: atStart.set, stopped: atStart.stopped }).toEqual({ state: "ready", set: "first", stopped: 2 });
    const third = h.of(P0)[2];
    expect(third.stopped).toBe(true);
    expect(third.end! - third.at).toBeGreaterThan(STALL - 0.1);
    expect(third.end! - third.at).toBeLessThan(STALL + 0.1);
    expect(atButton.buttonAt).not.toBeNull();
    expect(atButton.buttonAt! - third.end!).toBeLessThan(0.1);
    // BOUNDED: every ask of audio-0 was stopped, none is open, the browser is asked for no frame more.
    expect({ open: end.open, watched: end.watched, framesWaiting: end.framesWaiting, givenAfter: h.given() - givenThen, allStopped: h.of(P0).every((s) => s.stopped) })
      .toEqual({ open: 0, watched: 0, framesWaiting: 0, givenAfter: 0, allStopped: true });
  });

  it("the same with the game's draw looking too (as in the night): two looks a frame do not count twice", async () => {
    const h = host({ still: true, looseProbe: true });
    await h.frames(STALL * 3, { until: h.started, each: () => { watchAudioPackStalls!(h.clock.now); } });
    const took = h.of(P0).slice(0, 2).map((s) => Math.round((s.end! - s.at) * 100) / 100);
    console.log("B12735 two looks " + JSON.stringify({ took, at: h.see().startAt }));
    for (const t of took) { expect(t).toBeGreaterThan(STALL - 0.1); expect(t).toBeLessThan(STALL + 0.1); }
  });

  it("HIDDEN and KEPT before the seat, ten minutes: nothing counted; seen again, stopped after the seconds that were left", async () => {
    const h = host({ still: true, looseProbe: true });
    await h.frames(STALL * 3, { until: h.started });
    await h.frames(7);
    h.firstFrame();
    await h.frames(10);
    h.keep();
    await h.frames(600, { hidden: true });
    h.show();
    const hidden = h.see();
    const third = h.of(P0)[2];
    const rest = await h.frames(STALL, { until: () => third.stopped });
    console.log("B12735 hidden " + JSON.stringify({ hidden, rest }));
    expect({ stopped: hidden.stopped, button: hidden.buttonAt }).toEqual({ stopped: 2, button: null });
    expect(rest).toBeGreaterThan(STALL - 10 - 0.6);
    expect(rest).toBeLessThan(STALL - 10 + 0.1);
  });

  it("SHUT DOWN for good before the seat: nothing more stopped, nothing asked, no frame asked after", async () => {
    const h = host({ still: true, looseProbe: true });
    await h.frames(STALL * 3, { until: h.started });
    await h.frames(7);
    h.firstFrame();
    await h.frames(10);
    h.shut();
    await h.frames(1);
    const givenThen = h.given();
    const asksThen = h.sent.length;
    await h.frames(STALL * 3);
    const end = h.see();
    console.log("B12735 shut " + JSON.stringify({ end, givenAfter: h.given() - givenThen }));
    expect({ stopped: end.stopped, asks: h.sent.length, framesWaiting: end.framesWaiting, givenAfter: h.given() - givenThen }).toEqual({ stopped: 2, asks: asksThen, framesWaiting: 0, givenAfter: 0 });
  });

  it("B12747, the tester's second case: the OPENING's pack (audio-1), asked by the page at 'stage ready', brings half and stands still; the first drawn frame begins the sound's files: stopped after the trial's seconds with no frame of the game drawn, asked again at once, and \"Sit down\" comes on with nothing given up", async () => {
    const h = host({ looseProbe: true, opening: "first ask still" });
    await h.frames(1, { until: h.started });
    await h.frames(3);
    void prefetchDeferredPacks("./", undefined, "first");
    await h.frames(5.5);
    const before = h.see();
    h.firstFrame();
    const first = h.clock.now;
    await h.frames(STALL * 2, { until: h.button });
    const end = h.see();
    const givenThen = h.given();
    await h.frames(STALL * 2);
    const one = h.of(P1)[0];
    console.log("B12747 opening " + JSON.stringify({ before, end, firstFrameAt: Math.round(first * 100) / 100, givenAfter: h.given() - givenThen }));
    // Before the sound asks for a file of it, the page's own ask is not counted (no frame is asked of the browser for it).
    expect({ stopped: before.stopped, framesWaiting: before.framesWaiting }).toEqual({ stopped: 0, framesWaiting: 0 });
    expect(one.stopped).toBe(true);
    expect(one.end! - first).toBeGreaterThan(STALL - 0.1);
    expect(one.end! - first).toBeLessThan(STALL + 0.1);
    expect({ asksOfOpening: h.of(P1).length, again: h.of(P1)[1]?.cache, open: end.open, without: end.without, framesWaiting: end.framesWaiting, givenAfter: h.given() - givenThen })
      .toEqual({ asksOfOpening: 2, again: "reload", open: 0, without: 0, framesWaiting: 0, givenAfter: 0 });
    expect(end.buttonAt! - one.end!).toBeLessThan(0.5);
  });

  it("B12747, the opening's pack MOVING slowly before the seat (a piece every 25 s, 150 s in all): never stopped, one ask, the button's share comes", async () => {
    const h = host({ looseProbe: true, opening: "by hand" });
    await h.frames(1, { until: h.started });
    void prefetchDeferredPacks("./", undefined, "first");
    await h.frames(1);
    h.firstFrame();
    const s = h.of(P1)[0];
    const piece = Math.ceil(BYTES[P1].length / 6);
    for (let i = 0; i < 6 && !s.over; i++) { await h.frames(25); s.bytes(piece); }
    await h.frames(5);
    const end = h.see();
    console.log("B12747 opening moving " + JSON.stringify(end));
    expect({ stopped: end.stopped, asksOfOpening: h.of(P1).length, button: end.buttonAt !== null, without: end.without, framesWaiting: end.framesWaiting }).toEqual({ stopped: 0, asksOfOpening: 1, button: true, without: 0, framesWaiting: 0 });
  });

  it("B12747, LEFT (the page shut down for good) while the opening's pack stands still, and the browser closes its requests: nothing stopped by the page, nothing asked again, no frame asked after, no loose rejection", async () => {
    const h = host({ looseProbe: true, opening: "first ask still" });
    await h.frames(1, { until: h.started });
    void prefetchDeferredPacks("./", undefined, "first");
    await h.frames(1);
    h.firstFrame();
    await h.frames(10);
    const seen: unknown[] = [];
    const on = (e: unknown) => { seen.push(e); };
    process.on("unhandledRejection", on);
    h.shut();
    for (const s of h.sent) s.drop();
    await h.frames(1);
    const givenThen = h.given();
    await h.frames(STALL * 3);
    for (let i = 0; i < 4; i++) await flush();
    process.off("unhandledRejection", on);
    const end = h.see();
    console.log("B12747 left " + JSON.stringify({ end, givenAfter: h.given() - givenThen, loose: seen.length }));
    expect({ stopped: end.stopped, asksOfOpening: h.of(P1).length, framesWaiting: end.framesWaiting, givenAfter: h.given() - givenThen, loose: seen.length }).toEqual({ stopped: 0, asksOfOpening: 1, framesWaiting: 0, givenAfter: 0, loose: 0 });
  });

  it("MOVING slowly before the seat (a piece every 25 s): never stopped, one ask, the button's share comes", async () => {
    const h = host({ looseProbe: true });
    await h.frames(1, { until: h.started });
    resetPackCaches(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers();
    const g = host({ still: true, looseProbe: true });
    await g.frames(1);
    const s = g.of(P0)[0];
    const piece = Math.ceil(BYTES[P0].length / 12);
    for (let i = 0; i < 6 && !s.over; i++) { await g.frames(25); s.bytes(piece); }
    await g.frames(1);
    g.firstFrame();
    await g.frames(5);
    const end = g.see();
    console.log("B12735 moving " + JSON.stringify(end));
    expect({ state: end.state, set: end.set, stopped: end.stopped, asksOfRoom: g.of(P0).length, button: end.buttonAt !== null, without: end.without }).toEqual({ state: "ready", set: "first", stopped: 0, asksOfRoom: 1, button: true, without: 0 });
  });
});
