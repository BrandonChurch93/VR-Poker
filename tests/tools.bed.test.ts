// THE BED WITH NO PLACE PLAYS AT THE KIT'S LEVEL (the manager's call M42, with M40 and the lead's B101).
// A row the page plays with no place and two channels (today one row: bed.room_tone) goes out with both its
// channels, each at 1. So the list's loudness of that row is the loudness of BOTH channels (BS.1770), and the
// bed then plays at mix.voiceLufs less mix.bedsBelowVoiceDb. Held here, on the shipped file:
//   1. THE PAGE: the bed alone through the real live player, on the browser's own graph, rendered offline
//      (src/sound/testing/offline.ts, the page of measures of the sound engine's owner), read over both
//      channels, stands within 0.5 dB of the kit's level.
//   2. THE MIXER: the same row alone through the take's mix (mixTake, which plays a row with no place as
//      the page does), the one program gain taken out, stands within 0.5 dB of the page's.
//   3. THE OTHER WAYS OF PLAYING IT: the list marks such a piece (`lufsChannels: 2`) and keeps the one-channel
//      number beside it (`foldLufs`; the lead's ruling B115). A tool that plays the row in the middle, one
//      channel at 0.7071 a side (the samplers, B101), or at a place, sets its level by the fold's number, so
//      the bed reads the kit's level there too.
// The list's number is made by the list's maker (pipeline/sound); nothing here writes it.
// THIS FILE NEEDS THE LIST OF agent/pipeline-sound 69dfb0e (bed.room_tone: lufs -37.2, lufsChannels 2, foldLufs
// -40.4). On the list before it (lufs -40.4) the first test fails, as it should: the page then plays the bed
// 3.16 dB over the kit's level (MEASURED, Dec 2, 2026).
// Nobody in the build can hear: these are numbers read off samples.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "vite";
// @ts-expect-error a plain .mjs tool, no types
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { RATE, FROM, integratedLufs, listedAsPlayed, renderMix } from "../tools/lib/mixer.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { bedIdsOf, mixTake } from "../tools/mix.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { planOf, soundOf, timelineOf } from "../tools/sampler.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { decode } from "../tools/lib/loader.mjs";
import type { MadeUpTake, TakeAnswer } from "../src/sound/testing/offline";

interface Offline {
  renderTake(take: string | MadeUpTake, manifestUrl: string, options?: { room?: boolean; guard?: boolean; tailSeconds?: number }): Promise<TakeAnswer>;
  chunk(channel: number, from: number, count: number): string;
  loadPlaces(waitMs: number): Promise<number>;
}
declare const soundOffline: Offline;
interface Page {
  goto(url: string, o?: object): Promise<unknown>;
  evaluate<T, A>(f: (a: A) => T | Promise<T>, a: A): Promise<T>;
}

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const tickHz: number = cfg.clock.tickHz;
/** The kit's level of a bed: mix.voiceLufs less mix.bedsBelowVoiceDb. */
const KIT_LUFS: number = cfg.mix.voiceLufs - cfg.mix.bedsBelowVoiceDb;
/** How far the bed may stand from the kit's level, and the mixer's from the page's (M42). */
const WITHIN_DB = 0.5;
const BED = "bed.room_tone";
/** The row as the game writes it in the take review.hand: no place, a loop, faded in over 30 ticks. */
const ROW = { tick: 0, action: "play", id: BED, kind: "sound", at: null, source: "room", gain: 1, take: 0, rate: 1, loop: true, key: BED, offsetTicks: 0, fadeTicks: 30 };
/** The bed alone for this long; the level is read from 1 s on, after the row's own fade in. */
const SECONDS = 30;
const FROM_SECONDS = 1;
const TICKS = SECONDS * tickHz;

let dir = "";
let page: Page;
let close = async () => {};
/** As tests/livesound.browser.test.ts starts its browser: the table of head shapes is loaded first, or a render can hang. */
const PLACES_WAIT_MS = 4_000;
const PLACES_PROOF_MS = 20_000;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "tools-bed-"));
  await build({ configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(repo, "src", "sound", "testing", "offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir, join(repo, "public")]);
  for (let launches = 1; ; launches++) {
    const opened = await launch({ width: 320, height: 200 });
    page = opened.page as Page;
    await page.goto(served.address, { waitUntil: "load" });
    close = async () => {
      await Promise.race([opened.browser.close(), new Promise((done) => setTimeout(done, 5_000))]);
      await served.close();
    };
    const ms = await Promise.race([page.evaluate((wait) => soundOffline.loadPlaces(wait), PLACES_WAIT_MS), new Promise<null>((done) => setTimeout(() => done(null), PLACES_WAIT_MS + PLACES_PROOF_MS))]);
    if (ms !== null) break;
    await Promise.race([opened.browser.close(), new Promise((done) => setTimeout(done, 5_000))]);
    if (launches === 3) throw new Error(`Three browsers in a row did not end one placed render in ${PLACES_PROOF_MS} ms each.`);
  }
}, 150_000);
afterAll(async () => {
  await close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

/** The two channels of the page's last render, read out of the browser. */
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
/** The stretch the level is read over: from 1 s to the bed's last second, the same in both players. */
const stretch = (x: Float32Array) => x.slice(FROM_SECONDS * RATE, SECONDS * RATE);

describe("the bed with no place, alone (M42)", () => {
  it("reads the kit's level on the page, over both channels, and the mixer's stands with the page's", async () => {
    // ---- the page: the real live player, the level rule, no place, the room and the guard as the page has them ----
    const take = { ticks: TICKS, rows: [ROW] } as unknown as MadeUpTake;
    const a = await page.evaluate((t) => soundOffline.renderTake(t, "audio/manifest.json", { tailSeconds: 0 }), take);
    expect(a.notOnList).toEqual([]);
    expect(a.notFetched).toEqual([]);
    expect(a.stats.started).toBe(1);
    const live = (await pull(a)).map(stretch);
    const pageLufs: number = integratedLufs(live);

    // ---- the mixer: the same row alone through the take's mix, its one program gain taken out ----
    const m = mixTake({ format: "vr-poker-take", clock: { tickHz }, ticks: TICKS, events: [ROW] }, cfg);
    expect(m.stats.played).toBe(1);
    expect(m.stats.skipped).toBe(0);
    expect(m.stats.place.noPlace).toMatchObject({ how: "page", rows: 1 });
    const back = 1 / m.programGain;
    const mixed = [m.left, m.right].map((x: Float32Array) => stretch(x).map((v) => v * back));
    const mixerLufs: number = integratedLufs(mixed);

    const list = JSON.parse(readFileSync(join(repo, "public", "audio", "manifest.json"), "utf8")).items[BED].pieces[0];
    console.log(`M42, MEASURED: ${BED} alone for ${SECONDS} s, read from ${FROM_SECONDS} s on, BS.1770 over both channels: the page (the live player in the browser, rendered offline) ${pageLufs.toFixed(2)} LUFS; the mixer (mixTake, the program gain of ${m.stats.programGainDb} dB taken out) ${mixerLufs.toFixed(2)} LUFS; the kit's level ${KIT_LUFS} LUFS; the list says ${list.lufs} LUFS of its file. The page stands ${(pageLufs - KIT_LUFS).toFixed(2)} dB from the kit's level, the mixer ${(mixerLufs - pageLufs).toFixed(2)} dB from the page.`);

    expect(Math.abs(pageLufs - KIT_LUFS)).toBeLessThanOrEqual(WITHIN_DB);
    expect(Math.abs(mixerLufs - pageLufs)).toBeLessThanOrEqual(WITHIN_DB);
    // The take's mix read the list's number over both channels, and says so.
    expect(m.stats.levels[`sound|${BED}|0`]).toMatchObject({ class: "bed", lufsFrom: FROM.listed, fileLufs: list.lufs });
    expect(list.lufsChannels).toBe(2);
  }, 120_000);

  it("the list's number is read as the row is played: over both channels only with no place, as the page plays it", () => {
    const piece = { lufs: -37.2, lufsChannels: 2, foldLufs: -40.4, peakDb: -26, measure: "m" };
    // No place, as the page plays it: the piece as the list has it.
    expect(listedAsPlayed(piece, { placed: false, noPlace: "page" })).toBe(piece);
    // In the middle, or at a place: the fold's number, and the record of the level says which it was.
    for (const how of [{ placed: false, noPlace: "middle" }, { placed: true, noPlace: "page" }, { placed: true, noPlace: "middle" }]) {
      expect(listedAsPlayed(piece, how)).toEqual({ lufs: -40.4, lufsIs: "foldLufs", peakDb: -26, measure: "m" });
    }
    // A marked piece with no fold number: no loudness is handed, so the fold is measured.
    expect(listedAsPlayed({ lufs: -37.2, lufsChannels: 2 }, { placed: false, noPlace: "middle" })).toEqual({});
    // A piece without the mark, and no piece at all, come back as they are.
    const plain = { lufs: -40.4, peakDb: -26 };
    expect(listedAsPlayed(plain, { placed: true, noPlace: "middle" })).toBe(plain);
    expect(listedAsPlayed(null, { placed: false, noPlace: "middle" })).toBe(null);
    // Through the mixer: one bed, a steady tone, with the marked piece; the gain is the kit's level less the number of the way it is played.
    const tone = new Float32Array(RATE);
    for (let i = 0; i < tone.length; i++) tone[i] = 0.01 * Math.sin((2 * Math.PI * 1000 * i) / RATE);
    const play = (row: object, noPlace: string) => renderMix({ events: [{ tick: 0, id: "bed.x", kind: "sound", take: 0, ...row }], ticks: tickHz, tickHz, mix: cfg.mix, load: () => tone, bedIds: new Set(["bed.x"]), reverb: false, listed: () => piece, noPlace, referenceDistanceM: 1 }).stats.levels["sound|bed.x|0"];
    expect(play({}, "page")).toMatchObject({ lufsFrom: FROM.listed, fileLufs: -37.2 });
    expect(play({}, "page").gainDb).toBeCloseTo(KIT_LUFS + 37.2, 2);
    expect(play({}, "middle")).toMatchObject({ lufsFrom: FROM.listedFold, fileLufs: -40.4 });
    expect(play({}, "middle").gainDb).toBeCloseTo(KIT_LUFS + 40.4, 2);
    expect(play({ at: [0, 1, -1] }, "page")).toMatchObject({ lufsFrom: FROM.listedFold, fileLufs: -40.4 });
  });

  it("reads the kit's level in the Beds sampler too, where it is played in the middle by the fold's number", () => {
    const manifest = JSON.parse(readFileSync(join(repo, "public", "audio", "manifest.json"), "utf8"));
    const sounds = JSON.parse(readFileSync(join(repo, "sound", "sounds.json"), "utf8"));
    const beds = planOf(sounds, manifest).find((g: { key: string }) => g.key === "beds");
    const only = beds.items.filter((i: { id: string }) => i.id === BED);
    expect(only).toHaveLength(1);
    expect(only[0].listed).toMatchObject({ lufs: manifest.items[BED].pieces[0].lufs, lufsChannels: 2, foldLufs: manifest.items[BED].pieces[0].foldLufs });
    const fps: number = cfg.formats.preview.fps;
    const s = soundOf(timelineOf(only, fps), cfg, { fps, bedIds: bedIdsOf(), read: (file: string) => decode(join(repo, ...file.split("/"))) });
    const p = s.pieces[0];
    const inSampler: number = p.inVideo.lufs - s.stats.programGainDb;
    console.log(`M42, MEASURED: ${BED} in the Beds sampler (one channel, in the middle), its level from "${p.classLufsFrom}": ${inSampler.toFixed(2)} LUFS before the video's one gain; the kit's level ${KIT_LUFS}.`);
    expect(p.classLufsFrom).toBe(FROM.listedFold);
    expect(s.listNotUsed).toEqual([]);
    expect(Math.abs(inSampler - KIT_LUFS)).toBeLessThanOrEqual(WITHIN_DB);
  }, 60_000);
});
