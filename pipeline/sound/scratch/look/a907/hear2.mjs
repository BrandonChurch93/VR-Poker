import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
import { hearFiles, readData, MODELS } from "/home/user/workspace/VR-Poker/pipeline/sound/hear.mjs";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
const take = "A9.07.take1.remake.wav";
const d = decode(take);
// write a clean mono wav of the take first (the take is raw PCM with a header that may misstate channels)
const pcm = Buffer.alloc(d.mono.length * 2); for (let i = 0; i < d.mono.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(d.mono[i] * 32767))), i * 2);
fs.writeFileSync("take.raw", pcm);
spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "s16le", "-ar", String(d.rate), "-ac", "1", "-i", "take.raw", "take.mono.wav"]);
const cut = (from, to, out) => spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(from), "-t", String(to - from), "-i", "take.mono.wav", "-af", `afade=t=in:st=0:d=0.005,afade=t=out:st=${to - from - 0.005}:d=0.005`, "-c:a", "pcm_s16le", out]);
cut(0, 1.03, "half1.wav"); cut(1.03, 2.0, "half2.wav");
const data = readData();
for (const m of MODELS) { const h = hearFiles(["half1.wav", "half2.wav", "take.mono.wav"], m, data); for (const [f, v] of h) console.log(m, f, JSON.stringify(v.text)); }
const j = JSON.parse(fs.readFileSync("A9.07.take1.remake.json", "utf8"));
const a = j.answer?.alignment ?? j.answer?.normalized_alignment ?? j.answer; console.log(JSON.stringify(a).slice(0, 600));
