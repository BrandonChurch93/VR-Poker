#!/usr/bin/env node
// npm run clip -- [--take FILE.take.json | --preset p [--seed n]] [--from FRAME] [--seconds S] [--view eyes]
//                 [--tier preview] [--format preview|WIDTHxHEIGHT] [--captions | --no-captions] [--sounds DIR] [--shipped] [--chunk N]
//                 [--name NAME] [--dir DIR] [--attached | --detached] [--max-chunks N] [--fresh]
//                 --status NAME
// Whole, kept preview only: --chunk-plan prints a shared planSha. Then use
// --plan-sha SHA with --chunk-range FIRST:END (exclusive, absolute chunk
// indices) on workers or --assemble-chunks INBOX on the coordinator. Copy
// only the workers' parts/*.vpc into a new inbox under out/work, no clobber.
// Always --attached --chunk 15 --view eyes --tier preview --format preview
// --shipped --captions --take FILE --name NAME. No --fresh. Unique local
// names; use the same worker name when resuming. No clock or format changes.
// Run it as: node tools/clip.mjs --preset phase0.throw --seconds 4
// A video drawn frame by frame from a take, with its mixed sound (kit/05-ARCHITECTURE.md, The helper
// commands; Previews and clips):
//   - every frame is drawn alone in capture (the same frame is the same picture whatever was drawn before);
//   - the frame count is the length times the rate (clock.captureFps), checked before a frame is drawn and
//     again on the finished file;
//   - the sound is the offline mix of the same stretch of the take (tools/mix.mjs); with no sound file yet the
//     clip carries silence, and the record lists what was skipped. --shipped (the lead's B2933 (3)): the mix reads
//     every row from the list's shipped file, the file the page plays; without it, from the source files. The
//     record's sound.mixedFrom names which, and sound.roads counts the sounds by the road each took;
//   - H.264 in MP4 with AAC sound, 4:2:0, the index at the front: playable on a phone;
//   - free disk is checked against work.freeDiskGb before each chunk, and a chunk's frames are deleted once
//     the chunk is encoded and its frame count checked;
//   - it draws from its own built copy of the site, made when the clip begins (tools/lib/frozen.mjs): a
//     change in the working tree while it draws neither stops it nor reaches a frame;
//   - it works in chunks and can be stopped and run again: a finished chunk is never drawn twice. The same
//     asking carries on from the site and the take the clip began with; --fresh starts over. Once a clip is
//     done, the same asking makes it again only if the site now builds to something else;
//   - when the second frame's time says the whole clip will outrun one step (work.stepMinutes) it carries on detached,
//     with a log, and says so; --attached keeps it here, --detached sends it off at once;
//   - no more clips are drawn at once on one machine than work.renderProcessesPerMachine;
//     --status NAME says how far a clip is; --max-chunks N draws at most N chunks in this run and stops.
// The clip is out/work/clips/<name>.mp4 with its record; its working folder is out/work/clips/<name>/
// (--dir DIR puts both somewhere else).
// Only `keep` writes to a tracked folder.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { UsageError, main, parse, whole, ffmpeg, probe, safeOutput, sha256, sha256Of, shown, safeName, needDisk, recordOf, writeJson, config, at, root } from "./lib/cli.mjs";
import { mountainTime } from "./lib/paths.mjs";
import { mixTake, roadsOf } from "./mix.mjs";
import { RATE } from "./lib/mixer.mjs";
import { holdPeak } from "./lib/cardvideo.mjs";
import { chunkMode, withJobLock, prepareChunks, saveState, exportPart, checkMedia, cleanHead, verifyImported } from "./lib/clip-chunks.mjs";

// The name under which a kept take is served to the page, beside the site.
export const HANDED_TAKE = "clip-take.json";

// MP4 edit lists use the movie clock. The default millisecond clock can
// shorten 113 frames at 30 fps by 32 samples even with a sample-exact WAV.
// A sample clock represents every duration admitted by the mix length check.
export const muxClip = (dir, list, wav, mux) =>
  ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-i", wav, "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", String(RATE), "-ac", "2",
    "-movie_timescale", String(RATE), "-movflags", "+faststart", mux], { cwd: dir });

export const USAGE = "Usage: node tools/clip.mjs [--take FILE | --preset p [--seed n]] [--from FRAME] [--seconds S] [--view v] [--tier t] [--format f] [--captions | --no-captions] [--sounds DIR] [--shipped] [--chunk N] [--name NAME] [--dir DIR] [--attached | --detached] [--max-chunks N] [--fresh]\n       node tools/clip.mjs --status NAME [--dir DIR]\n       node tools/clip.mjs --take FILE --name NAME --attached --chunk 15 --view eyes --tier preview --format preview --captions --shipped (--chunk-plan | --plan-sha SHA --chunk-range FIRST:END | --plan-sha SHA --assemble-chunks INBOX)\n       FIRST:END are absolute, zero-based chunk indices, end exclusive. Assign disjoint ranges. Resume by repeating the same command. Never --fresh.";

/** The chunks of a run of frames. Pure. */
export const chunksOf = (from, frames, chunk) => {
  const list = [];
  for (let done = 0, index = 0; done < frames; done += chunk, index++) list.push({ index, from: from + done, count: Math.min(chunk, frames - done) });
  return list;
};

/** What will be drawn: the frame count is the length times the rate, and all of it is inside the take. Pure. */
export const planOf = ({ ticks, tickHz, fps, from = 0, seconds = null, chunk = null, width, height }) => {
  if (!Number.isInteger(tickHz / fps)) throw new Error(`The take's ${tickHz} ticks a second do not divide evenly by ${fps} frames a second.`);
  const ticksPerFrame = tickHz / fps;
  if (width % 2 || height % 2) throw new UsageError(`H.264 as a phone plays it needs an even width and height; ${width}x${height} is not.`);
  const length = seconds ?? (ticks - from * ticksPerFrame) / tickHz;
  const exact = length * fps;
  const frames = Math.round(exact);
  if (!(length > 0) || Math.abs(exact - frames) > 1e-9 || frames < 1) throw new UsageError(`${length} s at ${fps} frames a second is not a whole number of frames.`);
  if ((from + frames) * ticksPerFrame > ticks) throw new UsageError(`The take is ${ticks / tickHz} s long (${ticks / ticksPerFrame} frames of sound and motion); frames ${from} to ${from + frames - 1} are not all inside it.`);
  // Half a second of clip to a chunk, unless told: at preview size in software a frame takes seconds, and a
  // chunk is what is lost when a run is stopped.
  const size = chunk ?? Math.max(1, Math.round(fps / 2));
  return { from, frames, fps, seconds: frames / fps, ticksPerFrame, fromTick: from * ticksPerFrame, ticks: frames * ticksPerFrame, chunk: size, chunks: chunksOf(from, frames, size) };
};

/** Whether the work stays in this process. Pure: the seconds come from the first frame's timing. */
export const whereOf = ({ estimateSeconds, stepMinutes, attached = false, detached = false }) => {
  if (attached && detached) throw new UsageError("Give --attached or --detached, not both.");
  if (attached) return "here";
  if (detached) return "detached";
  return estimateSeconds > stepMinutes * 60 ? "detached" : "here";
};

/**
 * One frame of a clip, as the page's PNG data address: the recorder's ONE call of the page's still() (B5093 (3)).
 * The page throws when it cannot draw the frame asked (its context lost before or during the draw, or a draw of no
 * calls). The clip stops there: the frame is named, no file is written for it, nothing is tried again and nothing
 * is waited for.
 */
export const stillOf = async (page, view, i) => {
  try {
    return await page.evaluate(({ view, i }) => window.vrPoker.still(view, i), { view, i });
  } catch (e) {
    throw new Error(`frame ${i} is not drawn and no file is written for it: ${String(e?.message ?? e).split("\n")[0].trim()}`);
  }
};

/** What must be the same for a finished chunk to be used again. */
export const signatureOf = (parts) => sha256(JSON.stringify(parts));

// The page loads its scene before it can read a saved take. Opening the
// test scene first makes a game-only build request the absent test head.
// Reuse the parsed take for planning, including a chunk worker's copy.
export const clipStartOf = ({ kept, sharedTake, preset, seed }) => {
  const take = sharedTake ?? (kept === null ? null : JSON.parse(kept));
  return { take, scene: { seed: take?.seed ?? seed, query: { preset: take?.preset ?? preset } } };
};

/** Union of units drawn as stand-ins at the clip's first and last frames, in canonical unit order (B1333 (4)). Pure. */
export const mergeStandInUnits = (first, last, order = []) => {
  const seen = new Set([...(first ?? []), ...(last ?? [])]);
  const ordered = order.filter((u) => seen.has(u));
  for (const u of seen) if (!ordered.includes(u)) ordered.push(u);
  return ordered;
};

/** What was asked of the page's in-world words: "on" (--captions), "off" (--no-captions) or null (neither: the page's own switch stands). */
export const captionsAskedOf = (o) => {
  if (o.captions && o["no-captions"]) throw new Error("Give one of --captions and --no-captions, not both.");
  return o.captions ? "on" : o["no-captions"] ? "off" : null;
};

/**
 * What the record says of the page's in-world words (the lead's B1730 (1)). Before this the record's field was
 * the tool's own --captions switch, which only turns the page's switch on: a take drawn with the plates in the
 * frame was recorded captions: false (MEASURED: Sal, D2.10, frames 76 to 104, a plate's dark lower edge across
 * the top). Now it is read at the draw: `pageFirst` and `pageLast` are window.vrPoker.info().captions just after
 * the clip's first and last frames were drawn (the switch a frame is drawn with), `take` the take's own switch
 * (its field captions: the world's ui.captionsOn when it was made; null where the take does not say). A plate is
 * drawn where a man speaks while both are on (src/ui/words3d.ts). Pure.
 */
/** The record's field words, for each state of wordsSeenOf (B1870 (ii): three states told apart, and two more that are neither). */
const WORDS_SAID = { "words shown whole": "shown whole", "words not shown whole": "not shown whole", "no words in the row": "none in the row", "no word owed in these frames": "none owed in these frames", "words not read": "not read" };
/** The record's field plateWords where the letters were not read (B1906 (2)). */
const LETTERS_NOT_READ = "not read";
export const captionsRecordOf = ({ asked = null, pageFirst, pageLast, take = null, plates = null, words = null, letters = null }) => {
  const read = typeof pageFirst === "boolean" || typeof pageLast === "boolean";
  const page = read ? pageFirst === true || pageLast === true : asked === "on";
  // B1856 (2): true only when the plate was MEASURED whole in the picture; the switches alone do not say it.
  const state = words?.state ?? "words not read";
  const seenWords = words
    ? ` The plates in the picture: MEASURED from window.vrPoker.info().plateBoxes after each frame. The words owed (B1870 (i)): a frame inside the span of a word the script gives the row (script/lines.json, the word times of public/audio/manifest.json), from 2 frames after the word begins, owes the speaker's plate ${words.atLeast} or more inside the frame (what stands in front of a plate is not read). The field words says one of: "shown whole" (captions true: the switches on, every owed frame has it, and no plate drawn is cut), "not shown whole" (captions false), "none in the row" (no words in the row: the lines that sound have none in the script; captions null, neither true nor false), "none owed in these frames" (a piece of a row cut clear of its words; captions null), "not read" (captions false). A frame in which a file sounds and the script gives no word at that time is counted apart (voicedNoWordFrames) and does not make captions false. This clip: ${words.state ?? "words not read"}.`
    : " The plates in the picture: NOT MEASURED (this page gives no info().plateBoxes, or a chunk was drawn before the tool read them), so captions is not said true (B1856 (2)).";
  // B1906 (2): the plate's letters beside the script's line. A plate whole in the picture with other words than the
  // script's, or with none, is not captions true; nor is one whose letters were not read.
  const plateWords = letters?.state ?? LETTERS_NOT_READ;
  const seenLetters = letters
    ? ` The plate's letters (B1906 (2)): MEASURED from the page's own list after each frame, the words it hangs (window.vrPoker.state().ui.captions[i].text of each caption with a place), not a reading of px; set beside the row's line in script/lines.json (spoken) of the tool's tree in the field letters. The field plateWords says one of: "as the script" (every part hung is found in the row's line as whole words, in order; a line break stands for a space), "differ" (captions false), "a plate with no words" (captions false), "none hung", "not read" (not said true). This clip: ${plateWords}.`
    : " The plate's letters: NOT READ (this page gives no state().ui.captions, the tree has no script/lines.json, or a chunk was drawn before the tool read them), so captions is not said true (B1906 (2)).";
  const bySwitchAndPlace = !(page && take !== false) ? false : state === "words shown whole" ? true : state === "no words in the row" || state === "no word owed in these frames" ? null : false;
  const lettersFail = plateWords === "differ" || plateWords === "a plate with no words" || (plateWords === LETTERS_NOT_READ && (words?.plateFrames ?? 0) > 0);
  return {
    captions: bySwitchAndPlace === true ? plateWords === "as the script" : bySwitchAndPlace === null ? (lettersFail ? false : null) : false,
    words: WORDS_SAID[state],
    plateWords,
    captionsRead: {
      what: (read
        ? "MEASURED by the recorder: window.vrPoker.info().captions just after the clip's first and last frames were drawn (the page's switch a frame is drawn with), and the take's own switch (its field captions). true: the plates of the page's words are drawn wherever a man speaks in the clip. " + (plates ? "The frames that hold a plate are counted from window.vrPoker.info().plates after each frame was drawn." : "It reads the switches, not which frames hold a plate (this page gives no info().plates).")
        : "NOT READ: the page gave no switch; this is what the command asked, and the take's own switch.") + seenWords + seenLetters,
      asked,
      pageFirst: typeof pageFirst === "boolean" ? pageFirst : null,
      pageLast: typeof pageLast === "boolean" ? pageLast : null,
      take: typeof take === "boolean" ? take : null,
      plates,
      words,
      letters,
    },
  };
};

/**
 * The jaw of the drawn mesh in one frame (the lead's B1856 (4)). `read` is window.vrPoker.info().mouths just
 * after the frame was drawn: each seen head's jawOpen, 0 to 1, as its mesh held it (src/capture/mouths.ts).
 * Null: the page gives no such reading, so the frame was not read (never an empty row for that). Pure.
 */
export const mouthsRowOf = (frame, read) =>
  Array.isArray(read) ? { frame, jaw: Object.fromEntries(read.map((m) => [m.man, Math.round(m.jawOpen * 1e4) / 1e4])) } : null;

/**
 * The record's field `mouths`: every man's drawn jaw, frame by frame over all chunks in frame order, for the
 * sound's check of the mouth against the sound (pipeline/sound/mouthsound.mjs). A frame in which a man's head
 * was not seen holds null for him, not 0. NOT MEASURED, with no numbers, when any chunk carries no rows. Pure.
 */
export const mouthsRecordOf = (done) => {
  if (!done.length || done.some((d) => !Array.isArray(d.mouths)))
    return { what: "NOT MEASURED: this page gives no window.vrPoker.info().mouths, or a chunk was drawn before the tool read it, so the jaw of the drawn mesh is not in this record (B1856 (4)).", frames: null, first: null, last: null, jaw: null };
  const rows = done.flatMap((d) => d.mouths).sort((a, b) => a.frame - b.frame);
  const men = [...new Set(rows.flatMap((r) => Object.keys(r.jaw)))];
  return {
    what: "MEASURED by the recorder: window.vrPoker.info().mouths just after each frame was drawn: each seen head's jawOpen (0 at rest, to 1) as the mesh of that frame held it (src/capture/mouths.ts); null where a man's head was not seen. One number a frame, from frame first to frame last.",
    frames: rows.length,
    first: rows.length ? rows[0].frame : null,
    last: rows.length ? rows[rows.length - 1].frame : null,
    jaw: Object.fromEntries(men.map((man) => [man, rows.map((r) => r.jaw[man] ?? null)])),
  };
};

/**
 * The clip's frames that hold a plate of the page's words, over every chunk: how many, the first and the last.
 * A chunk's `plates` is the list of its frames drawn with one or more plates (window.vrPoker.info().plates after
 * each frame). Null: a chunk was drawn by a page that does not give the field, so it was not read. Pure.
 */
export const platesOfChunks = (done) => {
  if (!done.length || done.some((d) => !Array.isArray(d.plates))) return null;
  const all = done.flatMap((d) => d.plates);
  return { frames: all.length, first: all.length ? Math.min(...all) : null, last: all.length ? Math.max(...all) : null };
};

/**
 * The words in the picture, frame by frame (the lead's B1856 (2)). `read` is what the page said just after the
 * frame was drawn: `speaking`, how many lines sound at its tick (state().talk.speaking), and `boxes`, the page's
 * info().plateBoxes (each seen plate's box in px and the share of its area inside the frame). A row for a frame
 * in which a line sounds or a plate is drawn; undefined for a silent frame; null where the page gives no boxes.
 * `speakers`: who speaks each caption of the page's list at that tick (state().ui.captions), in the sheets' order.
 */
export const wordsRowOf = (frame, read, { spansOf = null, ticksPerFrame = 2, slackFrames = 2 } = {}) => {
  if (!read || !Array.isArray(read.boxes)) return null;
  const sounds = Number(read.speaking) || 0;
  if (!sounds && !read.boxes.length) return undefined;
  // The page uses its sheets in order, whoever speaks (MEASURED: Vince's C6.21 is drawn on the sheet ui.caption.Sal),
  // so a plate is named by the speaker of the caption at its place in the page's list, where the page says them.
  const speakers = Array.isArray(read.speakers) && read.speakers.length === read.boxes.length ? read.speakers : null;
  // B1906 (2): the words the page hangs on each plate (the captions of its list that have a place, in the sheets' order).
  // A plate the list gives no words (the two differ in number) carries text null: a plate with no words.
  const hung = Array.isArray(read.hung) ? read.hung : null;
  const lettersOf = (i) => (!hung ? {} : hung.length === read.boxes.length ? { lineId: hung[i].lineId ?? null, text: typeof hung[i].text === "string" ? hung[i].text : null, part: hung[i].fromTick ?? null } : { lineId: null, text: null, part: null });
  const row = { frame, sounds, plates: read.boxes.map((b, i) => ({ man: speakers ? speakers[i] : (b.sheet ?? b.man ?? null), box: b.box ?? null, seen: b.seen, ...lettersOf(i) })), ...(hung ? { listed: hung.length } : {}) };
  // B1870 (i): the words the script gives the lines that sound at this frame's tick. Not read (no field owed) where
  // the page gives no tick or no lines, or a line that sounds is not a row the tool holds.
  if (typeof spansOf !== "function" || typeof read.tick !== "number" || !Array.isArray(read.lines)) return row;
  const owed = [];
  let wordNow = false;
  let rowWords = false;
  for (const l of read.lines) {
    const spans = spansOf(l.lineId);
    if (!Array.isArray(spans)) return row;
    if (spans.length) rowWords = true;
    for (const s of spans) {
      const from = l.startTick + s.from;
      const to = s.to === null || s.to === undefined ? l.endTick : Math.min(l.startTick + s.to, l.endTick);
      if (read.tick < from || read.tick >= to) continue;
      wordNow = true;
      // The plate may come up to `slackFrames` frames after the word begins.
      if (read.tick >= from + slackFrames * ticksPerFrame) owed.push({ lineId: l.lineId, speaker: l.speaker, w: s.w });
    }
  }
  return { ...row, tick: read.tick, wordNow, rowWords, owed, namedBy: speakers ? "speaker" : "sheet" };
};

/**
 * The words the script gives a row, in the row's own ticks (B1870 (i), (ii)). `row` is the row of
 * script/lines.json, `timing` its items[row].timing in the list of what ships (public/audio/manifest.json).
 * A row has words when its kind is "line" and something is spoken; a row of kind "sound" has none, whatever its
 * text says, and nobody writes words into one to earn a plate. Where the checked list times the words, each
 * word's span; where it holds none (C6.21: "Heh." with no word timed), one span over the file's sound, or to the
 * line's end where the list does not say the sound. Null: the script does not hold the row. Pure.
 */
export const wordSpansOf = (row, timing, tickHz = 60) => {
  if (!row) return null;
  const spoken = String(row.spoken ?? "").trim();
  if (row.kind !== "line" || !spoken) return [];
  const words = Array.isArray(timing?.words) ? timing.words.filter((w) => typeof w.start === "number" && typeof w.end === "number") : [];
  if (words.length) return words.map((w) => ({ w: w.w, from: Math.round(w.start * tickHz), to: Math.round(w.end * tickHz), timed: true }));
  const s = timing?.sound;
  return [{ w: spoken, from: typeof s?.from === "number" ? Math.round(s.from * tickHz) : 0, to: typeof s?.to === "number" ? Math.round(s.to * tickHz) : null, timed: false }];
};

/** `spansOf(lineId)` over the script's rows (script/lines.json) and the list of what ships (public/audio/manifest.json). */
export const wordSpansReader = (lines, list, tickHz = 60) => {
  const rows = new Map((Array.isArray(lines) ? lines : []).map((r) => [r.id, r]));
  const kept = new Map();
  return (lineId) => {
    if (!kept.has(lineId)) kept.set(lineId, wordSpansOf(rows.get(lineId), list?.items?.[lineId]?.timing, tickHz));
    return kept.get(lineId);
  };
};

/** `spokenOf(lineId)`: the line the script gives a row to hang (script/lines.json, `spoken` of a row of kind "line"); "" for a row with no words; null where the script does not hold the row. */
export const spokenReader = (lines) => {
  const rows = new Map((Array.isArray(lines) ? lines : []).map((r) => [r.id, r]));
  return (lineId) => {
    const r = rows.get(lineId);
    return r ? (r.kind === "line" ? String(r.spoken ?? "") : "") : null;
  };
};

/** Where `text` stands in `script` at or after `at`, as whole words (a space or an end on each side); -1 where it does not. */
const placeOfWords = (script, text, at) => {
  for (let i = script.indexOf(text, at); i >= 0; i = script.indexOf(text, i + 1)) {
    const end = i + text.length;
    if ((i === 0 || script[i - 1] === " ") && (end === script.length || script[end] === " ")) return i;
  }
  return -1;
};

/**
 * The plate's words beside the script's line (the lead's B1906 (2)). The words are the ones the page hangs: the
 * text of each caption of its list that has a place (state().ui.captions[i].text), taken after each frame was
 * drawn; never a reading of px. The line is the row's `spoken` in script/lines.json of the tool's tree
 * (`spokenOf`). A long line hangs in parts, each part in rows: a line break stands for a space, and the parts of
 * a row, in the order they were hung, must each be found in the script's line as whole words after the part
 * before. `asTheScript` false: a part is not so found, the script gives the row no words, or it holds no such
 * row. `wholeLine`: the parts set end to end are the whole line (false for a piece cut from a row). A plate that
 * hangs with no words (empty, or a plate in the scene that the page's list gives no words) is counted apart and
 * fails as well. state: "differ" | "a plate with no words" | "as the script" | "none hung". Null: not read (the
 * page gave no list, a chunk carries no rows, or the tree has no script). Pure.
 */
export const plateWordsOf = (done, spokenOf) => {
  if (typeof spokenOf !== "function" || !Array.isArray(done) || !done.length || done.some((d) => !Array.isArray(d.words))) return null;
  const rows = done.flatMap((d) => d.words);
  if (rows.some((r) => typeof r.listed !== "number")) return null;
  const plain = (s) => String(s).replace(/\s+/g, " ").trim();
  const lines = new Map();
  const bare = [];
  let plateFrames = 0;
  for (const r of rows) {
    if (r.plates.length) plateFrames++;
    let bareHere = false;
    for (const p of r.plates) {
      const text = typeof p.text === "string" ? plain(p.text) : "";
      if (!text) {
        bareHere = true;
        continue;
      }
      let l = lines.get(p.lineId);
      if (!l) {
        const s = spokenOf(p.lineId);
        l = { lineId: p.lineId, speaker: p.man, script: typeof s === "string" ? plain(s) : null, hung: [], asTheScript: true, wholeLine: false, frames: 0, first: r.frame, last: r.frame, differs: null, at: 0, part: undefined };
        lines.set(p.lineId, l);
      }
      l.frames++;
      l.last = r.frame;
      if (l.hung.length && l.part === p.part && l.hung[l.hung.length - 1] === text) continue;
      l.part = p.part;
      l.hung.push(text);
      const i = l.script === null ? -1 : placeOfWords(l.script, text, l.at);
      if (i < 0) {
        l.asTheScript = false;
        l.differs ??= { frame: r.frame, hung: text };
      } else l.at = i + text.length;
    }
    if (bareHere) bare.push(r.frame);
  }
  const out = [...lines.values()].map(({ at, part, ...l }) => ({ ...l, wholeLine: l.asTheScript && l.hung.join(" ") === l.script }));
  return {
    state: out.some((l) => !l.asTheScript) ? "differ" : bare.length ? "a plate with no words" : out.length ? "as the script" : "none hung",
    plateFrames,
    lines: out,
    plateNoWords: { frames: bare.length, first: bare[0] ?? null, last: bare[bare.length - 1] ?? null },
  };
};

/** The line the tool prints for such a frame: the plate's box in px inside the frame and the share of it seen. */
export const wordsLineOf = (row) =>
  `  frame ${row.frame}: ${row.sounds ? "a line sounds" : "no line sounds"}${!row.sounds || !Array.isArray(row.owed) ? "" : row.owed.length ? `, the word ${row.owed.map((o) => JSON.stringify(o.w)).join(" and ")} owed` : row.wordNow ? ", a word begun, its plate not yet owed" : row.rowWords ? ", no word at this time" : ", no words in the row"}; ` +
  (row.plates.length ? row.plates.map((b) => `${b.man}'s plate ${typeof b.text === "string" ? `${JSON.stringify(b.text)} ` : ""}${b.box ? `at [${b.box.join(", ")}] px` : "behind the camera"}, ${b.seen} of it in the picture`).join("; ") : "no plate is drawn");

/**
 * Over every chunk: the frames in which a line sounds, those with a plate, those whose every plate is `atLeast`
 * or more inside the frame, the least share and where. `whole` is what lets a record say captions true: one
 * plate or more, and none under `atLeast`. Frames in which a line sounds and the page draws no plate are counted
 * apart (a sound with no words has none to show). Null: a chunk carries no rows, so it was not read. Pure.
 */
export const wordsSeenOf = (done, atLeast = 0.98) => {
  if (!done.length || done.some((d) => !Array.isArray(d.words))) return null;
  const rows = done.flatMap((d) => d.words);
  const withPlate = rows.filter((r) => r.plates.length);
  let leastSeen = null;
  for (const r of withPlate) for (const b of r.plates) if (!leastSeen || b.seen < leastSeen.seen) leastSeen = { frame: r.frame, man: b.man, seen: b.seen };
  const wholeFrames = withPlate.filter((r) => r.plates.every((b) => b.seen >= atLeast)).length;
  // B1870 (i): the frames inside a word's span (after the slack) and those of them with the speaker's plate whole.
  const read = rows.every((r) => Array.isArray(r.owed));
  const owedRows = read ? rows.filter((r) => r.owed.length) : [];
  const shown = (r) => r.owed.every((o) => r.plates.some((b) => b.seen >= atLeast && (r.namedBy !== "speaker" || b.man === o.speaker)));
  const notShown = owedRows.filter((r) => !shown(r));
  const cutPlate = withPlate.length !== wholeFrames;
  const state = !read
    ? "words not read"
    : owedRows.length
      ? (notShown.length || cutPlate ? "words not shown whole" : "words shown whole")
      : rows.some((r) => r.rowWords) ? "no word owed in these frames" : "no words in the row";
  return {
    atLeast,
    voicedFrames: rows.filter((r) => r.sounds).length,
    plateFrames: withPlate.length,
    wholeFrames,
    voicedWithoutPlate: rows.filter((r) => r.sounds && !r.plates.length).length,
    leastSeen,
    whole: withPlate.length > 0 && wholeFrames === withPlate.length,
    state,
    wordsOwedFrames: read ? owedRows.length : null,
    wordsShownFrames: read ? owedRows.length - notShown.length : null,
    wordsNotShown: read ? { frames: notShown.length, first: notShown[0]?.frame ?? null, last: notShown[notShown.length - 1]?.frame ?? null } : null,
    voicedNoWordFrames: read ? rows.filter((r) => r.sounds && !r.wordNow).length : null,
  };
};

const frameName = (i) => `f${String(i).padStart(6, "0")}.png`;
const chunkName = (c) => `chunk-${String(c.index).padStart(4, "0")}`;
let clipsAt = at("out", "work", "clips");
const clipsDir = () => clipsAt;
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
const readState = (dir) => {
  try {
    return JSON.parse(readFileSync(join(dir, "clip.state.json"), "utf8"));
  } catch {
    return null;
  }
};

/** The clips other than this one that a living process is drawing now. */
export const busyClips = (dir, but = null, isAlive = alive) => {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => n !== but).filter((n) => {
    const s = readState(join(dir, n));
    return !!s && !s.finished && Number.isInteger(s.pid) && isAlive(s.pid);
  });
};

/** When the file at a path of the repo was last written, in Mountain Time; null when it is not there. */
const fileTime = (path) => {
  try {
    return mountainTime(statSync(resolve(root, path)).mtime);
  } catch {
    return null;
  }
};

/**
 * The start and the true finish of a finished clip, for --status. The finish is when the clip's file was
 * written; without the file, the finish the state holds. (A state written before `finishedAt` existed holds
 * the START under `finished`: that is never shown as the finish when the file's own time can be read.) Pure.
 */
export const whenOf = (s, written = null) => {
  const finished = written ?? s.finishedAt ?? null;
  const started = s.started ?? (s.finishedAt ? null : s.finished) ?? null;
  return `${started ? `started at ${started}, ` : ""}${finished ? `finished at ${finished}` : "finished, at a time that is not known (the clip's file is not there)"}`;
};

const status = (name) => {
  const dir = join(clipsDir(), safeName(name));
  const s = readState(dir);
  if (!s) {
    const log = existsSync(join(dir, "clip.log"));
    console.log(log ? `Clip ${name}: sent off, the page is not ready yet and no frame is drawn. Log: ${shown(join(dir, "clip.log"))}` : `Clip ${name}: nothing has been started under ${shown(dir)}.`);
    return log ? 0 : 1;
  }
  const done = s.done.length, all = s.plan ? s.plan.chunks.length : null;
  const frames = s.done.reduce((a, d) => a + d.frames, 0) + (s.now && !s.finished ? s.now.frames : 0);
  const state = s.finished ? `${whenOf(s, fileTime(s.output))}: ${s.output}` : s.failed ? `stopped with a failure: ${s.failed}. The same command carries on` : s.pid && alive(s.pid) ? `running, process ${s.pid}` : "not running; the same command carries on from the last finished chunk";
  console.log(all === null ? `Clip ${name}: the site is built, no frame is drawn yet; ${state}.` : `Clip ${name}: ${done} of ${all} chunks, ${frames} of ${s.plan.frames} frames; ${state}.`);
  if (s.log) console.log(`Log: ${s.log}`);
  return 0;
};

// Check the page's actual readings against the recorded slices, not a second
// simulation. Only geometry and visibility come from the worker's plate boxes.
export function expectedReadings(take, plan, spansOf) {
  const track = rows => {
    let at = 0;
    return tick => {
      while (at+1 < rows.length && rows[at+1][0] <= tick) at++;
      if (rows[at][0] > tick) throw new Error("Incomplete take timeline.");
      return rows[at][1];
    };
  };
  const talk = track(take.slices.talk), ui = track(take.slices.ui);
  return Array.from({length:plan.frames},(_,frame) => {
    const t = frame*plan.ticksPerFrame, lines = talk(t).speaking;
    const hung = ui(t).captions.filter(c=>c.place);
    const read = {lines, speaking:lines.length, hung, speakers:hung.map(c=>c.speaker), tick:take.startTick+t};
    return {sounds:lines.length, plates:hung.length,
      word: boxes => wordsRowOf(frame,{...read,boxes},{spansOf,ticksPerFrame:plan.ticksPerFrame})};
  });
}

const run = async (argv) => {
  const o = parse(argv, { valued: ["take", "preset", "seed", "from", "seconds", "view", "tier", "format", "sounds", "chunk", "name", "status", "max-chunks", "dir", "chunk-range", "assemble-chunks", "plan-sha"], switches: ["captions", "no-captions", "attached", "detached", "fresh", "shipped", "chunk-plan"] });
  if (o._.length) throw new UsageError(`Unknown word ${o._[0]}.`);
  const mode = chunkMode(o);
  if (mode) {
    const flags = argv.filter(a=>a.startsWith("--")).map(a=>a.split("=")[0]);
    if (new Set(flags).size !== flags.length) throw new UsageError("Never repeat a distributed clip option.");
  }
  if (mode && mode !== "chunk-plan") return withJobLock(join(clipsDir(),o.name), () => recordClip(argv,o,mode));
  return recordClip(argv,o,mode);
};

const recordClip = async (argv,o,mode) => {
  // --dir: another folder than out/work/clips for the clip and its working folder (never an approved one).
  if (o.dir) clipsAt = dirname(safeOutput(join(resolve(o.dir), "x")));
  if (o.status) return status(o.status);
  if (o.take && (o.preset || o.seed)) throw new UsageError("Give --take, or --preset with --seed, not both.");
  if (o.attached && o.detached) throw new UsageError("Give --attached or --detached, not both.");
  if (o.captions && o["no-captions"]) throw new UsageError("Give --captions or --no-captions, not both.");
  const cfg = config();
  const tier = o.tier ?? "preview";
  if (!cfg.tiers[tier]) throw new UsageError(`No tier is named ${tier}. The tiers are ${Object.keys(cfg.tiers).join(", ")}.`);
  const from = o.from ? whole(o.from, "from") : 0;
  const secondsAsked = o.seconds !== undefined ? Number(o.seconds) : null;
  if (secondsAsked !== null && !(secondsAsked > 0)) throw new UsageError("--seconds must be a number over 0.");
  const chunk = o.chunk ? whole(o.chunk, "chunk", 1) : null;
  const maxChunks = o["max-chunks"] ? whole(o["max-chunks"], "max-chunks", 1) : null;
  const seed = o.seed ? whole(o.seed, "seed") : cfg.seed;
  const preset = o.preset ?? "phase0.throw";
  const view = o.view ?? "eyes";
  const sounds = o.sounds ? resolve(o.sounds) : null;
  if (sounds && !existsSync(sounds)) throw new UsageError(`--sounds ${o.sounds} is not a folder that exists.`);
  if (o.take && !existsSync(o.take)) throw new Error(`Take not found: ${o.take}`);
  const { formatOf, pngOf, now, seconds } = await import("./lib/page.mjs");
  const { buildSite, openSite, siteHash } = await import("./lib/frozen.mjs");
  let format;
  try {
    format = formatOf(o.format ?? "preview", cfg);
  } catch (e) {
    throw new UsageError(e.message);
  }
  if (format.width % 2 || format.height % 2) throw new UsageError(`H.264 as a phone plays it needs an even width and height; ${format.width}x${format.height} is not.`);
  const freeGb = needDisk(cfg);
  const self = fileURLToPath(import.meta.url);
  const sendOff = (name, dir, why) => {
    mkdirSync(dir, { recursive: true });
    const log = join(dir, "clip.log");
    const fd = openSync(log, "a");
    const rest = argv.filter((a) => a !== "--detached" && a !== "--attached");
    const child = spawn(process.execPath, [self, ...rest, ...(o.name ? [] : ["--name", name]), "--attached"], { cwd: process.cwd(), detached: true, stdio: ["ignore", fd, fd], env: { ...process.env, VRPOKER_CLIP_DETACHED: "1" } });
    child.unref();
    console.log(`Clip ${name}: ${why}; it carries on detached as process ${child.pid}.`);
    console.log(`Log: ${shown(log)}`);
    console.log(`Ask how far it is with: node tools/clip.mjs --status ${name}${o.dir ? ` --dir ${o.dir}` : ""}`);
    return 0;
  };
  // The name comes from what was asked, so the working folder is known before anything is built or drawn.
  const takeText = o.take ? readFileSync(resolve(o.take), "utf8") : null;
  const name = safeName(o.name ?? `${o.take ? basename(o.take).replace(/\.take\.json$/, "") : `${preset}${o.seed ? `.s${seed}` : ""}`}.${view}.${tier}.${format.width}x${format.height}${o.captions ? ".captions" : o["no-captions"] ? ".nocaptions" : ""}.f${from}.${secondsAsked !== null ? `${secondsAsked}s` : "whole"}`);
  const dir = join(clipsDir(), name);
  const out = join(clipsDir(), `${name}.mp4`);
  const site = join(dir, "site");
  if (!mode && (readState(dir)?.distributed || existsSync(dir + ".worker.lock") || existsSync(join(dir,"clip.plan.sha256")) || existsSync(join(dir,"parts"))))
    throw new Error("This name belongs to a distributed clip; resume with its original chunk options.");
  if (o.detached) return sendOff(name, dir, "--detached was given");

  const started = now();
  const base = await recordOf(import.meta.url, {}, { browser: true });
  const code = { ...base.code, "tools/lib/frozen.mjs": sha256Of(at("tools", "lib", "frozen.mjs")) };
  const mixCode = { "tools/mix.mjs": sha256Of(at("tools", "mix.mjs")), "tools/lib/mixer.mjs": sha256Of(at("tools", "lib", "mixer.mjs")) };
  // What was asked. A clip that was stopped carries on only for the same asking, from the site and the take
  // it began with; what the pictures are made of is the built site, kept by its hash.
  const request = signatureOf({ take: takeText ? sha256(takeText) : null, preset: o.take ? null : preset, seed: o.take ? null : o.seed ? seed : null, view, tier, width: format.width, height: format.height, captions: !!o.captions, ...(captionsAskedOf(o) === "off" ? { captionsOff: true } : {}), ...(o.shipped ? { shipped: true } : {}), from, seconds: secondsAsked, chunk, code, browser: base.browser });
  let state = readState(dir);
  const save = () => mode ? saveState(dir,state) : writeJson(join(dir, "clip.state.json"), state);
  if (state && !state.finished && state.pid && state.pid !== process.pid && alive(state.pid)) throw new Error(`Clip ${name} is being made by process ${state.pid}; ask with --status ${name}.`);
  // No more clips at once on one machine than work.renderProcessesPerMachine.
  const others = busyClips(clipsDir(), name);
  if (others.length >= cfg.work.renderProcessesPerMachine) throw new Error(`${others.length} clips are being made on this machine already (${others.join(", ")}); work.renderProcessesPerMachine is ${cfg.work.renderProcessesPerMachine}. This one carries on with the same command once one of them is done.`);
  let transfer = null, sharedTake = null;
  if (mode) {
    if (mode !== "chunk-plan" && !existsSync(dir) && (existsSync(out) || existsSync(out+".record.json")))
      throw new Error("Choose a new name; this output already exists.");
    const t = sharedTake = JSON.parse(takeText);
    const plan = planOf({ ticks:t.ticks,tickHz:t.clock.tickHz,fps:t.clock.captureFps,width:format.width,height:format.height,chunk });
    const spans = wordSpansReader(JSON.parse(readFileSync(at("script/lines.json"),"utf8")),
      JSON.parse(readFileSync(at("public/audio/manifest.json"),"utf8")),t.clock.tickHz);
    const expected = expectedReadings(t,plan,spans);
    transfer = await prepareChunks({mode,o,name,dir,root,base,request,takeText,take:t,expected,plan,buildSite,siteHash,width:format.width,height:format.height,samples:cfg.tiers[tier].samples,sha256Of});
    if (!transfer) return 0;
    state = transfer.state;
    if (state.finished) {
      if (sha256Of(out) !== state.outputSha256 || sha256Of(out+".record.json") !== state.recordSha256)
        throw new Error("Finished clip or evidence record changed.");
      console.log(`Clip ${name}: already assembled and verified.`);
      return 0;
    }
    if (transfer.worker && plan.chunks.slice(transfer.range.first,transfer.range.end).every(c=>state.done.some(d=>d.index===c.index))) {
      Object.assign(state,{pid:null,failed:null,now:null});
      save();
      console.log(`Clip ${name}: all requested packets already present. No draw.`);
      return 0;
    }
  }
  const resumed = !!transfer || (!!state && !o.fresh && !state.finished && state.request === request && !!state.plan && existsSync(join(dir, "take.json")) && existsSync(site) && siteHash(site).sha256 === state.site?.sha256);
  if (!resumed) {
    mkdirSync(dir, { recursive: true });
    const fresh = join(dir, "site.new");
    const built = await buildSite(fresh);
    if (state && !o.fresh && state.finished && state.request === request && state.site?.sha256 === built.sha256 && existsSync(out) && sha256Of(out) === state.outputSha256) {
      rmSync(fresh, { recursive: true, force: true });
      console.log(`Clip: ${shown(out)} is already made from the same asking and the same built site (${state.plan.frames} frames).`);
      return 0;
    }
    // Start over: everything of an older run goes, but for the log a detached run is writing.
    for (const f of readdirSync(dir)) if (f !== "clip.log" && f !== "site.new") rmSync(join(dir, f), { recursive: true, force: true });
    rmSync(out, { force: true });
    rmSync(`${out}.record.json`, { force: true });
    renameSync(fresh, site);
    state = { name, request, site: { ...built, commit: base.commit, built: base.made }, plan: null, done: [], now: null, started: base.made, pid: null, log: null, finished: null, failed: null, output: null, drawSeconds: 0 };
  } else console.log(`Clip ${name}: carrying on, ${state.done.length} of ${state.plan.chunks.length} chunks are done; the site is the one built at commit ${state.site.commit} when the clip began.`);
  Object.assign(state, { pid: process.pid, now: null, finished: null, failed: null, log: existsSync(join(dir, "clip.log")) ? shown(join(dir, "clip.log")) : null });
  save();

  let opened = null;
  let consoleLines = [];
  const close = async () => {
    const o2 = opened;
    opened = null;
    if (o2) await o2.close();
  };
  try {
    // A clip that carries on draws the take it began with, whatever the code would make of the preset now.
    const kept = resumed && !transfer ? readFileSync(join(dir, "take.json"), "utf8") : takeText;
    const { take: keptTake, scene } = clipStartOf({ kept, sharedTake, preset, seed });
    // A kept take is big: the whole hand is 182 MB of text. Handed to the page as an argument it closed
    // the browser after about 37 s (MEASURED three times, Dec 2, 2026). So the page reads it as a file,
    // served beside the site, and says how long the text it read is.
    const handed = join(dir, "handed");
    rmSync(handed, { recursive: true, force: true });
    if (kept !== null) {
      mkdirSync(handed, { recursive: true });
      writeFileSync(join(handed, HANDED_TAKE), kept);
    }
    opened = await openSite(site, { width: format.width, height: format.height, tier, ...scene, beside: kept !== null ? [handed] : [] });
    const { page } = opened;
    consoleLines = opened.consoleLines;
    const info = await page.evaluate(() => window.vrPoker.info());
    const made = await page.evaluate(async ({ file, preset, seed }) => {
      const text = file ? await (await fetch(`/${file}`, { cache: "no-store" })).text() : (await window.vrPoker.makeTake({ preset, seed })).text;
      const loaded = await window.vrPoker.loadTake(text);
      return { text: file ? null : text, length: text.length, frames: loaded.frames };
    }, { file: kept !== null ? HANDED_TAKE : null, preset, seed });
    rmSync(handed, { recursive: true, force: true });
    if (kept !== null && made.length !== kept.length) throw new Error(`The page read ${made.length} characters of the take; the take has ${kept.length}.`);
    const madeText = kept ?? made.text;
    const take = keptTake ?? JSON.parse(madeText);
    const takeSha256 = sha256(madeText);
    const fps = take.clock.captureFps;
    const plan = planOf({ ticks: take.ticks, tickHz: take.clock.tickHz, fps, from, seconds: secondsAsked, chunk, width: format.width, height: format.height });
    if (plan.from + plan.frames > made.frames) throw new Error(`The page has ${made.frames} frames of this take; frames ${plan.from} to ${plan.from + plan.frames - 1} are not all there.`);
    if (resumed && JSON.stringify(state.plan) !== JSON.stringify(plan)) throw new Error("The clip that was begun has another plan than this asking gives.");
    state.plan = plan;
    // B1870 (i): the words the script gives each row, and their checked times (script/lines.json and
    // public/audio/manifest.json of this tree). A tree without one of them: the words are not read.
    let spansOf = null;
    // B1906 (2): the line the script gives each row, to set beside the words the page hangs.
    let spokenOf = null;
    try {
      const tree = join(dirname(self), "..");
      const scriptRows = JSON.parse(readFileSync(join(tree, "script/lines.json"), "utf8"));
      spokenOf = spokenReader(scriptRows);
      spansOf = wordSpansReader(scriptRows, JSON.parse(readFileSync(join(tree, "public/audio/manifest.json"), "utf8")), take.clock.tickHz);
    } catch {
      spansOf = null;
    }
    state.take = { preset: take.preset, seed: take.seed, sha256: takeSha256 };
    // A chunk counts as done only while its file is there as it was written.
    if (!transfer) state.done = state.done.filter((d) => existsSync(join(dir, d.file)) && sha256Of(join(dir, d.file)) === d.sha256);
    if (transfer && (!spansOf || !spokenOf || info.samples !== transfer.contract.binding.samples || !info.renderer?.includes("SwiftShader")))
      throw new Error("Missing script timing or unexpected capture settings.");
    if (!resumed) writeFileSync(join(dir, "take.json"), madeText);
    save();
    const usedAgain = state.done.length;
    if (o.captions) await page.evaluate(() => window.vrPoker.setCaptions(true));
    // --no-captions (B1730 (1)): the page's own switch off before any frame is drawn, so no plate of its words lies in a frame.
    if (o["no-captions"]) await page.evaluate(() => window.vrPoker.setCaptions(false));

    const draw = async (i) => pngOf(await stillOf(page, view, i));
    let where = null;
    let frameSeconds = null;
    let drawnNow = 0;
    for (const c of plan.chunks) {
      if (state.done.some((d) => d.index === c.index)) continue;
      if (transfer && !transfer.worker) throw new Error("A coordinator never fills missing frames.");
      if (transfer && (c.index < transfer.range.first || c.index >= transfer.range.end)) continue;
      if (maxChunks !== null && drawnNow >= maxChunks) {
        state.pid = null;
        save();
        console.log(`Clip ${name}: stopped after ${drawnNow} chunks as --max-chunks asked; ${state.done.length} of ${plan.chunks.length} chunks are done. The same command carries on.`);
        return 0;
      }
      drawnNow++;
      needDisk(cfg);
      const frames = join(dir, chunkName(c));
      rmSync(frames, { recursive: true, force: true });
      mkdirSync(frames, { recursive: true });
      const t0 = now();
      // The chunk's frames drawn with a plate of the page's words (B1730 (1)); null once the page gives no count.
      let withPlate = [];
      let wordsRows = [];
      // B1856 (4): the jaw of the drawn mesh in each frame; null once the page gives no reading.
      let mouthRows = [];
      const readings = [];
      for (let k = 0; k < c.count; k++) {
        const f0 = now();
        const frameIdx = c.from + k;
        const bytes = await draw(frameIdx);
        writeFileSync(join(frames, frameName(k)), bytes);
        const seenNow = await page.evaluate(() => {
          const i = window.vrPoker.info();
          const world = window.vrPoker.state?.();
          const speaking = world?.talk?.speaking;
          const said = world?.ui?.captions;
          return { captions: i.captions, mouths: i.mouths, plates: i.plates, boxes: i.plateBoxes, speaking: Array.isArray(speaking) ? speaking.length : null, speakers: Array.isArray(said) ? said.filter((c) => c.place).map((c) => c.speaker) : null, hung: Array.isArray(said) ? said.filter((c) => c.place).map((c) => ({ lineId: c.lineId, speaker: c.speaker, text: c.text, fromTick: c.fromTick })) : null, tick: world?.tick, lines: Array.isArray(speaking) ? speaking.map((l) => ({ lineId: l.lineId, speaker: l.speaker, startTick: l.startTick, endTick: l.endTick })) : null };
        });
        const mouthRow = mouthsRowOf(frameIdx, seenNow.mouths);
        if (mouthRow === null) mouthRows = null;
        else if (mouthRows) mouthRows.push(mouthRow);
        const plates = seenNow.plates;
        if (typeof plates !== "number") withPlate = null;
        else if (withPlate && plates > 0) withPlate.push(frameIdx);
        // B1856 (2): each frame in which a line sounds, with the plate's box in px and the share of it in the picture.
        const wordsRow = wordsRowOf(frameIdx, seenNow, { spansOf, ticksPerFrame: plan.ticksPerFrame });
        if (wordsRow === null) wordsRows = null;
        else if (wordsRows && wordsRow) {
          wordsRows.push(wordsRow);
          console.log(wordsLineOf(wordsRow));
        }
        if (frameIdx === plan.from) {
          state.firstFrameSha256 = sha256(bytes);
          state.standInsFirst = await page.evaluate(() => {
            const i = window.vrPoker.info();
            return i.standInUnits ?? i.standIns;
          });
          state.captionsFirst = await page.evaluate(() => window.vrPoker.info().captions);
        }
        if (frameIdx === plan.from + plan.frames - 1) {
          state.captionsLast = await page.evaluate(() => window.vrPoker.info().captions);
          state.standInsLast = await page.evaluate(() => {
            const i = window.vrPoker.info();
            return i.standInUnits ?? i.standIns;
          });
        }
        if (transfer) readings.push({ frame:frameIdx, tick:seenNow.tick, captions:seenNow.captions, plates, sounds:seenNow.speaking,
          men:seenNow.mouths?.length, png:sha256(bytes), ...(frameIdx===0 ? {standIns:state.standInsFirst} :
            frameIdx===plan.frames-1 ? {standIns:state.standInsLast} : {}) });
        state.now = { chunk: c.index, frames: k + 1, of: c.count };
        if (!transfer) save();
        if (where === null && k === Math.min(1, c.count - 1)) {
          // The second frame drawn says how long the rest will take (the first one also warms the page up).
          frameSeconds = seconds(f0);
          const left = transfer ? plan.chunks.slice(transfer.range.first,transfer.range.end)
            .reduce((sum,p)=>sum+(state.done.some(d=>d.index===p.index)?0:p.count),0)
            : plan.frames - state.done.reduce((a, d) => a + d.frames, 0);
          const estimateSeconds = seconds(started) + frameSeconds * left * 1.2;
          where = whereOf({ estimateSeconds, stepMinutes: cfg.work.stepMinutes, attached: o.attached, detached: o.detached });
          state.estimateSeconds = Number(estimateSeconds.toFixed(1));
          if (where === "detached") {
            rmSync(frames, { recursive: true, force: true });
            state.pid = null;
            save();
            await close();
            return sendOff(name, dir, o.detached ? "--detached was given" : `a frame took ${frameSeconds.toFixed(2)} s, so ${left} frames would take about ${(estimateSeconds / 60).toFixed(1)} minutes, over one step of ${cfg.work.stepMinutes}`);
          }
        }
      }
      const file = `${chunkName(c)}.mp4`;
      ffmpeg(["-framerate", String(fps), "-start_number", "0", "-i", join(frames, "f%06d.png"), "-frames:v", String(c.count), "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-bf", "0", "-g", String(fps), "-r", String(fps), "-video_track_timescale", String(fps * 512), "-an", join(dir, file)]);
      const got = probe(join(dir, file)).video;
      if (!got || got.frames !== c.count) throw new Error(`Chunk ${c.index} was encoded with ${got?.frames ?? 0} frames, not ${c.count}; its frames are kept in ${shown(frames)}.`);
      rmSync(frames, { recursive: true, force: true });
      state.now = null;
      const row = { index: c.index, from: c.from, frames: c.count, file, sha256: sha256Of(join(dir, file)), plates: withPlate, words: wordsRows, mouths: mouthRows };
      if (transfer) {
        if (cleanHead() !== transfer.contract.binding.commit) throw new Error("Checkout changed during recording.");
        const receipt = exportPart(dir,transfer.contract,{...row,readings,drawSeconds:seconds(t0)});
        state.done.push(receipt);
        console.log(`  packet ${file.replace(".mp4",".vpc")} SHA-256 ${receipt.packetSha256}`);
      } else state.done.push(row);
      state.done.sort((a, b) => a.index - b.index);
      state.drawSeconds = Number((state.drawSeconds + seconds(t0)).toFixed(2));
      save();
      console.log(`  chunk ${c.index + 1} of ${plan.chunks.length}: frames ${c.from} to ${c.from + c.count - 1}, ${seconds(t0).toFixed(1)} s`);
    }
    if (transfer?.worker) {
      state.pid = null;
      save();
      console.log(`Clip ${name}: requested range complete in ${shown(join(dir,"parts"))}; no worker mix or mux.`);
      return 0;
    }
    // The coordinator has imported every frame. Recheck both boundary PNGs
    // using stillOf in true last-then-first order, not two arbitrary frames.
    if (transfer && sha256(await draw(plan.frames-1)) !== state.lastFrameSha256)
      throw new Error("The assembled last frame does not reproduce its worker's PNG.");
    const stats = await page.evaluate(() => window.vrPoker.stats()).catch(() => null);
    const endInfo = await page.evaluate(() => window.vrPoker.info()).catch(() => info);
    // Measure drawnAlone (B1337 (4)): re-draw the clip's first frame after its last frame via window.vrPoker.still and compare PNG sha256 byte-for-byte.
    const firstFrameSha256 = state.firstFrameSha256 ?? sha256(await draw(plan.from));
    const recheckSha256 = sha256(await draw(plan.from));
    const drawnAlone = recheckSha256 === firstFrameSha256;
    if (transfer && !drawnAlone) throw new Error("The assembled first frame does not reproduce its worker's PNG.");
    const drawnAloneMeasured = {
      what: "MEASURED by the recorder: re-drew the clip's first frame after its last frame via window.vrPoker.still(view, from) and compared PNG sha256 byte-for-byte",
      frame: plan.from,
      afterFrame: plan.from + plan.frames - 1,
      firstSha256: firstFrameSha256,
      recheckSha256,
    };
    const standIns = mergeStandInUnits(
      state.standInsFirst ?? endInfo.standInUnits ?? endInfo.standIns,
      state.standInsLast ?? endInfo.standInUnits ?? endInfo.standIns,
      Object.keys(cfg.units ?? {}),
    );
    await close();

    // The sound: the mix of the same stretch of the same take.
    const m = mixTake(take, cfg, { sounds, fromTick: plan.fromTick, ticks: plan.ticks, shipped: !!o.shipped });
    if (transfer && (m.skipped.length || m.stats.silent || !Object.keys(m.used).length || roadsOf(m.used).shipped !== Object.keys(m.used).length))
      throw new Error("The coordinator requires a complete shipped mix.");
    const wav = join(dir, "sound.wav");
    // The limit is the finished file's (Decision B49): the sound is tried through the coder and the one gain of
    // the whole clip lowered until the true peak read back holds. No limiter.
    const held = holdPeak({ left: m.left, right: m.right, maxDb: cfg.mix.truePeakMaxDb, wav, kbps: 192 });
    if (m.left.length !== (plan.frames * RATE) / fps) throw new Error(`The mix is ${m.left.length} samples; ${plan.frames} frames at ${fps} a second are ${(plan.frames * RATE) / fps}.`);
    const list = join(dir, "chunks.txt");
    writeFileSync(list, state.done.map((d) => `file '${d.file}'\n`).join(""));
    const mux = transfer ? join(dir,"assembling.mp4") : out;
    if (transfer) verifyImported(dir,state.done);
    muxClip(dir, list, wav, mux);
    const p = probe(mux);
    const faults = [];
    if (!p.video || p.video.frames !== plan.frames) faults.push(`${p.video?.frames ?? 0} frames, not ${plan.frames}`);
    if (p.video?.codec !== "h264") faults.push(`video ${p.video?.codec}, not h264`);
    if (p.video?.pixFmt !== "yuv420p") faults.push(`pixels ${p.video?.pixFmt}, not yuv420p`);
    if (p.video && (p.video.width !== format.width || p.video.height !== format.height)) faults.push(`${p.video.width}x${p.video.height}, not ${format.width}x${format.height}`);
    if (p.video && Math.abs(p.video.fps - fps) > 1e-6) faults.push(`${p.video.fps} frames a second, not ${fps}`);
    if (p.audio?.codec !== "aac") faults.push(`sound ${p.audio?.codec ?? "missing"}, not aac`);
    if (!/mp4/.test(p.format)) faults.push(`container ${p.format}, not mp4`);
    if (faults.length) throw new Error(`The clip is not what was asked: ${faults.join("; ")}.`);
    if (transfer) {
      checkMedia(mux,transfer.contract,plan.frames,true);
      if (cleanHead() !== transfer.contract.binding.commit) throw new Error("Checkout changed during assembly.");
    } else for (const d of state.done) rmSync(join(dir, d.file), { force: true });
    rmSync(list, { force: true });
    if (!transfer) rmSync(site, { recursive: true, force: true }); // coordinator keeps verified inputs for restart
    const outSha256 = sha256Of(mux);
    const report = {
      ...base, what: "clip", name,
      ...(transfer ? {distributed:{...state.distributed,lastFrameSha256:state.lastFrameSha256,packets:state.done.map(d=>d.packetSha256)}} : {}),
      take: { preset: take.preset, seed: take.seed, sha256: takeSha256, file: o.take ? resolve(o.take) : null, kept: shown(join(dir, "take.json")), ticks: take.ticks, tickHz: take.clock.tickHz },
      view, tier, samples: info.samples, format, ...captionsRecordOf({ asked: captionsAskedOf(o), pageFirst: state.captionsFirst ?? endInfo.captions, pageLast: state.captionsLast ?? endInfo.captions, take: typeof take.captions === "boolean" ? take.captions : null, plates: platesOfChunks(state.done), words: wordsSeenOf(state.done), letters: plateWordsOf(state.done, spokenOf) }), from: plan.from, frames: plan.frames, fps, seconds: plan.seconds, frameCountIsLengthTimesRate: p.video.frames === plan.seconds * fps,
      drawnAlone, drawnAloneMeasured, chunk: plan.chunk, chunks: plan.chunks.length, chunksUsedAgain: usedAgain, site: { ...state.site, what: "a built copy of the site (vite build), made when the clip began and kept until it was done; every frame was drawn from it" }, where: process.env.VRPOKER_CLIP_DETACHED ? "detached" : "here", frameSeconds, estimateSeconds: state.estimateSeconds ?? null, drawSeconds: state.drawSeconds, secondsThisRun: Number(seconds(started).toFixed(1)), freeDiskGb: freeGb, framesDeleted: !readdirSync(dir).some((f) => f.startsWith("chunk-")),
      renderer: endInfo.renderer, standIns, stats, mouths: mouthsRecordOf(state.done),
      sound: { mixCode, mixedFrom: m.mixedFrom, roads: roadsOf(m.used), mix: cfg.mix, stats: m.stats, levelRule: m.rule,
        finished: { what: "MEASURED on the sound read back out of the AAC coder at 192 kb/s, the coder of this clip (Decision B49); trimDb is what the one gain of the whole clip was lowered by to hold mix.truePeakMaxDb; stats above are of the mix before the coder and before the trim", truePeakMaxDb: cfg.mix.truePeakMaxDb, trimDb: held.trimDb, marginDb: held.marginDb, tries: held.tries, readBack: { lufs: Number(held.readBack.lufs.toFixed(2)), truePeakDb: Number(held.readBack.truePeakDb.toFixed(3)) } }, used: m.used, played: m.played.length, skipped: m.skipped, notes: m.notes, heard: "UNKNOWN: nobody in the build can hear (mix.note)" },
      output: { path: shown(out), bytes: statSync(mux).size, sha256: outSha256, probe: p },
    };
    writeJson(`${mux}.record.json`, report);
    if (transfer) {
      if (report.captions !== true || report.mouths.frames !== plan.frames)
        throw new Error("Incomplete caption or jaw proof; inputs and failed record retained.");
      renameSync(mux+".record.json",out+".record.json");
      renameSync(mux,out); // publish the verified movie last
      state.recordSha256 = sha256Of(out+".record.json");
    }
    Object.assign(state, { pid: null, finished: base.made, finishedAt: mountainTime(statSync(out).mtime), output: shown(out), outputSha256: outSha256 });
    save();
    const missing = new Set(m.skipped.map((k) => `${k.kind} ${k.id}`)).size;
    console.log(`Clip: ${shown(out)}, ${p.video.frames} frames = ${plan.seconds} s x ${fps}, ${format.width}x${format.height}, ${p.video.codec} ${p.video.pixFmt} with ${p.audio.codec}, ${(statSync(out).size / 1e6).toFixed(2)} MB; take ${take.preset} seed ${take.seed} (${takeSha256.slice(0, 12)}), view ${view}, tier ${tier}${usedAgain ? `; ${usedAgain} chunks used again` : ""}; ${seconds(started).toFixed(1)} s this run.`);
    console.log(`Sound mixed from ${m.mixedFrom}.`);
    console.log(m.stats.silent ? `Sound: silence${missing ? `, ${missing} sounds have no file yet (in the record)` : ", the take has no sound"}.` : `Sound: ${m.stats.played} played, ${m.stats.skipped} skipped for a missing file; ${m.stats.lufs} LUFS, true peak ${m.stats.truePeakDb} dB over the whole take.`);
    return 0;
  } catch (e) {
    if (state && existsSync(dir)) {
      Object.assign(state, { pid: null, failed: String(e?.message ?? e).split("\n")[0] });
      save();
    }
    for (const l of consoleLines.slice(-8)) console.error("  page " + l);
    throw e;
  } finally {
    await close();
  }
};

await main(import.meta.url, "Clip", USAGE, run);
