#!/usr/bin/env node
// npm run mix -- --take FILE.take.json [--sounds DIR] [--out FILE.wav] [--from-tick N] [--ticks N] [--no-reverb] [--no-duck] [--shipped]
// Run it as: node tools/mix.mjs --take out/work/takes/phase0.throw.s1987.take.json
// The deterministic offline mix of a take's sound event log (kit/05-ARCHITECTURE.md, The helper commands;
// src/core/CONTRACT.md, section E), by the numbers of `mix` in config/showcase.json:
//   - a line's voice is brought to mix.voiceLufs; a bed (order 1 of sound/sounds.json, and every loop) to
//     mix.bedsBelowVoiceDb under it; the radio and the tape to mix.radioBelowVoiceDb under it; any other
//     sound plays as loud as its kept file, times the row's gain, falling with distance from the head;
//   - the radio's music and the static under it come out of one small speaker: one channel through the narrow
//     band TUNING.radioBandHz of src/sound/tuning.ts (the two filters of src/sound/player.ts), at its place;
//   - a placed sound sits between the ears by where it is; the room answers for mix.roomReverbSeconds (the
//     voices, the placed sounds and what comes out of the radio's speaker feed it);
//   - a voice is never given a gain that puts its own true peak over mix.truePeakMaxDb (Decision B50);
//   - the whole is brought to mix.programLufs and held under mix.truePeakMaxDb (true peak);
//   - while a line sounds, every plain sound (the rows of the live player's effects bus: not a bed, not the
//     radio, not the tape's hiss, not a voice) is turned down by mix.voiceOverRestMinDb, in a straight ramp of
//     TUNING.duckSeconds down and up, and its share of the room with it (the manager's call M35; the live
//     player does the same in src/sound/player.ts). --no-duck leaves it out, to measure what it changes;
//   - the deck's music alone has its own speech turn, before it feeds the room, not the table's turn.
//     The normal tape lift still applies. The radio sampler opts out of both tape adjustments;
//   - the record says how far the voices stand over the rest (mix.voiceOverRestMinDb): one number over all
//     the voices, the share of the 0.4 s blocks with a voice that reach it, and one number for each line.
// A piece of music is the one thing read from the files that ship (Decision B64: a sampler plays what the
// game plays): the list's shipped file of the piece, in the first of the list's sets that has it, and its
// source only where no shipped file is there; the record names which. For every sound and every line
// it reads the WAV sources under audio/, never the files that ship, and it never builds a source's path
// (Decision B26): public/audio/manifest.json names each kept piece's `source` and its `index`, and a row's
// `take` is the index of the piece the game chose (src/sound/log.ts). Two roads, the first that fits (the
// lead, Dec 2, 2026, 2:34 AM MT), and the mix's record names the road each sound took:
//   (a) the source is a cut of its own: a file in a folder named `cuts` (audio/voice/cuts, audio/sfx/cuts)
//       whose length is within 0.03 s of the piece's `seconds` (of its loop's stretch, for a loop shipped
//       wrapped). It is played whole, with no gain and no fade added: the cutting is the shipping command's.
//   (b) otherwise the list's `record.sfx` says which stretch of the source the piece is (`cut`, seconds in the
//       source) and by how much it was turned to ship (`gainDb`): the mix plays that stretch at that level with
//       the shipping command's two fades, and where the record names a shorter length than the source (a tail
//       trimmed away) it stops there. With nothing in the record the source is played whole.
// A file of the piece's own length outside a `cuts` folder goes by (b): by length alone a whole take that is
// as long as its piece would lose the gain it ships at (MEASURED on the buyer's list of 2:26 AM MT: 13 pieces).
// --shipped (the lead's B2933 (3), Dec 7, 2026: "A Test Talk is what Brandon hears of the game, so it must be
// mixed from what the page plays"; his road "b", and the roads above are his road "a", kept for comparison):
// every row, not music alone, is read from the list's shipped file in the first of the list's sets that has it,
// the file the page fetches, decoded as every file here is (one channel, 48 kHz); a row that loops plays the
// stretch the list names as the piece's loop, as the page does. Such a sound's road in the record is "shipped".
// A row with no shipped file is skipped, never replaced by a source or --sounds. The record's `mixedFrom` is
// "the shipped files" or "the source files", and `roads` counts the sounds by the road each took.
// Without --shipped a line the list does not hold yet is read from audio/voice/cuts/<line id>.wav, where the voice cuts live;
// music the list does not hold from `music` in the config. --sounds DIR is looked in first, for
// <id>.take<N>.wav and <id>.wav.
// A take of the game (vr-poker-world-take) keeps the night's sound rows so far: what began before the take and
// still sounds at its start is heard from where it then is.
// With no sound file yet, the row is logged and skipped: a missing file is never a failure. A take with no
// sound at all gives silence of the take's length. The same take and the same files give the same bytes.
// The mix is out/work/mix/<take>.mix.wav (48 kHz, 16-bit, two channels) with its record. Nobody in the build
// can hear (mix.note): the record holds what was measured, not how it sounds.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, isAbsolute, join, relative, resolve } from "node:path";
import { UsageError, main, parse, whole, ffmpeg, safeOutput, sha256, sha256Of, shown, recordOf, writeJson, config, at, root } from "./lib/cli.mjs";
import { OWN, RATE, classOf as ownClassOf, duckOf, foldOf, levelOf, lineSpanOf, plainRow, renderMix, voicesOf, wavBytes } from "./lib/mixer.mjs";
import * as ownLevels from "./lib/levels.mjs";
import { decode, bedIdsOf as ownBedIdsOf } from "./lib/loader.mjs";
import { fromSrc } from "./lib/src.mjs";
import { emberReader } from "./lib/ember.mjs";
import { gesturePlan, publicSound } from "./lib/gesture-plan.mjs";

export { decode };

/** The live player's own numbers (src/sound/tuning.ts): the band of the radio's speaker is read from here. */
export const SOUND_TUNING = (await fromSrc("sound", "tuning.ts")).TUNING;
const { reachSound } = await fromSrc("capture", "reachsound.ts");
// The one rule of a row's gain (the manager's call M31). The game's own, src/sound/levels.ts, is read through
// tsx as soon as the file is there; until it is on main the mixer's own function with the same rule stands in
// (tools/lib/levels.mjs). Every record says which one a render used (`levelRule.by`).
const liveLevels = existsSync(join(root, "src", "sound", "levels.ts")) ? await fromSrc("sound", "levels.ts") : null;
export const gainDbOf = liveLevels ? liveLevels.gainDbOf : ownLevels.gainDbOf;
/** Which rows are beds: isBedRow of src/sound/levels.ts over sound/sounds.json, so the rule is written once (Decision B60). */
export const bedIdsOf = (base = root) => (liveLevels ? ownBedIdsOf(base, liveLevels.isBedRow) : ownBedIdsOf(base));
/** Which level rule a row falls under, and whether its class grows quieter with distance: the game's own, from the same file. */
export const classOf = (row, bedIds = new Set()) => (liveLevels ? liveLevels.classOf(row, bedIds) : ownClassOf(row, bedIds));
export const fallsWithDistance = (cls) => (liveLevels ? liveLevels.fallsWithDistance(cls) : cls === "sound");
/** Where a placed sound is as loud as its file: the game's panner, never a number of tools/. */
export const referenceDistanceM = SOUND_TUNING.pannerRefDistanceM;
export const RULE = liveLevels ? "src/sound/levels.ts gainDbOf (the game's own, read through tsx)" : ownLevels.RULE;


// The turn under a voice (the manager's call M35): which rows are turned is the game's own answer, never a
// list of tools/. It is `turnedDownUnderVoice` of src/sound/levels.ts once that is there; until then the
// live player's own `busOf` (src/sound/player.ts): a row is turned when it goes through the effects bus.
const livePlayer = liveLevels?.turnedDownUnderVoice ? null : await fromSrc("sound", "player.ts");
if (!liveLevels?.turnedDownUnderVoice && typeof livePlayer?.busOf !== "function") throw new Error("Neither turnedDownUnderVoice of src/sound/levels.ts nor busOf of src/sound/player.ts is there: the mix cannot tell which rows the live player turns down under a voice.");
export const TURNED_BY = liveLevels?.turnedDownUnderVoice ? "turnedDownUnderVoice of src/sound/levels.ts (the game's own, read through tsx)" : "busOf of src/sound/player.ts (the game's own, read through tsx): a row on the effects bus";
/** Whether the live player turns a row down while a line sounds. `row` is a row of the sound log. */
export const turnedDownUnderVoice = (row, bedIds = bedIdsOf()) => (liveLevels?.turnedDownUnderVoice ? liveLevels.turnedDownUnderVoice(row, bedIds) : livePlayer.busOf(row) === "effects");
/**
 * How many dB further than the others the live player turns a row down while a line sounds (B8650): the game's
 * own furtherUnderVoiceDb of src/sound/levels.ts over TUNING.duckFurtherDb; 0 on a tree that has neither.
 */
export const furtherUnderVoiceDb = (row, bedIds = bedIdsOf()) => (liveLevels?.furtherUnderVoiceDb && SOUND_TUNING.duckFurtherDb ? liveLevels.furtherUnderVoiceDb(row, bedIds, SOUND_TUNING.duckFurtherDb) : 0);
/**
 * What renderMix needs for the least fade (the lead's B3613 (3)): the live player's own number, over which the
 * page ends a sound whose key is stopped or taken again and brings a loop in. Never a number of tools/.
 */
export const leastFadeArgs = () => {
  if (!(SOUND_TUNING.stopFadeSeconds >= 0)) throw new Error("TUNING.stopFadeSeconds of src/sound/tuning.ts is not a number: the mix does not make up a least fade of its own.");
  return { leastFadeSeconds: SOUND_TUNING.stopFadeSeconds };
};
/** What renderMix needs for the turn: the depth from the config, the ramp from src/sound/tuning.ts, the rows from the game. */
export const duckFor = (mix, bedIds = bedIdsOf(), off = false, tapeId = config().music.tape.id) => {
  if (!(SOUND_TUNING.duckSeconds >= 0)) throw new Error("TUNING.duckSeconds of src/sound/tuning.ts is not a number: the mix does not make up a ramp of its own.");
  return { depthDb: mix.voiceOverRestMinDb, rampSeconds: SOUND_TUNING.duckSeconds, turned: (row) => turnedDownUnderVoice(row, bedIds), furtherDb: (row) => furtherUnderVoiceDb(row, bedIds), off,
    tape: tapeId ? { depthDb: SOUND_TUNING.tapeUnderVoiceDb, matches: row => liveLevels.isDeckMusic(row, tapeId) } : null };
};

/**
 * The gain of the plain sounds over time in this mix, without mixing anything (M35: the test that the live
 * player and the mix turn a plain sound down alike under a line asks this). `events` is a sound log counted
 * from tick 0, `ticks` its length, `secondsOf(row)` the length in seconds of a line's decoded file (null for
 * a line with no file: it does not sound). Seconds are from tick 0.
 * Returns { depthDb, rampSeconds, turned(row), lines: [{ tick, id, fromSeconds, toSeconds }],
 * spans: [{ fromSeconds, toSeconds }], points, gainAt(seconds), gainDbAt(seconds), turnedBy }.
 * A line sounds from the tick of its `play` row to the end of its decoded file, or to the tick of its `stop`
 * row: the live player's instants. The gain goes in a straight line over rampSeconds, down and up.
 */
export const mixerDuckOf = ({ events, ticks, secondsOf, mix = config().mix, tickHz = config().clock.tickHz, bedIds = bedIdsOf() }) => {
  const lines = [];
  for (const v of voicesOf(events, ticks).voices) {
    if (classOf(v.row, bedIds) !== "voice") continue;
    const seconds = secondsOf(v.row);
    if (!(seconds > 0)) continue;
    lines.push({ tick: v.row.tick, id: v.row.id, ...lineSpanOf(v, seconds, tickHz) });
  }
  const d = duckFor(mix, bedIds);
  return { ...duckOf({ spans: lines, depthDb: d.depthDb, rampSeconds: d.rampSeconds }), turned: (row) => d.turned(plainRow(row)), lines, turnedBy: TURNED_BY };
};

/** The manager's call M39: after the band and their gain the songs lie within this many dB of one another. */
export const SONGS_WITHIN_DB = 0.5;
/**
 * The check of M39 over the levels of a mix (`stats.levels`, or rows { id, class, band, fileLufs, gainDb }):
 * the rows of class "radio" that play through `band` (the radio's), each at its loudness after the band plus
 * its gain; how far apart the highest and the lowest lie, and whether that is within SONGS_WITHIN_DB. Pure.
 */
export const songsAfterBandOf = (levels, band, withinDb = SONGS_WITHIN_DB) => {
  const rows = Object.entries(levels ?? {}).map(([key, v]) => ({ key, ...v })).filter((v) => v.class === "radio" && Array.isArray(v.band) && v.band[0] === band[0] && v.band[1] === band[1] && Number.isFinite(v.fileLufs) && Number.isFinite(v.gainDb));
  if (!rows.length) return null;
  const songs = rows.map((v) => ({ id: v.id ?? v.key.split("|")[1] ?? v.key, lufsAfterBand: v.fileLufs, from: v.lufsFrom ?? null, gainDb: v.gainDb, afterBandAndGainLufs: Number((v.fileLufs + v.gainDb).toFixed(2)) }));
  const at = songs.map((x) => x.afterBandAndGainLufs);
  const spreadDb = Number((Math.max(...at) - Math.min(...at)).toFixed(2));
  return { band, withinDb, count: songs.length, spreadDb, within: spreadDb <= withinDb, songs, how: "each song's loudness after the band (lufsAfterBand) plus the gain the level rule gave it; the highest less the lowest" };
};

/**
 * The kit's "stretch with a voice" (kit/12, section 8) is a line over its whole length. This counts the lines
 * heard that stand `minDb` or more over everything else, and names the lowest. Pure.
 */
export const linesOverRestOf = (lines, minDb) => {
  const heard = (lines ?? []).filter((l) => typeof l.overRestDb === "number");
  if (!heard.length) return null;
  const lowest = heard.reduce((a, b) => (b.overRestDb < a.overRestDb ? b : a));
  const reach = heard.filter((l) => l.overRestDb >= minDb).length;
  return { count: heard.length, reach, minDb, lowest: { id: lowest.id, tick: lowest.tick, db: lowest.overRestDb }, all: reach === heard.length, words: `MEASURED: ${reach} of ${heard.length} lines stand ${minDb} dB or more over everything else, each over its whole length (kit/12, section 8); the lowest is ${lowest.id} at ${lowest.overRestDb.toFixed(2)} dB.` };
};

export const USAGE = "Usage: node tools/mix.mjs --take FILE.take.json [--sounds DIR] [--out FILE.wav] [--from-tick N] [--ticks N] [--no-reverb] [--no-duck] [--shipped]";

/** The fades at the two ends of a stretch cut out of a source, in seconds: the shipping command's own (pipeline/sound/lib/ship.mjs). */
export const CUT_FADE = { in: 0.005, out: 0.02 };

/**
 * The list of what ships, as the mix reads it: the items, and for each piece's id what the list's own record
 * says of its source (`cut`, `gainDb`, `seconds`). Null when there is no list, or it cannot be read.
 */
export const readManifest = (base = root) => {
  const file = join(base, "public", "audio", "manifest.json");
  if (!existsSync(file)) return null;
  try {
    const raw = JSON.parse(readFileSync(file, "utf8"));
    const items = raw && typeof raw.items === "object" && raw.items ? raw.items : {};
    const facts = new Map();
    for (const e of [...(raw.record?.sfx ?? []), ...(raw.record?.voice ?? [])]) if (e && typeof e.id === "string") facts.set(e.id, e);
    return { file, items, facts, sets: raw.sets && typeof raw.sets === "object" ? raw.sets : null };
  } catch {
    return null;
  }
};

/** A path the list names, from the repo's root; null when it is not a path inside the repo. */
const inside = (base, path) => {
  if (typeof path !== "string" || !path || isAbsolute(path)) return null;
  const file = resolve(base, path);
  const rel = relative(resolve(base), file);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? file : null;
};

/** How far a source's length may be from its piece's and still be the piece's own cut, in seconds. */
export const OWN_CUT_WITHIN_SECONDS = 0.03;

/**
 * Where a row's sound is, in the order it is looked for. Each is { file, by, piece, cut, gainDb, seconds }:
 * `by` which road named the file; `piece` what the list says of the piece that ships ({ seconds, loopSeconds },
 * or null); `cut`, `gainDb` and `seconds` what the list's record says of its source (the stretch that is the
 * piece, what it was turned by to ship, the length it ships at).
 * Pure but for the config and the list handed in: no path of a sound is built here.
 */
export const candidates = (row, cfg, { sounds = null, base = root, manifest = null, shipped = false } = {}) => {
  const whole_ = (file, by) => ({ file, by, piece: null, cut: null, gainDb: 0, seconds: null });
  const list = [];
  if (sounds && !shipped) list.push(whole_(join(sounds, `${row.id}.take${row.take + 1}.wav`), "--sounds"), whole_(join(sounds, `${row.id}.wav`), "--sounds"));
  const item = manifest?.items?.[row.id];
  const pieces = Array.isArray(item?.pieces) ? item.pieces : [];
  // A line and a piece of music have one piece; a sound's row names the piece by its `index`.
  const piece = row.kind === "sound" ? pieces.find((p) => p?.index === row.take) ?? null : pieces[0] ?? null;
  const file = piece ? inside(base, piece.source) : null;
  // What the list says of the shipped piece's level: the mix reads these before it measures anything (M31).
  const listed = piece ? { lufs: typeof piece.lufs === "number" ? piece.lufs : undefined, peakDb: typeof piece.peakDb === "number" ? piece.peakDb : undefined, measure: typeof piece.measure === "string" ? piece.measure : undefined, lufsAfterBand: typeof piece.lufsAfterBand === "number" ? piece.lufsAfterBand : undefined, ...(piece.lufsChannels === 2 ? { lufsChannels: 2, foldLufs: typeof piece.foldLufs === "number" ? piece.foldLufs : undefined } : {}), listed: true } : null;
  // A piece of music is what the game plays: the shipped file of the list, in the first of the list's sets that
  // has it (Decision B64). Its source stands in only where no shipped file is there.
  // With `shipped` (the lead's B2933 (3): a mix of what the page plays) every row goes that way: a line, a sound
  // and a bed are read from the file the page fetches. A row that loops plays the stretch of that file the list
  // names as the piece's loop, which is the stretch the page loops (src/sound/player.ts: loopStart, loopEnd).
  if ((row.kind === "music" || shipped) && piece && typeof piece.file === "string") {
    const loopCut = shipped && row.loop && piece.loop && typeof piece.loop.start === "number" && typeof piece.loop.end === "number" && piece.loop.end > piece.loop.start && piece.loop.start >= 0 ? { start: piece.loop.start, end: piece.loop.end } : null;
    for (const set of [manifest.sets?.first, manifest.sets?.second]) {
      const file = set && typeof set.dir === "string" && typeof set.ext === "string" ? inside(base, join("public", "audio", set.dir, `${piece.file}.${set.ext}`)) : null;
      if (file) list.push({ ...whole_(file, "the list's shipped file"), listed, ...(shipped ? { everyRow: true, loopCut } : {}) });
    }
  }
  // Only the two listed encodings qualify. A retained cut can belong to a rejected take.
  // Do not blacklist a whole id by notShipped: a different take of it may ship.
  if (shipped) return list;
  if (file) {
    const fact = manifest.facts?.get(piece.id) ?? null;
    const cut = fact?.cut && typeof fact.cut.start === "number" && typeof fact.cut.end === "number" && fact.cut.end > fact.cut.start && fact.cut.start >= 0 ? { start: fact.cut.start, end: fact.cut.end } : null;
    const loop = piece.loop && typeof piece.loop.start === "number" && typeof piece.loop.end === "number" && piece.loop.end > piece.loop.start ? piece.loop.end - piece.loop.start : null;
    list.push({
      file, by: "the list's source",
      piece: { seconds: typeof piece.seconds === "number" && piece.seconds > 0 ? piece.seconds : null, loopSeconds: loop },
      cut, gainDb: typeof fact?.gainDb === "number" ? fact.gainDb : 0, seconds: typeof fact?.seconds === "number" && fact.seconds > 0 && !fact.loop ? fact.seconds : null,
      listed,
    });
  }
  if (row.kind === "line" && !file) list.push(whole_(join(base, "audio", "voice", "cuts", `${row.id}.wav`), "audio/voice/cuts"));
  if (row.kind === "music" && !file) {
    const m = [...(cfg.music?.radio ?? []), ...(cfg.music?.tape ? [cfg.music.tape] : [])].find((x) => x.id === row.id);
    if (m) list.push(whole_(join(base, cfg.music.sourceDir, m.file), "music in the config"));
  }
  return list;
};

/**
 * The road a source takes, by its own length in seconds: "a" it is the piece's own cut and is played whole;
 * "b" the list's record says what of it is the piece; "whole" nothing is known of it but its file. Pure.
 */
export const roadOf = (c, lengthSeconds) => {
  if (c.by === "the list's shipped file" && c.everyRow) return { road: "shipped", why: `the file the page fetches: the list's shipped file, in the first of the list's sets that has it; ${c.loopCut ? `its stretch ${c.loopCut.start} to ${c.loopCut.end} s, the piece's loop on the list, which the page loops` : "played whole"}` };
  if (c.by === "the list's shipped file") return { road: "whole", why: "the file the game loads: the list's shipped file, in the first of the list's sets that has it; played whole" };
  if (c.by !== "the list's source") return { road: "whole", why: `named by ${c.by}; played whole` };
  const near = (want) => want !== null && Math.abs(lengthSeconds - want) <= OWN_CUT_WITHIN_SECONDS;
  const ownLength = near(c.piece?.seconds ?? null) || near(c.piece?.loopSeconds ?? null);
  const inCuts = c.file.split(/[\\/]/).slice(0, -1).includes("cuts");
  if (ownLength && inCuts) return { road: "a", why: "the source is the piece's own cut (in a folder named cuts, its length the piece's within 0.03 s); played whole, no gain and no fade added" };
  const what = [c.cut ? `its stretch ${c.cut.start} to ${c.cut.end} s` : c.seconds !== null && c.seconds < lengthSeconds - 1e-6 ? `its first ${c.seconds} s` : "the whole of it", c.gainDb ? `turned by ${c.gainDb} dB` : "not turned up or down"].join(", ");
  return { road: "b", why: `the source is ${!inCuts ? "not in a folder named cuts" : "not of the piece's length"}; by the list's record: ${what}` };
};

/** Why a row has no file, in words for the record. */
export const whyNot = (row, { manifest = null, shipped = false } = {}) => {
  if (shipped) {
    if (!manifest) return "the shipped sound list is missing or unreadable";
    if (!manifest.items?.[row.id]) return "no shipped item for this row";
    return "no shipped encoding available for this piece in either set";
  }
  if (row.kind === "music") return "no file of this music is there";
  const item = manifest?.items?.[row.id];
  if (row.kind === "line") return item ? "the list's source of this line is not there" : "the list of what ships does not hold this line, and audio/voice/cuts has no cut of it";
  if (!manifest) return "there is no list of what ships (public/audio/manifest.json)";
  if (!item) return "the list of what ships does not hold this sound";
  if (!(item.pieces ?? []).some((p) => p?.index === row.take)) return `the list holds ${(item.pieces ?? []).length} piece(s) of this sound and none with index ${row.take}`;
  return "the list's source of this piece is not there";
};

/** The stretch of a decoded source that is the piece, turned as it was to ship, faded at an edge that is not the file's own. */
export const pieceOf = (samples, { cut = null, gainDb = 0, seconds = null } = {}) => {
  let from = 0, to = samples.length;
  if (cut) {
    from = Math.min(samples.length, Math.round(cut.start * RATE));
    to = Math.min(samples.length, Math.round(cut.end * RATE));
  } else if (seconds !== null) to = Math.min(samples.length, Math.round(seconds * RATE));
  if (from === 0 && to === samples.length && gainDb === 0) return samples;
  const y = samples.slice(from, to);
  const g = 10 ** (gainDb / 20);
  if (g !== 1) for (let i = 0; i < y.length; i++) y[i] *= g;
  const a = from > 0 ? Math.min(Math.round(CUT_FADE.in * RATE), y.length >> 1) : 0;
  const b = to < samples.length ? Math.min(Math.round(CUT_FADE.out * RATE), y.length >> 1) : 0;
  for (let i = 0; i < a; i++) y[i] *= i / a;
  for (let i = 0; i < b; i++) y[y.length - 1 - i] *= i / b;
  return y;
};

/** Where the player's head is at a tick: the take's head when it has one, else the seat. */
export const listenerOf = (take, cfg, withPose = false) => {
  const head = take.tracks?.head;
  if (head && head.width >= 3) return (tick) => { const i = Math.min(Math.max(tick, 0), take.ticks) * head.width; return [head.rows[i], head.rows[i + 1], head.rows[i + 2]]; };
  // A take of the game keeps world.hands each tick it changed: [tick, hands], and hands.head.p is the head.
  const slices = (take.slices?.hands ?? []).filter((s) => Array.isArray(s?.[1]?.head?.p));
  if (slices.length) {
    return (tick) => {
      let lo = 0, hi = slices.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (slices[mid][0] <= tick) lo = mid;
        else hi = mid - 1;
      }
      const pose = slices[lo][1].head;
      return withPose && take.format === "vr-poker-world-take" ? pose : pose.p.slice(0, 3);
    };
  }
  const seat = [0, cfg.seat.eyeHeightM, cfg.seat.tableDiameterM / 2 + 0.3];
  return () => seat;
};

// Sal's one-shot has no thing ID in the log. As in player.ts, bind only
// at the recorded serve edge. Never substitute a later order or predict
// a position while the table hasn't made the thing yet.
const deliveryTrack = (take, row, valid) => {
  const edge = row.tick + 1;
  if (row.source !== "Sal" || row.kind !== "sound" || row.key !== null || row.loop || !valid(row.at)
      || !Number.isSafeInteger(take.startTick) || edge < 0 || edge > take.ticks) return null;
  // Changed slices use local ticks. Seek once per stream, then advance
  // through every intermediate state even on a deferred start.
  const cursor = (rows) => {
    let lo = 0, hi = rows?.length ?? 0;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (rows[mid][0] <= edge) lo = mid + 1;
      else hi = mid;
    }
    return (tick) => {
      while (rows?.[lo]?.[0] <= tick) lo++;
      return rows?.[lo - 1]?.[1];
    };
  };
  const shop = cursor(take.slices.shop), game = cursor(take.slices.game);
  const serve = shop(edge)?.serve, since = take.startTick + edge;
  if (serve?.phase !== "sliding" || serve.since !== since || !serve.uid || !serve.item
      || game(edge)?.over || game(edge)?.view?.nightOver) return null;
  const { uid, item } = serve, things = cursor(take.slices.things);
  let last = row.at, t = edge, done = false;
  return {
    at(tick) {
      while (!done && t < tick) {
        t++;
        const state = shop(t), s = state?.serve, now = take.startTick + t;
        const active = s?.phase === "sliding" && s.uid === uid && s.item === item && s.since === since;
        // The receipt precedes the last pose by one tick.
        const arriving = !s && state?.bought?.some(b => b.uid === uid && b.item === item &&
          (b.tick === now || b.tick === now - 1));
        const obj = things(t)?.list?.find(o => o.id === uid);
        if ((!active && !arriving) || game(t)?.over || game(t)?.view?.nightOver ||
            !obj || obj.data?.bought !== uid || obj.data.item !== item || obj.data.pathT0 !== since ||
            obj.heldBy !== null || obj.where === "away" || !valid(obj.p)) {
          done = true;
        } else if (obj.data.path === true) last = obj.p;
        else {
          if (arriving && obj.where === "table") last = obj.p;
          done = true;
        }
      }
      return last;
    },
  };
};

const { BRUSH, brushSide, brushContact } = await fromSrc("sound", "brush.ts");

// Hand snapshots are post-step: the play at local i first exists in state i+1.
// A missing change means the same wrist (rest), not a straight line to the
// next sample. Keep only this stroke's prefix so reverse seeks cannot see ahead.
const brushTrack = (take, row, cfg) => {
  const side = brushSide(row), hands = take.slices.hands, hz = take.clock?.tickHz;
  const { ticks, startTick } = take;
  if (!side || take.version !== 1 || take.mode !== "capture" ||
      !Number.isSafeInteger(startTick) || startTick < 0 || !Number.isSafeInteger(ticks) ||
      !Number.isSafeInteger(row.tick) || row.tick < 0 || row.tick >= ticks ||
      hz !== cfg.clock.tickHz || !Array.isArray(hands) || hands[0]?.[0] !== 0) return null;
  const absolute = startTick + row.tick;
  if (!Number.isSafeInteger(absolute) || !Array.isArray(take.sound)) return null;
  let play;
  for (const event of take.sound) {
    if (event?.tick > absolute) break;
    if (event?.tick !== absolute || event.id !== row.id || event.source !== row.source) continue;
    if (play || brushSide(event) !== side || event.take !== row.take ||
        event.at.some((x,i) => x !== row.at[i])) return null;
    play = event;
  }
  if (!play) return null;
  let prev = -1, index = 0;
  for (const pair of hands) {
    if (!Array.isArray(pair) || pair.length !== 2 || !Number.isSafeInteger(pair[0]) ||
        pair[0] <= prev || pair[0] > ticks) return null;
    prev = pair[0];
  }
  const read = i => {
    while (index + 1 < hands.length && hands[index + 1][0] <= i + 1) index++;
    return hands[index][1];
  };
  let contact = brushContact(read(row.tick), side, row.tick, cfg.seat, hz);
  if (!contact || contact.at.some((x,i) => x !== row.at[i])) return null;
  const path = [row.at];
  const limit = Math.min(ticks - row.tick, Math.round(BRUSH.againSeconds * hz));
  return {
    at(t, endTick) {
      const n = Math.min(t, (endTick ?? ticks) - 1) - row.tick;
      if (!Number.isSafeInteger(n) || n <= 0) return row.at;
      while (contact && path.length <= n && path.length < limit) {
        const i = row.tick + path.length;
        contact = brushContact(read(i), side, i, cfg.seat, hz, contact);
        if (contact) path.push(contact.at);
      }
      return path[Math.min(n, path.length - 1)];
    },
  };
};

const { motorPlay, motorPlace } = await fromSrc("sound", "clipper.ts");
const { placeOf } = await fromSrc("sound", "places.ts");
const cuttingMan = (name) => name === "Sal" || name === "Vince" || name === "Donnie";

// Only the slice keys and soundLogOf's ticks are local. Shop records and
// receipts retain night ticks. Seek changed-only streams independently.
const clipperTrack = (take, row, cfg) => {
  const { startTick, ticks, slices } = take;
  const cutting = row.id === "clip.cut";
  const since = startTick + row.tick;
  if (!Number.isSafeInteger(startTick) || startTick < 0 ||
      !Number.isSafeInteger(row.tick) || !Number.isSafeInteger(since) || since < 0 ||
      !Number.isSafeInteger(ticks) || row.tick >= ticks) return null;
  const first = Math.max(0, row.tick + 1);
  const reader = (rows) => {
    if (!Array.isArray(rows) || rows[0]?.[0] !== 0) return null;
    let index = 0, previous = -1;
    for (const pair of rows) {
      if (!Array.isArray(pair) || pair.length !== 2 || !Number.isSafeInteger(pair[0]) ||
          pair[0] <= previous || pair[0] > ticks) return null;
      previous = pair[0];
    }
    return (t) => {
      while (index + 1 < rows.length && rows[index + 1][0] <= t) index++;
      return rows[index][1];
    };
  };
  const shop = reader(slices.shop);
  if (!shop) return null;
  const things = reader(slices.things);
  if (!things) return null;
  const hands = cutting && reader(slices.hands);
  // Apply the motor's receipt and physical ownership checks to the cutting
  // tool, not to the (possibly different) tool supplying the motor sound.
  const seat = (i, state) => {
    const cut = state?.clipperCut;
    if (cut?.since !== since || !cuttingMan(cut.man)) return null;
    const held = things(i), grips = hands(i);
    if (!motorPlace(since, startTick + i, { bought: state.bought, clipperMotor: cut }, held)) return null;
    const side = held.list.find(t => t?.id === cut.thing).heldBy;
    if (grips?.[side]?.holds !== cut.thing ||
        grips[side === "left" ? "right" : "left"]?.holds === cut.thing) return null;
    return placeOf("seat:" + cut.man, { hands: grips, shop: state, things: held }, cfg);
  };
  const initial = shop(first);
  if (cutting) {
    // A play carried in from before the take may already have changed hands.
    const origin = placeOf("seat:" + row.source, {}, cfg);
    if (!origin || !origin.every((x, i) => x === row.at[i]) || !hands || !seat(first, initial) ||
        (row.tick >= 0 && initial.clipperCut.man !== row.source)) return null;
  } else if (initial?.clipperMotor?.since !== since) return null;
  let last = row.at, through = first - 1, closed = false;
  return {
    // No set is part of this protocol. Never bind to a source from a stray row.
    set() { closed = true; },
    at(t, endTick) {
      const until = Math.min(t, ticks, endTick === null ? ticks : endTick - 1);
      while (!closed && through < until) {
        const i = ++through, state = shop(i);
        if (cutting) {
          const at = seat(i, state);
          if (!at) closed = true;
          else last = at;
        } else if (state?.clipperMotor?.since !== since) closed = true;
        else last = motorPlace(since, startTick + i, state, things(i)) ?? last;
      }
      return last;
    },
  };
};

const { bindFlight } = await fromSrc("sound", "flight.ts");
const rocketTrack = (take, row) => {
  const { startTick, ticks, slices, clock } = take;
  if (!Number.isSafeInteger(startTick) || startTick < 0 || !Number.isSafeInteger(row.tick) ||
      !Number.isSafeInteger(ticks) || row.tick >= ticks) return null;
  const first = Math.max(0, row.tick + 1);
  const cursor = (rows) => {
    if (!Array.isArray(rows) || rows[0]?.[0] !== 0) return null;
    let i = 0, prev = -1;
    for (const pair of rows) {
      if (!Array.isArray(pair) || pair.length !== 2 || !Number.isSafeInteger(pair[0]) ||
          pair[0] <= prev || pair[0] > ticks) return null;
      prev = pair[0];
    }
    return (t) => {
      while (i + 1 < rows.length && rows[i+1][0] <= t) i++;
      return rows[i][1];
    };
  };
  const shop = cursor(slices.shop), things = cursor(slices.things);
  if (!shop || !things) return null;
  const fly = bindFlight({...row, tick:startTick+row.tick}, clock?.tickHz, startTick+first, shop(first), things(first));
  if (!fly) return null;
  let last = row.at, next = first, done = false;
  return {
    // Visit intervening states even on a seek: no rejoining after a missing
    // or replaced record. Never consult a future slice on the onset tick.
    at(t) {
      while (!done && next <= Math.min(t,ticks)) {
        const p = fly(startTick+next, shop(next));
        if (p) last = p;
        else done = true;
        next++;
      }
      return last;
    },
  };
};

const { speakerOfLine, finiteMouth } = await fromSrc("sound", "line-mouth.ts");
const { emberPlay } = await fromSrc("sound", "ember.ts");
const { TAKE_SLICES, worldAt } = await fromSrc("capture", "worldtake.ts");
const drawnHead = {
  Sal: (await fromSrc("scenes", "sal", "built", "headdrawn.ts")).headDrawnAt,
  Vince: (await fromSrc("scenes", "vince", "built", "headdrawn.ts")).headDrawnAt,
  Donnie: (await fromSrc("scenes", "donnie", "built", "headdrawn.ts")).headDrawnAt,
};

// Check the changed-only indexes once, on demand. A log alone is still a
// valid mix, just not evidence for reconstructing a drawn speaker.
const lineHistory = (take, cfg) => {
  const { startTick, ticks, soundCount, sound } = take;
  if (take.version !== 1 || take.mode !== "capture" || !Number.isSafeInteger(take.seed) ||
      !Number.isSafeInteger(startTick) || startTick < 0 || !Number.isSafeInteger(ticks) || ticks < 1 ||
      !Number.isSafeInteger(startTick + ticks) || !Array.isArray(sound) ||
      !(take.clock?.tickHz > 0) || take.clock.tickHz !== cfg.clock?.tickHz) return false;
  const indexed = (pairs, valid) => {
    if (!Array.isArray(pairs) || pairs[0]?.[0] !== 0) return false;
    let previous = -1;
    for (const pair of pairs) {
      if (!Array.isArray(pair) || pair.length !== 2 || !Number.isSafeInteger(pair[0]) ||
          pair[0] <= previous || pair[0] > ticks || !valid(pair[1])) return false;
      previous = pair[0];
    }
    return true;
  };
  let count = -1;
  const prefix = (n) => {
    if (!Number.isSafeInteger(n) || n <= count || n > sound.length) return false;
    count = n;
    return true;
  };
  const slice = (s) => s !== null && typeof s === "object" && !Array.isArray(s);
  return indexed(soundCount, prefix) && count === sound.length && TAKE_SLICES.every(s => indexed(take.slices[s], slice));
};

const lineTrack = (take, cfg, row, man, ember = null) => {
  const { startTick, ticks, soundCount, sound } = take;
  if (!Number.isSafeInteger(row.tick) || row.tick < -startTick || row.tick >= ticks) return null;
  // A play written at T first belongs to state T+1. Look in that increment
  // of the original log, not the mix's order (reachSound can omit rows).
  const first = Math.max(0, row.tick + 1);
  let lo = 0, hi = soundCount.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (soundCount[mid][0] < first) lo = mid + 1;
    else hi = mid;
  }
  if (soundCount[lo]?.[0] !== first) return null;
  let found = false;
  for (let i = lo ? soundCount[lo - 1][1] : 0; i < soundCount[lo][1]; i++) {
    const original = sound[i];
    if (original?.tick === startTick + row.tick && original.id === row.id && original.take === row.take &&
        (ember ? emberPlay(original) : speakerOfLine(original) === man) &&
        original.at.every((x, j) => x === row.at[j])) {
      found = true;
      break;
    }
  }
  if (!found) return null;
  let explicit = null, cachedTick = -1, cached = row.at;
  return {
    set(change) {
      if (finiteMouth(change.at)) explicit = change;
    },
    at(t, endTick) {
      if (explicit && t >= explicit.tick) return explicit.at;
      // voicesOf owns stops and replacements; freeze their fades at the
      // final pre-cut pose. Natural file tails can outlast talk.speaking.
      const state = Math.min(t + 1, ticks, endTick ?? ticks);
      if (state <= 0 || state <= row.tick || !Number.isSafeInteger(state)) return row.at;
      if (cachedTick === state) return cached;
      cachedTick = state;
      cached = row.at;
      try {
        // headDrawn is not serialized. Rebuild with the entire world and
        // its original sound prefix (the face player reads both).
        const w = worldAt(take, state);
        if (!w.men?.[man] || !Array.isArray(w.talk?.speaking)) return cached;
        const p = ember ? ember(w) : drawnHead[man](w, w.tick, cfg).mouth;
        if (finiteMouth(p)) cached = p;
      } catch {
        // A partial pose must not discard the audio or borrow a future pose.
      }
      return cached;
    },
  };
};

// Each burning loop or cassette speaker names its own thing, never a hand or the newest purchase.
// worldtake's slices are already local, like soundLogOf's
// retimed rows. Keep one cursor per play; two uses of a key never share a place.
export const sourceTrackOf = (take, cfg = null) => {
  const slices = take.slices?.things;
  if (take.format !== "vr-poker-world-take" || !Array.isArray(slices) || !slices.length) return null;
  const thingId = (name) => typeof name === "string" && name.startsWith("thing:") ? name.slice(6) : "";
  const valid = (p) => Array.isArray(p) && p.length === 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
  let history, ember;
  return (row) => {
    if (emberPlay(row)) {
      cfg ??= config();
      history ??= lineHistory(take, cfg);
      if (!history) return null;
      ember ??= emberReader(take, cfg, worldAt, emberPlay, readManifest);
      return lineTrack(take, cfg, row, "Sal", ember);
    }
    if (row.kind === "line") {
      const man = speakerOfLine(row);
      if (!man) return null;
      cfg ??= config();
      history ??= lineHistory(take, cfg);
      return history ? lineTrack(take, cfg, row, man) : null;
    }
    if (row.id === "shop.slide") return deliveryTrack(take, row, valid);
    if (row.id === "felt.brush") return brushTrack(take, row, cfg ??= config());
    if (row.id === "clip.buzz") return motorPlay(row) ? clipperTrack(take, row) : null;
    if (row.id === "clip.cut") {
      if (row.key !== row.id || row.kind !== "sound" || row.action !== "play" ||
          row.loop !== true || !cuttingMan(row.source) || !valid(row.at)) return null;
      return clipperTrack(take, row, cfg ??= config());
    }
    if (row.id === "rocket.launch" || row.id === "rocket.skitter") return rocketTrack(take, row);
    // Only the two rows of physical Play. isTape is a level rule and
    // deliberately includes other sounds, such as the hand on the keys.
    const deck = (row.key === "boombox.tape" && row.id === "tape.donnie" && row.kind === "music" && row.loop === false)
      || (row.key === "boombox.hiss" && row.id === "tape.hiss" && row.kind === "sound" && row.loop === true);
    const flare = row.id === "flare.burn";
    const blast = row.id === "ext.blast";
    const mist = row.id === "spray.stream";
    const flow = blast || mist || row.id === "pour.stream";
    if (!deck && ((!flow && !flare && row.id !== "lighter.flame") || row.key !== row.id || row.kind !== "sound" || !row.loop)) return null;
    if (flow && (row.loop !== true || row.action !== "play")) return null;
    let id = thingId(row.source), last = row.at;
    if (!id || !valid(last)) return null;
    const bought = (uid) => /^bought\.[1-9]\d*$/.test(uid);
    if ((deck || blast || mist) && !bought(id)) return null;
    // Seek to the first audible tick, then visit changed slices in order.
    const first = Math.max(0, row.tick);
    let lo = 0, hi = slices.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (slices[mid][0] < first) lo = mid + 1;
      else hi = mid;
    }
    let index = lo - 1, deckIndex = -2, boundAt = row.tick;
    return {
      set(change) {
        // A different deck or spray can starts a new play, never a SET on this one.
        if (deck || mist) return;
        if (change.source !== null) id = thingId(change.source);
        if (valid(change.at)) last = change.at;
        if (flow && change.source !== null) {
          // A set transfers the existing loop. The new pose first appears in
          // the world after this tick; use the row itself at the handoff.
          boundAt = change.tick;
          if (change.action !== "set" || change.id !== row.id || change.key !== row.key ||
              change.kind !== "sound" || change.loop !== true || (blast && !bought(id))) id = "";
        }
      },
      at(tick, endTick) {
        // Keep the ignition row's own position. Freeze the offline tail at
        // the last active position, even if the same item is picked up again.
        if (!id || tick <= boundAt || (endTick !== null && tick >= endTick)) return last;
        while (index + 1 < slices.length && slices[index + 1][0] <= tick) index++;
        const list = slices[index]?.[1]?.list;
        if (flow) {
          // The log owns the loop through a brief pause in pouring. Do not
          // infer another owner from grip, flow, order or proximity.
          if (!Array.isArray(list)) return last;
          let owner;
          for (const t of list) {
            if (t?.id !== id) continue;
            if (owner || t.where === "away" || !valid(t.p)) return last;
            if (mist) {
              if (t.kind !== "hairspray" || t.owner !== "You" || t.data?.bought !== id || t.data.item !== "hairspray" ||
                  t.data.broken || t.where !== "hand" || (t.heldBy !== "left" && t.heldBy !== "right")) return last;
            } else if (blast ? t.kind !== "extinguisher" || t.data?.bought !== id || t.data.broken
              : t.kind !== "whiskey_bottle" && t.kind !== "beer_bottle") return last;
            owner = t;
          }
          if (owner) last = owner.p;
          return last;
        }
        if (deck) {
          // Match shop/engine.ts canUseDeck. On an ambiguous or missing
          // receipt keep the last good position, even if another deck is held.
          if (!Array.isArray(list) || index === deckIndex) return last;
          deckIndex = index;
          let box;
          for (const t of list) {
            if (t?.id !== id || t.where === "away") continue;
            if (box || t.kind !== "boombox" || t.data?.bought !== id || t.data.broken || !valid(t.p)) return last;
            box = t;
          }
          if (box) last = box.p;
          return last;
        }
        const item = Array.isArray(list) && list.find((t) => t?.id === id);
        // A flare keeps burning after release until it goes out or leaves
        // the room (shop/engine.ts). A lighter must still be in a hand.
        if (item && valid(item.p)) {
          if (flare ? item.kind === "flare" && item.where !== "away"
            : item.kind === "lighter" && (item.heldBy === "left" || item.heldBy === "right")) last = item.p;
        }
        return last;
      },
    };
  };
};

/**
 * The sound log of a take, counted from the take's first tick. A phase0 take (`vr-poker-take`) keeps it as
 * `events`. A take of the game (`vr-poker-world-take`) keeps every sound row of the night so far as `sound`,
 * by the night's tick, and starts at `startTick`: a row before that gets a tick under 0, and what is left of
 * its sound when the take begins is heard.
 */
export const soundLogOf = (take) => {
  if (!take || !take.clock || !Number.isInteger(take.ticks)) throw new Error("Not a take this command can read.");
  if (take.format === "vr-poker-take") return take.events ?? [];
  if (take.format === "vr-poker-world-take") return reachSound(take).map((r) => ({ ...r, tick: r.tick - (take.startTick ?? 0) }));
  throw new Error(`Not a take this command can read: its format is ${take.format}.`);
};

/**
 * The tape over the radio (the lead's B107; the mixer follows the page, M40). The live player plays music from
 * a thing (Donnie's tape in the boombox) TUNING.tapeAboveRadioDb over the radio's level: liveLevelOf of
 * src/sound/player.ts. `isTape` is that file's own rule, word for word; the number is read from the page's own
 * table (src/sound/tuning.ts, through tsx), never written in tools/. tests/tools.places.test.ts holds this
 * against liveLevelOf itself.
 */
export const isTape = (row) => row.id.startsWith("tape.") || (row.source != null && row.source !== "radio" && String(row.source).startsWith("thing:"));
/**
 * The band of the one small speaker a row comes out of, or null. The mixer follows the game (Decision B173, the
 * lead, Dec 2, 2026, 10:45 AM MT): a band only where the game's `bandOf` (src/sound/player.ts) gives one. That is
 * a row on the radio's bus: the music, `bed.radio_static` and `tape.hiss`. Among them the tape's rows (`isTape`,
 * above: an id `tape.*`, or a piece played from a thing, which the log's `source` tells) go through
 * TUNING.tapeBandHz and the others through TUNING.radioBandHz. `tape.buttons` and `tape.load` are a hand on the
 * machine, in the room, through no speaker: no band. A line is a voice and has none. The numbers are the live player's own (src/sound/tuning.ts,
 * read through tsx), never copied here. Held to the game's own function, row by row and source by source, by
 * tests/tools.mix.test.ts, and for the list by tests/sound.band.test.ts.
 */
export const speakerBand = (row) => (row.kind !== "line" && (row.kind === "music" || row.id === "bed.radio_static" || row.id === "tape.hiss") ? (isTape(row) ? SOUND_TUNING.tapeBandHz : SOUND_TUNING.radioBandHz) : null);

/** What a row is played over its class's level, in dB: the tape over the radio, 0 for every other row. */
export const tapeAboveRadioDbOf = (row, cls) => {
  if (cls !== "radio" || !isTape(row)) return 0;
  if (!Number.isFinite(SOUND_TUNING.tapeAboveRadioDb)) throw new Error("The tape's level over the radio is TUNING.tapeAboveRadioDb of src/sound/tuning.ts. It is never a number of tools/.");
  return SOUND_TUNING.tapeAboveRadioDb;
};

// The room (the manager's call M36, kit/addenda/010). The game's own room is src/sound/room.ts. Once that file
// gives `roomEars` the mix takes the room from it: two ears, fed before the place and before the fall with
// distance, added at 1, with no send. The mixer's older room (one channel for both ears, fed at a send of the
// game's tuning) went out after join 30, with the send itself: without the game's ears there is no room, and
// a mix that asks for one throws. Every record says where the room came from (`room.by`).
const liveRoomFile = join(root, "src", "sound", "room.ts");
const liveRoom = existsSync(liveRoomFile) ? await fromSrc("sound", "room.ts") : null;
/** True once the game gives the room of M36. */
export const LIVE_ROOM = typeof liveRoom?.roomEars === "function";
export const ROOM_BY = LIVE_ROOM ? `roomEars${typeof liveRoom.roomFold === "function" ? " and roomFold" : ""} of src/sound/room.ts (the game's own, read through tsx)` : "no room: src/sound/room.ts gives no roomEars";
const tailBelowDry = (mix) => {
  if (!Number.isFinite(mix.roomTailBelowDryDb)) throw new Error("The room needs mix.roomTailBelowDryDb of config/showcase.json. It is never a number of tools/.");
  return mix.roomTailBelowDryDb;
};
const earsBy = new Map();
/** What renderMix needs for the room: M36's two ears and the fold, the game's own. It throws where the game gives none. */
export const roomArgsOf = (mix) => {
  if (!LIVE_ROOM) throw new Error("src/sound/room.ts gives no roomEars: the mix has no room of its own to stand in.");
  const key = `${mix.roomReverbSeconds}|${tailBelowDry(mix)}`;
  if (!earsBy.has(key)) earsBy.set(key, liveRoom.roomEars(mix.roomReverbSeconds, RATE, tailBelowDry(mix)));
  return { room: { ears: earsBy.get(key), fold: typeof liveRoom.roomFold === "function" ? liveRoom.roomFold : foldOf } };
};

/**
 * The room as this mix builds it, in one number for the record: a test click through the room, the energy of
 * the tail against the energy of the dry click, in decibels. With M36's room the click, the measure and the
 * ears are the game's own (ROOM_CLICK, roomTailOverDryDb and roomEars of src/sound/room.ts) and the number is
 * held against mix.roomTailBelowDryDb within mix.roomTailToleranceDb.
 */
export const roomOf = (mix) => {
  const { ears } = roomArgsOf(mix).room;
  const tail = Number(liveRoom.roomTailOverDryDb(ears, mix.roomReverbSeconds, RATE).toFixed(2));
  const asked = -tailBelowDry(mix);
  const tolerance = mix.roomTailToleranceDb;
  return {
    by: ROOM_BY, seconds: mix.roomReverbSeconds, ears: 2, earSamples: ears.left.length, click: liveRoom.ROOM_CLICK ?? null,
    tailOverDryDb: tail, askedDb: asked, toleranceDb: tolerance ?? null, holds: Number.isFinite(tolerance) ? Math.abs(tail - asked) <= tolerance : null,
    feed: "each sound before its place and before its fall with distance (kit/addenda/010, section 3.6); the ears are added at 1, with no send",
    how: "MEASURED by roomTailOverDryDb of src/sound/room.ts: one test click and the room's answer to it over the same samples; 10 log10 of the two ears' energy together over the dry click's energy",
  };
};

/**
 * A placed test click through the mixer's own room, in numbers (M36; the two-players test asks this). The click
 * is the game's own (roomClick of src/sound/room.ts), played as one voice at gain 1; `at` and `listener` are
 * [x, y, z] in metres, `at: null` is a click with no place. The fold is the mixer's own (foldOf), never the
 * game's roomFold, so this is a second measurement beside the game's.
 * Returns { click, at, listener, dryDb: { left, right }, tailDb: { left, right }, tailOverDryDb, how }:
 * dryDb is 10 log10 of the sum of squares of each ear with the room off; tailDb the same of (room on) less
 * (room off), sample by sample; tailOverDryDb is the two tails' energy together over the energy of the click's
 * own samples before its place. Null where src/sound/room.ts gives no roomEars.
 */
export const mixerRoomOf = ({ mix = config().mix, at: where = null, listener = [0, 0, 0], tickHz = config().clock.tickHz, noPlace = "middle" } = {}) => {
  if (!LIVE_ROOM || typeof liveRoom.roomClick !== "function") return null;
  const click = Float32Array.from(liveRoom.roomClick(RATE));
  // Silence before and after the click, so that the mixer's short fades at a sound's two ends fall on silence.
  const lead = Math.round(0.02 * RATE);
  const seconds = 0.04 + click.length / RATE + 2 * mix.roomReverbSeconds;
  const ticks = Math.ceil(seconds * tickHz);
  const file = new Float32Array(Math.round((ticks / tickHz) * RATE));
  file.set(click, lead);
  const row = { tick: 0, id: "room.click", kind: "line", key: "line:room.click", ...(where ? { at: where } : {}) };
  const base = { events: [row], ticks, tickHz, mix, load: () => file, listener: () => listener, referenceDistanceM, fallsWithDistance, gainOf: () => 0, noPlace };
  const off = renderMix({ ...base, reverb: false, ...leastFadeArgs() });
  const on = renderMix({ ...base, room: { ears: roomArgsOf(mix).room.ears, fold: foldOf }, ...leastFadeArgs() });
  const energy = (f) => { let e = 0; for (let n = 0; n < file.length; n++) e += f(n) ** 2; return e; };
  const db = (e) => Number((10 * Math.log10(e)).toFixed(2));
  const dry = { left: energy((n) => off.left[n] / off.programGain), right: energy((n) => off.right[n] / off.programGain) };
  const tail = { left: energy((n) => on.left[n] / on.programGain - off.left[n] / off.programGain), right: energy((n) => on.right[n] / on.programGain - off.right[n] / off.programGain) };
  return {
    click: liveRoom.ROOM_CLICK ?? null, at: where, listener,
    dryDb: { left: db(dry.left), right: db(dry.right) }, tailDb: { left: db(tail.left), right: db(tail.right) },
    tailOverDryDb: db((tail.left + tail.right) / energy((n) => file[n])),
    how: "MEASURED by the mixer's own fold: the click as one voice at gain 1, mixed with the room off and on; the tail is the one less the other, sample by sample; 10 log10 of sums of squares",
  };
};

/** What a mix was mixed from, for its record (the lead's B2933 (3)): his road "b" is `shipped`, his road "a" is `source`. */
export const MIXED_FROM = { shipped: "the shipped files", source: "the source files" };

/**
 * The mixer's input for a row: the first of its candidates that is there, decoded, and the road it took.
 * Returns { samples, source, file, by, road: { road, why }, c } or null when the row has no file. `decoded` is a
 * map of files already decoded, for a caller that loads many rows.
 */
export const mixerInputOf = (row, cfg, { base = root, sounds = null, manifest = readManifest(base), shipped = false, decoded = null } = {}) => {
  const c = candidates(row, cfg, { sounds, base, manifest, shipped }).find((x) => existsSync(x.file));
  if (!c) return null;
  if (decoded && !decoded.has(c.file)) decoded.set(c.file, decode(c.file));
  const source = decoded ? decoded.get(c.file) : decode(c.file);
  const road = roadOf(c, source.length / RATE);
  const loopOf = (x, cut) => x.slice(Math.min(x.length, Math.round(cut.start * RATE)), Math.min(x.length, Math.round(cut.end * RATE)));
  const samples = road.road === "b" ? pieceOf(source, c) : road.road === "shipped" && c.loopCut ? loopOf(source, c.loopCut) : source;
  return { samples, source, file: c.file, by: c.by, road, c };
};

/**
 * The gain the mix would play a row at, without mixing anything (M31: the test that the live player and the
 * mix agree asks this). `row` is a row of the sound log; the list is public/audio/manifest.json under `base`.
 * Returns { class, gainDb, lufs, peakDb, lufsFrom, peakFrom, heldByItsPeakDb, file, rule }: the loudness and
 * the peak are the list's where it has them ("listed"), else measured on the source as the mix loads it
 * ("measured, not listed"). gainDb is null, with `why`, for a row that has no file.
 */
export const mixerGainOf = (row, cfg, { base = root, sounds = null, manifest = readManifest(base), bedIds = bedIdsOf(base), shipped = false } = {}) => {
  const r = plainRow(row);
  const cls = classOf(r, bedIds);
  const c = candidates(r, cfg, { sounds, base, manifest, shipped }).find((x) => existsSync(x.file));
  if (!c) return { class: cls, gainDb: null, why: whyNot(r, { manifest, shipped }), rule: RULE };
  let samples = null;
  const samplesOf = () => {
    if (!samples) samples = mixerInputOf(r, cfg, { sounds, base, manifest, shipped }).samples;
    return samples;
  };
  const band = speakerBand(r);
  const l = levelOf(cls, c.listed ?? null, samplesOf, cfg.mix, gainDbOf, band ? { band, id: r.id } : null);
  const num = (v) => (Number.isFinite(v) ? Number(v.toFixed(2)) : null);
  return { class: cls, gainDb: num(l.gainDbExact), lufs: num(l.fileLufs), peakDb: num(l.filePeakDb), from: l.lufsFrom, lufsFrom: l.lufsFrom, peakFrom: l.peakFrom, heldByItsPeakDb: num(l.heldDb), ...(l.band ? { band: l.band, beforeBandLufs: num(l.beforeBandLufs) } : {}), file: shown(c.file), rule: RULE };
};

/** How many of a mix's sounds took each road, from its `used`. */
export const roadsOf = (used) => Object.values(used).reduce((a, u) => ({ ...a, [u.road]: (a[u.road] ?? 0) + 1 }), {});

/**
 * Mixes a take, or a stretch of it. Returns the samples and everything measured. `shipped`: every row is read
 * from the list's shipped file (what the page plays; the lead's B2933 (3)), and `mixedFrom` says so.
 */
export const mixTake = (take, cfg, { sounds = null, base = root, fromTick = 0, ticks = null, reverb = true, duck = true, tape = true, shipped = false } = {}) => {
  // `tape`: the tape plays over the radio's level, as on the page (B107). The radio sampler hands false: it is
  // made as it was, with no other gain (the manager's word, as the lead sent it).
  const span = ticks ?? take.ticks - fromTick;
  if (fromTick < 0 || span < 1 || fromTick + span > take.ticks) throw new UsageError(`The take has ${take.ticks} ticks; ticks ${fromTick} to ${fromTick + span} are not all inside it.`);
  const manifest = readManifest(base);
  const cache = new Map();
  const decoded = new Map();
  const rows = soundLogOf(take), events = rows.filter(row => publicSound(row, manifest));
  // Only a complete, uncontaminated capture may supply private offers.
  // They never enter the event log or the ordinary key/stop map.
  const gestures = rows.length === events.length ? gesturePlan({
    take, cfg, events, list: manifest, base, shipped, history: lineHistory, drawnHead,
    inputOf: row => mixerInputOf(row, cfg, { base, manifest, shipped, decoded }),
  }) : [];
  const privateInputs = new Map(gestures.map(v => [v.row, v.input]));
  const used = {};
  const missing = {};
  const listedOf = new Map();
  const load = (row) => {
    const key = `${row.kind}|${row.id}|${row.take}`;
    if (!cache.has(key)) {
      const input = privateInputs.get(row) ?? mixerInputOf(row, cfg, { sounds, base, manifest, shipped, decoded });
      const c = input?.c ?? null;
      const source = input?.source ?? null;
      const road = input?.road ?? null;
      listedOf.set(key, c?.listed ?? null);
      cache.set(key, input ? input.samples : null);
      if (c) used[key] = { file: shown(c.file), sha256: sha256Of(c.file), by: c.by, road: road.road, why: road.why, cut: road.road === "b" ? c.cut : road.road === "shipped" ? c.loopCut ?? null : null, gainDb: road.road === "b" ? c.gainDb : 0, sourceSeconds: Number((source.length / RATE).toFixed(4)), seconds: Number((cache.get(key).length / RATE).toFixed(4)) };
      else missing[key] = whyNot(row, { manifest, shipped });
    }
    return cache.get(key);
  };
  const tickHz = take.clock.tickHz;
  // The whole take is mixed and the stretch cut out of it: a sound that began before the stretch is in it, and
  // two stretches of one take have one level (the measures in `stats` are of the whole take). A cut that is
  // not the take's own edge is faded over OWN.endFadeSeconds, so it does not click.
  const all = renderMix({ events, gestures, ticks: take.ticks, tickHz, mix: cfg.mix, load, listener: listenerOf(take, cfg, true), trackOf: sourceTrackOf(take, cfg), bedIds: bedIdsOf(base), reverb, noPlace: "page", aboveDb: tape ? tapeAboveRadioDbOf : () => 0, ...roomArgsOf(cfg.mix), referenceDistanceM, classOfRow: classOf, fallsWithDistance, speakerBand, listed: (row) => listedOf.get(`${row.kind}|${row.id}|${row.take}`) ?? null, gainOf: gainDbOf, duck: duckFor(cfg.mix, bedIdsOf(base), !duck, tape ? cfg.music?.tape?.id : null), ...leastFadeArgs() });
  const perTick = RATE / tickHz;
  const fade = Math.round(OWN.endFadeSeconds * RATE);
  const cut = (x) => {
    const y = x.slice(fromTick * perTick, (fromTick + span) * perTick);
    const n = Math.min(fade, y.length >> 1);
    if (fromTick > 0) for (let i = 0; i < n; i++) y[i] *= i / n;
    if (fromTick + span < take.ticks) for (let i = 0; i < n; i++) y[y.length - 1 - i] *= i / n;
    return y;
  };
  return { ...all, left: cut(all.left), right: cut(all.right), tape: { overTheRadio: tape, aboveRadioDb: tape ? SOUND_TUNING.tapeAboveRadioDb : 0, from: "TUNING.tapeAboveRadioDb of src/sound/tuning.ts, read through tsx; laid on a row of class radio that isTape names (liveLevelOf of src/sound/player.ts)" }, rule: RULE, turnedBy: TURNED_BY, leastFade: { seconds: SOUND_TUNING.stopFadeSeconds, from: "TUNING.stopFadeSeconds of src/sound/tuning.ts, read through tsx: the least fall of a sound whose key is stopped or taken again and the least rise of a loop, as on the page (src/sound/player.ts); a start that is no loop keeps the mixer's own edge (own.edgeFadeSeconds)" }, mixedFrom: shipped ? MIXED_FROM.shipped : MIXED_FROM.source, used, missing, list: manifest ? shown(manifest.file) : null, fromTick, ticks: span, seconds: span / tickHz };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["take", "sounds", "out", "from-tick", "ticks"], switches: ["no-reverb", "no-duck", "shipped"] });
  if (!o.take || o._.length) throw new UsageError("--take FILE is needed, and nothing else without a name.");
  const file = resolve(o.take);
  if (!existsSync(file)) throw new Error(`Take not found: ${o.take}`);
  const text = readFileSync(file, "utf8");
  const take = JSON.parse(text);
  soundLogOf(take);
  const cfg = config();
  const fromTick = o["from-tick"] ? whole(o["from-tick"], "from-tick") : 0;
  const ticks = o.ticks ? whole(o.ticks, "ticks", 1) : null;
  const sounds = o.sounds ? resolve(o.sounds) : null;
  if (sounds && !existsSync(sounds)) throw new UsageError(`--sounds ${o.sounds} is not a folder that exists.`);
  const m = mixTake(take, cfg, { sounds, fromTick, ticks, reverb: !o["no-reverb"], duck: !o["no-duck"], shipped: !!o.shipped });
  const out = safeOutput(o.out ? resolve(o.out) : join(at("out", "work", "mix"), `${basename(file).replace(/\.take\.json$/, "").replace(/\.json$/, "")}.mix.wav`));
  const bytes = wavBytes(m.left, m.right);
  writeFileSync(out, bytes);
  const s = m.stats;
  const overRest = typeof s.voiceOverRestDb === "number" ? s.voiceOverRestDb : null;
  const byLine = linesOverRestOf(s.lines, cfg.mix.voiceOverRestMinDb);
  const songs = songsAfterBandOf(s.levels, SOUND_TUNING.radioBandHz);
  const checks = {
    truePeak: s.silent ? null : s.truePeakDb <= cfg.mix.truePeakMaxDb,
    program: s.lufs === null ? null : Math.abs(s.lufs - cfg.mix.programLufs) <= 0.5 || s.heldByPeak,
    voiceOverRest: overRest === null ? null : overRest >= cfg.mix.voiceOverRestMinDb,
    everyLineOverRest: byLine === null ? null : byLine.all,
    songsAfterBand: songs === null ? null : songs.within,
  };
  const listener = take.tracks?.head?.width >= 3 ? "the take's head, facing -z"
    : !take.slices?.hands?.some(s => Array.isArray(s?.[1]?.head?.p)) ? "the seat, facing -z"
    : take.format === "vr-poker-world-take" ? "the take's head, oriented by head.q where valid, otherwise facing -z"
    : "the take's head, facing -z";
  writeJson(`${out}.record.json`, await recordOf(import.meta.url, {
    what: "mix", take: { file: shown(file), sha256: sha256(text), preset: take.preset, seed: take.seed, ticks: take.ticks, tickHz: take.clock.tickHz },
    fromTick: m.fromTick, ticks: m.ticks, seconds: m.seconds, mix: cfg.mix, own: OWN, leastFade: m.leastFade, tape: m.tape, place: { referenceDistanceM, from: "TUNING.pannerRefDistanceM of src/sound/tuning.ts, read through tsx", falls: "a plain sound falls as 1/distance beyond it; a voice, a bed and the radio keep their level (fallsWithDistance)" }, room: roomOf(cfg.mix), underAVoice: { on: m.stats.duck.on, turnedDb: cfg.mix.voiceOverRestMinDb, turnedFrom: "mix.voiceOverRestMinDb of config/showcase.json", rampSeconds: SOUND_TUNING.duckSeconds, rampFrom: "TUNING.duckSeconds of src/sound/tuning.ts, read through tsx", rows: m.turnedBy, how: "STATED: while a line sounds the plain sounds and their share of the room are turned down by turnedDb, in a straight ramp of the gain down and up; the beds, the radio and the tape's hiss are not turned. Depth and speed are starting numbers (M35). What it sounds like is UNKNOWN." }, levelRule: { by: m.rule, reads: "a row's loudness and a voice's peak are the list's (public/audio/manifest.json) where it has them; else measured on the source, and stats.levels says \"measured, not listed\" for that row" }, speaker: { radioBandHz: SOUND_TUNING.radioBandHz, tapeBandHz: SOUND_TUNING.tapeBandHz, from: "src/sound/tuning.ts, read through tsx", how: "one channel, a highpass at the low number and a lowpass at the high one (the two filters of src/sound/player.ts), then its place and its send to the room" }, reverb: !o["no-reverb"], listener, takeFormat: take.format, startTick: take.startTick ?? 0,
    whole: s.skipped === 0, stats: s, checks, theSongsAfterTheBand: songs, theLinesOverTheRest: byLine === null ? null : { ...byLine, blocks: "The share of 0.4 s blocks with a voice (stats.voiceBlocks) is for knowing and fails nothing." }, list: m.list ?? "none: public/audio/manifest.json is not there or cannot be read", mixedFrom: m.mixedFrom, roads: roadsOf(m.used), used: m.used, missing: m.missing, played: m.played, skipped: m.skipped, notes: m.notes,
    output: { path: shown(out), bytes: bytes.length, sha256: sha256(bytes), rate: RATE, channels: 2, bits: 16, samples: m.left.length },
    heard: "UNKNOWN: nobody in the build can hear (mix.note)",
  }));
  console.log(`Mix: ${shown(out)}, ${m.seconds.toFixed(3)} s, ${m.left.length} samples at ${RATE} Hz, two channels; sha256 ${sha256(bytes).slice(0, 12)}`);
  console.log(`Events ${s.events}: ${s.played} played, ${s.skipped} skipped for a missing file, ${m.notes.length} left out with a note.`);
  const missing = [...new Set(m.skipped.map((k) => `${k.kind} ${k.id} take ${k.take + 1}${m.missing[`${k.kind}|${k.id}|${k.take}`] ? ` (${m.missing[`${k.kind}|${k.id}|${k.take}`]})` : ""}`))];
  for (const k of missing.slice(0, 12)) console.log(`  skipped, no file yet: ${k}`);
  if (missing.length > 12) console.log(`  and ${missing.length - 12} more (all in the record)`);
  for (const n of m.notes.slice(0, 6)) console.log(`  note, tick ${n.tick}, ${n.id}: ${n.note}`);
  const roads = roadsOf(m.used);
  if (Object.keys(m.used).length) console.log(`Mixed from ${m.mixedFrom}. Sources: ${roads.shipped ?? 0} the list's shipped file (the file the page fetches), ${roads.a ?? 0} the piece's own cut played whole (road a), ${roads.b ?? 0} cut and turned by the list's record (road b), ${roads.whole ?? 0} named another way and played whole; each is in the record.`);
  if (s.skipped && !s.silent) console.log("The mix is not whole: the levels below are of the sounds that have a file, brought to the program level without the rest.");
  console.log(s.silent ? "The mix is silence: no sound of this take has a file yet." : `Loudness ${s.lufs === null ? "not measurable (under 0.4 s of sound)" : `${s.lufs} LUFS (mix.programLufs ${cfg.mix.programLufs}${s.heldByPeak ? "; held under it by the peak limit" : ""})`}, true peak ${s.truePeakDb} dB (mix.truePeakMaxDb ${cfg.mix.truePeakMaxDb}), program gain ${s.programGainDb} dB${overRest === null ? "" : `; the voices stand ${overRest} dB over the rest (mix.voiceOverRestMinDb ${cfg.mix.voiceOverRestMinDb}: ${checks.voiceOverRest ? "met" : "NOT met"})`}.`);
  if (byLine) console.log(`${byLine.words} The share of 0.4 s blocks below is for knowing and fails nothing.`);
  if (s.voiceBlocks) console.log(`Under a voice the plain sounds are ${s.duck.on ? `turned down by ${s.duck.depthDb} dB (ramp ${s.duck.rampSeconds} s; ${s.duck.rowsTurned} rows turned, ${s.duck.lines} lines, ${s.duck.secondsDown} s down)` : "NOT turned down (--no-duck)"}. Of ${s.voiceBlocks.count} blocks of 0.4 s with a voice, ${(s.voiceBlocks.shareOverRest * 100).toFixed(1)}% have the voices ${s.voiceBlocks.atOrOverDb} dB or more over everything else together, ${(s.voiceBlocks.shareOverPlain * 100).toFixed(1)}% over the plain sounds alone (of the ${s.voiceBlocks.insideLines.count} blocks wholly inside a line: ${(s.voiceBlocks.insideLines.shareOverRest * 100).toFixed(1)}% and ${(s.voiceBlocks.insideLines.shareOverPlain * 100).toFixed(1)}%); over the plain sounds alone the voices stand ${s.voiceOverPlainDb} dB; the lowest block is ${s.voiceBlocks.lowestOverRest.db} dB at ${s.voiceBlocks.lowestOverRest.fromSeconds} s.`);
  return 0;
};

export { plainRow };
await main(import.meta.url, "Mix", USAGE, run);
