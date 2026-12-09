#!/usr/bin/env node
// node headsilence.mjs heldlines-A.json [heldlines-B.json ...]
// B3709 (4): for the held lines of the nights, the silence at each file's head (under -45 dB) against the ms the
// line starts in: how many lines lose sound that is over -45 dB, and the worst by name. No call; nothing is written
// to the tree. The file read is the shipped opus file of the line, decoded by ffmpeg to 48 kHz, one channel.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const root = "/home/user/workspace/VR-Poker";
const LINE = Math.pow(10, -45 / 20);
const cache = new Map();
const samplesOf = (id) => {
  if (!cache.has(id)) {
    const raw = execFileSync("ffmpeg", ["-v", "error", "-i", `${root}/public/audio/opus/voice/${id}.ogg`, "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 });
    const s = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    let first = -1;
    for (let i = 0; i < s.length; i++) if (Math.abs(s[i]) > LINE) { first = i; break; }
    cache.set(id, { s, headMs: first < 0 ? Infinity : (first / 48000) * 1000 });
  }
  return cache.get(id);
};
/** What is not played of a line that starts `intoMs` in from `fromMs`: the ms of it from the first sample over the line, and its loudest sample. */
const lostOf = (id, fromMs, intoMs) => {
  const { s, headMs } = samplesOf(id);
  const a = Math.round((fromMs / 1000) * 48000), b = Math.min(s.length, Math.round(((fromMs + intoMs) / 1000) * 48000));
  let first = -1, top = 0;
  for (let i = a; i < b; i++) { const v = Math.abs(s[i]); if (v > LINE && first < 0) first = i; if (v > top) top = v; }
  return { headMs, lostMs: first < 0 ? 0 : ((b - first) / 48000) * 1000, topDb: top > 0 ? 20 * Math.log10(top) : -Infinity };
};
const all = [];
for (const file of process.argv.slice(2)) for (const run of JSON.parse(readFileSync(file, "utf8"))) all.push(run);
all.sort((x, y) => x.seed - y.seed || x.factor - y.factor);
const out = [];
for (const run of all) {
  const rows = run.held.map((h) => ({ ...h, ...lostOf(h.id, ((h.offsetTicks ?? 0) / 60) * 1000, h.intoMs) }));
  const lose = rows.filter((r) => r.lostMs > 0).sort((x, y) => y.lostMs - x.lostMs);
  const heads = rows.map((r) => r.headMs).sort((x, y) => x - y);
  const offs = rows.filter((r) => (r.offsetTicks ?? 0) !== 0).length;
  console.log(`seed ${run.seed}, decode x${run.factor}: ${run.lines} line rows, ${rows.length} held (${offs} of them start inside their file by their own row). Silence at the head of the held files (first sample over -45 dB): least ${heads[0]?.toFixed(1)} ms, median ${heads[Math.floor(heads.length / 2)]?.toFixed(1)} ms, most ${heads[heads.length - 1]?.toFixed(1)} ms.`);
  console.log(`  lose sound over -45 dB: ${lose.length} of ${rows.length}; over 10 ms of it: ${lose.filter((r) => r.lostMs > 10).length}; over 50 ms: ${lose.filter((r) => r.lostMs > 50).length}; over 100 ms: ${lose.filter((r) => r.lostMs > 100).length}`);
  for (const r of lose.slice(0, 5)) console.log(`    ${r.id} (tick ${r.tick}): starts ${r.intoMs} ms in; its head is silent for ${r.headMs.toFixed(1)} ms; ${r.lostMs.toFixed(1)} ms of sound over -45 dB not played, the loudest sample in it ${r.topDb.toFixed(1)} dB`);
  out.push({ seed: run.seed, factor: run.factor, lines: run.lines, held: rows.length, lose: lose.length, rows });
}
writeFileSync("/tmp/look/mend/b3664/headsilence.json", JSON.stringify(out, null, 1));
