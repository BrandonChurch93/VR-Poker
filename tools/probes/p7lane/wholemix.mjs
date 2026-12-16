// A probe, not a gate: ONE mix of the whole take for the joined working test (the lead's B8524, B8679: "one whole mix").
// The same calls tools/clip.mjs makes for a clip's own stretch (mixTake --shipped, holdPeak at 192 kb/s), over
// ticks 0 to take.ticks. Reads the take and the shipped sound files; writes the WAV and a record beside it, with
// each line's level over the rest (stats.lines[].overRestDb; the floor is mix.voiceOverRestMinDb).
//   node PATH/wholemix.mjs TAKE.take.json [OUT.wav]        run from the top of the tree whose mixer is meant
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
// the tree's own mixer, by the working directory: this file may lie outside the tree it reads (an exact commit
// that does not hold the probes, B8697), and is run from the tree's top
const tree = (...p) => import(pathToFileURL(resolve("tools", ...p)).href);
const { config, at } = await tree("lib", "paths.mjs");
const { mixTake, roadsOf } = await tree("mix.mjs");
const { RATE } = await tree("lib", "mixer.mjs");
const { holdPeak } = await tree("lib", "cardvideo.mjs");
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
const wav = process.argv[3] ?? "out/work/p7/whole.wav";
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

// the level, read from the same mix: every line over the rest by the floor or more, or exit 1
const floor = cfg.mix.voiceOverRestMinDb;
const read = (m.stats.lines ?? []).filter((l) => typeof l.overRestDb === "number");
const under = read.filter((l) => l.overRestDb < floor);
const low = [...read].sort((a, b) => a.overRestDb - b.overRestDb).slice(0, 3).map((l) => `${l.id} ${l.overRestDb}`);
console.log(`LEVEL: ${read.length} lines read, floor ${floor} dB over the rest; under it ${under.length}${under.length ? ` (${under.map((l) => `${l.id} ${l.overRestDb}`).join(", ")})` : ""}; lowest ${low.join(", ")}: ${under.length || !read.length ? "FAIL" : "PASS"}`);
if (under.length || !read.length) process.exit(1);
