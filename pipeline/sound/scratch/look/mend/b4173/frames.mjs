import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
import { voicedFrames } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/pitch.mjs";
for (const id of process.argv.slice(2)) { const d = decode(`audio/voice/cuts/${id}.wav`); const f = voicedFrames(d.mono, d.rate); console.log(id, d.seconds.toFixed(2), "frames", f.length, f.filter((_, i) => i % 4 === 0).map((x) => `${x.t.toFixed(2)}:${(12 * Math.log2(x.hz / 55)).toFixed(1)}`).join(" ")); }
