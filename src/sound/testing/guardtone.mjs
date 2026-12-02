#!/usr/bin/env node
// npm run sound:guardtone -- [--over DB] [--hz 110,1000]
// What the guard at the master adds to a steady tone that is driven over mix.truePeakMaxDb: the
// harmonics, read from the browser's own graph (soundOffline.renderRow of src/sound/testing/offline.ts,
// the real player). It is proof (i) of the manager's call M41: the fixed curve alone (the number the
// limiter has to beat by 20 dB), the limiter alone, and the two as the page has them. Nobody in the build can hear: the answer is
// levels in dB against the tone itself.
// The tone has no place and no room. One second is read, from 1.0 to 2.0 s: both tones fit it in
// whole cycles, so each harmonic is one exact sum and no window is needed.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { build } from "vite";
import { launch } from "../../../tools/lib/browser.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";

const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const root = resolve(dirname(new URL(import.meta.url).pathname), "../../..");
const mix = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8")).mix;
const over = Number(flag("over", 3.4));
const tones = String(flag("hz", "110,1000")).split(",").map(Number);
const RATE = 48000;
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
/** The size of the part of x at `hz`, as the peak of a sine. x holds whole cycles of it. */
const partAt = (x, hz) => {
  let re = 0;
  let im = 0;
  const w = (2 * Math.PI * hz) / RATE;
  for (let n = 0; n < x.length; n++) {
    re += x[n] * Math.cos(w * n);
    im -= x[n] * Math.sin(w * n);
  }
  return (2 * Math.hypot(re, im)) / x.length;
};
const read = (x, hz) => {
  const one = partAt(x, hz);
  const rows = [];
  let sumSquares = 0;
  for (let k = 2; k * hz < RATE / 2; k++) {
    const v = partAt(x, k * hz);
    sumSquares += v * v;
    rows.push({ k, hz: k * hz, db: db(v / one) });
  }
  let all = 0;
  for (const v of x) all += v * v;
  // Everything that is not the tone: the harmonics, and whatever the oversampling folds back.
  const rest = Math.max(0, (2 * all) / x.length - one * one);
  const strongest = rows.reduce((a, b) => (b.db > a.db ? b : a));
  return { toneDb: db(one), strongest, harmonicsDb: db(Math.sqrt(sumSquares) / one), restDb: db(Math.sqrt(rest) / one), first: rows.slice(0, 8) };
};

const dir = mkdtempSync(join(tmpdir(), "sound-guardtone-"));
let code = 0;
try {
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir]);
  const { browser, page } = await launch({ width: 320, height: 200 });
  try {
    await page.goto(served.address, { waitUntil: "load" });
    // The table of head shapes first, or a render may never end (the finding in offline.ts).
    await page.evaluate((w) => soundOffline.loadPlaces(w), 4000);
    const level = mix.truePeakMaxDb + over;
    console.log(`A steady tone with its peak at ${level.toFixed(1)} dB: ${over} dB over mix.truePeakMaxDb (${mix.truePeakMaxDb} dB). No place, no room. One second read. All levels against the tone itself.`);
    for (const hz of tones) {
      for (const guard of [false, "curve", "limiter", true]) {
        const job = { row: { id: "test.tone", kind: "sound" }, listed: {}, shape: { what: "tone", hz, db: level, seconds: 2, channels: [1] }, seconds: 2, room: false, guard, window: [1, 2] };
        const a = await page.evaluate((j) => soundOffline.renderRow(j, true), job);
        const x = Float64Array.from(a.samples[0].slice(RATE, 2 * RATE));
        let peak = 0;
        for (const v of x) peak = Math.max(peak, Math.abs(v));
        const r = read(x, hz);
        console.log(`MEASURED, ${hz} Hz, ${guard === false ? "the guard off" : guard === "curve" ? "the fixed curve alone (as before M41)" : guard === "limiter" ? "the limiter alone" : "the guard as the page has it (the limiter, then the fixed curve)"}: tone ${r.toneDb.toFixed(2)} dB, highest sample ${db(peak).toFixed(2)} dB; strongest harmonic no. ${r.strongest.k} (${r.strongest.hz} Hz) ${r.strongest.db.toFixed(1)} dB; all harmonics together ${r.harmonicsDb.toFixed(1)} dB; all that is not the tone ${r.restDb.toFixed(1)} dB; harmonics 2 to 9: ${r.first.map((h) => h.db.toFixed(1)).join(", ")} dB.`);
      }
    }
  } finally {
    await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 3000))]);
    await served.close();
  }
} catch (e) {
  console.error(`The measure failed: ${e.message}`);
  code = 2;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(code);
