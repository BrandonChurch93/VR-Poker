// B12830 (talk_builder, a trial: S6b and S7 together over S5, not landed). What is expected when both are in:
// the body of a list of the packs that stands still is let go of after the same seconds as before (S6b), and a
// list that is then not in hand is a failed start on a site in packs only, never a start on the loose probe (S7);
// a site with its files loose goes on with them. Both probe files are on the site in every case here. The older
// files (talk.boot-stall, talk.preseat-stall, talk.start-stall, talk.pack-stall, talk.list-stall,
// talk.probe-packs) are not changed by this one.
// B12840: where the list that is not in hand was LET GO OF for standing still at its last ask, the probe's failed
// ask is its last one: the start fails then, with no wait and no further ask of the list (as talk.list-stall
// holds: the start ends the trial's seconds after the list's last ask). A list that was refused or is not there
// is asked as before.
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
const LOOSE_LIST = { [MAN]: text({ ...COMPACT, compact: false }) };
type H = ReturnType<typeof host>;
const r2 = (n: number | null | undefined) => (n == null ? null : Math.round(n * 100) / 100);
/** What the start spent: requests made of each file, and how long each list's ask stood before it was let go of. */
const spent = (h: H) => ({
  packs: h.of(MAN).length, index: h.of(IDX).length, first: h.of(P1).length, second: h.of(P2).length, looseProbes: h.of(PROBE).length + h.of(PROBE2).length,
  letGoAfter: [...h.of(MAN), ...h.of(IDX)].filter((x) => x.ended !== undefined).map((x) => r2(x.ended! - x.at)),
});
const run = async (how: Partial<Record<string, How[]>>, o: Parameters<typeof host>[1], seconds = 400) => {
  const h = host(how, o);
  await h.frames(seconds, { until: h.started });
  const s = h.see();
  const asksThen = h.sent.length;
  await h.frames(120);
  const end = h.see();
  const row = { state: s.state, set: s.set, at: s.at, mustFail: s.mustFail, sat: h.sound.sitDown(), ...spent(h), more: h.sent.length - asksThen, open: end.open, counted: end.counted, watched: end.watched, lists: end.lists, frames: end.framesWaiting };
  return { h, s, row };
};
const NOTHING_LEFT = { more: 0, open: 0, counted: 0, watched: 0, lists: 0, frames: 0 };

describe("S6b and S7 together, a list of the packs whose BODY stands still at every ask (head in, both loose probes on the site)", () => {
  it("the storage-free build, the list of packs: let go of after the trial's seconds each time, then the failed start; no pack, no loose probe, nothing left", async () => {
    const { row } = await run({ [MAN]: ["head only"] }, { embedded: true });
    console.log("B12830 packs-only, packs list body still " + JSON.stringify(row));
    expect(row).toEqual({ state: "nothing-shipped", set: null, at: 60.08, mustFail: true, sat: false, packs: 2, index: 0, first: 0, second: 0, looseProbes: 0, letGoAfter: [30.03, 30.03], ...NOTHING_LEFT });
  });
  it("the storage-free build, the list of what is in the packs: let go of after the trial's seconds each time (two asks, no third and no wait), then the failed start", async () => {
    const { row } = await run({ [IDX]: ["head only"] }, { embedded: true });
    console.log("B12830 packs-only, index body still " + JSON.stringify(row));
    expect(row).toEqual({ state: "nothing-shipped", set: null, at: 60.08, mustFail: true, sat: false, packs: 1, index: 2, first: 0, second: 0, looseProbes: 0, letGoAfter: [30.03, 30.03], ...NOTHING_LEFT });
  });
  it("a compact list on a page not built storage-free, the list of what is in the packs: the same failed start", async () => {
    const { row } = await run({ [IDX]: ["head only"] }, { embedded: false });
    expect(row).toEqual({ state: "nothing-shipped", set: null, at: 60.08, mustFail: true, sat: false, packs: 1, index: 2, first: 0, second: 0, looseProbes: 0, letGoAfter: [30.03, 30.03], ...NOTHING_LEFT });
  });
  it("packs that are an extra beside the loose files, the list of what is in the packs: let go of twice, then ready by the loose probe (its files are loose)", async () => {
    const { row } = await run({ [IDX]: ["head only"] }, { embedded: false, bytes: LOOSE_LIST });
    console.log("B12830 loose, index body still " + JSON.stringify(row));
    expect(row).toEqual({ state: "ready", set: "first", at: 60.08, mustFail: false, sat: true, packs: 1, index: 2, first: 0, second: 0, looseProbes: 1, letGoAfter: [30.03, 30.03], ...NOTHING_LEFT });
    expect(await packsModule.canFetchLooseAudio("audio/opus/voice/E1.01.ogg")).toBe(true);
  });
  it("a page not built storage-free, the list of packs: let go of once, then ready by the loose probe (its files are loose)", async () => {
    const { row } = await run({ [MAN]: ["head only"] }, { embedded: false });
    console.log("B12830 loose, packs list body still " + JSON.stringify(row));
    expect(row).toEqual({ state: "ready", set: "first", at: 30.05, mustFail: false, sat: true, packs: 1, index: 0, first: 0, second: 0, looseProbes: 1, letGoAfter: [30.03], ...NOTHING_LEFT });
  });
  it("the storage-free build, the body still on the FIRST ask only: let go of, asked again at once, ready from the pack, the loose probe never asked", async () => {
    for (const file of [MAN, IDX]) {
      const { row } = await run({ [file]: ["head only", "ok"] }, { embedded: true });
      expect({ state: row.state, set: row.set, at: row.at, first: row.first, looseProbes: row.looseProbes, letGoAfter: row.letGoAfter, open: row.open }).toEqual({ state: "ready", set: "first", at: 30.05, first: 1, looseProbes: 0, letGoAfter: [30.03], open: 0 });
      resetPackCaches(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals();
    }
  });
});

describe("S6b and S7 together, the list of what is in the packs MISSING: a site in packs only against a site with its files loose", () => {
  for (const way of ["refused", "404"] as How[]) {
    it(`the storage-free build, ${way} at every ask: the failed start, no pack and no loose file asked`, async () => {
      const { row } = await run({ [IDX]: [way] }, { embedded: true });
      console.log(`B12830 packs-only, index ${way} ` + JSON.stringify(row));
      expect(row).toEqual({ state: "nothing-shipped", set: null, at: 4.02, mustFail: true, sat: false, packs: 1, index: 3, first: 0, second: 0, looseProbes: 0, letGoAfter: [], ...NOTHING_LEFT });
    });
    it(`packs that are an extra beside the loose files, ${way} at every ask: ready by the loose probe, at once`, async () => {
      const { row } = await run({ [IDX]: [way] }, { embedded: false, bytes: LOOSE_LIST });
      console.log(`B12830 loose, index ${way} ` + JSON.stringify(row));
      expect(row).toEqual({ state: "ready", set: "first", at: 0.02, mustFail: false, sat: true, packs: 1, index: 2, first: 0, second: 0, looseProbes: 1, letGoAfter: [], ...NOTHING_LEFT });
    });
  }
  for (const embedded of [true, false]) {
    it(`${embedded ? "the storage-free build" : "a compact list on a page not built storage-free"}, the list in hand and the probes in NO pack: the loose probe is the probe, as before; ready with the first set`, async () => {
      const { row } = await run({}, { embedded, bytes: { [IDX]: text({ ...INDEX, entries: { "audio/opus/sfx/bed.neon.ogg": [0, 0, GOOD[P1].length], "audio/mp3/sfx/bed.neon.mp3": [1, 0, GOOD[P2].length] } }) } });
      console.log("B12830 probe in no pack " + JSON.stringify(row));
      expect(row).toEqual({ state: "ready", set: "first", at: 0.02, mustFail: false, sat: true, packs: 1, index: 1, first: 0, second: 0, looseProbes: 1, letGoAfter: [], ...NOTHING_LEFT });
    });
  }
});

describe("S6b and S7 together, a new visit after a failed start: what the old visit left cannot answer for it", () => {
  for (const [name, file] of [["the list of packs", MAN], ["the list of what is in the packs", IDX]] as [string, string][]) {
    it(`${name} with NO HEAD at the first visit (left with the browser): its answer coming late, whole, in the middle of the new visit, is not taken; the new visit is ready only by its own ask`, async () => {
      const first = host({ [file]: ["no head"] }, { embedded: true });
      await first.frames(400, { until: first.started });
      expect({ state: first.see().state, open: first.see().open, of: first.of(file).length }).toEqual({ state: "nothing-shipped", open: 1, of: 1 });
      const old = first.of(file)[0];
      // The new visit: what was kept is cleared, a new sound is made. Its own ask of the same list has only its head.
      resetPackCaches(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals();
      const next = host({ [file]: ["head only"] }, { embedded: true });
      await next.frames(2);
      expect({ started: next.started(), own: next.of(file).length }).toEqual({ started: false, own: 1 });
      // The old visit's request answers now, whole and good.
      old.whole();
      await next.frames(5);
      expect({ started: next.started(), own: next.of(file).length, first: next.of(P1).length, oldSaid: old.said }).toEqual({ started: false, own: 1, first: 0, oldSaid: "whole" });
      expect(first.see().state).toBe("nothing-shipped");
      // Its own answer comes: ready from the pack.
      next.of(file)[0].whole();
      await next.frames(5, { until: next.started });
      const end = next.see();
      expect({ state: end.state, set: end.set, own: next.of(file).length, first: next.of(P1).length, looseProbes: next.of(PROBE).length, open: end.open, lists: end.lists, counted: end.counted }).toEqual({ state: "ready", set: "first", own: 1, first: 1, looseProbes: 0, open: 0, lists: 0, counted: 0 });
    });
    it(`${name} with its BODY still at the first visit: cleared for the new visit it is let go of at once and closed; the new visit asks its own and is ready`, async () => {
      const first = host({ [file]: ["head only"] }, { embedded: true });
      await first.frames(10);
      const old = first.of(file)[0];
      expect({ started: first.started(), said: old.said }).toEqual({ started: false, said: "open" });
      resetPackCaches(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals();
      expect(old.said).toBe("let go");
      const next = host({}, { embedded: true });
      await next.frames(5, { until: next.started });
      const end = next.see();
      expect({ state: end.state, set: end.set, own: next.of(file).length, open: end.open, lists: end.lists }).toEqual({ state: "ready", set: "first", own: 1, open: 0, lists: 0 });
      expect(first.started() ? first.see().state : "not yet").not.toBe("ready");
    });
  }
});

// B12840. Which failed list ends the start at once, and which is asked again as before (the storage-free build,
// both loose probes on the site, the list of what is in the packs).
describe("B12840: a list let go of for standing still ends the start with no further ask; a list that failed otherwise is asked as before", () => {
  const SEEN = (row: Awaited<ReturnType<typeof run>>["row"]) => ({ state: row.state, at: row.at, mustFail: row.mustFail, sat: row.sat, index: row.index, first: row.first, looseProbes: row.looseProbes, letGoAfter: row.letGoAfter, more: row.more, open: row.open, lists: row.lists, frames: row.frames });
  it("still at the first ask, REFUSED at the second: not ended at once; the start's own last ask after its wait, as for a refused list", async () => {
    const { row } = await run({ [IDX]: ["head only", "refused"] }, { embedded: true });
    console.log("B12840 still then refused " + JSON.stringify(row));
    expect(SEEN(row)).toEqual({ state: "nothing-shipped", at: 34.05, mustFail: true, sat: false, index: 3, first: 0, looseProbes: 0, letGoAfter: [30.03], more: 0, open: 0, lists: 0, frames: 0 });
  });
  it("still at the first ask, refused at the second, WHOLE at the start's last ask: ready from the pack (the wait is kept for a list that failed otherwise)", async () => {
    const { row } = await run({ [IDX]: ["head only", "refused", "ok"] }, { embedded: true });
    console.log("B12840 still, refused, whole " + JSON.stringify(row));
    expect(SEEN(row)).toEqual({ state: "ready", at: 34.05, mustFail: false, sat: true, index: 3, first: 1, looseProbes: 0, letGoAfter: [30.03], more: 0, open: 0, lists: 0, frames: 0 });
  });
  it("REFUSED at the first ask, still at the second: let go of after the trial's seconds, and the start fails then (two asks, no wait, no third)", async () => {
    const { row } = await run({ [IDX]: ["refused", "head only"] }, { embedded: true });
    console.log("B12840 refused then still " + JSON.stringify(row));
    expect(SEEN(row)).toEqual({ state: "nothing-shipped", at: 30.05, mustFail: true, sat: false, index: 2, first: 0, looseProbes: 0, letGoAfter: [30.03], more: 0, open: 0, lists: 0, frames: 0 });
  });
  it("still at both asks, though a third would come whole: the start fails after the second, the third is never asked (the way back is the failed start's own)", async () => {
    const { row } = await run({ [IDX]: ["head only", "head only", "ok"] }, { embedded: true });
    console.log("B12840 still twice, third whole " + JSON.stringify(row));
    expect(SEEN(row)).toEqual({ state: "nothing-shipped", at: 60.08, mustFail: true, sat: false, index: 2, first: 0, looseProbes: 0, letGoAfter: [30.03, 30.03], more: 0, open: 0, lists: 0, frames: 0 });
  });
});
