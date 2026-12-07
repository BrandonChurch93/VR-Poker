// salpeaks.ts: B2715: for each of Sal's laughing rows (tests/faces.sal-laugh-nights.test.ts SAL_LAUGH_POOL_IDS), read from the sound's own file
// public/audio/opus/voice/<id>.json with the game's own laughSoundAt: the tick after the row's start at which the jaw's drive is highest (the first such tick).
import { readFileSync, existsSync } from "node:fs";
import { readLaughSound, laughSoundAt } from "/tmp/wt26/src/faces/laugh-sound";
const HZ = Number(process.argv[2] ?? 60);
for (const id of ["F1.01", "F1.02", "F1.03", "F1.04", "F1.05", "D1.r01", "D1.r03", "B2.r01", "D2.r02", "G5.r01"]) {
  const f = `/tmp/wt26/public/audio/opus/voice/${id}.json`;
  if (!existsSync(f)) { console.log(`PEAK ${id}: no sound file`); continue; }
  const s = readLaughSound(JSON.parse(readFileSync(f, "utf8")));
  if (!s) { console.log(`PEAK ${id}: the file holds no laugh sound`); continue; }
  let best = -1, at = 0; const n = Math.ceil(s.seconds * HZ);
  for (let t = 0; t <= n; t++) { const j = laughSoundAt(s, t / HZ).jaw; if (j > best + 1e-9) { best = j; at = t; } }
  const a = laughSoundAt(s, at / HZ);
  console.log(`PEAK ${id}: ${s.seconds.toFixed(2)} s, ${s.bursts.length} bursts, ${n} ticks at ${HZ} Hz; the jaw's drive is highest at tick ${at} (jaw ${a.jaw.toFixed(3)}, hold ${a.hold.toFixed(3)}); at tick 124: jaw ${laughSoundAt(s, 124 / HZ).jaw.toFixed(3)}`);
}
