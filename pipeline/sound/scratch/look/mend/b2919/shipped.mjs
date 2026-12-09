// B2919: the listed peak of every voice line against the files: the shipped opus file and the shipped mp3 file as ffmpeg
// decodes them (sample peak, as pipeline/sound/lib/ship.mjs measures; and the mixer's true peak), and the list's source wav.
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const R = "/home/user/workspace/VR-Poker/";
const { truePeakDb } = await import("file://" + R + "tools/lib/mixer.mjs");
const m = JSON.parse(readFileSync(R + "public/audio/manifest.json", "utf8"));
const dec = (f) => { const r = spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(f + ": " + r.stderr); return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2); };
const db = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const pk = (s) => { let v = 0; for (let i = 0; i < s.length; i++) { const a = Math.abs(s[i]); if (a > v) v = a; } return v; };
const out = [];
for (const [id, item] of Object.entries(m.items)) {
  if (item.kind !== "line") continue;
  const p = item.pieces[0];
  const row = { id, listedPeakDb: p.peakDb ?? null, listedLufs: p.lufs ?? null, file: p.file, source: p.source };
  for (const [set, ext] of [["opus", "ogg"], ["mp3", "mp3"]]) {
    try { const s = dec(`${R}public/audio/${set}/${p.file}.${ext}`); row[set] = { samplePeakDb: Number(db(pk(s)).toFixed(3)), truePeakDb: Number(truePeakDb([s]).toFixed(3)), seconds: Number((s.length / 48000).toFixed(4)) }; } catch (e) { row[set] = { error: String(e.message).slice(0, 200) }; }
  }
  try { const s = dec(R + p.source); row.wav = { samplePeakDb: Number(db(pk(s)).toFixed(3)), truePeakDb: Number(truePeakDb([s]).toFixed(3)) }; } catch (e) { row.wav = { error: String(e.message).slice(0, 200) }; }
  out.push(row);
}
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(out.length);
