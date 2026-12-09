#!/usr/bin/env node
// B3001 (2) (the lead, Dec 7, 2026): the count, at no credit, of the trial's second kind laid on every side row the
// page's limiter touches in count 3 (count-3-records.jsonl beside this file): the row's own gain (the `gain` of the
// line's play row in the take) lower by just what brings the take's true peak to -1.010 to -1.000 dB, at or under the
// line and never over it, so that the limiter's gain stays 1. Nothing in the game is changed by this tool. All on the
// page's own offline render (the shipped files, the room on, the browser's head model, the page's guard).
// For each such row: as it stands with the guard (K1) and with its gain lower with the guard (K2): true peak,
// loudness, the loudest 0.4 s. Then every line beside such a row in script/lines.json (the line before it and the
// line after it that has a file on the list) IN THE SAME BLOCK, if the limiter does not touch it: as it stands.
// lowersum.mjs beside this file counts the rows that stand 3 dB or more under such a neighbour.
// usage (in the clone, nothing beside it): node pipeline/sound/reports/levels/lower.mjs OUTDIR [--rows id,id]
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
const R = new URL("../../../../", import.meta.url);
const root = fileURLToPath(R).replace(/\/$/, "");
const here = fileURLToPath(new URL("./", import.meta.url));
const { fromSrc } = await import(R.href + "tools/lib/src.mjs");
const { launch } = await import(R.href + "tools/lib/browser.mjs");
const { serveDirs } = await import(R.href + "tools/lib/frozen.mjs");
const { truePeakDb, levelLufs, kWeighted, blockEnergies, wavBytes, RATE } = await import(R.href + "tools/lib/mixer.mjs");
const { decode } = await import(R.href + "tools/lib/loader.mjs");
const { config, at } = await import(R.href + "tools/lib/paths.mjs");
const outDir = process.argv[2];
if (!outDir) { console.error("usage: lower.mjs OUTDIR [--rows id,id]"); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
const cfg = config();
const { readTheList } = await fromSrc("sound", "testing", "listread.ts");
console.error((await readTheList()).said);
const { makeWorldTake, worldTakeText } = await fromSrc("capture", "worldtake.ts");
const { limiterCore } = await fromSrc("sound", "limiter.ts");
const { TUNING } = await fromSrc("sound", "tuning.ts");
const manifest = JSON.parse(readFileSync(at("public", "audio", "manifest.json"), "utf8"));
const lines = JSON.parse(readFileSync(at("script", "lines.json"), "utf8"));
const script = new Map(lines.map((l) => [l.id, l]));
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const fix = (v, n = 3) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);
export const TARGET_DB = -1.0;
const count3 = readFileSync(join(here, "count-3-records.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => !r.failed);
const byId = new Map(count3.map((r) => [r.id, r]));
const touched = count3.filter((r) => r.guardInNode.secondsGainUnder1 > 0).map((r) => r.id);
const asked = arg("rows")?.split(",") ?? null;
const rows = asked ?? touched;
const hasFile = (id) => manifest.items[id]?.kind === "line";
const order = lines.map((l) => l.id);
const blockOf = (id) => script.get(id)?.block ?? null;
/** The line before (step -1) or after (step 1) that has a file on the list, if it is in the row's own block. */
const neighbourOf = (id, step) => { for (let i = order.indexOf(id) + step; i >= 0 && i < order.length; i += step) if (hasFile(order[i])) return blockOf(order[i]) === blockOf(id) ? order[i] : null; return null; };

const dir = mkdtempSync(join(tmpdir(), "sound-lower-"));
const takes = mkdtempSync(join(tmpdir(), "sound-lower-takes-"));
let browser = null, page = null, served = null, renders = 0, code = 0, all = 0;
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
/** One render of a take file: guard on or off; place: null, or the trial's { db, sources }. */
const render = async (name, guard) => {
  renders++; all++;
  const a = await within(page.evaluate(([t, g]) => soundOffline.renderTake(t, "audio/manifest.json", { room: true, guard: g }), [name, guard]), 120000, "the render");
  return { a, ch: await pull(a.frames) };
};
const top = (ch) => { let v = 0, n = -1, side = 0; for (let c = 0; c < 2; c++) for (let i = 0; i < ch[c].length; i++) { const a = Math.abs(ch[c][i]); if (a > v) { v = a; n = i; side = c; } } return { v, n, side }; };
/** The loudest 0.4 s, K-weighted, both ears: the window moved in steps of 0.01 s. */
const loudest400 = (ch) => {
  const k = ch.map(kWeighted), w = Math.round(0.4 * RATE), hop = Math.round(0.01 * RATE), n = ch[0].length;
  if (n < w) return { lufs: null, atSeconds: null };
  const sq = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) sq[i + 1] = sq[i] + k[0][i] * k[0][i] + k[1][i] * k[1][i];
  let best = -Infinity, where = 0;
  for (let i = 0; i + w <= n; i += hop) { const e = (sq[i + w] - sq[i]) / w; if (e > best) { best = e; where = i; } }
  return { lufs: fix(best > 0 ? -0.691 + 10 * Math.log10(best) : -Infinity, 2), atSeconds: fix(where / RATE, 2) };
};
const lufsOf = (ch) => { const l = levelLufs(ch); return fix(l.lufs ?? l, 2); };
/** How the integrated number was gated: the 0.4 s blocks, those over -70 LUFS, the gate (their mean less 10), those kept. */
const gateOf = (ch) => {
  const l = (e) => (e > 0 ? -0.691 + 10 * Math.log10(e) : -Infinity);
  const blocks = blockEnergies(ch.map(kWeighted));
  const loud = blocks.filter((e) => l(e) > -70);
  if (!loud.length) return { blocks: blocks.length, overMinus70: 0, gateLufs: null, kept: 0 };
  const gate = l(loud.reduce((n, v) => n + v, 0) / loud.length) - 10;
  return { blocks: blocks.length, overMinus70: loud.length, gateLufs: fix(gate, 2), kept: loud.filter((e) => l(e) > gate).length };
};
const line = Math.pow(10, cfg.mix.truePeakMaxDb / 20);
/** The page's limiter in node on a no-guard render: its lowest gain and the seconds its gain is under 1. */
const limiterOn = (ch) => {
  const core = limiterCore(RATE, line, TUNING.limiterLookSeconds, TUNING.limiterReleaseSeconds, TUNING.limiterLandOver);
  const n = ch[0].length, pad = core.delay;
  const inL = new Float32Array(n + pad), inR = new Float32Array(n + pad);
  inL.set(ch[0]); inR.set(ch[1]);
  const oL = new Float32Array(n + pad), oR = new Float32Array(n + pad), gain = new Float64Array(n + pad);
  core.run(inL, inR, oL, oR, n + pad, gain);
  let low = 1, turned = 0;
  for (let i = pad; i < n + pad; i++) { if (gain[i] < 1) turned++; if (gain[i] < low) low = gain[i]; }
  return { greatestReductionDb: fix(db(low)), secondsGainUnder1: fix(turned / RATE, 4) };
};
const takeOf = (id, gain = 1, strict = true) => {
  const samples = decode(at(manifest.items[id].pieces[0].source));
  const ticks = Math.round((samples.length / RATE) * 60);
  const take = makeWorldTake({ preset: "night.later", seed: cfg.seed, line: id, ticks, cards: null, gag: null, captions: true });
  const mine = take.sound.filter((r) => r.kind === "line" && r.action === "play");
  if (!strict) { const one = mine.find((r) => r.id === id); if (!one) throw new Error(`the take of ${id} holds no play row of it`); return { take, ticks, source: one.source, linesInTheTake: mine.map((r) => r.id) }; }
  if (mine.length !== 1 || mine[0].id !== id) throw new Error(`the take of ${id} holds ${mine.map((r) => r.id).join(", ") || "no line"}`);
  if (mine[0].gain !== 1) throw new Error(`the row's own gain in the take is ${mine[0].gain}, not 1`);
  mine[0].gain = gain;
  return { take, ticks, source: mine[0].source };
};
const put = (name, take) => writeFileSync(join(takes, name), worldTakeText(take));
const read = (y) => ({ truePeakDb: fix(truePeakDb(y.ch)), lufs: lufsOf(y.ch), loudest400: loudest400(y.ch), limiterOnThePage: y.a.stats?.limiter ?? null, heldSecondsOnThePage: y.a.stats?.guardHeldSeconds ?? null });
const inLine = (v) => v <= TARGET_DB && v >= TARGET_DB - 0.01;
const out = join(outDir, "lower-records.jsonl"), outNear = join(outDir, "lower-neighbours.jsonl");
const doneOf = (f) => new Set(existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).id) : []);
const done = doneOf(out), doneNear = doneOf(outNear);
try {
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  served = await serveDirs([dir, join(root, "public"), takes]);
  await open();
  for (const id of rows) {
    if (done.has(id)) continue;
    if (renders >= 8) await open();
    const began = Date.now();
    const c3 = byId.get(id);
    const row = { id, speaker: script.get(id)?.speaker ?? null, block: blockOf(id), before: neighbourOf(id, -1), after: neighbourOf(id, 1) };
    try {
      const t1 = takeOf(id);
      const name = `${id}.take.json`, name2 = `${id}.k2.take.json`;
      put(name, t1.take);
      const g1 = await render(name, true);
      const k1 = read(g1);
      row.ticks = t1.ticks; row.source = t1.source;
      row.sameAsCount3 = { count3GuardTruePeakDb: c3.guard.truePeakDb, here: k1.truePeakDb, equal: c3.guard.truePeakDb === k1.truePeakDb, count3NoGuardTruePeakDb: c3.noGuard.truePeakDb };
      // K2: found by rendering. The first guess is count 3's no-guard true peak over the line; the first render is
      // without the guard (it says how far off the guess is), the next with it; with the limiter's gain at 1 the
      // guarded render is the no-guard one, later by the guard's look, so its true peak is read the same way.
      let lowerDb = c3.noGuard.truePeakDb - TARGET_DB, tries = 0, g2 = null, how = null;
      for (;;) {
        put(name2, takeOf(id, Math.pow(10, -lowerDb / 20)).take);
        const n2 = await render(name2, false);
        tries++;
        const off = truePeakDb(n2.ch) - TARGET_DB;
        if (!inLine(truePeakDb(n2.ch))) lowerDb += off + 0.004;
        put(name2, takeOf(id, Math.pow(10, -lowerDb / 20)).take);
        g2 = await render(name2, true);
        tries++;
        const lim = limiterOn(g2.ch);
        if ((inLine(truePeakDb(g2.ch)) && lim.secondsGainUnder1 === 0) || tries >= 8) { how = lim; break; }
        lowerDb += truePeakDb(g2.ch) - TARGET_DB + 0.004;
        if (renders >= 8) await open();
      }
      const k2 = { rowGainLowerByDb: fix(lowerDb), rowGainInTheTake: fix(Math.pow(10, -lowerDb / 20), 6), rendersToFindIt: tries, ...read(g2), limiterInNodeOnIt: how, landed: inLine(truePeakDb(g2.ch)) && how.secondsGainUnder1 === 0 };
      k2.lufsMinusK1Db = fix(k2.lufs - k1.lufs, 2); k2.loudest400MinusK1Db = fix(k2.loudest400.lufs - k1.loudest400.lufs, 2);
      rmSync(join(takes, name), { force: true }); rmSync(join(takes, name2), { force: true });
      Object.assign(row, { K1: k1, K2: k2 });
      row.seconds = Number(((Date.now() - began) / 1000).toFixed(1));
    } catch (e) {
      row.failed = String(e?.message ?? e).slice(0, 300);
      await open().catch(() => {});
    }
    appendFileSync(out, JSON.stringify(row) + "\n");
    console.error(`${id} ${row.failed ? "FAILED " + row.failed : "done"}`);
  }
  // The neighbours the limiter does not touch (or that are not side rows): as they stand.
  const changed = new Set(rows);
  const near = [...new Set(rows.flatMap((id) => [neighbourOf(id, -1), neighbourOf(id, 1)]).filter((x) => x && !changed.has(x)))];
  for (const id of near) {
    if (doneNear.has(id)) continue;
    if (renders >= 8) await open();
    const row = { id, speaker: script.get(id)?.speaker ?? null, block: blockOf(id), limiterTouchesItInCount3: byId.has(id) ? byId.get(id).guardInNode.secondsGainUnder1 > 0 : null };
    try {
      const t = takeOf(id, 1, false);
      const name = `near-${id}.take.json`;
      put(name, t.take);
      const y = await render(name, true);
      rmSync(join(takes, name), { force: true });
      Object.assign(row, { linesInItsTake: t.linesInTheTake, ...read(y) });
    } catch (e) {
      row.failed = String(e?.message ?? e).slice(0, 300);
      await open().catch(() => {});
    }
    appendFileSync(outNear, JSON.stringify(row) + "\n");
    console.error(`near ${id} ${row.failed ? "FAILED " + row.failed : "done"}`);
  }
  console.error(`renders ${all}`);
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
