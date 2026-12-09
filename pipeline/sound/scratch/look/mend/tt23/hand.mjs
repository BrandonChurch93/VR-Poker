import fs from "node:fs"; import { spawnSync } from "node:child_process";
import { soundOfSamples, silenceInside, TIMING } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/retime.mjs";
for (const id of process.argv.slice(2)) {
  const got = spawnSync("ffmpeg", ["-v", "error", "-i", `audio/voice/cuts/${id}.wav`, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  const x = new Float32Array(got.stdout.buffer, got.stdout.byteOffset, got.stdout.length / 4);
  const sound = soundOfSamples(x, 48000);
  console.log(id, "seconds", x.length / 48000, Object.keys(sound), "from", sound.from, "to", sound.to);
  console.log(" runs", JSON.stringify(sound.runs ?? sound.silences ?? null).slice(0, 900));
  const j = JSON.parse(fs.readFileSync(`audio/voice/cuts/${id}.json`, "utf8"));
  // dB of each 0.01 s slice relative to peak
  let peak = 0; for (const v of x) if (Math.abs(v) > peak) peak = Math.abs(v);
  const db = []; for (let i = 0; i * 480 < x.length; i++) { let m = 0; for (let k = i * 480; k < Math.min(x.length, (i + 1) * 480); k++) if (Math.abs(x[k]) > m) m = Math.abs(x[k]); db.push(m > 0 ? 20 * Math.log10(m / peak) : -120); }
  for (const w of j.wordTimes) {
    const a = Math.round(w.start * 100), b = Math.round(w.end * 100);
    const inside = db.slice(a, b).map((d) => Math.round(d));
    const before = db.slice(Math.max(0, a - 8), a).map((d) => Math.round(d)), after = db.slice(b, b + 8).map((d) => Math.round(d));
    console.log(` ${w.w.padEnd(8)} ${w.start}-${w.end} silenceInside ${JSON.stringify(silenceInside(sound, w.start, w.end))}\n    before ${before.join(" ")} | in ${inside.join(" ")} | after ${after.join(" ")}`);
  }
}
