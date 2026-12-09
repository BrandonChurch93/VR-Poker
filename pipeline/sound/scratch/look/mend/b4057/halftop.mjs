// Scratch (B3599; the men's builder's question of Dec 8, by the lead's B4069 (4)): where the level of a row first
// passes half its top and where it falls back under it. RMS in 10 ms slices from the file's first sample, smoothed
// over 3 slices as pulses.mjs does; "half" is half the top's amplitude (6.02 dB under it). Also the raw slices.
//   node halftop.mjs <id> [<id> ...]    reads audio/voice/cuts/<id>.wav and the shipped opus decoded by ffmpeg.
import { execFileSync } from "node:child_process";
const read = (args) => { const b = execFileSync("ffmpeg", ["-v", "error", ...args, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const span = (lv, name) => {
  const top = Math.max(...lv), at = lv.indexOf(top), half = top / 2;
  let a = at; while (a > 0 && lv[a - 1] >= half) a--;
  let z = at; while (z < lv.length - 1 && lv[z + 1] >= half) z++;
  const first = lv.findIndex((x) => x >= half), last = lv.length - 1 - [...lv].reverse().findIndex((x) => x >= half);
  return `${name}: top in the slice ${at * 10} to ${at * 10 + 10} ms (${(20 * Math.log10(top)).toFixed(1)} dB); at or over half the top without a break around it from the slice ${a * 10}-${a * 10 + 10} ms to the slice ${z * 10}-${z * 10 + 10} ms, so first over at ${a * 10} ms and under again from ${z * 10 + 10} ms; first slice of the file over half ${first * 10}-${first * 10 + 10} ms, last ${last * 10}-${last * 10 + 10} ms`;
};
for (const id of process.argv.slice(2)) for (const [name, x] of [[`the cut audio/voice/cuts/${id}.wav`, read(["-i", `audio/voice/cuts/${id}.wav`])], [`the shipped public/audio/opus/voice/${id}.ogg, decoded`, read(["-i", `public/audio/opus/voice/${id}.ogg`])]]) {
  const n = Math.floor(x.length / 480), lv = [];
  for (let i = 0; i < n; i++) { let e = 0; for (let j = i * 480; j < i * 480 + 480; j++) e += x[j] * x[j]; lv.push(Math.sqrt(e / 480)); }
  const sm = lv.map((_, i) => { const a = lv.slice(Math.max(0, i - 1), i + 2); return Math.sqrt(a.reduce((t, v) => t + v * v, 0) / a.length); });
  console.log(`MEASURED ${id}, ${name}: ${x.length} samples at 48 kHz (${(x.length / 48000).toFixed(4)} s), ${n} slices of 10 ms`);
  console.log("  " + span(sm, "smoothed over 3 slices")); console.log("  " + span(lv, "raw slices"));
}
