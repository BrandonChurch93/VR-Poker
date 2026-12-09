import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const R = "file:///home/user/workspace/VR-Poker/";
const { truePeakDb, levelLufs, RATE } = await import(R + "tools/lib/mixer.mjs");
const dir = process.argv[2];
const recs = new Map(readFileSync(dir + "/trial-records.jsonl", "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.wav).map((r) => [r.wav.file.split("/").pop(), r]));
for (const f of readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
  const p = dir + "/" + f, b = readFileSync(p), r = recs.get(f);
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", p]).toString());
  const s = probe.streams[0];
  const n = (b.length - 44) / 4, L = new Float32Array(n), Rr = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = b.readInt16LE(44 + i * 4) / 32768; Rr[i] = b.readInt16LE(46 + i * 4) / 32768; }
  const parts = r.wav.partStartsSeconds.map((st, i) => { const from = Math.round(st * RATE), to = from + Math.round(r.wav.partSeconds[i] * RATE); const ch = [L.subarray(from, to), Rr.subarray(from, to)]; return { tp: truePeakDb(ch).toFixed(3), lufs: levelLufs(ch).lufs.toFixed(2) }; });
  const gaps = [0, 1].map((i) => { const from = Math.round((r.wav.partStartsSeconds[i] + r.wav.partSeconds[i]) * RATE), to = Math.round(r.wav.partStartsSeconds[i + 1] * RATE); let m = 0; for (let k = from; k < to; k++) m = Math.max(m, Math.abs(L[k]), Math.abs(Rr[k])); return `${((to - from) / RATE).toFixed(3)} s, highest sample ${m}`; });
  console.log(f); console.log(`  ${b.length} bytes, sha256 ${createHash("sha256").update(b).digest("hex")}; ${s.codec_name}, ${s.sample_rate} Hz, ${s.channels} ch, ${Number(probe.format.duration).toFixed(3)} s`);
  console.log(`  parts as written (true peak dB / LUFS): ${parts.map((x, i) => `K${i + 1} ${x.tp} / ${x.lufs}`).join("; ")}; the record's: ${["K1", "K2", "K3"].map((k) => `${r[k].truePeakDb} / ${r[k].lufs}`).join("; ")}`);
  console.log(`  between the parts: ${gaps.join("; ")}`);
}
