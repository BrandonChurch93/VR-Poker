#!/usr/bin/env node
// B2963 (2) (the lead, 5:06 PM MT, Dec 7, 2026): a trial, at no credit, of three kinds of the same row on the page's
// own offline render (the shipped files, the room on), so that a level, a place or a guard setting is moved only on
// numbers and on Brandon's ear. Nothing in the game is changed by this tool.
//   K1  the row as it stands, the guard on.
//   K2  the guard on, the row's own gain (the `gain` of the line's play row in the take) lower by just what brings the
//       take's no-guard true peak to -1.0 dB (found by rendering, at most 6 renders: taken when it reads -1.010 to
//       -1.000 dB, at or under the line and never over it, so that the limiter's gain stays 1).
//   K3  the guard on, the place 1.1 dB lower for the side men: a gain of -1.1 dB AFTER the panner of a line whose
//       source is Vince.mouth or Donnie.mouth. The feed to the room leaves before the panner and is not moved. The
//       player has no such gain, so the trial's own bundle is built with ONE hunk laid on src/sound/player.ts at build
//       time (the file on the disk is not changed); with no trial asked the hunk does nothing, and the tool checks that
//       K1's no-guard true peak equals count 3's record, made on the bundle without the hunk.
// The rows: the 10 of count 3 (count-3-records.jsonl beside this file) whose limiter gain goes lowest, and 2 the
// limiter never touches, one of each man: of his untouched rows the one whose loudness is the middle one.
// For each kind: true peak, integrated loudness, the loudest 0.4 s (K-weighted, a window moved in steps of 0.01 s),
// the limiter's greatest reduction and the seconds its gain is under 1 (the page's limiter run in node on the kind's
// no-guard render, as count 3 does). For K1 also the difference signal: the guarded render minus the no-guard one,
// lined up by the lag that fits best (432 frames in count 3), over the 0.4 s round the highest sample. For each kind
// the row's loudness against the line before it and the line after it in script/lines.json that has a file on the
// list (the neighbour as it stands for K1 and K2; with the place lower too, if he is a side man, for K3).
// usage (in the clone, nothing beside it): node pipeline/sound/reports/levels/trial.mjs OUTDIR [--rows id,id] [--wavs 3]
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
if (!outDir) { console.error("usage: trial.mjs OUTDIR [--rows id,id] [--wavs 3]"); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
const wavs = Number(arg("wavs") ?? 3);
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
export const PLACE_DB = -1.1;
export const SIDE_MOUTHS = ["Vince.mouth", "Donnie.mouth"];
export const TARGET_DB = -1.0;

// ---- the rows ----
const count3 = readFileSync(join(here, "count-3-records.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => !r.failed);
const byId = new Map(count3.map((r) => [r.id, r]));
const worst = [...count3].sort((a, b) => a.guardInNode.limiterLowestGainDb - b.guardInNode.limiterLowestGainDb || (a.id < b.id ? -1 : 1)).slice(0, 10).map((r) => r.id);
const controlOf = (man) => {
  const free = count3.filter((r) => r.speaker === man && r.guardInNode.secondsGainUnder1 === 0).sort((a, b) => a.noGuard.lufs - b.noGuard.lufs || (a.id < b.id ? -1 : 1));
  return free[Math.floor((free.length - 1) / 2)].id;
};
const controls = ["Vince", "Donnie"].map(controlOf);
const asked = arg("rows")?.split(",") ?? null;
const rows = asked ?? [...worst, ...controls];
const hasFile = (id) => manifest.items[id]?.kind === "line";
const order = lines.map((l) => l.id);
const neighbourOf = (id, step) => { for (let i = order.indexOf(id) + step; i >= 0 && i < order.length; i += step) if (hasFile(order[i])) return order[i]; return null; };

// ---- the page ----
const dir = mkdtempSync(join(tmpdir(), "sound-trial-"));
const takes = mkdtempSync(join(tmpdir(), "sound-trial-takes-"));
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
/** One render of a take file: guard on or off; place: null, or the trial's { db, sources }. */
const render = async (name, guard, place = null) => {
  renders++;
  const a = await within(page.evaluate(([t, g, k]) => { globalThis.__trialPlace = k; return soundOffline.renderTake(t, "audio/manifest.json", { room: true, guard: g }); }, [name, guard, place]), 120000, "the render");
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
const rms = (x, from, to) => { let s = 0; for (let i = from; i < to; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, to - from)); };
/** K1's difference signal: guarded minus no-guard, by the best lag, over the 0.4 s round the highest sample. */
const differenceOf = (no, yes) => {
  const a = top(no), n = no[0].length;
  let best = null;
  for (let lag = 0; lag <= 1200; lag++) {
    let sum = 0;
    for (let i = Math.max(0, a.n - 2000); i < Math.min(n - lag, a.n + 2000); i++) { const d = yes[a.side][i + lag] - no[a.side][i]; sum += d * d; }
    if (!best || sum < best.sum) best = { lag, sum };
  }
  const half = Math.round(0.2 * RATE), from = Math.max(0, a.n - half), to = Math.min(n - best.lag, a.n + half);
  const diff = [0, 1].map((c) => { const d = new Float32Array(to - from); for (let i = from; i < to; i++) d[i - from] = yes[c][i + best.lag] - no[c][i]; return d; });
  const ear = a.side, dEar = rms(diff[ear], 0, to - from), vEar = rms(no[ear], from, to);
  const dBoth = Math.sqrt((rms(diff[0], 0, to - from) ** 2 + rms(diff[1], 0, to - from) ** 2) / 2), vBoth = Math.sqrt((rms(no[0], from, to) ** 2 + rms(no[1], from, to) ** 2) / 2);
  return {
    lagFrames: best.lag, windowSeconds: [fix(from / RATE, 4), fix(to / RATE, 4)], ear: ear === 0 ? "left" : "right",
    thatEar: { differenceRmsDb: fix(db(dEar), 2), voiceRmsDb: fix(db(vEar), 2), differenceUnderTheVoiceDb: fix(db(dEar) - db(vEar), 2) },
    bothEars: { differenceRmsDb: fix(db(dBoth), 2), voiceRmsDb: fix(db(vBoth), 2), differenceUnderTheVoiceDb: fix(db(dBoth) - db(vBoth), 2) },
    differenceHighestSampleDb: fix(db(Math.max(top(diff).v, 0))),
  };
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
/** What is read of one kind: its no-guard and its guarded render. */
const kindOf = (no, yes) => ({
  truePeakDb: fix(truePeakDb(yes.ch)), noGuardTruePeakDb: fix(truePeakDb(no.ch)), lufs: lufsOf(yes.ch), gate: gateOf(yes.ch), noGuardLufs: lufsOf(no.ch), noGuardGate: gateOf(no.ch), loudest400: loudest400(yes.ch),
  limiter: limiterOn(no.ch), limiterOnThePage: yes.a.stats?.limiter ?? null, heldSecondsOnThePage: yes.a.stats?.guardHeldSeconds ?? null,
});
const place = { db: PLACE_DB, sources: SIDE_MOUTHS };
const near = new Map();
/** A neighbour's loudness: as it stands, or with the place lower when he is a side man. */
const neighbour = async (id, lower) => {
  if (!id) return null;
  const t = takeOf(id, 1, false);
  const moved = lower && SIDE_MOUTHS.includes(t.source);
  const key = `${id}|${moved}`;
  if (near.has(key)) return near.get(key);
  const name = `near-${id}.take.json`;
  put(name, t.take);
  const y = await render(name, true, moved ? place : null);
  rmSync(join(takes, name), { force: true });
  const ans = { id, speaker: script.get(id)?.speaker ?? null, linesInItsTake: t.linesInTheTake, placeLower: moved, lufs: lufsOf(y.ch), loudest400: loudest400(y.ch).lufs, truePeakDb: fix(truePeakDb(y.ch)), limiterTouchesItInCount3: byId.has(id) ? byId.get(id).guardInNode.secondsGainUnder1 > 0 : null };
  near.set(key, ans);
  return ans;
};
const against = (k, b, a) => ({ before: b ? { id: b.id, speaker: b.speaker, lufs: b.lufs, rowMinusItDb: fix(k.lufs - b.lufs, 2), loudest400RowMinusItDb: fix(k.loudest400.lufs - b.loudest400, 2) } : null, after: a ? { id: a.id, speaker: a.speaker, lufs: a.lufs, rowMinusItDb: fix(k.lufs - a.lufs, 2), loudest400RowMinusItDb: fix(k.loudest400.lufs - a.loudest400, 2) } : null });

const out = join(outDir, "trial-records.jsonl");
const done = new Set(existsSync(out) ? readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).id) : []);
try {
  let laid = 0;
  const hunk = {
    name: "the-trial-place", enforce: "pre",
    transform(text, id) {
      if (!id.split("?")[0].replace(/\\/g, "/").endsWith("/src/sound/player.ts")) return null;
      const from = "    out.connect(buses[bus]);\n    if (bus !== \"beds\") unplaced.connect(feeds[bus]);\n";
      if (text.split(from).length !== 2) throw new Error("the trial's hunk does not fit src/sound/player.ts: the two lines after the panner are not there once");
      laid++;
      return text.replace(from, "    { const k = (globalThis as any).__trialPlace; if (panner && k && row.kind === \"line\" && row.source !== null && k.sources.includes(row.source)) { const lower = gainNode(Math.pow(10, k.db / 20)); out.connect(lower); out = lower; nodes.push(lower); } }\n" + from);
    },
  };
  await build({ root, configFile: false, logLevel: "silent", publicDir: false, plugins: [hunk], build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: join(root, "src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  if (laid !== 1) throw new Error(`the trial's hunk was laid ${laid} times, not once`);
  if (!readFileSync(join(dir, "offline.js"), "utf8").includes("__trialPlace")) throw new Error("the built bundle does not hold the trial's hunk");
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  served = await serveDirs([dir, join(root, "public"), takes]);
  await open();
  for (const id of rows) {
    if (done.has(id)) continue;
    if (renders >= 8) await open();
    const began = Date.now();
    const role = controls.includes(id) && !worst.includes(id) ? "control" : "worst";
    const row = { id, speaker: script.get(id)?.speaker ?? null, role, rankByReduction: worst.indexOf(id) + 1 || null };
    try {
      const t1 = takeOf(id);
      const name = `${id}.take.json`;
      put(name, t1.take);
      // K1
      const n1 = await render(name, false), g1 = await render(name, true);
      const k1 = kindOf(n1, g1);
      const c3 = byId.get(id);
      row.ticks = t1.ticks; row.source = t1.source;
      row.hunkDoesNothingWhenNotAsked = c3 ? { count3NoGuardTruePeakDb: c3.noGuard.truePeakDb, here: k1.noGuardTruePeakDb, equal: c3.noGuard.truePeakDb === k1.noGuardTruePeakDb, count3GuardTruePeakDb: c3.guard.truePeakDb, hereGuard: k1.truePeakDb, guardEqual: c3.guard.truePeakDb === k1.truePeakDb } : null;
      k1.difference = differenceOf(n1.ch, g1.ch);
      // K2: the row's own gain lower, found by rendering.
      let lowerDb = 0, n2 = n1, tries = 0, g2 = g1;
      const name2 = `${id}.k2.take.json`;
      if (truePeakDb(n1.ch) > TARGET_DB) {
        lowerDb = truePeakDb(n1.ch) - TARGET_DB;
        for (;;) {
          put(name2, takeOf(id, Math.pow(10, -lowerDb / 20)).take);
          n2 = await render(name2, false);
          tries++;
          const off = truePeakDb(n2.ch) - TARGET_DB;
          // At or under the line, never over it (a first run let A6.34 land 0.0004 dB over, and the limiter's gain was
          // under 1 for 0.0103 s): the answer is taken when it reads -1.010 to -1.000 dB.
          if ((off <= 0 && off >= -0.01) || tries >= 6) break;
          lowerDb += off + 0.004;
        }
        g2 = await render(name2, true);
      }
      const k2 = { rowGainLowerByDb: fix(lowerDb), rowGainInTheTake: fix(Math.pow(10, -lowerDb / 20), 6), rendersToFindIt: tries, ...kindOf(n2, g2) };
      // K3: the place lower.
      const n3 = await render(name, false, place), g3 = await render(name, true, place);
      const k3 = { placeLowerByDb: PLACE_DB, noGuardTruePeakMinusK1Db: fix(truePeakDb(n3.ch) - truePeakDb(n1.ch)), ...kindOf(n3, g3) };
      rmSync(join(takes, name), { force: true }); rmSync(join(takes, name2), { force: true });
      const before = neighbourOf(id, -1), after = neighbourOf(id, 1);
      if (renders >= 8) await open();
      const bStand = await neighbour(before, false), aStand = await neighbour(after, false), bLow = await neighbour(before, true), aLow = await neighbour(after, true);
      k1.against = against(k1, bStand, aStand);
      k2.against = against(k2, bStand, aStand);
      k3.against = against(k3, bLow, aLow);
      k2.lufsMinusK1Db = fix(k2.lufs - k1.lufs, 2); k3.lufsMinusK1Db = fix(k3.lufs - k1.lufs, 2);
      k2.loudest400MinusK1Db = fix(k2.loudest400.lufs - k1.loudest400.lufs, 2); k3.loudest400MinusK1Db = fix(k3.loudest400.lufs - k1.loudest400.lufs, 2);
      Object.assign(row, { K1: k1, K2: k2, K3: k3, neighbours: { before: bStand, after: aStand, beforeWithThePlaceLower: bLow, afterWithThePlaceLower: aLow } });
      // For Brandon: the three kinds one after another, 0.6 s of silence between.
      if (role === "worst" && row.rankByReduction <= wavs) {
        const gap = Math.round(0.6 * RATE), fin = Math.round(0.005 * RATE), fout = Math.round(0.02 * RATE);
        const parts = [g1, g2, g3].map((g) => g.ch.map((x) => { const y = Float32Array.from(x); for (let i = 0; i < fin; i++) y[i] *= i / fin; for (let i = 0; i < fout; i++) y[y.length - 1 - i] *= i / fout; return y; }));
        const total = parts.reduce((s, p) => s + p[0].length, 0) + 2 * gap;
        const L = new Float32Array(total), Rr = new Float32Array(total);
        let o = 0; const starts = [];
        for (const p of parts) { starts.push(fix(o / RATE, 3)); L.set(p[0], o); Rr.set(p[1], o); o += p[0].length + gap; }
        const file = join(outDir, `VR Poker - Level Trial ${String(row.rankByReduction).padStart(2, "0")} - ${row.speaker} ${id} - 1 As It Stands, 2 The Row's Own Gain Lower, 3 The Place Lower.wav`);
        writeFileSync(file, wavBytes(L, Rr));
        row.wav = { file, seconds: fix(total / RATE, 3), partStartsSeconds: starts, partSeconds: parts.map((p) => fix(p[0].length / RATE, 3)), silenceBetweenSeconds: 0.6, fadesSeconds: { in: 0.005, out: 0.02 }, bits: 16 };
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
  console.error(`The trial failed: ${e.message}`);
  code = 2;
} finally {
  if (browser) await browser.close().catch(() => {});
  if (served) await served.close().catch(() => {});
  rmSync(dir, { recursive: true, force: true });
  rmSync(takes, { recursive: true, force: true });
}
process.exit(code);
