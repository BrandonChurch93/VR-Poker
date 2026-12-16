// scratch: ONE mix of the whole take for the joined preview (the lead's B8524: "one uninterrupted sound mix").
// The same calls tools/clip.mjs makes for a clip's own stretch (mixTake --shipped, holdPeak at 192 kb/s), over
// ticks 0 to take.ticks. Reads the take and the shipped sound files; writes out/work/p7c/join/whole.wav and a record.
//   node tools/probes/p7join/wholemix.mjs out/work/p7c/a/phase7.take.json
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { config, at } from "../../../tools/lib/paths.mjs";
import { mixTake, roadsOf } from "../../../tools/mix.mjs";
import { RATE } from "../../../tools/lib/mixer.mjs";
import { holdPeak } from "../../../tools/lib/cardvideo.mjs";
const sha = (b) => createHash("sha256").update(b).digest("hex");
const file = process.argv[2];
const text = readFileSync(file, "utf8");
const takeSha256 = sha(text);
const take = JSON.parse(text);
const cfg = config();
const fps = take.clock.captureFps, frames = (take.ticks * fps) / take.clock.tickHz;
const t0 = Date.now();
const m = mixTake(take, cfg, { sounds: null, fromTick: 0, ticks: take.ticks, shipped: true });
const want = (frames * RATE) / fps;
if (m.left.length !== want) throw new Error(`The mix is ${m.left.length} samples, not ${want}.`);
const wav = "out/work/p7c/join/whole.wav";
const held = holdPeak({ left: m.left, right: m.right, maxDb: cfg.mix.truePeakMaxDb, wav, kbps: 192 });
const record = {
  what: "one mix of the whole take, for the joined preview", made: new Date().toISOString(), take: { file, sha256: takeSha256, preset: take.preset, seed: take.seed, ticks: take.ticks, tickHz: take.clock.tickHz },
  fromTick: 0, ticks: take.ticks, frames, fps, rate: RATE, samples: m.left.length, seconds: m.left.length / RATE,
  mixCode: { "tools/mix.mjs": sha(readFileSync(at("tools", "mix.mjs"))), "tools/lib/mixer.mjs": sha(readFileSync(at("tools", "lib", "mixer.mjs"))) },
  mixedFrom: m.mixedFrom, roads: roadsOf(m.used), stats: m.stats, levelRule: m.rule, skipped: m.skipped,
  finished: { truePeakMaxDb: cfg.mix.truePeakMaxDb, trimDb: held.trimDb, marginDb: held.marginDb, tries: held.tries, readBack: { lufs: Number(held.readBack.lufs.toFixed(2)), truePeakDb: Number(held.readBack.truePeakDb.toFixed(3)) } },
  wav: { path: wav, bytes: statSync(wav).size, sha256: sha(readFileSync(wav)) }, secondsToMake: (Date.now() - t0) / 1000,
};
writeFileSync(`${wav}.record.json`, JSON.stringify(record, null, 1));
console.log(`whole mix: ${record.samples} samples = ${record.seconds} s, ${m.stats.played} played, ${m.stats.skipped} skipped, ${m.stats.lufs} LUFS, true peak ${m.stats.truePeakDb} dB; trim ${held.trimDb} dB; read back ${record.finished.readBack.lufs} LUFS, ${record.finished.readBack.truePeakDb} dB; wav ${record.wav.sha256.slice(0, 12)}; ${record.secondsToMake.toFixed(1)} s`);
