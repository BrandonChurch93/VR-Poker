// THE PAGE'S OWN SOUND ASKS FOR A WORDLESS SOUND WHILE THE MAN WAITS (the lead's B11507, Dec 18, 2026): the live
// path, run, not read. Made as tests/talk.pagewire.test.ts makes it: the page's one sound (src/sound/index.ts,
// `sound`) is started the way the page starts it, no part handed in; a made-up AudioContext and a made-up `fetch`
// stand where the browser's are; the night is made by the game's own maker (startNight -> createEngine ->
// makeSystems in src/core/systems.ts) in live play, the made-up player playing, and the page's own draw is called
// once a tick. The loader's clock stands still. Nobody presses or dispatches anything.
//   1. THE WIRE. Every wordless sound of the first ticks of the night whose file was not decoded when the man
//      began to wait: the page's draw has it decoded before its row, and its voice starts on the draw that reads
//      the row.
//   2. THE CONTROL. The same night with the reader taken back out of the page's sound (`setSoundsWanted(null)`,
//      which is what a tree without the handing-in line of src/core/systems.ts is): the file is not decoded when
//      its row is read and its voice starts a draw later. The world's rows are the same rows on the same ticks.
//   3. A FILE THE BROWSER IS SLOW TO DECODE. The first of those sounds, its decode ending only some ticks after
//      its row was read: asking sooner must not change what the player does with a late file. With the reader and
//      without it the voice starts on the same tick, at the same place in its file, and never before the decode ended.
// Where the mend is not in the tree, row 1 FAILS on its assertions; it does not skip. Nobody here can hear.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";

const listBytes = readFileSync("public/audio/manifest.json");
const list = JSON.parse(listBytes.toString("utf8")) as { items: Record<string, { pieces?: { file: string; seconds: number }[] }> };
const seconds = new Map<string, number>();
for (const item of Object.values(list.items ?? {})) for (const p of item.pieces ?? []) seconds.set(p.file, p.seconds);
const tickHz = clockNumbers(config).tickHz;
const enc = new TextEncoder();
const bytesOf = (text: string) => { const b = enc.encode(text); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };
const browser = { contexts: [] as FakeAudio[], fileOf: new WeakMap<object, string>(), late: null as { file: string; gate: Promise<void>; asked: number } | null };

beforeAll(() => {
  vi.stubGlobal(
    "AudioContext",
    class extends FakeAudio {
      constructor(_options?: object) {
        super();
        browser.contexts.push(this);
      }
      // Each decoded buffer remembers the file it came from (a made-up file carries its own name).
      async decodeAudioData(bytes: ArrayBuffer) {
        const file = new TextDecoder().decode(new Uint8Array(bytes)).split(" ")[4];
        // A file the browser is slow to decode: the decode ends only when the night opens the gate.
        if (browser.late && file === browser.late.file) { browser.late.asked++; await browser.late.gate; }
        const buffer = await super.decodeAudioData(bytes);
        browser.fileOf.set(buffer as unknown as object, file!);
        return buffer;
      }
    },
  );
  vi.stubGlobal("performance", { now: () => 0 });
  vi.stubGlobal("fetch", async (input: unknown) => {
    const url = String(input);
    const answer = (status: number, bytes: ArrayBuffer | null) => ({ ok: status === 200, status, headers: { get: () => "application/octet-stream" }, arrayBuffer: async () => bytes as ArrayBuffer, json: async () => { throw new Error("no json"); }, text: async () => "" });
    if (url.endsWith("audio/manifest.json")) return answer(200, listBytes.buffer.slice(listBytes.byteOffset, listBytes.byteOffset + listBytes.byteLength) as ArrayBuffer);
    const m = /audio\/(opus|mp3)\/(.*)\.(ogg|mp3)$/.exec(url);
    if (!m) return answer(404, null);
    return answer(200, bytesOf(`FAKE opus ${seconds.get(m[2]!) ?? 0.1} 1 ${m[2]}`));
  });
});
afterAll(() => vi.unstubAllGlobals());

const SEED = 2;
/** The wordless sounds asked of one night before it is stopped (MEASURED Dec 18, 2026: seed 2 makes its second on tick 39,619), and the most ticks it is run. */
const ASKED = 2;
const MOST = 60 * 60 * 12;
interface Seen { id: string; rowTick: number; readTick: number; waitedFrom: number | null; loadedWhenWaiting: boolean | null; loadedBeforeRow: boolean; loadedAtRead: boolean; voiceTick: number | null; voiceOffset: number | null }

/**
 * One night of live play on the page's own sound, to its first `asked` wordless sounds. `handedIn` false: the reader
 * is taken back out. `late`: the decode of that sound's file ends only `ticks` ticks after its first row was read,
 * and the night is run no further than `LATE_LOOK` ticks past that row.
 */
const LATE_LOOK = 600;
const pageNight = async (handedIn: boolean, asked = ASKED, late: { id: string; ticks: number } | null = null) => {
  vi.resetModules();
  browser.contexts = [];
  let openGate: (() => void) | null = null;
  let openedAt: number | null = null;
  browser.late = late ? { file: `voice/${late.id}`, gate: new Promise<void>((done) => { openGate = done; }), asked: 0 } : null;
  const { sound, system } = await import("../src/sound");
  const { startNight } = await import("../src/capture/worldtake");
  const faces = (await import("../src/faces/wordless")) as unknown as { wordlessWantedOf?: (w: unknown) => readonly { id: string; man: string; from: number; until: number }[]; wordlessOf: (w: unknown) => readonly { id: string; tick: number }[] };
  const start = await sound.prepare();
  expect(start.state, JSON.stringify(start)).toBe("ready");
  // The page's own loading of the word times (src/main.ts, loadWordTimes), in this run's own modules.
  const { wordTimesList } = await import("../src/capture/wordtimes");
  const { useWordlessStarts } = await import("../src/faces/laugh-sound");
  const { useWordTimes } = await import("../src/talk/captions");
  const { LINE } = await import("../src/talk/data");
  const timesList = wordTimesList(LINE.keys(), (lineId: string) => sound.lineTiming(lineId));
  useWordTimes(timesList);
  useWordlessStarts(timesList);
  for (let i = 0, last = -1; i < 400; i++) {
    await settle(20);
    const now = sound.stats().loader?.decodedLineMegabytes ?? 0;
    if (now === last && i > 5) break;
    last = now;
  }
  expect(sound.sitDown()).toBe(true);
  const audio = browser.contexts[0]!;
  const night = startNight({ preset: "night.first", seed: SEED, mode: "live", autoplay: true } as Parameters<typeof startNight>[0]);
  expect(night.engine.world.mode).not.toBe("capture");
  // The control: what the maker handed in is taken back out of the page's sound. Nothing else differs.
  const setter = (sound as unknown as { setSoundsWanted?: (fn: null) => void }).setSoundsWanted;
  if (!handedIn) setter?.(null);
  const seen: Seen[] = [];
  const waiting = new Map<string, { from: number; loaded: boolean }>();
  const rows: string[] = [];
  let seenRows = 0;
  let seenStarts = 0;
  for (let t = 0; t < MOST && seen.filter((s) => s.voiceTick !== null).length < asked; t++) {
    night.engine.step(1);
    const w = night.engine.world;
    if (w.game.over) break;
    const lateRow = late ? seen.find((s) => s.id === late.id) : undefined;
    if (late && lateRow && openedAt === null && w.tick >= lateRow.readTick + late.ticks) { openedAt = w.tick; openGate!(); }
    if (lateRow && w.tick > lateRow.readTick + LATE_LOOK) break;
    const fresh: Seen[] = [];
    for (; seenRows < w.sound.events.length; seenRows++) {
      const e = w.sound.events[seenRows]!;
      if (e.kind !== "line" || !String(e.key).startsWith("wordless:")) continue;
      rows.push(`${e.tick} ${e.action} ${e.id} ${e.key}`);
      if (e.action !== "play") continue;
      const waited = waiting.get(e.id) ?? null;
      waiting.delete(e.id);
      fresh.push({ id: e.id, rowTick: e.tick, readTick: w.tick, waitedFrom: waited?.from ?? null, loadedWhenWaiting: waited?.loaded ?? null, loadedBeforeRow: sound.isLineLoaded(e.id), loadedAtRead: false, voiceTick: null, voiceOffset: null });
    }
    // What the faces hold on this tick (read only), before the page's draw of this tick: a want that is new is
    // noted with the tick and whether its file is decoded; one that is held no more (made, above, or dropped) is forgotten.
    const now = faces.wordlessWantedOf?.(w) ?? [];
    for (const id of [...waiting.keys()]) if (!now.some((want) => want.id === id)) waiting.delete(id);
    for (const want of now) if (!waiting.has(want.id)) waiting.set(want.id, { from: w.tick, loaded: sound.isLineLoaded(want.id) });
    audio.currentTime = w.tick / tickHz;
    system.draw?.(w, { tick: w.tick, shutter: 0, next: null, frame: -1 } as never);
    await settle();
    for (const s of fresh) s.loadedAtRead = sound.isLineLoaded(s.id);
    seen.push(...fresh);
    for (; seenStarts < audio.starts.length; seenStarts++) {
      const file = browser.fileOf.get(audio.starts[seenStarts]!.buffer as unknown as object);
      if (!file?.startsWith("voice/")) continue;
      const mine = seen.find((s) => s.id === file.slice(6) && s.voiceTick === null);
      if (mine) { mine.voiceTick = w.tick; mine.voiceOffset = audio.starts[seenStarts]!.started?.offset ?? null; }
    }
  }
  if (openGate) (openGate as () => void)();
  const stats = sound.stats();
  return { openedAt, decodesAsked: browser.late?.asked ?? 0, seen, rows, last: night.engine.world.tick, hasSetter: typeof setter === "function", hasReader: typeof faces.wordlessWantedOf === "function", notLoaded: stats.player?.notLoaded ?? null, late: stats.player?.late ?? null };
};
const short = (s: Seen) => `${s.id} row ${s.rowTick} read ${s.readTick}: waited from ${s.waitedFrom} (file then ${s.loadedWhenWaiting ? "decoded" : "not decoded"}), ${s.loadedBeforeRow ? "decoded" : "NOT decoded"} before its row, voice on ${s.voiceTick}`;

let withIt: ReturnType<typeof pageNight> | null = null;
const theNight = () => (withIt ??= pageNight(true));

test("1. the wire: a wordless sound whose file was not decoded when the man began to wait is decoded before its row, and its voice starts on the draw that reads the row", async () => {
  const n = await theNight();
  console.log(`RECEIPT 1 wordless wire, seed ${SEED}, live play, ${n.last} ticks, the reader handed in by the maker: ${n.seen.map(short).join("; ")}; player notLoaded ${n.notLoaded}, late ${n.late}`);
  expect(n.hasReader, "src/faces/wordless.ts has wordlessWantedOf").toBe(true);
  expect(n.hasSetter, "the page's sound has setSoundsWanted").toBe(true);
  expect(n.seen.length, "wordless sounds in the ticks run").toBeGreaterThanOrEqual(ASKED);
  // The ones the page could not have had already: not decoded when the man began to wait.
  const cold = n.seen.filter((s) => s.loadedWhenWaiting === false);
  expect(cold.length, "none of them had its file not decoded when the man began to wait: the night shows nothing").toBeGreaterThan(0);
  expect(n.seen.filter((s) => s.waitedFrom === null).map(short), "a wordless sound the faces never held a want of").toEqual([]);
  expect(n.seen.filter((s) => !s.loadedBeforeRow).map(short), "not decoded before its row").toEqual([]);
  expect(n.seen.filter((s) => s.voiceTick !== s.readTick).map(short), "voice not started on the draw that read its row").toEqual([]);
  expect(n.seen.filter((s) => s.waitedFrom !== null && s.waitedFrom >= s.rowTick).map(short), "the want was not held before the row").toEqual([]);
}, 900_000);

test("2. the control: with the reader taken back out, the same sounds are not decoded at their rows and start a draw late; the world's rows are the same", async () => {
  const on = await theNight();
  const off = await pageNight(false);
  console.log(`RECEIPT 2 wordless wire, seed ${SEED}, live play, ${off.last} ticks, the reader taken out: ${off.seen.map(short).join("; ")}; player notLoaded ${off.notLoaded}, late ${off.late}`);
  expect(off.rows, "the world's wordless rows, with and without").toEqual(on.rows);
  const cold = off.seen.filter((s) => s.loadedWhenWaiting === false);
  expect(cold.length, "no sound was seen waiting with its file not decoded (a tree without the faces' reader shows none): the control has nothing to say").toBeGreaterThan(0);
  expect(cold.filter((s) => s.loadedBeforeRow).map(short), "decoded before its row with nobody asking").toEqual([]);
  expect(cold.filter((s) => s.voiceTick === null || s.voiceTick <= s.readTick).map(short), "on time without the reader: the control shows nothing").toEqual([]);
}, 900_000);

test("3. a file the browser is slow to decode: with the reader and without it the late voice starts on the same tick at the same place in its file, never before its decode ended", async () => {
  const first = (await theNight()).seen[0]!;
  const LATE = 5;
  const on = await pageNight(true, 1, { id: first.id, ticks: LATE });
  const off = await pageNight(false, 1, { id: first.id, ticks: LATE });
  const tell = (n: Awaited<ReturnType<typeof pageNight>>) => { const s = n.seen.find((x) => x.id === first.id); return s ? `row ${s.rowTick} read ${s.readTick}, decode ended on tick ${n.openedAt} (asked ${n.decodesAsked} time(s)), voice on ${s.voiceTick} at ${s.voiceOffset} s into the file; player notLoaded ${n.notLoaded}, late ${n.late}` : "no row"; };
  console.log(`RECEIPT 3 wordless wire, seed ${SEED}, ${first.id}, its decode ending ${LATE} ticks after its row was read: WITH the reader: ${tell(on)}. WITHOUT: ${tell(off)}`);
  const [a, b] = [on.seen.find((x) => x.id === first.id), off.seen.find((x) => x.id === first.id)];
  expect(a, "the row with the reader").toBeDefined();
  expect(b, "the row without").toBeDefined();
  expect(on.openedAt, "the gate was opened").not.toBeNull();
  expect([a!.rowTick, a!.readTick]).toEqual([b!.rowTick, b!.readTick]);
  expect(on.openedAt).toBe(off.openedAt);
  // The same end for the row both ways: the same tick and place in the file, or no voice at all both ways.
  expect([a!.voiceTick, a!.voiceOffset]).toEqual([b!.voiceTick, b!.voiceOffset]);
  if (a!.voiceTick !== null) expect(a!.voiceTick).toBeGreaterThanOrEqual(on.openedAt as number);
  // The reader asked for it while the man waited; without it nobody asked before the row.
  expect(a!.loadedBeforeRow).toBe(false);
  expect(on.decodesAsked).toBeGreaterThanOrEqual(1);
}, 900_000);
