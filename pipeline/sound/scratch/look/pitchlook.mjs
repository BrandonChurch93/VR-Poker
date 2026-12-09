import fs from "node:fs";
import { spawnSync } from "node:child_process";
const root = "/home/user/workspace/VR-Poker";
const { twoHalves } = await import(`${root}/pipeline/sound/halves.mjs`);
const { voicedFrames, endOfPitch } = await import("/tmp/look/pitch.mjs");
for (const id of process.argv.slice(2)) {
  const wav = `${root}/audio/voice/source/${id}.take1.wav`;
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-"], { maxBuffer: 1 << 28 }).stdout;
  const s = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  const rate = 48000;
  const h = twoHalves(s, rate);
  console.log(id, "runs", h.runs.map((r) => `${r.from.toFixed(2)}-${r.to.toFixed(2)}`).join(" "), h.silence ? `silence ${h.silence.from.toFixed(2)}-${h.silence.to.toFixed(2)}` : "no silence");
  const parts = h.silence ? h.stretches.map((x) => [x.start, x.end]) : [[0, s.length / rate]];
  for (const [a, b] of parts) {
    const fr = voicedFrames(s, rate, a, b);
    const e = endOfPitch(fr);
    console.log(`  ${a.toFixed(2)}-${b.toFixed(2)}: ${fr.length} voiced frames; ends ${e.ends} ${e.semitones?.toFixed(2)} st over ${e.frames} frames (${e.hzFrom?.toFixed(0)} -> ${e.hzTo?.toFixed(0)} Hz)`, fr.filter((_, i) => i % 6 === 0).map((f) => f.hz.toFixed(0)).join(" "));
  }
}
