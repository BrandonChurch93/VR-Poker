// B3593 (2): a print, no bar. The step a 0 s cut makes, and the start at full gain, from the shipped files.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const m = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const ids = process.argv.slice(2);
const dB = (x) => (x > 0 ? (20 * Math.log10(x)).toFixed(1) : "-inf");
const out = ["id\tset\trate Hz\tchannels\tsamples read\tregion\tshare of samples over -40 dBFS\tmedian |sample| dBFS\tlargest |sample| dBFS\tfirst sample dBFS\tlargest step between neighbours in the first 5 ms, dBFS"];
for (const id of ids) for (const [name, set] of Object.entries(m.sets)) {
  const p = m.items[id].pieces[0];
  const file = `public/audio/${set.dir}/${p.file}.${set.ext}`;
  const info = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate,channels", "-of", "json", file]).toString()).streams[0];
  const rate = Number(info.sample_rate), ch = info.channels;
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-acodec", "pcm_f32le", "-"], { maxBuffer: 1 << 30 });
  const all = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const frames = all.length / ch;
  // One frame's step: the largest |sample| of its channels (a cut drops every channel to 0 at once).
  const mag = new Float32Array(frames);
  for (let i = 0; i < frames; i++) { let a = 0; for (let c = 0; c < ch; c++) a = Math.max(a, Math.abs(all[i * ch + c])); mag[i] = a; }
  const step5 = (from) => { let s = 0; const n = Math.round(0.005 * rate); for (let i = from + 1; i <= from + n && i < frames; i++) for (let c = 0; c < ch; c++) s = Math.max(s, Math.abs(all[i * ch + c] - all[(i - 1) * ch + c])); return s; };
  const row = (label, a, b, first) => {
    const part = Array.from(mag.subarray(a, b)).sort((x, y) => x - y);
    const over = part.filter((x) => x > 0.01).length;
    out.push([id, name, rate, ch, b - a, label, `${((100 * over) / part.length).toFixed(1)} %`, dB(part[Math.floor(part.length / 2)]), dB(part[part.length - 1]), dB(mag[first]), dB(step5(first))].join("\t"));
  };
  row(`whole file, from sample 0 (${(frames / rate).toFixed(3)} s decoded)`, 0, frames, 0);
  if (p.loop) row(`the loop ${p.loop.start} to ${p.loop.end} s, from its first sample (where the player starts a loop)`, Math.round(p.loop.start * rate), Math.min(frames, Math.round(p.loop.end * rate)), Math.round(p.loop.start * rate));
}
writeFileSync(process.argv[1].replace("print.mjs", "cut-print.tsv"), out.join("\n") + "\n");
console.log(out.join("\n"));
