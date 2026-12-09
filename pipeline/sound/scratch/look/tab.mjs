// Read-only: speaker x word count x pass/miss of the rest9 one-line units, and the silence between two sounds of each missed take.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
const root = "/home/user/workspace/VR-Poker";
const { readLedger } = await import(`${root}/pipeline/sound/lib/ledger.mjs`);
const { isRest9Row } = await import(`${root}/pipeline/sound/lib/rest.mjs`);
const { twoHalves } = await import(`${root}/pipeline/sound/halves.mjs`);
const lines = JSON.parse(fs.readFileSync(`${root}/script/lines.json`, "utf8"));
const rows = readLedger(`${root}/audio/LEDGER.csv`).filter(isRest9Row);
const out = [];
for (const r of rows) {
  const note = r.note;
  const pass = note.lastIndexOf("checks passed") > Math.max(note.lastIndexOf("check not passed"), note.lastIndexOf("CHECK NOT PASSED"));
  const alone = note.includes("one line alone");
  const line = lines.find((l) => l.id === r.row_id);
  const spoken = line ? (line.spoken ?? line.text ?? "") : "";
  const words = spoken.split(/\s+/).filter(Boolean).length;
  const why = pass ? "" : (note.match(/check not passed: (.*)$/i)?.[1] ?? "?");
  let sil = "";
  if (!pass && alone) {
    const wav = `${root}/audio/voice/source/${r.row_id}.take1.wav`;
    if (fs.existsSync(wav)) {
      const rate = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", wav], { encoding: "utf8" }).stdout.trim());
      const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-"], { maxBuffer: 1 << 28 }).stdout;
      const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
      const h = twoHalves(s, rate);
      sil = h.silence ? `silence ${(h.silence.to - h.silence.from).toFixed(3)} s between two sounds (${h.runs.length} runs, take ${(s.length / rate).toFixed(2)} s)` : `no silence >=0.2 s (${h.runs.length} runs, take ${(s.length / rate).toFixed(2)} s)`;
    }
  }
  out.push({ id: r.row_id, who: line?.speaker ?? line?.who ?? "(scene)", alone, words, spoken, pass, why, sil, planned: +r.planned_credits, charged: +r.credits_charged, time: r.time_mt });
}
if (process.argv.includes("--json")) { console.log(JSON.stringify(out)); process.exit(0); }
const tab = {};
for (const o of out.filter((o) => o.alone)) {
  const k = `${o.who} | ${o.words >= 4 ? "4+" : o.words} word`;
  tab[k] ??= { pass: 0, miss: 0 };
  tab[k][o.pass ? "pass" : "miss"]++;
}
console.log(`calls ${out.length}: alone ${out.filter((o) => o.alone).length}, scenes ${out.filter((o) => !o.alone).length}; passed ${out.filter((o) => o.pass).length}, missed ${out.filter((o) => !o.pass).length}; planned ${out.reduce((a, o) => a + o.planned, 0)} charged ${out.reduce((a, o) => a + o.charged, 0)}`);
for (const k of Object.keys(tab).sort()) console.log(`${k}: pass ${tab[k].pass}, miss ${tab[k].miss}`);
console.log("MISSED:");
for (const o of out.filter((o) => !o.pass)) console.log(`${o.id} | ${o.who} | "${o.spoken}" | ${o.why.slice(0, 110)} | ${o.sil}`);
