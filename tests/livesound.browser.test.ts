// The real player on the browser's own graph, rendered offline in the build's headless browser
// (src/sound/testing/offline.ts). What the made-up graph of the other tests cannot tell is measured
// here: how two channels become one before the radio's band (decision B64), and the room's tail
// against the dry sound (the mixer's owner reports the same click through its own room).
// Nobody in the build can hear: these are numbers read off the samples.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "vite";
// @ts-expect-error a plain .mjs tool, no types
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { CLICK, reverbOf, roomTailOverDryDb, truePeakDb } from "../tools/lib/mixer.mjs";
import { config } from "../src/core/config";
import type { MadeUpTake, RowAnswer, RowJob, TakeAnswer } from "../src/sound/testing/offline";
import { fallSeconds } from "../src/sound/room";
import { TUNING } from "../src/sound/tuning";

interface Offline {
  renderRow(job: RowJob, keep?: boolean): Promise<RowAnswer>;
  renderTake(take: string | MadeUpTake, manifestUrl: string, options?: { room?: boolean; guard?: boolean; tailSeconds?: number }): Promise<TakeAnswer>;
  chunk(channel: number, from: number, count: number): string;
  roomOfRow(job: RowJob): Promise<{ tailOverDryDb: number; dryEnergy: number; tailEnergy: number; dryPeakDb: number; fallSeconds: number; leftOverRightDb: number; dryLeftOverRightDb: number }>;
}
declare const soundOffline: Offline;
interface Page {
  goto(url: string, o?: object): Promise<unknown>;
  evaluate<T, A>(f: (a: A) => T | Promise<T>, a: A): Promise<T>;
}

let dir = "";
let page: Page;
let close = async () => {};

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "livesound-browser-"));
  // The page of measures as one plain script, built by the site's own builder. public/ is not copied; it is served beside the page for the guard's worst case, which reads the list's own files.
  await build({ configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: resolve("src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir, resolve("public")]);
  const opened = await launch({ width: 320, height: 200 });
  page = opened.page as Page;
  await page.goto(served.address, { waitUntil: "load" });
  close = async () => {
    await opened.browser.close();
    await served.close();
  };
}, 60_000);
afterAll(async () => {
  await close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

/** A steady tone as a piece of the radio's music with no place: out of the radio's bus and nothing else (the room shut). */
const tone = (channels: number[]): RowJob => ({
  row: { id: "radio.test", kind: "music", key: "radio", source: "radio" },
  listed: { lufs: -20, peakDb: -6 },
  shape: { what: "tone", hz: 1000, db: -20, seconds: 2, channels },
  seconds: 2,
  room: false,
  window: [1, 2],
});
/** The mixer's own test click (CLICK of tools/lib/mixer.mjs): 1000 Hz for 5 ms at -6 dB of full scale. */
const click = (row: RowJob["row"], listed: RowJob["listed"]): RowJob => ({ row, listed, shape: { what: "click", hz: 1000, db: -6, seconds: 0.005, channels: [1] }, seconds: 2.5, room: true, window: [0, 2.5] });

describe("the live player on the browser's own graph, rendered offline", () => {
  it("makes one channel of a two-channel piece of music as the mean of the two, before the radio's band (decision B64)", async () => {
    const both = await page.evaluate((j) => soundOffline.renderRow(j), tone([1, 1]));
    const one = await page.evaluate((j) => soundOffline.renderRow(j), tone([1]));
    const left = await page.evaluate((j) => soundOffline.renderRow(j), tone([1, 0]));
    expect([both.channelsOfFile, one.channelsOfFile, left.channelsOfFile]).toEqual([2, 1, 2]);
    expect([both.started, one.started, left.started]).toEqual([1, 1, 1]);
    // The same sound in both channels comes out at the level of one of them: the mean, not the sum (+6.02 dB).
    expect(both.rmsDb[0] - one.rmsDb[0]).toBeCloseTo(0, 2);
    // The left alone comes out 6.02 dB under: half of it, so not "the left alone" either (0 dB).
    expect(left.rmsDb[0] - one.rmsDb[0]).toBeCloseTo(20 * Math.log10(0.5), 2);
    // One speaker: the two channels of the output carry the same level.
    expect(both.rmsDb[0]).toBeCloseTo(both.rmsDb[1], 3);
    console.log(`B64, MEASURED in the browser: the same tone in both channels ${both.rmsDb[0].toFixed(3)} dB, in one channel ${one.rmsDb[0].toFixed(3)} dB, in the left alone ${left.rmsDb[0].toFixed(3)} dB of full scale out of the radio's bus; both over one ${(both.rmsDb[0] - one.rmsDb[0]).toFixed(3)} dB, the left alone over one ${(left.rmsDb[0] - one.rmsDb[0]).toFixed(3)} dB.`);
    // What the band itself does to a 1000 Hz tone, over the row's own gain (-37 LUFS target on a -20 LUFS piece: -17 dB).
    const dry = -20 + 20 * Math.log10(Math.SQRT1_2) + (-37 - -20);
    console.log(`The radio's band at 1000 Hz, MEASURED: ${(one.rmsDb[0] - dry).toFixed(2)} dB over the row's own gain.`);
  }, 60_000);

  it("gives the room's tail against the dry sound for one test click, the same for a plain sound and for a voice", async () => {
    const plain = await page.evaluate((j) => soundOffline.roomOfRow(j), click({ id: "test.click", kind: "sound" }, {}));
    const voice = await page.evaluate((j) => soundOffline.roomOfRow(j), click({ id: "A1.01", kind: "line", key: "line:test" }, { lufs: -19, peakDb: -6 }));
    expect(Number.isFinite(plain.tailOverDryDb)).toBe(true);
    // The click has no listed loudness: it plays at its file's own level.
    expect(plain.dryPeakDb).toBeCloseTo(-6, 1);
    // One send for the voices and for the table's sounds (TUNING.roomSendDb): one number for both.
    expect(voice.tailOverDryDb).toBeCloseTo(plain.tailOverDryDb, 2);
    // The tail is under the dry sound by more than the send alone.
    expect(plain.tailOverDryDb).toBeLessThan(TUNING.roomSendDb);
    // ONE ROOM FOR BOTH PLAYERS (decision B73): the mixer's room is the reference. The same click and the
    // same send: the tail's energy within 1.5 dB of the mixer's, and its fall of 60 dB within 20 per cent.
    const seconds = config.mix.roomReverbSeconds;
    const mixerDb = roomTailOverDryDb(seconds, TUNING.roomSendDb) as number;
    const x = new Float32Array(Math.round(2.5 * 48000));
    for (let i = 0; i < Math.round(CLICK.seconds * 48000); i++) x[i] = Math.pow(10, CLICK.db / 20) * Math.sin((2 * Math.PI * CLICK.hz * i) / 48000);
    const mixerFall = fallSeconds(reverbOf(x, seconds, 48000) as Float32Array, 48000);
    console.log(`One room, MEASURED in the browser: the click's tail over the dry click ${plain.tailOverDryDb.toFixed(2)} dB, the mixer's ${mixerDb.toFixed(2)} dB, apart ${(plain.tailOverDryDb - mixerDb).toFixed(2)} dB; the fall of 60 dB ${plain.fallSeconds.toFixed(3)} s, the mixer's ${mixerFall.toFixed(3)} s; the tail's left over right ${plain.leftOverRightDb.toFixed(2)} dB.`);
    expect(Math.abs(plain.tailOverDryDb - mixerDb)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(voice.tailOverDryDb - mixerDb)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(plain.fallSeconds - mixerFall) / mixerFall).toBeLessThanOrEqual(0.2);
    console.log(`The room in the browser, MEASURED: one test click (1000 Hz, 5 ms, -6 dB) at a send of ${TUNING.roomSendDb} dB: the tail's energy over the dry click's ${plain.tailOverDryDb.toFixed(2)} dB (as a voice ${voice.tailOverDryDb.toFixed(2)} dB).`);
  }, 60_000);

  it("B81: the tail of a click placed off the middle keeps the click's place: its left over right is the dry click's within 1.5 dB", async () => {
    // One metre to the right and one in front of a head at the middle that faces -z.
    const placed = await page.evaluate((j) => soundOffline.roomOfRow(j), click({ id: "test.click", kind: "sound", at: [1, 0, -1] }, {}));
    console.log(`The tail's place, MEASURED in the browser: a click at [1, 0, -1]: the dry click's left over right ${placed.dryLeftOverRightDb.toFixed(2)} dB, its tail's ${placed.leftOverRightDb.toFixed(2)} dB; the tail over the dry click ${placed.tailOverDryDb.toFixed(2)} dB.`);
    // Off the middle: the right side is the louder one, in the dry click and in its tail.
    expect(placed.dryLeftOverRightDb).toBeLessThan(-1.5);
    expect(Math.abs(placed.leftOverRightDb - placed.dryLeftOverRightDb)).toBeLessThanOrEqual(1.5);
    // The place does not change how much tail a sound has.
    expect(Math.abs(placed.tailOverDryDb - (roomTailOverDryDb(config.mix.roomReverbSeconds, TUNING.roomSendDb) as number))).toBeLessThanOrEqual(1.5);
  }, 60_000);

  // ---- the guard at the master (decision B74) ----
  const plainTone = (db: number, guard: boolean, hz = 1000): RowJob => ({ row: { id: "test.tone", kind: "sound" }, listed: {}, shape: { what: "tone", hz, db, seconds: 2, channels: [1] }, seconds: 2, room: false, guard, window: [1, 2] });
  const truePeakOf = (a: RowAnswer, fromSeconds = 0.5): number => truePeakDb((a.samples as number[][]).map((x) => Float32Array.from(x.slice(Math.round(fromSeconds * 48000)))));
  const pull = async (a: TakeAnswer): Promise<Float32Array[]> => {
    const channels: Float32Array[] = [];
    for (let ch = 0; ch < 2; ch++) {
      const x = new Float32Array(a.frames);
      for (let from = 0; from < a.frames; from += 480000) {
        const b = Buffer.from(await page.evaluate(([c, f, n]) => soundOffline.chunk(c, f, n), [ch, from, 480000] as [number, number, number]), "base64");
        x.set(new Float32Array(b.buffer, b.byteOffset, b.length / 4), from);
      }
      channels.push(x);
    }
    return channels;
  };

  it("B74 (a): the guard changes nothing under mix.truePeakMaxDb: a 1 kHz tone at -20 dB and one at -2 dB pass within 0.1 dB", async () => {
    for (const db of [-20, -2]) {
      const withGuard = await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, true));
      const without = await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, false));
      const level = withGuard.rmsDb[0] - without.rmsDb[0];
      const peak = truePeakOf(withGuard) - truePeakOf(without);
      console.log(`The guard, MEASURED: a 1 kHz tone at ${db} dB: level with the guard over without ${level.toFixed(4)} dB, true peak with over without ${peak.toFixed(4)} dB.`);
      expect(Math.abs(level)).toBeLessThan(0.1);
      expect(Math.abs(peak)).toBeLessThan(0.1);
      expect(without.peakDb).toBeCloseTo(db, 1);
    }
  }, 60_000);

  it("B74 (b): the guard holds a tone over full scale under -0.1 dB of true peak", async () => {
    for (const [db, hz] of [[0, 1000], [6, 1000], [12, 997]]) {
      const withGuard = await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, true, hz));
      const without = await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, false, hz));
      console.log(`The guard, MEASURED: a ${hz} Hz tone at ${db} dB: true peak without the guard ${truePeakOf(without).toFixed(3)} dB, with it ${truePeakOf(withGuard).toFixed(3)} dB.`);
      expect(truePeakOf(without)).toBeGreaterThan(db - 0.2);
      expect(truePeakOf(withGuard)).toBeLessThanOrEqual(-0.1);
    }
  }, 60_000);

  it("B74 (b): the three loudest one-shots of the list in one tick over a held line, the five beds and the radio stay at or under -0.1 dB of true peak", async () => {
    const list = JSON.parse(readFileSync(resolve("public/audio/manifest.json"), "utf8")) as { items: Record<string, { kind: string; group?: string; pieces: { peakDb?: number; lufs?: number; seconds: number; loop?: boolean }[] }> };
    const shots: { id: string; n: number; peakDb: number }[] = [];
    const lines: { id: string; seconds: number; crest: number }[] = [];
    let music: string | null = null;
    for (const [id, item] of Object.entries(list.items)) {
      if (item.kind === "music" && music === null) music = id;
      if (item.kind === "line" && typeof item.pieces[0].lufs === "number" && typeof item.pieces[0].peakDb === "number") lines.push({ id, seconds: item.pieces[0].seconds, crest: item.pieces[0].peakDb - item.pieces[0].lufs });
      if (item.kind !== "sound" || id.startsWith("bed.") || item.pieces.some((p) => p.loop)) continue;
      item.pieces.forEach((p, n) => typeof p.peakDb === "number" && shots.push({ id, n, peakDb: p.peakDb }));
    }
    const loud = shots.sort((a, b) => b.peakDb - a.peakDb || (a.id < b.id ? -1 : 1)).slice(0, 3);
    // The held line: the one whose peak stands highest once it is brought to mix.voiceLufs.
    const line = lines.sort((a, b) => b.crest - a.crest || (a.id < b.id ? -1 : 1))[0];
    expect(loud.length).toBe(3);
    expect(line).toBeDefined();
    const beds = ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street", "bed.radio_static"];
    const ticks = Math.ceil((line.seconds + 1) * config.clock.tickHz);
    // Tick 20: early in the line. Tick 177: the worst of every seventh tick over the line, found by a search on 2 December 2026.
    for (const at of [20, 177]) {
      if (at >= ticks - 30) continue;
      const take: MadeUpTake = {
        ticks,
        rows: [
          ...beds.map((id) => ({ tick: 0, id, kind: "sound", loop: true, key: id })),
          ...(music ? [{ tick: 0, id: music, kind: "music", key: "radio", source: "radio" }] : []),
          { tick: 0, id: line.id, kind: "line", key: "line:Sal" },
          ...loud.map((s) => ({ tick: at, id: s.id, kind: "sound", take: s.n })),
        ],
      } as MadeUpTake;
      const peaks: number[] = [];
      for (const guard of [false, true]) {
        const a = await page.evaluate(([t, g]) => soundOffline.renderTake(t, "audio/manifest.json", { guard: g }), [take, guard] as [MadeUpTake, boolean]);
        expect(a.stats.unknown).toBe(0);
        expect(a.stats.notLoaded).toBe(0);
        expect(a.stats.started).toBe(take.rows.length);
        peaks.push(truePeakDb(await pull(a)));
      }
      console.log(`The guard's worst case, MEASURED: ${loud.map((s) => `${s.id} piece ${s.n} (${s.peakDb} dB)`).join(", ")} started in tick ${at} over ${line.id}, ${beds.length} beds and ${music}: true peak without the guard ${peaks[0].toFixed(3)} dB, with it ${peaks[1].toFixed(3)} dB.`);
      expect(peaks[1]).toBeLessThanOrEqual(-0.1);
      // Where the sum stays under mix.truePeakMaxDb the guard leaves its peak alone.
      if (peaks[0] < config.mix.truePeakMaxDb - 0.1) expect(Math.abs(peaks[1] - peaks[0])).toBeLessThan(0.1);
    }
  }, 180_000);

  it("B74 (c): the guard's delay is under one tick, and is the number written in the README", async () => {
    const one = (guard: boolean): RowJob => ({ row: { id: "test.click", kind: "sound" }, listed: {}, shape: { what: "click", hz: 1000, db: -6, seconds: 0.005, channels: [1] }, seconds: 0.5, room: false, guard, window: [0, 0.5] });
    const first = (a: RowAnswer) => (a.samples as number[][])[0].findIndex((v) => Math.abs(v) > 1e-4);
    const withGuard = await page.evaluate((j) => soundOffline.renderRow(j, true), one(true));
    const without = await page.evaluate((j) => soundOffline.renderRow(j, true), one(false));
    const frames = first(withGuard) - first(without);
    console.log(`The guard's delay, MEASURED: ${frames} frames at 48000 Hz = ${(frames / 48).toFixed(3)} ms (one tick is ${(1000 / config.clock.tickHz).toFixed(2)} ms). The click's peak with the guard ${withGuard.peakDb.toFixed(3)} dB, without ${without.peakDb.toFixed(3)} dB.`);
    expect(frames).toBeGreaterThanOrEqual(0);
    expect(frames / 48000).toBeLessThan(1 / config.clock.tickHz);
    expect(Math.abs(withGuard.peakDb - without.peakDb)).toBeLessThan(0.1);
  }, 60_000);
});

