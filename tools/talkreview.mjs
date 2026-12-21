#!/usr/bin/env node
// npm run talkreview -- --take FILE.take.json [--piece KEY | --all] [--no-deliver] [--replace] [--mark "WORDS"]
// npm run talkreview -- --list [--piece KEY]
// npm run talkreview -- --again --one-gain DB --take FILE.take.json [--piece KEY [--laugh short|whole]] [--out DIR] [--no-deliver] [--replace] [--mark "WORDS"]
// npm run talkreview -- --again --one-gain DB --take FILE.take.json --piece peanut --number NN [--laugh-record audio/trials/.../record.json] [--out DIR] [--no-deliver] [--replace] [--mark "WORDS"]
// Run it as: node tools/talkreview.mjs
// The test talking Brandon receives at Review stop 2 (kit/11-TALK.md, section 8; kit/08-BUILD-ORDER.md,
// Phase 5): the eight pieces of script/review_set.json, each DRY (no room, no beds, no place), on a plain card
// that shows the captions, named by export.files.reviewTalk.
//   - The rows play in the piece's order. Two rows that follow each other inside one moment the game plays as a
//     sequence (script/moments.json, play "sequence") stand as far apart as the game's engine would put them
//     (src/talk/engine.ts): after the row before by talk.gapSeconds of the row's `lands`; a row that "cuts in"
//     starts before the row before it has ended and does not stop it; a sound "under the line" starts under the
//     line before it, TUNING.underLineAt of the way through (src/talk/tuning.ts), or earlier where it would run
//     past the line's end from there (the tick that lets it end with the line, never before
//     TUNING.underLineNotBefore of the line; the lead's B4741 and B4759 (2)), and never stops it.
//   - Between two rows that are not of one sequence the game would wait for an action (a deal, a bet, a fold):
//     there the file holds talk.reviewBetweenCallsSeconds of silence, in place of the action.
//   - A row lasts as long as the list of what ships says its file is (`seconds`), as in the game (the sound's
//     lineSeconds). Only voice files that ship are used (public/audio/manifest.json, kind "line"; the files of
//     its first set). A piece with a row that does not ship is NOT filled with silence: the command says which
//     rows are missing and makes no file for that piece.
//   - Captions: a voice file's word times are not trusted until its timing is marked checked (kit/addenda/009,
//     section 4), and the engine does not read them (src/talk/captions.ts: NOT BUILT). The parts of a caption
//     and when each shows are asked of the engine's own captionParts, never worked out here. A sound without
//     words and a cue have no caption, as in the game; the card names them in small type so a note can find them.
//   - Levels: through renderMix of tools/lib/mixer.mjs, as the game's offline mix sets a voice (each file to
//     mix.voiceLufs), no place, no room. Then ONE GAIN FOR THE NINE (the manager's call M38): each file's own
//     gain is worked out as before (to mix.programLufs, held under mix.truePeakMaxDb on the finished file's
//     sound), and every file is then made with the smallest of the nine, so a voice is as loud in every file
//     as it is against the others in the game. No limiter, no compressor. Each card gives its file's reading.
//     The nine gains are in out/work/talk-review/one-gain.json. So every run that makes a file needs the
//     ninth's take: with --take alone the ninth is made, with --piece KEY that dry piece, with --all the nine.
// The ninth file (export.files.reviewTalkInRoom: "One hand at the table" in the room) is made with --take FILE
// from a take of the game with its seed recorded (npm run take -- --preset review.hand): the take's own event
// log is mixed by mixTake of tools/mix.mjs (the places, the room, the beds, the radio), and the captions are
// the engine's over each voice row of the take, from the tick the take says it at. A take whose voice rows
// inside its stretch are not the 23 of the piece `hand`, in the piece's order, is refused, and the message
// names the rows that differ. Rows before the take's first tick are not rows of the piece. Without --take
// nothing is made and the command says so; it never fakes a take.
// THE GAME'S OWN LAUGH (the lead's B8035 (2), Dec 15, 2026: "the take is the game's own and no review-only path is
// made in the game. The reactive laugh is the game working"): a voice row of the take that is not the piece's next
// row stands outside the 23 only when its id is in the men's reactive laugh pool (REACTIVE_LAUGH_ROWS of
// src/scenes/sal/puppet/system.ts, read through tsx: a man's pooled rows and the script's cues whose sound is one
// of them). It is mixed as the take says it, named on its card and on the opening card, written into the record by
// name (`theGamesOwnLaughs`) and counted in no "row n of 23". Any other extra row still fails, by name.
// A FILE MADE AGAIN (kit/addenda/012, section 3.5; the manager's call M59): --again makes one file of the nine
// anew under a new number, because no name is used twice. The numbers are written once, in AGAIN: without
// --piece the hand in the room (it follows file 09), with --piece KEY that dry piece (the peanut follows file
// 07). A film keeps its kind; only the number is new. THE GAIN OF THE FILES MADE AGAIN (the lead's ruling of
// Dec 2, 2026, 1:50 PM MT): they share one gain, the SMALLER of the one gain of the nine files delivered
// before them, given as a number with --one-gain DB (-1.78), and the own gain of the hand in the room made
// again, on the tree the tool runs on. So mix.truePeakMaxDb is held and a voice is as loud in the new files as
// in files 01 to 09, or lower by the difference the record names. Every --again run therefore needs the take
// (--take FILE), also for a dry piece. If the hand's own gain is more than AGAIN.mostUnderDb under the gain
// given, or a dry piece's own gain is smaller than the gain shared, nothing is made and the message gives the
// numbers. They are also in one-gain.NN.json and in the record.
// THE NUMBER GIVEN (the lead's mail of Dec 5, 2026, 12:12 AM MT; the brief kit/notes/brief-sound-ninth-owner.md,
// Job 1): --number NN makes a dry piece again under a number given on the command line, so a later remake needs
// no number written into this file. NN is a whole number above every number this file writes (the nine's, AGAIN's
// and LAUGH's: above 12 today); whoever runs it sees to it that NN has not gone out before (deliver/ refuses a
// name that is there unless --replace is given). With --number alone the piece is made with the rows that ship,
// as Test Talk 07 was (so the peanut with the laugh that ships today). With --laugh-record FILE the sound of row
// C6.21 is taken from the cut that record names: a record.json under audio/trials/, laid out as
// pipeline/sound/trialcuts.mjs and pipeline/sound/laughtrials9.mjs lay theirs out, with one field more, `says`
// (what the cut is, in a few words, for the laugh's card). --laugh short|whole and Test Talk 11 and 12 are as before.
// --out DIR (under out/work/): a trial. The video and its record go there and nothing goes to deliver/.
// --mark "WORDS" puts words on the opening card of every file made and in its record (whoever runs it sets them).
// Videos and records go to out/work/talk-review/ with copies in deliver/ (both git-ignored). Nobody in the
// build can hear (mix.note): a record holds what was measured, never how it sounds.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { UsageError, main, parse, sha256Of, shown, safeName, needDisk, recordOf, writeJson, config, root, at } from "./lib/cli.mjs";
import { RATE, OWN as MIX_OWN, integratedLufs, truePeakDb, renderMix, wavBytes } from "./lib/mixer.mjs";
import { decode } from "./lib/loader.mjs";
import { heldWords, heldVoicesOf } from "./lib/levels.mjs";
import { gainDbOf, RULE, mixTake, soundLogOf, roomOf, leastFadeArgs } from "./mix.mjs"; // the one rule the mix uses: the game's own once it is on main
import { exportName, keepFile } from "./keep.mjs";
import { drawCardsWhole, cardsWholeOf, encodeCards, holdPeak, twoChannels, writeCardsList } from "./lib/cardvideo.mjs";

export const USAGE = "Usage: node tools/talkreview.mjs --take FILE.take.json [--piece KEY | --all] [--no-deliver] [--replace] [--mark \"WORDS\"] [--out DIR under out/work/, a trial]   or   --again --one-gain DB --take FILE.take.json [--piece KEY [--laugh short|whole]]: a file made again under its new number (without --piece the hand in the room), at the smaller of the gain given and the hand's own   or   --list [--piece KEY]";

/** The block that carries --mark on an opening card: words on the file as a whole, set by whoever runs the command. */
export const markBlock = (mark) => (mark ? [{ style: "small", accent: true, text: `Mark: ${mark}.` }] : []);

/** This command's own numbers: nothing in the kit or the config gives them. Seconds. */
export const OWN = {
  openSeconds: 6, // the opening card (it holds the measured loudness), in silence
  leadSeconds: 0.5, // silence before the first row
  endSeconds: 1.5, // silence after the last row has ended
  takeLevelsSeconds: 12, // the ninth file's second opening card: its loudness, the turn under a voice, what holds it
  takeHeadSeconds: 12, // the ninth file's third opening card, with the take's own words on how the hand was dealt
  inRoomKey: "hand", // the piece of the review set that the ninth file is
};

/**
 * THE FILES MADE AGAIN after Review stop 2, and their numbers, written once (kit/addenda/012, section 3.5; the
 * manager's call M59; the lead's brief of Dec 2, 2026). No name is used twice, so a file made again takes a
 * new number and keeps its kind. `inRoom`: the hand in the room, made again from a new take (it follows file
 * 09). `dry`: a dry piece made again, by its key in script/review_set.json (the peanut follows file 07).
 * A number here is never one of the nine's own and never changes once a file has gone out under it.
 * `mostUnderDb`: how far under the gain given the hand's own gain may lie before nothing is made (the lead's
 * ruling of Dec 2, 2026, 1:50 PM MT: 0.5 dB, so -2.28 dB under a given -1.78).
 */
export const AGAIN = Object.freeze({ inRoom: 10, dry: Object.freeze({ peanut: 11 }), mostUnderDb: 0.5 });

/**
 * What is wrong with the numbers of the files made again, against the pieces of the review set: a number the
 * nine already have (1 to the count of pieces, and one more for the hand in the room), a number written
 * twice, or a key that is no piece. "" when nothing is. Pure.
 */
export const againFault = (pieces, again = AGAIN) => {
  const taken = pieces.length + 1;
  const all = [["the hand in the room", again.inRoom], ...Object.entries(again.dry)];
  for (const [what, nn] of all) if (!Number.isInteger(nn) || nn <= taken) return `The number ${nn} written for ${what} is one of the first ${taken} files' own: no name is used twice.`;
  if (new Set(all.map(([, nn]) => nn)).size !== all.length) return "Two files made again have one number: no name is used twice.";
  const unknown = Object.keys(again.dry).filter((k) => !pieces.some((p) => p.key === k));
  return unknown.length ? `The review set has no piece ${unknown.join(", ")}.` : "";
};

/** The file a file made again follows: its number among the nine, and the new number. Pure. */
export const followsOf = (pieces, key = null, again = AGAIN) => (key ? { nn: again.dry[key], follows: pieces.find((p) => p.key === key).nn } : { nn: again.inRoom, follows: pieces.length + 1 });

/**
 * THE NUMBER OF A FILE MADE AGAIN, GIVEN ON THE COMMAND LINE (--number NN). The numbers this file writes: the
 * nine's own (1 to the count of pieces, and one more), AGAIN's and LAUGH's. Pure.
 */
export const numbersWritten = (pieces, again = AGAIN, laugh = LAUGH) => [...Array.from({ length: pieces.length + 1 }, (_, i) => i + 1), again.inRoom, ...Object.values(again.dry), ...Object.values(laugh.cuts).map((c) => c.nn)];
/** What is wrong with a number given: "" when it is a whole number above every number written here. Pure. */
export const numberFault = (given, pieces, again = AGAIN, laugh = LAUGH) => {
  const top = Math.max(...numbersWritten(pieces, again, laugh));
  const nn = Number(given);
  return typeof given === "string" && /^\d+$/.test(given.trim()) && Number.isInteger(nn) && nn > top && nn <= 99 ? "" : `--number is a whole number from ${top + 1} to 99, not ${given}: 1 to ${top} are the numbers of files that have gone out or are written in tools/talkreview.mjs, and no name is used twice.`;
};

/**
 * The laugh's cut from a record given by its path (--laugh-record FILE with --number NN): what laughSwapOf reads
 * the record against. `file` is the record's path from the repo's root, with forward slashes: a record.json
 * under audio/trials/. The record's `says` (what the cut is, a few words) stands on the laugh's card where
 * LAUGH_SAYS stands for the two cuts of M75. Throws, naming the fault. Pure.
 */
export const laughGivenOf = (file, nn, rec, laugh = LAUGH) => {
  const m = /^(audio\/trials\/[A-Za-z0-9._\-/]+)\/record\.json$/.exec(String(file));
  if (!m || m[1].split("/").includes("..")) throw new UsageError(`--laugh-record is a record.json under audio/trials/ (a cut that does not ship), not ${file}.`);
  if (typeof rec?.says !== "string" || rec.says.trim() === "" || rec.says.length > 90) throw new Error(`${file} cannot be read for the laugh's cut: \`says\` is not a few words on what the cut is (1 to 90 characters). Nothing was made.`);
  return Object.freeze({ ...laugh, cuts: Object.freeze({ given: Object.freeze({ nn, dir: m[1], says: rec.says.trim() }) }) });
};

/**
 * VINCE'S LAUGH, TWO CUTS FOR BRANDON'S EAR (the manager's call M75, Dec 2, 2026, 3:38 PM MT): the piece
 * "peanut" whole, as Test Talk 07 played it, with the sound of one row (`id`) taken from a cut of the laugh's
 * new take that is NOT SHIPPED: a file outside public/audio, in a folder the sound's buyer laid out
 * (pipeline/sound/trialcuts.mjs; its record.json beside it). `short` is Test Talk 11, `whole` Test Talk 12.
 * Nothing under public/audio is read for that row and nothing there is changed. --again --piece peanut
 * --laugh short|whole makes one of the two; the film's record names the file, its sha256 and its seconds.
 */
export const LAUGH = Object.freeze({ piece: "peanut", id: "C6.21", cardSeconds: 8, cuts: Object.freeze({ short: Object.freeze({ nn: 11, dir: "audio/trials/laugh/short" }), whole: Object.freeze({ nn: 12, dir: "audio/trials/laugh/whole" }) }) });

/**
 * What a film of the laugh reads of a cut's record.json (the buyer's), or what is wrong with it. Pure.
 * `rec`: that record, parsed. Returns { key, nn, id, dir, record, file, sha256, seconds, lufs, peakDb,
 * cutSeconds, marks: [{ name, pass, value, detail }], marksPass, missed, take, takeSha256, start, end }.
 * The sound is the record's `files.opus.file`; the mix sets the row from that entry's `lufs` and `peakDb`, as
 * it sets a shipped row from the list's. Throws, naming every fault: a film is never made from a record that
 * is not whole, and never from a file under public/audio (that would be a shipped file, not a trial's).
 */
export const laughSwapOf = (key, rec, laugh = LAUGH) => {
  const cut = laugh.cuts[key];
  if (!cut) throw new UsageError(`--laugh is one of ${Object.keys(laugh.cuts).join(", ")}, not ${key}.`);
  const f = rec?.files?.opus;
  const isNum = (v) => typeof v === "number" && Number.isFinite(v);
  const faults = [
    rec?.row === laugh.id ? "" : `its \`row\` is ${JSON.stringify(rec?.row)}, not ${laugh.id}`,
    typeof f?.file === "string" && f.file.startsWith(`${cut.dir}/`) ? "" : `\`files.opus.file\` is not a file of ${cut.dir}/`,
    typeof f?.file === "string" && f.file.startsWith("public/audio/") ? "`files.opus.file` is under public/audio" : "",
    typeof f?.sha256Whole === "string" && /^[0-9a-f]{64}$/.test(f.sha256Whole) ? "" : "`files.opus.sha256Whole` is not a sha256",
    ...["seconds", "lufs", "peakDb"].map((k) => (isNum(f?.[k]) ? "" : `\`files.opus.${k}\` is not a number`)),
    isNum(rec?.seconds) ? "" : "`seconds` is not a number",
    typeof rec?.marksPass === "boolean" ? "" : "`marksPass` is not true or false",
    Array.isArray(rec?.marks) && rec.marks.length > 0 && rec.marks.every((m) => typeof m?.name === "string" && typeof m.pass === "boolean" && isNum(m.value) && typeof m.detail === "string" && m.detail.trim() !== "") ? "" : "`marks` is not a list of marks, each with `name`, `pass`, `value` and `detail`",
  ].filter(Boolean);
  if (!faults.length && rec.marksPass !== rec.marks.every((m) => m.pass)) faults.push("`marksPass` is not what `marks` say");
  if (faults.length) throw new Error(`${cut.dir}/record.json cannot be read for the laugh's ${key} cut: ${faults.join("; ")}. Nothing was made.`);
  const marks = rec.marks.map((m) => ({ name: m.name, pass: m.pass, value: m.value, detail: m.detail }));
  return { key, nn: cut.nn, ...(cut.says ? { says: cut.says } : {}), id: laugh.id, dir: cut.dir, record: `${cut.dir}/record.json`, file: f.file, sha256: f.sha256Whole, seconds: f.seconds, lufs: f.lufs, peakDb: f.peakDb, cutSeconds: rec.seconds, marks, marksPass: rec.marksPass, missed: marks.filter((m) => !m.pass), take: rec.take ?? null, takeSha256: rec.takeSha256 ?? null, start: rec.start ?? null, end: rec.end ?? null };
};

/** The piece with the laugh's row taken from the cut: its file, seconds and listed numbers are the cut's. Pure. */
export const withLaughOf = (piece, swap) => {
  if (!piece.rows.some((r) => r.id === swap.id)) throw new Error(`The piece ${piece.key} has no row ${swap.id}: the laugh's cut has no place in it.`);
  return { ...piece, nn: swap.nn, laugh: swap, rows: piece.rows.map((r) => (r.id === swap.id ? { ...r, file: swap.file, seconds: swap.seconds, listLufs: swap.lufs, listPeakDb: swap.peakDb, shipped: { file: r.file, seconds: r.seconds, listLufs: r.listLufs, listPeakDb: r.listPeakDb } } : r)) };
};

/**
 * The words of the opening card on the laugh (M75, point 7). The frame is the manager's: "Vince's laugh made
 * again; not in the game; here for his ear; how it sounds is UNKNOWN until he has heard it"; SHORT: "the first
 * burst of the new take, its length, and that it passes the manager's three marks"; WHOLE: "the new take
 * whole, its length, and that it misses two of the manager's three marks, naming the two with their numbers".
 * Every number is the cut's record's: its length (`seconds`), the count of marks, and of each mark missed the
 * first clause of the buyer's own `detail` (up to its first ";"), which holds the number. Pure.
 */
export const LAUGH_SAYS = Object.freeze({ short: "the first burst of the new take", whole: "the new take whole" });
const countWord = (n) => ["no", "one", "two", "three", "four", "five", "six"][n] ?? String(n);
export const laughLines = (swap) => {
  const all = swap.marks.length;
  return [
    `Row ${swap.id}: ${swap.says ?? LAUGH_SAYS[swap.key]}, ${swap.cutSeconds.toFixed(3)} s.`,
    swap.marksPass
      ? `It passes the manager's ${countWord(all)} marks.`
      : `It misses ${countWord(swap.missed.length)} of the manager's ${countWord(all)} marks: ${swap.missed.map((m) => m.detail.split(";")[0].trim()).join("; ")}.`,
    "Not in the game: here for Brandon's ear.",
    "How it sounds is UNKNOWN until he has heard it.",
  ];
};
export const LAUGH_TITLE = "Vince's laugh made again";
export const laughWords = (swap) => `${LAUGH_TITLE}. ${laughLines(swap).join(" ")}`;

/**
 * The laugh's card: a card of its own after the opening card, in silence, `laugh.cardSeconds` long (the
 * opening card cannot hold its words and the levels whole). `shown` is stretchesOf's, made with an opening
 * that long the longer; the opening stretch is split in two. Pure.
 */
export const withLaughCard = (shown, fps, laugh = LAUGH) => {
  const [open, ...rest] = shown.stretches;
  const frames = Math.round(laugh.cardSeconds * fps);
  if (!open?.open || open.frames <= frames) throw new Error("The opening is not long enough to hold the laugh's card.");
  return { ...shown, stretches: [{ ...open, frames: open.frames - frames }, { laughCard: true, fromFrame: open.frames - frames, frames, line: null, sounds: [] }, ...rest] };
};

/**
 * THE ONE GAIN OF THE FILES MADE AGAIN (the lead's ruling of Dec 2, 2026, 1:50 PM MT): the smaller of the gain
 * given with --one-gain (`givenDb`: the one gain of the nine files delivered before them, the manager's call
 * M38) and the own gain of the hand in the room made again (`room`, a gainRow). Every file made again is made
 * with it. `own` is the row of the file being made (the hand's own row for the hand).
 * WHERE THE GAIN GIVEN IS THE SMALLER, the hand is first tried at it through the AAC coder, and what the peak
 * hold takes off there (`room.atTheGainGiven.trimDb`) comes off the one gain. MEASURED on the render of Dec 2,
 * 2026 at 8aabb4d3: the hand's own gain was -1.65 dB (read back -1.35 dB), but at the smaller -1.78 dB the
 * coder gave the peak back at -0.97 dB, over the limit, and the peak hold took 0.13 dB more. The tool had fixed
 * the one gain before that try, so the file missed it and its check `program` was false.
 * - `underTheNineDb`: how far the gain lies under the one given, so how much lower a voice is in the files
 *   made again than in files 01 to 09. 0 when the given gain holds.
 * - `tooFarUnder`: the hand's own gain is more than `mostUnderDb` under the gain given. Nothing is made.
 * - `fits`: the file's own gain is not smaller than the gain shared, so its true peak holds the limit.
 * In the shape of sharedGainOf, with `given: true`. Pure.
 */
export const givenGainOf = (givenDb, room, own, follows, mostUnderDb = AGAIN.mostUnderDb) => {
  if (typeof givenDb !== "number" || !Number.isFinite(givenDb)) throw new Error("The gain given is not a number.");
  // Where the gain given is the smaller, the hand was tried at it through the coder (`room.atTheGainGiven`):
  // what the peak hold took off there comes off the one gain, for every file made again.
  const atTheGainGiven = givenDb < room.effectiveDb ? room.atTheGainGiven ?? null : null;
  const takenOffAtTheGainGivenDb = atTheGainGiven ? atTheGainGiven.trimDb : 0;
  const db = Number((Math.min(givenDb, room.effectiveDb) - takenOffAtTheGainGivenDb).toFixed(4));
  const floorDb = Number((givenDb - mostUnderDb).toFixed(4));
  return {
    db, given: true, givenDb, roomOwnDb: room.effectiveDb, atTheGainGiven, takenOffAtTheGainGivenDb, underTheNineDb: Number((givenDb - db).toFixed(4)), floorDb, tooFarUnder: db < floorDb,
    follows, smallest: null, files: own === room ? [room] : [room, own], thisFile: own, fits: own.effectiveDb >= db,
    why: "the smaller of the one gain of the nine delivered files (the manager's call M38), given with --one-gain, and the own gain of the hand in the room made again",
    rule: `The files of test talking made again (kit/addenda/012, section 3.5) share one gain: the smaller of the one gain of the nine files delivered before them and the own gain of the hand in the room made again, on the tree the tool ran on (the lead's ruling of Dec 2, 2026, 1:50 PM MT). So mix.truePeakMaxDb is held, and a voice is as loud in them as in files 01 to 09 or lower by underTheNineDb. The nine's gain is GIVEN to the tool with --one-gain, as whoever runs it states it; this tool did not measure the nine. Each file's own gain is worked out as before and stands beside it. If the hand's own gain is more than ${mostUnderDb} dB under the gain given, nothing is made. No limiter.`,
  };
};

const num = (v, places = 2) => (Number.isFinite(v) ? Number(v.toFixed(places)) : null);
const signed = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(2)}`;

/** The file of a shipped voice piece, from the repo's root. */
export const shippedPath = (manifest, piece) => `public/audio/${manifest.sets.first.dir}/${piece.file}.${manifest.sets.first.ext}`;

/**
 * The eight pieces as they will be made. Pure. `lines` is script/lines.json, `momentOf` gives the moment of a
 * row (script/moments.json: { id, play }), `has(path)` says whether a file is on disk.
 * Returns [{ nn, key, name, rows: [{ n, id, speaker, kind, lands, moment, play, file, seconds }], missing: [{ id, why }] }].
 */
export const piecesOf = (reviewSet, lines, manifest, momentOf, has = () => true) => {
  const row = new Map(lines.map((r) => [r.id, r]));
  return reviewSet.pieces.map((p, i) => {
    const missing = [];
    const rows = p.ids.map((id, n) => {
      const r = row.get(id);
      if (!r) {
        missing.push({ id, why: "no row of script/lines.json" });
        return { n: n + 1, id };
      }
      const item = manifest?.items?.[id];
      const piece = item?.kind === "line" ? item.pieces?.[0] : null;
      const file = piece ? shippedPath(manifest, piece) : null;
      if (!piece) missing.push({ id, why: "not in the list of what ships (public/audio/manifest.json)" });
      else if (!has(file)) missing.push({ id, why: `${file} is in the list of what ships and is not on disk` });
      const m = momentOf(id);
      return { n: n + 1, id, speaker: r.speaker, kind: r.kind, lands: r.lands, moment: m?.id ?? null, play: m?.play ?? null, file, seconds: piece?.seconds ?? null, listLufs: piece?.lufs ?? null, listPeakDb: piece?.peakDb ?? null };
    });
    return { nn: i + 1, key: p.key, name: p.name, rows, missing };
  });
};

/** The exported name of a piece, without its ending. Every word of the piece's name starts with a capital, as the pattern's own example does. */
export const nameOf = (cfg, piece) => exportName(cfg, { key: "reviewTalk", nn: piece.nn, fill: { "Piece name": piece.name.replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase()) }, resolution: `${cfg.formats.preview.width}x${cfg.formats.preview.height}` });

/**
 * When each row starts and ends, in ticks from the start of the file, by the engine's rules (see the head).
 * Pure. `talk` is the config's, `tuning` src/talk/tuning.ts's TUNING, `tickHz` the clock's.
 * Returns { rows: [{ ...row, startTick, endTick, wait: { rule, seconds, afterRow } }], ticks }.
 */
export const scheduleOf = (rows, talk, tuning, tickHz, own = OWN) => {
  const ticks = (s) => Math.round(s * tickHz);
  const out = [];
  let lastEnd = ticks(own.openSeconds);
  let before = null; // the row before, not counting sounds under a line
  for (const r of rows) {
    const length = Math.max(1, ticks(r.seconds));
    let startTick;
    let wait;
    if (!before) {
      startTick = lastEnd + ticks(own.leadSeconds);
      wait = { rule: "the first row: nothing is before it, its `lands` has nothing to follow", seconds: own.leadSeconds, afterRow: null };
    } else if (r.lands === "under the line") {
      // The engine's own rule (src/talk/engine.ts, underAt()): the earlier of the line's share and the tick that
      // lets the sound end with the line, never before the floor's share of the line.
      const line = before.endTick - before.startTick;
      startTick = before.startTick + Math.max(Math.ceil(line * tuning.underLineNotBefore), Math.min(Math.round(line * tuning.underLineAt), line - length));
      wait = { rule: `under the line before it: the earlier of ${tuning.underLineAt} of the way through it (TUNING.underLineAt) and the tick that lets it end with the line, never before ${tuning.underLineNotBefore} of it (TUNING.underLineNotBefore); it does not stop the line`, seconds: num((startTick - before.endTick) / tickHz, 4), afterRow: before.id };
    } else if (r.moment && r.moment === before.moment && r.play === "sequence") {
      const gap = talk.gapSeconds[r.lands];
      const g = typeof gap === "number" ? gap : 0;
      startTick = lastEnd + ticks(g);
      wait = { rule: `the game's own wait inside one sequence: "${r.lands}"${typeof gap === "number" ? ` (talk.gapSeconds, ${g} s after the row before ends)` : " (no gap: when the row before ends)"}${g < 0 ? "; the row before is not stopped" : ""}`, seconds: g, afterRow: before.id };
    } else {
      startTick = lastEnd + ticks(talk.reviewBetweenCallsSeconds);
      wait = { rule: "the game would wait for an action here (the two rows are not of one sequence): talk.reviewBetweenCallsSeconds of silence", seconds: talk.reviewBetweenCallsSeconds, afterRow: before.id };
    }
    const row = { ...r, startTick, endTick: startTick + length, wait };
    out.push(row);
    if (r.lands !== "under the line" || !before) {
      lastEnd = row.endTick;
      before = row;
    }
  }
  const end = Math.max(lastEnd, ...out.map((r) => r.endTick));
  return { rows: out, ticks: end + ticks(own.endSeconds) };
};

/**
 * What the card shows at each frame: the caption part of the spoken line that started last and still runs, and
 * any sound without words that runs. `partsOf(id, startTick, endTick)` is the engine's captionParts.
 * Returns the stretches [{ fromFrame, frames, line: { n, id, speaker, part, parts, from, to, rows } | null, sounds: [{ n, id, speaker }] }],
 * the first of them the opening card (`open: true`).
 */
export const stretchesOf = (schedule, tickHz, fps, partsOf, own = OWN) => {
  const perFrame = tickHz / fps;
  if (!Number.isInteger(perFrame)) throw new Error(`clock.tickHz ${tickHz} does not divide evenly by ${fps} frames a second.`);
  const frames = Math.ceil(schedule.ticks / perFrame);
  const open = Math.round(own.openSeconds * fps);
  const parts = new Map(schedule.rows.filter((r) => r.kind === "line").map((r) => [r.id, partsOf(r.id, r.startTick, r.endTick)]));
  const stateAt = (tick) => {
    let line = null;
    for (const r of schedule.rows) if (r.kind === "line" && r.startTick <= tick && tick < r.endTick && (!line || r.startTick >= line.startTick)) line = r;
    let shown = null;
    if (line) {
      const ps = parts.get(line.id);
      const i = ps.findIndex((p) => p.startTick <= tick && tick < p.endTick);
      if (i >= 0) shown = { n: line.n, id: line.id, speaker: line.speaker, part: i + 1, parts: ps.length, from: ps[i].from, to: ps[i].to, rows: ps[i].rows };
    }
    const sounds = schedule.rows.filter((r) => r.kind !== "line" && r.startTick <= tick && tick < r.endTick).map((r) => ({ n: r.n, id: r.id, speaker: r.speaker, ...(r.gamesOwnLaugh ? { gamesOwnLaugh: true, startTick: r.startTick } : {}) }));
    return { line: shown, sounds };
  };
  const out = [{ open: true, fromFrame: 0, frames: open, line: null, sounds: [] }];
  let key = null;
  for (let f = open; f < frames; f++) {
    const s = stateAt(f * perFrame);
    const k = `${s.line ? `${s.line.id}#${s.line.part}` : "-"}|${s.sounds.map((x) => x.id).join(",")}`;
    if (k === key) out[out.length - 1].frames++;
    else out.push({ fromFrame: f, frames: 1, ...s });
    key = k;
  }
  return { stretches: out, frames, parts };
};

/** The words on the loudness reached, for the opening card and the record. Pure. Every number in them is measured. */
export const levelWords = (stats, mix, heldRows = 0, shared = null) => {
  if (stats.lufs === null) return "The loudness of this file could not be measured.";
  const short = Math.max(0, mix.programLufs - stats.lufs);
  if (shared) return `Loudness of this file, MEASURED: ${stats.lufs.toFixed(2)} LUFS, true peak ${stats.truePeakDb.toFixed(2)} dB. Each voice file is set to ${mix.voiceLufs} LUFS, as the game's mix sets a voice, but never with a gain that puts its own peak over ${mix.truePeakMaxDb} dB${heldRows ? ` (${heldRows} ${heldRows === 1 ? "row is" : "rows are"} held so; its card says by how much)` : " (no row here is held so)"}. ${oneGainWords(shared)} No limiter and no compressor.`;
  return `Loudness of this file, MEASURED: ${stats.lufs.toFixed(2)} LUFS, true peak ${stats.truePeakDb.toFixed(2)} dB. Each voice file is set to ${mix.voiceLufs} LUFS, as the game's mix sets a voice, but never with a gain that puts its own peak over ${mix.truePeakMaxDb} dB${heldRows ? ` (${heldRows} ${heldRows === 1 ? "row is" : "rows are"} held so; its card says by how much)` : " (no row here is held so)"}; then one gain for the whole file: ${signed(stats.programGainDb)} dB.${stats.heldByPeak ? ` It was held by the peak of its loudest row, so the file is ${short.toFixed(2)} dB under the ${mix.programLufs} LUFS a finished video is brought to.` : ` It reaches the ${mix.programLufs} LUFS a finished video is brought to.`} No limiter and no compressor.`;
};

/**
 * The sentence on the turn under a voice, for the ninth file's opening card (the manager's call M35), so that
 * a note on it can answer with a number. `duck` is `stats.duck` of the mix: the depth is mix.voiceOverRestMinDb
 * and the ramp TUNING.duckSeconds of src/sound/tuning.ts, as the mix used them. Pure.
 */
export const duckWords = (duck) => {
  if (!duck) return "";
  if (!duck.on) return "The table's sounds are not turned down under a line in this file.";
  return `While a line is said, the table's sounds are turned down by ${duck.depthDb} dB: ${duck.rampSeconds} s on the way down, ${duck.rampSeconds} s on the way back up. The beds, the radio and the voices keep their level.`;
};

/**
 * The one sentence on a file that the peak limit holds under mix.programLufs (decision B75): what it reads
 * and why. `stats` is the mix's, with the loudness read back; `stats.highest` names the mix's highest sample
 * and the rows that sound there. `openSeconds` is how far into the file the mix begins. Pure.
 */
export const heldByPeakWords = (stats, mix, openSeconds = 0) => {
  if (!stats.heldByPeak || stats.lufs === null) return "";
  const short = Math.max(0, mix.programLufs - stats.lufs).toFixed(2);
  const h = stats.highest;
  const reads = `Held by the peak: this file reads ${stats.lufs.toFixed(2)} LUFS, ${short} dB under the ${mix.programLufs} LUFS a finished video is brought to`;
  const rule = `no peak is squeezed and no limiter is put on a file under review`;
  if (!h) return `${reads}, because its highest sample is at the peak limit of ${mix.truePeakMaxDb} dB and ${rule}.`;
  const at = `at ${(h.seconds + openSeconds).toFixed(2)} s`;
  const own = h.voices.filter((v) => v.itsOwnHighestIsThisSample).map((v) => v.id);
  const voices = (own.length ? own : h.voices.map((v) => v.id)).join(", ");
  const what = h.byAVoice ? `a voice${voices ? ` (row ${voices})` : ""}` : `not a voice (${h.others.map((r) => r.id).join(", ") || "no row is named"})`;
  return `${reads}, because its highest sample, ${at}, is ${what} already at the peak limit of ${mix.truePeakMaxDb} dB, and ${rule}.`;
};

/**
 * The one gain of the nine files of test talking (the manager's call M38). `files` is one row a file:
 * { nn, name, ownGainDb, trimDb, effectiveDb }, where ownGainDb is the gain the mix worked out for that file
 * alone (to mix.programLufs, or less where its peak holds it), trimDb what the peak hold took off after the
 * coder, and effectiveDb the first less the second: the gain that file would be made with alone. The nine
 * are made with the smallest of them. Pure.
 */
export const sharedGainOf = (files) => {
  if (!files.length) throw new Error("No file to share a gain among.");
  const smallest = files.reduce((a, b) => (b.effectiveDb < a.effectiveDb ? b : a));
  return { db: smallest.effectiveDb, smallest: { nn: smallest.nn, name: smallest.name }, files, rule: "The manager's call M38: each file's own gain is worked out as before, and all the files are then made with the smallest of them. No limiter." };
};

/**
 * The words on the shared gain, for the opening card and the record. Pure. Every number in them is the record's.
 * A FILE MADE AGAIN (the manager's call M73, Dec 2, 2026, 3:19 PM MT): the words are his, the numbers and the
 * name of the file the limit bit are printed from the record, never written by hand.
 * - Where the peak limit took something off the hand in the room at the gain given: "Every file made again
 *   shares one gain, G dB. That is U dB under Test Talk 01 to 09 (N dB), because at N dB the peak limit took
 *   T dB off Test Talk NN." (G sharedDb, U underFiles01To09Db, N theNinesGainGivenDb, T takenOffAtTheGainGivenDb,
 *   NN the hand in the room's number, files[0].nn).
 * - Where nothing was taken off and the gain given holds: "Every file made again shares the gain of Test Talk
 *   01 to 09, N dB."
 * - Where the hand's own gain is the smaller of the two (it was not tried at the gain given): neither of his
 *   two sentences is true there. The tool prints no sentence of before M73 and none of its own (the lead's
 *   ruling of Dec 2, 2026, 3:34 PM MT): it stops and names the case (`noSentenceFault`), and this throws.
 * The nine (M38): one sentence, as it was.
 */
export const oneGainWords = (shared) => {
  if (!shared.given) return `The ${shared.files.length === 9 ? "nine" : shared.files.length} files of test talking share one gain, ${signed(shared.db)} dB (the smallest of them, file ${String(shared.smallest.nn).padStart(2, "0")}'s), so a voice is as loud in every file as it is against the others in the game.`;
  const head = `Made again, after Test Talk ${String(shared.follows.follows).padStart(2, "0")}.`;
  if (shared.takenOffAtTheGainGivenDb > 0) return `${head} Every file made again shares one gain, ${signed(shared.db)} dB. That is ${shared.underTheNineDb.toFixed(2)} dB under Test Talk 01 to 09 (${signed(shared.givenDb)} dB), because at ${signed(shared.givenDb)} dB the peak limit took ${shared.takenOffAtTheGainGivenDb.toFixed(2)} dB off Test Talk ${String(shared.files[0].nn).padStart(2, "0")}.`;
  if (shared.db === shared.givenDb) return `${head} Every file made again shares the gain of Test Talk 01 to 09, ${signed(shared.givenDb)} dB.`;
  throw new Error(noSentenceFault(shared));
};

/**
 * THE CASE WITH NO SENTENCE (the lead's ruling of Dec 2, 2026, 3:34 PM MT): the hand in the room's own gain is
 * the smaller of the two, so the one gain is the hand's own and the hand was never tried at the gain given.
 * Neither of the manager's two sentences (M73) is true of it, and the build writes no other. What is wrong, in
 * plain words with the numbers; "" where one of his sentences holds, and for the nine. Pure.
 */
export const noSentenceFault = (shared) => !shared.given || shared.takenOffAtTheGainGivenDb > 0 || shared.db === shared.givenDb ? "" :
  `The hand in the room's own gain, ${signed(shared.roomOwnDb)} dB, is smaller than the gain given, ${signed(shared.givenDb)} dB, so the one gain would be the hand's own, ${signed(shared.db)} dB, ${shared.underTheNineDb.toFixed(2)} dB under Test Talk 01 to 09, with nothing taken off by the peak limit at the gain given. Neither of the two sentences the manager wrote for the card (his call M73) is true of that case, and the tool writes no other: nothing was made.`;

/** M36: report the actual click measurement from the same room as the record, not its target. */
export const roomLevelFoot = (room) =>
  `Room: ${room.seconds} s. Test-click tail vs dry: ${signed(room.tailOverDryDb)} dB (energy, MEASURED). Listening: UNKNOWN.`;

/** The words on the loudness of the ninth file, for its opening card and the record. Pure. Every number in them is measured or the config's. */
export const inRoomLevelWords = (stats, mix, heldRows = 0, shared = null) => {
  if (stats.lufs === null) return "The loudness of this file could not be measured.";
  if (shared) return `Loudness of this file, MEASURED: ${stats.lufs.toFixed(2)} LUFS, true peak ${stats.truePeakDb.toFixed(2)} dB. The game's offline mix of the take: each voice at ${mix.voiceLufs} LUFS but never over its own peak${heldRows ? ` (${heldRows} ${heldRows === 1 ? "row is" : "rows are"} held, each says so at its foot)` : ""}, the beds ${mix.bedsBelowVoiceDb} dB and the radio ${mix.radioBelowVoiceDb} dB under a voice. ${oneGainWords(shared)} No limiter and no compressor.`;
  return `Loudness of this file, MEASURED: ${stats.lufs.toFixed(2)} LUFS, true peak ${stats.truePeakDb.toFixed(2)} dB. The game's offline mix of the take: each voice at ${mix.voiceLufs} LUFS but never over its own peak${heldRows ? ` (${heldRows} ${heldRows === 1 ? "row is" : "rows are"} held, each says so at its foot)` : ""}, the beds ${mix.bedsBelowVoiceDb} dB and the radio ${mix.radioBelowVoiceDb} dB under a voice, then one gain for the whole file: ${signed(stats.programGainDb)} dB${stats.heldByPeak ? `, held by the peak limit of ${mix.truePeakMaxDb} dB` : ""}. No limiter and no compressor.`;
};

/** The cards of one piece, for tools/lib/cards.py. `spoken(id)` gives a row's words. Pure but for the paths. */
export const cardsOf = (piece, shown, dir, { spoken, tickHz, fps, level = "", heldDb = () => 0, mark = "" }) => {
  const held = (id) => (heldDb(id) > 0 ? `  |  ${heldWords(heldDb(id))}` : "");
  const header = `VR Poker  |  Test Talk ${String(piece.nn).padStart(2, "0")}  |  ${piece.name}`;
  const count = piece.rows.length;
  return shown.stretches.map((s, i) => {
    const out = join(dir, `${String(i).padStart(3, "0")}.png`);
    if (s.open) {
      return {
        out, header, counter: `${count} rows`, title: piece.name,
        blocks: [
          { style: "body", text: `${count} rows of the script, dry: the voices alone, no room and no other sound.` },
          { style: "dim", text: `The captions are the game's own. The waits are the game's; where the game would wait for an action there is ${piece.betweenCalls} s of silence. Nobody in the build has heard any of these voices.` },
          // --mark leads the block of the levels: a block of its own takes room from the others.
          { style: "small", accent: true, text: [mark ? `Mark: ${mark}.` : "", level].filter(Boolean).join(" ") },
        ],
        footer: "Each card names the row at its foot, so a note like \"row 3\" can be found in the record beside this file.",
      };
    }
    if (s.laughCard) {
      // The laugh's cut for Brandon's ear (M75, point 7): the manager's words, the numbers of the cut's record.
      const lr = piece.schedule.rows.find((r) => r.id === piece.laugh.id);
      const [first, marks, ...last] = laughLines(piece.laugh);
      return {
        out, header, counter: `row ${lr.n} of ${count}`, title: LAUGH_TITLE,
        blocks: [{ style: "body", text: first }, { style: "dim", text: marks }, { style: "dim", text: last.join(" ") }],
        footer: `row ${lr.n}  |  ${lr.id}  |  ${lr.speaker}  |  starts at ${(lr.startTick / tickHz).toFixed(2)} s  |  ${piece.laugh.file}, not shipped`,
      };
    }
    const row = s.line ? piece.schedule.rows[s.line.n - 1] : null;
    // A laugh the game says by itself (B8035 (2)) is no row of the piece: it is named by its id, with no row number.
    const sounds = s.sounds.map((x) => (x.gamesOwnLaugh ? `${x.speaker}: a laugh the game says by itself (${x.id}); it is not one of the ${count} rows, and the game shows no caption for it` : `${x.speaker}: a sound without words (row ${x.n}, ${x.id}); the game shows no caption for it`)).join("\n");
    const alone = !s.line && s.sounds.length ? s.sounds[0] : null;
    return {
      out, header, counter: s.line ? `row ${s.line.n} of ${count}` : alone?.gamesOwnLaugh ? "the game's own laugh" : alone ? `row ${alone.n} of ${count}` : "",
      blocks: [
        ...(s.line ? [{ style: "speaker", text: s.line.speaker }, { style: "caption", text: s.line.rows.map(([a, b]) => spoken(s.line.id).slice(a, b)).join("\n") }] : []),
        ...(sounds ? [{ style: "dim", text: sounds }] : []),
      ],
      footer: row ? `row ${row.n}  |  ${row.id}  |  ${row.speaker}  |  starts at ${(row.startTick / tickHz).toFixed(2)} s${s.line.parts > 1 ? `  |  caption part ${s.line.part} of ${s.line.parts}` : ""}${held(row.id)}` : alone?.gamesOwnLaugh ? `${alone.id}  |  ${alone.speaker}  |  the game's own laugh, outside the ${count} rows  |  starts at ${(alone.startTick / tickHz).toFixed(2)} s` : alone ? `row ${alone.n}  |  ${alone.id}  |  ${alone.speaker}  |  a sound without words${held(alone.id)}` : `silence  |  from ${(s.fromFrame / fps).toFixed(2)} s`,
    };
  });
};

/** The dry sound of one piece through the game's own offline mix. `read(file)` gives one channel of a shipped file at RATE. */
export const soundOf = (schedule, cfg, read, listed = () => null) => {
  const samples = new Map(schedule.rows.map((r) => [r.id, read(r.file)]));
  // One row of the log for each row, as the game writes a voice (src/sound/system.ts): kind "line", the man's own key.
  const events = schedule.rows.map((r) => ({ tick: r.startTick, id: r.id, kind: "line", take: 0, key: `line:${r.speaker}:${r.id}` }));
  const mixed = renderMix({ events, ticks: schedule.ticks, tickHz: cfg.clock.tickHz, mix: cfg.mix, load: (row) => samples.get(row.id) ?? null, reverb: false, listed, gainOf: gainDbOf, ...leastFadeArgs() });
  if (mixed.skipped.length) throw new Error(`The mix skipped ${mixed.skipped.length} row(s): ${mixed.skipped.map((s) => s.id).join(", ")}.`);
  const rows = schedule.rows.map((r) => {
    const own = samples.get(r.id);
    const from = Math.round((r.startTick / cfg.clock.tickHz) * RATE);
    const inFile = [mixed.left.slice(from, Math.min(mixed.left.length, from + own.length)), mixed.right.slice(from, Math.min(mixed.right.length, from + own.length))];
    const level = mixed.stats.levels[`line|${r.id}|0`];
    return { id: r.id, decodedSeconds: num(own.length / RATE, 4), file: { truePeakDb: num(truePeakDb([own])), lufs: num(integratedLufs([own])) }, inFile: { truePeakDb: num(truePeakDb(inFile)), lufs: num(integratedLufs(inFile)) }, classGainDb: level?.gainDb ?? null, heldByItsPeakDb: level?.heldByItsPeakDb ?? 0, listed: { lufs: level?.lufsFrom === "listed" ? level.fileLufs : null, peakDb: level?.peakFrom === "listed" ? level.filePeakDb : null }, lufsFrom: level?.lufsFrom ?? null, peakFrom: level?.peakFrom ?? null, classMeasure: level?.measure ?? null };
  });
  return { ...mixed, rows };
};

/** The engine's own caption parting and what it reads, loaded from src/ (TypeScript, through tsx). */
/** The voice rows a take says inside its own stretch, in the order it says them: [{ tick, id, take }]. Rows before the take's first tick are of the night before it and are left out. Pure. */
export const voiceRowsOf = (log, ticks) =>
  log.map((r, order) => ({ ...r, order })).filter((r) => r.kind === "line" && (r.action ?? "play") === "play" && r.tick >= 0 && r.tick < ticks)
    .sort((a, b) => a.tick - b.tick || a.order - b.order).map((r) => ({ tick: r.tick, id: r.id, take: r.take ?? 0 }));

/**
 * Why a take is not the piece: null when the take's voice rows are the piece's ids in the piece's order, else
 * a sentence that names the rows that differ. Pure.
 */
export const takeFault = (wantIds, gotIds) => {
  const differ = [];
  for (let i = 0; i < Math.max(wantIds.length, gotIds.length); i++) if (wantIds[i] !== gotIds[i]) differ.push(`row ${i + 1}: the piece has ${wantIds[i] ?? "no row"}, the take says ${gotIds[i] ?? "nothing"}`);
  if (!differ.length) return null;
  const shownRows = differ.slice(0, 8).join("; ");
  return `The take says ${gotIds.length} voice rows inside its stretch and the piece has ${wantIds.length}; ${differ.length} ${differ.length === 1 ? "place differs" : "places differ"}: ${shownRows}${differ.length > 8 ? `; and ${differ.length - 8} more` : ""}.`;
};

/**
 * The ids a man's reactive laugh may say (B8035 (2)), as a Map id -> { man, row }: each row of `reactive`
 * ({ Man: [row ids] }, REACTIVE_LAUGH_ROWS of the men's puppet) and each cue of `lines` (the engine's LINE, or any
 * [id, row] pairs) of that man whose `sound_id` is one of his rows: the puppet's own rule for the cue that stands
 * for a row with no file (CUES_FOR_LAUGH_SOUND). Pure.
 */
export const laughPoolOf = (reactive, lines) => {
  const pool = new Map();
  for (const [man, ids] of Object.entries(reactive ?? {})) for (const row of ids) pool.set(row, { man, row });
  for (const [id, r] of lines ?? []) if (r?.kind === "cue" && r.sound_id && (reactive?.[r.speaker] ?? []).includes(r.sound_id)) pool.set(id, { man: r.speaker, row: r.sound_id });
  return pool;
};

/**
 * The take's voice rows parted in two (B8035 (2)): `piece`, the rows that are held against the piece's ids, and
 * `laughs`, the game's own laughs outside them. A row is a laugh of the game's own only when it is not the row
 * the piece has next and its id is in `pool` (laughPoolOf). Every other row stays in `piece`, so takeFault names
 * it. Pure. `said` is voiceRowsOf's list; a laugh keeps its tick and take and gets { man, row } of the pool.
 */
export const ownLaughsOf = (wantIds, said, pool = new Map()) => {
  const piece = [];
  const laughs = [];
  for (const r of said) {
    if (r.id !== wantIds[piece.length] && pool.has(r.id)) laughs.push({ ...r, ...pool.get(r.id) });
    else piece.push(r);
  }
  return { piece, laughs };
};

/** The sentence on the game's own laughs, for the opening card, the record and the printed line. Pure. `laughs`: [{ id, speaker, poolRow, startTick }]. */
export const ownLaughWords = (laughs, rows, tickHz) => `Beside the ${rows} rows the take says ${laughs.length === 1 ? "one laugh" : `${laughs.length} laughs`} of the game's own, by itself: ${laughs.map((l) => `${l.speaker}'s ${l.id}${l.id === l.poolRow ? "" : ` (the cue for his laugh ${l.poolRow})`} at ${(l.startTick / tickHz).toFixed(2)} s`).join("; ")}. ${laughs.length === 1 ? "It is" : "They are"} the men's reactive laugh, in the mix as the take says ${laughs.length === 1 ? "it" : "them"}, and not counted in the ${rows}.`;

const engine = async () => {
  const { register } = await import("tsx/esm/api");
  register();
  const [captions, data, tuning, men] = await Promise.all([at("src", "talk", "captions.ts"), at("src", "talk", "data.ts"), at("src", "talk", "tuning.ts"), at("src", "scenes", "sal", "puppet", "system.ts")].map((f) => import(pathToFileURL(f).href)));
  return { captionParts: captions.captionParts, hasCaption: captions.hasCaption, LINE: data.LINE, MOMENT_OF_ENTRY: data.MOMENT_OF_ENTRY, TUNING: tuning.TUNING, laughPool: laughPoolOf(men.REACTIVE_LAUGH_ROWS, data.LINE) };
};

/** A file's row for the one gain of the nine (M38): its own gain, what the peak hold took off, and the two together. */
const gainRow = (nn, name, ownDb, held) => ({ nn, name: `${name}.mp4`, ownGainDb: num(ownDb, 4), trimDb: held.trimDb, effectiveDb: num(ownDb - held.trimDb, 4), tries: held.tries });
/** What a record says of the one gain a file was made with (M38): the nine's smallest, or the gain given for a file made again. Pure. */
const oneGainOf = (shared, ownDb, lower, held) => (shared ? {
  sharedDb: shared.db, thisFilesOwnDb: num(ownDb, 4), underItsOwnDb: num(-lower, 4), trimAfterDb: held.trimDb,
  ...(shared.given ? { given: true, why: shared.why, follows: `Test Talk ${String(shared.follows.follows).padStart(2, "0")}`, theNinesGainGivenDb: shared.givenDb, theHandInTheRoomsOwnDb: shared.roomOwnDb, takenOffAtTheGainGivenDb: shared.takenOffAtTheGainGivenDb, thisFilesOwnAfterItsPeakHoldDb: shared.thisFile.effectiveDb, underFiles01To09Db: shared.underTheNineDb, floorDb: shared.floorDb, note: "sharedDb is the gain this file is made with: the smaller of theNinesGainGivenDb and theHandInTheRoomsOwnDb, less takenOffAtTheGainGivenDb (where the gain given is the smaller, the hand is tried at it through the AAC coder first, and what the peak hold takes off there comes off the gain of every file made again; the tries are in files[0].atTheGainGiven). theNinesGainGivenDb is GIVEN (--one-gain): the one gain of the nine delivered files, as whoever ran the tool states it; this run did not measure the nine. The others are MEASURED on this run: theHandInTheRoomsOwnDb is the gain the hand in the room made again would have alone (the mix's gain less what the peak hold took off after the AAC coder); thisFilesOwnDb the gain the mix worked out for this file alone; thisFilesOwnAfterItsPeakHoldDb the same less its peak hold's trim. underFiles01To09Db: how much lower a voice is in this file than in files 01 to 09 (0: as loud). floorDb: under it the hand's own gain makes nothing." } : {}),
  smallest: shared.smallest, files: shared.files, rule: shared.rule, words: oneGainWords(shared),
} : null);

/**
 * The peak hold of a file made with the one gain `shared`. `own()` gives the file's own peak hold (the first
 * pass: its sound at the mix's gain, lowered until the peak read back after the coder holds), `sound()` the
 * two channels at the mix's gain.
 * WHERE THE ONE GAIN IS THE FILE'S OWN (the smallest of the nine; the hand in the room made again when its own
 * gain is the smaller): the file is made from the very sound its own peak hold settled on, sample for sample,
 * and not from the mix's sound multiplied a second time. MEASURED on the trial of Dec 2, 2026: the same sound
 * multiplied once more (handed true peak -1.495 dB both times) came back from the AAC coder at -0.97 dB where
 * the first pass read -1.219 dB, so the peak hold took 0.13 dB more off and the file missed its one gain.
 * The coder moves a peak by tenths of a dB on a rounding of samples (tools/HANDOVER.md, Part 4.3 item 5).
 * Returns { lower, held }: `lower` the step from the mix's gain to the one gain, `held` in holdPeak's shape.
 */
const heldAt = ({ shared, ownDb, own, sound, maxDb, wav, atGiven = null }) => {
  const lower = shared ? shared.db - ownDb : 0;
  // The hand in the room where the gain given was the smaller: the very sound its try at that gain settled on.
  if (shared?.atTheGainGiven && atGiven) {
    const first = atGiven();
    const last = first.tries[first.tries.length - 1];
    writeFileSync(wav, wavBytes(first.left, first.right));
    return { lower, held: { ...first, trimDb: 0, tries: [{ trimDb: 0, handedTruePeakDb: last.handedTruePeakDb, readBackTruePeakDb: last.readBackTruePeakDb, note: "the very sound this file's try at the gain given settled on, sample for sample: not tried again" }] } };
  }
  if (shared && num(ownDb - own().trimDb, 4) === shared.db) {
    const first = own();
    const last = first.tries[first.tries.length - 1];
    writeFileSync(wav, wavBytes(first.left, first.right));
    return { lower, held: { ...first, trimDb: 0, tries: [{ trimDb: 0, handedTruePeakDb: last.handedTruePeakDb, readBackTruePeakDb: last.readBackTruePeakDb, note: "the very sound this file's own peak hold settled on, sample for sample: not tried again" }] } };
  }
  const [left, right] = sound();
  const lowered = (ch) => (lower ? ch.map((v) => v * 10 ** (lower / 20)) : ch);
  return { lower, held: holdPeak({ left: lowered(left), right: lowered(right), maxDb, wav }) };
};

/** The mixes of this run, so that a file whose gain was worked out first is not mixed again to be made. */
const mixes = new Map();
const once = (key, mix) => { if (!mixes.has(key)) mixes.set(key, mix()); return mixes.get(key); };

const make = async (piece, cfg, eng, { dir, manifestFile, manifest, deliver, replace, mark = "", shared = null, gainOnly = false }) => {
  const { width, height, fps } = cfg.formats.preview;
  const tickHz = cfg.clock.tickHz;
  const name = nameOf(cfg, piece);
  const out = join(dir, `${name}.mp4`);
  const laugh = piece.laugh ?? null;
  const mixKey = laugh ? `${piece.key}.${laugh.key}` : piece.key;
  const work = join(dir, "work", safeName(mixKey));
  // A film of the laugh opens with one card more (M75): the opening is that card's seconds the longer.
  const ownOf = laugh ? { ...OWN, openSeconds: OWN.openSeconds + LAUGH.cardSeconds } : OWN;
  const schedule = scheduleOf(piece.rows, cfg.talk, eng.TUNING, tickHz, ownOf);
  const shownAll = stretchesOf(schedule, tickHz, fps, (id, a, b) => eng.captionParts(id, a, b), ownOf);
  const shownAt = laugh ? withLaughCard(shownAll, fps) : shownAll;
  // The list's numbers for a row are the list's; for the laugh's row they are the cut's record's (M75).
  const listedOf = (id) => (laugh && id === laugh.id ? { ...(manifest.items[id]?.pieces?.[0] ?? {}), file: laugh.file, seconds: laugh.seconds, lufs: laugh.lufs, peakDb: laugh.peakDb } : manifest.items[id]?.pieces?.[0] ?? null);
  const sound = once(`dry:${mixKey}`, () => soundOf(schedule, cfg, (file) => decode(at(...file.split("/"))), (row) => listedOf(row.id)));
  const heldRows = sound.rows.filter((r) => r.heldByItsPeakDb > 0).map((r) => ({ n: schedule.rows.find((x) => x.id === r.id).n, id: r.id, heldDb: r.heldByItsPeakDb, gainDb: r.classGainDb, reason: heldWords(r.heldByItsPeakDb) }));
  // The sound is as long as the frames: the last frame may reach past the last tick.
  const length = Math.round((shownAt.frames / fps) * RATE);
  const fit = (ch) => (ch.length === length ? ch : (() => { const a = new Float32Array(length); a.set(ch.subarray(0, Math.min(length, ch.length))); return a; })());
  const wav = join(work, "sound.wav");
  // The limit is the finished file's: the sound is tried through the coder and the one gain lowered until the peak read back holds.
  // The file's own gain, as the mix worked it out, and (M38) how far under it the one gain of the nine lies.
  const ownDb = 20 * Math.log10(sound.programGain);
  const own = () => once(`own:dry:${mixKey}`, () => holdPeak({ left: fit(sound.left), right: fit(sound.right), maxDb: cfg.mix.truePeakMaxDb, wav: join(work, "own.wav") }));
  if (gainOnly) return gainRow(piece.nn, name, ownDb, own());
  const { lower, held } = heldAt({ shared, ownDb, own, sound: () => [fit(sound.left), fit(sound.right)], maxDb: cfg.mix.truePeakMaxDb, wav });
  // How far under the mix's own gain the file is made: the peak hold's trim, and the step down to the one gain.
  const off = held.trimDb - lower;
  const handed = { lufs: num(sound.stats.lufs - off), truePeakDb: num(sound.stats.truePeakDb - off) };
  const stats = { ...sound.stats, programGainDb: num(ownDb - off), lufs: num(held.readBack.lufs), truePeakDb: num(held.readBack.truePeakDb), heldByPeak: sound.stats.heldByPeak || held.trimDb > 0 };
  const less = (v) => (v === null ? null : num(v - off));
  const oneGain = oneGainOf(shared, ownDb, lower, held);
  const cards = cardsOf({ ...piece, schedule, betweenCalls: cfg.talk.reviewBetweenCallsSeconds }, shownAt, work, { spoken: (id) => eng.LINE.get(id).spoken, tickHz, fps, level: levelWords(stats, cfg.mix, heldRows.length, shared), heldDb: (id) => sound.rows.find((r) => r.id === id)?.heldByItsPeakDb ?? 0, mark });
  // No card is cut (the lead's B145, as on the samplers): a card that could not hold its words fails the check cardsWhole.
  const drawn = drawCardsWhole({ width, height, cards }, join(work, "cards.json"));
  const video = await encodeCards({ cards: cards.map((c, i) => ({ png: c.out, frames: shownAt.stretches[i].frames })), wav, out, width, height, fps });
  // The cards in the order played, with their seconds, beside the record (as the groups' sampler writes it).
  writeCardsList(out, { name: `${name}.mp4`, by: "tools/talkreview.mjs", fps, cards: cards.map((c, i) => ({ ...c, frames: shownAt.stretches[i].frames })) });
  const p = video.probe;
  const checks = {
    frames: p.video?.frames === shownAt.frames,
    video: p.video?.codec === "h264" && p.video?.pixFmt === "yuv420p" && p.video?.width === width && p.video?.height === height && p.video?.fps === fps,
    audio: p.audio?.codec === "aac" && p.audio?.rate === RATE && p.audio?.channels === 2,
    // With the one gain of the nine (M38) a file is not brought to mix.programLufs on its own: the check is
    // that it was made with that gain and that the peak hold took nothing more off it.
    program: stats.lufs !== null && (shared ? held.trimDb === 0 && Math.abs(ownDb - off - shared.db) < 1e-6 : Math.abs(stats.lufs - cfg.mix.programLufs) <= 0.5 || stats.heldByPeak),
    everyLineCaptioned: schedule.rows.filter((r) => r.kind === "line").every((r) => shownAt.stretches.some((s) => s.line?.id === r.id)),
  };
  const back = twoChannels(out);
  const backPeak = truePeakDb(back);
  checks.truePeak = Number.isFinite(backPeak) && backPeak <= cfg.mix.truePeakMaxDb;
  checks.cardsWhole = cardsWholeOf(drawn);
  // The laugh's row (M75): its sound is the cut's file, byte for byte the file the cut's record names, as long
  // as that record says, and no file of public/audio.
  const laughRow = laugh ? schedule.rows.find((r) => r.id === laugh.id) : null;
  const laughDecoded = laugh ? sound.rows.find((r) => r.id === laugh.id)?.decodedSeconds ?? null : null;
  if (laugh) checks.laughFromItsCut = !!laughRow && laughRow.file === laugh.file && !laugh.file.startsWith("public/audio/") && sha256Of(at(...laugh.file.split("/"))) === laugh.sha256 && laughDecoded !== null && Math.abs(laughDecoded - laugh.seconds) <= 0.03;
  const readBack = { truePeakDb: num(backPeak), truePeakDbExact: num(backPeak, 4), lufs: num(integratedLufs(back)), seconds: num(back[0].length / RATE, 3), note: "MEASURED on the two channels of the finished file, decoded again after AAC" };
  const timing = (id) => (laugh && id === laugh.id ? `not the list's: this row's sound is the laugh's ${laugh.key} cut, and its timing record lies beside the cut (${laugh.record})` : manifest.items[id]?.pieces?.[0]?.timing ?? manifest.items[id]?.timing ?? null);
  const shippedRow = laugh ? piece.rows.find((r) => r.id === laugh.id)?.shipped ?? null : null;
  const record = await recordOf(import.meta.url, {
    what: "test talking, dry", ...(mark ? { mark } : {}), piece: piece.key, pieceName: piece.name, nn: piece.nn, name: `${name}.mp4`,
    ...(shared?.given ? { madeAgain: { follows: `Test Talk ${String(shared.follows.follows).padStart(2, "0")}`, rule: "kit/addenda/012, section 3.5 (the manager's call M59): the same piece of script/review_set.json, made the same way, with the voice files that ship on the tree the tool ran on. Which rows have a new file is not this tool's to say: `rows[].sha256` names each file." } } : {}),
    ...(laugh ? { laugh: {
      by: "the manager's call M75 (Dec 2, 2026, 3:38 PM MT): a film for Brandon's ear. NOT SHIPPED and not in the game: nothing under public/audio is read for this row and nothing there is changed by this film.",
      cut: laugh.key, row: laugh.id, file: laugh.file, sha256: laugh.sha256, seconds: laugh.seconds, decodedSeconds: laughDecoded, lufs: laugh.lufs, peakDb: laugh.peakDb,
      record: { file: laugh.record, sha256: sha256Of(at(...laugh.record.split("/"))) }, cutSeconds: laugh.cutSeconds, ofTheTake: { file: laugh.take, sha256: laugh.takeSha256, fromSeconds: laugh.start, toSeconds: laugh.end },
      marks: laugh.marks, marksPass: laugh.marksPass, words: laughWords(laugh), card: { title: LAUGH_TITLE, lines: laughLines(laugh), seconds: LAUGH.cardSeconds, note: "a card of its own after the opening card, in silence; the opening of this file is that many seconds longer than Test Talk 07's" },
      theRowThatShips: shippedRow ? { file: shippedRow.file, sha256: shippedRow.file ? sha256Of(at(...shippedRow.file.split("/"))) : null, seconds: shippedRow.seconds, listLufs: shippedRow.listLufs, listPeakDb: shippedRow.listPeakDb, note: "the row as the list of what ships has it: not played in this film" } : null,
      note: "Every other row is the file that ships on the tree the tool ran on. The mix sets this row from the cut's record (files.opus.lufs and files.opus.peakDb), as it sets a shipped row from the list. The caption on the row's card is the game's own for the row, from the script, not from this cut. How it sounds is UNKNOWN.",
    } } : {}),
    list: { file: shown(manifestFile), sha256: sha256Of(manifestFile) }, reviewSet: { file: "script/review_set.json", sha256: sha256Of(at("script", "review_set.json")) }, lines: { file: "script/lines.json", sha256: sha256Of(at("script", "lines.json")) },
    format: { width, height, fps, frames: shownAt.frames, seconds: num(shownAt.frames / fps, 4) }, own: ownOf, mixOwn: MIX_OWN, mix: cfg.mix,
    talk: { reviewBetweenCallsSeconds: cfg.talk.reviewBetweenCallsSeconds, gapSeconds: cfg.talk.gapSeconds, underLineAt: eng.TUNING.underLineAt, underLineNotBefore: eng.TUNING.underLineNotBefore },
    waits: "Inside one sequence of the game (script/moments.json, play \"sequence\") the engine's own waits (src/talk/engine.ts); between two rows that are not of one sequence, where the game waits for an action, talk.reviewBetweenCallsSeconds of silence. Each row's `wait` says which.",
    captions: "The parts and their times are the engine's (captionParts of src/talk/captions.ts, called, not copied): shared out by characters over the row's length. No voice file's word times are used: none is marked checked (kit/addenda/009, section 4) and the engine does not read them. Positions in the row's words are recorded, never the words.",
    levels: "Each row through renderMix of tools/lib/mixer.mjs with no place and no room: a voice file's gain is the smaller of (mix.voiceLufs - its listed lufs) and (mix.truePeakMaxDb - its listed peakDb) (Decision B50), no limiter and no file changed; then one gain for the whole file to mix.programLufs, held under mix.truePeakMaxDb.",
    levelRule: RULE, heldByItsPeak: { count: heldRows.length, rows: heldRows, note: "A row here is played under mix.voiceLufs by this many decibels, so that its own peak stands at mix.truePeakMaxDb. MEASURED from the list's lufs and peakDb; how it sounds is UNKNOWN." },
    program: { beforeProgram: sound.stats.beforeProgram, programGainDb: stats.programGainDb, heldByPeak: stats.heldByPeak, lufs: stats.lufs, truePeakDb: stats.truePeakDb, programLufs: cfg.mix.programLufs, shortOfProgramDb: stats.lufs === null ? null : num(Math.max(0, cfg.mix.programLufs - stats.lufs)), measured: "MEASURED on the sound read back after the AAC coder (the finished file's sound); `handed` is the same sound as handed to the coder", handed,
      oneGain,
      peakHold: { limitDb: cfg.mix.truePeakMaxDb, marginDb: held.marginDb, trimDb: held.trimDb, tries: held.tries, note: "The limit is checked on the finished file. Each try: the gain taken off the whole sound, its true peak as handed to the coder, its true peak read back after the coder. MEASURED." },
      words: levelWords(stats, cfg.mix) },
    readBack, checks, cardsShortened: drawn.cards.filter((c) => c.shortened).map((c) => shown(c.out)), fonts: drawn.fonts,
    rows: schedule.rows.map((r, i) => ({
      n: r.n, id: r.id, speaker: r.speaker, kind: r.kind, lands: r.lands, moment: r.moment,
      file: r.file, sha256: sha256Of(at(...r.file.split("/"))), ...(laugh && r.id === laugh.id ? { notShipped: `the laugh's ${laugh.key} cut (M75): see \`laugh\`` } : {}),
      startSeconds: num(r.startTick / tickHz, 4), endSeconds: num(r.endTick / tickHz, 4), seconds: r.seconds, startTick: r.startTick, endTick: r.endTick, wait: r.wait,
      caption: r.kind === "line" ? (shownAt.parts.get(r.id) ?? []).map((c) => ({ from: c.from, to: c.to, rows: c.rows, fromSeconds: num(c.startTick / tickHz, 4), toSeconds: num(c.endTick / tickHz, 4) })) : "none: a sound without words has no caption in the game",
      timing: timing(r.id) ?? "the list of what ships gives no checked timing for this row",
      classGainDb: sound.rows[i].classGainDb, classMeasure: sound.rows[i].classMeasure,
      measured: { decodedSeconds: sound.rows[i].decodedSeconds, fileTruePeakDb: sound.rows[i].file.truePeakDb, fileLufs: sound.rows[i].file.lufs, inFileTruePeakDb: less(sound.rows[i].inFile.truePeakDb), inFileLufs: less(sound.rows[i].inFile.lufs), note: "MEASURED on the sound handed to the coder; a loudness of null is a file under 0.4 s, too short for the gated measure" },
      listLufs: r.listLufs, listPeakDb: r.listPeakDb,
    })),
    output: { path: shown(out), bytes: readFileSync(out).length, sha256: sha256Of(out), probe: p },
    heard: "UNKNOWN: nobody in the build can hear (mix.note)",
  });
  writeJson(`${out}.record.json`, record);
  const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
  console.log(`Test Talk ${String(piece.nn).padStart(2, "0")} ${piece.name}: ${shown(out)}, ${piece.rows.length} rows, ${record.format.seconds} s, ${shownAt.frames} frames; ${stats.lufs} LUFS, true peak ${stats.truePeakDb} dB read back, gain ${stats.programGainDb} dB${held.trimDb ? ` (${held.trimDb.toFixed(2)} dB of it taken off to hold the peak after the coder)` : ""}${stats.heldByPeak ? " (held under mix.programLufs by the peak)" : ""}; ${(record.output.bytes / 1e6).toFixed(2)} MB`);
  if (failed.length) throw new Error(`${name}: the checks ${failed.join(", ")} did not pass; the record is at ${shown(out)}.record.json`);
  if (deliver) {
    const fill = { "Piece name": name.split(" - ")[2] };
    const target = join(root, "deliver", `${name}.mp4`);
    if (replace && existsSync(target) && sha256Of(target) !== record.output.sha256) for (const f of [target, `${target}.record.json`]) rmSync(f, { force: true });
    const kept = await keepFile({ from: out, to: "deliver", key: "reviewTalk", nn: piece.nn, fill });
    console.log(`  ${kept.already ? "already in" : "copied to"} ${shown(kept.target)}`);
  }
  return { piece, name, out, record };
};

/** The ninth file: the piece `hand` in the room, from a take of the game. */
const makeInRoom = async (piece, takeFile, cfg, eng, { dir, manifestFile, nn, deliver, replace, mark = "", shared = null, gainOnly = false, atDb = null }) => {
  const { width, height, fps } = cfg.formats.preview;
  const tickHz = cfg.clock.tickHz;
  const text = readFileSync(takeFile, "utf8");
  const take = JSON.parse(text);
  if (take.clock?.tickHz !== tickHz) throw new UsageError(`The take's clock is ${take.clock?.tickHz} ticks a second, the config's ${tickHz}.`);
  const log = soundLogOf(take);
  // The game's own laughs stand outside the piece's rows (B8035 (2)); every other row is held against the piece.
  const { piece: said, laughs: ownLaughs } = ownLaughsOf(piece.rows.map((r) => r.id), voiceRowsOf(log, take.ticks), eng.laughPool);
  const fault = takeFault(piece.rows.map((r) => r.id), said.map((r) => r.id));
  if (fault) throw new UsageError(`This take is not "${piece.name}". ${fault}${ownLaughs.length ? ` (${ownLaughs.length} laugh(s) of the game's own are not counted: ${ownLaughs.map((l) => l.id).join(", ")}.)` : ""} Nothing was made.`);
  const name = exportName(cfg, { key: "reviewTalkInRoom", nn, resolution: `${width}x${height}` });
  const out = join(dir, `${name}.mp4`);
  const work = join(dir, "work", "in-room");
  const mixed = once(`take:${takeFile}`, () => mixTake(take, cfg));
  const perTick = RATE / tickHz;
  // Three opening cards, with silence under them; then the take from its first tick.
  const own = { ...OWN, openSeconds: OWN.openSeconds + OWN.takeLevelsSeconds + OWN.takeHeadSeconds };
  const openTicks = Math.round(own.openSeconds * tickHz);
  // How long each row is heard: its file's length, or less where the game stopped it before its end.
  const heard = new Map(mixed.played.filter((r) => r.kind === "line" && r.tick >= 0).map((r) => [`${r.tick}|${r.id}`, r.seconds]));
  const rows = piece.rows.map((r, i) => {
    const startTick = openTicks + said[i].tick;
    const seconds = Math.min(heard.get(`${said[i].tick}|${r.id}`) ?? r.seconds, r.seconds);
    return { ...r, kind: "line", startTick, endTick: Math.min(openTicks + take.ticks, startTick + Math.max(1, Math.round(seconds * tickHz))), heardSeconds: seconds, takeTick: said[i].tick, nightTick: said[i].tick + (take.startTick ?? 0) };
  });
  // A laugh of the game's own: when it sounds in this file and for how long, for its card and the record.
  const list = ownLaughs.length ? JSON.parse(readFileSync(manifestFile, "utf8")) : null;
  const laughs = ownLaughs.map((l) => {
    const item = list?.items?.[l.id]?.pieces?.[0];
    const seconds = heard.get(`${l.tick}|${l.id}`) ?? item?.seconds ?? 0;
    const startTick = openTicks + l.tick;
    return { id: l.id, speaker: l.man, kind: "laugh", gamesOwnLaugh: true, poolRow: l.row, take: l.take, startTick, endTick: Math.min(openTicks + take.ticks, startTick + Math.max(1, Math.round(seconds * tickHz))), heardSeconds: seconds, takeTick: l.tick, nightTick: l.tick + (take.startTick ?? 0) };
  });
  const schedule = { rows: [...rows, ...laughs], ticks: openTicks + take.ticks };
  const shownAt = stretchesOf(schedule, tickHz, fps, (id, a, b) => eng.captionParts(id, a, b), own);
  const length = Math.round((shownAt.frames / fps) * RATE);
  const lay = (ch) => { const a = new Float32Array(length); a.set(ch.subarray(0, Math.min(ch.length, length - openTicks * perTick)), openTicks * perTick); return a; };
  const wav = join(work, "sound.wav");
  // The file's own gain, as the mix worked it out, and (M38) how far under it the one gain of the nine lies.
  const ownDb = 20 * Math.log10(mixed.programGain);
  const ownHold = () => once(`own:take:${takeFile}`, () => holdPeak({ left: lay(mixed.left), right: lay(mixed.right), maxDb: cfg.mix.truePeakMaxDb, wav: join(work, "own.wav") }));
  // The hand tried at the gain given, where that is smaller than its own: the peak hold may take more off there.
  const givenHold = (db) => once(`given:take:${takeFile}:${db}`, () => { const by = 10 ** ((db - ownDb) / 20); return holdPeak({ left: lay(mixed.left).map((v) => v * by), right: lay(mixed.right).map((v) => v * by), maxDb: cfg.mix.truePeakMaxDb, wav: join(work, "given.wav") }); });
  if (gainOnly) {
    const row = gainRow(nn, name, ownDb, ownHold());
    if (typeof atDb !== "number" || atDb >= row.effectiveDb) return row;
    const tried = givenHold(atDb);
    return { ...row, atTheGainGiven: { gainDb: atDb, trimDb: tried.trimDb, tries: tried.tries } };
  }
  const { lower, held } = heldAt({ shared, ownDb, own: ownHold, sound: () => [lay(mixed.left), lay(mixed.right)], maxDb: cfg.mix.truePeakMaxDb, wav, atGiven: shared?.atTheGainGiven ? () => givenHold(shared.givenDb) : null });
  const off = held.trimDb - lower;
  const stats = { ...mixed.stats, programGainDb: num(ownDb - off), lufs: num(held.readBack.lufs), truePeakDb: num(held.readBack.truePeakDb), heldByPeak: mixed.stats.heldByPeak || held.trimDb > 0 };
  const oneGain = oneGainOf(shared, ownDb, lower, held);
  const levelOfRow = (i) => mixed.stats.levels?.[`line|${rows[i].id}|${said[i].take}`] ?? null;
  const heldDbOf = (id) => levelOfRow(rows.findIndex((r) => r.id === id))?.heldByItsPeakDb ?? 0;
  const heldRows = rows.filter((r) => heldDbOf(r.id) > 0).map((r) => ({ n: r.n, id: r.id, heldDb: heldDbOf(r.id), reason: heldWords(heldDbOf(r.id)) }));
  const room = roomOf(cfg.mix);
  const level = inRoomLevelWords(stats, cfg.mix, heldRows.length, shared);
  const under = duckWords(mixed.stats.duck);
  const heldWhy = heldByPeakWords(stats, cfg.mix, own.openSeconds);
  const head = Array.isArray(take.review?.head) ? take.review.head.filter((x) => typeof x === "string") : [];
  const dry = cardsOf({ ...piece, nn, rows, schedule, betweenCalls: cfg.talk.reviewBetweenCallsSeconds }, shownAt, work, { spoken: (id) => eng.LINE.get(id).spoken, tickHz, fps, level, heldDb: heldDbOf });
  const openFrames = Math.round(OWN.openSeconds * fps);
  const first = {
    ...dry[0], title: `${piece.name}, in the room`,
    blocks: [
      { style: "body", text: `${rows.length} rows of the script as a take of the game says them: each voice from its man's place, the room, the beds and the radio. Preset ${take.preset}, seed ${take.seed}.` },
      { style: "dim", text: `Mixed from the take's own event log; the captions are the game's own, from the tick the take says each row. The first ${own.openSeconds} s are silence, under this card and the next two. Nobody in the build has heard any of it.` },
      ...(laughs.length ? [{ style: "dim", text: ownLaughWords(laughs, rows.length, tickHz) }] : []),
      ...markBlock(mark),
    ],
    footer: "Each card names the row at its foot and when it starts in this video.",
  };
  // The levels have a card of their own: what the file reads, the turn under a voice (M35), what holds it (B75).
  const levels = {
    out: join(work, "levels.png"), header: first.header, counter: "the levels", title: "The levels of this file",
    // With the one gain of the nine the sentence on it (in `level`) takes the place of the one on the peak (M38).
    blocks: [{ style: "small", accent: true, text: level }, ...[under, shared ? "" : heldWhy].filter(Boolean).map((text) => ({ style: "small", text }))],
    footer: roomLevelFoot(room),
  };
  const second = { out: join(work, "head.png"), header: first.header, counter: "how the hand was dealt", title: "How the hand was dealt", blocks: head.length ? head.map((t) => ({ style: "small", text: t })) : [{ style: "dim", text: "The take gives no words of its own on how the hand was dealt (its key review.head is empty)." }], footer: "From the take's own record (review.head), written by the game's capture code, not by this tool." };
  // Between two rows the room goes on (beds, radio, the table's sounds): such a card does not say "silence".
  const cards = [first, levels, second, ...dry.slice(1).map((c) => ({ ...c, footer: c.footer.replace(/^silence {2}\|/, "no row is said  |") }))];
  const levelFrames = Math.round(OWN.takeLevelsSeconds * fps);
  const framesOf = [openFrames, levelFrames, shownAt.stretches[0].frames - openFrames - levelFrames, ...shownAt.stretches.slice(1).map((x) => x.frames)];
  // No card is cut (the lead's B145, as on the samplers): a card that could not hold its words fails the check cardsWhole.
  const drawn = drawCardsWhole({ width, height, cards }, join(work, "cards.json"));
  const video = await encodeCards({ cards: cards.map((c, i) => ({ png: c.out, frames: framesOf[i] })), wav, out, width, height, fps });
  // The cards in the order played, with their seconds, beside the record (as the groups' sampler writes it).
  writeCardsList(out, { name: `${name}.mp4`, by: "tools/talkreview.mjs", fps, cards: cards.map((c, i) => ({ ...c, frames: framesOf[i] })) });
  const p = video.probe;
  const back = twoChannels(out);
  const backPeak = truePeakDb(back);
  const checks = {
    frames: p.video?.frames === shownAt.frames,
    video: p.video?.codec === "h264" && p.video?.pixFmt === "yuv420p" && p.video?.width === width && p.video?.height === height && p.video?.fps === fps,
    audio: p.audio?.codec === "aac" && p.audio?.rate === RATE && p.audio?.channels === 2,
    program: stats.lufs !== null && (shared ? held.trimDb === 0 && Math.abs(ownDb - off - shared.db) < 1e-6 : Math.abs(stats.lufs - cfg.mix.programLufs) <= 0.5 || stats.heldByPeak),
    truePeak: Number.isFinite(backPeak) && backPeak <= cfg.mix.truePeakMaxDb,
    theTakesRowsAreThePieces: true,
    // B8035 (2): every row of the take outside the piece's is a laugh of the men's reactive pool, and it is in the mix.
    onlyTheGamesOwnLaughsBeside: laughs.every((l) => eng.laughPool.has(l.id) && mixed.played.some((r) => r.id === l.id && r.tick === l.takeTick)),
    everyLineCaptioned: rows.every((r) => shownAt.stretches.some((x) => x.line?.id === r.id)),
    nothingSkipped: mixed.skipped.length === 0,
    cardsWhole: cardsWholeOf(drawn),
  };
  const record = await recordOf(import.meta.url, {
    what: "test talking, in the room, from a take of the game", ...(mark ? { mark } : {}), piece: piece.key, pieceName: piece.name, nn, name: `${name}.mp4`,
    ...(shared?.given ? { madeAgain: { follows: `Test Talk ${String(shared.follows.follows).padStart(2, "0")}`, rule: "kit/addenda/012, section 3.5 (the manager's call M59): the same piece, from a take made anew on the tree the tool ran on, mixed by the game's offline mix of that tree. What differs from the file it follows is not this tool's to say: `take`, `sound` and `mix` name what was used." } } : {}),
    take: { file: shown(takeFile), sha256: sha256Of(takeFile), characters: text.length, format: take.format, preset: take.preset, seed: take.seed, startTick: take.startTick ?? 0, ticks: take.ticks, tickHz, soundRows: log.length, rowsBeforeItsFirstTick: log.filter((r) => r.tick < 0).length, note: "Rows before the take's first tick are of the night before the stretch: they are mixed as the game's mix mixes them (what is left of a sound at tick 0 is in the file) and are not rows of the piece." },
    review: take.review ?? null,
    list: { file: shown(manifestFile), sha256: sha256Of(manifestFile) }, reviewSet: { file: "script/review_set.json", sha256: sha256Of(at("script", "review_set.json")) },
    format: { width, height, fps, frames: shownAt.frames, seconds: num(shownAt.frames / fps, 4), openSeconds: own.openSeconds }, own: OWN, mixOwn: MIX_OWN, mix: cfg.mix, room, levelRule: mixed.rule,
    captions: "The parts and their times are the engine's (captionParts of src/talk/captions.ts, called, not copied) over each row from the tick the take says it for the length of its file, or less where the mix played less of it. Positions in the row's words are recorded, never the words.",
    heldByItsPeak: { count: heldRows.length, rows: heldRows },
    program: { beforeProgram: mixed.stats.beforeProgram, programGainDb: stats.programGainDb, heldByPeak: stats.heldByPeak, lufs: stats.lufs, truePeakDb: stats.truePeakDb, programLufs: cfg.mix.programLufs, measured: "MEASURED on the sound read back after the AAC coder",
      peakHold: { limitDb: cfg.mix.truePeakMaxDb, marginDb: held.marginDb, trimDb: held.trimDb, tries: held.tries }, words: level, underAVoice: under, heldByThePeak: heldWhy || "not held: the file reaches mix.programLufs", oneGain, highest: mixed.stats.highest ? { ...mixed.stats.highest, secondsInThisFile: num(mixed.stats.highest.seconds + own.openSeconds, 4) } : null },
    readBack: { truePeakDb: num(backPeak), truePeakDbExact: num(backPeak, 4), lufs: num(integratedLufs(back)), seconds: num(back[0].length / RATE, 3), note: "MEASURED on the two channels of the finished file, decoded again after AAC" },
    checks, cardsShortened: drawn.cards.filter((c) => c.shortened).map((c) => shown(c.out)), fonts: drawn.fonts,
    rows: rows.map((r, i) => ({ n: r.n, id: r.id, speaker: r.speaker, takeTick: r.takeTick, nightTick: r.nightTick, startSeconds: num(r.startTick / tickHz, 4), endSeconds: num(r.endTick / tickHz, 4), heardSeconds: r.heardSeconds, fileSeconds: r.seconds, level: levelOfRow(i),
      caption: (shownAt.parts.get(r.id) ?? []).map((c) => ({ from: c.from, to: c.to, rows: c.rows, fromSeconds: num(c.startTick / tickHz, 4), toSeconds: num(c.endTick / tickHz, 4) })) })),
    theGamesOwnLaughs: {
      rule: "The lead's B8035 (2), Dec 15, 2026: the take is the game's own and no review-only path is made in the game. A man's reactive laugh is the game working. A voice row of the take outside the piece's rows is admitted only when its id is in the men's reactive laugh pool (REACTIVE_LAUGH_ROWS of src/scenes/sal/puppet/system.ts, and the script's cues whose sound is one of those rows); any other extra row fails the tool. Such a laugh is in the mix as the take says it and is not one of the piece's rows.",
      count: laughs.length, outsideThePiecesRows: rows.length, words: laughs.length ? ownLaughWords(laughs, rows.length, tickHz) : "The take says no laugh of the game's own inside its stretch.",
      laughs: laughs.map((l) => ({ id: l.id, man: l.speaker, poolRow: l.poolRow, saidBy: l.id === l.poolRow ? "the pool's row itself" : `the script's cue ${l.id}, whose sound is the pool's row ${l.poolRow}`, take: l.take, takeTick: l.takeTick, nightTick: l.nightTick, startSeconds: num(l.startTick / tickHz, 4), endSeconds: num(l.endTick / tickHz, 4), heardSeconds: l.heardSeconds, inTheMix: mixed.played.some((r) => r.id === l.id && r.tick === l.takeTick) })),
    },
    sound: { stats: mixed.stats, used: mixed.used, missing: mixed.missing, played: mixed.played.length, skipped: mixed.skipped, notes: mixed.notes },
    output: { path: shown(out), bytes: readFileSync(out).length, sha256: sha256Of(out), probe: p },
    heard: "UNKNOWN: nobody in the build can hear (mix.note)",
  });
  writeJson(`${out}.record.json`, record);
  const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
  if (laughs.length) console.log(`  ${ownLaughWords(laughs, rows.length, tickHz)}`);
  console.log(`Test Talk ${String(nn).padStart(2, "0")} ${piece.name}, in the room: ${shown(out)}, ${rows.length} rows, ${record.format.seconds} s, ${shownAt.frames} frames; ${stats.lufs} LUFS, true peak ${stats.truePeakDb} dB read back, gain ${stats.programGainDb} dB; ${mixed.played.length} sounds played, ${mixed.skipped.length} skipped; take ${take.preset} seed ${take.seed}; ${(record.output.bytes / 1e6).toFixed(2)} MB`);
  if (failed.length) throw new Error(`${name}: the checks ${failed.join(", ")} did not pass; the record is at ${shown(out)}.record.json`);
  if (deliver) {
    const target = join(root, "deliver", `${name}.mp4`);
    if (replace && existsSync(target) && sha256Of(target) !== record.output.sha256) for (const f of [target, `${target}.record.json`]) rmSync(f, { force: true });
    const kept = await keepFile({ from: out, to: "deliver", key: "reviewTalkInRoom", nn });
    console.log(`  ${kept.already ? "already in" : "copied to"} ${shown(kept.target)}`);
  }
  return { name, out, record };
};

export const run = async (argv) => {
  const o = parse(argv, { valued: ["piece", "take", "mark", "one-gain", "out", "laugh", "number", "laugh-record"], switches: ["list", "all", "no-deliver", "replace", "again"] });
  const mark = typeof o.mark === "string" ? o.mark.trim().replace(/\.$/, "") : "";
  if (o._.length) throw new UsageError("Nothing is given without a name.");
  if (o.all && o.piece) throw new UsageError("--all makes the nine; --piece makes one of the eight dry ones. Give one of the two.");
  // The nine files share one gain (the manager's call M38), so no file can be made without the ninth's take.
  // A file made again (kit/addenda/012, section 3.5): one file, its new number, the gain given.
  if (o.again && o.all) throw new UsageError("--again makes one file again under its new number; --all the nine. Give one of the two.");
  if (o.again && o["one-gain"] === undefined) throw new UsageError("--again needs --one-gain DB: a file made again is made with the one gain of the nine delivered files (the manager's call M38), given as a number.");
  if (!o.again && o["one-gain"] !== undefined) throw new UsageError("--one-gain goes with --again only: the nine work out their one gain themselves.");
  const given = o.again ? Number(o["one-gain"]) : null;
  if (o.again && (String(o["one-gain"]).trim() === "" || !Number.isFinite(given))) throw new UsageError(`--one-gain is a number of decibels, not ${o["one-gain"]}.`);
  if (o.again && o.piece && !(o.piece in AGAIN.dry)) throw new UsageError(`--again --piece is one of ${Object.keys(AGAIN.dry).join(", ")} (the dry pieces with a number to be made again under), not ${o.piece}.`);
  if (o.laugh !== undefined && !(o.again && o.piece === LAUGH.piece)) throw new UsageError(`--laugh goes with --again --piece ${LAUGH.piece} only: it takes the sound of row ${LAUGH.id} from a cut of the laugh's new take that is not shipped (the manager's call M75).`);
  if (o.laugh !== undefined && !(o.laugh in LAUGH.cuts)) throw new UsageError(`--laugh is one of ${Object.keys(LAUGH.cuts).join(", ")}, not ${o.laugh}.`);
  if (o.number !== undefined && !(o.again && o.piece)) throw new UsageError("--number goes with --again --piece KEY only: it gives the number a dry piece is made again under.");
  if (o.number !== undefined && o.laugh !== undefined) throw new UsageError("--laugh short and --laugh whole have their numbers written (Test Talk 11 and 12); --number gives another. Give one of the two.");
  if (o["laugh-record"] !== undefined && !(o.number !== undefined && o.piece === LAUGH.piece)) throw new UsageError(`--laugh-record goes with --again --piece ${LAUGH.piece} --number NN only: it takes the sound of row ${LAUGH.id} from the cut a record under audio/trials/ names.`);
  if (!o.list && !o.take) throw new UsageError(o.again ? "--again needs --take FILE.take.json (npm run take -- --preset review.hand): the files made again share one gain, and the hand in the room's own gain is one of the two numbers it is the smaller of. Without --piece the hand in the room is made, with --piece KEY that dry piece." : "The nine files of test talking share one gain, so every run needs the take of the ninth: --take FILE.take.json (npm run take -- --preset review.hand). With it alone the ninth is made, with --piece KEY that dry piece, with --all the nine.");
  // --out: a trial. It stays under out/work/ and nothing of it goes to deliver/.
  const trial = typeof o.out === "string";
  const dir = trial ? resolve(root, o.out) : at("out", "work", "talk-review");
  if (trial && !dir.startsWith(at("out", "work") + sep)) throw new UsageError(`--out is a folder under out/work/ (a trial), not ${o.out}.`);
  const deliver = !o["no-deliver"] && !trial;

  const cfg = config();
  const manifestFile = at("public", "audio", "manifest.json");
  if (!existsSync(manifestFile)) throw new Error("There is no list of what ships (public/audio/manifest.json): no test talking can be made.");
  const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
  const reviewSet = JSON.parse(readFileSync(at(...cfg.talk.reviewSet.split("/")), "utf8"));
  const lines = JSON.parse(readFileSync(at("script", "lines.json"), "utf8"));
  const eng = await engine();
  const pieces = piecesOf(reviewSet, lines, manifest, (id) => eng.MOMENT_OF_ENTRY.get(id) ?? null, (file) => existsSync(at(...file.split("/"))));
  if (o.piece && !pieces.some((p) => p.key === o.piece)) throw new UsageError(`--piece is one of ${pieces.map((p) => p.key).join(", ")}, not ${o.piece}.`);
  const chosen = pieces.filter((p) => !o.piece || p.key === o.piece);
  if (o.list) {
    for (const p of chosen) {
      console.log(`${nameOf(cfg, p)}.mp4: ${p.rows.length} rows${p.missing.length ? `, ${p.missing.length} MISSING: no file would be made` : ""}`);
      for (const r of p.rows) console.log(`  ${String(r.n).padStart(3)}  ${r.id}  ${r.speaker ?? "?"}  ${r.lands ?? ""}  ${r.file ?? "MISSING"}`);
    }
    return 0;
  }
  const takeFile = o.take ? resolve(o.take) : null;
  if (o.take && !existsSync(takeFile)) throw new UsageError(`There is no take at ${o.take}.`);
  const inRoom = pieces.find((p) => p.key === OWN.inRoomKey);
  if (!inRoom) throw new Error(`The review set has no piece "${OWN.inRoomKey}".`);
  if (o.again) {
    const fault = againFault(pieces);
    if (fault) throw new Error(fault);
    // The laugh's cut (M75): Test Talk 11 is the peanut with the SHORT cut and Test Talk 12 with the WHOLE one.
    // The peanut with the row that ships is no longer a film of its own: no name is used twice.
    if (o.number !== undefined && numberFault(o.number, pieces)) throw new UsageError(numberFault(o.number, pieces));
    const numberGiven = o.number !== undefined ? Number(o.number) : null;
    if (o.piece === LAUGH.piece && o.laugh === undefined && numberGiven === null) throw new Error(`Test Talk ${String(AGAIN.dry[LAUGH.piece]).padStart(2, "0")}: NOT MADE. By the manager's call M75 the peanut is made again with the laugh's cut: give --laugh short (Test Talk ${LAUGH.cuts.short.nn}) or --laugh whole (Test Talk ${LAUGH.cuts.whole.nn}).`);
    let swap = null;
    if (o.laugh !== undefined) {
      const recFile = at(...LAUGH.cuts[o.laugh].dir.split("/"), "record.json");
      if (!existsSync(recFile)) throw new Error(`There is no ${LAUGH.cuts[o.laugh].dir}/record.json on this tree: the laugh's ${o.laugh} cut cannot be read. Nothing was made.`);
      swap = laughSwapOf(o.laugh, JSON.parse(readFileSync(recFile, "utf8")));
    }
    if (o["laugh-record"] !== undefined) {
      const given = String(o["laugh-record"]).replace(/\\/g, "/").replace(/^\.\//, "");
      const recFile = at(...given.split("/"));
      if (!existsSync(recFile)) throw new Error(`There is no ${given} on this tree: the laugh's cut cannot be read. Nothing was made.`);
      const rec = JSON.parse(readFileSync(recFile, "utf8"));
      swap = laughSwapOf("given", rec, laughGivenOf(given, numberGiven, rec));
    }
    if (swap) {
      const cutFile = at(...swap.file.split("/"));
      if (!existsSync(cutFile)) throw new Error(`${swap.file}, named by ${swap.record}, is not on disk. Nothing was made.`);
      if (sha256Of(cutFile) !== swap.sha256) throw new Error(`${swap.file} is not the file ${swap.record} names: its sha256 is ${sha256Of(cutFile)}, the record's ${swap.sha256}. Nothing was made.`);
    }
    const follows = swap ? { ...followsOf(pieces, o.piece), nn: swap.nn } : numberGiven !== null ? { ...followsOf(pieces, o.piece), nn: numberGiven } : followsOf(pieces, o.piece ?? null);
    const nn = String(follows.nn).padStart(2, "0");
    const piece = o.piece ? (swap ? withLaughOf(chosen[0], swap) : { ...chosen[0], nn: follows.nn }) : inRoom;
    // A piece with a row that does not ship is never filled with silence. For the hand in the room the take's own rows decide.
    if (o.piece && piece.missing.length) throw new Error(`Test Talk ${nn} ${piece.name}: NOT MADE. ${piece.missing.length} of its ${piece.rows.length} rows ${piece.missing.length === 1 ? "does" : "do"} not ship: ${piece.missing.map((m) => `${m.id} (${m.why})`).join("; ")}. A piece is never filled with silence.`);
    needDisk(cfg);
    const opts = { dir, manifestFile, manifest, nn: follows.nn, deliver, replace: !!o.replace, mark };
    // First the own gain of the hand in the room, and of the dry piece if one is made; then the file is made
    // with the smaller of the gain given and the hand's own.
    const room = await makeInRoom(inRoom, takeFile, cfg, eng, { ...opts, nn: AGAIN.inRoom, gainOnly: true, atDb: given });
    const own = o.piece ? await make(piece, cfg, eng, { ...opts, gainOnly: true }) : room;
    const shared = givenGainOf(given, room, own, follows);
    const gainFile = join(dir, `one-gain.${nn}.json`);
    writeJson(gainFile, await recordOf(import.meta.url, { what: `the gain of Test Talk ${nn}, a file made again (kit/addenda/012, section 3.5)`, take: { file: shown(takeFile), sha256: sha256Of(takeFile) }, list: { file: shown(manifestFile), sha256: sha256Of(manifestFile) }, gainDb: shared.db, theNinesGainGivenDb: shared.givenDb, theHandInTheRoomsOwnDb: shared.roomOwnDb, takenOffAtTheGainGivenDb: shared.takenOffAtTheGainGivenDb, underFiles01To09Db: shared.underTheNineDb, floorDb: shared.floorDb, tooFarUnder: shared.tooFarUnder, fits: shared.fits, why: shared.why, follows: `Test Talk ${String(follows.follows).padStart(2, "0")}`, theHandInTheRoom: room, thisFile: own, rule: shared.rule, note: "theNinesGainGivenDb is GIVEN with --one-gain. The rest is MEASURED on this run: in a file's row ownGainDb is the gain the mix worked out for the file alone, trimDb what the peak hold took off it after the AAC coder, effectiveDb the first less the second. gainDb is the smaller of theNinesGainGivenDb and the hand in the room's effectiveDb, less takenOffAtTheGainGivenDb: where the gain given is the smaller, the hand is tried at it through the coder (theHandInTheRoom.atTheGainGiven) and what the peak hold takes off there comes off the gain." }));
    console.log(`Test Talk ${nn}, made again after Test Talk ${String(follows.follows).padStart(2, "0")}: the one gain is ${signed(shared.db)} dB, the smaller of ${signed(shared.givenDb)} dB (given: the nine's) and ${signed(room.effectiveDb)} dB (the hand in the room's own: ${signed(room.ownGainDb)} dB by the mix, ${room.trimDb.toFixed(2)} dB taken off by the peak hold)${shared.takenOffAtTheGainGivenDb > 0 ? `, less ${shared.takenOffAtTheGainGivenDb.toFixed(2)} dB that the peak hold took off the hand at the gain given` : ""}${o.piece ? `; this file alone would have ${signed(own.effectiveDb)} dB` : ""}; ${shared.underTheNineDb.toFixed(2)} dB under files 01 to 09; ${shown(gainFile)}`);
    if (shared.tooFarUnder) throw new Error(`Test Talk ${nn}: NOT MADE. The gain the hand in the room holds the peak limit with, ${signed(shared.db)} dB (its own ${signed(room.effectiveDb)} dB), is more than ${AGAIN.mostUnderDb} dB under the gain given, ${signed(shared.givenDb)} dB (the floor is ${signed(shared.floorDb)} dB). Both numbers are in ${shown(gainFile)}.`);
    if (noSentenceFault(shared)) throw new Error(`Test Talk ${nn}: NOT MADE. ${noSentenceFault(shared)} The numbers are in ${shown(gainFile)}.`);
    if (!shared.fits) throw new Error(`Test Talk ${nn}: NOT MADE. Its own gain, ${signed(own.effectiveDb)} dB, is smaller than the one gain of the files made again, ${signed(shared.db)} dB: made with it its true peak would stand over ${cfg.mix.truePeakMaxDb} dB. The numbers are in ${shown(gainFile)}.`);
    if (o.piece) await make(piece, cfg, eng, { ...opts, shared });
    else await makeInRoom(piece, takeFile, cfg, eng, { ...opts, shared });
    return 0;
  }
  // A piece with a row that does not ship has no gain of its own, so the nine have none to share.
  const lacking = pieces.filter((p) => p.missing.length);
  if (lacking.length) {
    for (const p of lacking) console.log(`Test Talk ${String(p.nn).padStart(2, "0")} ${p.name}: NOT MADE. ${p.missing.length} of its ${p.rows.length} rows ${p.missing.length === 1 ? "does" : "do"} not ship: ${p.missing.map((m) => `${m.id} (${m.why})`).join("; ")}. A piece is never filled with silence.`);
    throw new Error(`The nine files share one gain and ${lacking.length} of them cannot be mixed: nothing was made.`);
  }
  needDisk(cfg);
  const ninth = { dir, manifestFile, manifest, nn: pieces.length + 1, deliver, replace: !!o.replace, mark };
  // First each file's own gain, as before; then every file asked for is made with the smallest of them (M38).
  const own = [];
  for (const p of pieces) own.push(await make(p, cfg, eng, { dir, manifestFile, manifest, gainOnly: true }));
  own.push(await makeInRoom(inRoom, takeFile, cfg, eng, { ...ninth, gainOnly: true }));
  const shared = sharedGainOf(own);
  writeJson(join(dir, "one-gain.json"), await recordOf(import.meta.url, { what: "the one gain of the nine files of test talking (the manager's call M38)", take: { file: shown(takeFile), sha256: sha256Of(takeFile) }, list: { file: shown(manifestFile), sha256: sha256Of(manifestFile) }, sharedDb: shared.db, smallest: shared.smallest, files: shared.files, rule: shared.rule, note: "MEASURED: ownGainDb is the gain the mix worked out for the file alone, trimDb what the peak hold took off it after the AAC coder, effectiveDb the first less the second." }));
  console.log(`One gain for the nine: ${signed(shared.db)} dB, the smallest of them (file ${String(shared.smallest.nn).padStart(2, "0")}); alone they would have ${own.map((f) => `${String(f.nn).padStart(2, "0")} ${signed(f.effectiveDb)}`).join(", ")} dB.`);
  const dry = o.all ? pieces : o.piece ? chosen : [];
  for (const p of dry) await make(p, cfg, eng, { dir, manifestFile, manifest, deliver, replace: !!o.replace, mark, shared });
  if (!o.piece) await makeInRoom(inRoom, takeFile, cfg, eng, { ...ninth, shared });
  if (o.all) {
    // Every voice line of the list that its own peak holds (B50), with where it is in the test talking.
    const where = new Map();
    for (const p of pieces) for (const r of p.rows) if (!where.has(r.id)) where.set(r.id, []);
    for (const p of pieces) for (const r of p.rows) where.get(r.id).push({ video: `${nameOf(cfg, p)}.mp4`, row: r.n });
    const held = heldVoicesOf(manifest.items, cfg.mix).map((h) => ({ ...h, in: where.get(h.id) ?? [] }));
    const file = join(dir, "held-by-peak.json");
    writeJson(file, { what: "voice lines held by their own peak (Decision B50)", list: { file: shown(manifestFile), sha256: sha256Of(manifestFile) }, rule: RULE, voiceLufs: cfg.mix.voiceLufs, truePeakMaxDb: cfg.mix.truePeakMaxDb, count: held.length, overOneDb: held.filter((h) => h.heldDb > 1).length, inTheTestTalking: held.filter((h) => h.in.length).length, rows: held, note: "MEASURED from the list's lufs and peakDb of each line. Nobody has heard any of them." });
    console.log(`Held by its peak: ${held.length} voice lines of the list (${held.filter((h) => h.heldDb > 1).length} by more than 1 dB), ${held.filter((h) => h.in.length).length} of them in the test talking; ${shown(file)}`);
  }
  return 0;
};

await main(import.meta.url, "Test talking", USAGE, run);
