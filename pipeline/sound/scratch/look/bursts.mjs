import { spawnSync } from "node:child_process";
import { burstsOf, stopStartOf, burstsWords } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
for (const stem of process.argv.slice(2)) {
  const f = `/home/user/workspace/VR-Poker/audio/voice/source/${stem}.wav`;
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 }).stdout;
  const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~3)));
  const b = burstsOf(x, 48000);
  console.log(stem, (x.length / 48000).toFixed(2) + " s", burstsWords(b), JSON.stringify(stopStartOf(b)).slice(0, 260));
}
