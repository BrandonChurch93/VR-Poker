// SCRATCH (the lead's B1476 (5), (6)): the still spans of named rows by the count's own terms at 0.02, and what the
// row's own cut holds inside them. Run in a tree: node /tmp/look/mouth/spans.mjs <row> ...
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const root = process.cwd(), r3 = (x) => Math.round(x * 1000) / 1000;
const { soundOfFile } = await import(path.join(root, "pipeline/sound/timing.mjs"));
const isMouth = (name) => /^(jaw|mouth|viseme_)/.test(name) || name === "tongueOut" || name === "cheekPuff";
const bytesOf = (v, frames) => (typeof v === "number" ? new Uint8Array(frames).fill(v) : new Uint8Array(Buffer.from(v, "base64")));
const manifest = JSON.parse(fs.readFileSync("public/audio/manifest.json", "utf8"));
const wordless = JSON.parse(fs.readFileSync("pipeline/faces/wordless.json", "utf8"));
for (const id of process.argv.slice(2)) {
  const wav = path.join(root, "audio/voice/cuts", `${id}.wav`), face = JSON.parse(fs.readFileSync(`public/faces/${id}.json`, "utf8"));
  const sound = soundOfFile(wav), hz = face.hz, frames = face.frames, jaw = bytesOf(face.curves.jawOpen ?? 0, frames), rest = jaw[0];
  const mouth = Object.entries(face.curves).filter(([n]) => isMouth(n)).map(([, v]) => bytesOf(v, frames));
  const ok = (f) => { const t = f / hz; return sound.runs.some(([a, b]) => t >= a - 1e-9 && t < b - 1e-9) && (f === 0 || mouth.every((c) => Math.abs(c[f] - c[f - 1]) <= 1)) && jaw[f] <= rest + 5; };
  const spans = []; let from = null;
  for (let f = 0; f <= frames; f++) { const y = f < frames && ok(f); if (y && from === null) from = f; if (!y && from !== null) { spans.push([from, f]); from = null; } }
  // The cut's own samples: mono mean, 48 kHz floats.
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", wav, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  const x = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length >> 2);
  const db = (a, b) => { let s = 0, pk = 0, zc = 0; const i0 = Math.max(0, Math.round(a * 48000)), i1 = Math.min(x.length, Math.round(b * 48000)); for (let i = i0; i < i1; i++) { s += x[i] * x[i]; pk = Math.max(pk, Math.abs(x[i])); if (i > i0 && (x[i] >= 0) !== (x[i - 1] >= 0)) zc++; }
    return { rmsDb: r3(10 * Math.log10(s / Math.max(1, i1 - i0) + 1e-12)), peakDb: r3(20 * Math.log10(pk + 1e-9)), crossingsPerSecond: Math.round(zc / Math.max(1e-9, b - a)) }; };
  const item = manifest.items[id];
  console.log(JSON.stringify({ id, hz, frames, seconds: r3(frames / hz), words: (item.timing.words ?? []).length, sounds: sound.runs.map(([a, b]) => [r3(a), r3(b)]), restJaw: rest, jawMax: Math.max(...jaw), wordlessEntry: wordless[id] ?? wordless.rows?.[id] ?? null, wholeRow: db(sound.runs[0][0], sound.runs[sound.runs.length - 1][1]),
    stillSpans: spans.filter(([a, b]) => (b - a) / hz >= 0.1).map(([a, b]) => ({ from: r3(a / hz), to: r3(b / hz), seconds: r3((b - a) / hz), ...db(a / hz, b / hz) })), shortSpansUnder01: spans.filter(([a, b]) => (b - a) / hz < 0.1).length, sumSeconds: r3(spans.reduce((s, [a, b]) => s + (b - a), 0) / hz) }));
}
