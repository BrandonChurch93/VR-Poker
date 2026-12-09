#!/usr/bin/env node
// B2919 (4) (the lead, Dec 7, 2026): why the page and the clip tool's mixer differ by row, read by parts, numbers
// only. No call. For each row the same four takes are rendered by the page's own player (the build's headless
// browser, offline, the shipped files, NO guard) and mixed by mixTake of tools/mix.mjs twice (from the shipped files,
// from the source files), and each is read BEFORE the tool's own gain:
//   S0  the line alone, with no place (its `at` taken away), the room off;
//   S1  the line alone, at its place (the head model), the room off;
//   S2  the line alone, at its place, the room on;
//   S3  the whole take (the beds, the radio, the fan), the room on: the take of count 3.
// So S1 - S0 is the place (the browser's head model on the page; the mixer's own place in the tool), S2 - S1 the
// room, S3 - S2 what lies under the voice; S0 holds the file and the level rule alone.
// Each is read as: true peak, each ear's highest sample, loudness (LUFS), each ear's plain RMS over the whole render,
// each ear's energy (the sum of squares, which the render's length does not move) whole and in seven bands.
// usage (in the clone, nothing beside it): node pipeline/sound/reports/levels/parts.mjs OUTDIR [--rows id,id]
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
const R = new URL("../../../../", import.meta.url);
const root = fileURLToPath(R).replace(/\/$/, "");
const { fromSrc } = await import(R.href + "tools/lib/src.mjs");
const { launch } = await import(R.href + "tools/lib/browser.mjs");
const { serveDirs } = await import(R.href + "tools/lib/frozen.mjs");
const { truePeakDb, levelLufs, narrowBand, RATE } = await import(R.href + "tools/lib/mixer.mjs");
const { mixTake } = await import(R.href + "tools/mix.mjs");
const { decode } = await import(R.href + "tools/lib/loader.mjs");
const { config, at } = await import(R.href + "tools/lib/paths.mjs");
const outDir = process.argv[2];
if (!outDir) { console.error("usage: parts.mjs OUTDIR [--rows id,id]"); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
const rows = (arg("rows") ?? "C6.09,D2.r04,H2.05,D3.23,H2.07").split(",");
const cfg = config();
const { readTheList } = await fromSrc("sound", "testing", "listread.ts");
console.error((await readTheList()).said);
const { makeWorldTake, worldTakeText } = await fromSrc("capture", "worldtake.ts");
const manifest = JSON.parse(readFileSync(at("public", "audio", "manifest.json"), "utf8"));
const script = new Map(JSON.parse(readFileSync(at("script", "lines.json"), "utf8")).map((l) => [l.id, l]));
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const fix = (v, n = 3) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);
const STAGES = ["S0", "S1", "S2", "S3"];
// The bands the energy is read in, in hertz (narrowBand of tools/lib/mixer.mjs: second-order edges, so a band holds
// some of its neighbours). The energy is the SUM of the squares over the render, so the render's length does not move it.
export const BANDS = [[125, 250], [250, 500], [500, 1000], [1000, 2000], [2000, 4000], [4000, 8000], [8000, 16000]];
const takeOf = (id, stage) => {
  const samples = decode(at(manifest.items[id].pieces[0].source));
  const ticks = Math.round((samples.length / RATE) * 60);
  const take = makeWorldTake({ preset: "night.later", seed: cfg.seed, line: id, ticks, cards: null, gag: null, captions: true });
  const mine = take.sound.filter((r) => r.kind === "line" && r.action === "play");
  if (mine.length !== 1 || mine[0].id !== id) throw new Error(`the take of ${id} holds ${mine.map((r) => r.id).join(", ") || "no line"}`);
  if (stage !== "S3") {
    const keep = take.sound.map((r) => r.kind === "line");
    take.soundCount = take.soundCount.map(([t, n]) => [t, keep.slice(0, n).filter(Boolean).length]);
    take.sound = take.sound.filter((_, i) => keep[i]);
  }
  const placedAt = mine[0].at;
  if (stage === "S0") mine[0].at = null;
  return { take, ticks, placedAt, source: mine[0].source };
};
const read = (ch) => {
  const peak = (x) => { let v = 0, n = -1; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > v) { v = a; n = i; } } return { v, n }; };
  const rms = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / x.length); };
  const energy = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return s > 0 ? 10 * Math.log10(s) : -Infinity; };
  const [l, r] = ch.map(peak);
  const lufs = levelLufs(ch);
  return { truePeakDb: fix(truePeakDb(ch)), lufs: fix(lufs.lufs ?? lufs, 2), leftHighestSampleDb: fix(db(l.v)), rightHighestSampleDb: fix(db(r.v)), highestAtSeconds: fix((l.v >= r.v ? l.n : r.n) / RATE, 4), leftRmsDb: fix(db(rms(ch[0])), 2), rightRmsDb: fix(db(rms(ch[1])), 2), frames: ch[0].length, leftEnergyDb: fix(energy(ch[0]), 2), rightEnergyDb: fix(energy(ch[1]), 2), leftBandsDb: BANDS.map((b) => fix(energy(narrowBand(ch[0], b)), 2)), rightBandsDb: BANDS.map((b) => fix(energy(narrowBand(ch[1], b)), 2)) };
};

const dir = mkdtempSync(join(tmpdir(), "sound-parts-"));
const takes = mkdtempSync(join(tmpdir(), "sound-parts-takes-"));
let browser = null, page = null, served = null, renders = 0, code = 0;
const within = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`${what} did not end in ${ms / 1000} s`)), ms))]);
const open = async () => {
  if (browser) await browser.close().catch(() => {});
  ({ browser, page } = await launch({ width: 320, height: 200 }));
  await page.goto(served.address, { waitUntil: "load" });
  await within(page.evaluate(() => soundOffline.loadPlaces(2000)), 30000, "the browser's first placed render");
  renders = 0;
};
const pull = async (frames) => {
  const channels = [];
  for (let ch = 0; ch < 2; ch++) {
    const x = new Float32Array(frames);
    for (let from = 0; from < frames; from += 480000) {
      const b = Buffer.from(await page.evaluate(([c, f, n]) => soundOffline.chunk(c, f, n), [ch, from, 480000]), "base64");
      x.set(new Float32Array(b.buffer, b.byteOffset, b.length / 4), from);
    }
    channels.push(x);
  }
  return channels;
};
const out = join(outDir, "parts-records.jsonl");
const done = new Set(existsSync(out) ? readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).id) : []);
try {
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  served = await serveDirs([dir, join(root, "public"), takes]);
  await open();
  for (const id of rows) {
    if (done.has(id)) continue;
    const began = Date.now();
    const row = { id, speaker: script.get(id)?.speaker ?? null, listed: { lufs: manifest.items[id].pieces[0].lufs ?? null, peakDb: manifest.items[id].pieces[0].peakDb ?? null }, page: {}, mixerShipped: {}, mixerSource: {} };
    try {
      if (renders >= 8) await open();
      for (const stage of STAGES) {
        const t = takeOf(id, stage);
        row.ticks = t.ticks; row.source = t.source; row.at = t.placedAt;
        const name = `${id}.${stage}.take.json`;
        writeFileSync(join(takes, name), worldTakeText(t.take));
        renders++;
        const a = await within(page.evaluate(([n, room]) => soundOffline.renderTake(n, "audio/manifest.json", { room, guard: false }), [name, stage === "S2" || stage === "S3"]), 120000, "the render");
        row.page[stage] = { ...read(await pull(a.frames)), started: a.stats?.started ?? null };
        rmSync(join(takes, name), { force: true });
        for (const [key, shipped] of [["mixerShipped", true], ["mixerSource", false]]) {
          const m = mixTake(takeOf(id, stage).take, cfg, { shipped, reverb: stage === "S2" || stage === "S3" });
          const g = Math.pow(10, m.stats.programGainDb / 20);
          const ch = [Float32Array.from(m.left, (v) => v / g), Float32Array.from(m.right, (v) => v / g)];
          row[key][stage] = { ...read(ch), toolGainDb: m.stats.programGainDb, statsBeforeGainTruePeakDb: m.stats.beforeProgram.truePeakDb, statsBeforeGainLufs: m.stats.beforeProgram.lufs, mixedFrom: m.mixedFrom, road: Object.entries(m.used).find(([k]) => k.startsWith(`line|${id}|`))?.[1]?.road ?? null };
        }
      }
      row.seconds = Number(((Date.now() - began) / 1000).toFixed(1));
    } catch (e) {
      row.failed = String(e?.message ?? e).slice(0, 300);
      await open().catch(() => {});
    }
    appendFileSync(out, JSON.stringify(row) + "\n");
    console.error(`${id} ${row.failed ? "FAILED " + row.failed : "done"}`);
  }
} catch (e) {
  console.error(`The read by parts failed: ${e.message}`);
  code = 2;
} finally {
  if (browser) await browser.close().catch(() => {});
  if (served) await served.close().catch(() => {});
  rmSync(dir, { recursive: true, force: true });
  rmSync(takes, { recursive: true, force: true });
}
process.exit(code);
