#!/usr/bin/env node
// node pipeline/sound/heldlines.mjs [--seeds 1987,2,3] [--factors 1,4,10] [--out FILE.json]
// The held lines of whole nights, as numbers (the lead's B3664 (3), B3709 (4), B3745 (2) and (3)). No call; nothing
// of the tree is written. The model, and what in it is real and what is made up: pipeline/sound/lib/heldnight.mjs.
// Three prints for each seed and factor:
//   NOT PLAYED: the samples over -45 dB of each held line's file that lie before the place it started at (the
//     shipped opus file decoded by ffmpeg to 48 kHz, one channel). The row tests/livesound.heldlines holds it at 0.
//   LAG: how far behind the night each held line starts, in ms (the ticks between the read of its row and its
//     start), and how many held lines the same man's next line, or a stop row, ends before their own end.
//   ROWS UNDER WAY: of the held lines, how many are a later line of a row of the talk (the line's momentId) that
//     was already under way, and the ticks between that row's first line and theirs.
// Nobody here can hear: these are counts.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { heldNight, partsUnderTsx } from "./lib/heldnight.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const flag = (name, otherwise) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
};
const seeds = flag("seeds", "1987,2,3").split(",").map(Number);
const factors = flag("factors", "1,4,10").split(",").map(Number);
const LINE = Math.pow(10, -45 / 20);
const RATE = 48000;
const cache = new Map();
/** The shipped file of a line, decoded: its samples and the ms of its head under -45 dB. */
export const samplesOf = (id) => {
  if (!cache.has(id)) {
    const raw = execFileSync("ffmpeg", ["-v", "error", "-i", join(root, `public/audio/opus/voice/${id}.ogg`), "-f", "f32le", "-ac", "1", "-ar", String(RATE), "-"], { maxBuffer: 1 << 28 });
    const s = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    let first = -1;
    for (let i = 0; i < s.length; i++) if (Math.abs(s[i]) > LINE) { first = i; break; }
    cache.set(id, { s, headMs: first < 0 ? Infinity : (first / RATE) * 1000 });
  }
  return cache.get(id);
};
/** What is not played of a held line: the samples over the line, the ms from the first of them to its start, the loudest. */
export const notPlayed = (row, tickHz) => {
  const { s, headMs } = samplesOf(row.id);
  const a = Math.round((row.offsetTicks / tickHz) * RATE);
  const b = Math.min(s.length, Math.round((row.offsetTicks / tickHz + row.intoSeconds) * RATE));
  let first = -1, top = 0, over = 0;
  for (let i = a; i < b; i++) { const v = Math.abs(s[i]); if (v > LINE) { over++; if (first < 0) first = i; } if (v > top) top = v; }
  return { headMs, samplesOver: over, lostMs: first < 0 ? 0 : ((b - first) / RATE) * 1000, topDb: top > 0 ? 20 * Math.log10(top) : -Infinity };
};
const middle = (a) => (a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : null);

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const parts = await partsUnderTsx();
  const tickHz = parts.clock.tickHz;
  const TICK_MS = 1000 / tickHz;
  const out = [];
  for (const seed of seeds) {
    const started = Date.now();
    const runs = await heldNight(parts, seed, factors);
    for (const r of runs) {
      const held = r.held.map((h) => ({ ...h, ...notPlayed(h, tickHz) }));
      const lose = held.filter((h) => h.samplesOver > 0).sort((x, y) => y.lostMs - x.lostMs);
      const into = held.map((h) => h.intoSeconds * 1000);
      console.log(`seed ${seed}, decode x${r.factor}: the night ${r.ticks} ticks (over at ${r.endedAt}); before tick 0: ${r.before.loaded} files decoded, ${r.before.fetched} lines fetched and not decoded; line rows ${r.lines.length}, HELD ${held.length}, never started ${r.never.length}; player ${JSON.stringify({ started: r.stats.started, late: r.stats.late, notLoaded: r.stats.notLoaded })}; files with no measured decode ${r.notMeasured.length}.`);
      console.log(`  NOT PLAYED: held lines that start inside their file ${into.filter((v) => v > 0).length} of ${held.length} (most ${Math.max(0, ...into).toFixed(1)} ms in); lose samples over -45 dB: ${lose.length} of ${held.length}, ${lose.reduce((n, h) => n + h.samplesOver, 0)} samples in all; over 10 ms of it ${lose.filter((h) => h.lostMs > 10).length}, over 50 ms ${lose.filter((h) => h.lostMs > 50).length}, over 100 ms ${lose.filter((h) => h.lostMs > 100).length}.`);
      for (const h of lose.slice(0, 5)) console.log(`    ${h.id} (tick ${h.tick}): starts ${(h.intoSeconds * 1000).toFixed(1)} ms in; its head is under -45 dB for ${h.headMs.toFixed(1)} ms; ${h.lostMs.toFixed(1)} ms not played (${h.samplesOver} samples over -45 dB), the loudest of them ${h.topDb.toFixed(1)} dB`);
      // LAG: behind the night, and what ends a held line before its own end.
      const lags = held.map((h) => h.lagMs);
      const worst = held.reduce((a, b) => (!a || b.lagMs > a.lagMs ? b : a), null);
      const cutBy = [];
      for (const h of held) {
        if (h.seconds === null) continue;
        // Its own end if it plays all that is left of its file from its start.
        const leftTicks = (h.seconds - h.offsetTicks / tickHz - h.intoSeconds) * tickHz;
        const end = h.startedAt + leftTicks;
        const next = r.rows.find((x) => x.key === h.key && x.readAt > h.readAt);
        if (next && next.readAt < end) cutBy.push({ id: h.id, by: next.stop ? "a stop row" : `the same man's next line ${next.id}`, cutMs: (end - next.readAt) * TICK_MS, lagMs: h.lagMs, nightGapMs: (next.readAt - (h.readAt + (h.seconds - h.offsetTicks / tickHz) * tickHz)) * TICK_MS });
      }
      const cutWorst = cutBy.reduce((a, b) => (!a || b.cutMs > a.cutMs ? b : a), null);
      console.log(`  LAG behind the night: worst ${worst ? `${worst.lagMs.toFixed(1)} ms (${worst.id}, tick ${worst.tick}, held ${worst.heldTicks} ticks, its decode ${worst.decodeMs.toFixed(0)} ms)` : "none"}; median ${middle(lags)?.toFixed(1) ?? "none"} ms; over 50 ms ${lags.filter((v) => v > 50).length}, over 100 ms ${lags.filter((v) => v > 100).length}, over 250 ms ${lags.filter((v) => v > 250).length}.`);
      console.log(`  ENDED BEFORE THEIR OWN END by the next row under their key: ${cutBy.length} of ${held.length}${cutWorst ? `; the most cut ${cutWorst.cutMs.toFixed(1)} ms (${cutWorst.id}, by ${cutWorst.by})` : ""}.`);
      // ROWS UNDER WAY: a held line that is a later line of its row of the talk (the same momentId, the lines of one
      // saying of the row: each no more than 20 s of ticks after the one before it).
      const lines = r.lines;
      const under = [];
      let noMoment = 0;
      for (const h of held) {
        if (!h.momentId) { noMoment++; continue; }
        const i = lines.indexOf(lines.find((x) => x.readAt === h.readAt && x.id === h.id));
        let first = null;
        let last = h;
        for (let k = i - 1; k >= 0; k--) {
          const x = lines[k];
          if (x.momentId !== h.momentId) continue;
          if (last.tick - x.tick > 20 * tickHz) break;
          first = x;
          last = x;
        }
        if (first) under.push({ id: h.id, momentId: h.momentId, ticksAfterFirst: h.tick - first.tick, decodeMs: h.decodeMs });
      }
      const gaps = under.map((u) => u.ticksAfterFirst);
      const tooShort = under.filter((u) => u.ticksAfterFirst * TICK_MS < u.decodeMs);
      console.log(`  ROWS UNDER WAY: of the ${held.length} held, ${under.length} are a later line of a row already under way, ${held.length - under.length - noMoment} are the first line of their row, ${noMoment} carry no row (momentId null). Ticks between the row's first line and theirs: least ${gaps.length ? Math.min(...gaps) : "none"}, median ${middle(gaps) ?? "none"}, most ${gaps.length ? Math.max(...gaps) : "none"}; with fewer ms between than their own decode takes: ${tooShort.length}.`);
      out.push({ seed, factor: r.factor, ticks: r.ticks, endedAt: r.endedAt, lines: r.lines.length, before: r.before, stats: r.stats, held: held.map((h) => ({ id: h.id, tick: h.tick, readAt: h.readAt, heldTicks: h.heldTicks, intoMs: h.intoSeconds * 1000, lagMs: h.lagMs, offsetTicks: h.offsetTicks, headMs: h.headMs, samplesOver: h.samplesOver, lostMs: h.lostMs, momentId: h.momentId, decodeMs: h.decodeMs, seconds: h.seconds })), cutBy, under, never: r.never.map((x) => ({ id: x.id, tick: x.tick })) });
    }
    console.log(`  (seed ${seed}: ${((Date.now() - started) / 1000).toFixed(1)} s on this machine)`);
  }
  if (flag("out", null)) writeFileSync(flag("out", null), JSON.stringify(out, null, 1));
  process.exit(0);
}
