// B3745 (2), beside the lag print: for the held lines that the next row under their key ends before their own end,
// the samples over -45 dB in the part of the file that is cut (from the place the voice is told to end, to the file's
// end). The voice ends over the player's 0.05 s fade from that place; the count is of the samples from that place on.
// node tails.mjs before.json trial.json   (the --out files of pipeline/sound/heldlines.mjs). No call.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const LINE = Math.pow(10, -45 / 20), R = 48000;
const cache = new Map();
const samplesOf = (id) => {
  if (!cache.has(id)) {
    const raw = execFileSync("ffmpeg", ["-v", "error", "-i", `public/audio/opus/voice/${id}.ogg`, "-f", "f32le", "-ac", "1", "-ar", String(R), "-"], { maxBuffer: 1 << 28 });
    cache.set(id, new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)));
  }
  return cache.get(id);
};
for (const [name, file] of [["before", process.argv[2]], ["trial", process.argv[3]]]) {
  for (const run of JSON.parse(readFileSync(file, "utf8"))) {
    const rows = run.cutBy.map((c) => {
      const s = samplesOf(c.id);
      const from = Math.max(0, s.length - Math.round((c.cutMs / 1000) * R));
      let over = 0, top = 0, last = -1;
      for (let i = from; i < s.length; i++) { const v = Math.abs(s[i]); if (v > LINE) { over++; last = i; } if (v > top) top = v; }
      return { ...c, over, topDb: top > 0 ? 20 * Math.log10(top) : -Infinity, soundMs: last < 0 ? 0 : ((last - from) / R) * 1000 };
    });
    const byLine = rows.filter((r) => !r.by.startsWith("a stop"));
    console.log(`${name}, seed ${run.seed}, x${run.factor}: ended early ${rows.length} (by a stop row ${rows.length - byLine.length}, by the same man's next line ${byLine.length}); of those by the next line, with samples over -45 dB in the cut part: ${byLine.filter((r) => r.over > 0).length}: ${byLine.map((r) => `${r.id} cut ${r.cutMs.toFixed(1)} ms, ${r.over} samples over, loudest ${r.topDb.toFixed(1)} dB, lag ${r.lagMs.toFixed(1)} ms, the night's own gap to the next line ${r.nightGapMs.toFixed(1)} ms`).join("; ")}`);
  }
}
