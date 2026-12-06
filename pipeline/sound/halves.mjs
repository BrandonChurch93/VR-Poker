#!/usr/bin/env node
// kit/addenda/009, section 6 (M27): a line voiced alone whose take holds its words twice, with a measured
// silence between, has no third call. The take is cut at that silence at no cost. The stretch kept is the one
// in which the service's letters lie, if it is heard as the row's words once; else the other, if that one is.
// It ships named among those to listen to first; the whole takes and the other stretch are kept for Brandon.
// If neither stretch is heard as the row's words once, nothing is written and the row stays failed.
//
//   node pipeline/sound/halves.mjs --line A5.07          cuts, hears, writes the cut, the record and the ledger note
//   node pipeline/sound/halves.mjs --line A5.07 --look   measures and hears only; writes nothing but what was heard
//   a line of the lines without a voice (Job 3 of the ninth owner's brief) whose first take missed a check has its
//   cut in a work folder only; the same command reads it there, and `ship --piece <row>` follows
//
// No call is made and no credits are spent. Nobody in the build can hear: what a stretch "is heard as" is the
// word of a speech-to-text tool (STATED), never a hearing by a person.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { hearFiles, readData, writeData, sameWords, MODELS, TOOL } from "./hear.mjs";
import { hearing } from "./lib/words.mjs";
import { readLedger, writeLedger } from "./lib/ledger.mjs";
import { isRest9Row } from "./lib/rest.mjs";
import { checksSay } from "./lib/plan.mjs";
import { REST9 } from "./lib/rest.mjs";
import { voicedFrames, endOfPitch, PITCH } from "./lib/pitch.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const P = { source: path.join(root, "audio/voice/source"), cuts: path.join(root, "audio/voice/cuts"), records: path.join(root, "audio/records"), ledger: path.join(root, "audio/LEDGER.csv"), work: path.join(root, "out/work/halves") };
const rel = (x) => path.relative(root, x);
const f3 = (x) => (Math.round(x * 1000) / 1000).toFixed(3);
const sha = (file) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(new Date()) + " MT";

/** The numbers of the cut. Silence is kit/12-SOUND.md, section 6: 40 dB under the file's own peak, in 10 ms slices. */
export const HALVES = { sliceSeconds: 0.01, silenceDbUnderPeak: 40, joinGapSeconds: 0.05, minBetweenSeconds: 0.2, keepSilenceSeconds: 0.15, fadeSeconds: 0.005, lettersOffSeconds: 0.1 };

/** A second take cut at its silence in the place of a first take that had shipped (the row A9.07). */
export const SECOND_TAKE_CUT = { rule: "the lead's mails B827 (9) and B927 (1), Dec 5, 2026" };

/** The lead's conditions for a first take of Job 3 cut by this road (B544 (3), Dec 5, 2026, 1:55 AM MT). */
export const B544 = { quietKeptSeconds: 0.04, rule: "the lead's ruling B544 (3), Dec 5, 2026, 1:55 AM MT" };

/**
 * The lead's ruling B559, Dec 5, 2026, 2:34 AM MT.
 * (2) Inside one stretch, a quiet of `stopGapSeconds` or less before a last sound of `releaseSeconds` or less, at
 *     the end of a row whose word ends in p, t or k, is the word's own stop and its release, not a second sound.
 * (3) A one-word take that holds its word more than once and has no stretch that holds every measure counts as
 *     missed, whatever the two hearings say. `wordSoundSeconds` is the sound owner's number, not the lead's: a
 *     take holds its word more than once when at least that much sound lies on each side of its longest silence
 *     (a click of one slice after the word is no second saying of it).
 */
export const B559 = { stopGapSeconds: 0.12, releaseSeconds: 0.12, stops: "ptk", wordSoundSeconds: 0.1, rule: "the lead's ruling B559, Dec 5, 2026, 2:34 AM MT" };
const isLetter = (c) => /[\p{L}\p{N}]/u.test(c);

/** Does the row's last word end in p, t or k (its last letter, marks left out)? Pure. */
export const endsInStop = (spoken, b = B559) => {
  const letters = [...String(spoken ?? "").toLowerCase()].filter(isLetter);
  return letters.length > 0 && b.stops.includes(letters[letters.length - 1]);
};

/**
 * The sounds of one stretch as they count (B559 (2)). `inside`: the sounding runs of the stretch, in order. The
 * last one is one with the run before it when the row's word ends in p, t or k, the quiet between them is
 * `stopGapSeconds` or less and the last one is `releaseSeconds` or shorter. Nothing else is joined. Pure.
 */
export const countedSounds = (inside, spoken, b = B559) => {
  if (inside.length < 2 || !endsInStop(spoken, b)) return { sounds: inside.length, release: null };
  const last = inside[inside.length - 1];
  const gap = last.from - inside[inside.length - 2].to;
  const seconds = last.to - last.from;
  if (gap <= b.stopGapSeconds + 1e-9 && seconds <= b.releaseSeconds + 1e-9) return { sounds: inside.length - 1, release: { quietBefore: r3(gap), seconds: r3(seconds) } };
  return { sounds: inside.length, release: null };
};

/** The words of a row's spoken text that hold a letter or a digit. Pure. */
export const wordsSpoken = (spoken) => String(spoken ?? "").split(/\s+/).filter((w) => [...w].some(isLetter));

/** The level of the sounding slices of a file's samples, in dB under full scale (root mean square), and its loudest sample. Pure. */
export const levelOfSound = (samples, rate, from = 0, to = samples.length / rate, n = HALVES) => {
  const step = Math.round(rate * n.sliceSeconds);
  let top = 0;
  for (let i = Math.round(from * rate); i < Math.min(samples.length, Math.round(to * rate)); i++) top = Math.max(top, Math.abs(samples[i]));
  const line = top * 10 ** (-n.silenceDbUnderPeak / 20);
  let sum = 0;
  let count = 0;
  for (let s = Math.round(from * rate); s < Math.min(samples.length, Math.round(to * rate)); s += step) {
    let m = 0;
    let q = 0;
    const end = Math.min(samples.length, s + step);
    for (let i = s; i < end; i++) {
      m = Math.max(m, Math.abs(samples[i]));
      q += samples[i] * samples[i];
    }
    if (m < line || top === 0) continue;
    sum += q;
    count += end - s;
  }
  return { rmsDb: count ? 10 * Math.log10(sum / count / (32768 * 32768)) : -Infinity, peakDb: 20 * Math.log10(Math.max(1, top) / 32768) };
};

/**
 * What B544 (3)(a) asks of one stretch, measured on the take. `runs`: the take's sounding runs; `s`: the stretch.
 * One sound only in the stretch (nothing of the other stretch, no breath over the silence line); the quiet kept on
 * each side of that sound; both ends of the cut in a slice with no sound; how the pitch ends. Pure.
 */
export const stretchMeasures = (samples, rate, runs, s, n = HALVES, b = B544, spoken = "") => {
  const inside = runs.filter((r) => r.to > s.start && r.from < s.end);
  const step = Math.round(rate * n.sliceSeconds);
  let top = 0;
  for (let i = 0; i < samples.length; i++) top = Math.max(top, Math.abs(samples[i]));
  const line = top * 10 ** (-n.silenceDbUnderPeak / 20);
  const quietAt = (t) => {
    const a = Math.max(0, Math.min(samples.length - step, Math.round(t * rate) - Math.floor(step / 2)));
    let m = 0;
    for (let i = a; i < a + step; i++) m = Math.max(m, Math.abs(samples[i]));
    return m < line;
  };
  // The loudest slice of the stretch outside its sound, in dB under the take's peak: what a breath would raise.
  let outside = 0;
  for (let i = Math.round(s.start * rate); i < Math.min(samples.length, Math.round(s.end * rate)); i++) {
    const t = i / rate;
    if (inside.some((r) => t >= r.from && t < r.to)) continue;
    outside = Math.max(outside, Math.abs(samples[i]));
  }
  const before = s.sound.from - s.start;
  const after = s.end - s.sound.to;
  const pitch = endOfPitch(voicedFrames(samples, rate, s.sound.from, s.sound.to));
  const counted = countedSounds(inside, spoken);
  return {
    sounds: counted.sounds,
    runs: inside.length,
    ...(counted.release ? { release: counted.release } : {}),
    oneSound: counted.sounds === 1,
    quietBefore: r3(before),
    quietAfter: r3(after),
    quietKept: before >= b.quietKeptSeconds - 1e-9 && after >= b.quietKeptSeconds - 1e-9,
    cutInQuiet: quietAt(s.start) && quietAt(s.end),
    outsideDbUnderPeak: outside > 0 && top > 0 ? Math.round(-20 * Math.log10(outside / top) * 10) / 10 : null,
    pitch,
    endsDownOrHeld: pitch.ends === "down" || pitch.ends === "held",
  };
};

/**
 * B559 (3): does the take of a one-word line hold its word more than once? Measured, never heard: a silence of
 * `minBetweenSeconds` or longer between two sounds, with `wordSoundSeconds` or more of sound on each side of it.
 * Asked only of a row of one word; `applies` is false for any other. Pure.
 */
export const oneWordTwice = (samples, rate, spoken, n = HALVES, b = B559) => {
  if (wordsSpoken(spoken).length !== 1) return { applies: false, twice: false };
  const h = twoHalves(samples, rate, 0, samples.length / rate, n);
  if (!h.silence) return { applies: true, twice: false, runs: h.runs.length };
  const sum = (rs) => rs.reduce((t, r) => t + (r.to - r.from), 0);
  const before = sum(h.runs.slice(0, h.silence.after));
  const after = sum(h.runs.slice(h.silence.after));
  return { applies: true, twice: before >= b.wordSoundSeconds - 1e-9 && after >= b.wordSoundSeconds - 1e-9, runs: h.runs.length, silence: r3(h.silence.to - h.silence.from), soundBefore: r3(before), soundAfter: r3(after) };
};
/** The name of the check of B559 (3) in a take's record and in the ledger. */
export const ONE_WORD_ONCE = "a one-word line is said once in its take";

/** The sounding runs of one channel of samples, and the longest silence between two of them. Pure. */
export const twoHalves = (samples, rate, from = 0, to = samples.length / rate, n = HALVES) => {
  const step = Math.round(rate * n.sliceSeconds);
  let top = 0;
  for (let i = 0; i < samples.length; i++) top = Math.max(top, Math.abs(samples[i]));
  const line = top * 10 ** (-n.silenceDbUnderPeak / 20);
  const runs = [];
  for (let s = Math.round(from * rate); s < Math.min(samples.length, Math.round(to * rate)); s += step) {
    let m = 0;
    for (let i = s; i < Math.min(samples.length, s + step); i++) m = Math.max(m, Math.abs(samples[i]));
    if (m < line) continue;
    const at = s / rate;
    const last = runs[runs.length - 1];
    if (last && at - last.to < n.joinGapSeconds) last.to = at + n.sliceSeconds;
    else runs.push({ from: at, to: at + n.sliceSeconds });
  }
  let silence = null;
  for (let i = 1; i < runs.length; i++) {
    const s = { from: runs[i - 1].to, to: runs[i].from, after: i };
    if (!silence || s.to - s.from > silence.to - silence.from) silence = s;
  }
  if (!silence || silence.to - silence.from < n.minBetweenSeconds) return { runs, silence: null };
  const first = { sound: { from: runs[0].from, to: silence.from }, start: Math.max(from, runs[0].from - n.keepSilenceSeconds), end: Math.min((silence.from + silence.to) / 2, silence.from + n.keepSilenceSeconds) };
  const second = { sound: { from: silence.to, to: runs[runs.length - 1].to }, start: Math.max((silence.from + silence.to) / 2, silence.to - n.keepSilenceSeconds), end: Math.min(to, runs[runs.length - 1].to + n.keepSilenceSeconds) };
  return { runs, silence, stretches: [first, second] };
};

/** Where `scene --rest <row> --measure` leaves the cut of a take that missed a check (a work folder, not in git). */
export const restCutOf = (stem, id) => path.join(root, "out/work/sound/rest-cuts", stem, `${id}.json`);

/** Which stretch holds the letters (by the middle of their span), 0 or 1. Pure. */
export const lettersIn = (stretches, letters) => ((letters.start + letters.end) / 2 < stretches[0].end ? 0 : 1);

/** The row's characters timed by the stretch's own sound: the letters evenly over the sound, a closing mark after it. Pure. */
export const timeBySound = (chars, sound, length) => {
  const isLetter = (c) => /[\p{L}\p{N}]/u.test(c);
  const letters = chars.filter(isLetter).length;
  const each = (sound.to - sound.from) / Math.max(1, letters);
  let at = sound.from;
  let seen = 0;
  return chars.map((c) => {
    if (seen >= letters) return { c, start: r3(sound.to), end: r3(length) };
    if (!isLetter(c) && seen === 0) return { c, start: 0, end: r3(sound.from) };
    const out = { c, start: r3(at), end: r3(at + (isLetter(c) ? each : 0)) };
    if (isLetter(c)) {
      at += each;
      seen++;
    }
    return out;
  });
};
const r3 = (x) => Math.round(x * 1000) / 1000;

const isMain = process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname;
if (isMain) {
  const args = process.argv.slice(2);
  const flag = (name) => (args.indexOf(`--${name}`) >= 0 ? args[args.indexOf(`--${name}`) + 1] ?? true : null);
  const fail = (m) => {
    console.error(m);
    process.exit(1);
  };
  const id = flag("line");
  if (!id || id === true) fail("Needs --line <row id>.");
  const cutFile = path.join(P.cuts, `${id}.json`);
  // A line of the lines without a voice (the ninth owner's brief, Job 3) whose take missed a check has no cut under
  // audio/voice/cuts/: its cut lies in the work folder of `scene --rest <row> --measure`. The same road holds for it
  // (kit/addenda/009, section 6: "the same road holds for a like take of another line"); no call is made.
  let cutFrom = cutFile;
  if (!fs.existsSync(cutFile)) {
    const mine = readLedger(P.ledger).filter((r) => r.row_id === id && r.kind === "voice" && isRest9Row(r) && /\bkept [^\s;]+\.wav/.test(r.note));
    const last = mine[mine.length - 1];
    if (!last) fail(`${id} has no cut on record.`);
    if (checksSay(last.note) === "passed") fail(`${id}: its last take passed its checks and has no cut on record: ship it first. Nothing was done.`);
    const stem = /\bkept ([^\s;]+)\.wav/.exec(last.note)[1];
    cutFrom = restCutOf(stem, id);
    if (!fs.existsSync(cutFrom)) fail(`${id}: the cut of its take ${stem} is not in the work folder (${rel(cutFrom)}); the work folder is made on the machine that measured the take and is not in git. Nothing was done.`);
  }
  const cut = JSON.parse(fs.readFileSync(cutFrom, "utf8"));
  if (cut.made !== "one line alone") fail(`${id} is not a line voiced alone: M27 is for a line voiced alone.`);
  const row = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8")).find((l) => l.id === id);
  if (!row) fail(`${id} is not in script/lines.json.`);
  const spoken = row.spoken ?? row.text ?? "";
  // A first take of Job 3 is cut under the lead's conditions (B544 (3)); so is any line asked for with --b544.
  const strict = cut.of === REST9.of || Boolean(flag("b544"));
  const { same, wordless } = sameWords();
  const data = readData();
  fs.mkdirSync(P.work, { recursive: true });

  // The level of the man's other kept lines: the sounding slices' root mean square, lowest and highest (B544 (3)(b)).
  let manRange = null;
  const rangeOfMan = (man, not) => {
    const all = [];
    for (const n of fs.readdirSync(P.cuts).filter((x) => x.endsWith(".json"))) {
      const c = JSON.parse(fs.readFileSync(path.join(P.cuts, n), "utf8"));
      if (c.speaker !== man || c.id === not || c.kind !== "line" || !fs.existsSync(path.join(P.cuts, `${c.id}.wav`))) continue;
      const raw = spawnSync("ffmpeg", ["-v", "error", "-i", path.join(P.cuts, `${c.id}.wav`), "-f", "s16le", "-ac", "1", "-"], { maxBuffer: 1 << 28 }).stdout;
      const x = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
      const rate = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", path.join(P.cuts, `${c.id}.wav`)], { encoding: "utf8" }).stdout.trim());
      all.push({ id: c.id, db: levelOfSound(x, rate).rmsDb });
    }
    all.sort((a, b) => a.db - b.db);
    return { man, lines: all.length, min: all[0]?.db ?? -Infinity, max: all[all.length - 1]?.db ?? Infinity, lowest: all[0]?.id ?? null, highest: all[all.length - 1]?.id ?? null };
  };

  // The take the cut stands on first; then the row's other take (both are kept; neither is bought again).
  const base = cut.halves ? cut.halves.takeBefore : cut.take;
  const stems = [base, ...fs.readdirSync(P.source).filter((n) => n.startsWith(`${id}.take`) && n.endsWith(".wav")).map((n) => n.slice(0, -4)).filter((s) => s !== base)];
  const tried = [];
  let chosen = null;
  for (const stem of stems) {
    const wav = path.join(P.source, `${stem}.wav`);
    const take = JSON.parse(fs.readFileSync(path.join(P.source, `${stem}.json`), "utf8"));
    const al = take.answer.alignment ?? take.answer.normalized_alignment;
    const rate = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", wav], { encoding: "utf8" }).stdout.trim());
    const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-"], { maxBuffer: 1 << 28 }).stdout;
    const samples = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
    // The spoken characters are those after the bracketed direction.
    let depth = 0;
    const spokenAt = [];
    al.characters.forEach((c, i) => {
      if (c === "[") depth++;
      else if (c === "]") depth--;
      else if (depth === 0) spokenAt.push(i);
    });
    const lettersAt = spokenAt.filter((i) => /[\p{L}\p{N}]/u.test(al.characters[i]));
    const letters = { start: al.character_start_times_seconds[lettersAt[0]], end: al.character_end_times_seconds[lettersAt[lettersAt.length - 1]] };
    const h = twoHalves(samples, rate);
    if (!h.silence) {
      tried.push({ stem, why: `no measured silence of ${HALVES.minBetweenSeconds} s or longer between two sounds (${h.runs.length} sounding runs)` });
      continue;
    }
    const lettered = lettersIn(h.stretches, letters);
    const order = [lettered, 1 - lettered];
    const files = h.stretches.map((s, i) => {
      const out = path.join(P.work, `${stem}.${i === 0 ? "first" : "second"}.wav`);
      const len = s.end - s.start;
      const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(s.start), "-t", String(len), "-i", wav, "-af", `afade=t=in:st=0:d=${HALVES.fadeSeconds},afade=t=out:st=${Math.max(0, len - HALVES.fadeSeconds)}:d=${HALVES.fadeSeconds}`, "-c:a", "pcm_s16le", out]);
      if (r.status !== 0) fail(`ffmpeg could not cut ${rel(wav)}: ${r.stderr}`);
      return out;
    });
    const hear = (file, model) => {
      const got = hearFiles([file], model, data).get(file);
      return { model, heard: got.text, ...hearing({ spoken, heard: got.text, wordless: Boolean(row.sound_lead || row.sound_mid), direction: row.tag ?? "", same, syllables: wordless.syllables }) };
    };
    const heard = h.stretches.map((_, i) => {
      const a = hear(files[i], MODELS[0]);
      const b = hear(files[i], MODELS[1]);
      return { first: a, second: b, once: a.pass && b.pass, either: a.pass || b.pass };
    });
    writeData(data);
    const measures = strict ? h.stretches.map((s) => stretchMeasures(samples, rate, h.runs, s, HALVES, B544, spoken)) : null;
    const levels = strict ? h.stretches.map((s) => levelOfSound(samples, rate, s.start, s.end)) : null;
    const range = strict ? (manRange ??= rangeOfMan(row.speaker, id)) : null;
    const fits = (i) => heard[i].once && measures[i].oneSound && measures[i].quietKept && measures[i].cutInQuiet && measures[i].endsDownOrHeld && levels[i].rmsDb >= range.min - 1e-9 && levels[i].rmsDb <= range.max + 1e-9;
    const entry = { stem, wav, rate, samples, take, al, spokenAt, letters, h, lettered, files, heard, measures, levels, range };
    tried.push(entry);
    // The stretch with the letters if it is heard as the row's words once; else the other, if that one is.
    // Under B544 (3): the stretch with the letters if both hearings hear the row's words once in it and every
    // measure holds (one sound, the quiet kept, the cut in quiet, the pitch ends down or held, the level in the
    // man's range); else the other, if that one does; else neither, and the line waits for its second take.
    const pick = strict ? order.find(fits) : order.find((i) => heard[i].once) ?? order.find((i) => heard[i].either);
    if (pick !== undefined) {
      chosen = { ...entry, pick };
      break;
    }
  }

  const measureLine = (t, i) => {
    const m = t.measures[i];
    const l = t.levels[i];
    const p = m.pitch;
    return `${m.sounds} sound${m.sounds === 1 ? "" : "s"} in it${m.release ? `, its last ${f3(m.release.seconds)} s after a quiet of ${f3(m.release.quietBefore)} s counted as the word's own stop and release (${B559.rule}, point 2)` : ""} (${m.oneSound ? "PASS" : "FAIL"}: one only); quiet kept ${f3(m.quietBefore)} s before and ${f3(m.quietAfter)} s after its sound (${m.quietKept ? "PASS" : "FAIL"}: ${B544.quietKeptSeconds} s or more each side); both ends of the cut in a slice under the silence line (${m.cutInQuiet ? "PASS" : "FAIL"}); the loudest sample outside its sound ${m.outsideDbUnderPeak === null ? "none" : `${m.outsideDbUnderPeak.toFixed(1)} dB under the take's peak`}; the pitch over its last voiced ${Math.round(p.frames * PITCH.hopSeconds * 1000)} ms ${p.ends === null ? `could not be measured (${p.why})` : `${p.ends === "down" ? "falls" : p.ends === "held" ? "holds" : "rises"}: ${p.semitones.toFixed(2)} semitones, ${p.hzFrom.toFixed(0)} to ${p.hzTo.toFixed(0)} Hz by the line through ${p.frames} frames`} (${m.endsDownOrHeld ? "PASS" : "FAIL"}: falls, or holds within ${PITCH.holdsWithinSemitones} semitone); level of its sound ${l.rmsDb.toFixed(1)} dB against ${t.range.min.toFixed(1)} to ${t.range.max.toFixed(1)} dB over ${t.range.man}'s ${t.range.lines} other kept lines (${l.rmsDb >= t.range.min && l.rmsDb <= t.range.max ? "PASS" : "FAIL"}); both hearings hear the row's words once (${t.heard[i].once ? "PASS" : "FAIL"})`;
  };
  for (const t of tried) {
    if (!t.h) {
      console.log(`${t.stem}: ${t.why}`);
      continue;
    }
    console.log(`${t.stem}: sounding runs ${t.h.runs.map((r) => `${f3(r.from)} to ${f3(r.to)}`).join(", ")}; the silence between the halves ${f3(t.h.silence.from)} to ${f3(t.h.silence.to)} (${f3(t.h.silence.to - t.h.silence.from)} s); the service's letters ${f3(t.letters.start)} to ${f3(t.letters.end)}: in the ${t.lettered === 0 ? "first" : "second"} stretch`);
    if (t.measures) t.h.stretches.forEach((s, i) => console.log(`  ${i === 0 ? "first" : "second"} stretch, measured (${B544.rule}): ${measureLine(t, i)}`));
    t.h.stretches.forEach((s, i) => console.log(`  ${i === 0 ? "first" : "second"} stretch ${f3(s.start)} to ${f3(s.end)} (sound ${f3(s.sound.from)} to ${f3(s.sound.to)}): ${t.heard[i].first.model} heard "${t.heard[i].first.heard}" (${t.heard[i].first.pass ? "the row's words once" : "not the row's words once"}); ${t.heard[i].second.model} heard "${t.heard[i].second.heard}" (${t.heard[i].second.pass ? "the row's words once" : "not the row's words once"})`));
  }
  if (!chosen && strict && !flag("look")) {
    // B559 (3): a one-word take that holds its word more than once and has no stretch that holds every measure
    // counts as missed, whatever the two hearings say. If the ledger says its checks passed, it says so no longer;
    // `ship --piece <row>` then takes the row out of the list, and the row gets its one second take.
    const rows = readLedger(P.ledger);
    const mine = rows.map((r, i) => ({ r, i })).filter(({ r }) => r.row_id === id && r.kind === "voice" && isRest9Row(r) && /\bkept [^\s;]+\.wav/.test(r.note));
    const last = mine[mine.length - 1];
    const first = tried.find((t) => t.h && last && t.stem === /\bkept ([^\s;]+)\.wav/.exec(last.r.note)[1]);
    const twice = first ? oneWordTwice(first.samples, first.rate, spoken) : null;
    if (last && twice?.twice && checksSay(last.r.note) === "passed") {
      rows[last.i].note = `${rows[last.i].note}; measured again with no call (${mtNow()}): check not passed: ${ONE_WORD_ONCE} (the take holds its word more than once, ${f3(twice.soundBefore)} s and ${f3(twice.soundAfter)} s of sound with a silence of ${f3(twice.silence)} s between, and no stretch of it holds every measure; ${B559.rule}, point 3)`;
      writeLedger(P.ledger, rows);
      const recordOf = path.join(P.records, `talk.${id}.md`);
      if (fs.existsSync(recordOf)) fs.appendFileSync(recordOf, ["", `## Counted as missed, with no call (${mtNow()})`, "", `MEASURED: the take \`${first.stem}.wav\` holds ${f3(twice.soundBefore)} s and ${f3(twice.soundAfter)} s of sound with a silence of ${f3(twice.silence)} s between: its one word more than once. No stretch of it holds every measure of ${B544.rule}. By ${B559.rule}, point 3, such a take counts as missed, whatever the two hearings say: the row leaves the game's list and waits for its one second take. If that misses too, the row stays silent with its caption.`, ""].join("\n"));
      console.log(`${id}: its take had passed its checks; by ${B559.rule}, point 3, it counts as missed now (the ledger's note says so). Run \`node pipeline/sound/sound.mjs ship --piece ${id}\`: the row leaves the list and its cut leaves audio/voice/cuts/.`);
    }
  }
  if (!chosen) {
    console.log(strict ? `${id}: neither stretch of its take holds every measure of ${B544.rule}. No cut was written; the line waits for its one second take, after the whole first pass.` : `${id}: neither stretch of any kept take is heard as the row's words once. Nothing was written; the row stays failed and with the manager (kit/addenda/009, M27).`);
    process.exit(3);
  }
  const s = chosen.h.stretches[chosen.pick];
  const other = chosen.h.stretches[1 - chosen.pick];
  const which = chosen.pick === 0 ? "first" : "second";
  console.log(`${id}: kept the ${which} stretch of ${chosen.stem} (${chosen.pick === chosen.lettered ? "the one in which the service's letters lie" : strict ? "the other one: the stretch with the letters does not hold every measure" : "the other one: the stretch with the letters is not heard as the row's words once"}).`);
  if (flag("look")) process.exit(0);

  // The cut file and the other stretch (kept for Brandon; it does not ship).
  const out = path.join(P.cuts, `${id}.wav`);
  fs.copyFileSync(chosen.files[chosen.pick], out);
  const otherDir = path.join(P.cuts, "other");
  fs.mkdirSync(otherDir, { recursive: true });
  const otherFile = path.join(otherDir, `${id}.wav`);
  fs.copyFileSync(chosen.files[1 - chosen.pick], otherFile);
  const len = s.end - s.start;
  // The timing data of the file: the service's times moved to the file's start where the letters lie in the
  // stretch kept and start within 0.1 s of its sound (kit/addenda/009, section 4, M23); else timed by the sound.
  const chars = chosen.spokenAt.map((i) => ({ c: chosen.al.characters[i], start: chosen.al.character_start_times_seconds[i] - s.start, end: chosen.al.character_end_times_seconds[i] - s.start }));
  const sound = { from: s.sound.from - s.start, to: s.sound.to - s.start };
  const lettersStart = chosen.letters.start - s.start;
  const off = chosen.pick !== chosen.lettered || Math.abs(lettersStart - sound.from) > HALVES.lettersOffSeconds;
  const lead = chars.findIndex((c) => /[\p{L}\p{N}]/u.test(c.c));
  const characters = off ? timeBySound(chars.map((c) => c.c), sound, len) : chars.map((c, i) => ({ c: c.c, start: r3(Math.min(len, Math.max(0, i < lead ? 0 : c.start))), end: r3(Math.min(len, Math.max(0, c.end))) }));
  const lettersNow = characters.filter((c) => /[\p{L}\p{N}]/u.test(c.c));
  // A row whose first take shipped (kit/addenda/009, section 5) and whose SECOND take is the one cut here: the
  // record stops saying that the first take ships, and says what it was heard as and what the stretch kept is
  // heard as (the lead's mails B827 (9) and B927 (1), Dec 5, 2026: the row A9.07).
  const { halves: _was, firstTakeShips: firstWas, secondTakeCut: _cutWas, ...keep } = cut;
  const inFirstsPlace = (firstWas || _cutWas) && chosen.stem !== base;
  const now = {
    ...keep,
    ...(inFirstsPlace
      ? { secondTakeCut: { rule: SECOND_TAKE_CUT.rule, firstTake: firstWas?.heard ?? _cutWas.firstTake, heard: [chosen.heard[which === "first" ? 0 : 1]].map((x) => `${x.first.model} heard "${x.first.heard}"; ${x.second.model} heard "${x.second.heard}"`)[0] } }
      : firstWas ? { firstTakeShips: firstWas } : {}),
    take: chosen.stem,
    text_sent: chosen.take.inputs[0].text,
    scene: { file: rel(chosen.wav), start: r3(s.start), end: r3(s.end) },
    seconds: r3(len),
    words: { start: lettersNow[0].start, end: lettersNow[lettersNow.length - 1].end },
    characters,
    matched: off ? "timed again by the file's own sound, at no cost (kit/addenda/009, section 4, M23)" : cut.matched,
    halves: {
      decision: "M27",
      rule: "kit/addenda/009, section 6: the take holds the row's words twice with a measured silence between; it was cut at that silence at no cost",
      when: mtNow(),
      takeBefore: cut.halves ? cut.halves.takeBefore : cut.take,
      silence: { from: r3(chosen.h.silence.from), to: r3(chosen.h.silence.to) },
      kept: which,
      lettersLieIn: chosen.lettered === 0 ? "first" : "second",
      lettersInTake: { start: r3(chosen.letters.start), end: r3(chosen.letters.end) },
      timedAgain: off,
      other: { file: rel(otherFile), start: r3(other.start), end: r3(other.end) },
      heard: Object.fromEntries(chosen.heard.map((x, i) => [i === 0 ? "first" : "second", { [x.first.model]: x.first.heard, [x.second.model]: x.second.heard }])),
      tried: tried.map((t) => t.stem),
      ...(strict
        ? {
            b544: {
              rule: B544.rule,
              firstTake: !/\.remake$/.test(chosen.stem),
              measures: Object.fromEntries(chosen.measures.map((m, i) => [i === 0 ? "first" : "second", { ...m, levelDb: Math.round(chosen.levels[i].rmsDb * 10) / 10 }])),
              rangeOfTheMan: { ...chosen.range, min: Math.round(chosen.range.min * 10) / 10, max: Math.round(chosen.range.max * 10) / 10 },
              pitchNumbers: PITCH,
              bothStretchesKept: chosen.files.map((f) => rel(f)),
            },
          }
        : {}),
    },
  };
  fs.writeFileSync(cutFile, JSON.stringify(now, null, 1) + "\n");

  // What needs no ears, measured on the file written.
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", out, "-f", "s16le", "-ac", "1", "-"], { maxBuffer: 1 << 28 }).stdout;
  const got = new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
  let top = 0;
  let full = 0;
  for (let i = 0; i < got.length; i++) {
    top = Math.max(top, Math.abs(got[i]));
    if (Math.abs(got[i]) >= 32767) full++;
  }
  const again = twoHalves(got, chosen.rate);
  const peakDb = 20 * Math.log10(Math.max(1, top) / 32768);
  const checks = [
    { name: "no clipping", pass: full < 3, detail: `${full} samples at full scale` },
    { name: "not silent", pass: peakDb >= -45, detail: `the file's loudest sample is ${peakDb.toFixed(1)} dB` },
    { name: "the file holds its cut", pass: Math.abs(got.length / chosen.rate - len) < 0.01, detail: `${f3(got.length / chosen.rate)} s on disk against ${f3(len)} s cut` },
    { name: "the file holds the row's words once: no second silence between two sounds", pass: !again.silence, detail: again.silence ? `a silence of ${f3(again.silence.to - again.silence.from)} s lies between two sounds` : `${again.runs.length} sounding run${again.runs.length === 1 ? "" : "s"}, no silence of ${HALVES.minBetweenSeconds} s or longer between two` },
    { name: "no bracketed direction is spoken aloud, as far as timing can tell", pass: lettersNow[0].start - (again.runs[0]?.from ?? 0) <= HALVES.lettersOffSeconds, detail: `the file's first sound is at ${f3(again.runs[0]?.from ?? 0)} s and its first letter at ${f3(lettersNow[0].start)} s` },
    { name: "the timing data starts with the sound (kit/addenda/009, section 4, M23: 0.1 s)", pass: Math.abs(lettersNow[0].start - (again.runs[0]?.from ?? 0)) <= HALVES.lettersOffSeconds, detail: `${f3(Math.abs(lettersNow[0].start - (again.runs[0]?.from ?? 0)))} s apart${off ? "; timed again by the sound" : ""}` },
  ];
  const passed = checks.every((c) => c.pass);

  // The ledger note on the row of the take that was cut: the order reads the ledger.
  const rows = readLedger(P.ledger);
  const index = rows.findIndex((r) => r.row_id === id && r.kind === "voice" && r.note.includes(`kept ${chosen.stem}.wav`));
  if (index >= 0) {
    rows[index].note = `${rows[index].note}; cut again with no call (${mtNow()}): the take holds the row's words twice and was cut at the measured silence between them, the ${which} stretch kept (kit/addenda/009, M27): ${passed ? "checks passed" : `check not passed: ${checks.filter((c) => !c.pass).map((c) => c.name).join(" + ")}`}`;
    writeLedger(P.ledger, rows);
  }

  const recordFile = path.join(P.records, `talk.${id}.md`);
  const section = [
    "",
    `## Cut at the silence between its two halves (${mtNow()})`,
    "",
    "- Rule: `kit/addenda/009`, section 6 (M27). No call was made and no credits were spent: `node pipeline/sound/halves.mjs --line " + id + "`",
    `- The row's words: "${spoken}". Sent: "${chosen.take.inputs[0].text}"`,
    ...tried.map((t) =>
      t.h
        ? `- Take \`${rel(t.wav)}\` (sha256 ${sha(t.wav).slice(0, 16)}): sounding runs ${t.h.runs.map((r) => `${f3(r.from)} to ${f3(r.to)}`).join(", ")} s; the silence between the halves ${f3(t.h.silence.from)} to ${f3(t.h.silence.to)} s (${f3(t.h.silence.to - t.h.silence.from)} s; silence is 40 dB under the take's own peak, in slices of 10 ms, MEASURED); the service's letters lie at ${f3(t.letters.start)} to ${f3(t.letters.end)} s, in the ${t.lettered === 0 ? "first" : "second"} stretch`
        : `- Take ${t.stem}: ${t.why}`,
    ),
    ...tried.filter((t) => t.h).flatMap((t) => t.h.stretches.map((x, i) => `  - ${t.stem}, ${i === 0 ? "first" : "second"} stretch, ${f3(x.start)} to ${f3(x.end)} s: ${t.heard[i].first.model} heard "${t.heard[i].first.heard}"; ${t.heard[i].second.model} heard "${t.heard[i].second.heard}" (STATED by a tool, ${TOOL}; not a hearing by a person)`)),
    ...(strict ? [`- Measured on each stretch (${B544.rule}; the pitch by autocorrelation, frames of ${PITCH.frameSeconds} s every ${PITCH.hopSeconds} s, the sound owner's numbers):`, ...tried.filter((t) => t.measures).flatMap((t) => t.h.stretches.map((_, i) => `  - ${t.stem}, ${i === 0 ? "first" : "second"} stretch: ${measureLine(t, i)}`)), `- Both stretches are kept in the work folder (not in git): ${chosen.files.map((f) => `\`${rel(f)}\``).join(", ")}`] : []),
    `- Kept: the ${which} stretch of \`${chosen.stem}\`, ${f3(s.start)} to ${f3(s.end)} s (${f3(len)} s), ${chosen.pick === chosen.lettered ? "the one in which the service's letters lie" : strict ? "the other one, because the stretch with the letters does not hold every measure" : "the other one, because the stretch with the letters is not heard as the row's words once"}: \`${rel(out)}\` (sha256 ${sha(out).slice(0, 16)})`,
    `- The other stretch, kept for Brandon and not shipped: \`${rel(otherFile)}\` (${f3(other.start)} to ${f3(other.end)} s). The whole takes stay in \`audio/voice/source/\``,
    `- Timing data of the file: ${off ? "timed again by the file's own sound at no cost (M23): the letters spread evenly over the measured sound" : "the service's times, moved to the file's start"}; letters ${f3(lettersNow[0].start)} to ${f3(lettersNow[lettersNow.length - 1].end)} s`,
    "- Checks that need no ears, on the file written:",
    ...checks.map((c) => `  - ${c.pass ? "PASS" : "FAIL"}: ${c.name}: ${c.detail}`),
    "- The row ships named among those to listen to first (M27).",
    "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
    "",
  ].join("\n");
  fs.writeFileSync(recordFile, (fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n" : `# talk.${id}\n`) + section);
  for (const c of checks) console.log(`  ${c.pass ? "PASS" : "FAIL"}: ${c.name}: ${c.detail}`);
  console.log(`  wrote ${rel(out)}, ${rel(cutFile)}, ${rel(otherFile)}; record ${rel(recordFile)}`);
  process.exit(passed ? 0 : 3);
}
