// The real player on the browser's own graph, rendered offline in the build's headless browser
// (src/sound/testing/offline.ts). What the made-up graph of the other tests cannot tell is measured
// here: how two channels become one before the radio's band (decision B64), and the room's tail
// against the dry sound (the mixer's owner reports the same click through its own room).
// Nobody in the build can hear: these are numbers read off the samples.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "vite";
// @ts-expect-error a plain .mjs tool, no types
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { serveDirs } from "../tools/lib/frozen.mjs";
import type { RowAnswer, RowJob } from "../src/sound/testing/offline";
import { TUNING } from "../src/sound/tuning";

interface Offline {
  renderRow(job: RowJob): Promise<RowAnswer>;
  roomOfRow(job: RowJob): Promise<{ tailOverDryDb: number; dryEnergy: number; tailEnergy: number; dryPeakDb: number }>;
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
  // The page of measures as one plain script, built by the site's own builder. public/ is not copied: no file of the site is read.
  await build({ configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: resolve("src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir]);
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
    console.log(`The room in the browser, MEASURED: one test click (1000 Hz, 5 ms, -6 dB) at a send of ${TUNING.roomSendDb} dB: the tail's energy over the dry click's ${plain.tailOverDryDb.toFixed(2)} dB (as a voice ${voice.tailOverDryDb.toFixed(2)} dB).`);
  }, 60_000);
});
