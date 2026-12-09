import { timeCuts } from "/tmp/look/heads/pipeline/sound/timing.mjs";
const t0 = Date.now();
const rows = timeCuts({ write: false, run: false });
const got = rows.filter((r) => r.verdict.soundOutsideWords);
console.log(`${rows.length} cuts read in ${((Date.now() - t0) / 1000).toFixed(1)} s; ${got.length} rows with the field`);
for (const r of got) console.log(r.id, r.cut.piece, JSON.stringify(r.verdict.soundOutsideWords), "runs", JSON.stringify(r.sound.runs));
