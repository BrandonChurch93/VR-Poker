#!/usr/bin/env node
// node pipeline/sound/heldlines.mjs [--seeds 1987,2,3] [--factors 1,4,10] [--out FILE.json]
// The held lines of whole nights, as numbers (the lead's B3664 (3), B3709 (4), B3745 (2) and (3)). No call; nothing
// of the tree is written. The model, and what in it is real and what is made up: pipeline/sound/lib/heldnight.mjs.
// Six prints for each seed and factor:
//   NOT PLAYED: the samples over -45 dB of each held line's file that lie before the place it started at (the
//     shipped opus file decoded by ffmpeg to 48 kHz, one channel). The row tests/livesound.heldlines holds it at 0.
//   LAG: how far behind the night each held line starts, in ms (the ticks between the read of its row and its
//     start), and how many held lines the same man's next line, or a stop row, ends before their own end.
//   ROWS UNDER WAY: of the held lines, how many are a later line of a row of the talk (the line's momentId) that
//     was already under way, and the ticks between that row's first line and theirs.
//   TAILS (B3771 (3)): of the held lines that the same man's next line ends before their own end, the samples
//     over -45 dB in the part that is cut (from the place the voice is told to end, to the file's end; the voice
//     fades over the player's 0.05 s from that place), and what the next line would wait by.
//   NOTICE (B3771 (5)): for the held lines that are the first line of their row, the ticks between the talk's
//     answer (the line first seen in world.talk.coming) and the line's start.
//   MOST DECODED (B3771 (2)): the most MB of decoded lines alive over the night.
// Nobody here can hear: these are counts.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { heldNight, partsUnderTsx, laterLines } from "./lib/heldnight.mjs";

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
      const fade = parts.TUNING.stopFadeSeconds;
      const lenTicks = (x) => (x.seconds - x.offsetTicks / tickHz) * tickHz;
      for (const h of held) {
        if (h.seconds === null || h.stopAt === null || h.stopAt === undefined) continue;
        // The seconds of the file that were left when the voice was told to end (its fade starts there).
        const left = h.seconds - h.offsetTicks / tickHz - h.intoSeconds - (h.stopAt - fade - h.when);
        if (left <= 1e-9) continue;
        const next = r.rows.find((x) => x.key === h.key && x.readAt > h.readAt);
        const { s: samples } = samplesOf(h.id);
        const from = Math.max(0, samples.length - Math.round(left * RATE));
        let over = 0, top = 0;
        for (let i = from; i < samples.length; i++) { const v = Math.abs(samples[i]); if (v > LINE) over++; if (v > top) top = v; }
        const after = next && !next.stop ? r.rows.find((x) => x.key === h.key && x.readAt > next.readAt) : null;
        // What the next line would wait by: the held line's lag (A), or what is left of the held line if that is less (B).
        const waitA = h.heldTicks;
        const waitB = Math.min(h.heldTicks, Math.ceil(left * tickHz - 1e-9));
        const chains = (wait) => !!(after && !after.stop && next.seconds !== null && next.startedAt !== null && after.readAt < next.startedAt + wait + lenTicks(next));
        cutBy.push({ id: h.id, key: h.key, tick: h.tick, by: !next ? "a row not found" : next.stop ? "a stop row" : `the same man's next line ${next.id}`, nextIsLine: !!(next && !next.stop), nextHeld: !!(next && !next.stop && next.heldTicks > 0), cutMs: left * 1000, samplesOver: over, topDb: top > 0 ? 20 * Math.log10(top) : null, lagMs: h.lagMs, heldTicks: h.heldTicks, waitA, waitB, chainsA: !!(next && !next.stop) && chains(waitA), chainsB: !!(next && !next.stop) && chains(waitB), nightGapMs: next ? (next.readAt - (h.readAt + lenTicks(h))) * TICK_MS : null });
      }
      const cutWorst = cutBy.reduce((a, b) => (!a || b.cutMs > a.cutMs ? b : a), null);
      console.log(`  LAG behind the night: worst ${worst ? `${worst.lagMs.toFixed(1)} ms (${worst.id}, tick ${worst.tick}, held ${worst.heldTicks} ticks, its decode ${worst.decodeMs.toFixed(0)} ms)` : "none"}; median ${middle(lags)?.toFixed(1) ?? "none"} ms; over 50 ms ${lags.filter((v) => v > 50).length}, over 100 ms ${lags.filter((v) => v > 100).length}, over 250 ms ${lags.filter((v) => v > 250).length}.`);
      console.log(`  ENDED BEFORE THEIR OWN END by the next row under their key: ${cutBy.length} of ${held.length}${cutWorst ? `; the most cut ${cutWorst.cutMs.toFixed(1)} ms (${cutWorst.id}, by ${cutWorst.by})` : ""}.`);
      const byLine = cutBy.filter((c) => c.nextIsLine);
      const loud = byLine.filter((c) => c.samplesOver > 0);
      console.log(`  TAILS: ended by the same man's next line before their own end ${byLine.length} (by a stop row ${cutBy.length - byLine.length}); with samples over -45 dB in the cut part ${loud.length}${loud.length ? `: ${loud.map((c) => `${c.id} (tick ${c.tick}; ${c.cutMs.toFixed(1)} ms cut, ${c.samplesOver} samples over, loudest ${c.topDb.toFixed(1)} dB; lag ${c.heldTicks} ticks; ${c.by}; it would wait ${c.waitA} ticks by the lag, ${c.waitB} by what is left; the wait reaches a third line: ${c.chainsA ? "yes" : "no"} / ${c.chainsB ? "yes" : "no"})`).join("; ")}` : ""}. Of all ${byLine.length}: would wait by the lag ${byLine.map((c) => c.waitA).join(",") || "none"} ticks; by what is left ${byLine.map((c) => c.waitB).join(",") || "none"} ticks; reach a third line ${byLine.filter((c) => c.chainsA).length} / ${byLine.filter((c) => c.chainsB).length}.`);
      console.log(`  MOST DECODED: ${r.mostMb.toFixed(2)} MB of decoded lines alive at the most over the night (${r.before.decodedLineMegabytes.toFixed(2)} MB at tick 0; ${r.after.decodedLineMegabytes.toFixed(2)} MB at its end).`);
      console.log(`  DECODES (B3813 (1)): ${r.nightDecodes} decodes of a line in the night (after tick 0); ${r.forNothing.length} of them FOR NOTHING (no voice ever started on those decoded samples: the line was let go, or the night ended, first).`);
      console.log(`  SPEAKING AND LET GO: ${r.speakingLetGo} lines were let go by the loader while their voice still spoke (the voice keeps its samples to its end: no sound is cut); at the most ${r.mostOutsideMb.toFixed(2)} MB alive outside the loader's count at one tick, and ${r.mostAliveMb.toFixed(2)} MB alive in all (the count and those).`);
      // ROWS UNDER WAY: a held line that is a later line of its row of the talk (the same momentId, the lines of one
      // saying of the row: each no more than 20 s of ticks after the one before it).
      const under = laterLines(r, tickHz);
      const noMoment = held.filter((h) => !h.momentId).length;
      const firsts = held.filter((h) => h.momentId && !under.some((u) => u.id === h.id && u.tick === h.tick));
      const notice = firsts.map((h) => h.noticeTicks ?? 0);
      console.log(`  NOTICE: the ${firsts.length} held lines that are the first line of their row: ticks between the talk's answer and the line's start: least ${notice.length ? Math.min(...notice) : "none"}, median ${middle(notice) ?? "none"}, most ${notice.length ? Math.max(...notice) : "none"}; with 0 or 1 ticks ${notice.filter((n) => n <= 1).length}; with as many ms as their own decode takes or more ${firsts.filter((h) => (h.noticeTicks ?? 0) * TICK_MS >= h.decodeMs).length}. The later lines of a row (${under.length}): ${under.filter((u) => u.noticeTicks * TICK_MS >= u.decodeMs).length} with as many ms of notice as their own decode takes.`);
      const gaps = under.map((u) => u.ticksAfterFirst);
      const tooShort = under.filter((u) => u.ticksAfterFirst * TICK_MS < u.decodeMs);
      console.log(`  ROWS UNDER WAY: of the ${held.length} held, ${under.length} are a later line of a row already under way, ${held.length - under.length - noMoment} are the first line of their row, ${noMoment} carry no row (momentId null). Ticks between the row's first line and theirs: least ${gaps.length ? Math.min(...gaps) : "none"}, median ${middle(gaps) ?? "none"}, most ${gaps.length ? Math.max(...gaps) : "none"}; with fewer ms between than their own decode takes: ${tooShort.length}.`);
      out.push({ seed, factor: r.factor, nightDecodes: r.nightDecodes, forNothing: r.forNothing, speakingLetGo: r.speakingLetGo, mostOutsideMb: r.mostOutsideMb, mostAliveMb: r.mostAliveMb, ticks: r.ticks, endedAt: r.endedAt, lines: r.lines.length, before: r.before, stats: r.stats, held: held.map((h) => ({ id: h.id, tick: h.tick, readAt: h.readAt, heldTicks: h.heldTicks, intoMs: h.intoSeconds * 1000, lagMs: h.lagMs, offsetTicks: h.offsetTicks, headMs: h.headMs, samplesOver: h.samplesOver, lostMs: h.lostMs, momentId: h.momentId, decodeMs: h.decodeMs, seconds: h.seconds, key: h.key, noticeTicks: h.noticeTicks, when: h.when, stopAt: h.stopAt })), mostMb: r.mostMb, firsts: firsts.map((h) => ({ id: h.id, tick: h.tick, noticeTicks: h.noticeTicks, decodeMs: h.decodeMs })), cutBy, under, never: r.never.map((x) => ({ id: x.id, tick: x.tick })) });
    }
    console.log(`  (seed ${seed}: ${((Date.now() - started) / 1000).toFixed(1)} s on this machine)`);
  }
  if (flag("out", null)) writeFileSync(flag("out", null), JSON.stringify(out, null, 1));
  process.exit(0);
}
