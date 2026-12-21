// Shipping: every kept take encoded into the two sets the game loads (audio/FORMAT.json, key `game`; road A
// of kit/addenda/005, the lead's Decision B14). The WAV sources stay under audio/ and do not ship.
// No call is made and no credits are spent here. A loop is proven on the files that ship, not on the source
// (kit/12-SOUND.md, section 4): each shipped loop is decoded again and the loop check is run on what comes out.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { checkLoop, loopCut, crossfadeLoop, checkOne, checkSound, strayTicks, STRAY_TAIL_SECONDS, checkReadBack, cutPerf, soundingParts, peak, db, NOT_SILENT_MIN_DB, PIECE_MIN_SECONDS } from "../../../tools/lib/audiochecks.mjs";
import { decode, loudness, sha, wavHeader } from "./files.mjs";
import { levelLufs, lufsAfterBand as mixerLufsAfterBand, RATE } from "../../../tools/lib/mixer.mjs";
import { speakerBand } from "../../../tools/mix.mjs";
import { bedIdsOf, decode as mixDecode } from "../../../tools/lib/loader.mjs";
import { ffmpeg } from "../../../tools/lib/cli.mjs";
import { hasNoPlace, NO_PLACE, FIRST_ROWS, BED_LUFS, PAGE_PLAYS_STATED } from "./noplace.mjs";
import { checksFor } from "./shape.mjs";
import { timeCuts } from "../timing.mjs";
import { joinByLevel, JOIN_BY_LEVEL } from "./joins.mjs";
import { TIMING } from "./retime.mjs";
import { eventKind, keptOf, loudDb, brightHz, levelGains, rowLevelGains, ROW_LEVEL, farFromOthers, LEVEL_WITHIN_DB, LOUD_WINDOW_SECONDS } from "./pieces.mjs";
import { planWholeEvents, shortWords, EVENTS_SHORT, EVENT_FROM_REMAKE, WHOLE_EVENT_UNDER_LOUDEST_DB } from "./events.mjs";
import { wordCutOf, makeWordCut, wordCutWav, kLevelDb, wordLoopOf, makeWordLoop, describedOf } from "./wordcuts.mjs";
import { checkLoopEven, loopEvenness, crossfadeLevel } from "../../../tools/lib/audiochecks.mjs";
import { thirdHold, thirdHoldWords, thirdCut, makeThirdCut, thirdCutWords } from "./thirdhold.mjs";
import { HEAD_CUT, headCut, makeHeadCut, headCutWords } from "./headcut.mjs";

/** The lead of a wrapped loop: the loop's last half second in front of it and its first half second behind. */
export const WRAP_SECONDS = 0.5;
/** A kept piece of a `perf` row: this much of the silence kept before and after its sounding part, and its fades. */
export const PIECE = { lead: 0.01, tail: 0.03, fadeIn: 0.005, fadeOut: 0.02 };

/** The two sets, from audio/FORMAT.json: the first choice and the second, each with its folder under public/audio/. */
export const setsOf = (format) => {
  const g = format.game;
  const first = { name: g.sets?.first?.folder ?? "opus", ext: "ogg", codec: ["-c:a", g.effectsAndLoops.encoder, "-f", "ogg"], sfx: { kbps: g.effectsAndLoops.bitrateKbps, channels: g.effectsAndLoops.channels }, talk: { kbps: g.talk.bitrateKbps, channels: g.talk.channels }, rate: g.effectsAndLoops.sampleRate, wrapLoops: true }; // both sets ship a loop wrapped: the game's list gives one stretch to loop for a piece, the same in both sets
  const second = { name: g.sets?.second?.folder ?? "mp3", ext: "mp3", codec: ["-c:a", g.secondChoice.encoder], sfx: { kbps: g.secondChoice.effectsAndLoopsKbps, channels: 2 }, talk: { kbps: g.secondChoice.talkKbps, channels: 1 }, rate: g.effectsAndLoops.sampleRate, wrapLoops: true };
  return [first, second];
};

const run = (args) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${String(r.stderr).slice(0, 300)}`);
};
const r3 = (x) => Math.round(x * 1000) / 1000;
const r1 = (x) => Math.round(x * 10) / 10;

/** Encodes a stretch of a WAV into one set. `filters` is a list of ffmpeg audio filters. -bitexact keeps the file the same every time it is made. */
const encode = (src, out, set, what, { start = null, seconds = null, filters = [] } = {}) => {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const cut = start === null ? [] : ["-ss", String(start), "-t", String(seconds)];
  const af = filters.length ? ["-af", filters.join(",")] : [];
  // The cut stands before -i, so the filters' times count from 0 of the cut (after -i they count in the source's time, and a fade-out silences the rest).
  run([...cut, "-i", src, ...af, ...set.codec, "-b:a", `${what.kbps}k`, "-ac", String(what.channels), "-ar", String(set.rate), "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", out]);
};

/**
 * A piece's own lossless cut (the lead, Dec 2, 2026, 2:50 AM MT, job 3): `audio/sfx/cuts/<row id>.piece<N>.wav`,
 * 16-bit PCM at the take's own rate and channels. It holds exactly what ships: the stretch, the fades, the level,
 * and for a loop the crossfade of its two ends. Both sets are encoded from it with no filter of their own, and the
 * manifest's `source` points at it. The folder's name matters: the mix (tools/mix.mjs) plays a source whole, with no
 * gain and no fade of its own, only when it lies in a folder named `cuts` and has the piece's length.
 */
export const sfxCutsDir = (ctx) => ctx.sfxCutsDir ?? path.join(ctx.root, "audio", "sfx", "cuts");
export const cutFile = (ctx, rowId, n) => path.join(sfxCutsDir(ctx), `${rowId}.piece${n}.wav`);
const renderCut = (src, out, { start = null, seconds = null, filters = [] } = {}) => {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const cut = start === null ? [] : ["-ss", String(start), "-t", String(seconds)];
  const af = filters.length ? ["-af", filters.join(",")] : [];
  run([...cut, "-i", src, ...af, "-c:a", "pcm_s16le", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", out]);
  return out;
};
/** The cuts of a row that lie on disk from an earlier run: removed before the row is shipped again. */
const clearCuts = (ctx, rowId) => {
  const dir = sfxCutsDir(ctx);
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir)) if (f.startsWith(`${rowId}.piece`) && /^\.piece\d+\.wav$/.test(f.slice(rowId.length))) fs.rmSync(path.join(dir, f), { force: true });
};
/** Where a WAV's samples start, and how many bytes of them there are (the `data` chunk). */
const wavData = (buf) => {
  let at = 12;
  while (at + 8 <= buf.length) {
    const size = buf.readUInt32LE(at + 4);
    if (buf.toString("latin1", at, at + 4) === "data") return { at: at + 8, bytes: Math.min(size, buf.length - at - 8) };
    at += 8 + size + (size % 2);
  }
  throw new Error("The WAV has no data chunk.");
};
const cutWords = (ctx, file, what) => `its own lossless cut, holding what ships (${what}): \`${path.relative(ctx.root, file)}\` (${fs.statSync(file).size} bytes, sha256 ${sha(file).slice(0, 16)}); both sets are encoded from it with no filter added`;

/**
 * A file that was just written under public/audio/, read back from disk (the manager's mail of Dec 2, 2026,
 * 1:08 AM MT: "A check reads the file that ships"): it decodes, its length is its source's as near as the format
 * allows, and it is not silent where its source is not. `want`: { mono, rate, gainDb } is the stretch of the
 * source the file was made from, taken from the source's own samples and not from the encoder's.
 */
const fileFacts = (root, file, want, checks) => {
  let d = null;
  try {
    d = decode(file);
  } catch {
    d = null;
  }
  const lines = checkReadBack(want.mono, want.rate, d ? d.mono : null, d ? d.rate : 0, checks, want.gainDb ?? 0);
  const readBack = { pass: lines.every((l) => l.pass), lines: lines.map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`) };
  return { file: path.relative(root, file), bytes: fs.statSync(file).size, sha256: sha(file).slice(0, 16), seconds: d ? r3(d.seconds) : null, channels: d ? d.channels : null, rate: d ? d.rate : null, peakDb: d ? r1(db(Math.max(...d.chans.map((c) => peak(c))))) : null, readBack };
};
/** The words of a read-back for a record: short when it passed, whole when it did not. */
export const readBackWords = (facts) => (facts.readBack.pass ? `read back from disk: PASS (${facts.readBack.lines.length} checks: decodes, length, sounds where its source does)` : `READ BACK FROM DISK NOT PASSED: ${facts.readBack.lines.filter((l) => l.startsWith("FAIL")).join("; ")}`);

/** The kept take of a sound row's take: the remake if there is one. */
// A third take on the lead's word (lib/thirdword.mjs; the ledger's row begins "third take of the row") is the
// newest buy of its take and is read first: `<id>.take<n>.third.wav`, then the remake, then the first take.
export const keptTake = (sourceDir, id, take) => [`${id}.take${take}.third.wav`, `${id}.take${take}.remake.wav`, `${id}.take${take}.wav`].map((n) => path.join(sourceDir, n)).find((p) => fs.existsSync(p)) ?? null;

/**
 * The manager's call M31 and Decision B60 (the lead, Dec 2, 2026, 5:12 AM MT). The beds are the rows of group
 * `beds` in sound/sounds.json and no others: a loop of something done at the table (`pour.stream`,
 * `lighter.flame`) is a plain sound at its own level. The rule and the decoding are the tools' own, imported and
 * not copied (`bedIdsOf` and `decode` of tools/lib/loader.mjs), so the list's `lufs` and the offline mix cannot
 * part. A row is asked by its id.
 */
const BED_IDS = bedIdsOf();
export const isBed = (row) => BED_IDS.has(row?.id);
/**
 * The loudness of a file by the mix's own measure, `levelLufs` of tools/lib/mixer.mjs, imported and not copied:
 * integrated and gated by BS.1770 for a file of one 0.4 s block or more, the same K-weighted formula over the whole
 * file for a shorter one (Decision B46). Returns { lufs, measure }; a silent file has no number.
 */
export const mixLevel = (file) => {
  const { lufs, measure } = levelLufs([mixDecode(file)], RATE);
  return Number.isFinite(lufs) ? { lufs: r1(lufs), measure } : { measure };
};
/**
 * The manager's call M39 (Dec 2, 2026, 6:44 AM MT): "a piece that plays through a band is levelled by its loudness
 * after that band." Which row goes through which band is the mixer's own rule, `speakerBand` of tools/mix.mjs, which
 * follows the game's `bandOf` (Decision B173): the radio's music and `bed.radio_static` take TUNING.radioBandHz, the
 * tape's music and `tape.hiss` take TUNING.tapeBandHz (both numbers are the game's, src/sound/tuning.ts), every other
 * row none (`tape.buttons` and `tape.load` too: a hand on the machine, through no speaker). The band is the
 * mixer's own, inside `lufsAfterBand` of tools/lib/mixer.mjs. Both are imported and not copied, by the lead's word of 6:47 AM MT.
 */
export const bandOf = (row) => speakerBand({ id: row.id, kind: row.kind });

/**
 * The lead's Decision B152 (Dec 2, 2026): what `sound.mjs check` says of the list's levels. A row that plays through
 * a band, with a piece that has `lufs` and no `lufsAfterBand`, is a fault, the row named: the game would level that
 * piece by its loudness before the band, or stop (src/sound/levels.ts makes it an error). Pure: it is given the
 * list's `items` and the band rule, and reads no file. One line a piece; an empty list when nothing is wrong.
 */
export const bandLevelFaults = (items, band = bandOf) => {
  const number = (x) => typeof x === "number" && Number.isFinite(x);
  const faults = [];
  for (const [id, item] of Object.entries(items ?? {})) {
    const hz = band({ id, kind: item.kind });
    if (!hz) continue;
    for (const p of item.pieces ?? []) {
      if (number(p.lufs) && !number(p.lufsAfterBand)) faults.push(`the row ${id} plays through a band (${hz[0]} to ${hz[1]} Hz) and its piece ${p.file} has lufs ${p.lufs} and no lufsAfterBand (the manager's call M39): ship the row again (\`sound.mjs ship --id ${id}\`; a song: \`sound.mjs ship --music\`)`);
    }
  }
  return faults;
};
const r2 = (x) => Math.round(x * 100) / 100;
/**
 * M39: the loudness of a whole shipped file after its band, by B64's measure, on the file as the mix decodes it
 * (one channel). The number after the band is the mixer's own `lufsAfterBand` of tools/lib/mixer.mjs, called and
 * not built again here (the lead, Dec 2, 2026, 9:36 AM MT), so the list and the mixer cannot drift apart: the band
 * and the measure are whatever that one function runs. Measured once, at ship, and stored: nothing is measured
 * when the game runs.
 * Returns { lufsAfterBand, bandHz, lufsBeforeBand, bandChangesDb }, to a hundredth; a silent file has no number.
 */
export const levelAfterBand = (file, band) => {
  const samples = mixDecode(file);
  const before = levelLufs([samples], RATE).lufs;
  const after = mixerLufsAfterBand(samples, band, RATE).lufs;
  return Number.isFinite(after) && Number.isFinite(before) ? { lufsAfterBand: r2(after), bandHz: [...band], lufsBeforeBand: r2(before), bandChangesDb: r2(after - before) } : { bandHz: [...band] };
};
/** The two channels of a file at 48 kHz, each as numbers from -1 to 1, as ffmpeg decodes them. Nothing is folded. */
export const bothChannels = (file) => {
  const bytes = ffmpeg(["-i", file, "-map", "0:a:0", "-ac", "2", "-ar", String(RATE), "-f", "f32le", "-c:a", "pcm_f32le", "-"]);
  const all = new Float32Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.length / 4));
  const n = Math.floor(all.length / 2);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  for (let i = 0; i < n; i += 1) { left[i] = all[2 * i]; right[i] = all[2 * i + 1]; }
  return [left, right];
};
/**
 * The manager's call M42 (Dec 2, 2026, 7:53 AM MT): the loudness of a file of two channels by BS.1770 over both
 * channels, the same `levelLufs` of tools/lib/mixer.mjs given the two channels and not their mean. The page plays
 * a row with no place with each channel at 1, so this is the loudness of what it plays.
 * Returns { lufs, measure, lufsBothChannels } (a tenth, as every `lufs` of the list; the hundredth beside it).
 */
export const bothChannelsLevel = (file) => {
  const { lufs, measure } = levelLufs(bothChannels(file), RATE);
  return Number.isFinite(lufs) ? { lufs: r1(lufs), measure, lufsBothChannels: r2(lufs) } : { measure };
};
/** M42: which rows the page plays with no place, read from the game's own sound log (lib/noplace.mjs). */
export const noPlace = (row) => hasNoPlace(row);
export const NO_PLACE_ROWS = NO_PLACE;
/**
 * M31: every piece of a bed (a loop is one) carries `lufs` and `measure`, measured on each shipped file. A one-shot
 * carries none. M39: a row that plays through a band carries `lufsAfterBand` too, measured on the same files.
 * M42: where the page plays the bed with no place and the shipped file has two channels, `lufs` is the loudness
 * over both channels; the piece says so (`lufsChannels: 2`) and keeps the one-channel number beside it
 * (`foldLufs`; the lead's ruling B115), in the list and in its record; the record also has `lufsOver`. Every other row keeps the one-channel number, as before.
 */
/** The first words of the line that lists a row for its level (the manager's call M42: "it is listed for him"). */
export const LEVEL_LISTED = "listed for its level";
/** The order's name of that line on the list of things to listen to first. It stands at the head of the beds. */
export const LEVEL_ORDER = "a bed listed for its level: the list's number for it changed by the manager's call M42; no file changed";
/**
 * The line itself, in plain words, from the numbers of the first set's shipped file: what the list had (the
 * one-channel fold), what it has now (over both channels), and what the page then plays. The page's own level is
 * worked out here from the list's numbers; the two numbers somebody measured on the page are STATED beside it.
 * Null for an entry that does not carry the two-channel number. Pure.
 */
export const levelListedWords = (e, sets, bedLufs = BED_LUFS, stated = PAGE_PLAYS_STATED) => {
  const f = sets.map((x) => e.files?.[x.name]).find((x) => x?.lufsOver);
  if (!f || typeof f.lufs !== "number" || typeof f.foldLufs !== "number") return null;
  const r1 = (v) => Math.round(v * 10) / 10;
  const r2 = (v) => Math.round(v * 100) / 100;
  // The page turns a bed by (the kit's level less the list's number); the file itself reads lufsBothChannels.
  const file = typeof f.lufsBothChannels === "number" ? f.lufsBothChannels : f.lufs;
  const now = r2(file + (bedLufs - f.lufs));
  const before = r2(file + (bedLufs - f.foldLufs));
  const st = stated[e.row];
  return `${LEVEL_LISTED} (the manager's call M42, Dec 2, 2026, 7:53 AM MT; no sound file was changed and nothing was bought): the page plays this bed with no place, so both channels of its file sound, each as it is. The list had ${f.foldLufs} LUFS for it: that is the file folded to one channel, which is not what plays. The list has ${f.lufs} LUFS now: the file's loudness over both channels (BS.1770; ${file} MEASURED on the shipped file). The page sets a bed's level from the list's number, so this bed now plays ${r1(f.lufs - f.foldLufs)} dB lower than it did. By the list's own numbers it plays at ${now} LUFS now and played at ${before} before; the kit's level for a bed is ${bedLufs} LUFS (mix.voiceLufs less mix.bedsBelowVoiceDb).${st ? ` STATED by ${st.by}, measured on this list as the page plays it (passed on by ${st.passedOn}): ${st.now} LUFS now, ${st.before} before.` : ""} How it sounds is UNKNOWN: nobody in the build has heard it. The record: audio/records/NO-PLACE.md.`;
};

export const listLevels = (row, entries, ctx, placeless = noPlace) => {
  const band = bandOf(row);
  for (const e of entries) for (const set of ctx.sets) if (e.files?.[set.name]?.file) {
    const file = path.join(ctx.root, e.files[set.name].file);
    if (isBed(row)) Object.assign(e.files[set.name], mixLevel(file));
    if (isBed(row) && placeless(row) && e.files[set.name].channels === 2 && typeof e.files[set.name].lufs === "number") {
      const one = e.files[set.name].lufs;
      const both = bothChannelsLevel(file);
      if (typeof both.lufs === "number") Object.assign(e.files[set.name], both, { lufsChannels: 2, foldLufs: one, lufsOver: "both channels (M42: the page plays this row with no place)" });
    }
    if (band) Object.assign(e.files[set.name], levelAfterBand(file, band));
  }
  // The offline mix plays a sound row from its source cut, not from a shipped file (STATED by the tools' owner,
  // Dec 2, 2026, 6:50 AM MT). The same measure on that cut is kept in the record beside the shipped files' numbers,
  // so the two can be held against each other. The list carries the shipped file's number, as it does for `lufs`.
  if (band) for (const e of entries) if (e.source && fs.existsSync(path.join(ctx.root, e.source))) e.sourceAfterBand = { file: e.source, ...levelAfterBand(path.join(ctx.root, e.source), band) };
  // M42, "it is listed for him": a row that carries the two-channel number says so in one line of its own,
  // kept on the entry and put on the list of things to listen to first by `listenFirstOf`.
  for (const e of entries) {
    const words = levelListedWords(e, ctx.sets);
    if (words) e.levelListed = words;
    else delete e.levelListed;
  }
  return entries;
};
/** M42: the lines of audio/records/NO-PLACE.md, from the list's record. Every number is MEASURED at ship. */
export const noPlaceLines = (m, sets, when, firstRows = FIRST_ROWS) => {
  const rows = (m.sfx ?? []).filter((e) => sets.some((s) => e.files?.[s.name]?.lufsOver));
  return [
    "# The rows the page plays with no place (M42)",
    "",
    `Written ${when} by \`node pipeline/sound/sound.mjs ship\`. No call was made and no sound file was changed. Nobody in the build can hear: these are numbers, not a claim about how anything sounds.`,
    "",
    "- The manager's call M42 (Dec 2, 2026, 7:53 AM MT): \"For a row the page plays with no place and two channels (today `bed.room_tone`) the list's loudness is the two-channel one (BS.1770 over both channels).\" A placed row keeps the one-channel number.",
    "- Why: the page folds a placed row to one channel before it places it, and the list's `lufs` was read that way for every bed (the mean of the two channels). A row with no place is not folded: each channel plays at 1. So for such a row the one-channel number is not the loudness of what plays.",
    "- Which rows have no place is read, not written here: the game's own sound system (`src/sound/system.ts`) is stepped for a few ticks on an empty world with the fan, the neon and the radio on, and its sound log is read (`pipeline/sound/lib/noplace.mjs`). The page gives a row a place only where the log's row has `at` (`src/sound/player.ts`). A row the log does not show in those ticks is not taken to have no place and keeps its number.",
    "- In the list (the lead's ruling B115, Dec 2, 2026, 8:03 AM MT): such a piece carries `lufsChannels: 2` and `foldLufs`, the one-channel number, beside `lufs`. A piece without `lufsChannels` carries the fold's number in `lufs` and has no `foldLufs`. The live player reads `lufs` alone.",
    "- The measure: `levelLufs` of `tools/lib/mixer.mjs` (integrated, gated, BS.1770) given both channels of the shipped file at 48 kHz, as ffmpeg decodes them. The list's `lufs` is that number to a tenth, as every `lufs` of the list; the hundredth is in the table.",
    "",
    "The sound log's rows in the first ticks (MEASURED by stepping the game's code):",
    "",
    "| Row | Kind | Source | Place (`at`) |",
    "| --- | --- | --- | --- |",
    ...firstRows.map((r) => `| \`${r.id}\` | ${r.kind} | ${r.source ?? "none"} | ${r.at ? r.at.map((v) => Math.round(v * 100) / 100).join(", ") : "none"} |`),
    "",
    "The rows that carry the two-channel number (MEASURED on the shipped files):",
    "",
    "| Row | Set | File | Channels | Over both channels (LUFS) | Listed `lufs` | As one channel, the number before M42 (LUFS) |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...rows.flatMap((e) => sets.filter((s) => e.files?.[s.name]?.lufsOver).map((s) => { const f = e.files[s.name]; return `| \`${e.id}\` | ${s.name} | \`${f.file}\` | ${f.channels} | ${f.lufsBothChannels ?? "none"} | ${f.lufs ?? "none"} | ${f.foldLufs ?? "none"} |`; })),
    "",
    `Rows with no place in the log: ${firstRows.filter((r) => !r.at).length}. Rows of the list that carry the two-channel number: ${rows.length}. The game reads the first set's number.`,
    "",
  ];
};
/** M39: the lines of audio/records/AFTER-BAND.md, from the list's record. Every number is MEASURED at ship. */
export const afterBandLines = (m, sets, when) => {
  const rows = [...(m.sfx ?? []), ...(m.music ?? [])].filter((e) => sets.some((s) => Array.isArray(e.files?.[s.name]?.bandHz)));
  return [
    "# The loudness after the band (M39)",
    "",
    `Written by \`npm run sound -- ship\` (${when}). No call was made, no credits were spent and no sound file was changed: the shipped files are read and measured.`,
    "",
    "- The manager's call M39 (Dec 2, 2026, 6:44 AM MT): \"a piece that plays through a band is levelled by its loudness after that band.\" Each such piece carries a second loudness in the list, `lufsAfterBand`, beside `lufs`: of the whole piece after its own band, as the mixer runs it. It is measured once, here, and stored, so both players read one number and nothing is measured at run time.",
    "- Which row takes which band: `speakerBand` of `tools/mix.mjs`. The band: `narrowBand` of `tools/lib/mixer.mjs` (one high-pass at the low number, then one low-pass at the high number), run by the mixer's own `lufsAfterBand`, which this command calls. The two bands' numbers: `TUNING.radioBandHz` and `TUNING.tapeBandHz` of `src/sound/tuning.ts`. All are imported and not copied.",
    "- The measure is B64's: `levelLufs` of `tools/lib/mixer.mjs` on the shipped file as the mix decodes it (one channel at 48 kHz), the whole file. After the band it is the mixer's own export `lufsAfterBand` of that file, called and not built again here (the lead, Dec 2, 2026, 9:36 AM MT), so the list's number and the mixer's cannot drift apart. \"Before\" is the same measure with no band, to a hundredth; the list's `lufs` is that number to a tenth.",
    "- Which file each number was read on: the shipped file named in its row of the table. The list (`public/audio/manifest.json`) carries the number of the first set's file, the same file its `lufs` is read on (the lead's word, Dec 2, 2026, 6:59 AM MT).",
    "- How any of it sounds: UNKNOWN. Nobody in the build can hear.",
    "",
    "| Row | Set | File | Band (Hz) | Before the band (LUFS) | After the band, `lufsAfterBand` (LUFS) | The band changes it by (dB) |",
    "|---|---|---|---|---|---|---|",
    ...rows.flatMap((e) => sets.filter((s) => e.files?.[s.name]?.bandHz).map((s) => { const f = e.files[s.name]; return `| \`${e.id}\` | ${s.name} | \`${f.file}\` | ${f.bandHz.join(" to ")} | ${f.lufsBeforeBand ?? "none"} | ${f.lufsAfterBand ?? "none"} | ${f.bandChangesDb ?? "none"} |`; })),
    "",
    ...rows.filter((e) => e.sourceAfterBand).flatMap((e) => [`The offline mix plays \`${e.id}\` from its source cut, not from a shipped file (STATED by the tools' owner, Dec 2, 2026, 6:50 AM MT). The same measure read on that cut, \`${e.sourceAfterBand.file}\`: ${e.sourceAfterBand.lufsBeforeBand ?? "none"} LUFS before the band, ${e.sourceAfterBand.lufsAfterBand ?? "none"} after (the band changes it by ${e.sourceAfterBand.bandChangesDb ?? "none"} dB). MEASURED. Against the first set's shipped file that is ${typeof e.sourceAfterBand.lufsAfterBand === "number" && typeof e.files?.[sets[0].name]?.lufsAfterBand === "number" ? r2(e.sourceAfterBand.lufsAfterBand - e.files[sets[0].name].lufsAfterBand) : "UNKNOWN"} dB apart after the band. The list carries the shipped file's number.`, ""]),
    `Rows through a band: ${rows.length}. With \`lufsAfterBand\` on every set's file: ${rows.filter((e) => sets.every((s) => typeof e.files?.[s.name]?.lufsAfterBand === "number")).length}.`,
    "",
  ];
};

/**
 * Decision B59 (the lead, Dec 2, 2026, 5:11 AM MT): a shipped file is held to mix.truePeakMaxDb on the file that
 * ships. Where the loudest decoded sample of a set's file is over it, the lossless cut is turned down by the
 * overshoot and a margin of 0.1 dB and both sets are encoded again, at no cost. `make(extraDb)` renders the cut
 * with that much more gain, encodes every set and returns { files, ... }. The two files of PEAK_HOLD_NOT are never
 * edited (the manager's call M30): they are left as they are and named.
 */
/** How a reason to listen first starts when a measure names the piece (the manager's call M32). */
export const MEASURE_FLAG = "a piece named by a measure";
export const PEAK_MARGIN_DB = 0.1;
export const PEAK_HOLD_NOT = ["glass.tip.1", "glass.tip.2"];
const PEAK_HOLD_TRIES = 3;
export const holdPeak = (id, maxDb, make) => {
  const peaks = (m) => Object.fromEntries(Object.entries(m.files).map(([set, f]) => [set, f.peakDb]));
  const top = (m) => Math.max(...Object.values(m.files).map((f) => (typeof f.peakDb === "number" ? f.peakDb : -Infinity)));
  let made = make(0);
  if (!(top(made) > maxDb)) return { ...made, extraDb: 0, peakHold: null };
  const before = peaks(made);
  if (PEAK_HOLD_NOT.includes(id)) return { ...made, extraDb: 0, peakHold: { limitDb: maxDb, before, left: "not edited in any way (the manager's call M30); its shipped file stays over the limit" } };
  let extraDb = 0;
  let tries = 0;
  while (top(made) > maxDb && tries < PEAK_HOLD_TRIES) {
    extraDb = r1(extraDb - (top(made) - maxDb) - PEAK_MARGIN_DB);
    made = make(extraDb);
    tries++;
  }
  return { ...made, extraDb, peakHold: { limitDb: maxDb, before, turnedDownDb: r1(-extraDb), after: peaks(made), steps: tries, held: !(top(made) > maxDb) } };
};
/** What a record says of a hold. */
export const peakHoldWords = (id, h) =>
  h.left
    ? `- \`${id}\`: PEAK OVER THE LIMIT AND LEFT (Decision B59): its shipped files' loudest decoded samples are ${Object.entries(h.before).map(([k, v]) => `${k} ${v} dB`).join(", ")} against ${h.limitDb} dB; ${h.left}.`
    : `- \`${id}\`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were ${Object.entries(h.before).map(([k, v]) => `${k} ${v} dB`).join(", ")} against the limit ${h.limitDb} dB; the lossless cut was turned down ${h.turnedDownDb} dB in ${h.steps} step${h.steps === 1 ? "" : "s"} (each step: the overshoot then measured and ${PEAK_MARGIN_DB} dB) and both sets encoded again; now ${Object.entries(h.after).map(([k, v]) => `${k} ${v} dB`).join(", ")}${h.held ? "" : ": STILL OVER after " + PEAK_HOLD_TRIES + " tries"}.`;

/**
 * Turned down at no cost when the true peak is over mix.truePeakMaxDb (kit/12-SOUND.md, section 6). Turned up at
 * no cost when the take is quiet (kit/addenda/007, M13): its loudest sample is at or above NOT_SILENT_MIN_DB and
 * under elevenlabs.checks.peakMinDb; it is brought up to that number and no further (the buyer's choice of level,
 * Dec 2, 2026: the addendum names no number; the game's mix sets each sound's level after that).
 */
const gainFor = (file, maxDb, quietDb = null, samplePeakDb = null) => {
  const { truePeak, lufs } = loudness(file);
  let gainDb = Number.isFinite(truePeak) && truePeak > maxDb ? Math.floor((maxDb - truePeak) * 10) / 10 : 0;
  if (!gainDb && quietDb !== null && samplePeakDb !== null && samplePeakDb >= NOT_SILENT_MIN_DB && samplePeakDb < quietDb) gainDb = Math.ceil((quietDb - samplePeakDb) * 10) / 10;
  return { truePeak, lufs, gainDb, filters: gainDb ? [`volume=${gainDb}dB`] : [] };
};

/** The pieces of a `perf` take that are kept: cut at silences; a piece that begins with the file, or runs to its end, is left out while enough are left. */
export const keptPieces = (mono, rate, row, checks) => {
  const total = mono.length / rate;
  const slice = checks.levelWindowSeconds;
  const all = cutPerf(mono, rate, checks).map((p, i) => ({ ...p, n: i + 1, beginsWithFile: p.start < slice / 2, endsWithFile: p.end > total - slice / 2 }));
  let kept = all;
  const drop = (test, reason) => {
    const rest = kept.filter((p) => !test(p));
    if (rest.length < kept.length && rest.length >= (row.keep ?? 1)) {
      for (const p of kept.filter(test)) p.leftOut = reason;
      kept = rest;
    }
  };
  drop((p) => p.beginsWithFile, "it begins with the file, so its start may be cut off");
  drop((p) => p.endsWithFile, "it runs to the end of the file, so its end may be cut off");
  return { all, kept, total };
};

/** The kept file of one piece bought by its own call (Decision B19): the remake if there is one. */
export const keptPieceFile = (sourceDir, id, n) => [`${id}.piece${n}.remake.wav`, `${id}.piece${n}.wav`].map((f) => path.join(sourceDir, f)).find((f) => fs.existsSync(f)) ?? null;

/**
 * Ships a row whose pieces were bought one event a call (Decision B19; kit/addenda/007, section 3.6). Each call
 * is trimmed to its sound; the pieces are brought to one loudness at no cost; each piece's record gives its
 * start, its length and how bright it is. No row ships with fewer pieces than it keeps.
 */
/** A gap this long under the silence line parts two events of a piece (M29); a run shorter than PIECE_MIN_SECONDS is no event. */
export const EVENT_GAP_SECONDS = 0.03;
/**
 * The manager's call M29: of a piece that holds more events than the row asks for, which stretch is kept. `parts`
 * are the sounding parts of the piece at EVENT_GAP_SECONDS. The first `want` events, unless the first begins with
 * the call's file (no silence of PIECE.lead and its fade before it): then the last `want`. The cut stops in the
 * silence before the next sound. Null where the piece does not hold more events than asked. Pure.
 */
export const eventsToKeep = (parts, want, fileSeconds) => {
  const events = parts.filter((p) => p.end - p.start >= PIECE_MIN_SECONDS);
  if (events.length <= want) return null;
  const firstBeginsWithFile = events[0].start < PIECE.lead + PIECE.fadeIn;
  const kept = firstBeginsWithFile ? events.slice(-want) : events.slice(0, want);
  const before = parts.filter((p) => p.end <= kept[0].start).pop();
  const after = parts.find((p) => p.start >= kept[kept.length - 1].end);
  const start = Math.max(0, before ? before.end : 0, kept[0].start - PIECE.lead);
  const end = Math.min(fileSeconds, after ? after.start : fileSeconds, kept[kept.length - 1].end + PIECE.tail);
  return { events, kept, which: firstBeginsWithFile ? "last" : "first", firstBeginsWithFile, start, end, silenceAfter: after ? { from: kept[kept.length - 1].end, to: after.start } : null, silenceBefore: before ? { from: before.end, to: kept[0].start } : null };
};

const shipPieces = (row, ctx) => {
  const entries = [];
  const lines = [];
  const notShipped = [];
  const ek = eventKind(row);
  const found = [];
  for (let n = 1; n <= row.keep; n++) {
    const src = keptPieceFile(ctx.sourceDir, row.id, n);
    const state = ctx.pieceState ? ctx.pieceState(row.id, n) : src ? "bought" : "waiting";
    if (!src || state !== "bought") continue;
    const d = decode(src);
    let k = keptOf(d.mono, d.rate, ctx.checks, ek.kind);
    if (!k) continue;
    // M29: a piece named in pipeline/sound/piece-cuts.json that holds more events than the row asks for is cut at a silence, at no cost.
    const ask = ctx.pieceCuts?.[row.id];
    const two = ask && ask.pieces.includes(n) ? eventsToKeep(soundingParts(d.mono, d.rate, ctx.checks, EVENT_GAP_SECONDS), ask.events, d.seconds) : null;
    if (two) k = { ...k, start: two.kept[0].start, end: two.kept[two.kept.length - 1].end, two: { ...two, decision: ask.decision, asked: ask.events } };
    const part = d.mono.subarray(Math.round(k.start * d.rate), Math.round(k.end * d.rate));
    found.push({ n, src, d, k, seconds: k.end - k.start, loudDb: loudDb(part, d.rate), peakDb: db(peak(part)), brightHz: brightHz(part, d.rate) });
  }
  if (found.length < row.keep) {
    const why = `${found.length} of the ${row.keep} pieces the row keeps are bought and passed (one event a call, Decision B19): no row ships with fewer pieces than it keeps, and the game treats the row as a stand-in until then`;
    notShipped.push({ row: row.id, take: 1, why });
    lines.push(`- NOTHING SHIPS: ${why}`);
    return { entries, lines, notShipped };
  }
  // One loudness: the middle piece's, and lower where a peak would pass the ceiling (1 dB kept under it for the encoder).
  // A row of ROW_LEVEL (kit/addenda/012, (2)) is brought to its own fixed loudness and held under its own peak instead.
  const rowLevel = ROW_LEVEL[row.id] ?? null;
  const level = rowLevel ? rowLevelGains(found, rowLevel) : levelGains(found, ctx.truePeakMaxDb - 1);
  const far = farFromOthers(found);
  if (rowLevel) lines.push(`- THE ROW'S LEVEL IS THE MANAGER'S NUMBER (${rowLevel.by}: "in the game a piece plays 14 dB lower than the pieces do now (a shipped peak of about -20 dBFS)"): every piece is brought to ${rowLevel.loudDb} dB by the measure of the next line, which is ${rowLevel.wasDb} dB (the loudness the row's pieces shipped at before, MEASURED) less ${rowLevel.downDb} dB, and no piece's loudest sample in its cut is above ${rowLevel.peakMaxDb} dB. The number is fixed: a piece bought later is brought to the same number, and shipping again turns nothing down twice. The game and the offline mixer play the file as loud as it is.`);
  lines.push(`- Bought one event a call (Decision B19). Kind of event: ${ek.kind} (${ek.why}; ${ek.by}). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest ${LOUD_WINDOW_SECONDS} s (a whole-file loudness does not hold for a sound this short); every piece is set to ${level.targetDb.toFixed(1)} dB by that measure (${rowLevel ? `the row's own number, the line above; a piece whose peak would pass ${rowLevel.peakMaxDb} dB comes down alone by the rest` : `the middle piece's, or lower where a peak would pass ${ctx.truePeakMaxDb - 1} dB`}), so they are within ${LEVEL_WITHIN_DB} dB of each other${rowLevel ? " where no peak is held" : ""}`);
  // A piece cut by the manager's word (kit/addenda/013, sections 3.1 to 3.3; lib/wordcuts.mjs) ships from its own
  // take by its own cut and level; the rule above does not touch it, so nothing is turned down twice. A piece whose
  // cut misses a mark keeps its old file: it goes the old way below. The other pieces of the row go first, since a
  // cut may be levelled to one of them.
  const byWord = found.map((p) => wordCutOf(row.id, p.n));
  const out = found.map(() => ({ entries: [], lines: [] }));
  const oldWay = (p, i, entries, lines) => {
    const gainDb = level.gains[i];
    const start = p.k.two ? p.k.two.start : Math.max(0, p.k.start - PIECE.lead);
    const end = p.k.two ? p.k.two.end : Math.min(p.d.seconds, p.k.end + PIECE.tail);
    const seconds = end - start;
    const id = `${row.id}.${p.n}`;
    const t3 = (x) => x.toFixed(3);
    const twoFlag = p.k.two
      ? [`the piece held ${p.k.two.events.length} events where the row asks for ${p.k.two.asked} (starts ${p.k.two.events.map((e) => t3(e.start)).join(", ")} s, MEASURED): it was cut at a measured silence to the ${p.k.two.which} ${p.k.two.asked} at no cost (${p.k.two.decision}); the whole piece is kept in audio/sfx/source/`]
      : [];
    const filters = [...(gainDb ? [`volume=${gainDb}dB`] : []), `afade=t=in:st=0:d=${PIECE.fadeIn}`, `afade=t=out:st=${Math.max(0, seconds - PIECE.fadeOut)}:d=${PIECE.fadeOut}`];
    const files = {};
    // What the shipped file should hold: the cut with the same two fades the encoder is given. The read-back is
    // against that, not against the cut as it lay in the call's file (MEASURED on cigar.draw.piece1.wav: its
    // loudest sample is 0.0006 s before the end of the file, inside the fade out, and the read-back read the fade
    // as a loss of 5 dB).
    const want = Float32Array.from(p.d.mono.subarray(Math.round(start * p.d.rate), Math.round(end * p.d.rate)));
    const fi = Math.round(PIECE.fadeIn * p.d.rate);
    const fo = Math.round(PIECE.fadeOut * p.d.rate);
    let loudestAt = 0;
    for (let k = 1; k < want.length; k++) if (Math.abs(want[k]) > Math.abs(want[loudestAt])) loudestAt = k;
    for (let k = 0; k < Math.min(fi, want.length); k++) want[k] *= k / fi;
    for (let k = 0; k < Math.min(fo, want.length); k++) want[want.length - 1 - k] *= k / fo;
    // A piece whose loudest sample lies inside a fade at its edge: the sound may begin with the file or be cut off by its end.
    const edgeFlag = loudestAt < fi ? [`its loudest sample is in its first ${PIECE.fadeIn} s, inside the fade in: the sound may begin with the call's file`] : loudestAt >= want.length - fo ? [`its loudest sample is in its last ${PIECE.fadeOut} s, inside the fade out (${((want.length - loudestAt) / p.d.rate).toFixed(4)} s before the end of the cut): the sound may be cut off by the end of the call's file, or end in a click`] : [];
    const made = holdPeak(id, ctx.truePeakMaxDb, (x) => {
      const cut = renderCut(p.src, cutFile(ctx, row.id, p.n), { start, seconds, filters: x ? [...filters, `volume=${x}dB`] : filters });
      const fl = {};
      for (const set of ctx.sets) {
        const out = path.join(ctx.shipDir, set.name, "sfx", `${id}.${set.ext}`);
        encode(cut, out, set, set.sfx);
        fl[set.name] = fileFacts(ctx.root, out, { mono: want, rate: p.d.rate, gainDb: gainDb + x }, ctx.checks);
      }
      return { files: fl, own: cut };
    });
    Object.assign(files, made.files);
    const own = made.own;
    const held = made.peakHold ? { gainDb: r1(gainDb + made.extraDb), peakHold: made.peakHold } : {};
    // A shipped file whose read-back from disk did not pass is named to listen to first; no number is changed for it
    // (the lead, Dec 2, 2026, 2:39 AM MT: MEASURED on peanut.bowl.2.ogg and peanut.leather.1.ogg, a quiet tail the Opus set holds 7 to 8 dB lower).
    const readBackFlag = ctx.sets.filter((set) => files[set.name] && files[set.name].readBack && !files[set.name].readBack.pass).map((set) => `the read-back of its ${set.name} file from disk did not pass (${files[set.name].readBack.lines.filter((l) => l.startsWith("FAIL")).join("; ").slice(0, 400)}); the take itself passed the kit's machine checks`);
    const listenFirst = [...twoFlag, ...(far[i] ?? []), ...edgeFlag, ...readBackFlag];
    entries.push({ id, row: row.id, kind: row.kind, group: row.group, take: 1, piece: p.n, road: "one event a call (B19)", eventKind: ek.kind, source: path.relative(ctx.root, own), take_file: path.basename(p.src), machineChecks: "passed", gainDb, cut: { start: r3(start), end: r3(end) }, sounding: { start: r3(p.k.start - start), end: r3(p.k.end - start) }, seconds: r3(seconds), held: p.k.held, loudDb: r1(p.loudDb), brightHz: Math.round(p.brightHz), ...(listenFirst.length ? { listenFirst } : {}), files, ...held });
    lines.push(`- \`${id}\`: from \`${path.basename(p.src)}\`; the piece starts ${p.k.start.toFixed(3)} s and is ${p.seconds.toFixed(3)} s long (the call held ${p.k.held} whole stretch${p.k.held === 1 ? "" : "es"}${p.k.cutInside ? "; the loudest is kept" : ""}); brightness ${Math.round(p.brightHz)} Hz (spectral centroid); loudness ${p.loudDb.toFixed(1)} dB, peak ${p.peakDb.toFixed(1)} dB, ${gainDb > 0 ? `turned up ${gainDb} dB` : gainDb < 0 ? `turned down ${-gainDb} dB` : "not turned up or down"}; cut ${start.toFixed(3)} to ${end.toFixed(3)} s, faded in over ${PIECE.fadeIn} s and out over ${PIECE.fadeOut} s; ${ctx.sets.map((st) => `\`${files[st.name].file}\` (${files[st.name].bytes} bytes, decodes to ${files[st.name].seconds} s; ${readBackWords(files[st.name])})`).join("; ")}${listenFirst.length ? `. LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): ${listenFirst.join("; ")}` : ""}`);
    if (p.k.two) lines.push(`- \`${id}\`: ${p.k.two.decision}, cut at a silence at no cost: the call holds ${p.k.two.events.length} events (${p.k.two.events.map((e) => `${t3(e.start)} to ${t3(e.end)}`).join(", ")} s; silence is ${ctx.checks.silenceBelowPeakDb} dB under the piece's own peak, a gap of ${EVENT_GAP_SECONDS} s or longer parts two events), the row asks for ${p.k.two.asked}. Kept: the ${p.k.two.which} ${p.k.two.asked}${p.k.two.firstBeginsWithFile ? ` (the first event begins ${t3(p.k.two.events[0].start)} s into the call's file, with no silence before it)` : ""}; cut ${t3(start)} to ${t3(end)} s${p.k.two.silenceAfter ? `, ending in the silence ${t3(p.k.two.silenceAfter.from)} to ${t3(p.k.two.silenceAfter.to)} s` : ""}${p.k.two.silenceBefore ? `, starting in the silence ${t3(p.k.two.silenceBefore.from)} to ${t3(p.k.two.silenceBefore.to)} s` : ""}. The whole piece is kept for Brandon: \`${path.relative(ctx.root, p.src)}\``);
    lines.push(`- \`${id}\`: ${cutWords(ctx, own, "the stretch, the two fades, the level")}`);
    if (made.peakHold) lines.push(peakHoldWords(id, made.peakHold));
  };
  found.forEach((p, i) => {
    if (!byWord[i]) oldWay(p, i, out[i].entries, out[i].lines);
  });
  found.forEach((p, i) => {
    if (!byWord[i]) return;
    const missed = shipWordCut(row, ctx, p, byWord[i], ek, out[i].entries, out[i].lines);
    if (!missed) return;
    out[i].lines.push(`- \`${row.id}.${p.n}\`: THE CUT BY THE MANAGER'S WORD IS NOT MADE (${byWord[i].by}), and the piece keeps its old file: ${missed.join("; ")}`);
    oldWay(p, i, out[i].entries, out[i].lines);
  });
  const oldOnes = found.filter((p, i) => !out[i].entries.some((e) => e.wordCut));
  if (rowLevel && !oldOnes.length) lines.splice(lines.findIndex((l) => l.startsWith("- THE ROW'S LEVEL IS THE MANAGER'S NUMBER")), 1, `- The row's fixed loudness of addendum 012 (\`ROW_LEVEL\` of pipeline/sound/lib/pieces.mjs: ${rowLevel.loudDb} dB, the old pieces turned down ${rowLevel.downDb} dB) is used by no piece that ships now: every piece of the row is a cut by the manager's word (kit/addenda/013), levelled by its own line below, once.`);
  if (!oldOnes.length) lines.splice(lines.findIndex((l) => l.startsWith("- Bought one event a call")), 1, `- Bought one event a call (Decision B19). Kind of event: ${ek.kind} (${ek.why}; ${ek.by}). Every piece of the row that ships is a cut by the manager's word (kit/addenda/013) from a take bought on Brandon's note; each is levelled as its own line says, and the rule of one loudness for the old pieces is used by none of them.`);
  for (const o of out) {
    entries.push(...o.entries);
    lines.push(...o.lines);
  }
  return { entries, lines, notShipped };
};

/**
 * Ships one piece by the manager's word (kit/addenda/013; the table of lib/wordcuts.mjs), at no cost: the filter
 * over the whole take where the row has one, the trim, the marks of addendum 012 on the cut before its fades, the
 * fades, the level; then its own lossless cut and both sets, as every piece. Returns null when it shipped, or the
 * reasons why the cut is not made (then the caller ships the piece's old file).
 */
const shipWordCut = (row, ctx, p, cut, ek, entries, lines) => {
  const src = path.join(ctx.sourceDir, cut.take);
  if (!fs.existsSync(src)) return [`its take \`${cut.take}\` is not on disk`];
  if (sha(src).slice(0, 16) !== cut.sha16) return [`its take \`${cut.take}\` has other bytes (sha256 ${sha(src).slice(0, 16)}) than the addendum names (${cut.sha16})`];
  const d = decode(src);
  const id = `${row.id}.${p.n}`;
  let kOfPieceDb = null;
  if (cut.level.kOfPiece) {
    const other = cutFile(ctx, row.id, cut.level.kOfPiece);
    if (!fs.existsSync(other)) return [`piece ${cut.level.kOfPiece}, which it is levelled to, has no cut on disk`];
    const o = decode(other);
    kOfPieceDb = Math.round(kLevelDb(o.mono, o.rate) * 100) / 100;
  }
  const first = makeWordCut(d, cut, ctx.checks, kOfPieceDb);
  if (!first.ok) return first.why;
  const f2 = (x) => x.toFixed(2);
  const made = holdPeak(id, ctx.truePeakMaxDb, (x) => {
    const m = x ? makeWordCut(d, { ...cut, level: "peak" in cut.level ? { peak: cut.level.peak + x } : { k: (cut.level.k ?? kOfPieceDb) + x } }, ctx.checks, null) : first;
    const own = cutFile(ctx, row.id, p.n);
    fs.mkdirSync(path.dirname(own), { recursive: true });
    fs.writeFileSync(own, wordCutWav(m.chans, d.rate, wavHeader));
    const fl = {};
    for (const set of ctx.sets) {
      const file = path.join(ctx.shipDir, set.name, "sfx", `${id}.${set.ext}`);
      encode(own, file, set, set.sfx);
      fl[set.name] = fileFacts(ctx.root, file, { mono: m.mono, rate: d.rate, gainDb: 0 }, ctx.checks);
    }
    return { files: fl, own, m };
  });
  const m = made.m;
  const files = made.files;
  const own = made.own;
  const seconds = first.before.seconds;
  const said = ctx.wordCutWords?.[id];
  const ownSha = sha(own).slice(0, 16);
  const heard = said && said.sha16 === ownSha ? said : null;
  const readBackFlag = ctx.sets.filter((set) => files[set.name] && files[set.name].readBack && !files[set.name].readBack.pass).map((set) => `the read-back of its ${set.name} file from disk did not pass (${files[set.name].readBack.lines.filter((l) => l.startsWith("FAIL")).join("; ").slice(0, 400)})`);
  const stretch = d.mono.subarray(Math.round(cut.start * d.rate), Math.round(cut.end * d.rate));
  const levelWords = "peak" in cut.level ? `its loudest sample of either channel, after the fades, is brought to ${cut.level.peak} dBFS` : cut.level.kOfPiece ? `it is brought to the level piece ${cut.level.kOfPiece} of the row ships at, ${f2(kOfPieceDb)} dB by the K-weighted mean level over the whole cut with no gate (MEASURED on \`${path.relative(ctx.root, cutFile(ctx, row.id, cut.level.kOfPiece))}\`)` : `it is brought to ${f2(cut.level.k)} dB by the K-weighted mean level over the whole cut with no gate`;
  const wordCut = {
    by: cut.by,
    take: path.relative(ctx.root, src),
    takeSha16: cut.sha16,
    how: cut.how,
    filter: cut.filter ? `high-pass, order ${cut.filter.order}, ${cut.filter.hz} Hz, Q ${cut.filter.q}, over the whole take before the trim` : null,
    start: cut.start,
    end: cut.end,
    fadeIn: cut.fadeIn,
    fadeOut: cut.fadeOut,
    marks: first.marks.map((k) => ({ name: k.name, pass: k.pass, detail: k.detail })),
    kit: first.kit.map((k) => ({ name: k.name, pass: k.pass, detail: k.detail })),
    beforeFades: { kDb: r3(first.before.kDb), peakDb: r3(first.before.peakDb), sliceSpreadDb: r3(first.before.spreadDb) },
    level: cut.level,
    ...(kOfPieceDb !== null ? { kOfPieceDb } : {}),
    shipped: { kDb: r3(m.after.kDb), peakDb: r3(m.after.peakDb), peakAnyChannelDb: r3(m.after.peakAnyDb) },
    // The manager's call M76: every answer word for word, the count of asks, and whether the answer in force describes a sound.
    described: heard ? describedOf(heard) : null,
  };
  const gainDb = Math.round((first.gainDb + made.extraDb) * 100) / 100;
  // The card's line (kit/addenda/013, section 3.6: "Each card says the piece is cut from a longer take, and the ash's cards name the filter").
  const cardLine = `Cut from a longer take (${cut.take}, ${cut.start} to ${cut.end} s of ${d.seconds.toFixed(2)} s)${cut.filter ? `, after one high-pass filter over the whole take (second order, ${cut.filter.hz} Hz, Q ${cut.filter.q})` : ""}. ${cut.by}.`;
  entries.push({ id, cardLine, row: row.id, kind: row.kind, group: row.group, take: 1, piece: p.n, road: "a cut by the manager's word (kit/addenda/013)", eventKind: ek.kind, source: path.relative(ctx.root, own), take_file: cut.take, machineChecks: "passed", gainDb, cut: { start: r3(cut.start), end: r3(cut.end) }, sounding: { start: r3(m.sounding.start), end: r3(m.sounding.end) }, seconds: r3(seconds), held: 1, loudDb: r1(loudDb(stretch, d.rate)), brightHz: Math.round(brightHz(m.mono, d.rate)), ...(readBackFlag.length ? { listenFirst: readBackFlag } : {}), files, wordCut, ...(made.peakHold ? { peakHold: made.peakHold } : {}) });
  lines.push(`- \`${id}\`: A CUT BY THE MANAGER'S WORD, at no cost (${cut.by}), in place of the old piece. From the take \`${path.relative(ctx.root, src)}\` (sha256 ${cut.sha16}, bought on Brandon's note of Dec 2, 2026, about 12:30 PM MT). How: ${cut.how}. The stretch ${cut.start} to ${cut.end} s of the take (${seconds.toFixed(3)} s), faded in over ${cut.fadeIn} s and out over ${cut.fadeOut} s.`);
  lines.push(`- \`${id}\`: the marks of kit/addenda/012 on the cut, MEASURED before its fades on the mean of the two channels: ${first.marks.map((k) => `${k.pass ? "PASS" : "MISS"}: ${k.name}: ${k.detail}`).join("; ")}. The kit's own lines on the cut as it ships: ${first.kit.map((k) => `${k.pass ? "PASS" : "FAIL"}: ${k.name}: ${k.detail}`).join("; ")}. Its 10 ms slices spread by ${f2(first.before.spreadDb)} dB (standard deviation).`);
  lines.push(`- \`${id}\`: the level, a starting number: ${levelWords}. As cut it read ${f2(first.before.kDb)} dB by that measure with a peak of ${f2(first.before.peakDb)} dBFS; it is turned ${gainDb >= 0 ? "up" : "down"} ${f2(Math.abs(gainDb))} dB; as it ships the cut reads ${f2(m.after.kDb)} dB with a peak of ${f2(m.after.peakDb)} dBFS (the louder channel ${f2(m.after.peakAnyDb)} dBFS). MEASURED. ${ctx.sets.map((st) => `\`${files[st.name].file}\` (${files[st.name].bytes} bytes, decodes to ${files[st.name].seconds} s, loudest decoded sample ${files[st.name].peakDb} dB; ${readBackWords(files[st.name])})`).join("; ")}.`);
  lines.push(`- \`${id}\`: ${heard ? `described blind by a tool, with no ElevenLabs credit and no ledger row; what the listening tool itself costs the account is UNKNOWN (STATED by ${heard.tool}, ${heard.when}; not a hearing; it fails nothing): a copy of the cut, byte for byte (sha256 ${heard.sha16}), under a name that says nothing, with the one question "${heard.question}". Its words: "${heard.words}". Asked ${describedOf(heard).asks} time${describedOf(heard).asks === 1 ? "" : "s"}; every answer in the order asked: ${describedOf(heard).answers.map((a) => `"${a.words}" (${a.when})`).join("; ")}. The answer in force ${describedOf(heard).describesASound ? "describes a sound" : "describes NO sound: a card says the listening tool gave no description of this piece"} (the manager's call M76)` : `no blind description of this cut is on file (pipeline/sound/word-cut-described.json holds none for sha256 ${ownSha})`}. How it sounds: UNKNOWN until Brandon has heard it.`);
  lines.push(`- \`${id}\`: ${cutWords(ctx, own, "the filter where the row has one, the stretch, the two fades, the level")}`);
  lines.push(`- \`${id}\`: the card's line (the list's field \`cardLine\`): ${cardLine}`);
  if (made.peakHold) lines.push(peakHoldWords(id, made.peakHold));
  return null;
};

/**
 * Ships one piece of a `perf` take: its own lossless cut, then both sets. `all` are the take's pieces, `p` the
 * one to ship, `before` the end of the kept piece before it in the same take (0 for the first). `flags` are
 * reasons to listen to it first that the caller already has. Pushes the entry and the record's lines.
 */
const shipPerfPiece = ({ row, ctx, src, d, g, gainNote, take, base, all, p, before, pieceNumber, entries, lines, flags = [], takeWords = null }) => {
  const prevAll = all[all.indexOf(p) - 1];
  const nextAll = all[all.indexOf(p) + 1];
  const start = Math.max(prevAll ? (prevAll.end + p.start) / 2 : 0, before, p.start - PIECE.lead);
  const end = Math.min(nextAll ? (p.end + nextAll.start) / 2 : d.seconds, p.end + PIECE.tail);
  const seconds = end - start;
  const id = `${row.id}.${pieceNumber}`;
  const filters = [...g.filters, `afade=t=in:st=0:d=${PIECE.fadeIn}`, `afade=t=out:st=${Math.max(0, seconds - PIECE.fadeOut)}:d=${PIECE.fadeOut}`];
  const made = holdPeak(id, ctx.truePeakMaxDb, (x) => {
    const cut = renderCut(src, cutFile(ctx, row.id, pieceNumber), { start, seconds, filters: x ? [...filters, `volume=${x}dB`] : filters });
    const fl = {};
    for (const set of ctx.sets) {
      const out = path.join(ctx.shipDir, set.name, "sfx", `${id}.${set.ext}`);
      encode(cut, out, set, set.sfx);
      fl[set.name] = fileFacts(ctx.root, out, { mono: d.mono.subarray(Math.round(start * d.rate), Math.round(end * d.rate)), rate: d.rate, gainDb: g.gainDb + x }, ctx.checks);
    }
    return { files: fl, own: cut };
  });
  const files = made.files;
  const own = made.own;
  const held = made.peakHold ? { gainDb: r1(g.gainDb + made.extraDb), peakHold: made.peakHold } : {};
  // A piece a measure names (pipeline/sound/measured-flags.json): it ships as it is and is listened to first.
  const named = ctx.measuredFlags?.[id];
  const first = [...(typeof flags === "function" ? flags(id) : flags), ...(named ? [`${MEASURE_FLAG} (${named.call}): ${named.words}`] : [])];
  if (first.length) {
    held.listenFirst = first;
    for (const x of first) lines.push(`- LISTEN TO FIRST at Review stop 2: \`${id}\` ${x}`);
  }
  lines.push(`- \`${id}\`: ${cutWords(ctx, own, "the stretch, the two fades, the level")}`);
  if (made.peakHold) lines.push(peakHoldWords(id, made.peakHold));
  entries.push({ id, ...base, source: path.relative(ctx.root, own), take_file: path.basename(src), piece: p.n, cut: { start: r3(start), end: r3(end) }, sounding: { start: r3(p.start - start), end: r3(p.end - start) }, seconds: r3(seconds), files, ...held });
  lines.push(`- \`${id}\`: ${takeWords ?? `take ${take}`}, piece ${p.n}, its sounding part ${p.start.toFixed(3)} to ${p.end.toFixed(3)} s; cut ${start.toFixed(3)} to ${end.toFixed(3)} s (${seconds.toFixed(3)} s: ${PIECE.lead} s of the silence before it and ${PIECE.tail} s after), faded in over ${PIECE.fadeIn} s and out over ${PIECE.fadeOut} s; ${gainNote}; ${ctx.sets.map((s) => `\`${files[s.name].file}\` (${files[s.name].bytes} bytes, decodes to ${files[s.name].seconds} s; ${readBackWords(files[s.name])})`).join("; ")}`);
};

/**
 * Ships a `perf` row named in pipeline/sound/whole-events.json (the lead's Decision B82; lib/events.mjs): the
 * whole events of its first take, and where they are fewer than the row keeps, the loudest whole stretches of
 * its one remake beside them. A stretch named not a whole event does not ship. Where the row is still short it
 * ships the whole events it has and its first piece says so. No call is made and no file under source/ changes.
 */
const shipWholeEvents = (row, we, ctx) => {
  const entries = [];
  const lines = [];
  const notShipped = [];
  const read = (file, from) => {
    const src = path.join(ctx.sourceDir, file);
    if (!fs.existsSync(src)) return null;
    const d = decode(src);
    const slice = ctx.checks.levelWindowSeconds;
    const all = cutPerf(d.mono, d.rate, ctx.checks).map((p, i) => ({ ...p, n: i + 1, beginsWithFile: p.start < slice / 2, endsWithFile: p.end > d.seconds - slice / 2, peakDb: db(peak(d.mono.subarray(Math.round(p.start * d.rate), Math.round(p.end * d.rate)))) }));
    const samplePeak = r1(db(peak(d.mono)));
    const g = gainFor(src, ctx.truePeakMaxDb, ctx.checks.peakMinDb, samplePeak);
    const gainNote = g.gainDb < 0 ? `turned down ${-g.gainDb} dB (true peak ${g.truePeak} dB, over ${ctx.truePeakMaxDb} dB)` : g.gainDb > 0 ? `TURNED UP ${g.gainDb} dB at no cost (a quiet take: its loudest sample is ${samplePeak} dB, under ${ctx.checks.peakMinDb} dB and not under ${NOT_SILENT_MIN_DB} dB; kit/addenda/007, M13)` : `not turned down or up (true peak ${g.truePeak} dB)`;
    return { file, from, src, d, all, g, gainNote, samplePeak };
  };
  const first = read(`${row.id}.take${we.take}.wav`, "first");
  if (!first) return { entries, lines, notShipped };
  const second = read(`${row.id}.take${we.take}.remake.wav`, "second");
  const plan = planWholeEvents({ keep: row.keep, first: { file: first.file, pieces: first.all }, second: second ? { file: second.file, pieces: second.all } : null, notWhole: we.notWhole });
  lines.push(`- The row's pieces are counted as whole events (${we.decision}; \`pipeline/sound/whole-events.json\`): \`${first.file}\` holds ${plan.firstWhole} of the ${row.keep} the row keeps${second ? `; ${plan.fromSecond} ${plan.fromSecond === 1 ? "is" : "are"} taken from its one remake \`${second.file}\`, the loudest whole stretch${plan.fromSecond === 1 ? "" : "es"} first (Decision B19); a stretch of the remake counts only where its peak lies no more than ${WHOLE_EVENT_UNDER_LOUDEST_DB} dB under that take's loudest stretch (the build's number, not the kit's: the lead's ruling B88)` : "; the row has no remake on disk"}`);
  for (const take of [first, second].filter(Boolean)) for (const p of take.all) lines.push(`- \`${take.file}\`, stretch ${p.n}: ${p.start.toFixed(2)} to ${p.end.toFixed(2)} s, peak ${r1(p.peakDb)} dB (${r1(take.samplePeak - p.peakDb)} dB under the take's peak)${plan.kept.some((k) => k.file === take.file && k.n === p.n) ? ": ships" : `: NOT SHIPPED, ${plan.left.find((k) => k.file === take.file && k.n === p.n)?.why}`}`);
  const short = plan.short ? `${EVENTS_SHORT} (${we.decision}): ${shortWords(plan.firstWhole, we.take, row.keep)}${second ? `; its remake \`${second.file}\` adds ${plan.fromSecond}` : ""}. The row ships ${plan.kept.length} piece${plan.kept.length === 1 ? "" : "s"}; nothing more is bought for it without the lead's word` : null;
  if (short) lines.push(`- ${short}`);
  let pieceNumber = 0;
  const lastEnd = { first: 0, second: 0 };
  for (const k of plan.kept) {
    const take = k.from === "first" ? first : second;
    const p = take.all.find((x) => x.n === k.n);
    pieceNumber++;
    const state = ctx.state ? ctx.state(row.id, we.take) : null;
    const base = { row: row.id, kind: row.kind, group: row.group, take: we.take, source: path.relative(ctx.root, take.src), machineChecks: state === null ? "not read" : state === "bought" ? "passed" : `the row's whole events are counted over the take and its remake (${we.decision}); the ledger says: ${state}`, gainDb: take.g.gainDb };
    const flags = [
      ...(short && pieceNumber === 1 ? [short] : []),
      ...(k.from === "second" ? [`${EVENT_FROM_REMAKE} (${we.decision}): \`${second.file}\`, stretch ${p.n}, ${p.start.toFixed(2)} to ${p.end.toFixed(2)} s, peak ${r1(p.peakDb)} dB; the first take's whole events peak ${plan.kept.filter((x) => x.from === "first").map((x) => r1(first.all.find((y) => y.n === x.n).peakDb)).join(", ")} dB. It comes from another call than the row's other pieces and is not brought to their level. UNKNOWN whether it is heard as the same kind of event${we.remakeEvidence ? `. ${we.remakeEvidence}` : ""}`] : []),
    ];
    shipPerfPiece({ row, ctx, src: take.src, d: take.d, g: take.g, gainNote: take.gainNote, take: we.take, base, all: take.all, p, before: lastEnd[k.from], pieceNumber, entries, lines, flags, takeWords: k.from === "first" ? `take ${we.take}` : `the remake of take ${we.take}` });
    lastEnd[k.from] = p.end;
  }
  return { entries, lines, notShipped };
};

/**
 * Ships one sound row: every take it has on disk, into both sets. Returns the row's entries for the manifest
 * and the lines for its record. `ctx`: { root, sourceDir, shipDir, sets, checks, truePeakMaxDb, workDir }.
 */
export const shipSound = (row, ctx) => {
  const entries = [];
  const lines = [];
  const notShipped = [];
  let pieceNumber = 0;
  clearCuts(ctx, row.id);
  // A row whose pieces are counted as whole events over a take and its remake (Decision B82).
  if (row.kind === "perf" && ctx.wholeEvents?.[row.id]) return shipWholeEvents(row, ctx.wholeEvents[row.id], ctx);
  // A row bought one event a call (Decision B19): its pieces are their own files.
  if (row.kind === "perf" && Array.from({ length: row.keep ?? 0 }, (_, i) => keptPieceFile(ctx.sourceDir, row.id, i + 1)).some(Boolean)) {
    const byPieces = shipPieces(row, ctx);
    if (byPieces.entries.length || !keptTake(ctx.sourceDir, row.id, 1)) return byPieces;
    lines.push(...byPieces.lines);
    notShipped.push(...byPieces.notShipped);
    return { entries, lines, notShipped };
  }
  for (let take = 1; take <= row.takes; take++) {
    let src = keptTake(ctx.sourceDir, row.id, take);
    if (!src) continue;
    // kit/addenda/009, section 6 (M28; Decision B38): a row with remakes the manager answered for ships the remakes
    // that pass his measures, and only them; if none passes (or one is not judged yet) the first takes ship as before.
    let managerFlag = null;
    const mr = ctx.managerRemake ? ctx.managerRemake(row.id) : null;
    if (mr && mr.ships[take]) {
      const firstFile = path.join(ctx.sourceDir, `${row.id}.take${take}.wav`);
      const v = mr.takes[take];
      const said = v ? `${v.lines.map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}${l.detail ? ` (${l.detail})` : ""}`).join("; ")}; the three descriptions (STATED by a tool): ${v.answers.map((a) => `"${a}"`).join(", ") || "none yet"}` : "its remake is not bought";
      if (mr.ships[take] === "nothing") {
        const why = `take ${take}: its remake by the manager's answer ${mr.call} (\`${v.file}\`) did not pass his measures, and another remake of the row did: the row ships the remakes that pass, and only them (${said}). Both files are kept for Brandon`;
        notShipped.push({ row: row.id, take, why });
        lines.push(`- Take ${take}: NOTHING SHIPS: ${why}`);
        continue;
      }
      if (mr.ships[take] === "first") {
        if (fs.existsSync(firstFile)) src = firstFile;
        if (mr.state === "no remake passed") managerFlag = `${REMAKE_NONE} (${mr.call}): the first take ships as before, the row heads the list and goes back to the manager; no third buy. Its remake \`${v.file}\`: ${said}`;
        lines.push(`- Take ${take}: the first take ships (${mr.state}; the manager's answer ${mr.call}). ${said}`);
      } else {
        src = path.join(ctx.sourceDir, v.file);
        const w = (x) => `first sound at ${x.where.first} s, loudest at ${x.where.loudest} s; the tool's words (STATED by a tool, not a hearing): ${x.answers.map((a) => `"${a}"`).join(", ") || "none"}`;
        managerFlag = mr.later
          ? `${REMAKE_BY_CALL} (${mr.later.call}, in place of the last two sentences of ${mr.call} on this row): the remake \`${v.file}\` ships in place of the first take until ${mr.later.until}; no trim and no edit beyond what every shipped file gets; no third buy. The remake: ${w(v)}. The first take \`${v.first?.file}\`, kept and offered to Brandon beside it, is a take not kept: ${v.first ? w(v.first) : "not on disk"}. By the measures of ${mr.call} the remake: ${v.lines.map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}${l.detail ? ` (${l.detail})` : ""}`).join("; ")}`
          : `${REMAKE_SHIPS} (${mr.call}): \`${v.file}\` passed his measures and ships; the first take is a take not kept and its file stays for Brandon. ${said}`;
        lines.push(`- Take ${take}: ${managerFlag}`);
      }
    }
    // kit/addenda/009, section 7 (M26): a remake bought on a description alone is a take not kept; the first take,
    // which passed its measured checks, is the one that ships, first among those to listen to first.
    let restored = null;
    {
      const firstFile = path.join(ctx.sourceDir, `${row.id}.take${take}.wav`);
      if (src !== firstFile && ctx.firstTakeShips && ctx.firstTakeShips(row.id, take) && fs.existsSync(firstFile)) {
        restored = `${FIRST_TAKE_SHIPS}: \`${path.basename(firstFile)}\` passed its measured checks and ships; its remake \`${path.basename(src)}\`, bought on a blind description alone, is a take not kept (kit/addenda/009, sections 6 and 7, M25 and M26)`;
        lines.push(`- Take ${take}: ${restored}`);
        src = firstFile;
      }
    }
    // A third take the kit's checks passed and the lead holds (lib/thirdhold.mjs; B3628, Dec 8, 2026) ships nothing,
    // whatever the ledger says of it: the hold is read ahead of the take's state.
    {
      const hold = thirdHold(row.id, take, src);
      if (hold) {
        const why = thirdHoldWords(take, hold);
        notShipped.push({ row: row.id, take, why });
        lines.push(`- Take ${take}: NOTHING SHIPS: ${why}`);
        continue;
      }
    }
    // A take whose machine checks did not pass ships nothing (the lead, Dec 2, 2026, 1:31 AM MT): the take failed
    // and so did its one remake. The source stays under audio/ for Brandon to hear at Review stop 2.
    if (ctx.state && ctx.state(row.id, take) === "failed") {
      const described = ctx.byDescription ? ctx.byDescription(row.id, take) : [];
      const why = described.length
        ? `take ${take} and its one remake did not pass (failed two of three blind descriptions, kit/addenda/006: ${described.map((f) => `\`${f}\``).join(" and ")}): a take whose checks did not pass ships nothing (kit/12-SOUND.md, section 6; kit/addenda/008), the game treats the row as a stand-in, and the row is with the manager; no further call is made for it`
        : src.endsWith(".third.wav")
          ? `take ${take}, its one remake and its one third take on the lead's word (\`${path.basename(src)}\`) did not pass the machine checks: a take whose checks did not pass ships nothing, there is no fourth buy, and the game treats the row as a stand-in`
          : `take ${take} (\`${path.basename(src)}\`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in`;
      notShipped.push({ row: row.id, take, why });
      lines.push(`- Take ${take}: NOTHING SHIPS: ${why}`);
      continue;
    }
    let d = decode(src);
    // A row of several pieces whose kept take does not hold its pieces ships nothing: a whole take of many events
    // never ships as one event's file. The game treats the row as a stand-in until the row is mended.
    if (row.kind === "perf" && cutPerf(d.mono, d.rate, ctx.checks).length < (row.keep ?? 1)) {
      const found = cutPerf(d.mono, d.rate, ctx.checks).length;
      const why = `the kept take ${take} (\`${path.basename(src)}\`) holds ${found} piece${found === 1 ? "" : "s"} of the ${row.keep} the row keeps (silence ${ctx.checks.silenceBelowPeakDb} dB under the peak for ${ctx.checks.perfGapMinSeconds} s; a stretch under ${PIECE_MIN_SECONDS} s is not a piece): no piece ships and the game treats the row as a stand-in`;
      notShipped.push({ row: row.id, take, why });
      lines.push(`- Take ${take}: NOTHING SHIPS: ${why}`);
      continue;
    }
    // A third take that ships as a cut (lib/thirdhold.mjs; the lead's B3654 B, Dec 8, 2026). The cut is made here
    // from the kept take, at no call, and read by the kit's checks as they stand; it, and not the take, goes on
    // down this road. A kept file of other bytes than the take the ruling was made on is not cut and ships nothing.
    const takeSrc = src;
    let thirdCutFlag = [];
    let thirdCutFacts = null;
    const cutDef = row.kind === "one" ? thirdCut(row.id, take, src) : null;
    if (cutDef) {
      const takeSha = sha(src);
      const nothing = (why) => {
        notShipped.push({ row: row.id, take, why });
        lines.push(`- Take ${take}: NOTHING SHIPS: ${why}`);
      };
      if (takeSha !== cutDef.sha256) {
        nothing(`take ${take}: the kept file \`${path.basename(src)}\` has other bytes (sha256 ${takeSha.slice(0, 16)}) than the take ${cutDef.rule} was made on (sha256 ${cutDef.sha256.slice(0, 16)}): it is not cut, and a take that is not the one ruled on ships nothing; the game treats the row as a stand-in`);
        continue;
      }
      const own = checksFor(row, ctx.checks, path.basename(src));
      const asBought = checkOne(d.mono, d.rate, own)[0];
      const m = makeThirdCut(d.chans, d.rate, cutDef);
      fs.mkdirSync(ctx.workDir, { recursive: true });
      const cutWav = path.join(ctx.workDir, `${row.id}.take${take}.thirdcut.wav`);
      fs.writeFileSync(cutWav, wordCutWav(m.chans, d.rate, wavHeader));
      const cd = decode(cutWav);
      const kit = checkSound(cd.mono, cd.rate, row, own).map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
      if (kit.some((l) => l.startsWith("FAIL"))) {
        fs.rmSync(cutWav, { force: true });
        nothing(`take ${take}: the cut of \`${path.basename(src)}\` by ${cutDef.rule} did not pass the kit's checks as they stand (${kit.filter((l) => l.startsWith("FAIL")).join("; ")}): a cut whose checks did not pass ships nothing, there is no fourth buy, and the game treats the row as a stand-in`);
        continue;
      }
      thirdCutFacts = { by: cutDef.rule, held: cutDef.held, take: path.relative(ctx.root, src), takeSha256: takeSha, takeSeconds: r3(d.seconds), takeAsBought: `${asBought.pass ? "PASS" : "FAIL"}: ${asBought.name}: ${asBought.detail}`, out: { from: cutDef.out.from, to: cutDef.out.to }, fadeSeconds: cutDef.fadeSeconds, removedSeconds: r3(m.removedSeconds), cutSeconds: r3(m.cutSeconds), padSeconds: r3(m.padSeconds), seconds: r3(m.seconds), checks: kit };
      thirdCutFlag = [thirdCutWords(cutDef, m, takeSha.slice(0, 16))];
      lines.push(`- LISTEN TO FIRST at Review stop 2: \`${row.takes > 1 ? `${row.id}.${take}` : row.id}\` IS ${thirdCutFlag[0]}`);
      lines.push(`- Take ${take}: the take as it was bought, by the check as it stands: ${thirdCutFacts.takeAsBought}`);
      lines.push(`- Take ${take}: the kit's checks on the cut (${m.seconds.toFixed(3)} s): ${kit.join("; ")}`);
      src = cutWav;
      d = cd;
    }
    // A take that ships as a head cut (lib/headcut.mjs; the lead's B4321, Dec 8, 2026): its sound starts late in
    // its file, and the game starts a file on the tick of the thing seen. The cut is made here from the kept take,
    // at no call, and read by the kit's four checks as they stand; it, and not the take, goes on down this road.
    // A kept file of other bytes than the take the ruling was made on is not cut and ships nothing; a cut that
    // fails a check ships nothing (B4321 (2)). `ctx.headCuts`: a test gives its own table.
    let headCutFacts = null;
    const headDef = row.kind === "one" && !cutDef ? headCut(row.id, take, src, ctx.headCuts ?? HEAD_CUT) : null;
    if (headDef) {
      const takeSha = sha(src);
      const nothing = (why) => {
        notShipped.push({ row: row.id, take, why });
        lines.push(`- Take ${take}: NOTHING SHIPS: ${why}`);
      };
      if (takeSha !== headDef.sha256) {
        nothing(`take ${take}: the kept file \`${path.basename(src)}\` has other bytes (sha256 ${takeSha.slice(0, 16)}) than the take ${headDef.rule} was made on (sha256 ${headDef.sha256.slice(0, 16)}): its head is not cut, and a take that is not the one ruled on ships nothing; the game treats the row as a stand-in`);
        continue;
      }
      const own = checksFor(row, ctx.checks, path.basename(src));
      const say = (l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`;
      const takeChecks = checkSound(d.mono, d.rate, row, own).map(say);
      const m = makeHeadCut(d.chans, d.rate, headDef);
      fs.mkdirSync(ctx.workDir, { recursive: true });
      const cutWav = path.join(ctx.workDir, `${row.id}.take${take}.headcut.wav`);
      fs.writeFileSync(cutWav, wordCutWav(m.chans, d.rate, wavHeader));
      const cd = decode(cutWav);
      const kit = checkSound(cd.mono, cd.rate, row, own).map(say);
      const words = headCutWords(headDef, m, takeSha.slice(0, 16));
      if (kit.some((l) => l.startsWith("FAIL"))) {
        fs.rmSync(cutWav, { force: true });
        nothing(`take ${take}: ${words}. The kit's four checks on the cut (${m.seconds.toFixed(3)} s): ${kit.join("; ")}. A cut that fails a check ships nothing (${headDef.rule}, (2)): the id stays off the ship, there is no second call, and the game treats the row as a stand-in. The take as it was bought: ${takeChecks.join("; ")}`);
        continue;
      }
      headCutFacts = { by: headDef.rule, take: path.relative(ctx.root, src), takeSha256: takeSha, takeSeconds: r3(d.seconds), takeChecks, from: headDef.from, riseSeconds: headDef.riseSeconds, removedSeconds: r3(m.removedSeconds), cutSeconds: r3(m.cutSeconds), padSeconds: r3(m.padSeconds), seconds: r3(m.seconds), checks: kit };
      lines.push(`- \`${row.takes > 1 ? `${row.id}.${take}` : row.id}\` IS ${words}`);
      lines.push(`- Take ${take}: the take as it was bought, by the kit's four checks: ${takeChecks.join("; ")}`);
      lines.push(`- Take ${take}: the kit's four checks on the cut (${m.seconds.toFixed(3)} s): ${kit.join("; ")}`);
      src = cutWav;
      d = cd;
    }
    const samplePeak = r1(db(peak(d.mono)));
    const g = gainFor(src, ctx.truePeakMaxDb, ctx.checks.peakMinDb, samplePeak);
    const gainNote = g.gainDb < 0 ? `turned down ${-g.gainDb} dB (true peak ${g.truePeak} dB, over ${ctx.truePeakMaxDb} dB)` : g.gainDb > 0 ? `TURNED UP ${g.gainDb} dB at no cost (a quiet take: its loudest sample is ${samplePeak} dB, under ${ctx.checks.peakMinDb} dB and not under ${NOT_SILENT_MIN_DB} dB; kit/addenda/007, M13)` : `not turned down or up (true peak ${g.truePeak} dB)`;
    const base = { row: row.id, kind: row.kind, group: row.group, take, source: path.relative(ctx.root, takeSrc), machineChecks: ctx.state ? (ctx.state(row.id, take) === "failed" ? "NOT PASSED by the take or by its one remake: the row is marked failed; the file ships so that Brandon can hear it at Review stop 2" : ctx.state(row.id, take) === "remake due" ? "not passed: its one remake is due" : "passed") : "not read", gainDb: g.gainDb };
    if (row.kind === "perf") {
      const { all, kept } = keptPieces(d.mono, d.rate, row, ctx.checks);
      for (const p of all.filter((x) => x.leftOut)) lines.push(`- Take ${take}, piece ${p.n} (${p.start.toFixed(2)} to ${p.end.toFixed(2)} s): not kept, ${p.leftOut}`);
      kept.forEach((p, i) => {
        pieceNumber++;
        shipPerfPiece({ row, ctx, src, d, g, gainNote, take, base, all, p, before: i === 0 ? 0 : kept[i - 1].end, pieceNumber, entries, lines });
      });
      continue;
    }
    const id = row.takes > 1 ? `${row.id}.${take}` : row.id;
    let parts = soundingParts(d.mono, d.rate, ctx.checks);
    let sounding = parts.length ? { start: r3(parts[0].start), end: r3(parts[parts.length - 1].end) } : null;
    const isLoop = row.loop === true || row.kind === "loop";
    const files = {};
    let loop = null;
    let ownCut = null;
    // kit/addenda/008, section 3.3 (Decision B20): a loop whose whole take fails only its two ends ships the
    // stretch that passes, its ends joined by a crossfade. The cut is made again here from the kept take, the
    // same way the check made it; the kept take itself is not changed.
    let loopFlag = [];
    // kit/addenda/013, section 3.4 (M64): a loop named in WORD_LOOPS is cut again from its own take for a fault
    // inside it, at no cost: the stretch through the take's own join, its two new ends joined by that same crossfade.
    const wordLoopDef = isLoop ? wordLoopOf(row.id) : null;
    let wordLoop = null;
    if (wordLoopDef) {
      const takeSha = sha(src).slice(0, 16);
      const wholeEven = loopEvenness(d.mono, d.rate);
      const m = takeSha === wordLoopDef.sha16 ? makeWordLoop(d, wordLoopDef, ctx.checks) : null;
      if (m && m.ok) {
        fs.mkdirSync(ctx.workDir, { recursive: true });
        const cutWav = path.join(ctx.workDir, `${id}.loopcut.wav`);
        fs.writeFileSync(cutWav, wordCutWav(m.chans, d.rate, wavHeader));
        const f2 = (v) => v.toFixed(2);
        wordLoop = { by: wordLoopDef.by, ...(wordLoopDef.why ? { why: wordLoopDef.why } : {}), take: path.relative(ctx.root, src), takeSha16: takeSha, takeSeconds: r3(d.seconds), from: wordLoopDef.from, to: wordLoopDef.to, stretchSeconds: r3(m.stretchSeconds), fadeSeconds: r3(m.x / d.rate), law: m.law, lawsTried: m.lawsTried, seconds: r3(m.seconds), crossfade: { db: r1(m.crossfade.db), lo: r1(m.crossfade.lo), hi: r1(m.crossfade.hi), pass: m.crossfade.pass }, marks: m.even.map((l) => ({ name: l.name, pass: l.pass, detail: l.detail })), wholeTake: { sliceMaxOverDb: r1(wholeEven.sliceMaxOverDb), sliceMedianDb: r1(wholeEven.sliceMedianDb), over: wholeEven.over.map((o) => ({ start: r3(o.start), end: r3(o.end), overDb: r1(o.overDb) })) }, sets: {} };
        loopFlag = [`cut again at no cost for a fault inside the loop (${wordLoopDef.by}): from the take \`${path.relative(ctx.root, src)}\` (sha256 ${takeSha}, ${d.seconds.toFixed(3)} s), whose 10 ms slices stand up to ${wholeEven.sliceMaxOverDb.toFixed(1)} dB over the median slice (${wholeEven.over.map((o) => `${f2(o.start)} to ${f2(o.end)} s, ${o.overDb.toFixed(1)} dB`).join("; ")}), a sound that would come round every ${d.seconds.toFixed(0)} s; kept is the stretch from ${wordLoopDef.from} s on through the take's own join (${d.seconds.toFixed(3)} s is 0 s) to ${wordLoopDef.to} s, ${m.stretchSeconds.toFixed(2)} s in all; its two new ends are joined by a crossfade of ${f2(m.x / d.rate)} s made inside the stretch (${m.law}; fade laws tried: ${m.lawsTried.join(", then ")}; kit/addenda/008, section 3.3), so the loop is ${m.seconds.toFixed(3)} s long and holds nothing of the take from ${wordLoopDef.to} to ${wordLoopDef.from} s; the level across the crossfade is ${m.crossfade.db.toFixed(1)} dB, and stretches of the same length elsewhere in the loop run from ${m.crossfade.lo.toFixed(1)} to ${m.crossfade.hi.toFixed(1)} dB`];
        lines.push(`- \`${id}\`: THE LOOP IS ${loopFlag[0].toUpperCase().slice(0, 9)}${loopFlag[0].slice(9)}`);
        if (wordLoopDef.why) lines.push(`- \`${id}\`: why this stretch and not the longest (kit/addenda/008, section 3.3, names "the longest stretch"): ${wordLoopDef.why}`);
        lines.push(`- \`${id}\`: the pass marks of M64 on the new loop (starting numbers; MEASURED on the mean of the two channels): ${m.even.map((l) => `${l.pass ? "PASS" : "MISS"}: ${l.name}: ${l.detail}`).join("; ")}`);
        src = cutWav;
        d = decode(cutWav);
        parts = soundingParts(d.mono, d.rate, ctx.checks);
        sounding = parts.length ? { start: r3(parts[0].start), end: r3(parts[parts.length - 1].end) } : null;
      } else lines.push(`- \`${id}\`: THE LOOP IS NOT CUT AGAIN (${wordLoopDef.by}), and the row keeps its whole take: ${m ? m.why.join("; ") : `the take has other bytes (sha256 ${takeSha}) than the addendum names (${wordLoopDef.sha16})`}`);
    }
    if (isLoop && !wordLoop) {
      const bad = checkLoop(d.mono, d.rate, ctx.checks).filter((l) => !l.pass);
      const cut = bad.length === 1 && bad[0].name === "the loop's two ends" ? loopCut(d.mono, d.rate, row, ctx.checks) : null;
      if (cut && cut.loop) {
        fs.mkdirSync(ctx.workDir, { recursive: true });
        const cutWav = path.join(ctx.workDir, `${id}.loopcut.wav`);
        const chans = d.chans.map((c) => crossfadeLoop(c, cut.a, cut.b, cut.x, cut.law));
        const pcm = Buffer.alloc(chans[0].length * d.channels * 2);
        for (let i = 0; i < chans[0].length; i++) for (let c = 0; c < d.channels; c++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(chans[c][i] * 32768))), (i * d.channels + c) * 2);
        fs.writeFileSync(cutWav, Buffer.concat([wavHeader(pcm.length, d.rate, d.channels), pcm]));
        loopFlag = [`cut again at no cost (kit/addenda/008, section 3.3; Decision B20): the whole take (\`${path.basename(src)}\`, ${d.seconds.toFixed(3)} s) failed only its two ends (${bad[0].detail}); kept is its stretch ${cut.start.toFixed(2)} to ${cut.end.toFixed(2)} s, the first ${cut.start.toFixed(2)} s and the last ${(d.seconds - cut.end).toFixed(2)} s cut away, the ends joined by a crossfade of ${cut.fadeSeconds.toFixed(2)} s (${cut.law}; fade laws tried: ${cut.lawsTried.join(", then ")}), a loop of ${cut.seconds.toFixed(3)} s; the level across the crossfade is ${cut.crossfade.db.toFixed(1)} dB, and stretches of the same length elsewhere in the loop run from ${cut.crossfade.lo.toFixed(1)} to ${cut.crossfade.hi.toFixed(1)} dB`];
        lines.push(`- LISTEN TO FIRST at Review stop 2: \`${id}\` ${loopFlag[0]}`);
        src = cutWav;
        d = decode(cutWav);
        parts = soundingParts(d.mono, d.rate, ctx.checks);
        sounding = parts.length ? { start: r3(parts[0].start), end: r3(parts[parts.length - 1].end) } : null;
      }
    }
    // kit/addenda/008, section 3.2: stray ticks after the main sound of a `one` take are trimmed away with the tail.
    const ownChecks = checksFor(row, ctx.checks, path.basename(src));
    const stray = !isLoop && row.kind === "one" && !checkOne(d.mono, d.rate, ownChecks)[0].pass ? strayTicks(d.mono, d.rate, ownChecks) : null;
    let shippedSeconds = d.seconds;
    let strayFlag = [];
    let heldOne = {};
    if (!isLoop) {
      const cutSeconds = stray ? Math.min(d.seconds, stray.end + STRAY_TAIL_SECONDS) : null;
      const want = cutSeconds === null ? d.mono : d.mono.subarray(0, Math.round(cutSeconds * d.rate));
      const made = holdPeak(id, ctx.truePeakMaxDb, (x) => {
        const more = x ? [`volume=${x}dB`] : [];
        const cut = renderCut(src, cutFile(ctx, row.id, take), cutSeconds === null ? { filters: [...g.filters, ...more] } : { start: 0, seconds: cutSeconds, filters: [...g.filters, ...more, `afade=t=out:st=${Math.max(0, cutSeconds - PIECE.fadeOut)}:d=${PIECE.fadeOut}`] });
        const fl = {};
        for (const set of ctx.sets) {
          const out = path.join(ctx.shipDir, set.name, "sfx", `${id}.${set.ext}`);
          encode(cut, out, set, set.sfx);
          fl[set.name] = fileFacts(ctx.root, out, { mono: want, rate: d.rate, gainDb: g.gainDb + x }, ctx.checks);
        }
        return { files: fl, own: cut };
      });
      ownCut = made.own;
      Object.assign(files, made.files);
      if (made.peakHold) {
        heldOne = { gainDb: r1(g.gainDb + made.extraDb), peakHold: made.peakHold };
        lines.push(peakHoldWords(id, made.peakHold));
      }
      if (stray) {
        shippedSeconds = cutSeconds;
        strayFlag = [`cut again at no cost (kit/addenda/008, section 3.2): ${stray.ticks.length} stray tick${stray.ticks.length === 1 ? "" : "s"} after the main sound trimmed away with the tail (${stray.ticks.map((k) => `${k.start.toFixed(2)} s for ${k.seconds.toFixed(3)} s`).join(", ")}); the main sound ends at ${stray.end.toFixed(2)} s, ${stray.hole.toFixed(2)} s of silence follow, and the file ships as 0 to ${cutSeconds.toFixed(2)} s of the take's ${d.seconds.toFixed(2)} s`];
        lines.push(`- LISTEN TO FIRST at Review stop 2: \`${id}\` ${strayFlag[0]}`);
      }
      lines.push(`- \`${id}\`: take ${take}, ${thirdCutFacts ? "the cut of the take" : headCutFacts ? "the head cut of the take" : "the whole take"} (${d.seconds.toFixed(3)} s; its sound runs ${sounding ? `${sounding.start} to ${sounding.end} s` : "nowhere"}); ${gainNote}; ${ctx.sets.map((s) => `\`${files[s.name].file}\` (${files[s.name].bytes} bytes, decodes to ${files[s.name].seconds} s; ${readBackWords(files[s.name])})`).join("; ")}`);
    } else {
      // The source's own loop check, then each set: as it is first (the first set only), wrapped if that fails.
      const n = d.mono.length;
      const sourceLines = checkLoop(d.mono, d.rate, ctx.checks);
      const sourcePass = sourceLines.every((l) => l.pass);
      const wrapN = Math.round(WRAP_SECONDS * d.rate);
      fs.mkdirSync(ctx.workDir, { recursive: true });
      const wrappedWav = path.join(ctx.workDir, `${id}.wrapped.wav`);
      // The loop's own cut: the loop itself (the stretch of Decision B20 with its crossfade, where there is one) at
      // the level that ships. The wrapped file each set is encoded from is made from it, so no filter is added there.
      ownCut = renderCut(src, cutFile(ctx, row.id, take), { filters: g.filters });
      const raw = fs.readFileSync(ownCut);
      const frame = d.channels * 2;
      const where = wavData(raw);
      if (where.bytes !== n * frame) throw new Error(`The cut of the loop ${id} holds ${where.bytes / frame} samples, not the loop's ${n}.`);
      const data = raw.subarray(where.at, where.at + n * frame);
      fs.writeFileSync(wrappedWav, Buffer.concat([wavHeader((n + 2 * wrapN) * frame, d.rate, d.channels), data.subarray((n - wrapN) * frame), data, data.subarray(0, wrapN * frame)]));
      loop = { seconds: r3(d.seconds), source: { pass: sourcePass, lines: sourceLines.map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`) }, sets: {} };
      lines.push(`- \`${id}\`: take ${take}, a loop of ${d.seconds.toFixed(3)} s; ${gainNote}. The loop check on the source: ${loop.source.lines.join("; ")}`);
      for (const set of ctx.sets) {
        const out = path.join(ctx.shipDir, set.name, "sfx", `${id}.${set.ext}`);
        const tried = [];
        let shipped = null;
        if (!set.wrapLoops) {
          encode(ownCut, out, set, set.sfx);
          const back = decode(out);
          const res = checkLoop(back.mono, back.rate, ctx.checks);
          const sameLength = back.mono.length === n;
          const pass = res.every((l) => l.pass) && sameLength;
          tried.push({ how: "as it is", pass, decodedSamples: back.mono.length, lines: res.map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`) });
          if (pass) shipped = { wrapped: false, start: 0, end: r3(d.seconds) };
        }
        if (!shipped) {
          encode(wrappedWav, out, set, set.sfx);
          const back = decode(out);
          const scale = back.rate / d.rate;
          const inner = back.mono.subarray(Math.round(wrapN * scale), Math.round((wrapN + n) * scale));
          const res = checkLoop(inner, back.rate, ctx.checks);
          const sameLength = back.mono.length === Math.round((n + 2 * wrapN) * scale);
          const pass = res.every((l) => l.pass) && sameLength;
          tried.push({ how: `wrapped (the loop's last ${WRAP_SECONDS} s in front, its first ${WRAP_SECONDS} s behind; the check is run on the stretch between)`, pass, decodedSamples: back.mono.length, lines: res.map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`) });
          shipped = { wrapped: true, start: WRAP_SECONDS, end: r3(WRAP_SECONDS + d.seconds) };
        }
        const last = tried[tried.length - 1];
        let wantMono = d.mono;
        if (shipped.wrapped) {
          wantMono = new Float32Array(n + 2 * wrapN);
          wantMono.set(d.mono.subarray(n - wrapN), 0);
          wantMono.set(d.mono, wrapN);
          wantMono.set(d.mono.subarray(0, wrapN), wrapN + n);
        }
        files[set.name] = fileFacts(ctx.root, out, { mono: wantMono, rate: d.rate, gainDb: g.gainDb }, ctx.checks);
        loop.sets[set.name] = { ...shipped, proven: last.pass, tried };
        // M64: the three marks on the file that ships, on the stretch the game loops.
        let evenWords = "";
        if (wordLoop) {
          const back = decode(out);
          const scale = back.rate / d.rate;
          const inner = shipped.wrapped ? back.mono.subarray(Math.round(wrapN * scale), Math.round((wrapN + n) * scale)) : back.mono;
          const even = checkLoopEven(inner, back.rate);
          // The crossfade's check on the file that ships too (the manager's call M74): the loop's last 0.25 s against stretches of the same length elsewhere in it.
          const xf = crossfadeLevel(inner, Math.round(wordLoop.fadeSeconds * back.rate));
          wordLoop.sets[set.name] = { pass: even.every((l) => l.pass) && xf.pass, crossfade: { db: r1(xf.db), lo: r1(xf.lo), hi: r1(xf.hi), pass: xf.pass }, marks: even.map((l) => ({ name: l.name, pass: l.pass, detail: l.detail })) };
          evenWords = `    - on the decoded shipped file, on the stretch the game loops: ${xf.pass ? "PASS" : "FAIL"}: the crossfade does not stand out: the level across the crossfade is ${xf.db.toFixed(1)} dB, and stretches of the same length elsewhere in the loop run from ${xf.lo.toFixed(1)} to ${xf.hi.toFixed(1)} dB; the pass marks of M64: ${even.map((l) => `${l.pass ? "PASS" : "MISS"}: ${l.name}: ${l.detail}`).join("; ")}`;
        }
        lines.push(`  - Set \`${set.name}\`: \`${files[set.name].file}\` (${files[set.name].bytes} bytes, decodes to ${files[set.name].seconds} s by ffmpeg), shipped ${shipped.wrapped ? `WRAPPED: the game loops the stretch ${shipped.start} to ${shipped.end} s` : "as it is: the game loops the whole file"}. The loop check on the decoded shipped file: ${last.pass ? "PASS" : "FAIL"}; ${readBackWords(files[set.name])}`);
        for (const t of tried) lines.push(`    - ${t.how}: ${t.pass ? "PASS" : "FAIL"}; decoded to ${t.decodedSamples} samples; ${t.lines.join("; ")}`);
        if (evenWords) lines.push(evenWords);
      }
      fs.rmSync(wrappedWav, { force: true });
    }
    // A take passed by its row's own hole number (Decision B22, road i) is named to be listened to first.
    const own = ownChecks;
    const ownFlag = own.oneSilenceMaxSeconds !== ctx.checks.oneSilenceMaxSeconds ? [`passed "one sound, no hole" by the row's own number, ${own.oneSilenceMaxSeconds} s against the kit's ${ctx.checks.oneSilenceMaxSeconds} s (Decision B22; pipeline/sound/one-silence.json)`] : [];
    if (ownFlag.length) lines.push(`- LISTEN TO FIRST at Review stop 2: \`${id}\` ${ownFlag[0]}; the take is not cut inside`);
    const flags = [...thirdCutFlag, ...(restored ? [restored] : []), ...(managerFlag ? [managerFlag] : []), ...ownFlag, ...strayFlag, ...loopFlag];
    if (loopFlag.length || thirdCutFacts || headCutFacts) fs.rmSync(src, { force: true });
    lines.push(`- \`${id}\`: ${cutWords(ctx, ownCut, isLoop ? `the loop alone, ${loop.seconds} s, without the ${WRAP_SECONDS} s the shipped files carry in front and behind${loopFlag.length ? "; the crossfade of its two ends" : ""}; the level` : stray ? "the stretch, the fade out, the level" : thirdCutFacts ? "the cut of the take, with its silence after it, at the level that ships" : headCutFacts ? `the take from ${headCutFacts.from.toFixed(4)} s on${headCutFacts.padSeconds > 0 ? ", with its silence after it" : ""}, at the level that ships` : "the whole take at the level that ships")}`);
    entries.push({ id, ...base, source: path.relative(ctx.root, ownCut), take_file: path.basename(base.source), sounding: stray && sounding ? { start: sounding.start, end: r3(stray.end) } : sounding, seconds: r3(shippedSeconds), ...(loop ? { loop } : {}), ...(wordLoop ? { wordLoop } : {}), ...(thirdCutFacts ? { thirdCut: thirdCutFacts } : {}), ...(headCutFacts ? { headCut: headCutFacts } : {}), ...(flags.length ? { listenFirst: flags } : {}), files, ...heldOne });
  }
  return { entries, lines, notShipped };
};

/** The first words of the two flags the timing check gives a voice row (kit/addenda/009, section 4; Decision B48). */
export const TIMING_NOT_PASSED = "the timing that ships did not pass the check";
/** The first words of the flag of a line whose words a hearing placed (the lead's ruling B544 (5)). */
export const TIMING_SECOND_WAY = "the words were placed by a second way, a hearing's word times";
/** The first words of the flag of a line of one word placed by the file's own envelope (the lead's ruling B1337 (2)). */
export const TIMING_ENVELOPE = "the one word was placed by the file's own envelope";
/** The first words of the flag of a line placed by the aligner given the words the hearings wrote (the lead's ruling B1368 (2)). */
export const TIMING_HEARD_WORDS = "the words were placed by the forced aligner on the words the hearings wrote";
export const TIMING_LATE = "the first word starts late after the file's first sound";
/** The lead's ruling B2143 (2): a row he placed with the forced aligner's times as they stand, its own fault named. */
export const TIMING_RULED = "placed in the list by the lead's ruling with the forced aligner's times as they stand";

/**
 * Ships the cut of one voice row into both sets, with its timing data beside each file.
 *
 * The timing check is part of this (kit/addenda/009, section 4): the row is checked here, against the very file
 * that ships, and timed again where it lies outside the tolerance. What ships says whether it passed
 * (`timing.passed`), in the JSON beside the file and on the entry the manifest is made from. A row that cannot be
 * checked on this machine ships marked `passed: false`. `ctx.timing` may carry { run, data } for the check.
 */
export const shipVoice = (rowId, ctx) => {
  const wav = path.join(ctx.cutsDir, `${rowId}.wav`);
  const json = path.join(ctx.cutsDir, `${rowId}.json`);
  if (!fs.existsSync(wav) || !fs.existsSync(json)) return null;
  const [checked] = timeCuts({ cutsDir: ctx.cutsDir, ids: [rowId], write: true, ...(ctx.timing ?? {}) });
  if (!checked) return null;
  const timing = checked.cut;
  // The letters as they came stay in the cut's own JSON and in the source record. They do not ship.
  // Nor does the note of a join after a wordless row (Decision B68): it is the build's record, read just below.
  const { charactersAsCame: _came, joinBefore: _join, ...ships } = timing;
  const byLevel = joinByLevel(timing, checked.aligned?.words, TIMING.toolScoreMin);
  const shipText = JSON.stringify(ships, null, 1) + "\n";
  const g = gainFor(wav, ctx.truePeakMaxDb);
  const d = decode(wav);
  const files = {};
  // The line's own lossless cut is the cut itself while it ships at its own level. A cut that is turned down to
  // ship gets a second file at that level, in a folder named `cuts` too, and the list's `source` names that one.
  const levelled = path.join(ctx.cutsDir, "levelled", `${rowId}.wav`);
  fs.rmSync(levelled, { force: true });
  const made = holdPeak(rowId, ctx.truePeakMaxDb, (x) => {
    const gain = r1(g.gainDb + x);
    const cut = gain ? renderCut(wav, levelled, { filters: [`volume=${gain}dB`] }) : wav;
    const fl = {};
    for (const set of ctx.sets) {
      const out = path.join(ctx.shipDir, set.name, "voice", `${rowId}.${set.ext}`);
      encode(cut, out, set, set.talk);
      fs.writeFileSync(path.join(ctx.shipDir, set.name, "voice", `${rowId}.json`), shipText);
      // The loudness of the file that ships, measured on it (ffmpeg's ebur128): the game brings a line to
      // mix.voiceLufs by it. A file too short for the measure (under 0.4 s) has none, and the list gives none.
      const l = loudness(out).lufs;
      fl[set.name] = { ...fileFacts(ctx.root, out, { mono: d.mono, rate: d.rate, gainDb: gain }, ctx.checks), ...(Number.isFinite(l) && l > -70 ? { lufs: r1(l) } : {}), timing: path.relative(ctx.root, path.join(ctx.shipDir, set.name, "voice", `${rowId}.json`)) };
    }
    return { files: fl, own: cut };
  });
  Object.assign(files, made.files);
  const own = made.own;
  const t = timing.timing;
  return {
    id: rowId, piece: timing.piece, speaker: timing.speaker, kind: timing.kind, source: path.relative(ctx.root, own), gainDb: r1(g.gainDb + made.extraDb), ...(made.peakHold ? { peakHold: made.peakHold } : {}), seconds: timing.seconds,
    timing: { passed: t.passed, state: t.state, by: t.by, why: t.why, toleranceSeconds: t.toleranceSeconds, sound: t.sound, firstWordAfterSound: t.firstWordAfterSound, ...(t.wordlessStart ? { wordlessStart: { start: t.wordlessStart.start, end: t.wordlessStart.end, heard: t.wordlessStart.heard, ...(t.wordlessStart.measured === true ? { measured: true } : {}) } } : {}), ...(t.ruled ? { ruled: { rule: t.ruled.rule, fault: t.ruled.fault, scores: t.ruled.scores } } : {}), ...(t.soundOutsideWords ? { soundOutsideWords: { ...(t.soundOutsideWords.before ? { before: t.soundOutsideWords.before } : {}), ...(t.soundOutsideWords.after ? { after: t.soundOutsideWords.after } : {}) } } : {}), ...(t.endMovedToTheSound ? { endMovedToTheSound: t.endMovedToTheSound.words } : {}), ...(t.secondWay ? { secondWay: { model: t.secondWay.model, ...(t.secondWay.language ? { language: t.secondWay.language } : {}), rule: t.secondWay.rule, ...(t.secondWay.afterSilence ? { afterSilence: t.secondWay.afterSilence } : {}), ...(t.secondWay.unknown ? { unknown: t.secondWay.unknown } : {}) } } : {}), ...(t.heardWords ? { heardWords: { rule: t.heardWords.rule, text: t.heardWords.text, models: t.heardWords.models, scores: t.heardWords.scores, ...(t.heardWords.firstWordStart ? { firstWordStart: t.heardWords.firstWordStart } : {}) } } : {}), ...(t.envelope ? { envelope: { rule: t.envelope.rule, from: t.envelope.from, to: t.envelope.to, silenceDbUnderPeak: t.envelope.silenceDbUnderPeak, sliceSeconds: t.envelope.sliceSeconds } } : {}), ...(t.movedBy ? { movedBy: { start: t.movedBy.start, end: t.movedBy.end } } : {}), words: timing.wordTimes },
    files,
    ...(byLevel ? { joinByLevel: byLevel } : {}),
  };
};

/** The flags the timing check gives a shipped voice row for the list to listen to first, or []. Pure. */
/** The lead's ruling B2143 (2): a row with no cut, placed from the take he names, "flagged for Brandon's ear with what the tools wrote beside each". */
export const RULED_TAKE = "placed in the list by the lead's ruling from a take that missed a check";
/** The lead's ruling B2143 (4): a first take of his order that missed on its words, shipped listen-first with no second take. */
export const FIRST_TAKE_MISSED = "a first take that missed on its words, in the list by the lead's ruling";
/** The listen-first reason of a cut written by pipeline/sound/ruledtake.mjs; none for any other cut. Pure. */
export const ruledTakeFlags = (cut) => {
  if (!cut?.ruledTake) return [];
  const t = cut.ruledTake;
  if (/B2143 \(4\)/.test(t.rule)) return [`${FIRST_TAKE_MISSED} (${t.rule}): this is its take ${t.take}, ${t.why}. The check it missed, as the ledger says: ${t.missed}. ${t.heard} (STATED by tools, not a hearing). It has no second take now. Nobody in the build has heard it: UNKNOWN which words are said`];
  return [`${RULED_TAKE} (${t.rule}): this is its take ${t.take}, ${t.why}. The check it missed, as the ledger says: ${t.missed}. ${t.heard} (STATED by tools, not a hearing). Both its takes missed and no third take was bought. Nobody in the build has heard it: UNKNOWN which words are said`];
};

export const timingFlags = (e) => {
  const t = e?.timing;
  if (!t) return [];
  const out = [];
  if (t.passed !== true) out.push(`${TIMING_NOT_PASSED} (kit/addenda/009, section 4): ${t.state}; ${t.why}. The file ships with the service's times as they came, marked \`timing.passed: false\`; the take is not failed and not made again (Decision B48)`);
  if (t.secondWay) out.push(`${TIMING_SECOND_WAY} (${t.secondWay.rule}): ${t.why}. The words are the hearing's, not the forced aligner's; each word's letters are spread evenly over the word. UNKNOWN to the build whether a mouth or a caption moved by these times lies on the words${t.secondWay.unknown ? `. ${t.secondWay.unknown}` : ""}`);
  if (t.heardWords) out.push(`${TIMING_HEARD_WORDS} (${t.heardWords.rule}): ${t.why}. The hearings wrote "${t.heardWords.text}" (STATED by tools: ${t.heardWords.models.join(", ")}), not the row's words; the caption is the script's and is not changed${t.heardWords.firstWordStart ? `. The first word's start, ${t.heardWords.firstWordStart.to} s, is a ruling and not a tool's reading: UNKNOWN to the build what sounds from ${t.heardWords.firstWordStart.to} to ${t.heardWords.firstWordStart.from} s` : ""}. UNKNOWN to the build whether a mouth or a caption moved by these times lies on the words`);
  if (t.envelope) out.push(`${TIMING_ENVELOPE} (${t.envelope.rule}): ${t.why}. The word runs from the file's first sounding slice to its last (${t.envelope.from} to ${t.envelope.to} s; a slice sounds within ${t.envelope.silenceDbUnderPeak} dB of the file's peak). No tool placed it and nobody heard it: UNKNOWN to the build whether a mouth or a caption moved by these times lies on the word`);
  if (t.ruled) out.push(`${TIMING_RULED} (${t.ruled.rule}): ${t.ruled.fault} (the tool's own measure of its answer, STATED by a tool). The tool placed every word inside the file's sound; its scores for the words, 0 to 1: ${(t.words ?? []).map((w, i) => `${w.w} ${t.ruled.scores?.[i] ?? "?"}`).join(", ")}. The row had played with a plate and no sound; it is in the list so that it sounds, with a caption and a mouth on these times. Nobody in the build has heard it: UNKNOWN whether it says its words, and how it sounds. For Brandon's ear at Review stop 2; no third take of anything`);
  if (typeof t.firstWordAfterSound === "number" && t.firstWordAfterSound > t.toleranceSeconds + 1e-9) out.push(`${TIMING_LATE} (Decision B48): "${t.words[0].w}" starts at ${t.words[0].start} s, the file sounds from ${t.sound.from} s, ${t.firstWordAfterSound} s apart, more than ${t.toleranceSeconds} s. UNKNOWN whether the sound before the word is breath or the word; not failed, not made again`);
  return out;
};

/** The first words of the flag of a voice row whose peak holds it under mix.voiceLufs (Decision B50). */
export const VOICE_PEAK = "a voice row held by its peak";
/** A row held by more than this many decibels is named in the list to listen to first (Decision B50: 1 dB). */
export const PEAK_HOLD_FLAG_DB = 1;

/**
 * A voice row's gain in the mix (Decision B50, the lead, Dec 2, 2026, 4:53 AM MT): the smaller of
 * (mix.voiceLufs minus its lufs) and (mix.truePeakMaxDb minus its peakDb), by the numbers of the file that ships.
 * `heldDb` is how far under mix.voiceLufs the row then plays: 0 when its loudness sets the gain. Pure.
 * A row with no loudness (its file is too short for the measure) has its gain by the peak alone and no `heldDb`.
 */
export const voiceGain = ({ lufs, peakDb }, mix) => {
  const r = (x) => Math.round(x * 10) / 10;
  const byPeak = mix.truePeakMaxDb - peakDb;
  if (typeof lufs !== "number") return { gainDb: r(byPeak), by: "peak", heldDb: null };
  const byLoudness = mix.voiceLufs - lufs;
  return byPeak < byLoudness ? { gainDb: r(byPeak), by: "peak", heldDb: r(byLoudness - byPeak) } : { gainDb: r(byLoudness), by: "loudness", heldDb: 0 };
};

/** The flag Decision B50 gives a shipped voice row held by its peak by more than PEAK_HOLD_FLAG_DB, or []. Pure. */
export const peakFlags = (e, mix, setName) => {
  const f = e?.files?.[setName];
  if (!f || typeof f.peakDb !== "number") return [];
  const g = voiceGain(f, mix);
  if (g.by !== "peak" || g.heldDb === null || g.heldDb <= PEAK_HOLD_FLAG_DB + 1e-9) return [];
  return [`${VOICE_PEAK} (Decision B50): the file that ships measures ${f.lufs} LUFS with its loudest sample at ${f.peakDb} dB. To reach mix.voiceLufs (${mix.voiceLufs}) it would be turned up ${Math.round((mix.voiceLufs - f.lufs) * 10) / 10} dB; mix.truePeakMaxDb (${mix.truePeakMaxDb}) lets it be turned up ${g.gainDb} dB. It plays ${g.heldDb} dB under the other lines, more than ${PEAK_HOLD_FLAG_DB} dB. MEASURED numbers; how it sounds is UNKNOWN; not failed, not made again`];
};

/** One short shipped file a set for the decode test at the start (kit/addenda/005): a copy of a kept piece. */
export const shipDecodeTest = (entry, ctx) => {
  const out = {};
  for (const set of ctx.sets) {
    const to = path.join(ctx.shipDir, set.name, `decode-test.${set.ext}`);
    fs.copyFileSync(path.join(ctx.root, entry.files[set.name].file), to);
    // Read back from disk: the copy is its source byte for byte, and its source was read back when it was written.
    const same = sha(to) === sha(path.join(ctx.root, entry.files[set.name].file));
    out[set.name] = { file: path.relative(ctx.root, to), bytes: fs.statSync(to).size, seconds: entry.files[set.name].seconds, copyOf: entry.files[set.name].file, readBack: { pass: same && entry.files[set.name].readBack?.pass === true, lines: [`${same ? "PASS" : "FAIL"}: the copy on disk is its source byte for byte`, ...(entry.files[set.name].readBack?.lines ?? ["FAIL: its source has no read-back"])] } };
  }
  return out;
};

/**
 * The list of what ships, public/audio/manifest.json. The game's sound engine (src/sound/manifest.ts) reads
 * `version`, `sets` (first, second: dir, ext, mime, probe) and `items` (id: kind, pieces: file, seconds, loop);
 * `file` and `probe` are paths inside a set's folder without the extension. Everything the pipeline itself needs
 * (each file's bytes, hash, read-back, loop proof) is under `record`, which the game does not read.
 *
 * The loudness fields of a piece. `lufs`: the number its level is set from, with `measure` saying how it was read.
 * For every piece but the ones named next it is read on ONE channel, the mean of the file's two (the fold).
 * `lufsChannels: 2` and `foldLufs` (M42, and the lead's ruling B115): only on a piece the page plays with no place
 * and whose shipped file has two channels. There `lufs` is BS.1770 over BOTH channels and `foldLufs` is the
 * one-channel number, for a reader that plays or measures the row folded. A piece without `lufsChannels` carries
 * the fold's number in `lufs` and has no `foldLufs`. `lufsAfterBand` (M39): the loudness after the piece's band.
 */
const MIME = { ogg: 'audio/ogg; codecs="opus"', mp3: "audio/mpeg" };
const emptyRecord = () => ({ note: "", sets: {}, decodeTest: null, sfx: [], voice: [], music: [], notShipped: [] });
export const readManifest = (file) => {
  if (!fs.existsSync(file)) return emptyRecord();
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  return { ...emptyRecord(), ...(raw.record ?? raw) };
};
export const gameManifest = (m) => {
  const names = Object.keys(m.sets);
  const first = names.find((n) => m.sets[n].choice === "first") ?? names[0];
  const second = names.find((n) => m.sets[n].choice === "second") ?? names[1];
  const probeOf = (name) => (m.decodeTest?.[name] ? path.basename(m.decodeTest[name].file).replace(/\.[^.]+$/, "") : "decode-test");
  const setOf = (name) => (name ? { dir: name, ext: m.sets[name].extension, mime: MIME[m.sets[name].extension] ?? "", probe: probeOf(name) } : undefined);
  const inSet = (file) => file.split("/").slice(3).join("/").replace(/\.[^.]+$/, ""); // public/audio/<set>/<path>.<ext>
  const items = {};
  // Each piece: `index` from 0 among the kept pieces of its item, `source` the kept source file from the repo's
  // root (a reader reads it and never builds a path), `take` the take's number from 1 (the lead, Dec 2, 2026, 2:06 AM MT).
  for (const e of m.sfx) {
    const f = e.files[first];
    const L = e.loop?.sets?.[first];
    const item = (items[e.row] ??= { kind: e.loop ? "loop" : "sound", pieces: [] });
    item.pieces.push({ file: inSet(f.file), seconds: f.seconds, loop: L && L.wrapped ? { start: L.start, end: L.end } : null, ...(typeof f.lufs === "number" ? { lufs: f.lufs } : {}), ...(f.measure ? { measure: f.measure } : {}), ...(f.lufsChannels === 2 && typeof f.foldLufs === "number" ? { lufsChannels: 2, foldLufs: f.foldLufs } : {}), ...(typeof f.lufsAfterBand === "number" ? { lufsAfterBand: f.lufsAfterBand } : {}), peakDb: f.peakDb, index: item.pieces.length, id: e.id, take: e.take, source: e.source });
  }
  for (const e of m.voice) {
    const f = e.files[first];
    items[e.id] = { kind: "line", pieces: [{ file: inSet(f.file), seconds: f.seconds, loop: null, ...(typeof f.lufs === "number" ? { lufs: f.lufs } : {}), peakDb: f.peakDb, index: 0, id: e.id, take: 1, source: e.source }] };
    // The timing check of kit/addenda/009, section 4, row by row: `passed` is the field to read. `sound` is the
    // file's first and last sounding slice and `words` the start and end of every word, in seconds from the file's
    // start (Decision B48). A voice row shipped before the check existed says so: passed false.
    const t = e.timing;
    items[e.id].timing = t
      ? { passed: t.passed === true, state: t.state, by: t.by, sound: t.sound, firstWordAfterSound: t.firstWordAfterSound, ...(t.wordlessStart ? { wordlessStart: t.wordlessStart } : {}), ...(t.soundOutsideWords ? { soundOutsideWords: t.soundOutsideWords } : {}), words: t.words }
      : { passed: false, state: "not checked: shipped before the check was part of ship", by: null, sound: null, firstWordAfterSound: null, words: [] };
  }
  // The music (kit/12-SOUND.md, section 7): the radio's pieces and the tape, each one item of kind "music". The
  // loudness and true peak are measured on the file that ships; `credit` is the line of music.creditPattern.
  // The game's loader keeps an item of this kind out of its first load.
  for (const e of m.music ?? []) {
    const f = e.files[first];
    if (!f) continue;
    items[e.id] = { kind: "music", pieces: [{ file: inSet(f.file), seconds: f.seconds, loop: null, lufs: f.lufs, ...(f.measure ? { measure: f.measure } : {}), ...(typeof f.lufsAfterBand === "number" ? { lufsAfterBand: f.lufsAfterBand } : {}), peakDb: f.peakDb, index: 0, id: e.id, take: 1, source: e.source }], title: e.title, credit: e.credit, firstLoad: false };
  }
  return { version: 1, sets: { ...(first ? { first: setOf(first) } : {}), ...(second ? { second: setOf(second) } : {}) }, items };
};
/** The first words of the flag of a take that ships again by kit/addenda/009, section 7 (M26). */
export const FIRST_TAKE_SHIPS = "the first take ships";
export const VOICE_FAULT = "a voice row both hearings hear wrong";
export const VOICE_HEARD = "a voice row heard with another word";
export const VOICE_TAIL = "a voice row passed with a breath heard where it asks for a wordless sound";
export const VOICE_ORDER = [
  "a voice row with a fault by both hearings of the speech-to-text check (kit/addenda/009, section 5, M24)",
  "a voice row not failed, heard with another word by the speech-to-text check (kit/addenda/009, section 5, M24)",
  "a voice row passed, a breath syllable heard where it asks for a wordless sound (Decision B39)",
  "a voice row named by the timing check alone: not failed, not made again (kit/addenda/009, section 4; Decision B48)",
  "a voice row held by its peak by more than 1 dB under mix.voiceLufs: not failed, not made again (Decision B50)",
];
export const REMAKE_SHIPS = "a remake the manager answered for ships";
export const REMAKE_NONE = "no remake the manager answered for passed";
export const REMAKE_BY_CALL = "the remakes ship by the manager's call";
const MANAGER_ANSWER = "the manager's answer";
const MANAGER_HEAD = "the manager's answer, to the head of the list";

/** The classes of the list to listen to first, in its order (kit/addenda/009, section 6; M26 puts `beer.cap` first). */
export const LISTEN_ORDER = [
  // Decision B43 (the lead, Dec 2, 2026, 4:23 AM MT, on the manager's words in M28 and M30): the row the manager's
  // remakes were bought for heads the list, then a take his answer sends to the head, then the M26 first take.
  "a take the manager's written answer puts at the head of the list (kit/addenda/009, section 6, M28 and M30; Decision B43)",
  "a first take that ships in place of a remake bought on a description alone (kit/addenda/009, section 7, M26)",
  "a row with a failed take",
  "a row passed by a no-cost road, or a piece flagged by a measure",
  "two of three blind descriptions name something in must_not",
  "the blind descriptions only miss the thing in sounds_like (one line a row)",
];

/**
 * The list to listen to first at Review stop 2, ordered so that its head stays short (kit/addenda/009, section 6):
 * rows with a failed take; rows passed by a no-cost road; takes where two of three answers name a `must_not`; then
 * the takes that only miss `sounds_like`, one line a row.
 */
export const listenFirstOf = (m) => {
  const failedRows = new Set((m.notShipped ?? []).map((x) => x.row));
  const described = (w) => String(w).startsWith("blind description") || String(w).startsWith(MANAGER_ANSWER);
  const remadeRow = (w) => String(w).startsWith(REMAKE_NONE) || String(w).startsWith(REMAKE_BY_CALL);
  const classOf = (e) => {
    if (e.listenFirst.some((w) => String(w).startsWith(MANAGER_HEAD) || remadeRow(w))) return 0;
    if (e.listenFirst.some((w) => String(w).startsWith(FIRST_TAKE_SHIPS))) return 1;
    if (failedRows.has(e.row)) return 2;
    if (e.listenFirst.some((w) => !described(w))) return 3;
    if (e.listenFirst.some((w) => String(w).includes("two of three answers name something in must_not"))) return 4;
    return 5;
  };
  // A row listed for its level (M42) has one line of its own, apart from the classes below: see `levelLines`.
  const levelRows = (m.sfx ?? []).filter((e) => e.levelListed);
  const flagged = (m.sfx ?? []).filter((e) => e.listenFirst?.length && !e.levelListed).map((e) => ({ e, c: classOf(e) }));
  const out = [];
  // Within the head, the row of the manager's remakes stands before a take his answer only sends there (Decision B43).
  const headFirst = (list) => [...list.filter(({ e }) => e.listenFirst.some(remadeRow)), ...list.filter(({ e }) => !e.listenFirst.some(remadeRow))];
  for (let c = 0; c < 5; c++) for (const { e } of headFirst(flagged.filter((x) => x.c === c))) out.push({ row: e.row, id: e.id, order: LISTEN_ORDER[c], why: e.listenFirst });
  const byRow = new Map();
  for (const { e } of flagged.filter((x) => x.c === 5)) byRow.set(e.row, [...(byRow.get(e.row) ?? []), e]);
  for (const [row, list] of byRow) out.push({ row, id: list[0].id, ids: list.map((e) => e.id), order: LISTEN_ORDER[5], why: list.map((e) => `${e.id}: ${e.listenFirst.join(" | ")}`) });
  // The voice rows named by the speech-to-text check (kit/addenda/009, section 5): faults by both hearings first,
  // then rows heard with another word, then (Decision B39) rows passed with a breath syllable, at the very tail.
  const voice = (m.voice ?? []).filter((e) => e.listenFirst?.length);
  const timed = (w) => String(w).startsWith(TIMING_NOT_PASSED) || String(w).startsWith(TIMING_LATE) || String(w).startsWith(TIMING_SECOND_WAY) || String(w).startsWith(TIMING_ENVELOPE) || String(w).startsWith(TIMING_HEARD_WORDS) || String(w).startsWith(JOIN_BY_LEVEL);
  const timedOnly = (e) => e.listenFirst.every(timed);
  const tailOf = (e) => !timedOnly(e) && e.listenFirst.every((w) => timed(w) || String(w).startsWith(VOICE_TAIL));
  const faultOf = (e) => e.listenFirst.some((w) => String(w).startsWith(VOICE_FAULT));
  const voiceLine = (e, order) => ({ row: e.id, id: e.id, piece: e.piece, order, why: e.listenFirst });
  const head = out.filter((x) => x.order !== LISTEN_ORDER[5]);
  const rest = out.filter((x) => x.order === LISTEN_ORDER[5]);
  // Decision B50: a voice row held by its peak by more than 1 dB stands behind the head of Decision B43 (the
  // manager's rows and the M26 first take) and before everything else. It is listed once, with all its reasons.
  const peakOf = (e) => e.listenFirst.some((w) => String(w).startsWith(VOICE_PEAK));
  // The lead's word (Dec 2, 2026, 8:20 AM MT): the line stands at the head of the beds, which open the last class.
  // The row is listed once: its level first, then whatever else named it (a blind description, say).
  const levelLines = levelRows.map((e) => ({ row: e.row, id: e.id, order: LEVEL_ORDER, why: [e.levelListed, ...(e.listenFirst ?? [])] }));
  const b43 = head.filter((x) => x.order === LISTEN_ORDER[0] || x.order === LISTEN_ORDER[1]);
  const afterB43 = head.filter((x) => !b43.includes(x));
  const others = voice.filter((e) => !peakOf(e));
  // Keep B16823 reviews in place, without implying the speech check heard another word.
  const reviewOrder = (e) => {
    const reason = `Wordless gesture ${e.id}: review the named cut; listening unknown.`;
    if (/^F1\.\d{2}$/.test(e.id) && e.kind === "sound" && e.timing?.passed === true &&
        e.timing.state === "no words" && Array.isArray(e.timing.words) && !e.timing.words.length &&
        e.listenFirst.includes(reason) && e.listenFirst.every((w) => w === reason || timed(w)))
      return "a wordless gesture for review: listening unknown";
    return VOICE_ORDER[1];
  };
  return [...b43, ...voice.filter(peakOf).map((e) => voiceLine(e, VOICE_ORDER[4])), ...afterB43, ...others.filter(faultOf).map((e) => voiceLine(e, VOICE_ORDER[0])), ...others.filter((e) => !faultOf(e) && !tailOf(e) && !timedOnly(e)).map((e) => voiceLine(e, reviewOrder(e))), ...levelLines, ...rest, ...others.filter(timedOnly).map((e) => voiceLine(e, VOICE_ORDER[3])), ...others.filter(tailOf).map((e) => voiceLine(e, VOICE_ORDER[2]))];
};

export const writeManifest = (file, m) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const { note, ...record } = m;
  // The rows to listen to first at Review stop 2: every shipped file that carries a flag (a piece far from the
  // others of its row, a row passed by its own number, a cut again at no cost).
  const listenFirst = listenFirstOf(m);
  fs.writeFileSync(file, JSON.stringify({ note, ...gameManifest(m), notShipped: m.notShipped ?? [], listenFirst, record }, null, 1) + "\n");
};

/** The megabytes of each set as it stands on disk (1 MB = 1,000,000 bytes). */
export const megabytes = (manifest) => {
  const out = {};
  for (const name of Object.keys(manifest.sets ?? {})) {
    let bytes = 0;
    let largest = 0;
    for (const e of [...manifest.sfx, ...manifest.voice]) {
      const b = e.files?.[name]?.bytes ?? 0;
      bytes += b;
      if (b > largest) largest = b;
    }
    bytes += manifest.decodeTest?.[name]?.bytes ?? 0;
    // The music is counted by itself too: it is no part of the first load.
    let music = 0;
    for (const e of manifest.music ?? []) {
      const b = e.files?.[name]?.bytes ?? 0;
      music += b;
      if (b > largest) largest = b;
    }
    bytes += music;
    out[name] = { bytes, mb: bytes / 1e6, largestMb: largest / 1e6, musicMb: music / 1e6 };
  }
  return out;
};
