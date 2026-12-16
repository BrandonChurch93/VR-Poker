#!/usr/bin/env node
// node tools/joinparts.mjs --take FILE.take.json --parts a.mp4,b.mp4,... --cuts 0,1050,2100,3150 [--shipped] [--sounds DIR] --out FILE.mp4
// One clip from the parts of one take drawn on several machines (the lead's B8440). Nothing is drawn here.
//   - every part is a clip of tools/clip.mjs from the same take; a part that is not the last runs at least 2
//     frames into the next. Those frames are read out of both parts and compared before they are dropped: the
//     same frame must read the same picture (JOIN.minPsnrDb) and nearer to itself than to its neighbour;
//   - the pictures are joined as they were coded (never coded again); the frame count is checked;
//   - the sound is ONE mix of the whole take, made as the clip tool makes it (mixTake, the peak held through
//     the coder), laid under the joined picture: no part's own sound is used, so no cut falls in the sound.
//     The finished file's sound is read back and searched for holes (silence where the mix sounds);
//   - a fault makes the exit code 1 and no clip is left at --out.
// The pieces are exported for the test, which joins small made pictures and a made sound.
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { UsageError, main, parse, whole, ffmpeg, probe, safeOutput, sha256Of, shown, recordOf, writeJson, config, needDisk } from "./lib/cli.mjs";
import { mixTake } from "./mix.mjs";
import { RATE, wavBytes } from "./lib/mixer.mjs";
import { holdPeak, twoChannels } from "./lib/cardvideo.mjs";
import { JOIN, joinPlanOf, sameMakeFaults, pictureDiff, overlapFaultsOf, soundHolesOf } from "./lib/joinparts-plan.mjs";

const USAGE = "node tools/joinparts.mjs --take <FILE.take.json> --parts <a.mp4,b.mp4,...> --cuts <0,n,...> [--shipped] [--sounds <dir>] --out <FILE.mp4>";

/** `count` pictures of a file from frame `from`, as rgb bytes, one buffer each. */
const framesOf = (file, from, count, { width, height }) => {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-i", file, "-vf", `trim=start_frame=${from}:end_frame=${from + count},setpts=PTS-STARTPTS`, "-an", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 30 });
  const size = width * height * 3;
  if (raw.length !== size * count) throw new Error(`${shown(file)}: frames ${from} to ${from + count - 1} read as ${raw.length / size} pictures, not ${count}.`);
  return Array.from({ length: count }, (_, i) => raw.subarray(i * size, (i + 1) * size));
};

/**
 * Joins `parts` at `cuts` into `out`, with the sound `sound` ({ left, right } of the whole, at RATE) or the file
 * `wav`. Returns the record; `faults` empty means the clip is at `out`. `work`: a folder for the pieces.
 */
export const joinParts = ({ parts, cuts, frames, sound = null, out, work, peakMaxDb = null }) => {
  mkdirSync(work, { recursive: true });
  const probes = parts.map((f) => probe(f));
  const faults = sameMakeFaults(probes.map((p) => p.video));
  const plan = joinPlanOf({ cuts, frames, has: probes.map((p) => p.video?.frames ?? 0) });
  faults.push(...plan.faults);
  const record = { parts: parts.map((f, i) => ({ file: shown(f), sha256: sha256Of(f), frames: probes[i].video?.frames ?? 0, from: cuts[i], keep: plan.rows[i]?.keep ?? 0 })), cuts: [], frames, faults };
  if (faults.length) return record;
  const v = probes[0].video;
  const fps = v.fps;
  // Every cut: the frames both parts hold, read out of both and compared, each with each.
  for (const row of plan.rows.filter((r) => !r.last)) {
    const cut = row.from + row.keep;
    const n = row.overlap;
    const earlier = framesOf(parts[row.index], row.keep, n, v);
    const later = framesOf(parts[row.index + 1], 0, n, v);
    const pairs = earlier.map((e) => later.map((l) => pictureDiff(e, l)));
    const cutFaults = overlapFaultsOf(cut, pairs);
    record.cuts.push({ cut, compared: n, frames: pairs.map((p, k) => ({ frame: cut + k, psnrDb: Number.isFinite(p[k].psnrDb) ? Number(p[k].psnrDb.toFixed(2)) : "the same bytes", mean: Number(p[k].mean.toFixed(4)), most: p[k].most })), faults: cutFaults });
    faults.push(...cutFaults);
  }
  if (faults.length) return record;
  // The pictures, as coded: each part cut to its own frames, then one after another.
  const list = join(work, "parts.txt");
  const kept = plan.rows.map((row) => {
    const file = join(work, `part${row.index + 1}.mp4`);
    ffmpeg(["-i", parts[row.index], "-map", "0:v:0", "-frames:v", String(row.keep), "-c:v", "copy", "-an", file]);
    const got = probe(file).video?.frames ?? 0;
    if (got !== row.keep) faults.push(`part ${row.index + 1} cut to its own frames holds ${got}, not ${row.keep}`);
    return file;
  });
  if (faults.length) return record;
  writeFileSync(list, kept.map((f) => `file '${f.replace(/'/g, "'\\''")}'\n`).join(""));
  const made = join(work, "joined.mp4");
  if (sound) {
    const wav = join(work, "sound.wav");
    if (sound.left.length !== (frames * RATE) / fps) faults.push(`the mix is ${sound.left.length} samples; ${frames} frames at ${fps} a second are ${(frames * RATE) / fps}`);
    const held = peakMaxDb === null ? null : holdPeak({ left: sound.left, right: sound.right, maxDb: peakMaxDb, wav, kbps: 192 });
    const handed = held ?? sound;
    if (!held) writeFileSync(wav, wavBytes(sound.left, sound.right));
    ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-i", wav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", String(RATE), "-ac", "2", "-movflags", "+faststart", made]);
    // Read back: the sound's length, and holes (silent in the file where the mix sounds).
    const back = twoChannels(made);
    const holes = [0, 1].flatMap((c) => soundHolesOf(c ? handed.right : handed.left, back[c], RATE));
    record.sound = { seconds: Number((sound.left.length / RATE).toFixed(4)), readBackSeconds: Number((back[0].length / RATE).toFixed(4)), holes: holes.length, firstHoles: holes.slice(0, 5).map((s) => Number(s.toFixed(3))), trimDb: held?.trimDb ?? 0, parts: 1 };
    if (holes.length) faults.push(`${holes.length} windows of ${JOIN.windowMs} ms are silent in the clip where the mix sounds (first at ${holes[0].toFixed(3)} s)`);
    if (Math.abs(back[0].length - sound.left.length) > RATE * 0.05) faults.push(`the sound read back is ${(back[0].length / RATE).toFixed(3)} s, the mix ${(sound.left.length / RATE).toFixed(3)} s`);
  } else {
    ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-map", "0:v:0", "-c:v", "copy", "-an", "-movflags", "+faststart", made]);
    record.sound = null;
  }
  const p = probe(made);
  if ((p.video?.frames ?? 0) !== frames) faults.push(`the joined clip holds ${p.video?.frames ?? 0} frames, not ${frames}`);
  if (sound && p.audio?.codec !== "aac") faults.push(`sound ${p.audio?.codec ?? "missing"}, not aac`);
  record.made = { frames: p.video?.frames ?? 0, seconds: p.seconds, width: p.video?.width, height: p.video?.height, fps: p.video?.fps };
  if (!faults.length) {
    mkdirSync(dirname(out), { recursive: true });
    renameSync(made, out);
    record.out = { file: shown(out), sha256: sha256Of(out) };
  }
  for (const f of [...kept, list, join(work, "sound.wav"), made]) rmSync(f, { force: true });
  return record;
};

await main(import.meta.url, "joinparts", USAGE, async (argv) => {
  const o = parse(argv, { valued: ["take", "parts", "cuts", "sounds", "out"], switches: ["shipped"] });
  if (!o.take || !o.parts || !o.cuts || !o.out) throw new UsageError("Give --take, --parts, --cuts and --out.");
  const parts = String(o.parts).split(",").map((f) => resolve(f.trim()));
  const cuts = String(o.cuts).split(",").map((c) => whole(c.trim(), "cuts"));
  const out = safeOutput(o.out);
  const cfg = config();
  needDisk(cfg);
  const take = JSON.parse(readFileSync(resolve(o.take), "utf8"));
  const fps = take.clock.captureFps;
  const frames = take.ticks / (take.clock.tickHz / fps);
  const m = mixTake(take, cfg, { sounds: o.sounds ? resolve(o.sounds) : null, fromTick: 0, ticks: take.ticks, shipped: Boolean(o.shipped) });
  // An earlier run or an operator may already own `<out>.join`. Clean only the private
  // scratch directory created by this run, including when decoding or encoding fails.
  mkdirSync(dirname(out), { recursive: true });
  const work = mkdtempSync(`${out}.join-`);
  let record;
  try {
    record = joinParts({ parts, cuts, frames, sound: { left: m.left, right: m.right }, out, work, peakMaxDb: cfg.mix.truePeakMaxDb });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  record.take = { file: shown(resolve(o.take)), sha256: sha256Of(resolve(o.take)), ticks: take.ticks };
  record.mixedFrom = o.shipped ? "the shipped files" : "the source files";
  writeJson(`${out}.join.json`, { ...(await recordOf(import.meta.url)), ...record });
  for (const c of record.cuts) console.log(`  cut at frame ${c.cut}: ${c.compared} frames in both parts; ${c.frames.map((f) => `${f.frame}: ${typeof f.psnrDb === "number" ? `${f.psnrDb} dB, most ${f.most} of 255` : f.psnrDb}`).join("; ")}`);
  if (record.sound) console.log(`  sound: one mix of ${record.sound.seconds} s from ${record.mixedFrom}, read back ${record.sound.readBackSeconds} s, ${record.sound.holes} holes`);
  for (const f of record.faults) console.log(`  FAULT ${f}`);
  console.log(record.faults.length ? `joinparts: FAIL, ${record.faults.length} fault${record.faults.length === 1 ? "" : "s"}; no clip was left at ${shown(out)}.` : `joinparts: the clip is ${shown(out)}, ${record.made.frames} frames, ${record.made.seconds} s, from ${parts.length} parts; MEASURED by this tool only, nobody has watched it.`);
  return record.faults.length ? 1 : 0;
});
