#!/usr/bin/env node
// The gap between two rows in a clip's sound (the lead's B1963 (1), Dec 6, 2026).
//
//   node pipeline/sound/gapread.mjs --clip <clip>.mp4 --take <file>.take.json --after B12.05 --before B12.07 [--out file.json]
//
// Reads the clip's record beside it (<clip>.mp4.record.json: which frames of which take it holds), the take's
// own list of sounds, the two rows' voice files as the mixer finds them, and the sound inside the clip as
// ffmpeg reads it back. It prints and writes:
//   - the gap's length two ways: by the list (from the end of the first row's file to the tick the second row
//     begins on) and between the two rows' sounding parts (a step of 0.01 s sounds when it is within 30 dB of
//     that file's loudest step: the rule of pipeline/sound/mouthsound.mjs);
//   - the level in the gap, in the clip's own sound, and its lowest and highest step of 0.05 s;
//   - the level at both edges: the last 0.25 s the first row sounds, the first 0.25 s the second sounds;
//   - what else sounds in it: every row the mixer played that sounds somewhere in the gap, each mixed alone and
//     brought to the clip's one gain, the voices' part (their tails and the room's) and everything else's part,
//     and how far the plain sounds are turned down under a voice at the gap's start, middle and end.
// The parts come from the offline mixer (tools/mix.mjs, mixTake), the same road the clip's sound was made by;
// the whole mix is laid beside the clip's read-back sound and the difference in the gap is printed.
// It measures. How the gap sits by ear is not in it: nobody in the build can hear, and that is Brandon's word.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const RULE = { soundingStepSeconds: 0.01, withinDb: 30, stepSeconds: 0.05, edgeSeconds: 0.25 };
const FLOOR = 1e-12;
const num = (v, places = 2) => Math.round(v * 10 ** places) / 10 ** places;
const sampleAt = (seconds, rate) => Math.round(seconds * rate);

/** The level of the stretch [fromSeconds, toSeconds): dB of the mean square of every channel, full scale 0. Pure. */
export const levelDbOf = (channels, rate, fromSeconds, toSeconds) => {
  const a = sampleAt(fromSeconds, rate), b = sampleAt(toSeconds, rate);
  const length = Math.min(...channels.map((c) => c.length));
  if (!(a >= 0 && b > a && b <= length)) throw new Error(`gapread: the stretch ${fromSeconds} s to ${toSeconds} s is not inside the sound (${num(length / rate, 3)} s)`);
  let sum = 0;
  for (const c of channels) for (let i = a; i < b; i++) sum += c[i] * c[i];
  return 10 * Math.log10(sum / ((b - a) * channels.length) + FLOOR);
};

/** Where a file sounds: its first and last moment in steps within `withinDb` of its loudest step. Pure. */
export const soundingOf = (samples, rate, { stepSeconds = RULE.soundingStepSeconds, withinDb = RULE.withinDb } = {}) => {
  const per = Math.round(stepSeconds * rate);
  const steps = Math.floor(samples.length / per);
  const db = [];
  for (let t = 0; t < steps; t++) {
    let sum = 0;
    for (let i = t * per; i < (t + 1) * per; i++) sum += samples[i] * samples[i];
    db.push(10 * Math.log10(sum / per + FLOOR));
  }
  const loudest = db.length ? Math.max(...db) : -Infinity;
  if (!(loudest > 10 * Math.log10(FLOOR) + 1)) throw new Error("gapread: the file never sounds (no step of it is over nothing)");
  const first = db.findIndex((d) => d > loudest - withinDb);
  const last = db.length - 1 - [...db].reverse().findIndex((d) => d > loudest - withinDb);
  return { fromSeconds: num(first * stepSeconds, 4), toSeconds: num((last + 1) * stepSeconds, 4), loudestDb: num(loudest), fileSeconds: num(samples.length / rate, 4), stepSeconds, withinDb };
};

/** The gap as the take's list has it: from the end of the first row's file to the tick the second begins on. Ticks are the take's; seconds are the clip's. Pure. */
export const gapByListOf = ({ after, before, tickHz, clipFromTick = 0, clipTicks = Infinity }) => {
  const fromTick = after.tick + after.fileSeconds * tickHz;
  const toTick = before.tick;
  if (!(toTick > fromTick)) throw new Error(`gapread: no gap: ${before.id} begins on tick ${toTick} and the file of ${after.id} ends on tick ${num(fromTick)}`);
  if (after.tick < clipFromTick || toTick >= clipFromTick + clipTicks) throw new Error(`gapread: ticks ${after.tick} to ${toTick} are not wholly inside the clip (it begins on tick ${clipFromTick}${Number.isFinite(clipTicks) ? ` and holds ${clipTicks}` : ""})`);
  return { after: after.id, before: before.id, fromTick: num(fromTick, 3), toTick, ticks: num(toTick - fromTick, 3), seconds: num((toTick - fromTick) / tickHz, 4), fromSeconds: (fromTick - clipFromTick) / tickHz, toSeconds: (toTick - clipFromTick) / tickHz };
};

/** The rows of the mixer's own list (`played`: tick, seconds, id, class) that sound somewhere in the stretch. Pure. */
export const soundingInOf = (played, { fromSeconds, toSeconds, tickHz, clipFromTick = 0 }) =>
  played
    .map((r) => {
      // A row begun before the take sounds from the take's first moment: the mixer's `seconds` are counted from there.
      const from = (Math.max(0, r.tick) - clipFromTick) / tickHz;
      const to = from + r.seconds;
      return { id: r.id, class: r.class, tick: r.tick, ...(r.take !== undefined ? { take: r.take } : {}), ...(r.turnedUnderAVoice !== undefined ? { turnedUnderAVoice: r.turnedUnderAVoice } : {}), fromSeconds: num(from, 4), toSeconds: num(to, 4), insideSeconds: num(Math.min(to, toSeconds) - Math.max(from, fromSeconds), 4) };
    })
    .filter((r) => r.insideSeconds > 0);

/**
 * The mixer's own row with its seconds cut at the file's end. The mixer counts a row with a key (a man's line, the
 * radio) to the next row on that key or to its stop; a file that is not looped sounds no further than its own
 * end, and a row begun before the take (a tick under 0) sounds only what its file has left at the take's first
 * moment. `file`: the decoded file's seconds, the list's loop, offsetTicks and rate. Pure.
 */
export const toFileEndOf = (row, { fileSeconds, loop = false, offsetTicks = 0, rate = 1, tickHz }) => {
  if (loop) return row;
  const begins = Math.max(0, row.tick) / tickHz;
  const fileEnds = row.tick / tickHz + (fileSeconds - offsetTicks / tickHz) / rate;
  return { ...row, seconds: num(Math.max(0, Math.min(row.seconds, fileEnds - begins)), 4) };
};

/** One part of a mix brought to the whole's one gain, and the whole without it. The mixer is a sum under one gain, so a part mixed alone differs from itself in the whole by the two gains only. Pure. */
export const partOf = ({ whole, part }) => {
  const k = whole.gain / part.gain;
  const side = (s) => {
    const inWhole = Float32Array.from(part[s], (v) => v * k);
    return { inWhole, rest: Float32Array.from(whole[s], (v, i) => v - inWhole[i]) };
  };
  const l = side("left"), r = side("right");
  return { inWhole: { left: l.inWhole, right: r.inWhole }, rest: { left: l.rest, right: r.rest } };
};

const stretchOf = (channels, rate, fromSeconds, toSeconds, stepSeconds) => {
  const levelDb = levelDbOf(channels, rate, fromSeconds, toSeconds);
  let lowest = null, highest = null;
  for (let t = fromSeconds; t + stepSeconds <= toSeconds + 1e-9; t += stepSeconds) {
    const db = levelDbOf(channels, rate, t, t + stepSeconds);
    if (!lowest || db < lowest.db) lowest = { db, atSeconds: t };
    if (!highest || db > highest.db) highest = { db, atSeconds: t };
  }
  const shown = (x) => (x ? { db: num(x.db), atSeconds: num(x.atSeconds, 4) } : null);
  return { fromSeconds: num(fromSeconds, 4), toSeconds: num(toSeconds, 4), seconds: num(toSeconds - fromSeconds, 4), levelDb: num(levelDb), lowest: shown(lowest), highest: shown(highest) };
};

/**
 * The gap in a sound. `list`: the gap by the list, in the sound's seconds. `sounding`: from the last moment the
 * first row sounds to the first moment the second sounds. Pure.
 */
export const gapReadOf = ({ channels, rate, list, sounding, stepSeconds = RULE.stepSeconds, edgeSeconds = RULE.edgeSeconds }) => {
  const byList = stretchOf(channels, rate, list.fromSeconds, list.toSeconds, stepSeconds);
  const betweenSounding = stretchOf(channels, rate, sounding.fromSeconds, sounding.toSeconds, stepSeconds);
  const edge = (fromSeconds, toSeconds) => ({ fromSeconds: num(fromSeconds, 4), toSeconds: num(toSeconds, 4), levelDb: num(levelDbOf(channels, rate, fromSeconds, toSeconds)) });
  const edges = { before: edge(sounding.fromSeconds - edgeSeconds, sounding.fromSeconds), after: edge(sounding.toSeconds, sounding.toSeconds + edgeSeconds) };
  return {
    byList,
    betweenSounding,
    edges,
    fallDb: num(edges.before.levelDb - betweenSounding.levelDb),
    riseDb: num(edges.after.levelDb - betweenSounding.levelDb),
    rule: { stepSeconds, edgeSeconds, level: "dB of the mean square of both channels, full scale 0; not LUFS" },
    heard: "UNKNOWN: nobody in the build can hear; how the gap sits by ear is Brandon's word",
  };
};

const decodeStereo = (file) => {
  const got = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-vn", "-ac", "2", "-ar", "48000", "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  if (got.status !== 0) throw new Error(`gapread: ffmpeg could not read ${file}: ${String(got.stderr).trim()}`);
  const all = new Float32Array(got.stdout.buffer, got.stdout.byteOffset, got.stdout.length >> 2);
  const left = new Float32Array(all.length >> 1), right = new Float32Array(all.length >> 1);
  for (let i = 0; i < left.length; i++) { left[i] = all[2 * i]; right[i] = all[2 * i + 1]; }
  return [left, right];
};

const main = async () => {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? null : args[i + 1]; };
  const clip = opt("clip"), takeFile = opt("take"), afterId = opt("after"), beforeId = opt("before");
  if (!clip || !takeFile || !afterId || !beforeId) throw new Error("Usage: node pipeline/sound/gapread.mjs --clip <clip>.mp4 --take <file>.take.json --after ROW --before ROW [--out file.json]");
  const record = JSON.parse(readFileSync(`${clip}.record.json`, "utf8"));
  const take = JSON.parse(readFileSync(takeFile, "utf8"));
  const { mixTake, turnedDownUnderVoice, bedIdsOf } = await import(pathToFileURL(resolve("tools/mix.mjs")).href);
  const { config } = await import(pathToFileURL(resolve("tools/lib/paths.mjs")).href);
  const cfg = config();
  const RATE = 48000, tickHz = take.clock.tickHz, fps = record.fps;
  const clipFromTick = record.from * (tickHz / fps), clipTicks = record.frames * (tickHz / fps);
  const range = { fromTick: clipFromTick, ticks: clipTicks };
  const whole = mixTake(take, cfg, range);
  const rowOf = (id) => {
    const rows = whole.played.filter((r) => r.id === id && r.class === "voice");
    if (rows.length !== 1) throw new Error(`gapread: the mixer played ${rows.length} voice rows named ${id} in this take; one is needed`);
    return rows[0];
  };
  const a = rowOf(afterId), b = rowOf(beforeId);
  // Each row's file as the mixer found it, read alone: where it sounds.
  const fileOf = (r) => {
    const used = whole.used?.[`${r.kind}|${r.id}|${r.take}`];
    if (!used || !existsSync(used.file)) throw new Error(`gapread: the mixer's list of files has no file for ${r.id}`);
    const [l] = decodeStereo(used.file);
    return { file: used.file, sha256: used.sha256, ...soundingOf(l, RATE) };
  };
  const fa = fileOf(a), fb = fileOf(b);
  const list = gapByListOf({ after: { id: a.id, tick: a.tick, fileSeconds: fa.fileSeconds }, before: { id: b.id, tick: b.tick }, tickHz, clipFromTick, clipTicks });
  const at = (tick) => (tick - clipFromTick) / tickHz;
  const sounding = { fromSeconds: at(a.tick) + fa.toSeconds, toSeconds: at(b.tick) + fb.fromSeconds };
  const inClip = decodeStereo(clip).map((c) => c.subarray(0, Math.min(c.length, whole.left.length)));
  const read = gapReadOf({ channels: inClip, rate: RATE, list, sounding });
  const mixRead = gapReadOf({ channels: [whole.left, whole.right], rate: RATE, list, sounding });
  // The parts: the voices alone, everything else, and each other row alone, at the clip's one gain.
  const trim = 10 ** (-(record.sound?.finished?.trimDb ?? 0) / 20);
  const alone = (keep) => {
    const m = mixTake({ ...take, sound: (take.sound ?? []).filter(keep) }, cfg, range);
    return partOf({ whole: { left: whole.left, right: whole.right, gain: whole.programGain }, part: { left: m.left, right: m.right, gain: m.programGain } });
  };
  const levelIn = (p) => num(levelDbOf([Float32Array.from(p.left, (v) => v * trim), Float32Array.from(p.right, (v) => v * trim)], RATE, sounding.fromSeconds, sounding.toSeconds));
  const edgeOf = (p, e) => num(levelDbOf([Float32Array.from(p.left, (v) => v * trim), Float32Array.from(p.right, (v) => v * trim)], RATE, e.fromSeconds, e.toSeconds));
  const voices = alone((r) => r.kind === "line");
  const bedIds = bedIdsOf();
  const listRowOf = (p) => (take.sound ?? []).find((s) => s.action === "play" && s.id === p.id && s.tick - (take.startTick ?? 0) === p.tick) ?? {};
  const cut = whole.played.map((p) => {
    const l = listRowOf(p), used = whole.used?.[`${p.kind}|${p.id}|${p.take}`];
    return used ? toFileEndOf(p, { fileSeconds: used.seconds, loop: l.loop === true, offsetTicks: l.offsetTicks ?? 0, rate: l.rate ?? 1, tickHz }) : p;
  });
  const others = soundingInOf(cut, { ...sounding, tickHz, clipFromTick }).map((r) => {
    const row = whole.played.find((p) => p.id === r.id && p.tick === r.tick);
    const part = alone((s) => s.id === r.id && (s.tick - (take.startTick ?? 0) === r.tick || s.key != null));
    return { ...r, aloneDb: levelIn(part.inWhole), turnedDownUnderAVoice: row.class === "voice" ? false : turnedDownUnderVoice(row, bedIds) };
  });
  // The proof that a part may be taken out this way: with nothing turned down under a voice, the whole mix over its
  // one gain is the voices alone plus everything else alone, each over its own gain, sample for sample.
  const sumCheck = (() => {
    const w = mixTake(take, cfg, { ...range, duck: false });
    const v = mixTake({ ...take, sound: (take.sound ?? []).filter((r) => r.kind === "line") }, cfg, { ...range, duck: false });
    const r = mixTake({ ...take, sound: (take.sound ?? []).filter((r) => r.kind !== "line") }, cfg, { ...range, duck: false });
    let most = 0;
    for (let i = 0; i < w.left.length; i++) most = Math.max(most, Math.abs(w.left[i] / w.programGain - v.left[i] / v.programGain - r.left[i] / r.programGain), Math.abs(w.right[i] / w.programGain - v.right[i] / v.programGain - r.right[i] / r.programGain));
    return { what: "MEASURED with nothing turned down under a voice: the furthest any sample of (the whole mix over its one gain) lies from (the voices alone plus everything else alone, each over its own gain); full scale 1", mostDifference: most, mostDifferenceDb: num(20 * Math.log10(most + FLOOR)) };
  })();
  const duckAt = (s) => (whole.duck ? num(whole.duck.gainDbAt(s + clipFromTick / tickHz)) : 0);
  const out = {
    what: "the gap between two rows in a clip's sound (pipeline/sound/gapread.mjs; the lead's B1963 (1))",
    clip, clipSha256: record.output?.sha256 ?? null, take: takeFile, takeStartTick: take.startTick ?? 0, clipFromTick, clipTicks,
    rows: { after: { id: a.id, tick: a.tick, nightTick: a.tick + (take.startTick ?? 0), ...fa }, before: { id: b.id, tick: b.tick, nightTick: b.tick + (take.startTick ?? 0), ...fb } },
    byList: { ...list, fromSeconds: num(list.fromSeconds, 4), toSeconds: num(list.toSeconds, 4), fromNightTick: num(list.fromTick + (take.startTick ?? 0), 3), toNightTick: list.toTick + (take.startTick ?? 0) },
    inTheClip: read,
    inTheMixBeforeTheCoder: { betweenSoundingDb: mixRead.betweenSounding.levelDb, differsFromTheClipByDb: num(read.betweenSounding.levelDb - mixRead.betweenSounding.levelDb) },
    whatElse: {
      how: "each row the mixer played that sounds somewhere between the two rows' sounding parts, mixed alone and brought to the clip's one gain; its level over that stretch. A row mixed alone is not turned down under a voice: the turn in the whole mix is in `turnedDown`.",
      sumCheck,
      voicesDb: levelIn(voices.inWhole),
      everythingElseDb: levelIn(voices.rest),
      everythingElseAtTheEdges: { what: "everything but the voices, as it stands in the whole mix (turned down under a voice where it is), over the same three stretches as the clip's own levels", beforeDb: edgeOf(voices.rest, read.edges.before), inTheGapDb: levelIn(voices.rest), afterDb: edgeOf(voices.rest, read.edges.after) },
      voicesAtTheEdges: { beforeDb: edgeOf(voices.inWhole, read.edges.before), inTheGapDb: levelIn(voices.inWhole), afterDb: edgeOf(voices.inWhole, read.edges.after) },
      rows: others,
      turnedDown: whole.duck ? { depthDb: whole.duck.depthDb, rampSeconds: whole.duck.rampSeconds, atStartDb: duckAt(sounding.fromSeconds), atMiddleDb: duckAt((sounding.fromSeconds + sounding.toSeconds) / 2), atEndDb: duckAt(sounding.toSeconds), words: "the gain on the plain sounds under a voice, in dB, at the stretch's start, middle and end (0: not turned down)" } : { on: false },
    },
  };
  const g = read.betweenSounding;
  console.log(`${a.id} to ${b.id}: by the list ${list.ticks} ticks (${list.seconds} s), night ticks ${out.byList.fromNightTick} to ${out.byList.toNightTick}; between the sounding parts ${g.seconds} s (${g.fromSeconds} s to ${g.toSeconds} s of the clip).`);
  console.log(`In the clip's sound: ${g.levelDb} dB in the gap (lowest 0.05 s ${g.lowest?.db} dB at ${g.lowest?.atSeconds} s, highest ${g.highest?.db} dB at ${g.highest?.atSeconds} s); the last 0.25 s of ${a.id} ${read.edges.before.levelDb} dB, the first 0.25 s of ${b.id} ${read.edges.after.levelDb} dB; fall ${read.fallDb} dB, rise ${read.riseDb} dB. The mix before the coder differs by ${out.inTheMixBeforeTheCoder.differsFromTheClipByDb} dB in the gap.`);
  console.log(`What else sounds in it: the voices' part ${out.whatElse.voicesDb} dB, everything else ${out.whatElse.everythingElseDb} dB; ${others.map((r) => `${r.id} (${r.class}) ${r.aloneDb} dB`).join(", ")}.`);
  console.log(`Everything but the voices: ${out.whatElse.everythingElseAtTheEdges.beforeDb} dB in the last 0.25 s of ${a.id}, ${out.whatElse.everythingElseAtTheEdges.inTheGapDb} dB in the gap, ${out.whatElse.everythingElseAtTheEdges.afterDb} dB in the first 0.25 s of ${b.id}.`);
  if (whole.duck) console.log(`The plain sounds under a voice: ${out.whatElse.turnedDown.atStartDb} dB at the start, ${out.whatElse.turnedDown.atMiddleDb} dB in the middle, ${out.whatElse.turnedDown.atEndDb} dB at the end.`);
  console.log(`The sum check: a sample differs by at most ${sumCheck.mostDifferenceDb} dB of full scale.`);
  console.log(read.heard);
  if (opt("out")) writeFileSync(opt("out"), `${JSON.stringify(out, null, 2)}\n`);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main().catch((e) => { console.error(e.message); process.exit(1); });
