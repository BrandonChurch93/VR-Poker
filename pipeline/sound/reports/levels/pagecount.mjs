#!/usr/bin/env node
// B2919 (3) (the lead, 3:56 PM MT, Dec 7, 2026): at no credit, for each voice row of the speakers named, the row
// through the PAGE's own player (src/sound/player.ts) on the browser's own graph, rendered offline in the build's
// headless browser (src/sound/testing/offline.ts), with the SHIPPED files of public/audio: once with no guard and
// once with the guard as the page has it (the limiter, then the fixed curve). One build and one browser for all rows.
// Each row is said alone by the take's `line` at tick 0 of night.later, the seed of config/showcase.json, the list
// read first (readTheList), for round(source file seconds * 60) ticks: the take of count.mjs beside this file.
// For each row: the true peak with no guard and with the guard (truePeakDb of tools/lib/mixer.mjs), the highest
// sample and its place, and what the guard did. What the guard did is read from the page's own guard run in node
// on the no-guard render (limiterCore of src/sound/limiter.ts, then guardOut of src/sound/player.ts by sample):
// the limiter's lowest gain, the seconds its gain is under 1, the samples the fixed curve bent and by how much.
// How far node's guarded samples stand from the browser's own guarded render is written beside it, by the lag that
// fits best around the highest sample, so that the reading can be trusted or not, row by row.
// usage (in the clone): node pipeline/sound/reports/levels/pagecount.mjs OUT.jsonl [--speakers Vince,Donnie] [--only id,id] [--part k/n]
// A row already in OUT.jsonl is not made again. Nobody in the build can hear: the answer is numbers.
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
const R = new URL("../../../../", import.meta.url);
const root = fileURLToPath(R).replace(/\/$/, "");
const { fromSrc } = await import(R.href + "tools/lib/src.mjs");
const { launch } = await import(R.href + "tools/lib/browser.mjs");
const { serveDirs } = await import(R.href + "tools/lib/frozen.mjs");
const { truePeakDb, levelLufs, RATE } = await import(R.href + "tools/lib/mixer.mjs");
const { decode } = await import(R.href + "tools/lib/loader.mjs");
const { config, at } = await import(R.href + "tools/lib/paths.mjs");
const out = process.argv[2];
if (!out) { console.error("usage: pagecount.mjs OUT.jsonl [--speakers Vince,Donnie] [--only id,id] [--part k/n] [--voice-alone]"); process.exit(2); }
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
const speakers = (arg("speakers") ?? "Vince,Donnie").split(",");
const only = arg("only")?.split(",") ?? null;
const part = arg("part")?.split("/").map(Number) ?? null;
// --voice-alone (the lead, 4:49 PM MT, Dec 7, 2026: the split by cause): the take keeps its lines and loses every
// other sound row (the beds, the radio, the fan), so the render is the voice with its place and its room and nothing under it.
const alone = process.argv.includes("--voice-alone");
const cfg = config();
const { readTheList } = await fromSrc("sound", "testing", "listread.ts");
const read = await readTheList();
console.error(read.said);
const { makeWorldTake, worldTakeText } = await fromSrc("capture", "worldtake.ts");
const { limiterCore } = await fromSrc("sound", "limiter.ts");
const { guardOut } = await fromSrc("sound", "player.ts");
const { TUNING } = await fromSrc("sound", "tuning.ts");
const manifest = JSON.parse(readFileSync(at("public", "audio", "manifest.json"), "utf8"));
const script = new Map(JSON.parse(readFileSync(at("script", "lines.json"), "utf8")).map((l) => [l.id, l]));
const done = new Set(existsSync(out) ? readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).id) : []);
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const fix = (v, n = 3) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);
let ids = Object.entries(manifest.items).filter(([id, x]) => x.kind === "line" && (only ? only.includes(id) : speakers.includes(script.get(id)?.speaker))).map(([id]) => id);
if (part) ids = ids.filter((_, i) => i % part[1] === part[0]);
console.error(`${ids.length} rows; ${ids.filter((id) => done.has(id)).length} already in ${out}`);

const dir = mkdtempSync(join(tmpdir(), "sound-pagecount-"));
const takes = mkdtempSync(join(tmpdir(), "sound-pagecount-takes-"));
let code = 0;
let browser = null, page = null, served = null;
const within = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`${what} did not end in ${ms / 1000} s`)), ms))]);
const open = async () => {
  if (browser) await browser.close().catch(() => {});
  ({ browser, page } = await launch({ width: 320, height: 200 }));
  await page.goto(served.address, { waitUntil: "load" });
  // The browser's table of head shapes first, or a placed render can hang for good (the finding in offline.ts).
  await within(page.evaluate(() => soundOffline.loadPlaces(2000)), 30000, "the browser's first placed render");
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
const top = (ch) => { let v = 0, n = -1, side = 0; for (let c = 0; c < 2; c++) for (let i = 0; i < ch[c].length; i++) { const a = Math.abs(ch[c][i]); if (a > v) { v = a; n = i; side = c; } } return { v, n, side }; };
const render = async (name, guard) => {
  const a = await within(page.evaluate(([t, g]) => soundOffline.renderTake(t, "audio/manifest.json", { room: true, guard: g }), [name, guard]), 120000, "the render");
  return { a, ch: await pull(a.frames) };
};
try {
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  served = await serveDirs([dir, join(root, "public"), takes]);
  await open();
  const mix = await page.evaluate(() => soundOffline.mix);
  const lineDb = mix.truePeakMaxDb;
  const line = Math.pow(10, lineDb / 20);
  const ceiling = Math.pow(10, TUNING.guardCeilingDb / 20);
  let made = 0;
  for (const id of ids) {
    if (done.has(id)) continue;
    // A page that has made many renders can crash ("Target crashed", seen twice in the first run of 348 rows, with
    // three runs side by side on this machine; the kernel then killed a browser that held 4.8 GB): each render decodes the
    // beds and the radio again and the page does not give that memory back soon enough. A fresh browser every 4 rows.
    if (made > 0 && made % 4 === 0) await open();
    made++;
    const began = Date.now();
    const row = { id, speaker: script.get(id)?.speaker ?? null };
    const name = `${id}.take.json`;
    try {
      const piece = manifest.items[id].pieces[0];
      const samples = decode(at(piece.source));
      const ticks = Math.round((samples.length / RATE) * 60);
      const take = makeWorldTake({ preset: "night.later", seed: cfg.seed, line: id, ticks, cards: null, gag: null, captions: true });
      const lines = (take.sound ?? []).filter((r) => r.kind === "line" && r.action === "play").map((r) => `${r.id}@${r.tick - (take.startTick ?? 0)}`);
      if (!lines.some((l) => l.startsWith(`${id}@`))) throw new Error("the take holds no play row of the line");
      if (alone) {
        const keep = take.sound.map((r) => r.kind === "line");
        take.soundCount = take.soundCount.map(([t, n]) => [t, keep.slice(0, n).filter(Boolean).length]);
        take.sound = take.sound.filter((_, i) => keep[i]);
      }
      writeFileSync(join(takes, name), worldTakeText(take));
      let no, yes;
      try {
        no = await render(name, false);
        yes = await render(name, true);
      } catch (e) {
        await open();
        throw e;
      }
      const n = no.ch[0].length;
      // The page's guard in node, on the no-guard render.
      const core = limiterCore(RATE, line, TUNING.limiterLookSeconds, TUNING.limiterReleaseSeconds, TUNING.limiterLandOver);
      const pad = core.delay;
      const inL = new Float32Array(n + pad), inR = new Float32Array(n + pad);
      inL.set(no.ch[0]); inR.set(no.ch[1]);
      const oL = new Float32Array(n + pad), oR = new Float32Array(n + pad), gain = new Float64Array(n + pad);
      core.run(inL, inR, oL, oR, n + pad, gain);
      let bent = 0, bentMostDb = 0;
      for (let i = 0; i < n + pad; i++) {
        for (const o of [oL, oR]) {
          const v = Math.abs(o[i]);
          if (v > line) { const w = guardOut(o[i], line, ceiling); bent++; const d = db(Math.abs(w)) - db(v); if (d < bentMostDb) bentMostDb = d; o[i] = w; }
        }
      }
      const a = top(no.ch);
      const b = top(yes.ch);
      let low = 1, lowAt = -1, turned = 0;
      for (let i = pad; i < n + pad; i++) { if (gain[i] < 1) turned++; if (gain[i] < low) { low = gain[i]; lowAt = i - pad; } }
      // The browser's guarded render against node's: the lag that fits best around the highest sample, that ear.
      let best = null;
      for (let lag = 0; lag <= 1200; lag++) {
        let worst = 0, cnt = 0;
        for (let i = Math.max(0, a.n - 2000); i < Math.min(n - lag, a.n + 2000); i++) { const d = Math.abs(yes.ch[a.side][i + lag] - (a.side === 0 ? oL : oR)[i + pad]); if (d > worst) worst = d; cnt++; }
        if (!best || worst < best.worst) best = { lag, worst, cnt };
      }
      const outAtTop = Math.abs(yes.ch[a.side][Math.min(n - 1, a.n + best.lag)]);
      const sy = yes.a.stats ?? {};
      Object.assign(row, {
        ticks, voiceAlone: alone, linesInTheTake: lines, files: no.a.files, started: no.a.stats?.started ?? null, notOnList: no.a.notOnList?.length ?? null, notFetched: no.a.notFetched?.length ?? null,
        noGuard: { truePeakDb: fix(truePeakDb(no.ch)), lufs: fix(levelLufs(no.ch).lufs ?? levelLufs(no.ch), 2), highestSampleDb: fix(db(a.v)), atSeconds: fix(a.n / RATE, 4), ear: a.side === 0 ? "left" : "right" },
        guard: { truePeakDb: fix(truePeakDb(yes.ch)), highestSampleDb: fix(db(b.v)), atSeconds: fix(b.n / RATE, 4), ear: b.side === 0 ? "left" : "right", limiterOnThePage: sy.limiter ?? null, holds: sy.guardHolds ?? null, heldSeconds: sy.guardHeldSeconds ?? null, deepestDb: sy.guardDeepestDb ?? null },
        guardInNode: {
          limiterLowestGainDb: fix(db(low)), lowestGainAtSeconds: lowAt >= 0 && low < 1 ? fix(lowAt / RATE, 4) : null, secondsGainUnder1: fix(turned / RATE, 4), gainAtTheHighestSampleDb: fix(db(gain[a.n + pad])),
          samplesBentByTheCurve: bent, curveMostDb: fix(bentMostDb), truePeakDbAfterTheGuard: fix(truePeakDb([oL, oR])),
          againstTheBrowser: { lagFrames: best.lag, worstDifference: best.worst, framesCompared: best.cnt },
        },
        browserAtTheHighestSample: { inDb: fix(db(a.v)), outDb: fix(db(outAtTop)), reductionDb: fix(db(outAtTop) - db(a.v)) },
        truePeakDownByTheGuardDb: fix(truePeakDb(yes.ch) - truePeakDb(no.ch)),
        seconds: Number(((Date.now() - began) / 1000).toFixed(1)),
      });
    } catch (e) {
      row.failed = String(e?.message ?? e).slice(0, 300);
    }
    rmSync(join(takes, name), { force: true });
    appendFileSync(out, JSON.stringify(row) + "\n");
  }
  console.error("done");
} catch (e) {
  console.error(`The count failed: ${e.message}`);
  code = 2;
} finally {
  if (browser) await browser.close().catch(() => {});
  if (served) await served.close().catch(() => {});
  rmSync(dir, { recursive: true, force: true });
  rmSync(takes, { recursive: true, force: true });
}
process.exit(code);
