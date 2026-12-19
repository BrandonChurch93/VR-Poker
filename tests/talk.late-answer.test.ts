// B12916 (talk_builder, a trial over S9, not landed). A list the start reads before any sound pack (the list of
// packs, the list of what is in the packs) that gives NO HEAD, and whose answer then comes late:
//   - while the start still waits, the late answer is used: one request of that list in all, a ready start;
//   - after the start answered that it FAILED, or after the page was left for good, the late answer starts no ask
//     of a probe's pack and no ask of a loose probe, and the start stays failed.
// The time at which the start fails is not this trial's: it is written down here as S9 gives it and is not moved.
//
// REAL: src/sound/index.ts, the loader, src/core/packs.ts, the list of sounds (public/audio/manifest.json).
// MADE UP: the site (two packs of one probe each, fed by hand), the audio, the browser's frames, the clocks.
// Nothing waits on a real clock.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createSound } from "../src/sound/index";
import { FakeAudio, fakeFile } from "../src/sound/testing/fake-audio";
import { resetPackCaches } from "../src/core/packs";

const LIST = "audio/manifest.json";
const MAN = "packs/manifest.json";
const IDX = "packs/audio-index.json";
const P1 = "packs/audio-0.bin";
const P2 = "packs/audio-8.bin";
const NAMES: Record<string, string> = { [LIST]: "sounds", [MAN]: "packs", [IDX]: "index", [P1]: "first pack", [P2]: "second pack", "audio/opus/decode-test.ogg": "loose probe", "audio/mp3/decode-test.mp3": "loose probe 2" };
const text = (o: unknown) => new TextEncoder().encode(typeof o === "string" ? o : JSON.stringify(o));
const BYTES: Record<string, Uint8Array<ArrayBuffer>> = { [P1]: new Uint8Array(fakeFile("opus", 0.25)), [P2]: new Uint8Array(fakeFile("mp3", 0.25)) };
BYTES[LIST] = text(readFileSync("public/audio/manifest.json", "utf8"));
BYTES[MAN] = text({ v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: [P1, P2], audioIndex: IDX, sizes: {} });
BYTES[IDX] = text({ v: 1, packs: [P1, P2], firstLoadPacks: 1, entries: { "audio/opus/decode-test.ogg": [0, 0, BYTES[P1].length], "audio/mp3/decode-test.mp3": [1, 0, BYTES[P2].length] } });

interface Sent { file: string; over: boolean; said: string; at: number; whole(): void }
const flush = () => new Promise<void>((go) => setImmediate(go));

/** A site where `held` gives no head until the test sends it whole. Every ask is written down, also one the site says 404 to. */
const host = (held: string) => {
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  const heard: Record<string, ((e: { persisted?: boolean }) => void) | undefined> = {};
  vi.stubGlobal("addEventListener", (type: string, fn: (e: { persisted?: boolean }) => void) => { heard[type] = fn; });
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const perf = { ms: 1000 };
  vi.spyOn(performance, "now").mockImplementation(() => perf.ms);
  const clock = { now: 0 };
  let queue: (() => void)[] = [];
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => { queue.push(f); return queue.length; });
  vi.stubGlobal("cancelAnimationFrame", () => { queue = []; });
  const sent: Sent[] = [];
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const file = String(url).replace(/^\.\//, "");
    const all = BYTES[file];
    if (!all) { sent.push({ file, over: true, said: "404", at: clock.now, whole: () => {} }); return Promise.resolve(new Response("", { status: 404 })); }
    return new Promise<Response>((answer, refuse) => {
      const s: Sent = { file, over: false, said: "open", at: clock.now, whole: () => { if (s.over) return; s.over = true; s.said = "whole"; answer(new Response(all)); } };
      init?.signal?.addEventListener("abort", () => { if (s.over) return; s.over = true; s.said = "stopped"; refuse(new DOMException("The operation was aborted.", "AbortError")); });
      sent.push(s);
      if (file !== held) s.whole();
    });
  });
  const sound = createSound({ makeAudio: () => new FakeAudio(), now: () => clock.now, log: () => {} }, { shipped: true });
  let start: { state: string; set: string | null } | null = null;
  let answeredAt: number | null = null;
  void sound.prepare({ deferLoad: true }).then((s: { state: string; set: string | null }) => { start = s; answeredAt = clock.now; });
  const frames = async (seconds: number, until?: () => boolean) => {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      clock.now += 1 / 60;
      perf.ms += 1000 / 60;
      vi.advanceTimersByTime(1000 / 60);
      const q = queue; queue = []; for (const f of q) f();
      await flush();
      if (until?.()) break;
    }
    await flush();
  };
  const see = () => {
    const s = start as { state: string; set: string | null } | null;
    return { state: s?.state ?? "not yet", set: s?.set ?? null, mustFail: sound.mustFail(), at: answeredAt === null ? null : Math.round(answeredAt * 100) / 100 };
  };
  const names = (from = 0) => sent.slice(from).map((x) => NAMES[x.file] ?? x.file);
  return { sent, frames, see, sound, names, started: () => start !== null, of: (file: string) => sent.filter((s) => s.file === file),
    shut: () => heard.pagehide?.({ persisted: false }), keep: () => heard.pagehide?.({ persisted: true }), show: () => heard.pageshow?.({ persisted: true }) };
};

afterEach(() => {
  resetPackCaches();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const LISTS: [string, string][] = [["the list of packs", MAN], ["the list of what is in the packs", IDX]];
/** What must never be asked by a start that is over: a probe's pack, or a probe as a file of its own. */
const PROBE_WORK = ["first pack", "second pack", "loose probe", "loose probe 2"];
/** The second at which S9 answers the failed start for a list that never gives a head (measured on S9; not moved here). */
const FAILS_AT = 184.18;

describe("B12916: a list with no head whose answer comes late", () => {
  for (const [name, file] of LISTS) {
    // At 40 s the first set's second ask is the one waiting; at 100 s the first set's three asks were all let go
    // of (S5's rule, not moved here) and the second set's is waiting: the start is ready with that set.
    for (const [late, set, pack, not] of [[40, "first", P1, P2], [100, "second", P2, P1]] as [number, string, string, string][]) {
      it(`${name}: its answer comes whole at ${late} s, while the start still waits: it is used, one request of it in all, a ready start (${set} set)`, async () => {
        const h = host(file);
        await h.frames(late);
        expect(h.see().state).toBe("not yet");
        expect(h.of(file)).toHaveLength(1);
        expect(h.names().filter((n) => PROBE_WORK.includes(n))).toEqual([]);
        h.of(file)[0].whole();
        await h.frames(2, h.started);
        const end = h.see();
        console.log(`B12916 useful ${name} ${late} ` + JSON.stringify({ ...end, asks: h.names() }));
        expect(end).toMatchObject({ state: "ready", set, mustFail: false });
        expect(end.at).toBeGreaterThanOrEqual(late);
        expect(end.at).toBeLessThan(late + 0.1);
        expect(h.of(file)).toHaveLength(1);
        expect(h.of(pack)).toHaveLength(1);
        // The pack of a set whose asks were let go of is not fetched for nothing.
        expect(h.of(not)).toHaveLength(0);
        expect(h.of(IDX)).toHaveLength(1);
        expect(h.names().filter((n) => n.startsWith("loose"))).toEqual([]);
      });
    }

    it(`${name}: no head, a FAILED start at the second S9 gives; its answer then comes whole: no probe's pack, no loose probe, the start stays failed`, async () => {
      const h = host(file);
      await h.frames(900, h.started);
      const failed = h.see();
      expect(failed).toMatchObject({ state: "nothing-shipped", mustFail: true, at: FAILS_AT });
      expect(h.of(file)).toHaveLength(1);
      const before = h.sent.length;
      const probeWorkBefore = h.names().filter((n) => PROBE_WORK.includes(n));
      h.of(file)[0].whole();
      await h.frames(60);
      const after = h.names(before);
      console.log(`B12916 after failure ${name} ` + JSON.stringify({ ...h.see(), probeWorkBefore, newAsks: after }));
      expect(after.filter((n) => PROBE_WORK.includes(n))).toEqual([]);
      // The index that follows a late list of packs is src/core/packs.ts's own step (one small list, no sound): it
      // is not this trial's to stop. Nothing else is asked.
      expect(after.filter((n) => n !== "index")).toEqual([]);
      expect(after.length).toBeLessThanOrEqual(file === MAN ? 1 : 0);
      expect(h.see()).toMatchObject({ state: "nothing-shipped", mustFail: true, at: FAILS_AT });
      expect(h.sound.sitDown()).toBe(false);
      // The page is kept by the browser and shown again: still nothing.
      const then = h.sent.length;
      h.keep();
      h.show();
      await h.frames(60);
      expect(h.names(then).filter((n) => PROBE_WORK.includes(n))).toEqual([]);
      expect(h.see()).toMatchObject({ state: "nothing-shipped", mustFail: true });
    });

    it(`${name}: no head, the page is left for good at 10 s, its answer comes whole at 20 s: nothing more is asked`, async () => {
      const h = host(file);
      await h.frames(10);
      h.shut();
      await h.frames(10);
      const before = h.sent.length;
      h.of(file)[0].whole();
      await h.frames(60);
      console.log(`B12916 left ${name} ` + JSON.stringify({ ...h.see(), newAsks: h.names(before) }));
      expect(h.names(before)).toEqual([]);
      expect(h.names().filter((n) => PROBE_WORK.includes(n))).toEqual([]);
      expect(h.sound.sitDown()).toBe(false);
    });
  }
});
