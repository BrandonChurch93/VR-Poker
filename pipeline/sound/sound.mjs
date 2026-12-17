// npm run sound: the one way a paid ElevenLabs call is made in this build
// (kit/12-SOUND.md, sections 4 to 6; kit/11-TALK.md, section 7). One buyer at a time.
//
// The key is Brandon's saved credential. It is added on the way out by the credential wrapper and is never
// seen, printed or written by this program. Commands that call the API are run through the wrapper:
//
//   pplx credentials run <handle> -- node pipeline/sound/sound.mjs account     credits left (costs nothing)
//   pplx credentials run <handle> -- node pipeline/sound/sound.mjs models      the account's models (costs nothing)
//   pplx credentials run <handle> -- node pipeline/sound/sound.mjs buy --id <sound id>   one take of one sound (PAID)
//   pplx credentials run <handle> -- node pipeline/sound/sound.mjs scene --piece <key>   one conversation as one scene, cut a file a row (PAID)
//   node pipeline/sound/sound.mjs ledger       the ledger as it stands
//   node pipeline/sound/sound.mjs check        does the ledger add up, is every kept file in it
//   node pipeline/sound/sound.mjs plan         the projection: every row of elevenlabs.order, spent, left, the cap, the megabytes that ship
//   node pipeline/sound/sound.mjs next         the next call the order allows, as one line of JSON
//   node pipeline/sound/sound.mjs roads --id <sound id> [--take <n>] [--remake]   where a kept `one` take stands on the roads at no cost (no call, writes nothing)
//   node pipeline/sound/sound.mjs roads --id <sound id> [--take <n>] [--remake] --none "<why>" [--described "<words>"]   writes that no road passes: the one remake comes due (no call)
//   node pipeline/sound/sound.mjs ship [--id <sound id> | --piece <key>]   encode the kept takes into the two sets under public/audio/ (no call)
//   node pipeline/sound/buyer.mjs --calls <n>  buys down the order: one call, ship, commit, push, then the next
//
// The order guard (kit/addenda/002; the manager's call M7): buy and scene refuse anything that is not in the
// next open row of elevenlabs.order, named by its words; a take that failed a check is remade before anything
// else; nothing below the stop row is ever bought; the shop's row waits for its hour and for the cap.
//
// buy takes: --take <n> (default: the row's next take), --remake "<reason>" (the one remake after a failed
// check), --retry "<reason>" (the one retry after a failed call), --dry <raw pcm or mp3 file> (no network and
// no credits: the file stands in for the answer, and everything is written under out/work/sound/dry/).
//
// Every paid call: the cut-off row is closed first; the account is read; the planned cost is written in
// the ledger; the call is made only if the running total plus that cost is at or under the cap; the row is
// closed with what the API says it charged (else the drop between the two reads); the take is checked by
// machine and its record written. The ledger row and the kept file are committed and pushed by the buyer
// before the next call.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { readLedger, writeLedger, runningTotal, openRows, mayBuy, planRow, closeRow, checkLedger, measuredPrice, num } from "./lib/ledger.mjs";
import { requirePaidCalls } from "./lib/spending.mjs";
import { checkSound, cutPerf, clipRuns, peak, rms, db, NOT_SILENT_MIN_DB, marksLaugh } from "../../tools/lib/audiochecks.mjs";
import { hearFiles, hearCuts, readData as readHeard, writeData as writeHeard, sameWords, toolThere, MODELS as STT_MODELS, TOOL as STT_TOOL, SETUP as STT_SETUP } from "./hear.mjs";
import { rowsInScene } from "./lib/words.mjs";
import { remakePrompt, remakeEntry, whereSoundsLie, judgeRemake, whatShips } from "./lib/remake.mjs";
import { THIRD_ON_THE_LEADS_WORD, thirdBuyGuard } from "./lib/thirdword.mjs";
import { sceneInputs, sceneCharacters, planCuts, checkCuts, clippedRows, directionEvidence, wordlessFiller, JOIN_KEEPS_RELEASE } from "./lib/scene.mjs";
import { channelRatio, ratioSays } from "./lib/raw.mjs";
import { failedByDescription, withDescribedFlags, firstTakeShips } from "./lib/described.mjs";
import { VOICE_TAIL, VOICE_FAULT, VOICE_HEARD, PIECE as PIECE_CUT } from "./lib/ship.mjs";
import { wavHeader, decode as decodeFile, loudness, sha } from "./lib/files.mjs";
import { pieceRow, checkPiece, keptOf, eventKind, loudDb, brightHz, LOUD_WINDOW_SECONDS, NAMED_APART } from "./lib/pieces.mjs";
import { checksFor, NO_CUT_PASSES, ROADS_TRIED, oneRoads, roadsMeasure, mayRuleOut, readOneSilence } from "./lib/shape.mjs";
import { readWholeEvents, planWholeEvents, countedNote, shortWords } from "./lib/events.mjs";
import { madeAs, proofLine, LINE_PROOF, LINES_SUM_OVER_SCENE, LINE_PRICE_STOP, LINE_NOTE } from "./lib/lines.mjs";
import { makePlan, guard, nextCall, shopMayOpen, unitState, SHOP_NOT_BEFORE, checksSay, notKept, keptTake, keptFileId, BAD as BAD_CALL } from "./lib/plan.mjs";
import { timeCuts, alignerThere, ALIGN_SETUP, heldForItsWords, SECOND_WAY } from "./timing.mjs";
import { shipsByRuledTake, shipsByFirstTake } from "./lib/retime.mjs";
import { joinBeforeOf, joinFlagsByRow } from "./lib/joins.mjs";
import { writeGate } from "./gate.mjs";
import { oneWordTwice, ONE_WORD_ONCE, B559, HALVES, restCutOf } from "./halves.mjs";
import { LAUGH9, isLaugh9Row, laugh9Charged, laugh9Guard, isLaughTrial, laughSyllables, roadRow, laughEnd, laughWords, laughLevel, laughRuns, pulsesFields } from "./lib/laugh.mjs";
import { hearing } from "./lib/words.mjs";
import { REST9, REST_TAKES, B3885_TAKES, b3885Guard, b4173Guard, b4173String, heldWithOtherWord, isRest9Row, rest9Charged, rest9Guard, restSettings, FIRST_SHIPS9, firstShips, B626, shipOrStay } from "./lib/rest.mjs";
import { writeFaceFields } from "./facefields.mjs";
import { NOWORD9, burstsOf, burstsLine, burstsWords, STOPSTART9, MEASURED_AGAIN, noWordReasons, SCENE_NOWORD9, sceneKeep, HUM9, humNotes, humLine, BREATH9, pitchedShare, pitchedWords, outOnTheLeadsWord } from "./lib/noword.mjs";
import { restNow } from "./restplan.mjs";
import { NOTE, NOTE_VOICE, NOTE_LAUGH, notePiece, noteGuard, noteMayBuy, noteCharged, marksOfPiece, notePlan, laughPlan, unitOf, VOICE_UNIT, isNoteRow, noteWhy } from "./lib/note.mjs";
import { shipSound, shipVoice, shipDecodeTest, bandLevelFaults, listLevels, afterBandLines, noPlaceLines, NO_PLACE_ROWS, isBed, PEAK_MARGIN_DB, PEAK_HOLD_NOT, timingFlags, ruledTakeFlags, peakFlags, writeManifest, readManifest, setsOf, megabytes } from "./lib/ship.mjs";
import { shipMusic, musicPieces, MIX_AGREE_LU } from "./lib/music.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2);
const command = args[0];
const flag = (name, fallback = null) => {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return fallback;
  return args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : true;
};
const dryFile = flag("dry");
const dry = Boolean(dryFile);
// `--dry-dir <folder>`: a dry folder of a test's own, so that two tests never write the same one. It is read only
// beside `--dry`, where no call is made; without `--dry` it does nothing.
const dryDir = flag("dry-dir");
const base = dry ? (typeof dryDir === "string" ? path.resolve(dryDir) : path.join(root, "out/work/sound/dry")) : root;
const P = {
  ledger: path.join(base, "audio/LEDGER.csv"),
  source: path.join(base, "audio/sfx/source"),
  records: path.join(base, "audio/records"),
  format: path.join(base, "audio/FORMAT.json"),
  voiceSource: path.join(base, "audio/voice/source"),
  voiceCuts: path.join(base, "audio/voice/cuts"),
  ship: path.join(base, "public/audio"),
};
const config = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
const E = config.elevenlabs;
const API = "https://api.elevenlabs.io";

const fail = (message, code = 1) => {
  console.error(message);
  process.exit(code);
};

// Offline work (reading, planning, recutting, shipping and local fixtures) remains available.
// Older spending plans are evidence, not permission to generate anything. No command-line override.
const requireSpendingApproval = () => {
  if (!dry) requirePaidCalls(E);
};
const reportBudget = total => {
  const over = Math.max(0, total - E.authorizedCredits);
  console.log(`ElevenLabs credits spent: ${total} of ${E.authorizedCredits} explicitly authorized; ${over} over. Historical planning ceiling: ${E.cap}.`);
};
const mtNow = () =>
  new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(new Date()) + " MT";
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const rel = (p) => path.relative(root, p);

// ---- the API, by curl, so that the wrapper's proxy carries the key (Node's own fetch does not use it) ----

const wrapped = () => Boolean(process.env.HTTPS_PROXY || process.env.https_proxy);
const needWrapper = () => {
  if (!dry && !wrapped()) fail("This command calls the API. Run it through the saved credential: pplx credentials run <handle> -- node pipeline/sound/sound.mjs ...");
};
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vrpoker-sound-"));
process.on("exit", () => {
  try {
    if (unkept && fs.existsSync(unkept.file)) {
      const dir = path.join(root, "out/work/sound/unkept");
      fs.mkdirSync(dir, { recursive: true });
      fs.copyFileSync(unkept.file, path.join(dir, `${unkept.name}.${Date.now()}${path.extname(unkept.file)}`));
      console.error(`An answer that was paid for and not yet kept is saved under out/work/sound/unkept/ (${unkept.name}).`);
    }
  } catch {}
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const KEEP_HEADERS = ["content-type", "character-cost", "request-id", "history-item-id", "content-length", "date"];
const readHeaders = (file) => {
  if (!fs.existsSync(file)) return {};
  const blocks = fs.readFileSync(file, "utf8").split(/\r?\n\r?\n/).filter((b) => /^HTTP\//.test(b.trim()));
  const last = blocks[blocks.length - 1] || "";
  const out = {};
  for (const line of last.split(/\r?\n/).slice(1)) {
    const i = line.indexOf(":");
    if (i < 0) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    if (KEEP_HEADERS.includes(key) || /model/.test(key)) out[key] = line.slice(i + 1).trim();
  }
  return out;
};
const errorText = (file) => {
  try {
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    const d = j.detail ?? j;
    if (typeof d === "string") return d.slice(0, 300);
    return `${d.status || d.code || "error"}: ${String(d.message || JSON.stringify(d)).slice(0, 300)}`;
  } catch {
    return "the answer could not be read as an error message";
  }
};
const getJson = (route) => {
  const out = path.join(tmpDir, `get-${Date.now()}.json`);
  const r = spawnSync("curl", ["-sS", "--max-time", "60", "-o", out, "-w", "%{http_code}", API + route], { encoding: "utf8" });
  const status = Number((r.stdout || "").trim()) || 0;
  let json = null;
  try {
    json = JSON.parse(fs.readFileSync(out, "utf8"));
  } catch {
    json = null;
  }
  return { status, json, curlExit: r.status, curlError: (r.stderr || "").trim().slice(0, 200) };
};
const post = (route, body, outFile) => {
  if (dry) fail("Offline fixtures cannot make a service request.", 7);
  requirePaidCalls(E);
  const bodyFile = path.join(tmpDir, `body-${Date.now()}.json`);
  const headFile = path.join(tmpDir, `head-${Date.now()}.txt`);
  fs.writeFileSync(bodyFile, JSON.stringify(body));
  const r = spawnSync("curl", ["-sS", "--max-time", "600", "-X", "POST", "-H", "Content-Type: application/json", "--data-binary", `@${bodyFile}`, "-D", headFile, "-o", outFile, "-w", "%{http_code}", API + route], { encoding: "utf8" });
  return { status: Number((r.stdout || "").trim()) || 0, headers: readHeaders(headFile), curlExit: r.status, curlError: (r.stderr || "").trim().slice(0, 200) };
};

let dryLeft = 100000;
/**
 * The account's reading. The service answers HTTP 429 when it is read too often (MEASURED Dec 2, 2026, 1:08 and
 * 1:28 AM MT, 23 and 17 calls into a run), so a read is tried again, 6 s apart. `readAccount` is the read BEFORE
 * a call: with no reading nothing is bought. `readAccountAfter` is the read AFTER a call: the answer is already
 * here and paid for, so no failed read may stop the command (the take of glass.smash, take 2, was lost that way).
 */
const readAccountOnce = () => {
  if (dry) return { ok: true, tier: "dry run", used: 0, limit: 100000, left: dryLeft };
  const { status, json, curlError } = getJson("/v1/user/subscription");
  if (status !== 200 || !json || typeof json.character_limit !== "number") return { ok: false, status, curlError };
  return { ok: true, tier: json.tier, used: json.character_count, limit: json.character_limit, left: json.character_limit - json.character_count };
};
const readAccount = (tries = 5) => {
  let a = readAccountOnce();
  for (let i = 1; i < tries && !a.ok; i++) {
    spawnSync("sleep", ["6"]);
    a = readAccountOnce();
  }
  if (!a.ok) fail(`The account could not be read (HTTP ${a.status}${a.curlError ? `; ${a.curlError}` : ""}), tried ${tries} times. Nothing was bought.`);
  return a;
};
const readAccountAfter = (before, tries = 1) => {
  let a = readAccountOnce();
  for (let i = 1; i < tries && !a.ok; i++) {
    spawnSync("sleep", ["6"]);
    a = readAccountOnce();
  }
  if (a.ok) return a;
  console.log(`The account could not be read after the call (HTTP ${a.status}); the call's answer is kept all the same and the reading is left empty.`);
  return { ok: false, tier: before.tier, used: null, limit: before.limit, left: null };
};
/** An answer that came back and is not yet kept: saved from the temporary folder if the command stops before it is. */
let unkept = null;

// ---- sound files ----

const decode = (file) => {
  try {
    return decodeFile(file);
  } catch (e) {
    return fail(`The file does not decode: ${rel(file)}`, 3);
  }
};

// ---- commands ----

const sounds = () => JSON.parse(fs.readFileSync(path.join(root, "sound/sounds.json"), "utf8")).sounds;
const soundPrice = (rows) => measuredPrice(rows, "sound") ?? E.statedPrices.soundCreditsPerSecond;
const formatNow = () => {
  if (fs.existsSync(P.format)) return JSON.parse(fs.readFileSync(P.format, "utf8"));
  return { soundFormat: E.soundFormats[0], measured: false, note: "not measured yet: the first of elevenlabs.soundFormats is asked for first" };
};

const cmdAccount = () => {
  needWrapper();
  const a = readAccount();
  const rows = readLedger(P.ledger);
  const last = rows.filter((r) => num(r.account_remaining) !== null).pop();
  console.log(`Account, ${mtNow()}: tier ${a.tier}; ${a.used} used of ${a.limit}; ${a.left} credits left.`);
  reportBudget(runningTotal(rows));
  if (last) console.log(`The last ledger row left the account at ${last.account_remaining}; it has moved by ${a.left - num(last.account_remaining)} since (a cross-check only: other projects spend from the same account).`);
};

const cmdModels = () => {
  needWrapper();
  const { status, json } = getJson("/v1/models");
  if (status !== 200 || !Array.isArray(json)) fail(`The models could not be read (HTTP ${status}).`);
  console.log(`The account lists ${json.length} models, ${mtNow()}:`);
  for (const m of json) console.log(`  ${m.model_id}: ${m.can_do_text_to_speech ? "voice" : "not text to speech"}, cost factor ${m.model_rates?.character_cost_multiplier ?? "not given"}, ${m.maximum_text_length_per_request} characters a request`);
  const voice = json.find((m) => m.model_id === E.voiceModel);
  console.log(`Voice model ${E.voiceModel}: ${voice ? `listed, text to speech ${voice.can_do_text_to_speech}, cost factor ${voice.model_rates?.character_cost_multiplier}` : "NOT LISTED: no voice call is made (kit/12-SOUND.md, section 4)"}.`);
  const anySound = json.filter((m) => /sound/i.test(m.model_id));
  console.log(`Sound model ${E.soundModel}: ${anySound.some((m) => m.model_id === E.soundModel) ? "listed" : anySound.length ? `not listed; the sound models listed are ${anySound.map((m) => m.model_id).join(", ")}` : "this list holds no sound model of any kind, so it cannot say"}.`);
  process.exit(voice ? 0 : 2);
};

const cmdLedger = () => {
  const rows = readLedger(P.ledger);
  if (!rows.length) console.log("The ledger is empty: no paid call has been made.");
  for (const r of rows) console.log(`${r.time_mt} | ${r.row_id} | ${r.kind} | ${r.model} | ${r.seconds_or_characters} | planned ${r.planned_credits} | charged ${r.credits_charged === "" ? "OPEN" : r.credits_charged} | total ${r.running_total} | account ${r.account_remaining} | ${r.note}`);
  reportBudget(runningTotal(rows));
};

const cmdCheck = () => {
  const rows = readLedger(P.ledger);
  const { total, faults } = checkLedger(rows, E.cap);
  const kept = [];
  // A folder among the kept files (audio/voice/source/untrimmed: the untrimmed cuts kept by lib/headtrim.mjs) is not
  // a kept file; the files in it are, each by its own name.
  const keptIn = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) keptIn(path.join(dir, e.name));
      else kept.push(e.name);
    }
  };
  for (const dir of [P.source, path.join(base, "audio/voice/source")]) if (fs.existsSync(dir)) keptIn(dir);
  for (const name of kept) {
    const id = keptFileId(name);
    if (!rows.some((r) => r.row_id === id && num(r.credits_charged) !== null)) faults.push(`the kept file ${name} has no closed row in the ledger`);
  }
  console.log(`Ledger: ${rows.length} rows, ${total} of ${E.authorizedCredits} credits, ${kept.length} kept files.`);
  reportBudget(total);
  for (const x of faults) console.log(`  FAULT: ${x}`);
  console.log(faults.length ? "The ledger does not add up." : "The ledger adds up.");
  // The list's levels (Decision B152): a band row with `lufs` and no `lufsAfterBand` fails the check, the row named.
  const listFile = MANIFEST();
  const listFaults = fs.existsSync(listFile) ? bandLevelFaults(JSON.parse(fs.readFileSync(listFile, "utf8")).items) : [];
  for (const x of listFaults) console.log(`  FAULT: ${x}`);
  if (listFaults.length) console.log(`The list's levels do not hold: ${listFaults.length} ${listFaults.length === 1 ? "piece" : "pieces"} through a band with no lufsAfterBand.`);
  process.exit(faults.length || listFaults.length ? 2 : 0);
};

/** Closes a row that was planned and never closed (a call that was cut off), by the failed-call rule. */
const closeCutOff = (rows) => {
  let out = rows;
  for (const { r, index } of openRows(rows)) {
    if (!dry) spawnSync("sleep", ["75"]); // the account's counter lags a call by up to a minute (MEASURED Dec 1, 2026)
    const now = readAccount();
    const before = Number((r.note.match(/account before (\d+)/) || [])[1]);
    const drop = Number.isFinite(before) ? before - now.left : NaN;
    const told = drop === 0;
    const charged = told ? 0 : num(r.planned_credits);
    out = closeRow(out, index, { charged, accountRemaining: now.left, note: told ? "cut off: the account had not moved, so nothing was charged" : `cut off: the charge could not be told (the account moved by ${Number.isFinite(drop) ? drop : "an unknown amount"}), so the planned credits are booked` });
    writeLedger(P.ledger, out);
    console.log(`Closed the cut-off row ${r.row_id}: ${charged} credits booked.`);
  }
  return out;
};

const scriptLines = () => JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8"));
const allPieces = () => JSON.parse(fs.readFileSync(path.join(root, config.talk.reviewSet), "utf8")).pieces;
const scriptMoments = () => JSON.parse(fs.readFileSync(path.join(root, "script/moments.json"), "utf8")).moments;
const planNow = (rows) => makePlan({ config, sounds: sounds(), pieces: allPieces(), lines: scriptLines(), ledger: rows, moments: scriptMoments() });
/** The order guard (kit/addenda/002; the manager's call M7): only the next open row of elevenlabs.order, named by its words. */
const orderGuard = (rows, ask) => {
  const g = guard(planNow(rows), ask, new Date());
  if (!g.ok) fail(g.why, 7);
  return g;
};
/** Writes what the machine checks said on the take's own ledger row, so the order can be read from the ledger alone. */
const noteChecks = (rows, index, lines) => {
  const failed = lines.filter((l) => !l.pass).map((l) => l.name);
  const out = rows.map((r) => ({ ...r }));
  // A shape check that tried its own cut at no cost and found none says so: the one remake is then due (M16).
  const ruledOut = lines.some((l) => !l.pass && l.detail.includes(NO_CUT_PASSES));
  out[index].note = `${out[index].note}; ${failed.length ? `check not passed: ${failed.join(" + ")}${ruledOut ? `; ${NO_CUT_PASSES} (tried by the check itself, at no cost)` : ""}` : "checks passed"}`;
  writeLedger(P.ledger, out);
  return out;
};

const cmdBuy = () => {
  // kit/addenda/013 (M61 to M63): the pieces Brandon named are cut from the takes already bought. No new take of
  // a sound is bought on the note any more; the road stays only for the tests' dry runs.
  if (flag("note") === true && !dry) fail("No new take of a sound is bought on Brandon's note any more: kit/addenda/013 (M61 to M63) cuts the pieces from the takes already bought. Nothing was bought.", 7);
  requireSpendingApproval();
  needWrapper();
  const id = flag("id");
  const baseRow = sounds().find((s) => s.id === id);
  if (!baseRow) fail(`No sound row "${id}" in sound/sounds.json. Nothing was bought.`);
  let rows = closeCutOff(readLedger(P.ledger));
  // One event a call (Decision B19): --piece <n> buys piece n of a row of several pieces, with the row's own
  // words made to ask for one event (pipeline/sound/lib/pieces.mjs). sound/sounds.json is not edited.
  const pieceN = Number(flag("piece", 0)) || 0;
  if (pieceN && !(baseRow.kind === "perf" && baseRow.keep > 1 && pieceN <= baseRow.keep)) fail(`"${id}" has no piece ${pieceN}: --piece is for a row that keeps several pieces. Nothing was bought.`);
  // A new take of a named piece on a note from Brandon (kit/addenda/012, section 3.2, M56): --piece <n> --note.
  // "Each prompt is sent as written here; each already asks for one event. The model and prompt_influence are the row's."
  const noteOn = flag("note") === true;
  const noteAsk = noteOn ? notePiece(id, pieceN) : null;
  if (noteOn && !noteAsk) fail(`"${id}"${pieceN ? `, piece ${pieceN},` : ""} is not a piece Brandon named in kit/addenda/012, section 3.2. Nothing was bought.`, 7);
  if (noteAsk && baseRow.prompt.length !== noteAsk.characters) fail(`The prompt of "${id}" in sound/sounds.json is ${baseRow.prompt.length} characters; kit/addenda/012 gives ${noteAsk.characters}. Nothing was bought.`, 7);
  const row = noteAsk ? { ...pieceRow(baseRow, pieceN, soundPrice(rows)), seconds: noteAsk.seconds, prompt: baseRow.prompt, event: "the row's own prompt, sent as written" } : pieceN ? pieceRow(baseRow, pieceN, soundPrice(rows)) : baseRow;
  const label = pieceN ? "piece" : "take";
  const noteTag = noteAsk ? ".note" : "";

  // Which take this is, and whether it may be bought (kit/12-SOUND.md, sections 4 and 5).
  const mine = rows.filter((r) => r.row_id === id);
  const good = mine.filter((r) => new RegExp(`\\b${label} \\d+ of\\b`).test(r.note) && num(r.credits_charged) > 0 && !/failed call|refused/i.test(r.note));
  // A remake the manager answered for in writing, with his words added to the row's own (kit/addenda/009, section 6,
  // M28; Decision B38): --take <n> --manager <call>. It reads pipeline/sound/remake-words.json and nothing else names it.
  const managerCall = flag("manager");
  const managerEntry = managerCall ? remakeEntry(remakeWords(), id, Number(flag("take", 0))) : null;
  if (managerCall && (!managerEntry || managerEntry.call !== managerCall || pieceN)) fail(`pipeline/sound/remake-words.json names no remake of "${id}", take ${flag("take", "?")}, by the call ${managerCall}. Nothing was bought.`);
  let managerPrompt = null;
  if (managerEntry) {
    try {
      managerPrompt = remakePrompt(baseRow.prompt, managerEntry);
    } catch (e) {
      fail(e.message);
    }
  }
  const remake = managerEntry ? `the manager's written answer ${managerEntry.call} (kit/addenda/009, section 6; Decision B38): the row's own words with his added, ${managerPrompt.length} characters` : flag("remake");
  const retry = flag("retry");
  // The third buy of a row of kind `one` on the lead's word (B3601 (2), B3616 (3), Dec 8, 2026; lib/thirdword.mjs):
  // --third "<what is asked otherwise>". It stands alone beside --id; its words are the lead's row of that file.
  const thirdWhy = flag("third");
  if (thirdWhy !== null && (thirdWhy === true || pieceN || noteOn || managerCall || remake || retry || flag("take") !== null || flag("prompt") !== null)) fail('--third "<what is asked otherwise>" stands alone beside --id <row>: it is one whole take with the words of pipeline/sound/lib/thirdword.mjs, never a remake, a retry, a piece or words given by hand. Nothing was bought.', 7);
  let thirdEntry = null;
  let take = pieceN || Number(flag("take", 0)) || good.filter((r) => !/remake/i.test(r.note)).length + 1;
  let why = `${label} ${take} of ${row.takes}`;
  if (thirdWhy !== null) {
    const g = thirdBuyGuard(rows, baseRow, Math.ceil(row.seconds * soundPrice(rows)), thirdWhy);
    if (!g.ok) fail(`${g.why} Nothing was bought.`, 7);
    thirdEntry = g.entry;
    take = g.take;
    why = g.note;
  } else if (noteAsk) {
    // Its own guard, from the ledger's rows of the note alone: one new take, one remake after a failed check or mark, one retry after a failed call.
    take = pieceN;
    const g = noteGuard(rows, { id, unit: unitOf(pieceN), remake, retry, paidRetries: E.paidRetries });
    if (!g.ok) fail(`${g.why} Nothing was bought.`, 7);
    why = g.note;
  } else if (remake) {
    take = pieceN || Number(flag("take", 0)) || Math.max(1, good.filter((r) => !/remake/i.test(r.note)).length);
    if (remake === true) fail('A remake needs its reason: --remake "<which check failed>". Nothing was bought.');
    if (mine.some((r) => new RegExp(`remake of ${label} ${take}\\b`).test(r.note) && !/failed call|refused|cut off/i.test(r.note))) fail(`Take ${take} of ${id} has had its one remake. It is marked failed and the manager is told (kit/12-SOUND.md, section 4). Nothing was bought.`);
    why = `remake of ${label} ${take} of ${row.takes}: ${remake}`;
  } else if (retry) {
    if (retry === true) fail('A retry needs its reason: --retry "<what failed>". Nothing was bought.');
    const tries = mine.filter((r) => new RegExp(`retry of ${label} ${take}\\b`).test(r.note)).length;
    if (tries >= E.paidRetries) fail(`Take ${take} of ${id} has had its ${E.paidRetries} retry. The manager is told (kit/12-SOUND.md, section 5). Nothing was bought.`);
    why = `retry of ${label} ${take} of ${row.takes}: ${retry}`;
  }
  if (!remake && !retry && take > row.takes) fail(`${id} names ${row.takes} take(s) and the ledger has them. Extra takes are only the ones Brandon asks for at Review stop 2. Nothing was bought.`);
  if (managerEntry) {
    // Not a remake after a failed machine check, so the order's guard does not know it: the first take must be there, and (above) no remake of it yet.
    if (!good.some((r) => new RegExp(`^take ${take} of\\b`).test(r.note))) fail(`"${id}" has no first take ${take} in the ledger: the manager's remake is of a take that is there. Nothing was bought.`);
  } else if (!noteAsk && !thirdEntry) orderGuard(rows, { kind: "sound", id, take, remake: Boolean(remake), piece: Boolean(pieceN) });
  // The name of the kept file after the take's number: a remake's, a third take's, or none.
  const takeTag = thirdEntry ? ".third" : remake ? ".remake" : "";

  let format = formatNow().soundFormat;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const price = soundPrice(rows);
    const planned = id === E.priceTest.sound && measuredPrice(rows, "sound") === null ? E.priceTest.plannedCredits : Math.ceil(row.seconds * price);
    const may = mayBuy(rows, planned, E.cap);
    if (!may.ok) fail(`Not bought: ${may.why}. (kit/12-SOUND.md, section 5: tell the manager what is unmade and what it costs.)`, 4);
    // The hard stop of the note (kit/addenda/012): charged so far for the addendum plus this call's planned credits.
    const noteMay = noteAsk ? noteMayBuy(rows, planned) : null;
    if (noteMay && !noteMay.ok) fail(`Not bought: ${noteMay.why}.`, 4);
    const before = readAccount();
    const last = rows.filter((r) => num(r.account_remaining) !== null).pop();
    if (last && before.left !== num(last.account_remaining)) console.log(`Cross-check: the account has moved by ${before.left - num(last.account_remaining)} since the last ledger row (other projects spend from it too).`);
    if (before.left < planned) fail(`Not bought: the account has ${before.left} credits left and this call is planned at ${planned}. The manager is told.`, 4);

    const ownWords = managerPrompt ?? thirdEntry?.prompt ?? (!pieceN && remake && typeof flag("prompt") === "string" ? flag("prompt") : null);
    const promptSent = ownWords ?? row.prompt;
    const body = { text: promptSent, duration_seconds: row.seconds, prompt_influence: row.prompt_influence, loop: row.loop === true, model_id: E.soundModel };
    const planned_ = planRow(rows, { time_mt: mtNow(), row_id: id, kind: "sound", model: E.soundModel, seconds_or_characters: String(row.seconds), planned_credits: String(planned), note: `${why}; format ${format}; account before ${before.left}` });
    rows = planned_.rows;
    writeLedger(P.ledger, rows);
    console.log(`Planned ${planned} credits for ${id} (${why}); running total ${may.total} of ${E.cap}; the account has ${before.left}. Calling.`);
    if (noteMay) console.log(`  Addendum 012: ${noteMay.charged} credits charged so far + ${planned} planned = ${noteMay.sum} of its ceiling of ${NOTE.ceiling}.`);

    const ext = format.startsWith("pcm_") ? "pcm" : format.split("_")[0];
    const raw = path.join(tmpDir, `answer.${ext}`);
    let res;
    if (dry) {
      fs.copyFileSync(dryFile, raw);
      dryLeft -= planned;
      res = { status: 200, headers: { "character-cost": String(planned) }, curlExit: 0, curlError: "" };
    } else res = post(`/v1/sound-generation?output_format=${format}`, body, raw);
    const headerCost = res.headers["character-cost"] !== undefined ? Number(res.headers["character-cost"]) : null;
    // The account's counter lags a few seconds behind a call (MEASURED Dec 1, 2026, 11:33 PM MT: 0 at once,
    // 44 a minute later). So a drop of 0 after an answered call is read again, up to four times, 4 s apart.
    if (res.status === 200) unkept = { file: raw, name: `${id}.${label}${take}${noteTag}${takeTag}` };
    // Where the API's header gives the charge it is the charge of record: the account is read once and not waited for.
    let after = readAccountAfter(before, headerCost === null ? 5 : 1);
    for (let i = 0; i < 4 && !dry && res.status === 200 && headerCost === null && after.left !== null && before.left - after.left === 0; i++) {
      spawnSync("sleep", ["4"]);
      after = readAccountAfter(before, 5);
    }
    const drop = after.left === null ? 0 : before.left - after.left;
    const chargeUnknown = res.status === 200 && headerCost === null && after.left === null;

    if (res.status !== 200) {
      const message = res.status ? errorText(raw) : `no answer (curl exit ${res.curlExit}: ${res.curlError})`;
      const charged = headerCost !== null && Number.isFinite(headerCost) ? headerCost : Math.max(0, drop);
      rows = closeRow(rows, planned_.index, { charged, accountRemaining: after.left, note: `failed call: HTTP ${res.status}, ${message.replace(/\s+/g, " ")}; charged by ${headerCost !== null ? "the API's header" : "the drop between the two reads"}` });
      writeLedger(P.ledger, rows);
      console.log(`The call failed: HTTP ${res.status}, ${message}. Charged ${charged}; the account has ${after.left}.`);
      const formatRefused = res.status >= 400 && res.status < 500 && /output.?format|pcm|subscription|tier|upgrade/i.test(message);
      const next = E.soundFormats[E.soundFormats.indexOf(format) + 1];
      if (attempt === 1 && formatRefused && charged === 0 && next && !retry && !noteAsk && !thirdEntry) {
        fs.mkdirSync(path.dirname(P.format), { recursive: true });
        fs.writeFileSync(P.format, JSON.stringify({ soundFormat: next, measured: true, when: mtNow(), note: `The account (tier ${after.tier}) refused ${format}: ${message.replace(/\s+/g, " ")}. Nothing was charged. The next of elevenlabs.soundFormats is asked for from here on.` }, null, 1) + "\n");
        console.log(`The account does not allow ${format}; nothing was charged. Asking once more with ${next} (the one retry).`);
        why = `retry of ${label} ${take} of ${row.takes}: the account refused the format ${format}`;
        format = next;
        continue;
      }
      fail("Stopped. One retry at most (--retry \"<reason>\"), and only once the failure is understood (kit/12-SOUND.md, section 5).", 5);
    }

    // The take came back. Keep it, close the row, then measure.
    fs.mkdirSync(P.source, { recursive: true });
    const bytes = fs.readFileSync(raw);
    let kept;
    let shape = "";
    if (format.startsWith("pcm_")) {
      const rate = Number(format.split("_")[1]);
      const monoSeconds = bytes.length / 2 / rate;
      const channels = Math.abs(monoSeconds - 2 * row.seconds) < Math.abs(monoSeconds - row.seconds) ? 2 : 1;
      const ratio = channelRatio(bytes);
      shape = `raw 16-bit PCM at ${rate} Hz, read as ${channels} channel${channels > 1 ? "s" : ""} (${f(monoSeconds / channels, 3)} s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio ${f(ratio, 2)} (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): ${ratioSays(ratio)}`;
      kept = path.join(P.source, `${id}.${label}${take}${noteTag}${takeTag}.wav`);
      fs.writeFileSync(kept, Buffer.concat([wavHeader(bytes.length, rate, channels), bytes]));
    } else {
      kept = path.join(P.source, `${id}.${label}${take}${noteTag}${takeTag}.${ext}`);
      fs.writeFileSync(kept, bytes);
      shape = `${format}, kept as it came`;
    }
    unkept = null;
    const charged = headerCost !== null && Number.isFinite(headerCost) ? headerCost : chargeUnknown ? planned : Math.max(0, drop);
    const how = headerCost !== null ? "the API's character-cost header" : chargeUnknown ? "the planned cost (the API reported no cost and the account could not be read: the charge is UNKNOWN)" : "the drop between the two account reads (the API reported no cost)";
    rows = closeRow(rows, planned_.index, { charged, accountRemaining: after.left, note: `charged by ${headerCost !== null ? "the API's header" : "the drop between the two reads"}; the account dropped ${drop}; kept ${path.basename(kept)}` });
    writeLedger(P.ledger, rows);
    if (!fs.existsSync(P.format) || !formatNow().measured) {
      fs.mkdirSync(path.dirname(P.format), { recursive: true });
      fs.writeFileSync(P.format, JSON.stringify({ soundFormat: format, measured: true, when: mtNow(), note: `The account (tier ${after.tier}) answered a sound call in ${format}.` }, null, 1) + "\n");
    }

    const d = decode(kept);
    const lines = pieceN ? checkPiece(d.mono, d.rate, row, E.checks) : checkSound(d.mono, d.rate, row, E.checks);
    if (d.channels > 1) {
      const runs = Math.max(...d.chans.map((c) => clipRuns(c, E.checks.clipRunSamples)));
      const i = lines.findIndex((l) => l.name === "no clipping");
      if (i >= 0) lines[i] = { name: "no clipping", pass: runs === 0, detail: `${runs} runs of ${E.checks.clipRunSamples} or more samples at full scale in the worse of ${d.channels} channels` };
    }
    const top = Math.max(...d.chans.map((c) => peak(c)));
    const loud = loudness(kept);
    const pieces = row.kind === "perf" ? cutPerf(d.mono, d.rate, E.checks) : [];
    const keptPart = pieceN ? keptOf(d.mono, d.rate, E.checks, row.eventKind) : null;
    const keptSamples = keptPart ? d.mono.subarray(Math.round(keptPart.start * d.rate), Math.round(keptPart.end * d.rate)) : null;
    const ek = pieceN ? eventKind(baseRow) : null;
    const pieceLines = pieceN
      ? [
          `- One event a call (Decision B19; \`kit/addenda/007\`, sections 3.3 to 3.6). The row's planned take is ${row.wholeSeconds} s; this call asks for ${row.seconds} s and one event${noteAsk ? ". The words are the row's own prompt as \`sound/sounds.json\` has it since kit/addenda/012, sent as written" : `: "${row.event}". The words are the row's own made to ask for one event; \`sound/sounds.json\` is not edited`}`,
          `- Kind of event: ${ek.kind} (${ek.why}; ${ek.by}). ${ek.kind === "one sound" ? "Where a call holds more than one stretch, the loudest whole stretch is kept" : "Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take"}`,
          keptPart ? `- The piece: starts ${f(keptPart.start, 3)} s, length ${f(keptPart.end - keptPart.start, 3)} s; the call held ${keptPart.held} whole stretch${keptPart.held === 1 ? "" : "es"}; loudness ${f(loudDb(keptSamples, d.rate), 1)} dB (the RMS of its loudest ${LOUD_WINDOW_SECONDS} s); brightness ${Math.round(brightHz(keptSamples, d.rate))} Hz (spectral centroid)` : "- The piece: the call holds no whole stretch",
        ]
      : [];
    // The pass marks of kit/addenda/012, section 3.2, on the piece as the ship step cuts it. They run beside the kit's own checks.
    const markLines = noteAsk ? marksOfPiece(id, d.mono, d.rate, keptPart, PIECE_CUT) : [];
    const noteLines = noteAsk
      ? [
          `- On a note from Brandon (\`${NOTE.addendum}\`, section 3.2, ${NOTE.call}): ${NOTE.reason}. The row's words are the addendum's: sounds like "${baseRow.sounds_like}"; must not be "${baseRow.must_not}"`,
          `- The prompt is the row's own, sent as written: ${promptSent.length} characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's`,
          `- The take's own level before any levelling: loudest sample ${f(db(top), 1)} dB, true peak ${f(loud.truePeak, 1)} dB, ${f(loud.lufs, 1)} LUFS${keptSamples ? `; the piece's loudest sample ${f(db(peak(keptSamples)), 1)} dB, its loudness ${f(loudDb(keptSamples, d.rate), 1)} dB` : ""}. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)`,
          "- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):",
          ...(markLines.length ? markLines.map((l) => `  - ${l.pass ? "PASS" : "MISS"}: ${l.name}: ${l.detail}`) : ["  - not measured: the call holds no whole stretch"]),
        ]
      : [];
    const allLines = [...lines, ...markLines];
    const passed = allLines.every((l) => l.pass);
    rows = noteChecks(rows, planned_.index, allLines);
    const perSecond = charged / d.seconds;
    const perAsked = charged / row.seconds;
    const overPeak = Number.isFinite(loud.truePeak) && loud.truePeak > config.mix.truePeakMaxDb;

    fs.mkdirSync(P.records, { recursive: true });
    const recordFile = path.join(P.records, `${id}.md`);
    const head = fs.existsSync(recordFile)
      ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n"
      : [`# ${id}`, "", `- Row: \`sound/sounds.json\`, \`${id}\` (group ${row.group}, order ${row.order}, kind ${row.kind}, ${row.seconds} s, takes ${row.takes}${row.keep ? `, keep ${row.keep}` : ""})`, `- Source: ${row.source}. When: ${row.when}`, `- Sounds like (the spec, not edited in the build): ${row.sounds_like}`, `- Must not: ${row.must_not}`, ""].join("\n");
    const section = [
      "",
      `## ${pieceN ? "Piece" : "Take"} ${take}${thirdEntry ? ", the third take" : remake ? ", the remake" : ""} (${mtNow()})`,
      "",
      `- Why this call: ${why}`,
      `- Tool and model: ElevenLabs sound effects, \`POST /v1/sound-generation\`, model \`${E.soundModel}\` sent as \`model_id\`${dry ? " (DRY RUN: no call was made)" : ""}`,
      `- Prompt as sent: "${promptSent}"${thirdEntry ? ` (the third take's own words, of pipeline/sound/lib/thirdword.mjs; the row's prompt in \`sound/sounds.json\` is unchanged. What differs from the buys before: ${thirdEntry.differs}. The terms: ${thirdEntry.terms})` : ownWords ? " (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)" : ""}`,
      ...(ownWords ? [`- Length of the prompt sent: ${promptSent.length} characters`] : []),
      `- Settings: duration_seconds ${row.seconds}, prompt_influence ${row.prompt_influence}, loop ${row.loop === true}, output_format ${format}`,
      `- Credits: planned ${planned}, charged ${charged} by ${how}; running total ${runningTotal(rows)} of ${E.cap}. The account read ${before.left} before and ${after.left} after (a drop of ${drop}). That is ${f(perAsked, 2)} credits a second asked for, ${f(perSecond, 2)} a second as measured; the stated price is ${E.statedPrices.soundCreditsPerSecond}`,
      `- Answer headers kept: ${Object.entries(res.headers).map(([k, v]) => `${k}: ${v}`).join("; ") || "none"}`,
      `- File kept: \`${rel(kept)}\` (${fs.statSync(kept).size} bytes, sha256 ${sha(kept).slice(0, 16)}); ${shape}`,
      `- Measured: ${f(d.seconds, 3)} s, ${d.rate} Hz, ${d.channels} channel${d.channels > 1 ? "s" : ""}; loudest sample ${f(db(top), 1)} dB; true peak ${f(loud.truePeak, 1)} dB; loudness ${f(loud.lufs, 1)} LUFS${overPeak ? `; over mix.truePeakMaxDb (${config.mix.truePeakMaxDb} dB), so it is turned down at no cost before it ships (not a failed take)` : ""}`,
      "- Checks that need no ears (`kit/12-SOUND.md`, section 6):",
      ...lines.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`),
      ...(pieces.length ? [`- Pieces (cut at silences of ${E.checks.perfGapMinSeconds} s or longer): ${pieces.map((p, i) => `${i + 1}: ${f(p.start, 2)} to ${f(p.end, 2)} s`).join("; ")}`] : []),
      ...pieceLines,
      ...noteLines,
      "- Blind description by a tool: not run",
      "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
      "",
    ].join("\n");
    fs.writeFileSync(recordFile, head + section);

    console.log(`Bought ${id}, ${why}. Charged ${charged} (${how}); planned ${planned}; the account dropped ${drop}.`);
    console.log(`  ${f(perAsked, 2)} credits a second asked for (stated: ${E.statedPrices.soundCreditsPerSecond}).${perAsked !== E.statedPrices.soundCreditsPerSecond ? " DIFFERENT FROM THE STATED PRICE: count the whole list again and tell the manager at once." : " The same as the stated price."}`);
    console.log(`  kept ${rel(kept)}: ${f(d.seconds, 3)} s, ${d.rate} Hz, ${d.channels} ch, peak ${f(db(top), 1)} dB, true peak ${f(loud.truePeak, 1)} dB, ${f(loud.lufs, 1)} LUFS`);
    for (const l of lines) console.log(`  ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
    for (const l of markLines) console.log(`  MARK ${l.pass ? "PASS" : "MISS"}: ${l.name}: ${l.detail}`);
    if (noteAsk) console.log(`  Addendum 012: ${noteCharged(rows)} credits charged so far of its ceiling of ${NOTE.ceiling}.`);
    console.log(`  record ${rel(recordFile)}; ledger ${rel(P.ledger)}: running total ${runningTotal(rows)} of ${E.cap}`);
    console.log(passed ? "Every machine check passed. Commit and push the ledger and the kept file before the next call." : thirdEntry ? `A machine check failed on the third take: nothing ships, the row stays not met by name, and nothing more is bought for it (${thirdEntry.rule}: no fourth buy). Commit and push the ledger and the kept file.` : noteAsk && flag("remake") ? "A check or a mark was missed by the remake too: both takes go to the lead with their numbers, and nothing more is bought for this piece. Commit and push." : 'A machine check failed: remake at once, once: --remake "<the check that failed>" (kit/12-SOUND.md, section 4). Commit and push first.');
    process.exit(passed ? 0 : 3);
  }
};

// ---- a conversation as one scene (kit/11-TALK.md, section 7) ----

const pieces = () => allPieces();
const voicePrice = (rows) => measuredPrice(rows, "voice") ?? E.statedPrices.voiceCreditsPerCharacter;

/** The service's own history item of a call (free to read): which model it says made the sound, and its charge. */
const historyOf = (requestId, sinceUnix, firstText) => {
  const { status, json } = getJson("/v1/history?page_size=20");
  if (status !== 200 || !json || !Array.isArray(json.history)) return { found: false, why: `the history could not be read (HTTP ${status})` };
  const pick = (h, by) => ({ found: true, by, history_item_id: h.history_item_id, request_id: h.request_id, model_id: h.model_id, source: h.source, settings: h.settings ?? null, item: h, charged: Number.isFinite(h.character_count_change_to - h.character_count_change_from) ? h.character_count_change_to - h.character_count_change_from : null });
  const byRequest = requestId ? json.history.find((h) => h.request_id === requestId) : null;
  if (byRequest) return pick(byRequest, "the request id");
  const recent = json.history.filter((h) => Number(h.date_unix) >= sinceUnix - 5 && ((typeof h.text === "string" && h.text.includes(firstText)) || (Array.isArray(h.dialogue) && h.dialogue.some((x) => x.text === firstText))));
  if (recent.length === 1) return pick(recent[0], "its time and its first text (the answer carried no request id that the history holds)");
  return { found: false, why: `the history's last ${json.history.length} items hold none for this call` };
};

/** Measures a kept scene, plans and checks its cuts, and writes one file a row with its timing data. No call is made. */
/** The name of the way a take is cut since kit/addenda/009, section 3 (M22): kept on the take's record, so a later check cuts it the same way. */
const CUT_BY_WORDS = "the sound, and the words heard (kit/addenda/009, section 3)";

/**
 * What the speech-to-text tool heard on a kept scene, with the times of its words (kit/addenda/009, sections 3 and 5).
 * Both models where the first does not hear every row's words; the hearing that finds more of the rows' words is used.
 * A scene heard before (same sha256, same model) is read from audio/records/words-heard.json and the tool is not needed.
 */
const sceneHeard = (kept, sceneRows, data) => {
  const { same } = sameWords();
  const rowsOf = sceneRows.map((r) => ({ id: r.id, spoken: r.kind === "line" ? r.spoken ?? "" : "" }));
  let best = null;
  for (const model of STT_MODELS) {
    let h;
    try {
      h = hearFiles([kept], model, data).get(kept);
    } catch (e) {
      fail(`${rel(kept)} has not been heard by ${model} and the speech-to-text tool is not set up here. Set it up (${STT_SETUP}) and run this again. ${String(e.message).slice(0, 200)}`, 3);
    }
    const place = rowsInScene(rowsOf, h.words, same);
    const found = place.reduce((t, x) => t + x.heard, 0);
    const whole = place.every((x) => x.heard === x.of);
    if (!best || found > best.found) best = { model, words: h.words, text: h.text, same, found, of: place.reduce((t, x) => t + x.of, 0), place };
    if (whole) break;
  }
  return best;
};

/** The remakes the manager answered for, with the words he added: pipeline/sound/remake-words.json. */
const remakeWords = () => {
  const file = path.join(root, "pipeline/sound/remake-words.json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { remakes: [] };
};

/**
 * The verdict of a row's remakes by the manager's measures (M28), read from what is on disk: the ledger's word on
 * the measured checks, where the sounds lie in the kept file, and the three descriptions in sounds-heard.json.
 */
const managerRemake = (id, ledger = readLedger(P.ledger)) => {
  const entry = remakeWords().remakes.find((e) => e.row === id);
  if (!entry) return null;
  const heardFile = path.join(P.records, "sounds-heard.json");
  const heard = fs.existsSync(heardFile) ? JSON.parse(fs.readFileSync(heardFile, "utf8")) : [];
  const names = (t) => /glass/i.test(t) && /(break|broke|shatter|smash|crash)/i.test(t);
  const takes = {};
  for (const take of entry.takes) {
    const name = `${id}.take${take}.remake.wav`;
    const file = path.join(P.source, name);
    const row = ledger.filter((r) => r.row_id === id && r.kind === "sound" && num(r.credits_charged) > 0 && new RegExp(`^remake of take ${take} of\\b`).test(r.note) && r.note.includes(`kept ${name}`)).pop();
    if (!row || !fs.existsSync(file)) continue;
    const d = decode(file);
    const where = whereSoundsLie(d.mono, d.rate, E.checks);
    const answers = (heard.find((h) => h.file === name)?.heard ?? []).filter((h) => !h.notRun).map((h) => h.heard);
    const naming = answers.filter(names).length;
    // The first take of the same number, by the same measures and with the tool's words (M30: the note names all the files).
    const firstName = `${id}.take${take}.wav`;
    let first = null;
    if (fs.existsSync(path.join(P.source, firstName))) {
      const fd = decode(path.join(P.source, firstName));
      const fa = (heard.find((h) => h.file === firstName)?.heard ?? []).filter((h) => !h.notRun).map((h) => h.heard);
      first = { file: firstName, where: whereSoundsLie(fd.mono, fd.rate, E.checks), answers: fa, naming: fa.filter(names).length };
    }
    takes[take] = { file: name, first, charged: num(row.credits_charged), where, answers, naming, ...judgeRemake({ machinePassed: checksSay(row.note) === "passed", where, naming, described: answers.length }, entry.judged) };
  }
  return { call: entry.call, entry, takes, ...whatShips(entry.takes, takes, entry.ships ?? null) };
};

/** The manager's written answers on single takes (kit/addenda/009, section 6): pipeline/sound/manager-answers.json. */
const managerAnswers = () => {
  const file = path.join(root, "pipeline/sound/manager-answers.json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).answers ?? [] : [];
};

// `joinRule`: the take's own record of the join rule it was cut by (M81: "M81" where a word's last release is kept
// with its word). A take with no such record is cut as it was cut before.
const measureScene = ({ key, stem, kept, answer, inputs, sceneRows, cutsDir = P.voiceCuts, byWords = false, joinRule = null }) => {
  const d = decode(kept);
  const heardData = byWords ? readHeard() : null;
  const heardBefore = byWords ? JSON.stringify(heardData) : "";
  const heard = byWords ? { ...sceneHeard(kept, sceneRows, heardData), keepRelease: joinRule === JOIN_KEEPS_RELEASE.decision } : null;
  const cuts = planCuts(sceneRows, inputs, answer, d.mono, d.rate, E.checks, undefined, heard);
  const lines = checkCuts(cuts, d.seconds, E.checks);
  const top = Math.max(...d.chans.map((c) => peak(c)));
  const runs = Math.max(...d.chans.map((c) => clipRuns(c, E.checks.clipRunSamples)));
  lines.unshift({ name: "not silent", pass: db(top) >= NOT_SILENT_MIN_DB, detail: `the scene's loudest peak is ${f(db(top), 1)} dB (not silent at or above ${NOT_SILENT_MIN_DB} dB; kit/addenda/007, M13)` });
  lines.unshift({ name: "no clipping", pass: runs === 0, detail: `${runs} runs of ${E.checks.clipRunSamples} or more samples at full scale` });
  const evidence = directionEvidence(cuts, config.talk.silentCharactersPerSecond);
  const aloud = evidence.filter((x) => x.verdict === "read aloud");
  const cannot = evidence.filter((x) => x.verdict === "cannot be told by timing");
  lines.push({ name: "no bracketed direction is spoken aloud, as far as timing can tell", pass: byWords || aloud.length === 0, detail: (byWords ? "A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; " : "") + `before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (${config.talk.silentCharactersPerSecond}): ${evidence.map((x) => `${x.id} ${f(x.soundBeforeFirstWord, 2)} s against ${f(x.ifReadAloud, 2)} s`).join("; ")}; read aloud by this measure: ${aloud.length ? aloud.map((x) => x.id).join(", ") : "none"}; cannot be told by timing (the line opens with a wordless sound): ${cannot.length ? cannot.map((x) => x.id).join(", ") : "none"}. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears` });
  const clipped = clippedRows(cuts);
  // kit/addenda/009, section 3: where the cuts are placed by the words heard, the service's letters fail no row.
  const failedRows = [...new Set(cuts.filter((c) => !c.sounding || !c.edgeStartQuiet || !c.edgeEndQuiet || (c.boundaryAfter && !c.boundaryAfter.silent) || c.strays > 0 || (!byWords && (clipped.includes(c.id) || c.sent.some((x) => x.kind === "w" && !Number.isFinite(x.s)) || aloud.some((x) => x.id === c.id)))).map((c) => c.id))];
  const passed = lines.every((l) => l.pass);
  const loud = loudness(kept);

  // One file a row, each cut in silence, with a 5 ms fade at each end (in the silence, so no word is touched).
  fs.mkdirSync(cutsDir, { recursive: true });
  const made = [];
  for (const c of cuts) {
    const out = path.join(cutsDir, `${c.id}.wav`);
    const len = Math.max(0.02, c.cut.end - c.cut.start);
    // -ss and -t stand BEFORE -i: the cut is then read from its own start and the fades count from 0 of the cut.
    // MEASURED Dec 2, 2026, 1:03 AM MT: with -ss after -i the fade-out counted in the scene's time, and every
    // row but a scene's first was written silent (6 of the first 9 cut files; a seventh, D1.80, in part).
    const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(c.cut.start), "-t", String(len), "-i", kept, "-af", `afade=t=in:st=0:d=0.005,afade=t=out:st=${Math.max(0, len - 0.005)}:d=0.005`, "-c:a", "pcm_s16le", out]);
    if (r.status !== 0) fail(`The cut of ${c.id} could not be written: ${String(r.stderr).slice(0, 200)}`, 3);
    // The file as written is read back: its loudest sample against the loudest of the same stretch of the scene.
    const back = decode(out);
    const a0 = Math.round(c.cut.start * d.rate);
    c.written = { seconds: back.seconds, peakDb: db(peak(back.mono)), scenePeakDb: db(peak(d.mono.subarray(a0, a0 + Math.round(len * d.rate)))) };
    const rel0 = (t) => (Number.isFinite(t) ? Math.round((t - c.cut.start) * 1000) / 1000 : null);
    const timing = {
      id: c.id,
      speaker: c.speaker,
      kind: c.kind,
      piece: key,
      ...(lineOf ? { of: lineOf, made: "one line alone" } : {}),
      take: stem,
      model: E.voiceModel,
      voice_id: c.voice_id,
      text_sent: c.text,
      scene: { file: rel(kept), start: Math.round(c.cut.start * 1000) / 1000, end: Math.round(c.cut.end * 1000) / 1000 },
      seconds: Math.round(len * 1000) / 1000,
      // Decision B68: the row after a wordless row says so, with the wordless row's name. `ship` reads it beside
      // the aligner's score for this row's first word (lib/joins.mjs).
      ...(joinBeforeOf(cuts, cuts.indexOf(c)) ? { joinBefore: joinBeforeOf(cuts, cuts.indexOf(c)) } : {}),
      words: c.words ? { start: rel0(c.words.start), end: rel0(c.words.end) } : null,
      characters: c.sent.filter((x) => x.kind === "w" || x.kind === " ").map((x) => ({ c: x.c, start: rel0(x.s), end: rel0(x.e) })),
      matched: c.matched,
      note: "Times are in seconds from the start of this file. Characters are the spoken ones and the spaces between them; bracketed directions and sounds are left out.",
    };
    fs.writeFileSync(path.join(cutsDir, `${c.id}.json`), JSON.stringify(timing, null, 1) + "\n");
    made.push({ c, out, len });
  }
  // Each file as it was written holds its cut: the same length, and its loudest sample within 1 dB of the scene's over the same stretch.
  // And no written file lies under the silence line of kit/12-SOUND.md, section 6, when its stretch of the scene does not (the lead, Dec 2, 2026, 1:04 AM MT).
  const silenceLine = db(top) - E.checks.silenceBelowPeakDb;
  const wrong = cuts.filter((c) => !c.written || Math.abs(c.written.seconds - Math.max(0.02, c.cut.end - c.cut.start)) > 0.002 || !(Math.abs(c.written.peakDb - c.written.scenePeakDb) <= 1) || (c.written.scenePeakDb > silenceLine && !(c.written.peakDb > silenceLine))).map((c) => c.id);
  lines.push({ name: "each file written holds its cut", pass: wrong.length === 0, detail: `${cuts.length - wrong.length} of ${cuts.length} files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (${f(silenceLine, 1)} dB: ${E.checks.silenceBelowPeakDb} dB under the scene's peak) where the scene is not (${cuts.map((c) => `${c.id} ${f(c.written?.peakDb, 1)} dB against ${f(c.written?.scenePeakDb, 1)} dB`).join("; ")}); files that do not: ${wrong.length ? wrong.join(", ") : "none"}` });
  for (const id of wrong) if (!failedRows.includes(id)) failedRows.push(id);
  // kit/addenda/009, section 5 (M24): each cut file is heard by itself, twice where the first hearing is not the row's own words.
  let words = null;
  if (byWords) {
    const real = path.resolve(cutsDir) === path.resolve(P.voiceCuts);
    // A dry run reads what was heard before and never writes the repo's record of it.
    const { rows } = hearCuts({ cutsDir, ids: cuts.map((c) => c.id), data: heardData, record: real && !dry });
    const list = cuts.map((c) => rows.get(c.id)).filter(Boolean);
    const faults = list.filter((r) => r.fault);
    const blind = cuts.flatMap((c, i) => (c.boundaryAfter?.withoutWords ? [c.id, cuts[i + 1].id] : []));
    const listen = list.filter((r) => !r.fault && (r.listenFirst || r.remake || blind.includes(r.id)));
    for (const id of blind) if (!listen.some((r) => r.id === id) && rows.get(id) && !rows.get(id).fault) listen.push(rows.get(id));
    const said = (r) => `${r.id}: the row "${r.spoken}"; ${r.first.model} heard "${r.first.heard}"${r.second ? `; ${r.second.model} heard "${r.second.heard}"` : ""} (${r.verdict})${blind.includes(r.id) ? "; a join of this row was placed without proof by words" : ""}`;
    lines.push({ name: "the words heard in each cut file are the row's own words (speech-to-text, two hearings)", pass: faults.length === 0, detail: `STATED by a tool (${STT_TOOL}; ${STT_MODELS.join(" then ")}); the scene's words were placed by ${heard.model}, which heard ${heard.found} of the rows' ${heard.of} words in order. ${list.filter((r) => r.pass === true).length} of ${list.length} cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: ${faults.length ? faults.map(said).join(" | ") : "none"}. Not failed, to listen to first: ${listen.length ? listen.map(said).join(" | ") : "none"}.` });
    for (const r of faults) if (!failedRows.includes(r.id)) failedRows.push(r.id);
    words = { model: heard.model, sceneText: heard.text, faults: faults.map((r) => r.id), listen: listen.map((r) => ({ id: r.id, why: said(r) })), remake: list.filter((r) => !r.fault && r.remake).map((r) => r.id), rows: list };
    if (!dry && JSON.stringify(heardData) !== heardBefore) writeHeard(heardData);
  }
  return { d, cuts, lines, top, failedRows, passed: lines.every((l) => l.pass), loud, made, words };
};

/** One row's cut, as the record writes it. */
const cutLine = ({ c, len }) => `  - ${c.id} (${c.speaker}): cut ${f(c.cut.start, 3)} to ${f(c.cut.end, 3)} (${f(len, 3)} s)${c.words ? `; words ${f(c.words.start, 3)} to ${f(c.words.end, 3)}` : "; no words (a wordless sound)"}${c.boundaryAfter ? `; then ${c.boundaryAfter.silent ? `a silence of ${f(c.boundaryAfter.silence, 3)} s, cut at ${f(c.boundaryAfter.t, 3)}` : `NO SILENCE, cut at the quietest slice, ${f(c.boundaryAfter.t, 3)}: that slice (${E.checks.levelWindowSeconds} s) is ${f(c.boundaryAfter.quietestDb, 1)} dB under the scene's peak (silence is ${E.checks.silenceBelowPeakDb} dB under it), and the gap between the two rows' words by the timing data is ${f(c.boundaryAfter.wordsGap, 3)} s`}` : ""}; file \`audio/voice/cuts/${c.id}.wav\``;

/**
 * The kept take a scene's (or a line's) cuts are made from. Decision B30 (the lead, Dec 2, 2026, 2:50 AM MT): where
 * the take and its remake both pass, the first take is kept and the remake is a take not kept. So: the first take
 * if the last word of its ledger row is a pass; else the remake if it has one; else the first take.
 */
// B3885 (3): what the row's last kept take was sent as, read from that take's kept answer (null where none is).
const sentBefore = (key, ledger) => {
  const last = ledger.filter((r) => r.row_id === key && r.kind === "voice" && /\bkept ([^\s;]+)\.wav/.test(r.note)).pop();
  const file = last ? path.join(P.voiceSource, `${/\bkept ([^\s;]+)\.wav/.exec(last.note)[1]}.json`) : null;
  return file && fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")).inputs?.[0]?.text ?? null) : null;
};
// The guard of B3885 (3) for a call asked with `--b3885 --change "<the one thing changed>"` (lib/rest.mjs).
const b3885Now = (ledger, unit, planned, inputs) => b3885Guard(ledger, unit, planned, { change: typeof flag("change") === "string" ? flag("change") : null, sent: inputs.length === 1 ? inputs[0].text : null, before: sentBefore(unit.key, ledger) });
// B4173: the rows bought alone by the rule, their order and their two strings (pipeline/sound/rest/first.json).
const aloneList = () => {
  const file = JSON.parse(fs.readFileSync(path.join(root, NOWORD9.file), "utf8"));
  const ids = file.aloneRule?.rows ?? [];
  return { rows: ids, byId: Object.fromEntries(ids.map((id) => [id, file.rows.find((r) => r.id === id)]).filter(([, r]) => r)) };
};
// The guard of B4173 for a call asked with `--b4173`, its take again with `--miss "<the check missed>"` (lib/rest.mjs).
const b4173Now = (ledger, unit, planned, inputs) => b4173Guard(ledger, unit, planned, { list: aloneList(), sent: inputs.length === 1 ? inputs[0].text : null, miss: typeof flag("miss") === "string" ? flag("miss") : null });
const guardNow = (ledger, unit, planned, inputs, rest) => (flag("b3885") === true ? b3885Now(ledger, unit, planned, inputs) : flag("b4173") === true ? b4173Now(ledger, unit, planned, inputs) : rest());
const stemToCut = (key, ledger = readLedger(P.ledger)) => {
  const has = (x) => fs.existsSync(path.join(P.voiceSource, `${x}.json`));
  // The takes a unit may have, the first first (lib/rest.mjs, REST_TAKES): the take, its remake, the one third take
  // of a row the lead names (REST9.thirdOnTheLeadsWord), and since B2638 a third, fourth and fifth of a unit.
  // B3885 (3): the one row of that ruling may have a sixth, seventh and eighth.
  // B4173: a row of that ruling's list that held four takes before may have a fifth and a sixth.
  return keptTake([...REST_TAKES, ...(key === REST9.b3885.unit || aloneList().rows.includes(key) ? B3885_TAKES : [])].map((t) => t.stem(key)).filter(has), ledger);
};

/** Cuts a kept scene again with no call: for when the cutting or a check was at fault and not the take. */
const recutScene = ({ key, sceneRows, inputs, reason }) => {
  const stem = stemToCut(key);
  if (!stem) fail(`${key} has no kept take to cut again.`);
  const takeFile = path.join(P.voiceSource, `${stem}.json`);
  const take = JSON.parse(fs.readFileSync(takeFile, "utf8"));
  const kept = [".wav", ".mp3"].map((e) => path.join(P.voiceSource, stem + e)).find((x) => fs.existsSync(x));
  if (!kept) fail(`${key}: the kept sound of ${stem} is missing. It is not cut again.`);
  if (JSON.stringify(take.inputs) !== JSON.stringify(inputs)) fail(`${key}: the texts of the kept take are not the texts of the script as it is now. It is not cut again.`);
  // The cuts as they stand, read before they are made again (addendum 004: the record gives the times before and after).
  const before = Object.fromEntries(
    sceneRows.map((r) => {
      try {
        return [r.id, JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${r.id}.json`), "utf8")).scene ?? null];
      } catch {
        return [r.id, null];
      }
    }),
  );
  // Since kit/addenda/009, section 3 (M22), a scene is cut by its sound and the words heard, and the take's record says so.
  const m = measureScene({ key, stem, kept, answer: take.answer, inputs, sceneRows, byWords: true, joinRule: take.joinRule ?? null });
  take.cutBy = CUT_BY_WORDS;
  take.wordsHeard = { tool: STT_TOOL, model: m.words.model, scene: m.words.sceneText, faults: m.words.faults, listenFirst: m.words.listen, remakeOfALineAlone: m.words.remake };
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const moved = m.made.filter(({ c }) => !before[c.id] || before[c.id].start !== r3(c.cut.start) || before[c.id].end !== r3(c.cut.end));
  const still = m.made.filter((x) => !moved.includes(x)).map(({ c }) => c.id);
  const movedLines = moved.map(({ c }) => `  - ${c.id}: ${before[c.id] ? `${f(before[c.id].start, 3)} to ${f(before[c.id].end, 3)}` : "no cut"} before; ${f(c.cut.start, 3)} to ${f(c.cut.end, 3)} now${c.words ? ` (its words run ${f(c.words.start, 3)} to ${f(c.words.end, 3)} by the timing data)` : ""}`);
  take.failedRows = m.failedRows;
  take.recuts = [...(take.recuts ?? []), { when: mtNow(), reason, moved: moved.map(({ c }) => ({ id: c.id, before: before[c.id], now: { start: r3(c.cut.start), end: r3(c.cut.end) } })) }];
  fs.writeFileSync(takeFile, JSON.stringify(take, null, 1) + "\n");
  const recordFile = path.join(P.records, `talk.${key}.md`);
  const section = [
    "",
    `## ${stem.endsWith(".remake") ? "Take 1, the remake" : "Take 1"}, cut again (${mtNow()})`,
    "",
    `- Why: ${reason}`,
    `- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: \`npm run sound -- scene --piece ${key} --recut "<why>"\``,
    `- Scene: \`${rel(kept)}\` (${fs.statSync(kept).size} bytes, sha256 ${sha(kept).slice(0, 16)}), ${f(m.d.seconds, 3)} s`,
    `- Rows cut again, with their times before and after (seconds in the scene; \`kit/addenda/004-voice-cuts.md\`): ${moved.length ? "" : "none"}`,
    ...movedLines,
    `- Rows whose cut did not move: ${still.length ? still.join(", ") : "none"}`,
    "- The cuts as they are now (seconds in the scene): ",
    ...m.made.map(cutLine),
    "- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):",
    ...m.lines.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`),
    `- Rows that failed a check: ${m.failedRows.length ? m.failedRows.join(", ") : "none"}`,
    `- How the cuts were placed: by the scene's measured silences, found by the words ${m.words.model} heard on the scene (\`kit/addenda/009\`, section 3, M22). The scene as heard (STATED by a tool): "${m.words.sceneText.trim()}"`,
    ...m.cuts.filter((c) => c.boundaryAfter).map((c) => `  - after ${c.id}: ${c.boundaryAfter.how}; ${c.boundaryAfter.silent ? `silence ${f(c.boundaryAfter.silenceAt.from, 3)} to ${f(c.boundaryAfter.silenceAt.to, 3)}` : "NO MEASURED SILENCE"}${c.boundaryAfter.withoutWords ? "; PLACED WITHOUT PROOF BY WORDS, both rows to listen to first" : ""}`),
    `- Wrong words by a speech-to-text check (\`kit/addenda/009\`, section 5, M24; ${STT_TOOL}; ${STT_MODELS.join(" then ")}; a tool's word, not a hearing): ${m.words.faults.length ? `a fault by both hearings: ${m.words.faults.join(", ")}` : "no fault"}; to listen to first: ${m.words.listen.length ? "" : "none"}`,
    ...m.words.listen.map((x) => `  - ${x.why}`),
    "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
    "",
  ].join("\n");
  fs.writeFileSync(recordFile, (fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n" : "") + section);
  {
    // The second cut's verdict goes on the take's own ledger row: the order reads the ledger.
    const rows = readLedger(P.ledger);
    let index = -1;
    rows.forEach((r, i) => {
      // The row of the take that was cut (its note names the kept file); a ledger before the names were kept: the last row.
      if (r.row_id === key && r.kind === "voice" && num(r.credits_charged) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note) && (r.note.includes(`kept ${stem}.wav`) || !/\bkept [^\s;]+\.wav/.test(r.note))) index = i;
    });
    if (index >= 0) {
      const failed = m.lines.filter((l) => !l.pass).map((l) => l.name);
      rows[index].note = `${rows[index].note}; cut again with no call (${mtNow()}): ${failed.length ? `check not passed: ${failed.join(" + ")}` : "checks passed"}`;
      writeLedger(P.ledger, rows);
    }
  }
  console.log(`Cut the kept scene ${stem} again. No call, no credits. Why: ${reason}`);
  for (const { c, len } of m.made) console.log(`  ${c.id} ${c.speaker}: ${f(c.cut.start, 3)} to ${f(c.cut.end, 3)} (${f(len, 3)} s)${c.boundaryAfter ? `, then ${c.boundaryAfter.silent ? `silence ${f(c.boundaryAfter.silence, 3)} s` : "NO SILENCE"}` : ""}`);
  for (const l of m.lines) console.log(`  ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
  console.log(`  rows cut again: ${moved.length ? "" : "none"}`);
  for (const l of movedLines) console.log(`  ${l}`);
  console.log(`  record ${rel(recordFile)}`);
  console.log(m.passed ? "Every machine check passed on the kept take." : "A machine check still fails on the kept take.");
  process.exit(m.passed ? 0 : 3);
};

/** The piece a line made alone belongs to, while the scene command works on that line (kit/addenda/004, section 5). */
let lineOf = null;
// Vince's laugh on Brandon's word of Dec 4, 2026 (the ninth owner's brief, Job 1): the call that is being worked on,
// and the two rows as that call sends them.
let laughCall = null;
let laughRows = null;
// A test's own file of calls is read only beside `--dry`, where no call is made.
const laughRoadsFile = () => (dry && typeof flag("roads") === "string" ? path.resolve(flag("roads")) : path.join(root, "pipeline/sound/laugh-roads.json"));
const laughCallOf = (n) => (fs.existsSync(laughRoadsFile()) ? JSON.parse(fs.readFileSync(laughRoadsFile(), "utf8")).calls ?? [] : []).find((c) => String(c.n) === String(n)) ?? null;
// The piece of the two rows bought on Brandon's note (kit/addenda/012, M56), while that call runs.
let noteOf = null;
/**
 * The laugh's call of two rows on Brandon's note (kit/addenda/012, M56), measured: the cuts go to a work folder, the
 * manager's pass marks run on the laugh's own cut as written, and only that cut is kept, and only if every check
 * and every mark passes. The other row's shipped cut is never touched.
 */
const measureNoteScene = ({ key, stem, kept, answer, inputs, sceneRows, joinRule = null }) => {
  const noteCuts = path.join(base, "out/work/sound/note-cuts", stem);
  const measured = measureScene({ key, stem, kept, answer, inputs, sceneRows, byWords: true, cutsDir: noteCuts, joinRule });
  const { lines } = measured;
  // The marks, on the laugh's own cut as it was just written; its own level before any levelling.
  const from = path.join(noteCuts, `${NOTE_VOICE.keep}.wav`);
  const cut = decode(from);
  const marks = marksLaugh(cut.mono, cut.rate);
  for (const m of marks) lines.push({ name: `mark, ${m.name}`, pass: m.pass, detail: m.detail });
  const passed = lines.every((l) => l.pass);
  const own = loudness(from);
  const shipped = path.join(P.voiceCuts, `${NOTE_VOICE.keep}.wav`);
  const laugh = { from, marks, seconds: cut.seconds, peakDb: db(peak(cut.mono)), lufs: own.lufs, kept: false, before: fs.existsSync(shipped) ? sha(shipped).slice(0, 16) : null };
  if (passed) {
    fs.mkdirSync(P.voiceCuts, { recursive: true });
    fs.copyFileSync(from, shipped);
    const timing = JSON.parse(fs.readFileSync(path.join(noteCuts, `${NOTE_VOICE.keep}.json`), "utf8"));
    fs.writeFileSync(path.join(P.voiceCuts, `${NOTE_VOICE.keep}.json`), JSON.stringify({ ...timing, piece: NOTE_VOICE.piece, onANote: `${NOTE.reason} (${NOTE_LAUGH.short}, ${NOTE_LAUGH.call}): made in one call with ${NOTE_VOICE.rows[0]}, whose cut was not kept` }, null, 1) + "\n");
    laugh.kept = true;
    laugh.after = sha(shipped).slice(0, 16);
  }
  return { ...measured, passed, laugh };
};
const laughLines = (laugh) => [
  `- What is kept of it: only the new cut of ${NOTE_VOICE.keep}, and only if every check and every mark passes. ${NOTE_VOICE.rows[0]} was sent as it stands so that the laugh follows its line in the scene's order; its new cut lies in a work folder and is not kept, and its shipped cut is not touched`,
  `- The new cut of ${NOTE_VOICE.keep} as it came, before any levelling (MEASURED): ${f(laugh.seconds, 3)} s, peak ${f(laugh.peakDb, 1)} dB, ${f(laugh.lufs, 1)} LUFS`,
  `- The manager's pass marks on that cut (MEASURED): ${laugh.marks.map((m) => `${m.pass ? "PASSED" : "MISSED"}: ${m.name}: ${m.detail}`).join("; ")}`,
  laugh.kept ? `- KEPT: \`audio/voice/cuts/${NOTE_VOICE.keep}.wav\` is the new cut (sha256 ${laugh.after}; it was ${laugh.before})` : `- NOT KEPT: a check or a mark was missed; \`audio/voice/cuts/${NOTE_VOICE.keep}.wav\` is as it was (sha256 ${laugh.before})`,
];
const laughSays = (laugh, rows) => {
  console.log(`  the new cut of ${NOTE_VOICE.keep} as it came: ${f(laugh.seconds, 3)} s, peak ${f(laugh.peakDb, 1)} dB, ${f(laugh.lufs, 1)} LUFS`);
  console.log(laugh.kept ? `  KEPT: audio/voice/cuts/${NOTE_VOICE.keep}.wav is the new cut (sha256 ${laugh.after}; it was ${laugh.before}). ${NOTE_VOICE.rows[0]} is untouched.` : `  NOT KEPT: audio/voice/cuts/${NOTE_VOICE.keep}.wav is as it was (sha256 ${laugh.before}).`);
  console.log(`  Addenda 012 and 013 together: ${noteCharged(rows)} credits charged so far of the ceiling of ${NOTE.ceiling}.`);
};
/**
 * `scene --piece peanut --note --measure`: no call. A take of the note that was bought and kept, and whose checks
 * are not in the ledger yet (the speech-to-text tool did not run when it came back), is measured here.
 */
const noteMeasure = ({ key, sceneRows, inputs }) => {
  let rows = readLedger(P.ledger);
  let index = -1;
  rows.forEach((r, i) => {
    if (r.row_id === key && r.kind === "voice" && isNoteRow(r) && /\bkept [^\s;]+\.wav/.test(r.note) && !/check not passed|checks passed/.test(r.note)) index = i;
  });
  if (index < 0) fail(`${key} has no kept take of the note that waits to be measured. Nothing was done.`, 7);
  const stem = /\bkept ([^\s;]+)\.wav/.exec(rows[index].note)[1];
  const kept = path.join(P.voiceSource, `${stem}.wav`);
  const takeFile = path.join(P.voiceSource, `${stem}.json`);
  if (!fs.existsSync(kept) || !fs.existsSync(takeFile)) fail(`${key}: the kept take ${stem} or its timing data is missing. Nothing was done.`, 7);
  const take = JSON.parse(fs.readFileSync(takeFile, "utf8"));
  if (JSON.stringify(take.inputs) !== JSON.stringify(inputs)) fail(`${key}: the texts of the kept take are not the texts of the script as it is now. Nothing was done.`, 7);
  if (!toolThere()) fail(`The speech-to-text tool is not set up on this machine. Set it up: ${STT_SETUP}. Nothing was done.`);
  const { d, cuts, lines, top, failedRows, passed, loud, made, words, laugh } = measureNoteScene({ key, stem, kept, answer: take.answer, inputs, sceneRows, joinRule: take.joinRule ?? null });
  rows = noteChecks(rows, index, lines);
  fs.writeFileSync(takeFile, JSON.stringify({ ...take, failedRows, cutBy: CUT_BY_WORDS, wordsHeard: { tool: STT_TOOL, model: words.model, scene: words.sceneText, faults: words.faults, listenFirst: words.listen, remakeOfALineAlone: words.remake } }, null, 1) + "\n");
  if (!dry && laugh.kept) spawnSync(process.execPath, [path.join(root, "pipeline/sound/hear.mjs"), "--cuts", "--piece", NOTE_VOICE.piece], { stdio: "ignore" });
  const row = rows[index];
  const recordFile = path.join(P.records, `talk.${NOTE_VOICE.piece}.md`);
  const head = fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n" : `# talk.${NOTE_VOICE.piece}\n`;
  const section = [
    "",
    `## On Brandon's note: ${stem.endsWith(`.${NOTE_LAUGH.take}`) ? `${NOTE_LAUGH.unit}, in one call (${NOTE_LAUGH.short}, ${NOTE_LAUGH.call})` : `the ${VOICE_UNIT} in one call${stem.endsWith(".remake") ? ", the remake" : ""}`} (bought ${row.time_mt}; measured ${mtNow()})`,
    "",
    `- Why this call: ${row.note.split(";")[0]}`,
    ...laughLines(laugh),
    "- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format " + take.output_format,
    `- Model: sent as \`model_id\` \`${take.model_sent}\`; ${(take.model_named ?? []).length ? `named ${take.model_named.map((n) => `\`${n.model}\` by ${n.where}`).join(" and ")} (MEASURED)` : "the answer names no model: STATED by the request"}`,
    "- Text as sent, one input a row:",
    ...sceneRows.map((r, i) => `  - ${r.id} (${r.speaker}, \`${inputs[i].voice_id}\`, ${r.kind}): "${inputs[i].text}"`),
    `- Credits: planned ${row.planned_credits}, charged ${row.credits_charged} (the ledger's row of ${row.time_mt}); running total ${runningTotal(rows)} of ${E.cap}`,
    `- Answer headers kept: ${Object.entries(take.headers ?? {}).map(([k, v]) => `${k}: ${v}`).join("; ") || "none"}`,
    `- Measured after the call, with no second call: the speech-to-text tool did not run as the take came back, so the kept take and its kept timing data were measured by \`npm run sound -- scene --piece ${NOTE_VOICE.piece} --note --measure\``,
    `- Scene kept: \`${rel(kept)}\` (${fs.statSync(kept).size} bytes, sha256 ${sha(kept).slice(0, 16)}). Timing data kept: \`${rel(takeFile)}\``,
    `- Measured: ${f(d.seconds, 3)} s, ${d.rate} Hz, ${d.channels} channel${d.channels > 1 ? "s" : ""}; loudest sample ${f(db(top), 1)} dB; true peak ${f(loud.truePeak, 1)} dB; loudness ${f(loud.lufs, 1)} LUFS`,
    "- The cuts (seconds in the scene): ",
    ...made.map(({ c, len }) => `  - ${c.id} ${c.speaker}: ${f(c.cut.start, 3)} to ${f(c.cut.end, 3)} (${f(len, 3)} s)${c.boundaryAfter ? `, then ${c.boundaryAfter.silent ? `silence ${f(c.boundaryAfter.silence, 3)} s` : "NO SILENCE"}` : ""}`),
    "- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6), and the marks:",
    ...lines.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`),
    `- Rows that failed a check: ${failedRows.length ? failedRows.join(", ") : "none"}`,
    `- The scene as heard (STATED by a tool, ${words.model}): "${words.sceneText.trim()}"`,
    ...words.listen.map((x) => `  - ${x.why}`),
    "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
    "",
  ].join("\n");
  fs.writeFileSync(recordFile, head + section);
  console.log(`Measured the kept take ${stem} of the note; no call was made.`);
  for (const { c, len } of made) console.log(`  ${c.id} ${c.speaker}: ${f(c.cut.start, 3)} to ${f(c.cut.end, 3)} (${f(len, 3)} s)`);
  for (const l of lines) console.log(`  ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
  laughSays(laugh, rows);
  console.log(`  record ${rel(recordFile)}; ledger ${rel(P.ledger)}`);
  console.log(passed ? "Every machine check and every mark passed. Commit and push the ledger and the kept files." : "A check or a mark was missed: the take is not kept, its numbers go to the lead, and nothing more is bought (no remake on the same string). Commit and push.");
  process.exit(passed ? 0 : 3);
};

/**
 * `scene --piece peanut --note --laugh <n> --measure`: no call. A take bought for Vince's laugh on Brandon's word of
 * Dec 4, 2026 (the ninth owner's brief, Job 1) is cut and read here. The two rows are cut into a work folder by the
 * scene's own rules (the laugh's cut starts after the first measured silence after C6.20's last word); where the
 * laugh was sent with words that are cut away, the laugh's cut ends at the last sound before the first of them; the
 * five marks are read on that cut alone; it is kept as C6.21's cut only if every mark passes.
 */
/** Mark 3's longest cut, in seconds (kit/notes/brief-sound-ninth-owner.md, Job 1; the number lives in marksLaugh too). */
const LAUGH_MAX_SECONDS = 4;
/**
 * A TRIAL TAKE OF VINCE'S LAUGH MADE ALONE, measured with no call (lib/laugh.mjs, LAUGH9.trials; the lead's mails
 * B846 (1), B874 (5) and B884 (3), Dec 5, 2026). The take is one row. Its cut is the scene's own cut of that row
 * (the take with its first and last silence taken off, as every row made alone is cut). It is read by the kit's
 * checks of a scene, the five marks of the laugh, the stop-start check (the kit's burst counter, lib/noword.mjs) and
 * both hearings (a word of the direction spoken aloud is mark 4). The cut, its timing record with the pulses, and
 * one record of everything measured are written under the trial's own folder in audio/trials/laugh9/ and NOWHERE
 * ELSE: nothing under audio/voice/cuts/ or public/audio/ is touched, whatever the checks say. The syllables' table
 * is a description and counts for nothing (B884 (1)). Nobody in the build can hear: nothing here says how it sounds.
 */
const laughTrialMeasure = ({ key, sceneRows, inputs, call, rows, index, kept, takeFile, take, stem, measuredBefore, againWhy }) => {
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const workDir = path.join(base, "out/work/sound/note-cuts", stem);
  const m = measureScene({ key, stem, kept, answer: take.answer, inputs, sceneRows, byWords: true, cutsDir: workDir, joinRule: take.joinRule ?? null });
  const c = m.cuts[0];
  const workWav = path.join(workDir, `${LAUGH9.row}.wav`);
  const { same, wordless } = sameWords();
  const heardData = readHeard();
  const heardBefore = JSON.stringify(heardData);
  const heardBy = STT_MODELS.map((model) => ({ model, text: hearFiles([workWav], model, heardData).get(workWav).text }));
  if (!dry && JSON.stringify(heardData) !== heardBefore) writeHeard(heardData);
  const words = laughWords(heardBy, { direction: sceneRows[0].tag ?? "", before: "", cutAway: "", same, syllables: wordless.syllables });
  const cut = decode(workWav);
  const loud = loudness(workWav);
  const three = marksLaugh(cut.mono, cut.rate);
  const level = laughLevel({ truePeakDb: loud.truePeak, lufs: loud.lufs, samplePeakDb: db(peak(cut.mono)), clipRuns: clipRuns(cut.mono, E.checks.clipRunSamples), seconds: cut.seconds }, { truePeakMaxDb: config.mix.truePeakMaxDb, notSilentMinDb: NOT_SILENT_MIN_DB });
  const marks = [{ n: 1, ...three[0] }, { n: 2, ...three[1] }, { n: 3, ...three[2] }, { n: 4, name: words.name, pass: words.pass, detail: words.detail }, { n: 5, name: level.name, pass: level.pass, detail: level.detail }];
  const bursts = burstsOf(cut.mono, cut.rate);
  const counted = [
    ...m.lines.map((l) => ({ name: `the scene's check, ${l.name}`, pass: l.pass, detail: l.detail })),
    ...marks.map((x) => ({ name: `mark ${x.n}, ${x.name}`, pass: x.pass, detail: x.detail })),
    { name: "the stop-start check (the kit's burst counter; the lead's mail B612 (2))", pass: !bursts.apart, detail: `${bursts.count} burst${bursts.count === 1 ? "" : "s"} of ${bursts.lengths.join(", ")} s with silences of ${bursts.gaps.join(", ") || "none"} s between them; ${bursts.apart ? `named by: ${(bursts.stopStart.by ?? []).join("; ")}` : "named by none of the four lines"}` },
  ];
  const passed = counted.every((l) => l.pass);
  const syllables = laughSyllables(cut.mono, cut.rate);
  const folder = path.join(base, LAUGH9.trials.folder(call.n));
  fs.mkdirSync(path.join(folder, "cuts"), { recursive: true });
  const outWav = path.join(folder, "cuts", `${LAUGH9.row}.wav`);
  fs.copyFileSync(workWav, outWav);
  const timing = JSON.parse(fs.readFileSync(path.join(workDir, `${LAUGH9.row}.json`), "utf8"));
  fs.writeFileSync(path.join(folder, "cuts", `${LAUGH9.row}.json`), JSON.stringify({ ...timing, piece: LAUGH9.piece, scene: { file: rel(kept), start: r3(c.cut.start), end: r3(c.cut.end ?? c.cut.start + cut.seconds) }, seconds: r3(cut.seconds), words: null, characters: [], ...pulsesFields(cut.mono, cut.rate), laughWrittenOut: { letters: call.spelled, note: "The laugh was sent written out in letters. It is the row's sound, not a word of the row: no letter of it is timed here and none is a caption part." }, onTheLeadsWord: `${LAUGH9.trials.rule}: call ${call.n}, the row made alone; a trial for Brandon's ear, not in the game`, note: "Times are in seconds from the start of this file. This cut holds no spoken character." }, null, 1) + "\n");
  const failed = counted.filter((l) => !l.pass).map((l) => l.name);
  rows = rows.map((r) => ({ ...r }));
  rows[index].note = `${rows[index].note}; ${measuredBefore ? `measured again with no call (${mtNow()}: ${againWhy}): ` : ""}${failed.length ? `check not passed: ${failed.join(" + ")}` : "checks passed"}; a trial kept under ${LAUGH9.trials.folder(call.n)}, not in the game`;
  writeLedger(P.ledger, rows);
  const row = rows[index];
  const record = {
    what: `Vince's laugh alone, a trial take made alone (call ${call.n}). For Brandon's ear (${LAUGH9.trials.rule}). NOT SHIPPED and not in the game. How it sounds is UNKNOWN until he has heard it; nothing here calls it a laugh.`,
    written: mtNow(), row: LAUGH9.row, call: call.n, sent: call.v4, why: call.why,
    model: { sent: take.model_sent, named: take.model_named ?? [], byTheHistoryItem: (take.model_named ?? []).some((n) => /history item/.test(n.where) && n.model === E.voiceModel) },
    credits: { planned: num(row.planned_credits), charged: num(row.credits_charged), ledgerRowOf: row.time_mt },
    take: rel(kept), takeSha256: sha(kept), takeSeconds: r3(m.d.seconds),
    cut: { file: rel(outWav), sha256: sha(outWav), start: r3(c.cut.start), seconds: r3(cut.seconds), samplePeakDb: Math.round(db(peak(cut.mono)) * 10) / 10, truePeakDb: loud.truePeak, lufs: loud.lufs },
    checks: counted.map((l) => ({ name: l.name, pass: l.pass, detail: l.detail })), checksPass: passed,
    wordsHeard: { tool: STT_TOOL, each: heardBy.map((h) => ({ model: h.model, heard: h.text })), scene: m.words.sceneText, note: "STATED by a tool, not a hearing" },
    bursts: { count: bursts.count, lengths: bursts.lengths, gaps: bursts.gaps, widest: bursts.widest, namedStopStart: bursts.apart, by: bursts.stopStart.by ?? [] },
    syllables,
    ...pulsesFields(cut.mono, cut.rate),
  };
  fs.writeFileSync(path.join(folder, "record.json"), JSON.stringify(record, null, 1) + "\n");
  fs.writeFileSync(takeFile, JSON.stringify({ ...take, failedRows: passed ? [] : [LAUGH9.row], cutBy: CUT_BY_WORDS, wordsHeard: { tool: STT_TOOL, model: m.words.model, scene: m.words.sceneText }, laughTrial: { folder: LAUGH9.trials.folder(call.n), passed, measured: mtNow() } }, null, 1) + "\n");
  console.log(`Measured call ${call.n} for Vince's laugh, a trial take made alone (${stem}); no call was made.`);
  console.log(`  model: sent ${take.model_sent}; named ${(take.model_named ?? []).map((n) => `${n.model} by ${n.where}`).join("; ") || "by nothing in the answer"}`);
  console.log(`  the take: ${f(m.d.seconds, 3)} s; the cut: ${f(cut.seconds, 3)} s from ${f(c.cut.start, 3)} s of the take; peak ${f(db(peak(cut.mono)), 1)} dB, true peak ${f(loud.truePeak, 1)} dB, ${f(loud.lufs, 1)} LUFS`);
  for (const h of heardBy) console.log(`  heard by ${h.model} (STATED by a tool): "${String(h.text).trim()}"`);
  for (const l of counted) console.log(`  ${l.pass ? "PASSED" : "MISSED"}: ${l.name}: ${String(l.detail).slice(0, 400)}`);
  console.log(`  syllables (a description, no gate): ${JSON.stringify(syllables).slice(0, 700)}`);
  console.log(`  KEPT AS A TRIAL: ${rel(outWav)} and ${rel(path.join(folder, "record.json"))}. audio/voice/cuts/${LAUGH9.row}.wav and public/audio/ are not touched.`);
  console.log(`  credits: planned ${row.planned_credits}, charged ${row.credits_charged}; this job ${laugh9Charged(rows)} of ${LAUGH9.ceiling}; running total ${runningTotal(rows)} of ${E.cap}`);
  process.exit(passed ? 0 : 3);
};

const laughMeasure = ({ key, sceneRows, inputs, call }) => {
  let rows = readLedger(P.ledger);
  const stem = LAUGH9.stem(call.n);
  const index = rows.findIndex((r) => r.row_id === key && r.kind === "voice" && isLaugh9Row(r) && r.note.includes(`kept ${stem}.wav`));
  if (index < 0) fail(`The ledger has no kept take of call ${call.n} for Vince's laugh (${stem}.wav). Nothing was done.`, 7);
  const measuredBefore = /check not passed|checks passed/.test(rows[index].note);
  const againWhy = flag("again");
  if (measuredBefore && (!againWhy || againWhy === true)) fail(`Call ${call.n} is measured already (the ledger's row says so). To measure it again with no call, say why: --again "<why>". Nothing was done.`, 7);
  const kept = path.join(P.voiceSource, `${stem}.wav`);
  const takeFile = path.join(P.voiceSource, `${stem}.json`);
  if (!fs.existsSync(kept) || !fs.existsSync(takeFile)) fail(`The kept take ${stem} or its timing data is missing. Nothing was done.`, 7);
  const take = JSON.parse(fs.readFileSync(takeFile, "utf8"));
  if (JSON.stringify(take.inputs) !== JSON.stringify(inputs)) fail(`The texts of the kept take ${stem} are not the texts of call ${call.n} in pipeline/sound/laugh-roads.json. Nothing was done.`, 7);
  if (!toolThere()) fail(`The speech-to-text tool is not set up on this machine. Set it up: ${STT_SETUP}. Nothing was done.`);
  if (isLaughTrial(call)) return laughTrialMeasure({ key, sceneRows, inputs, call, rows, index, kept, takeFile, take, stem, measuredBefore, againWhy });
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const workDir = path.join(base, "out/work/sound/note-cuts", stem);
  const m = measureScene({ key, stem, kept, answer: take.answer, inputs, sceneRows, byWords: true, cutsDir: workDir, joinRule: take.joinRule ?? null });
  const c = m.cuts[1];
  const join = m.cuts[0].boundaryAfter;
  const workWav = path.join(workDir, `${LAUGH9.row}.wav`);
  const work = decode(workWav);
  const { same, wordless } = sameWords();
  const heardData = readHeard();
  const heardBefore = JSON.stringify(heardData);
  const isWord = (w) => hearing({ spoken: "", heard: w, wordless: true, same, syllables: wordless.syllables }).got.length > 0;

  // Where the first of the words that are cut away starts, in seconds of the work cut: every estimate there is; the earliest is used.
  const estimates = [];
  if (call.cutAway) {
    const letter = c.sent.find((x) => x.kind === "w" && /[\p{L}\p{N}]/u.test(x.c) && Number.isFinite(x.s));
    if (letter) estimates.push({ by: "the service's letter time of the first spoken letter", t: r3(letter.s - c.cut.start) });
    if (c.words && Number.isFinite(c.words.start)) estimates.push({ by: "the start of the row's words as the scene's cutter placed them", t: r3(c.words.start - c.cut.start) });
    for (const model of STT_MODELS) {
      const h = hearFiles([workWav], model, heardData).get(workWav);
      const w = (h.words ?? []).find((x) => isWord(x.w));
      if (w) estimates.push({ by: `${model}'s time of the first word it hears in the work cut ("${w.w}")`, t: r3(w.start) });
    }
  }
  const firstWord = estimates.length ? Math.min(...estimates.map((e) => e.t)) : null;

  // The candidate ends: at the earliest estimate, then (tried only if a word is still heard) 0.1 s earlier, five times.
  const cands = [];
  if (firstWord === null) cands.push({ k: 0, end: work.seconds, fade: 0, inSilence: true, whole: true, how: call.cutAway ? "the whole work cut: no word of the words to cut away has a time by the service or by either hearing" : call.spelled ? "the whole work cut: the laugh was sent written out in letters and no word follows it" : "the whole work cut: the row was sent with no word" });
  else
    for (let k = 0; k <= 5; k++) {
      const e = laughEnd(work.mono, work.rate, firstWord - 0.1 * k);
      if (e.end > 0.05 && !cands.some((x) => Math.abs(x.end - e.end) < 0.005)) cands.push({ k, before: r3(firstWord - 0.1 * k), ...e });
    }
  // A laugh sent with no word after it, whose whole cut is longer than the mark allows: the ends that lie in the
  // measured silences inside the laugh (the silences mark 2 reads: between two runs of sound), each at the middle of
  // its silence. One of them is used only if the whole cut misses the length and nothing else (see `chosen` below).
  // Written Dec 5, 2026, AFTER calls 2 and 3 were measured, and said so in the record and the report.
  if (firstWord === null && work.seconds > LAUGH_MAX_SECONDS) {
    const runs = laughRuns(work.mono, work.rate);
    const peakAll = peak(work.mono);
    for (let i = 0; i + 1 < runs.length; i++) {
      const from = runs[i].end;
      const to = runs[i + 1].start;
      const end = (from + to) / 2;
      const at = Math.floor(end * work.rate);
      const here = db(rms(work.mono.subarray(Math.max(0, at - Math.round(0.005 * work.rate)), at + Math.round(0.005 * work.rate)))) - db(peakAll);
      cands.push({ k: i + 1, end, fade: 0.005, inSilence: true, bout: true, leftOut: r3(runs[runs.length - 1].end - to), how: `in the measured silence of ${f(to - from)} s (${f(from)} to ${f(to)} s of the work cut) inside the laugh, at its middle, where the level is ${f(here, 1)} dB against the cut's loudest sample; the ${f(runs[runs.length - 1].end - to)} s of the take's laughing that follow that silence are left out, because the whole cut (${f(work.seconds, 3)} s) is longer than the ${LAUGH_MAX_SECONDS} s of mark 3` });
    }
  }
  for (const x of cands) {
    x.file = path.join(workDir, `${LAUGH9.row}.laugh.${x.k}.wav`);
    if (x.whole) fs.copyFileSync(workWav, x.file);
    else {
      const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-t", String(x.end), "-i", workWav, "-af", `afade=t=out:st=${Math.max(0, x.end - x.fade)}:d=${x.fade}`, "-c:a", "pcm_s16le", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", x.file]);
      if (r.status !== 0) fail(`The laugh's cut could not be written: ${String(r.stderr).slice(0, 200)}`, 3);
    }
  }
  const heardBy = STT_MODELS.map((model) => ({ model, files: hearFiles(cands.map((x) => x.file), model, heardData) }));
  if (!dry && JSON.stringify(heardData) !== heardBefore) writeHeard(heardData);
  for (const x of cands) x.words = laughWords(heardBy.map((h) => ({ model: h.model, text: h.files.get(x.file).text })), { direction: sceneRows[1].tag ?? "", before: sceneRows[0].spoken ?? "", cutAway: call.cutAway ?? "", same, syllables: wordless.syllables });
  const readCut = (x) => {
    const cut = decode(x.file);
    const loud = loudness(x.file);
    const three = marksLaugh(cut.mono, cut.rate);
    const level = laughLevel({ truePeakDb: loud.truePeak, lufs: loud.lufs, samplePeakDb: db(peak(cut.mono)), clipRuns: clipRuns(cut.mono, E.checks.clipRunSamples), seconds: cut.seconds }, { truePeakMaxDb: config.mix.truePeakMaxDb, notSilentMinDb: NOT_SILENT_MIN_DB });
    const marks = [
      { n: 1, ...three[0] },
      { n: 2, ...three[1] },
      { n: 3, ...three[2] },
      { n: 4, name: x.words.name, pass: x.words.pass, detail: x.words.detail },
      { n: 5, name: level.name, pass: level.pass, detail: level.detail },
    ];
    return { cut, loud, marks };
  };
  for (const x of cands) if (x.whole || x.bout) x.read = readCut(x);
  // Which cut: with words to cut away, the latest end at which no word is heard. With none, the whole work cut; and
  // where the whole cut misses the length by being too long and misses no other mark, the shortest cut that ends in
  // a measured silence inside the laugh and passes all five marks (the shortest, because the laughs Brandon passed
  // are 1.1 to 2.3 s long and the script's row asks for a laugh of "three beats").
  const whole = cands.find((x) => x.whole);
  const wholeMisses = whole ? whole.read.marks.filter((x) => !x.pass).map((x) => x.n) : [];
  const tooLongOnly = Boolean(whole) && wholeMisses.length === 1 && wholeMisses[0] === 3 && whole.read.cut.seconds > LAUGH_MAX_SECONDS;
  const chosen = whole ? (tooLongOnly ? cands.find((x) => x.bout && x.read.marks.every((y) => y.pass)) ?? whole : whole) : cands.find((x) => x.words.pass) ?? cands[0];
  const { cut, loud, marks } = chosen.read ?? readCut(chosen);
  const asWhole = whole && chosen !== whole ? { seconds: r3(whole.read.cut.seconds), runs: laughRuns(whole.read.cut.mono, whole.read.cut.rate).map((r) => [Math.round(r.start * 100) / 100, Math.round(r.end * 100) / 100]), marks: whole.read.marks.map((x) => ({ n: x.n, name: x.name, pass: x.pass, value: x.value ?? null, detail: x.detail })), file: rel(whole.file), sha256: sha(whole.file).slice(0, 16) } : null;
  // What is counted of the scene's own checks: the three that are about the laugh's cut as it ships. The others are
  // about the work cuts with the words still in them, which do not ship; they are written down and fail nothing.
  const sceneLine = (name) => m.lines.find((l) => l.name === name);
  const counted = [
    sceneLine("no clipping"),
    sceneLine("not silent"),
    { name: "the laugh's cut starts after a measured silence after the last word of the row before", pass: Boolean(join?.silent), detail: join ? `${join.how}; ${join.silent ? `silence ${f(join.silenceAt.from, 3)} to ${f(join.silenceAt.to, 3)} s of the scene (${f(join.silence, 3)} s), cut at ${f(join.t, 3)} s` : "NO MEASURED SILENCE"}${join.withoutWords ? "; PLACED WITHOUT PROOF BY WORDS" : ""}` : "the scene has no join" },
    ...marks.map((x) => ({ name: `mark ${x.n}, ${x.name}`, pass: x.pass, detail: x.detail })),
  ].filter(Boolean);
  const notCounted = m.lines.filter((l) => !["no clipping", "not silent"].includes(l.name));
  const passed = counted.every((l) => l.pass);

  const shipped = path.join(P.voiceCuts, `${LAUGH9.row}.wav`);
  const before = fs.existsSync(shipped) ? sha(shipped).slice(0, 16) : null;
  const sceneEnd = r3(c.cut.start + chosen.end);
  const readings = {
    call: call.n, road: call.road, sent: call.v4, cutAway: call.cutAway ?? null, measured: mtNow(), passed,
    cut: { sceneStart: r3(c.cut.start), sceneEnd, seconds: r3(cut.seconds), ends: chosen.how, firstWordEstimates: estimates, firstWordUsed: firstWord, triedEnds: cands.map((x) => ({ end: r3(x.end), wordsPass: x.words.pass, heard: x.words.each.map((e) => `${e.model}: "${e.heard}"`) })) },
    runs: laughRuns(cut.mono, cut.rate).map((r) => [Math.round(r.start * 100) / 100, Math.round(r.end * 100) / 100]),
    marks: marks.map((x) => ({ n: x.n, name: x.name, pass: x.pass, value: x.value ?? null, detail: x.detail })),
    level: { truePeakDb: loud.truePeak, lufs: loud.lufs, samplePeakDb: Math.round(db(peak(cut.mono)) * 10) / 10 },
    scene: counted.slice(0, 3).map((l) => ({ name: l.name, pass: l.pass })),
    file: rel(chosen.file), sha256: sha(chosen.file).slice(0, 16),
    ...(asWhole ? { asWholeCut: { note: "The same take read on its whole work cut, as the rule written before the call cut it. The cut above ends in a measured silence inside the laugh instead, by a rule written after this take was first measured.", ...asWhole } } : {}),
  };
  let keptNow = false;
  if (passed) {
    fs.mkdirSync(P.voiceCuts, { recursive: true });
    fs.copyFileSync(chosen.file, shipped);
    const timing = JSON.parse(fs.readFileSync(path.join(workDir, `${LAUGH9.row}.json`), "utf8"));
    const record = {
      ...timing,
      piece: LAUGH9.piece,
      scene: { file: rel(kept), start: r3(c.cut.start), end: sceneEnd },
      seconds: r3(cut.seconds),
      // kit/addenda/013, section 3.5, point 2: the timing record carries no word, so no mouth shape and no caption part hangs on a letter time.
      words: null,
      characters: [],
      // The lead's mail B511 (Dec 5, 2026): a row with no word carries the laugh's pulses, measured from the cut, for the face.
      ...pulsesFields(cut.mono, cut.rate),
      ...(call.cutAway ? { wordsCutAway: { words: call.cutAway, firstWordAt: firstWord, estimates, cutEnds: r3(chosen.end), how: chosen.how, note: "The row was sent with these words after the laugh so that the laugh runs into speech. They are cut away and never ship: this file ends at the last sound before the first of them. Times are seconds from the start of this file." } } : {}),
      ...(call.spelled && !call.cutAway ? { laughWrittenOut: { letters: call.spelled, note: "The laugh was sent written out in letters. It is the row's sound, not a word of the row: no letter of it is timed here and none is a caption part." } } : {}),
      ...(chosen.bout ? { laughEndsInside: { cutEnds: r3(chosen.end), how: chosen.how, secondsLeftOut: chosen.leftOut, note: "The take's laughing goes on after this file ends. The file ends in a measured silence inside the laugh. Times are seconds from the start of this file." } } : {}),
      onBrandonsWord: `${LAUGH9.reason}: call ${call.n} of ${LAUGH9.maxCalls}, road ${call.road}; made in one call with ${LAUGH9.before}, whose cut was not kept`,
      note: "Times are in seconds from the start of this file. This cut is a laugh with no word in it: it has no spoken character.",
    };
    fs.writeFileSync(path.join(P.voiceCuts, `${LAUGH9.row}.json`), JSON.stringify(record, null, 1) + "\n");
    keptNow = true;
  }
  const failed = counted.filter((l) => !l.pass).map((l) => l.name);
  rows = rows.map((r) => ({ ...r }));
  rows[index].note = `${rows[index].note}; ${measuredBefore ? `measured again with no call (${mtNow()}: ${againWhy}): ` : ""}${failed.length ? `check not passed: ${failed.join(" + ")}` : "checks passed"}`;
  writeLedger(P.ledger, rows);
  fs.writeFileSync(takeFile, JSON.stringify({ ...take, failedRows: passed ? [] : [LAUGH9.row], cutBy: CUT_BY_WORDS, wordsHeard: { tool: STT_TOOL, model: m.words.model, scene: m.words.sceneText }, laughReadings: readings }, null, 1) + "\n");
  if (!dry && keptNow) spawnSync(process.execPath, [path.join(root, "pipeline/sound/hear.mjs"), "--cuts", "--piece", LAUGH9.piece], { stdio: "ignore" });

  const row = rows[index];
  const recordFile = path.join(P.records, `talk.${LAUGH9.piece}.md`);
  const head = fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n" : `# talk.${LAUGH9.piece}\n`;
  const section = [
    "",
    `## Vince's laugh on Brandon's word of Dec 4, 2026: call ${call.n} of ${LAUGH9.maxCalls}, road ${call.road} (bought ${row.time_mt}; measured ${mtNow()}${measuredBefore ? `, again: ${againWhy}` : ""})`,
    "",
    `- Why this call (written and committed before it, \`pipeline/sound/laugh-roads.json\`): ${call.why}`,
    "- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format " + take.output_format,
    `- Model: sent as \`model_id\` \`${take.model_sent}\`; ${(take.model_named ?? []).length ? `named ${take.model_named.map((n) => `\`${n.model}\` by ${n.where}`).join(" and ")} (MEASURED)` : "the answer names no model: STATED by the request"}`,
    "- Text as sent, one input a row:",
    ...sceneRows.map((r, i) => `  - ${r.id} (${r.speaker}, \`${inputs[i].voice_id}\`): "${inputs[i].text}"`),
    ...(call.cutAway ? [`- The words of ${LAUGH9.row} that are cut away and never ship: "${call.cutAway}"`] : []),
    `- Credits: planned ${row.planned_credits}, charged ${row.credits_charged} (the ledger's row of ${row.time_mt}); this job ${laugh9Charged(rows)} of its ceiling of ${LAUGH9.ceiling}; running total ${runningTotal(rows)} of ${E.cap}`,
    `- Scene kept: \`${rel(kept)}\` (${fs.statSync(kept).size} bytes, sha256 ${sha(kept).slice(0, 16)}), ${f(m.d.seconds, 3)} s; loudest sample ${f(db(m.top), 1)} dB; true peak ${f(m.loud.truePeak, 1)} dB; ${f(m.loud.lufs, 1)} LUFS (MEASURED). Timing data kept: \`${rel(takeFile)}\``,
    `- The scene as heard (STATED by a tool, ${m.words.model}): "${m.words.sceneText.trim()}"`,
    `- The laugh's cut (MEASURED): ${f(c.cut.start, 3)} to ${f(sceneEnd, 3)} s of the scene, ${f(cut.seconds, 3)} s. It starts ${join?.silent ? `after the measured silence of ${f(join.silenceAt.from, 3)} to ${f(join.silenceAt.to, 3)} s that follows ${LAUGH9.before}'s last word` : "where no silence was measured"}. It ends ${chosen.how}`,
    ...(estimates.length ? [`- Where the first word that is cut away starts, in seconds of the work cut (the earliest is used: ${f(firstWord, 3)} s): ${estimates.map((e) => `${f(e.t, 3)} s by ${e.by}`).join("; ")}`] : []),
    ...(asWhole ? [`- The same take on its WHOLE work cut, as the rule written before the call cut it (${f(asWhole.seconds, 3)} s; runs ${asWhole.runs.map((r) => `${f(r[0])} to ${f(r[1])} s`).join(", ")}): ${asWhole.marks.map((x) => `mark ${x.n} ${x.pass ? "PASSED" : "MISSED"}`).join(", ")}. ${asWhole.marks.filter((x) => !x.pass).map((x) => `Mark ${x.n}: ${x.detail}`).join(" ")}. The cut above ends in a measured silence inside the laugh by a rule written AFTER this take was first measured (pipeline/sound/sound.mjs, laughMeasure): it is used only where the whole cut is longer than mark 3 allows and misses no other mark, and it is the shortest such cut that passes all five`] : []),
    ...(cands.length > 1 ? [`- Ends tried, each heard by both hearings (${call.cutAway ? "the latest end at which no word is heard is the one used" : "the whole cut first, then each measured silence inside the laugh"}): ${cands.map((x) => `${f(x.end, 3)} s: ${x.words.pass ? "no word" : "a word"} (${x.words.each.map((e) => `${e.model} "${e.heard}"`).join(", ")})`).join("; ")}`] : []),
    `- Its runs of sound (MEASURED; slices of 10 ms within 25 dB of the cut's loudest slice, each slice by its mean level, dips under 0.15 s joined): ${readings.runs.map((r) => `${f(r[0])} to ${f(r[1])} s`).join(", ") || "none"}`,
    "- The five marks, read on that cut alone, and the scene's checks that are about it:",
    ...counted.map((l) => `  - ${l.pass ? "PASSED" : "MISSED"}: ${l.name}: ${l.detail}`),
    "- Written down and counted for nothing here, because they are about the two work cuts with the words still in them, which do not ship:",
    ...notCounted.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`),
    keptNow ? `- KEPT: \`audio/voice/cuts/${LAUGH9.row}.wav\` is this cut (sha256 ${sha(shipped).slice(0, 16)}; it was ${before}). ${LAUGH9.before}'s cut is not touched. The words cut away are in no file that ships` : `- NOT KEPT: a mark was missed; \`audio/voice/cuts/${LAUGH9.row}.wav\` is as it was (sha256 ${before}). The take and its cut stay under \`audio/voice/source/\` and the work folder`,
    "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
    "",
  ].join("\n");
  fs.writeFileSync(recordFile, head + section);
  console.log(`Measured call ${call.n} of ${LAUGH9.maxCalls} for Vince's laugh (${stem}); no call was made.`);
  console.log(`  the scene as heard (${m.words.model}): "${m.words.sceneText.trim()}"`);
  console.log(`  the laugh's cut: ${f(c.cut.start, 3)} to ${f(sceneEnd, 3)} s of the scene (${f(cut.seconds, 3)} s); it ends ${chosen.how}`);
  for (const e of estimates) console.log(`    first word at ${f(e.t, 3)} s of the work cut by ${e.by}`);
  for (const x of cands) console.log(`    end tried ${f(x.end, 3)} s: ${x.words.pass ? "no word" : "a word"}${x.read ? `; marks ${x.read.marks.map((y) => `${y.n} ${y.pass ? "passed" : "MISSED"}`).join(", ")}` : ""} (${x.words.each.map((e) => `${e.model} "${String(e.heard).slice(0, 60)}"`).join(", ")})`);
  if (asWhole) console.log(`  THE WHOLE WORK CUT (${f(asWhole.seconds, 3)} s), as the rule written before the call cut it: ${asWhole.marks.map((x) => `mark ${x.n} ${x.pass ? "passed" : "MISSED"}`).join(", ")}. The cut read below ends in a measured silence inside the laugh, by a rule written after this take was first measured.`);
  console.log(`  runs: ${readings.runs.map((r) => `${f(r[0])}-${f(r[1])}`).join(", ")}`);
  for (const l of counted) console.log(`  ${l.pass ? "PASSED" : "MISSED"}: ${l.name}: ${l.detail}`);
  for (const l of notCounted) console.log(`  (not counted) ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail.slice(0, 300)}`);
  console.log(keptNow ? `  KEPT: audio/voice/cuts/${LAUGH9.row}.wav is this cut (sha256 ${sha(shipped).slice(0, 16)}; it was ${before}).` : `  NOT KEPT: audio/voice/cuts/${LAUGH9.row}.wav is as it was (sha256 ${before}).`);
  console.log(`  this job: ${laugh9Charged(rows)} credits of ${LAUGH9.ceiling}; record ${rel(recordFile)}; ledger ${rel(P.ledger)}`);
  console.log(passed ? "Every mark passed: ship --piece peanut, gate, commit and push. No further call is made for this laugh." : "A mark was missed: the take is kept beside the others, not shipped. Commit and push before the next call.");
  process.exit(passed ? 0 : 3);
};

/**
 * `scene --rest <unit> --measure`: no call. A take of the lines without a voice (the ninth owner's brief, Job 3)
 * that was bought and kept, and whose checks are not in the ledger yet, is measured here: heard, cut by its sound
 * and the words heard (kit/addenda/009, sections 3 and 5), each cut file heard by itself. The cuts are written to a
 * work folder; only the rows that had no voice are kept under audio/voice/cuts/, and only if every check passed
 * (a scene whose checks did not pass ships nothing). A row of the scene that has its voice is never touched.
 */
const restMeasure = ({ key, unit, sceneRows, inputs }) => {
  let rows = readLedger(P.ledger);
  let index = -1;
  rows.forEach((r, i) => {
    if (r.row_id === key && r.kind === "voice" && isRest9Row(r) && /\bkept [^\s;]+\.wav/.test(r.note) && !/check not passed|checks passed/.test(r.note)) index = i;
  });
  // The lead's mail B612 (3): three first takes that missed the old 0.3 s number are measured again by the four
  // lines of B612 (2), with no call. Only those three, only with --again, only while the old check is the last word.
  const again = flag("again") === true;
  if (again) {
    if (!MEASURED_AGAIN.keys.includes(key)) fail(`${key} is not a row the lead's mail names to be measured again (${MEASURED_AGAIN.keys.join(", ")}). Nothing was done.`, 7);
    rows.forEach((r, i) => {
      if (r.row_id === key && r.kind === "voice" && isRest9Row(r) && /\bkept [^\s;]+\.wav/.test(r.note) && r.note.lastIndexOf("check not passed") > r.note.lastIndexOf("checks passed") && !r.note.includes(MEASURED_AGAIN.says)) index = i;
    });
    if (index >= 0) { rows = rows.map((r) => ({ ...r })); rows[index].note = `${rows[index].note}; ${MEASURED_AGAIN.says}`; }
  }
  // The lead's mail B778 (4): a first take measured once more, with no call, after a pair was added to the config's
  // short list of the same words said. Only the rows that mail names, only with --recheck, only once.
  if (flag("recheck") === true) {
    const recheckSays = REST9.recheck.saysOf?.[key] ?? REST9.recheck.says;
    if (!REST9.recheck.keys.includes(key)) fail(`${key} is not a row the lead's mail names to be measured again (${REST9.recheck.keys.join(", ")}; ${REST9.recheck.rule}). Nothing was done.`, 7);
    rows.forEach((r, i) => {
      if (r.row_id === key && r.kind === "voice" && isRest9Row(r) && /\bkept [^\s;]+\.wav/.test(r.note) && r.note.lastIndexOf("check not passed") > r.note.lastIndexOf("checks passed") && !r.note.includes(recheckSays)) index = i;
    });
    if (index >= 0) { rows = rows.map((r) => ({ ...r })); rows[index].note = `${rows[index].note}; ${recheckSays}`; }
  }
  // kit/addenda/009, section 5, and the lead's mail B777 (1): the first take of a line alone whose one remake was not
  // kept ships, named to listen to first. Only with --first-ships, with no call; every other check must pass.
  const firstShipsAsk = flag("first-ships") === true;
  if (firstShipsAsk) {
    const fs_ = firstShips(rows, key);
    if (!fs_.ok || unit.how !== "line") fail(`${fs_.ok ? `${key} is not a line made alone.` : fs_.why} Nothing was done.`, 7);
    index = fs_.index;
    rows = rows.map((r) => ({ ...r }));
    rows[index].note = `${rows[index].note}; ${FIRST_SHIPS9.says}`;
  }
  if (index < 0) fail(`${key} has no kept take of the lines without a voice that waits to be measured. Nothing was done.`, 7);
  const stem = /\bkept ([^\s;]+)\.wav/.exec(rows[index].note)[1];
  const kept = path.join(P.voiceSource, `${stem}.wav`);
  const takeFile = path.join(P.voiceSource, `${stem}.json`);
  if (!fs.existsSync(kept) || !fs.existsSync(takeFile)) fail(`${key}: the kept take ${stem} or its timing data is missing. Nothing was done.`, 7);
  const take = JSON.parse(fs.readFileSync(takeFile, "utf8"));
  if (JSON.stringify(take.inputs) !== JSON.stringify(inputs)) fail(`${key}: the texts of the kept take are not the texts of the script as it is now. Nothing was done.`, 7);
  // No call is made here; a dry run reads what was heard before, as the buy path does.
  const noTool = !toolThere() && !dry;
  if (noTool) fail(`The speech-to-text tool is not set up on this machine. Set it up: ${STT_SETUP}. Nothing was done.`);
  const work = path.join(base, "out/work/sound/rest-cuts", stem);
  fs.rmSync(work, { recursive: true, force: true });
  lineOf = unit.how === "line" ? REST9.of : null;
  const { d, cuts, lines, top, failedRows, loud, made, words } = measureScene({ key, stem, kept, answer: take.answer, inputs, sceneRows, byWords: true, cutsDir: work, joinRule: take.joinRule ?? null });
  lineOf = null;
  // kit/addenda/009, section 5 (M24): a line voiced alone that both hearings hear with the same other word has its
  // one remake. In this job that is the line's one second take, after the whole first pass; until then the take is
  // a take that missed a check, and its cut is not kept.
  if (unit.how === "line" && firstShipsAsk) lines.push({ name: `the first take of a line alone whose one remake was not kept ships, named to listen to first (${FIRST_SHIPS9.rule})`, pass: true, detail: `STATED by a tool (${STT_TOOL}; ${STT_MODELS.join(" then ")}), not a hearing: ${words.remake.length ? `both hearings hear the same other word in ${words.remake.join(", ")}: ${words.listen.filter((x) => words.remake.includes(x.id)).map((x) => x.why).join(" | ")}` : "no line of this take is heard so at this measuring"}. Not marked failed and not silent; UNKNOWN to the build which word is said` });
  else if (unit.how === "line") lines.push({ name: FIRST_SHIPS9.check, pass: words.remake.length === 0, detail: `STATED by a tool (${STT_TOOL}; ${STT_MODELS.join(" then ")}), not a hearing: ${words.remake.length ? `both hearings hear the same other word in ${words.remake.join(", ")}: ${words.listen.filter((x) => words.remake.includes(x.id)).map((x) => x.why).join(" | ")}` : "no line of this take is heard so"}` });
  // The lead's ruling B559 (3): a one-word take that holds its word more than once counts as missed, whatever the
  // two hearings say. Measured on the take's own sound. `halves.mjs --line <row>` may then cut it with no call, if
  // a stretch of it holds every measure (B544 (3)); if none does, the row waits for its one second take.
  // The lead's mail B591: a row with no word, made alone. Its bursts are counted on its cut, printed beside the
  // same numbers of Vince's old cut and of versions A, B and C; a take the four lines of B612 (2) name stop-start
  // (short sounds with long pauses, as the old one) is said so and is not kept without a second take.
  const noWord = unit.how === "line" && sceneRows[0].kind !== "line";
  let bursts = null;
  if (noWord) {
    const cut = decode(path.join(work, `${sceneRows[0].id}.wav`));
    bursts = burstsOf(cut.mono, cut.rate);
    lines.push(burstsLine(bursts, cut.seconds));
    // The lead's mail B4173 (5): a hum is a kind of its own and is read by the rule of its kind beside the bursts.
    const humRow = aloneList().byId[sceneRows[0].id];
    if (humRow?.sound === HUM9.kind) {
      const rec = words?.rows.find((r) => r.id === sceneRows[0].id);
      lines.push(humLine({ notes: humNotes(cut.mono, cut.rate), bursts, words: [...(rec?.first?.got ?? []), ...(rec?.second?.got ?? [])], seconds: cut.seconds, rowSeconds: humRow.seconds ?? null }));
    }
  }
  if (unit.how === "line" && !noWord && !(sceneRows[0].sound_lead || sceneRows[0].sound_mid?.length)) {
    const said = oneWordTwice(d.mono, d.rate, sceneRows[0].spoken ?? sceneRows[0].text ?? "");
    if (said.applies) lines.push({ name: ONE_WORD_ONCE, pass: !said.twice, detail: said.twice ? `MEASURED: the take holds ${said.soundBefore} s and ${said.soundAfter} s of sound with a silence of ${said.silence} s between: its one word more than once, or another sound beside it. Missed, whatever the two hearings say (${B559.rule}, point 3)` : `MEASURED: ${said.silence ? `the longest silence between two sounds is ${said.silence} s, with ${said.soundBefore} s of sound before it and ${said.soundAfter} s after: less than ${B559.wordSoundSeconds} s on one side is no second saying of the word` : `no silence of ${HALVES.minBetweenSeconds} s or longer between two sounds`} (${B559.rule}, point 3)` });
  }
  // A row with no word inside a scene (a cue, or a sound row among lines): the four lines of B612 (2) read its cut
  // as they read a row made alone. Named: that row's cut is not kept and it is not bought again in this pass (B597);
  // the scene's other rows are not touched and the scene fails nothing by it.
  const keepAsked = (take.rest?.keep ?? unit.keep).filter((id) => sceneRows.some((r) => r.id === id));
  const sceneWordless = unit.how === "line" ? [] : sceneRows.filter((r) => r.kind !== "line" && keepAsked.includes(r.id)).map((r) => {
    const cut = decode(path.join(work, `${r.id}.wav`));
    return { id: r.id, seconds: cut.seconds, bursts: burstsOf(cut.mono, cut.rate) };
  });
  const inScene = sceneKeep(keepAsked, sceneWordless);
  if (sceneWordless.length) lines.push({ name: `a row with no word inside a scene is not stop-start (${SCENE_NOWORD9.rule}): A FLAG for that row alone, it fails no other row of the scene`, pass: true, detail: `MEASURED on each cut: ${sceneWordless.map((w) => { const n = inScene.named.find((x) => x.id === w.id); return `${w.id} (${f(w.seconds, 2)} s) ${burstsWords(w.bursts)}: ${n ? `NAMED by ${n.stopStart.why.join("; ")}: its cut is NOT KEPT and the row is not bought again in this pass` : "not named, kept"}`; }).join(". ")}. A first sort and not a judgement of how a take sounds. UNKNOWN how any sounds` });
  const passed = lines.every((l) => l.pass);
  rows = noteChecks(rows, index, lines);
  if (passed && inScene.named.length) {
    rows = rows.map((r) => ({ ...r }));
    rows[index].note = `${rows[index].note}; a row with no word named stop-start in the scene, its cut not kept, not bought again in this pass (${SCENE_NOWORD9.rule}): ${inScene.named.map((n) => `${n.id} by ${n.stopStart.by.join(", ")}`).join("; ")}`;
    writeLedger(P.ledger, rows);
  }
  const row = rows[index];
  const keep = inScene.keep;
  const namedIds = inScene.named.map((n) => n.id);
  const notKept = sceneRows.map((r) => r.id).filter((id) => !keep.includes(id) && !namedIds.includes(id));
  const keptCuts = [];
  if (passed) {
    fs.mkdirSync(P.voiceCuts, { recursive: true });
    for (const id of keep) {
      fs.copyFileSync(path.join(work, `${id}.wav`), path.join(P.voiceCuts, `${id}.wav`));
      fs.copyFileSync(path.join(work, `${id}.json`), path.join(P.voiceCuts, `${id}.json`));
      // A row with no word made alone carries its bursts, and its pulses for the face (B511's field, B582 (2)).
      if (noWord) {
        const cut = decode(path.join(P.voiceCuts, `${id}.wav`));
        const record = JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${id}.json`), "utf8"));
        fs.writeFileSync(path.join(P.voiceCuts, `${id}.json`), JSON.stringify({ ...record, noWord: { rule: NOWORD9.rule, stopStart: STOPSTART9.rule, bursts, seconds: cut.seconds, listenFirst: noWordReasons(bursts, cut.seconds)[0] }, ...pulsesFields(cut.mono, cut.rate) }, null, 1) + "\n");
      }
      // The listen-first list reads these two off the cut's record (pipeline/sound/listenfirst.mjs).
      if (firstShipsAsk || take.settings_sent || (flag("recheck") === true && REST9.recheck.saysOf?.[key])) {
        const record = JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${id}.json`), "utf8"));
        const heard = words.listen.filter((x) => x.id === id).map((x) => x.why).join(" | ");
        fs.writeFileSync(path.join(P.voiceCuts, `${id}.json`), JSON.stringify({ ...record, ...(firstShipsAsk ? { firstTakeShips: { rule: FIRST_SHIPS9.rule, heard } } : {}), ...(flag("recheck") === true && REST9.recheck.saysOf?.[key] ? { measuredAgain: { rule: REST9.recheck.rule, says: REST9.recheck.saysOf[key], heard: (() => { const first = path.join(P.voiceSource, `${stem.replace(/\.remake$/, "")}.json`); const one = fs.existsSync(first) ? JSON.parse(fs.readFileSync(first, "utf8")).wordsHeard?.scene ?? null : null; const now = words.sceneText?.trim?.() ?? take.wordsHeard?.scene ?? "UNKNOWN"; return /\.remake$/.test(stem) ? `take 1 was heard as "${one ?? "UNKNOWN"}"; this take, the second, is heard as "${now}"` : `this take, the first and the only one bought, is heard as "${now}"`; })(), take: /\.remake$/.test(stem) ? 2 : 1 } } : {}), ...(take.settings_sent ? { madeWith: { rule: REST9.secondNow.rule, settings: take.settings_sent, readBack: take.settingsReadBack?.historyItemSettings ?? null, same: take.settingsReadBack?.same ?? null } } : {}) }, null, 1) + "\n");
      }
      // A row with no word kept from inside a scene carries its bursts too, for the listen-first list.
      const within = sceneWordless.find((w) => w.id === id);
      if (within) {
        const record = JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${id}.json`), "utf8"));
        fs.writeFileSync(path.join(P.voiceCuts, `${id}.json`), JSON.stringify({ ...record, noWord: { rule: SCENE_NOWORD9.rule, stopStart: STOPSTART9.rule, inScene: true, bursts: within.bursts, seconds: within.seconds, listenFirst: noWordReasons(within.bursts, within.seconds, { inScene: true })[0] } }, null, 1) + "\n");
      }
      keptCuts.push({ id, sha256: sha(path.join(P.voiceCuts, `${id}.wav`)).slice(0, 16) });
    }
    // The rows not kept so are listed for the plan (a scene left with only such rows is held) and for the reports.
    if (inScene.named.length) {
      const listFile = path.join(base, SCENE_NOWORD9.file);
      const list = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, "utf8")) : { note: `Rows with no word that came inside a scene of the lines without a voice and that the stop-start check named: the cut is not kept and the row is not bought again in this pass (${SCENE_NOWORD9.rule}). Written by \`scene --rest <unit> --measure\`; read by restplan.mjs. MEASURED; UNKNOWN how any sounds.`, rows: [] };
      for (const n of inScene.named) {
        const w = sceneWordless.find((x) => x.id === n.id);
        list.rows = list.rows.filter((x) => x.id !== n.id);
        list.rows.push({ id: n.id, unit: key, take: stem, sentAs: inputs[sceneRows.findIndex((r) => r.id === n.id)].text, seconds: w.seconds, lengths: n.bursts.lengths, gaps: n.bursts.gaps, by: n.stopStart.by, why: n.stopStart.why, measured: mtNow(), cutInWorkFolder: rel(path.join(work, `${n.id}.wav`)) });
      }
      fs.mkdirSync(path.dirname(listFile), { recursive: true });
      fs.writeFileSync(listFile, JSON.stringify(list, null, 1) + "\n");
    }
  }
  fs.writeFileSync(takeFile, JSON.stringify({ ...take, failedRows, cutBy: CUT_BY_WORDS, wordsHeard: { tool: STT_TOOL, model: words.model, scene: words.sceneText, faults: words.faults, listenFirst: words.listen, remakeOfALineAlone: words.remake }, rest: { ...(take.rest ?? {}), measured: mtNow(), passed, keptCuts: keptCuts.map((x) => x.id), cutsNotKept: notKept } }, null, 1) + "\n");
  // The list of what was heard is written again from the record, for the cuts that were kept.
  if (!dry && keptCuts.length) spawnSync(process.execPath, [path.join(root, "pipeline/sound/hear.mjs"), "--cuts", "--piece", key], { stdio: "ignore" });
  fs.mkdirSync(P.records, { recursive: true });
  const recordFile = path.join(P.records, `talk.${key}.md`);
  const head = fs.existsSync(recordFile)
    ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n"
    : [`# talk.${key}: ${unit.how === "line" ? `the row ${key}, made alone` : `the exchange ${unit.moment}, one scene`} (the lines without a voice)`, "", `- Unit: \`${key}\` of \`pipeline/sound/restplan.mjs\` (${REST9.reason}): ${sceneRows.length} row${sceneRows.length > 1 ? "s" : ""} (${sceneRows.map((r) => r.id).join(", ")}), ${sceneCharacters(inputs)} characters${unit.how === "line" ? ", voiced alone (`kit/addenda/004`, section 5)" : ", voiced as one scene (`kit/11-TALK.md`, section 7)"}`, `- Voices: ${[...new Set(sceneRows.map((r) => r.speaker))].map((s) => `${s} \`${E.voices[s].id}\` (${E.voices[s].name})`).join("; ")}`, ""].join("\n");
  const r = take.rest ?? {};
  const section = [
    "",
    `## ${stem.endsWith(".eighth") ? "Take 1, the eighth take" : stem.endsWith(".seventh") ? "Take 1, the seventh take" : stem.endsWith(".sixth") ? "Take 1, the sixth take" : stem.endsWith(".fifth") ? "Take 1, the fifth take" : stem.endsWith(".fourth") ? "Take 1, the fourth take" : stem.endsWith(".third") ? "Take 1, the third take" : stem.endsWith(".remake") ? "Take 1, the second take" : "Take 1"} (bought ${row.time_mt}; measured ${mtNow()})`,
    "",
    `- Why this call: ${row.note.split(";")[0]}`,
    `- Its place in the order when it was bought: ${Number.isFinite(r.place) ? f(r.place, 4) : "not recorded"} plays in a night for each credit, by its most played row ${r.mostPlayed ?? "not recorded"} (\`pipeline/sound/rest/voice-plays-by-line.json\`, the mean of the three kinds of night)`,
    `- Tool: ElevenLabs Text to Dialogue with timestamps, \`POST /v1/text-to-dialogue/with-timestamps\`${dry ? " (DRY RUN: no call was made)" : ""}; settings: ${take.settings_sent ? `${JSON.stringify(take.settings_sent)} sent with this call and with no other (${REST9.secondNow.rule}); read back off the service's history item of the call: ${take.settingsReadBack?.historyItemSettings ? `${JSON.stringify(take.settingsReadBack.historyItemSettings)}, ${take.settingsReadBack.same ? "the setting sent (MEASURED)" : "NOT the setting sent (MEASURED)"}` : "the item holds no settings, UNKNOWN whether the setting was used"}` : "none sent (the service's own)"}, output_format ${take.output_format}`,
    `- Model: ${r.modelLine ?? `sent as \`model_id\` \`${take.model_sent}\``}`,
    "- Text as sent, one input a row:",
    ...sceneRows.map((x, i) => `  - ${x.id} (${x.speaker}, \`${inputs[i].voice_id}\`, ${x.kind}): "${inputs[i].text}"`),
    `- Credits: planned ${row.planned_credits}, charged ${row.credits_charged}${r.chargedBy ? ` by ${r.chargedBy}` : ""} (the ledger's row of ${row.time_mt}); running total ${runningTotal(rows)} of ${E.cap}; this job ${rest9Charged(rows)} of ${REST9.ceiling}.${Number.isFinite(r.accountBefore) ? ` The account read ${r.accountBefore} before and ${r.accountAfter} after (a drop of ${r.drop}).` : ""}`,
    `- Answer headers kept: ${Object.entries(take.headers ?? {}).map(([k, v]) => `${k}: ${v}`).join("; ") || "none"}`,
    `- Scene kept: \`${rel(kept)}\` (${fs.statSync(kept).size} bytes, sha256 ${sha(kept).slice(0, 16)})${r.shape ? `; ${r.shape}` : ""}. Timing data kept: \`${rel(takeFile)}\``,
    `- Measured: ${f(d.seconds, 3)} s, ${d.rate} Hz, ${d.channels} channel${d.channels > 1 ? "s" : ""}; loudest sample ${f(db(top), 1)} dB; true peak ${f(loud.truePeak, 1)} dB; loudness ${f(loud.lufs, 1)} LUFS`,
    `- Rows matched to the timing data by ${cuts[0].how}; each row's characters: ${[...new Set(cuts.map((c) => c.matched))].join("; ")}`,
    "- The cuts (seconds in the scene): ",
    ...made.map(cutLine),
    "- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):",
    ...lines.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`),
    `- Rows that failed a check: ${failedRows.length ? failedRows.join(", ") : "none"}`,
    passed
      ? `- KEPT under \`audio/voice/cuts/\` (16-bit WAV at the scene's own rate, a 5 ms fade at both ends placed in the silence): ${keptCuts.map((x) => `${x.id} (sha256 ${x.sha256})`).join(", ")}${notKept.length ? `. NOT KEPT, each has its voice already and was sent only so that the men answer each other; its cut of this take lies in a work folder and its own file is not touched: ${notKept.join(", ")}` : ""}${namedIds.length ? `. NOT KEPT, a row with no word that the stop-start check named (${SCENE_NOWORD9.rule}); it stays without a file and is not bought again in this pass: ${namedIds.join(", ")}` : ""}`
      : "- NOT KEPT: a check was missed, so no cut of this take is put under `audio/voice/cuts/` and none ships. One second take at most, once, after the whole first pass (the brief, Job 3)",
    `- How the cuts were placed: by the scene's measured silences, found by the words ${words.model} heard on the scene (\`kit/addenda/009\`, section 3, M22), with no hand${take.joinRule ? `; the join before a wordless sound by the rule ${take.joinRule}` : ""}. The scene as heard (STATED by a tool): "${words.sceneText.trim()}"`,
    ...cuts.filter((c) => c.boundaryAfter).map((c) => `  - after ${c.id}: ${c.boundaryAfter.how}; ${c.boundaryAfter.silent ? `silence ${f(c.boundaryAfter.silenceAt.from, 3)} to ${f(c.boundaryAfter.silenceAt.to, 3)}` : "NO MEASURED SILENCE"}${c.boundaryAfter.withoutWords ? "; PLACED WITHOUT PROOF BY WORDS, both rows to listen to first" : ""}`),
    `- Wrong words by a speech-to-text check (\`kit/addenda/009\`, section 5, M24; ${STT_TOOL}; ${STT_MODELS.join(" then ")}; a tool's word, not a hearing): ${words.faults.length ? `a fault by both hearings: ${words.faults.join(", ")}` : "no fault"}; a line voiced alone that both hearings hear with the same other word: ${words.remake.length ? words.remake.join(", ") : "none"}; to listen to first: ${words.listen.length ? "" : "none"}`,
    ...words.listen.map((x) => `  - ${x.why}`),
    "- The timing that ships: checked against each file's own sound when the row is shipped (`kit/addenda/009`, section 4; `audio/records/TIMING.md`)",
    "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
    "",
  ].join("\n");
  fs.writeFileSync(recordFile, head + section);
  console.log(`Measured the kept take ${stem} of the unit ${key}, with no call. Charged ${row.credits_charged}; planned ${row.planned_credits}.`);
  console.log(`  kept ${rel(kept)}: ${f(d.seconds, 3)} s, ${d.rate} Hz, ${d.channels} ch, peak ${f(db(top), 1)} dB, true peak ${f(loud.truePeak, 1)} dB, ${f(loud.lufs, 1)} LUFS`);
  for (const { c, len } of made) console.log(`  ${c.id} ${c.speaker}: ${f(c.cut.start, 3)} to ${f(c.cut.end, 3)} (${f(len, 3)} s)${c.boundaryAfter ? `, then ${c.boundaryAfter.silent ? `silence ${f(c.boundaryAfter.silence, 3)} s` : "NO SILENCE"}` : ""}`);
  for (const l of lines) console.log(`  ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
  console.log(`  heard by speech-to-text (STATED by a tool, kit/addenda/009, section 5): ${words.faults.length ? `a fault by both hearings: ${words.faults.join(", ")}` : "no fault by both hearings"}; a line alone both hear with the same other word: ${words.remake.join(", ") || "none"}; to listen to first: ${words.listen.map((x) => x.id).join(", ") || "none"}`);
  console.log(`  record ${rel(recordFile)}; ledger ${rel(P.ledger)}: running total ${runningTotal(rows)} of ${E.cap}; this job ${rest9Charged(rows)} of ${REST9.ceiling}`);
  console.log(passed ? `Every machine check passed. Kept: ${keptCuts.map((x) => x.id).join(" ")}. Next: node pipeline/sound/sound.mjs ship --piece ${key}` : "A machine check was missed: no cut of this take is kept and none ships. Its one second take comes only after the whole first pass. Commit and push.");
  process.exit(passed ? 0 : 3);
};

const cmdScene = () => {
  if (!flag("recut") && !((flag("note") || flag("rest")) && (flag("measure") || flag("plan")))) {
    requireSpendingApproval();
    needWrapper();
  }
  let key = flag("piece");
  let all = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8"));
  // The ninth owner's brief, Job 3: `--rest <unit>` buys one unit of the lines without a voice (lib/rest.mjs): a
  // line alone by its row's id, or one exchange as a scene by `rest.<moment>`. The unit is not a piece of the review
  // set; its rows and its place in the order come from pipeline/sound/restplan.mjs, read again at every call.
  const restAsk = flag("rest");
  // The lead's mail B2655 (1): the units with a row held out of the game's list at ship for its words AND a hearing
  // that wrote a word other than the row's; read from the list's `notShipped` and the hearings' record, no call.
  const heldOutUnits = (units) => {
    const file = path.join(root, "public/audio/manifest.json");
    const notShipped = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")).notShipped ?? []) : [];
    const heard = readHeard().rows ?? {};
    return (units ?? []).filter((x) => heldWithOtherWord(x.ids ?? [], notShipped, heard).length).map((x) => x.key);
  };
  let restUnit = null;
  let restUnits_ = null;
  let piece;
  if (restAsk) {
    if (restAsk === true || key || flag("line") || flag("note") || flag("recut") || flag("remake")) fail("--rest <unit> stands alone: the unit's key, and one of --plan, --measure, --second \"<the check missed>\" or --retry \"<what failed>\". Nothing was bought.", 7);
    // Beside --dry only (no call is made there): the dry folder's own ledger, and the ids a test reads as having no
    // voice, so that a unit already bought is played again from its kept answer.
    const restNow_ = restNow(dry ? { ledgerFile: P.ledger, unvoiced: typeof flag("dry-unvoiced") === "string" ? flag("dry-unvoiced").split(",").filter(Boolean) : [] } : flag("recheck") === true && flag("measure") && REST9.recheck.keys.includes(restAsk) ? { unvoiced: [restAsk] } : {}); // B801 (1): a row whose first take ships is read as a unit once more, only to measure its kept second take again with no call
    restUnits_ = restNow_.units;
    // The rows with no word that the lead ordered first (B582 (1), B591) are read with the words they are sent as
    // (pipeline/sound/rest/first.json); the script's file is not touched.
    all = restNow_.lines;
    // The lead's mails B953 (2) and B979 (3): one third take of F1.26, with other words in its bracket. With
    // --third "<why>" the row is read with those words: on paper, at the call and at the measuring of that take.
    if (flag("third") !== null) {
      if (typeof flag("third") !== "string") fail('A third take needs its reason: --third "<what is asked otherwise>". Nothing was bought.', 7);
      const words = REST9.thirdOnTheLeadsWord.sentAs[restAsk];
      if (!words) fail(`${restAsk} is not a row the lead gave a third take (${REST9.thirdOnTheLeadsWord.keys.join(", ")}; ${REST9.thirdOnTheLeadsWord.rule}). Nothing was bought.`, 7);
      all = all.map((l) => (l.id === restAsk ? { ...l, sentAs: words } : l));
    }
    // The lead's mail B4173 (2): "Your seven first strings stand as the strings to send, the second strings as the
    // takes again." With --b4173 the row is read with its first string; with --miss "<the check missed>" beside it,
    // with its second; at the measuring, with the string its kept take not yet measured was sent as.
    if (flag("b4173") !== null) {
      const A = aloneList();
      const row = A.byId[restAsk];
      if (flag("b4173") !== true || !row) fail(`${restAsk} is not a row bought alone by the rule (${A.rows.join(", ")}; ${REST9.b4173.rule}). Nothing was bought.`, 7);
      if (flag("miss") === true) fail('A take again of B4173 needs its reason: --miss "<the check missed>". Nothing was bought.', 7);
      const open = flag("measure") ? sentBefore(restAsk, readLedger(P.ledger)) : null;
      // B4638 (3): after the row's two, a call with --miss sends the next string of the lead's word on the row.
      const onWord = Array.isArray(row.onTheLeadsWord?.strings) ? row.onTheLeadsWord.strings : [];
      const words = flag("measure") ? ([row.sentAs, row.again, ...onWord].includes(open) ? open : row.sentAs) : b4173String(readLedger(P.ledger), restAsk, row, typeof flag("miss") === "string");
      all = all.map((l) => (l.id === restAsk ? { ...l, sentAs: words } : l));
    }
    restUnit = restUnits_.find((u) => u.key === restAsk);
    if (!restUnit) fail(`No unit "${restAsk}" among the lines without a voice as they stand now (pipeline/sound/restplan.mjs). Nothing was bought.`, 7);
    key = restUnit.key;
    const sent = sceneInputs(restUnit.ids.map((id) => all.find((l) => l.id === id)), E.voices);
    piece = { key, name: restUnit.how === "line" ? `the row ${key}, made alone (the lines without a voice)` : `the exchange ${restUnit.moment}, one scene (the lines without a voice)`, ids: [...restUnit.ids], characters: sceneCharacters(sent) - restUnit.ids.filter((id) => all.find((l) => l.id === id).kind !== "line").length * wordlessFiller.length };
    if (restUnit.how === "line") lineOf = REST9.of;
  } else {
    piece = pieces().find((p) => p.key === key);
    if (!piece) fail(`No piece "${key}" in ${config.talk.reviewSet}. Nothing was bought.`);
  }
  // kit/addenda/012, section 3.2 (M56): Vince's laugh on Brandon's note. One call of two rows in the scene's order,
  // the row before the laugh as it stands and the laugh with its new direction; only the laugh's new cut is kept.
  const noteAsk = Boolean(flag("note"));
  if (noteAsk) {
    if (key !== NOTE_VOICE.piece || flag("line") || flag("recut")) fail(`On Brandon's note one voice call is open: scene --piece ${NOTE_VOICE.piece} --note, the ${VOICE_UNIT} (kit/addenda/012, section 3.2). Nothing was bought.`, 7);
    const two = NOTE_VOICE.rows.map((id) => all.find((l) => l.id === id));
    if (two.some((r) => !r) || !NOTE_VOICE.rows.every((id) => piece.ids.includes(id)) || piece.ids.indexOf(NOTE_VOICE.rows[1]) !== piece.ids.indexOf(NOTE_VOICE.rows[0]) + 1) fail(`The ${VOICE_UNIT} are not two rows of the piece ${key}, one after the other. Nothing was bought.`, 7);
    // Brandon's word of Dec 4, 2026 (the ninth owner's brief, Job 1): `--laugh <n>` sends the laugh with the words
    // of call n of pipeline/sound/laugh-roads.json. The script's row is not changed; the other row goes as it stands.
    if (flag("laugh")) {
      laughCall = laughCallOf(flag("laugh"));
      if (!laughCall) fail(`pipeline/sound/laugh-roads.json has no call ${flag("laugh")}. Its words and its one line of reason are written there, and committed, before the call. Nothing was bought.`, 7);
      two[1] = roadRow(two[1], laughCall);
      // A trial take on the lead's word (lib/laugh.mjs, LAUGH9.trials): the row alone, one input, no row before it.
      laughRows = isLaughTrial(laughCall) ? [two[1]] : two;
      if (laughCall.alone && !isLaughTrial(laughCall)) fail(`Call ${laughCall.n} says \`alone\` and is no trial take of ${LAUGH9.trials.rule}. Nothing was bought.`, 7);
    }
    if (laughRows && laughRows.length === 1) two.splice(0, 1);
    const sent = sceneInputs(two, E.voices);
    if (!laughCall && sent[1].text !== NOTE_VOICE.v4) fail(`The row ${NOTE_VOICE.keep} of script/lines.json would be sent as "${sent[1].text}"; the addendum's string is "${NOTE_VOICE.v4}". Nothing was bought.`, 7);
    noteOf = key;
    piece = { key: NOTE_VOICE.stem, name: `${piece.name}: the ${VOICE_UNIT}, on Brandon's note`, ids: two.map((r) => r.id), characters: sceneCharacters(sent) - two.filter((r) => r.kind !== "line").length * wordlessFiller.length };
    key = NOTE_VOICE.stem;
  }
  // kit/addenda/004, section 5 (M17; Decision B23): a piece that is not a conversation is made one line at a time.
  const lineId = noteAsk || restUnit ? null : flag("line");
  const how = restUnit ? (restUnit.how === "line" ? "lines" : "scene") : madeAs(piece, scriptMoments());
  if (lineId) {
    if (lineId === true || !piece.ids.includes(lineId)) fail(`--line needs a row of the piece ${key}. Nothing was bought.`);
    if (how !== "lines") fail(`The piece ${key} is a conversation (a \`sequence\` moment or a reply chain, script/moments.json): it is made as one scene, not one line at a time (kit/11-TALK.md, section 7). Nothing was bought.`);
    const row = all.find((l) => l.id === lineId);
    if (!row) fail(`The row ${lineId} is not in script/lines.json. Nothing was bought.`);
    const whole = piece;
    const chars = (id) => {
      const r = all.find((l) => l.id === id);
      return sceneCharacters(sceneInputs([r], E.voices));
    };
    // The planned calls of the whole piece, each rounded up, against what the piece cost as one scene.
    const price = voicePrice(readLedger(P.ledger));
    const sum = whole.ids.reduce((t, id) => t + Math.ceil(chars(id) * price), 0);
    const most = Math.floor(Math.ceil(whole.ids.reduce((t, id) => t + chars(id), 0) * price) * LINES_SUM_OVER_SCENE);
    if (sum > most) fail(`The ${whole.ids.length} rows of ${key}, each made alone and rounded up, are planned at ${sum} credits, over ${most} (the piece as one scene and ${Math.round((LINES_SUM_OVER_SCENE - 1) * 100)} in 100 for rounding; Decision B23). Nothing was bought.`);
    // The first line voiced alone gives the price a character of a line; over 1 credit a character the piece stops.
    const dear = readLedger(P.ledger).find((r) => r.kind === "voice" && r.note.includes(LINE_NOTE) && num(r.credits_charged) > 0 && num(r.credits_charged) / Math.max(1, num(r.seconds_or_characters)) > LINE_PRICE_STOP);
    if (dear && dear.row_id !== lineId) fail(`A line voiced alone (${dear.row_id}) cost ${dear.credits_charged} credits for ${dear.seconds_or_characters} characters, more than ${LINE_PRICE_STOP} credit a character: no further line is bought until the lead answers (kit/addenda/004, section 5). Nothing was bought.`);
    // The proof first (Decision B23): the shortest row alone, and no other row until its proof is written down.
    const proof = proofLine(whole, all);
    if (!LINE_PROOF[key] && lineId !== proof) fail(`The proof of the shape and the price comes first: the row ${proof} of ${key}, made alone, its checks passed on the file that ships (Decision B23). Only then the other rows. Nothing was bought.`);
    lineOf = key;
    piece = { key: lineId, name: `${whole.name}: the row ${lineId}, made alone`, ids: [lineId], characters: chars(lineId) - (row.kind !== "line" ? wordlessFiller.length : 0) };
    key = lineId;
  } else if (!noteAsk && !restUnit && how === "lines" && !flag("recut")) fail(`The piece ${key} is not a conversation: every one of its rows sits in a moment that is neither a \`sequence\` nor a reply chain (script/moments.json). Its rows are made one line at a time: --piece ${key} --line <row id> (kit/addenda/004, section 5). Nothing was bought.`);
  const sceneRows = laughRows ?? piece.ids.map((id) => all.find((l) => l.id === id));
  const missing = piece.ids.filter((_, i) => !sceneRows[i]);
  if (missing.length) fail(`The piece ${key} names rows that are not in script/lines.json: ${missing.join(", ")}. Nothing was bought.`);
  const inputs = sceneInputs(sceneRows, E.voices);
  const characters = sceneCharacters(inputs);
  // The script's own count, plus the ellipsis that follows each cue or wordless sound (the service refuses a bracketed tag alone).
  const wordless = sceneRows.filter((r) => r.kind !== "line").length;
  const counted = piece.characters + wordless * wordlessFiller.length;
  if (characters !== counted) fail(`The piece ${key} is counted at ${piece.characters} characters in ${config.talk.reviewSet}${wordless ? `, ${counted} with the ${wordlessFiller.length} characters that follow each of its ${wordless} wordless rows` : ""}; the texts to send add up to ${characters}. Nothing was bought.`);
  if (characters > E.dialogueMaxCharacters) fail(`The piece ${key} is ${characters} characters, over elevenlabs.dialogueMaxCharacters (${E.dialogueMaxCharacters}). It is cut into scenes first. Nothing was bought.`);

  // The ninth owner's brief, Job 3: one unit of the lines without a voice on paper. No call, no key, nothing written.
  if (restUnit && flag("plan")) {
    const ledger = readLedger(P.ledger);
    const price = voicePrice(ledger);
    const planned = Math.ceil(characters * price);
    const g = guardNow(ledger, restUnit, planned, inputs, () => rest9Guard(ledger, restUnit, restUnits_, planned, { second: typeof flag("second") === "string" ? flag("second") : null, third: typeof flag("third") === "string" ? flag("third") : null, retry: typeof flag("retry") === "string" ? flag("retry") : null, paidRetries: E.paidRetries, lead: flag("b2143") === true, b2638: flag("b2638") === true || flag("b2728") === true, rule: flag("b2728") === true ? REST9.b2728 : REST9.b2638, more: typeof flag("more") === "string" ? flag("more") : null, heldOut: heldOutUnits(restUnits_) }));
    const may = mayBuy(ledger, planned, E.cap);
    console.log(`The lines without a voice, one unit on paper (${REST9.reason}). No call is made by this command.`);
    console.log(`  the unit ${key}: ${restUnit.how === "line" ? "one line alone" : `one scene of ${sceneRows.length} rows (the exchange ${restUnit.moment})`}; kept from it: ${restUnit.keep.join(" ")}${restUnit.keep.length < restUnit.ids.length ? `; sent so that the men answer each other, and not kept (each has its voice): ${restUnit.ids.filter((id) => !restUnit.keep.includes(id)).join(" ")}` : ""}`);
    console.log(`  its place in the order: ${f(restUnit.place, 4)} plays in a night for each credit, by its most played row ${restUnit.mostPlayed}; the rows kept are spoken ${f(restUnit.plays, 3)} times in a night (the mean of the three kinds of night)`);
    console.log(`  POST /v1/text-to-dialogue/with-timestamps, model ${E.voiceModel}, ${sceneRows.length} row${sceneRows.length > 1 ? "s" : ""} in the script's order:`);
    sceneRows.forEach((r, i) => console.log(`    ${r.id} (${r.speaker}, ${inputs[i].text.length} characters): "${inputs[i].text}"`));
    console.log(`  characters sent: ${characters}; price ${f(price, 4)} credits a character (the ledger's measured price of a voice call); planned ${planned} credits (rounded up)`);
    console.log(`  this job so far: ${g.charged} credits charged; with this call ${g.charged + planned} of the ceiling of ${REST9.ceiling}`);
    console.log(`  the ledger's total: ${runningTotal(ledger)} of ${E.cap}; with this call ${runningTotal(ledger) + planned}`);
    console.log(`  the guard (the order's next unit; one take of every unit before any second; the ceiling; no call after a charge more than ${Math.round(REST9.chargeOverPlanStops * 100)} in 100 over its plan): ${g.ok ? `open: "${g.note}"` : `closed: ${g.why}`}`);
    console.log(`  the cap: ${may.ok ? "not passed" : may.why}`);
    const planSettings = restSettings(key, typeof flag("second") === "string" ? flag("second") : null);
    console.log(`  settings: ${planSettings ? `${JSON.stringify(planSettings)} sent with this call and with no other (${REST9.secondNow.rule}); read back off the call's history item` : "none sent (the service's own)"}`);
    console.log(`  kept if bought: audio/voice/source/${g.stem ?? `${key}.take1${flag("third") ? ".third" : flag("second") ? ".remake" : ""}`}.wav and .json; measured after the call with no second call, outside the wrapper: scene --rest ${key} --measure`);
    process.exit(g.ok && may.ok ? 0 : 7);
  }
  if (restUnit && flag("measure")) return restMeasure({ key, unit: restUnit, sceneRows, inputs });
  // The ninth owner's brief, Job 1: a call for Vince's laugh on paper. No call, no key, nothing written.
  if (laughCall && flag("plan")) {
    const ledger = readLedger(P.ledger);
    const price = voicePrice(ledger);
    const planned = Math.ceil(characters * price);
    const g = laugh9Guard(ledger, laughCall, planned);
    const may = mayBuy(ledger, planned, E.cap);
    console.log(`Vince's laugh, call ${laughCall.n} of ${LAUGH9.maxCalls} on paper (${LAUGH9.reason}). No call is made by this command.`);
    console.log(`  road ${laughCall.road}; the one line of reason: ${laughCall.why}`);
    console.log(`  POST /v1/text-to-dialogue/with-timestamps, model ${E.voiceModel}, ${sceneRows.length} rows in the scene's order:`);
    sceneRows.forEach((r, i) => console.log(`    ${r.id} (${r.speaker}, ${inputs[i].text.length} characters): "${inputs[i].text}"`));
    if (laughCall.cutAway) console.log(`  the words of ${LAUGH9.row} that are cut away and never ship: "${laughCall.cutAway}"`);
    if (laughCall.spelled && !laughCall.cutAway) console.log(`  the laugh written out in letters, the row's sound and no word of the row: "${laughCall.spelled}"`);
    console.log(`  characters sent: ${characters}; price ${f(price, 4)} credits a character (the ledger's measured price of a voice call); planned ${planned} credits (rounded up)`);
    console.log(`  this job so far: ${g.made} of ${LAUGH9.maxCalls} calls in the ledger, ${g.charged} credits charged; with this call ${g.charged + planned} of the ceiling of ${LAUGH9.ceiling}`);
    console.log(`  the ledger's total: ${runningTotal(ledger)} of ${E.cap}; with this call ${runningTotal(ledger) + planned}`);
    console.log(`  the guard (four calls and ${LAUGH9.ceiling} credits, whichever first; the calls in order; none after a pass; the same words never twice): ${g.ok ? "open" : `closed: ${g.why}`}`);
    console.log(`  the cap: ${may.ok ? "not passed" : may.why}`);
    console.log(`  kept if bought: audio/voice/source/${LAUGH9.stem(laughCall.n)}.wav and .json; measured after the call with no second call: scene --piece ${LAUGH9.piece} --note --laugh ${laughCall.n} --measure`);
    process.exit(g.ok && may.ok ? 0 : 7);
  }
  if (laughCall && flag("measure")) return laughMeasure({ key, sceneRows, inputs, call: laughCall });
  // kit/addenda/013, section 3.5: the laugh's one call on paper. No call, no key, nothing written.
  if (noteAsk && flag("plan")) {
    const ledger = readLedger(P.ledger);
    const p = laughPlan(ledger, inputs.map((i) => i.text), voicePrice(ledger), E.paidRetries);
    console.log(`The laugh's one call on paper (${NOTE_LAUGH.short}, section 3.5, ${NOTE_LAUGH.call}). No call is made by this command.`);
    console.log(`  POST /v1/text-to-dialogue/with-timestamps, model ${E.voiceModel}, ${p.rows.length} rows in the scene's order:`);
    sceneRows.forEach((r, i) => console.log(`    ${r.id} (${r.speaker}, ${inputs[i].text.length} characters): "${inputs[i].text}"`));
    console.log(`  characters sent: ${p.characters}; price ${f(p.price, 4)} credits a character (the ledger's measured price of a voice call); planned ${p.planned} credits (rounded up)`);
    console.log(`  the ledger's rows with the reason "${NOTE.reason}": ${p.callsMade} calls made, ${p.rowsCharged} of them charged; ${p.charged} credits charged`);
    console.log(`  ${p.charged} charged + ${p.planned} planned = ${p.sum} of the ceiling of ${p.ceiling}; ${p.left} left before the call, ${p.leftAfter} after it`);
    console.log(`  the ledger's total: ${runningTotal(ledger)} of ${E.cap}; with this call ${runningTotal(ledger) + p.planned}`);
    console.log(`  the guard (one call; no remake on the same string; one retry after a failed call): ${p.guard.ok ? `open: "${p.guard.note}"` : `closed: ${p.guard.why}`}`);
    console.log(`  the ceiling: ${p.may.ok ? "not passed" : p.may.why}`);
    console.log(`  kept if bought: audio/voice/source/${key}.${NOTE_LAUGH.take}.wav and .json; only the cut of ${NOTE_VOICE.keep} is kept, and only if every check and every mark passes`);
    process.exit(p.ok ? 0 : 7);
  }
  // A kept take of the note that was not measured as it came back is measured here, with no call.
  if (noteAsk && flag("measure")) return noteMeasure({ key, sceneRows, inputs });
  // A second cut of a kept take buys nothing: it comes before every rule of buying.
  const recut = flag("recut");
  if (recut) {
    if (recut === true) fail('A second cut needs its reason: --recut "<why>".');
    return recutScene({ key, sceneRows, inputs, reason: recut });
  }

  // Fail closed if a malformed combination of planning flags did not take an offline return.
  requireSpendingApproval();
  let rows = closeCutOff(readLedger(P.ledger));
  const bought = (rowId) => rows.some((r) => r.row_id === rowId && num(r.credits_charged) > 0 && !/failed|refused|cut off|thrown away/i.test(r.note));
  if (!bought(E.priceTest.sound)) fail(`The order (elevenlabs.order): the price test, the sound ${E.priceTest.sound}, is bought first. Nothing was bought.`);
  if (rows.some((r) => r.kind === "voice" && /named another model/i.test(r.note))) fail(`A voice answer named a model other than ${E.voiceModel}. Nothing more is asked of the voices until the manager answers (kit/12-SOUND.md, section 5). Nothing was bought.`);

  // Takes: one. The one remake is the scene's whole call again (kit/11-TALK.md, section 7).
  const mine = rows.filter((r) => r.row_id === key && r.kind === "voice");
  const good = mine.filter((r) => num(r.credits_charged) > 0 && !/failed call|refused|thrown away/i.test(r.note));
  const remake = flag("remake");
  const retry = flag("retry");
  let why = "take 1 of 1";
  // The file a take of the lead's ruling B2638 is kept under: the guard reads which take of the unit it is.
  let restStem = null;
  const second = restUnit && typeof flag("second") === "string" ? flag("second") : null;
  const third = restUnit && typeof flag("third") === "string" ? flag("third") : null;
  if (restUnit) {
    // The ninth owner's brief, Job 3: the job's own guard and its own ceiling stand in the place of the order's
    // (elevenlabs.order ends at "Review stop 2"; the brief opens the rest of the script by plays in a night).
    if (flag("second") === true || retry === true) fail('A second take and a retry need their reason: --second "<the check missed>", --retry "<what failed>". Nothing was bought.', 7);
    if (flag("more") === true) fail('A take again of B2638 needs its reason: --more "<the check missed>". Nothing was bought.', 7);
    const g = guardNow(rows, restUnit, Math.ceil(characters * voicePrice(rows)), inputs, () => rest9Guard(rows, restUnit, restUnits_, Math.ceil(characters * voicePrice(rows)), { second, third, retry: retry || null, paidRetries: E.paidRetries, lead: flag("b2143") === true, b2638: flag("b2638") === true || flag("b2728") === true, rule: flag("b2728") === true ? REST9.b2728 : REST9.b2638, more: typeof flag("more") === "string" ? flag("more") : null, heldOut: heldOutUnits(restUnits_) }));
    if (!g.ok) fail(`Not bought: ${g.why} Nothing was bought.`, 7);
    why = g.note;
    restStem = g.stem ?? null;
  } else if (laughCall) {
    // The ninth owner's brief, Job 1: four calls and 300 credits, whichever comes first. By B349 (3) the hold of
    // Review stop 2, the 275 of addenda 012 and 013 and "never a third call for a piece" do not stop this call:
    // it has its own guard and its own ceiling, and its rows do not carry the reason of addendum 012.
    if (remake || retry) fail("A call for Vince's laugh is made by its number alone (--laugh <n>): each call has its own words, and the same words are never sent twice. Nothing was bought.", 7);
    const g = laugh9Guard(rows, laughCall, Math.ceil(characters * voicePrice(rows)));
    if (!g.ok) fail(`Not bought: ${g.why} Nothing was bought.`, 7);
    why = g.note;
  } else if (noteAsk) {
    // The note's own guard: one new take, one retry after a failed call.
    // kit/addenda/013, section 3.5 (M65): the unit that is open is the laugh with no word. One call; no remake.
    const g = noteGuard(rows, { id: key, kind: "voice", unit: NOTE_LAUGH.unit, remake: remake || null, retry: retry || null, paidRetries: E.paidRetries, noRemake: true, by: NOTE_LAUGH });
    if (!g.ok) fail(`${g.why} Nothing was bought.`, 7);
    why = g.note;
  } else if (remake) {
    if (remake === true) fail('A remake needs its reason: --remake "<which check failed>". Nothing was bought.');
    if (!good.length) fail(`${key} has no take to remake. Nothing was bought.`);
    if (mine.some((r) => /remake of take 1\b/.test(r.note))) fail(`${key} has had its one remake. The manager is told (kit/11-TALK.md, section 7). Nothing was bought.`);
    why = `remake of take 1 of 1: ${remake}`;
  } else if (retry) {
    if (retry === true) fail('A retry needs its reason: --retry "<what failed>". Nothing was bought.');
    if (good.length) fail(`${key} has its take. Nothing was bought.`);
    if (mine.filter((r) => /retry of take 1\b/.test(r.note)).length >= E.paidRetries) fail(`${key} has had its ${E.paidRetries} retry. The manager is told (kit/12-SOUND.md, section 5). Nothing was bought.`);
    why = `retry of take 1 of 1: ${retry}`;
  } else if (good.length) fail(`${key} has its one take in the ledger. A second is only the one remake after a failed check (--remake "<reason>"). Nothing was bought.`);
  else if (mine.some((r) => /failed call/.test(r.note) && num(r.credits_charged) > 0)) fail(`${key} has a failed call that was charged. One retry at most, once the failure is understood: --retry "<what failed>". Nothing was bought.`);

  // kit/addenda/009, section 5 (M24): a line voiced alone that both hearings of the speech-to-text check hear with
  // the same other word has its one remake, alone. The order's guard knows only the remake after a failed machine
  // check, so this one is let through here and nowhere else: the row's verdict in audio/records/words-heard.json
  // must say so, for the cut file as it is now.
  const heardRow = lineId ? (readHeard().rows ?? {})[lineId] : null;
  const byWordsRemake = Boolean(remake && lineId && heardRow && heardRow.alone && heardRow.remake && !heardRow.fault && heardRow.sha256 === sha(path.join(P.voiceCuts, `${lineId}.wav`)).slice(0, 16));
  if (!byWordsRemake && !noteAsk && !restUnit) orderGuard(rows, { kind: "voice", id: key, take: 1, remake: Boolean(remake) });

  // kit/addenda/009, sections 3 and 5: a voice take is heard as it comes back and cut by the words heard. Without
  // the speech-to-text tool on this machine a new take could not be cut, so none is bought here.
  if (!dry && !toolThere()) fail(`The speech-to-text tool is not set up on this machine, and a new voice take is heard and cut by it as it comes back (kit/addenda/009, sections 3 and 5). Set it up: ${STT_SETUP}. Nothing was bought.`);

  // The model must be one the account lists for voices (costs nothing to ask).
  if (!dry) {
    const { status, json } = getJson("/v1/models");
    const listed = status === 200 && Array.isArray(json) ? json.find((m) => m.model_id === E.voiceModel) : null;
    if (!listed || listed.can_do_text_to_speech !== true) fail(`The account does not list ${E.voiceModel} as a voice model (HTTP ${status}). No voice call is made on any other model (kit/12-SOUND.md, section 4). Nothing was bought.`);
  }

  const fmt = formatNow();
  let format = fmt.voiceFormat ?? E.soundFormats[0];
  for (let attempt = 1; attempt <= 2; attempt++) {
    const price = voicePrice(rows);
    const planned = Math.ceil(characters * price);
    const may = mayBuy(rows, planned, E.cap);
    if (!may.ok) fail(`Not bought: ${may.why}. (kit/12-SOUND.md, section 5: tell the manager what is unmade and what it costs.)`, 4);
    // The hard stop of the note: the credits charged so far for addendum 012 and this call's planned credits.
    const noteSum = noteAsk && !laughCall ? noteMayBuy(rows, planned) : null;
    if (laughCall) {
      const g = laugh9Guard(rows, laughCall, planned);
      if (!g.ok) fail(`Not bought: ${g.why}`, 4);
      console.log(`  Vince's laugh: ${g.charged} credits charged so far + ${planned} planned = ${g.sum} of the ceiling of ${LAUGH9.ceiling}; call ${laughCall.n} of ${LAUGH9.maxCalls}.`);
    }
    if (noteSum && !noteSum.ok) fail(`Not bought: ${noteSum.why}.`, 4);
    if (restUnit) {
      const g = guardNow(rows, restUnit, planned, inputs, () => rest9Guard(rows, restUnit, restUnits_, planned, { second, third, retry: retry || null, paidRetries: E.paidRetries, lead: flag("b2143") === true, b2638: flag("b2638") === true || flag("b2728") === true, rule: flag("b2728") === true ? REST9.b2728 : REST9.b2638, more: typeof flag("more") === "string" ? flag("more") : null, heldOut: heldOutUnits(restUnits_) }));
      if (!g.ok) fail(`Not bought: ${g.why}`, 4);
      console.log(flag("b4173") === true ? `  ${key} on ${REST9.b4173.tag}: ${g.onWord ? `call ${g.call} of the row, call ${g.onWord.call} of at most ${g.onWord.of} on the lead's word (${g.onWord.by})` : `call ${g.call} of at most ${REST9.b4173.calls} of the row`}; the ledger's total ${runningTotal(rows)} + ${planned} planned = ${runningTotal(rows) + planned}; the cap is ${REST9.b4173.budget}${g.onWord ? `, the word's stop ${g.onWord.stop}` : ""}.` : flag("b3885") === true ? `  ${REST9.b3885.unit} on ${REST9.b3885.tag}: call ${g.call} of at most ${REST9.b3885.calls}; the ledger's total ${runningTotal(rows)} + ${planned} planned = ${runningTotal(rows) + planned}; the hard stop is ${REST9.b3885.budget}.` : flag("b2728") === true ? `  The rows left without a voice, on ${REST9.b2728.tag}: the ledger's total ${runningTotal(rows)} + ${planned} planned = ${runningTotal(rows) + planned}; no call over ${REST9.b2728.meter}, the job's ceiling is ${REST9.b2728.ceiling}, the hard stop is ${REST9.b2728.budget}.` : flag("b2638") === true ? `  The lines without a voice, on ${REST9.b2638.tag}: the ledger's total ${runningTotal(rows)} + ${planned} planned = ${runningTotal(rows) + planned}; the hard stop is ${REST9.b2638.budget}.` : `  The lines without a voice: ${g.charged} credits charged so far + ${planned} planned = ${g.sum} of the ceiling of ${REST9.ceiling}.`);
    }
    const before = readAccount();
    const last = rows.filter((r) => num(r.account_remaining) !== null).pop();
    if (last && before.left !== num(last.account_remaining)) console.log(`Cross-check: the account has moved by ${before.left - num(last.account_remaining)} since the last ledger row (other projects spend from it too).`);
    if (before.left < planned) fail(`Not bought: the account has ${before.left} credits left and this call is planned at ${planned}. The manager is told.`, 4);
    if (noteSum) console.log(`  Addenda 012 and 013 together: ${noteSum.charged} credits charged so far + ${planned} planned = ${noteSum.sum} of the ceiling of ${NOTE.ceiling}.`);

    // The one second take of a unit of REST9.secondNow sends a setting (the lead's mails B766 (1) and B777 (2)); every other call sends none.
    const settingsSent = restUnit ? restSettings(key, second) : null;
    const body = { inputs, model_id: E.voiceModel, ...(settingsSent ? { settings: settingsSent } : {}) };
    if (settingsSent) console.log(`  settings sent with this call, and with no other: ${JSON.stringify(settingsSent)} (${REST9.secondNow.rule})`);
    const planned_ = planRow(rows, { time_mt: mtNow(), row_id: key, kind: "voice", model: E.voiceModel, seconds_or_characters: String(characters), planned_credits: String(planned), note: `${why}; ${lineOf ? `${LINE_NOTE}, of the piece ${lineOf}` : `one scene of ${sceneRows.length} rows`} (${piece.ids.join(" ")}); format ${format}; account before ${before.left}` });
    rows = planned_.rows;
    writeLedger(P.ledger, rows);
    console.log(`Planned ${planned} credits for the scene ${key} (${why}; ${characters} characters in ${sceneRows.length} rows); running total ${may.total} of ${E.cap}; the account has ${before.left}. Calling.`);

    const answerFile = path.join(tmpDir, "answer.json");
    const startedUnix = Math.floor(Date.now() / 1000);
    let res;
    if (dry) {
      fs.copyFileSync(dryFile, answerFile);
      dryLeft -= planned;
      // `--dry-charge <n>`: the charge a made-up answer names, where a test plays a charge that is not the plan's.
      res = { status: 200, headers: { "character-cost": String(typeof flag("dry-charge") === "string" ? Number(flag("dry-charge")) : planned) }, curlExit: 0, curlError: "" };
    } else res = post(`/v1/text-to-dialogue/with-timestamps?output_format=${format}`, body, answerFile);
    const headerCost = res.headers["character-cost"] !== undefined ? Number(res.headers["character-cost"]) : null;
    let answer = null;
    if (res.status === 200) {
      try {
        answer = JSON.parse(fs.readFileSync(answerFile, "utf8"));
      } catch {
        answer = null;
      }
    }
    const answered = res.status === 200 && answer && typeof answer.audio_base64 === "string" && answer.audio_base64.length > 0;
    // The service's own history item of the call names the model that made it and what it charged.
    let hist = { found: false, why: "dry run" };
    if (!dry && res.status === 200) {
      for (let i = 0; i < 4; i++) {
        hist = historyOf(res.headers["request-id"], startedUnix, inputs[0].text);
        if (hist.found) break;
        spawnSync("sleep", ["5"]);
      }
    }
    // The account's counter lags a call by up to a minute: where neither the header nor the history gives
    // the charge, a drop of 0 after an answered call is read again for up to 75 s.
    const told = (headerCost !== null && Number.isFinite(headerCost)) || (hist.found && Number.isFinite(hist.charged));
    let after = readAccountAfter(before, told ? 1 : 5);
    for (let i = 0; i < 15 && !dry && res.status === 200 && !told && after.left !== null && before.left - after.left === 0; i++) {
      spawnSync("sleep", ["5"]);
      after = readAccountAfter(before, 5);
    }
    const drop = after.left === null ? 0 : before.left - after.left;
    const charged = headerCost !== null && Number.isFinite(headerCost) ? headerCost : hist.found && Number.isFinite(hist.charged) ? hist.charged : answered && after.left === null ? planned : Math.max(0, drop);
    const how = headerCost !== null && Number.isFinite(headerCost) ? "the API's character-cost header" : hist.found && Number.isFinite(hist.charged) ? "the service's history item of the call" : "the drop between the two account reads (the API reported no cost)";

    if (!answered) {
      const message = res.status === 200 ? "the answer held no sound" : res.status ? errorText(answerFile) : `no answer (curl exit ${res.curlExit}: ${res.curlError})`;
      rows = closeRow(rows, planned_.index, { charged, accountRemaining: after.left, note: `failed call: HTTP ${res.status}, ${message.replace(/\s+/g, " ")}; charged by ${how}` });
      writeLedger(P.ledger, rows);
      console.log(`The call failed: HTTP ${res.status}, ${message}. Charged ${charged}; the account has ${after.left}.`);
      const formatRefused = res.status >= 400 && res.status < 500 && /output.?format|pcm|subscription|tier|upgrade/i.test(message);
      const next = E.soundFormats[E.soundFormats.indexOf(format) + 1];
      if (attempt === 1 && formatRefused && charged === 0 && next && !retry && !laughCall && !restUnit) {
        fs.writeFileSync(P.format, JSON.stringify({ ...formatNow(), voiceFormat: next, voiceMeasured: true, voiceWhen: mtNow(), voiceNote: `The account (tier ${after.tier}) refused ${format} for a voice scene: ${message.replace(/\s+/g, " ")}. Nothing was charged. The next of elevenlabs.soundFormats is asked for from here on.` }, null, 1) + "\n");
        console.log(`The account does not allow ${format} for a voice scene; nothing was charged. Asking once more with ${next} (the one retry).`);
        why = noteAsk ? noteWhy(NOTE_LAUGH.unit, { retry: `the account refused the format ${format}`, by: NOTE_LAUGH }) : `retry of take 1 of 1: the account refused the format ${format}`;
        format = next;
        continue;
      }
      fail('Stopped. One retry at most (--retry "<reason>"), and only once the failure is understood (kit/12-SOUND.md, section 5).', 5);
    }

    // Which model does the answer name? (kit/11-TALK.md, section 7: another model is thrown away.)
    const named = [];
    for (const [k, v] of Object.entries(res.headers)) if (/model/.test(k)) named.push({ where: `the answer's header ${k}`, model: v });
    for (const k of Object.keys(answer)) if (/model/i.test(k) && typeof answer[k] === "string") named.push({ where: `the answer's field ${k}`, model: answer[k] });
    if (hist.found && typeof hist.model_id === "string" && hist.model_id) named.push({ where: `the service's history item of the call (${hist.history_item_id}, found by ${hist.by})`, model: hist.model_id });
    const other = named.filter((n) => n.model !== E.voiceModel);
    if (other.length) {
      rows = closeRow(rows, planned_.index, { charged, accountRemaining: after.left, note: `thrown away: the answer named another model (${other.map((n) => `${n.model} in ${n.where}`).join("; ")}); charged by ${how}; nothing was kept` });
      writeLedger(P.ledger, rows);
      console.log(`THROWN AWAY: the answer named a model other than ${E.voiceModel}: ${other.map((n) => `${n.model} in ${n.where}`).join("; ")}. Charged ${charged}. Nothing was kept. Nothing more is asked of the voices until the manager answers.`);
      process.exit(6);
    }
    const modelLine = named.length
      ? `sent as \`model_id\` \`${E.voiceModel}\`; named \`${E.voiceModel}\` by ${named.map((n) => n.where).join(" and by ")} (MEASURED)`
      : `sent as \`model_id\` \`${E.voiceModel}\`; the answer names no model, in its headers or its fields, and ${hist.found ? "its history item names none" : hist.why}: the model is STATED by the request, and the account lists it (MEASURED)`;

    // Keep the scene and its timing data, close the row, then measure.
    const stem = laughCall ? LAUGH9.stem(laughCall.n) : noteAsk ? `${key}.${NOTE_LAUGH.take}` : restStem ? restStem : third ? REST9.thirdOnTheLeadsWord.stem(key) : `${key}.take1${remake || second ? ".remake" : ""}`;
    fs.mkdirSync(P.voiceSource, { recursive: true });
    const bytes = Buffer.from(answer.audio_base64, "base64");
    const ext = format.startsWith("pcm_") ? "pcm" : format.split("_")[0];
    const lastEnd = Math.max(0, ...((answer.alignment ?? answer.normalized_alignment)?.character_end_times_seconds ?? []).filter(Number.isFinite), ...(answer.voice_segments ?? []).map((v) => v.end_time_seconds).filter(Number.isFinite));
    let kept;
    let shape = "";
    if (ext === "pcm") {
      const rate = Number(format.split("_")[1]);
      const monoSeconds = bytes.length / 2 / rate;
      const ratio = channelRatio(bytes);
      // One channel if the timing data's last moment fits the length read as one channel better than as two.
      const channels = lastEnd > 0 ? (Math.abs(monoSeconds / 2 - lastEnd) < Math.abs(monoSeconds - lastEnd) ? 2 : 1) : ratio <= 0.9 ? 2 : 1;
      shape = `raw 16-bit PCM at ${rate} Hz, read as ${channels} channel${channels > 1 ? "s" : ""}: ${f(monoSeconds / channels, 3)} s that way, and the timing data's last moment is at ${f(lastEnd, 3)} s (as ${channels > 1 ? "one channel" : "two channels"} it would be ${f(channels > 1 ? monoSeconds : monoSeconds / 2, 3)} s); channel ratio ${f(ratio, 2)} (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: ${ratioSays(ratio)}; the channel count of a scene is told from its timing data, not from the ratio`;
      kept = path.join(P.voiceSource, `${stem}.wav`);
      fs.writeFileSync(kept, Buffer.concat([wavHeader(bytes.length, rate, channels), bytes]));
    } else {
      kept = path.join(P.voiceSource, `${stem}.${ext}`);
      fs.writeFileSync(kept, bytes);
      shape = `${format}, kept as it came`;
    }
    rows = closeRow(rows, planned_.index, { charged, accountRemaining: after.left, note: `charged by ${how}; the account dropped ${drop}; kept ${path.basename(kept)}` });
    writeLedger(P.ledger, rows);
    if (formatNow().voiceMeasured !== true) fs.writeFileSync(P.format, JSON.stringify({ ...formatNow(), voiceFormat: format, voiceMeasured: true, voiceWhen: mtNow(), voiceNote: `The account (tier ${after.tier}) answered a voice scene in ${format}.` }, null, 1) + "\n");

    // The service's timing data is kept before anything is measured: a tool that stops below loses nothing paid for.
    const { audio_base64: _sound, ...rest } = answer;
    // M81: a scene bought from now on is cut by the rule that keeps a word's last release with its word, and says so in its record.
    const joinRule = JOIN_KEEPS_RELEASE.on ? JOIN_KEEPS_RELEASE.decision : null;
    // The setting is read back off the service's own history item of the call (the lead's mail B777 (2)): the item is kept whole on the record of such a take.
    const { item: histItem, ...histKept } = hist;
    const readBack = settingsSent ? { sent: settingsSent, historyItemSettings: hist.found ? (hist.settings ?? null) : null, same: hist.found && hist.settings ? Object.entries(settingsSent).every(([k, v]) => Number(hist.settings[k]) === Number(v)) : null, historyItem: hist.found ? histItem : null } : null;
    if (settingsSent) console.log(`  settings read back: ${!hist.found ? `UNKNOWN: ${hist.why}` : hist.settings ? `the service's history item of the call (${hist.history_item_id}) holds ${JSON.stringify(hist.settings)}: ${readBack.same ? "the setting sent (MEASURED)" : "NOT the setting sent (MEASURED)"}` : `the service's history item of the call (${hist.history_item_id}) holds no settings: UNKNOWN whether the setting was used; the call was answered with HTTP 200 (MEASURED)`}`);
    const takeRecord = { piece: key, take: stem, when: mtNow(), model_sent: E.voiceModel, model_named: named, output_format: format, inputs, ...(settingsSent ? { settings_sent: settingsSent, settingsReadBack: readBack } : {}), headers: res.headers, history: histKept, failedRows: null, ...(joinRule ? { joinRule } : {}), ...(laughCall ? { laugh: { ...laughCall, planned, charged, chargedBy: how, accountBefore: before.left, accountAfter: after.left, shape } } : {}), ...(restUnit ? { rest: { unit: key, how: restUnit.how, moment: restUnit.moment, ids: restUnit.ids, keep: restUnit.keep, mostPlayed: restUnit.mostPlayed, place: restUnit.place, planned, charged, chargedBy: how, accountBefore: before.left, accountAfter: after.left, drop, shape, modelLine } } : {}), answer: rest };
    fs.writeFileSync(path.join(P.voiceSource, `${stem}.json`), JSON.stringify(takeRecord, null, 1) + "\n");
    if (laughCall) {
      // The speech-to-text tool does not run inside the credential's wrapper (MEASURED by the owners before), so
      // the take is measured after the call, outside it, with no second call.
      console.log(`Bought call ${laughCall.n} of ${LAUGH9.maxCalls} for Vince's laugh. Charged ${charged} (${how}); planned ${planned}; the account dropped ${drop} (${before.left} before, ${after.left} after).`);
      console.log(`  model: ${modelLine}`);
      console.log(`  kept ${rel(kept)} (${fs.statSync(kept).size} bytes, sha256 ${sha(kept).slice(0, 16)}); ${shape}`);
      console.log(`  ledger ${rel(P.ledger)}: running total ${runningTotal(rows)} of ${E.cap}; this job ${laugh9Charged(rows)} of ${LAUGH9.ceiling}`);
      console.log(`  Next, with no call and outside the wrapper: node pipeline/sound/sound.mjs scene --piece ${LAUGH9.piece} --note --laugh ${laughCall.n} --measure`);
      process.exit(0);
    }
    if (restUnit) {
      console.log(`Bought the unit ${key} of the lines without a voice (${why}). Charged ${charged} (${how}); planned ${planned}; the account dropped ${drop} (${before.left} before, ${after.left} after).`);
      console.log(`  model: ${modelLine}`);
      console.log(`  kept ${rel(kept)} (${fs.statSync(kept).size} bytes, sha256 ${sha(kept).slice(0, 16)}); ${shape}`);
      console.log(`  ledger ${rel(P.ledger)}: running total ${runningTotal(rows)} of ${E.cap}; this job ${rest9Charged(rows)} of ${REST9.ceiling}`);
      // The speech-to-text tool does not run inside the credential's wrapper (MEASURED by the owners before, and
      // in Job 1), so a real take is measured after the call, outside it, with no second call. A dry run goes on.
      if (!dry) {
        console.log(`  Next, with no call and outside the wrapper: node pipeline/sound/sound.mjs scene --rest ${key} --measure`);
        process.exit(0);
      }
      return restMeasure({ key, unit: restUnit, sceneRows, inputs });
    }
    // kit/addenda/009, sections 3 and 5 (M22, M24): the take is heard as it comes back, its cuts are placed by its
    // measured silences and the words heard, and each cut file is heard by itself, twice where it must be. No hand.
    const measured = noteAsk ? measureNoteScene({ key, stem, kept, answer, inputs, sceneRows, joinRule }) : measureScene({ key, stem, kept, answer, inputs, sceneRows, byWords: true, joinRule });
    const { d, cuts, lines, top, failedRows, loud, made, words, passed } = measured;
    const laugh = measured.laugh ?? null;
    rows = noteChecks(rows, planned_.index, lines);
    fs.writeFileSync(path.join(P.voiceSource, `${stem}.json`), JSON.stringify({ ...takeRecord, failedRows, cutBy: CUT_BY_WORDS, wordsHeard: { tool: STT_TOOL, model: words.model, scene: words.sceneText, faults: words.faults, listenFirst: words.listen, remakeOfALineAlone: words.remake } }, null, 1) + "\n");
    // The list of what was heard, audio/records/WORDS-HEARD.md, is written again from the record (no tool needed: every file is heard by now).
    if (!dry && (!noteAsk || laugh.kept)) spawnSync(process.execPath, [path.join(root, "pipeline/sound/hear.mjs"), "--cuts", "--piece", noteOf || lineOf || key], { stdio: "ignore" });

    const perCharacter = charged / characters;
    fs.mkdirSync(P.records, { recursive: true });
    const recordFile = path.join(P.records, `talk.${noteOf || key}.md`);
    const head = fs.existsSync(recordFile)
      ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n"
      : [`# talk.${key}: ${piece.name}`, "", `- Piece: \`${config.talk.reviewSet}\`, \`${key}\`: ${sceneRows.length} rows (${piece.ids.join(", ")}), ${characters} characters, voiced as one scene (\`kit/11-TALK.md\`, section 7)`, `- Voices: ${[...new Set(sceneRows.map((r) => r.speaker))].map((s) => `${s} \`${E.voices[s].id}\` (${E.voices[s].name})`).join("; ")}`, ""].join("\n");
    const section = [
      "",
      noteAsk ? `## On Brandon's note: ${NOTE_LAUGH.unit}, in one call (${NOTE_LAUGH.short}, ${NOTE_LAUGH.call}) (${mtNow()})` : `## Take 1${remake ? ", the remake" : ""} (${mtNow()})`,
      "",
      `- Why this call: ${why}`,
      ...(noteAsk ? laughLines(laugh) : []),
      `- Tool: ElevenLabs Text to Dialogue with timestamps, \`POST /v1/text-to-dialogue/with-timestamps\`${dry ? " (DRY RUN: no call was made)" : ""}; settings: none sent (the service's own), output_format ${format}`,
      `- Model: ${modelLine}`,
      "- Text as sent, one input a row:",
      ...sceneRows.map((r, i) => `  - ${r.id} (${r.speaker}, \`${inputs[i].voice_id}\`, ${r.kind}): "${inputs[i].text}"`),
      `- Credits: planned ${planned}, charged ${charged} by ${how}; running total ${runningTotal(rows)} of ${E.cap}. The account read ${before.left} before and ${after.left} after (a drop of ${drop}). That is ${f(perCharacter, 3)} credits a character; the stated price is ${E.statedPrices.voiceCreditsPerCharacter}`,
      `- Answer headers kept: ${Object.entries(res.headers).map(([k, v]) => `${k}: ${v}`).join("; ") || "none"}`,
      `- Scene kept: \`${rel(kept)}\` (${fs.statSync(kept).size} bytes, sha256 ${sha(kept).slice(0, 16)}); ${shape}. Timing data kept: \`${rel(path.join(P.voiceSource, `${stem}.json`))}\``,
      `- Measured: ${f(d.seconds, 3)} s, ${d.rate} Hz, ${d.channels} channel${d.channels > 1 ? "s" : ""}; loudest sample ${f(db(top), 1)} dB; true peak ${f(loud.truePeak, 1)} dB; loudness ${f(loud.lufs, 1)} LUFS`,
      `- Rows matched to the timing data by ${cuts[0].how}; each row's characters: ${[...new Set(cuts.map((c) => c.matched))].join("; ")}`,
      "- The cuts (seconds in the scene): ",
      ...made.map(cutLine),
      "- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):",
      ...lines.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`),
      `- Rows that failed a check: ${failedRows.length ? failedRows.join(", ") : "none"}`,
      "- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)",
      `- How the cuts were placed: by the scene's measured silences, found by the words ${words.model} heard on the scene (\`kit/addenda/009\`, section 3, M22), as the take came back and with no hand. The scene as heard (STATED by a tool): "${words.sceneText.trim()}"`,
      ...cuts.filter((c) => c.boundaryAfter).map((c) => `  - after ${c.id}: ${c.boundaryAfter.how}; ${c.boundaryAfter.silent ? `silence ${f(c.boundaryAfter.silenceAt.from, 3)} to ${f(c.boundaryAfter.silenceAt.to, 3)}` : "NO MEASURED SILENCE"}${c.boundaryAfter.withoutWords ? "; PLACED WITHOUT PROOF BY WORDS, both rows to listen to first" : ""}`),
      `- Wrong words by a speech-to-text check (\`kit/addenda/009\`, section 5, M24; ${STT_TOOL}; ${STT_MODELS.join(" then ")}; a tool's word, not a hearing): ${words.faults.length ? `a fault by both hearings: ${words.faults.join(", ")}` : "no fault"}; a line voiced alone that both hearings hear with the same other word (its one remake, alone): ${words.remake.length ? words.remake.join(", ") : "none"}; to listen to first: ${words.listen.length ? "" : "none"}`,
      ...words.listen.map((x) => `  - ${x.why}`),
      "- The timing that ships: checked against each file's own sound when the row is shipped (`kit/addenda/009`, section 4; `npm run sound -- ship --piece <piece>`; `audio/records/TIMING.md`)",
      "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
      "",
    ].join("\n");
    fs.writeFileSync(recordFile, head + section);

    console.log(`Bought the scene ${key}, ${why}. Charged ${charged} (${how}); planned ${planned}; the account dropped ${drop}.`);
    console.log(`  ${f(perCharacter, 3)} credits a character (stated: ${E.statedPrices.voiceCreditsPerCharacter}).${Math.abs(perCharacter - E.statedPrices.voiceCreditsPerCharacter) > 1e-9 ? " DIFFERENT FROM THE STATED PRICE: count the whole list again and tell the manager at once." : " The same as the stated price."}`);
    console.log(`  model: ${modelLine}`);
    console.log(`  kept ${rel(kept)}: ${f(d.seconds, 3)} s, ${d.rate} Hz, ${d.channels} ch, peak ${f(db(top), 1)} dB, true peak ${f(loud.truePeak, 1)} dB, ${f(loud.lufs, 1)} LUFS; ${shape}`);
    for (const { c, len } of made) console.log(`  ${c.id} ${c.speaker}: ${f(c.cut.start, 3)} to ${f(c.cut.end, 3)} (${f(len, 3)} s)${c.boundaryAfter ? `, then ${c.boundaryAfter.silent ? `silence ${f(c.boundaryAfter.silence, 3)} s` : "NO SILENCE"}` : ""}`);
    for (const l of lines) console.log(`  ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
    console.log(`  record ${rel(recordFile)}; ledger ${rel(P.ledger)}: running total ${runningTotal(rows)} of ${E.cap}`);
    console.log(`  heard by speech-to-text (STATED by a tool, kit/addenda/009, section 5): ${words.faults.length ? `a fault by both hearings: ${words.faults.join(", ")}` : "no fault by both hearings"}; a line's one remake, alone: ${words.remake.join(", ") || "none"}; to listen to first: ${words.listen.map((x) => x.id).join(", ") || "none"}`);
    if (noteAsk) laughSays(laugh, rows);
    console.log(passed ? "Every machine check passed. Commit and push the ledger and the kept files before the next call." : noteAsk ? "A check or a mark was missed: the take is not kept, its numbers go to the lead, and nothing more is bought (no remake on the same string). Commit and push." : 'A machine check failed: the scene is remade at once, once: --remake "<the check that failed>" (kit/11-TALK.md, section 7). Commit and push first.');
    process.exit(passed ? 0 : 3);
  }
};


// ---- the plan, the next call, shipping (no call is made by any of these) ----

const MANIFEST = () => path.join(P.ship, "manifest.json");
const shipContext = () => {
  const format = formatNow();
  if (!format.game) fail("audio/FORMAT.json has no key `game`: the format the game loads is not chosen yet. Nothing was shipped.");
  const ledger = readLedger(P.ledger);
  // The takes of a unit that failed two of three blind descriptions, by file name (kit/addenda/006).
  const byDescription = (id, n, unit = "take") => ledger.filter((r) => r.row_id === id && r.kind === "sound" && failedByDescription(r.note)).map((r) => (/\bkept ([^\s;]+\.wav)/.exec(r.note) ?? [])[1]).filter((f) => f && new RegExp(`\\.${unit}${n}(\\.remake)?\\.wav$`).test(f));
  return { wholeEvents: readWholeEvents().rows, measuredFlags: JSON.parse(fs.readFileSync(path.join(root, "pipeline/sound/measured-flags.json"), "utf8")).pieces, pieceCuts: JSON.parse(fs.readFileSync(path.join(root, "pipeline/sound/piece-cuts.json"), "utf8")).rows, wordCutWords: JSON.parse(fs.readFileSync(path.join(root, "pipeline/sound/word-cut-described.json"), "utf8")).cuts, byDescription, managerRemake: (id) => managerRemake(id, ledger), firstTakeShips: (id, take) => firstTakeShips(ledger, id, take), state: (id, take) => unitState(ledger, id, "sound", take, E.paidRetries).state, pieceState: (id, n) => unitState(ledger, id, "sound", n, E.paidRetries, "piece").state, root, sourceDir: P.source, cutsDir: P.voiceCuts, shipDir: P.ship, sets: setsOf(format), checks: E.checks, truePeakMaxDb: config.mix.truePeakMaxDb, workDir: path.join(root, "out/work/sound/ship"), format };
};

/** The credits that went to takes not kept, from the ledger and the list of what ships. */
const notKeptNow = (rows) => {
  const m = readManifest(MANIFEST());
  // The take a shipped cut was made from, as the cut's own timing file names it (Decision B30).
  const voiceTakes = new Map();
  const onANote = new Set();
  for (const e of m.voice) {
    try {
      const t = JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${e.id}.json`), "utf8"));
      // A cut made on Brandon's note (kit/addenda/012, M56) comes from the note's own call of two rows, which has
      // a ledger row of its own: that take is kept if its cut ships, and the scene's first take stays kept by its other cuts.
      if (t.take && String(t.take).startsWith(`${NOTE_VOICE.stem}.`)) {
        voiceTakes.set(NOTE_VOICE.stem, `${t.take}.wav`);
        onANote.add(NOTE_VOICE.stem);
      } else if (t.take) voiceTakes.set(e.piece, `${t.take}.wav`);
    } catch {}
  }
  return notKept(rows, { soundFiles: new Set(m.sfx.map((e) => e.take_file ?? path.basename(e.source))), voicePieces: new Set([...m.voice.map((e) => e.piece), ...onANote]), voiceTakes });
};

const cmdPlan = () => {
  const rows = readLedger(P.ledger);
  const plan = planNow(rows);
  const now = new Date();
  console.log(`The plan, ${mtNow()}: kit/12-SOUND.md, section 5, from the counted lists (sound/sounds.json, ${config.talk.reviewSet}) at the prices the ledger gives.`);
  console.log(`Prices: sounds ${f(plan.prices.sound, 2)} credits a second (${plan.prices.soundMeasured ? "MEASURED from the ledger" : "STATED"}; stated ${E.statedPrices.soundCreditsPerSecond}); voice ${f(plan.prices.voice, 4)} credits a character (${plan.prices.voiceMeasured ? "MEASURED from the ledger" : "STATED"}; stated ${E.statedPrices.voiceCreditsPerCharacter}). Each call is rounded up; a cue or wordless row sends ${wordlessFiller.length} characters more.`);
  console.log("");
  for (const r of plan.rows) {
    if (r.key === "stop") {
      console.log(`---- ${r.words} ----`);
      continue;
    }
    const what = r.units.length ? `${r.ids.length} ${r.units[0].kind === "sound" ? "sound rows" : "scenes"}, ${r.calls} calls, ${f(r.amount, 1)} ${r.units[0].kind === "sound" ? "s" : "characters"}, ${r.atPrice} credits at the price` : "not counted here: never bought by this command";
    const state = !r.above ? "below the stop: not bought" : r.open ? (plan.nextOpen === r ? "OPEN: the next to buy" : "waiting its turn") : r.held ? `NOT WHOLE: ${r.held} calls held${r.failed ? ", and failed takes" : ""}` : r.failed ? "closed, with failed takes" : "bought";
    console.log(`${r.above ? "" : "  (below) "}"${r.words}"`);
    console.log(`    ${what}`);
    if (r.units.length) console.log(`    bought ${r.bought}, failed ${r.failed}, still to make ${r.waiting}${r.held ? `, held ${r.held} (${r.heldCost} credits at the price)` : ""}; spent ${r.spent} (remakes and failed calls counted); left ${r.left}. ${state}`);
    if (r.key === "shop" && r.above) {
      const may = shopMayOpen(plan, now);
      console.log(`    the manager's call M7: ${may.ok ? `may be bought (it is after ${SHOP_NOT_BEFORE.words}, and the projection ${plan.projection} is at or under the cap)` : `REFUSED now: ${may.why}`}`);
    }
    const held = r.units.filter((u) => u.state === "held");
    if (held.length) console.log(`    held, ${[...new Set(held.map((u) => u.decision))].join(", ")}: ${held[0].why}: ${[...new Set(held.map((u) => u.id))].join(", ")}${held.some((u) => u.was === "remake due") ? `. Of these, a failed take with no remake bought: ${held.filter((u) => u.was === "remake due").map((u) => u.id).join(", ")}` : ""}`);
    const failed = r.units.filter((u) => u.state === "failed");
    if (failed.length) console.log(`    failed: ${failed.map((u) => `${u.id}${u.takes > 1 ? ` take ${u.take}` : ""} (${u.why})`).join("; ")}`);
  }
  console.log("");
  const sound = plan.rows.filter((r) => r.above && r.units[0]?.kind === "sound");
  const voice = plan.rows.filter((r) => r.above && r.units[0]?.kind === "voice");
  const sum = (list, k) => list.reduce((t, r) => t + r[k], 0);
  console.log(`Above the stop at the price, one call a take and no remake: sounds ${sum(sound, "atPrice")} (${sum(sound, "calls")} calls, ${f(sum(sound, "amount"), 1)} s); talking ${sum(voice, "atPrice")} (${sum(voice, "calls")} scenes, ${sum(voice, "amount")} characters); together ${sum(sound, "atPrice") + sum(voice, "atPrice")}.`);
  console.log(`Spent: ${plan.spent} of ${plan.cap} (the ledger). Left to buy above the stop: ${plan.left}${plan.held ? `, and ${plan.held} held (kept in the projection: a hold is not a saving)` : ""}. Projection: ${plan.projection} of ${plan.cap}${plan.projection <= plan.cap ? `; ${plan.cap - plan.projection} of the cap stays unspent ("The cap is a ceiling, not a target")` : ": OVER THE CAP"}. Without the buy menu's sounds: ${plan.projectionWithoutShop}.`);
  const nk = notKeptNow(rows);
  console.log(`Credits that went to takes not kept: ${nk.credits} of the ${plan.spent} spent, in ${nk.rows.length} ledger rows (a take is kept if a file cut from it ships; kit/addenda/007, section 3.5).`);
  for (const r of nk.rows) console.log(`    ${r.credits}: ${r.row_id}${r.file ? ` (${r.file})` : ""}: ${r.why}`);
  const next = nextCall(plan, now);
  console.log(next.unit ? `Next call: ${next.unit.kind} ${next.unit.id}, take ${next.unit.take}${next.remake ? ", its one remake" : next.retry ? ", its one retry" : ""}, ${next.unit.cost} credits, in the row "${next.row.words}".` : `Next call: none: ${next.why}.`);

  // What ships (kit/addenda/005, road A): both sets against budgets.site.
  console.log("");
  const format = formatNow();
  if (!format.game) return console.log("What ships: the game's format is not chosen (audio/FORMAT.json has no key `game`).");
  const sets = setsOf(format);
  const m = readManifest(MANIFEST());
  const now_ = megabytes(m);
  // Sounds: every take's whole seconds at the set's bit rate (an upper bound: a `perf` row ships only its pieces; a wrapped loop ships one second more).
  const soundSeconds = sum(plan.rows.filter((r) => r.above && r.units[0]?.kind === "sound"), "amount");
  const loops = sounds().filter((x) => x.loop === true || x.kind === "loop").length;
  // Talk: seconds a character, from the scenes that are kept.
  let cutSeconds = 0;
  let cutCharacters = 0;
  for (const v of m.voice) {
    cutSeconds += v.seconds;
  }
  for (const r of rows) if (r.kind === "voice" && num(r.credits_charged) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note)) cutCharacters += num(r.seconds_or_characters);
  const perCharacter = cutCharacters > 0 && cutSeconds > 0 ? cutSeconds / cutCharacters : null;
  const reviewCharacters = sum(voice, "amount");
  const scriptCharacters = scriptLines().reduce((t, l) => t + (l.kind === "line" ? String(l.v4 ?? "").length : `[${l.text}]`.length + wordlessFiller.length), 0);
  console.log(`What ships (road A of kit/addenda/005: both sets ship, a player downloads one). 1 MB is 1,000,000 bytes. budgets.site: ${config.budgets.site.totalMb} MB in all, ${config.budgets.site.largestFileMb} MB the largest file.`);
  for (const set of sets) {
    const soundMb = (soundSeconds * set.sfx.kbps * 1000) / 8 / 1e6 + (set.wrapLoops ? (loops * 2 * 0.5 * set.sfx.kbps * 1000) / 8 / 1e6 : 0);
    const talkMb = (chars) => (perCharacter === null ? NaN : (chars * perCharacter * set.talk.kbps * 1000) / 8 / 1e6);
    const longest = Math.max(...sounds().map((x) => x.seconds));
    console.log(`  Set public/audio/${set.name}/ (${set.ext}; sounds ${set.sfx.kbps} kb/s, talk ${set.talk.kbps} kb/s): on disk now ${f(now_[set.name]?.mb ?? 0, 3)} MB in ${m.sfx.length + m.voice.length} files (MEASURED). Projected: sounds above the stop ${f(soundMb, 1)} MB (${f(soundSeconds, 1)} s; an upper bound), review talking ${f(talkMb(reviewCharacters), 1)} MB, the whole script's talking ${f(talkMb(scriptCharacters), 1)} MB (${scriptCharacters} characters at ${perCharacter === null ? "an unknown" : f(perCharacter, 4)} s a character, MEASURED on the kept cuts); the longest sound (${longest} s) ${f((longest * set.sfx.kbps * 1000) / 8 / 1e6, 2)} MB.`);
  }
  const total = sets.reduce((t, set) => t + (soundSeconds * set.sfx.kbps * 1000) / 8 / 1e6 + (perCharacter === null ? 0 : (scriptCharacters * perCharacter * set.talk.kbps * 1000) / 8 / 1e6), 0);
  console.log(`  Both sets, every sound above the stop and the whole script's talking: about ${f(total, 1)} MB of budgets.site.totalMb ${config.budgets.site.totalMb} MB (a projection; music is not in it).`);
};

const cmdNext = () => {
  const rows = readLedger(P.ledger);
  const plan = planNow(rows);
  const next = nextCall(plan, new Date());
  console.log(JSON.stringify(next.unit ? { kind: next.unit.kind, id: next.unit.id, take: next.unit.take, cost: next.unit.cost, remake: next.remake, retry: Boolean(next.retry), row: next.row.words, spent: plan.spent, notKept: notKeptNow(rows).credits, projection: plan.projection } : { kind: null, why: next.why, spent: plan.spent, notKept: notKeptNow(rows).credits, projection: plan.projection }));
};

const MARK = { start: "<!-- shipped: written by `npm run sound -- ship`; made again each time -->", end: "<!-- end of shipped -->" };
const putShipped = (recordFile, title, lines) => {
  const old = fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8") : `# ${title}\n`;
  const a = old.indexOf(MARK.start);
  const b = old.indexOf(MARK.end);
  const bare = (a >= 0 && b > a ? old.slice(0, a) + old.slice(b + MARK.end.length) : old).trimEnd();
  fs.writeFileSync(recordFile, `${bare}\n\n${MARK.start}\n## What ships\n\n${lines.join("\n")}\n${MARK.end}\n`);
};

/**
 * Every kept sound take checked again with no call, as the checks stand now (a check's rule may change after a
 * take is bought: kit/addenda/007, M13 and M14). Where the verdict is not what the ledger's row says, the row's
 * note gets the new word (the last word on the checks wins: pipeline/sound/lib/plan.mjs, checksSay) and the
 * row's record gets the lines. No call is made and no credits are spent.
 *   npm run sound -- recheck "<why the takes are checked again>"
 */
/**
 * Counts the whole events of a row named in pipeline/sound/whole-events.json (the lead's Decision B82), with no
 * call, and writes what it finds on the ledger rows of the take and of its remake and in the row's record.
 * A first take with fewer whole events than the row keeps fails "separate pieces", so the order's own plan names
 * its one remake as due. A remake that fills the row passes; one that does not leaves the row failed.
 */
const cmdEvents = () => {
  const id = flag("id");
  const we = readWholeEvents().rows[id];
  const row = sounds().find((s) => s.id === id);
  if (!we || !row) fail(`pipeline/sound/whole-events.json names no row "${id}". Nothing was changed.`);
  const read = (file) => {
    const src = path.join(P.source, file);
    if (!fs.existsSync(src)) return null;
    const d = decode(src);
    const slice = E.checks.levelWindowSeconds;
    return { file, pieces: cutPerf(d.mono, d.rate, E.checks).map((p, i) => ({ ...p, n: i + 1, beginsWithFile: p.start < slice / 2, endsWithFile: p.end > d.seconds - slice / 2, peakDb: db(peak(d.mono.subarray(Math.round(p.start * d.rate), Math.round(p.end * d.rate)))) })) };
  };
  const first = read(`${id}.take${we.take}.wav`);
  if (!first) fail(`${id}.take${we.take}.wav is not under audio/sfx/source/. Nothing was changed.`);
  const second = read(`${id}.take${we.take}.remake.wav`);
  const plan = planWholeEvents({ keep: row.keep, first, second, notWhole: we.notWhole });
  const rows = readLedger(P.ledger).map((r) => ({ ...r }));
  const said = [];
  const mark = (r, whole, extra) => {
    const now = whole >= row.keep ? "passed" : "not passed";
    if (checksSay(r.note) === now) return;
    r.note = `${r.note}; ${countedNote({ when: mtNow(), decision: we.decision, whole, keep: row.keep, noCut: extra })}`;
    said.push(`${(/\bkept ([^\s;]+\.wav)/.exec(r.note) ?? [])[1]}: the ledger's row now says the checks are ${now}`);
  };
  const firstRow = rows.find((r) => r.row_id === id && r.kind === "sound" && r.note.includes(`kept ${first.file}`));
  if (firstRow) mark(firstRow, plan.firstWhole, we.noCut);
  const secondRow = second ? rows.find((r) => r.row_id === id && r.kind === "sound" && r.note.includes(`kept ${second.file}`)) : null;
  if (secondRow) mark(secondRow, plan.kept.length, `over \`${first.file}\` (${plan.firstWhole}) and \`${second.file}\` (${plan.fromSecond})`);
  const words = [
    `## Whole events counted with no call (${mtNow()})`,
    "",
    `- Why: ${we.decision}. ${we.words}`,
    `- \`${first.file}\`: ${plan.firstWhole} whole event${plan.firstWhole === 1 ? "" : "s"} of the ${row.keep} the row keeps${plan.firstWhole < row.keep ? `: ${shortWords(plan.firstWhole, we.take, row.keep)}` : ""}`,
    ...(second ? [`- \`${second.file}\` (the one remake): ${second.pieces.length} stretch${second.pieces.length === 1 ? "" : "es"} at silences of ${E.checks.perfGapMinSeconds} s or longer; ${plan.fromSecond} taken to fill the row`] : ["- No remake of the take is on disk"]),
    ...plan.left.map((l) => `  - \`${l.file}\`, stretch ${l.n}: not shipped: ${l.why}`),
    `- The row now has ${plan.kept.length} of ${row.keep}${plan.short ? `: ${plan.short} short` : ""}. No call was made and no credits were spent by this count`,
    ...said.map((x) => `- ${x}`),
    "",
  ].join("\n");
  if (said.length) {
    writeLedger(P.ledger, rows);
    const recordFile = path.join(P.records, `${id}.md`);
    const old = fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8") : `# ${id}\n`;
    const at = old.indexOf(MARK.start);
    fs.writeFileSync(recordFile, at >= 0 ? `${old.slice(0, at).trimEnd()}\n\n${words}\n${old.slice(at)}` : `${old.trimEnd()}\n\n${words}`);
  }
  console.log(`${id}: ${first.file} holds ${plan.firstWhole} whole events of ${row.keep}${second ? `; ${second.file} adds ${plan.fromSecond}` : "; no remake on disk"}; the row has ${plan.kept.length} of ${row.keep}.`);
  for (const l of plan.left) console.log(`  not shipped: ${l.file}, stretch ${l.n}: ${l.why}`);
  for (const x of said) console.log(`  ${x}`);
  if (!said.length) console.log("  The ledger already says so; nothing was written.");
};

const cmdRecheck = () => {
  const why = args[1] && !args[1].startsWith("--") ? args[1] : null;
  if (!why) fail('recheck needs its reason: npm run sound -- recheck "<why>".');
  const rows = readLedger(P.ledger).map((r) => ({ ...r }));
  // The records' folder is made where it is not there yet (a run with --dry writes under out/work/sound/dry/).
  fs.mkdirSync(P.records, { recursive: true });
  const changed = [];
  let looked = 0;
  for (const r of rows) {
    const kept = /\bkept ([^\s;]+\.wav)/.exec(r.note);
    const row = sounds().find((x) => x.id === r.row_id);
    if (r.kind !== "sound" || !kept || !row || !fs.existsSync(path.join(P.source, kept[1]))) continue;
    looked++;
    const d = decode(path.join(P.source, kept[1]));
    // A file bought one event a call is one piece: it gets the checks of a piece, as when it was bought, and never
    // the checks of the whole row (which would read it as a row with its pieces missing).
    const isPiece = /\.piece(\d+)(\.remake)?\.wav$/.exec(kept[1]);
    const lines = isPiece ? checkPiece(d.mono, d.rate, pieceRow(row, Number(isPiece[1]), soundPrice(rows)), E.checks) : checkSound(d.mono, d.rate, row, checksFor(row, E.checks, kept[1]));
    if (d.channels > 1) {
      const runs = Math.max(...d.chans.map((c) => clipRuns(c, E.checks.clipRunSamples)));
      const i = lines.findIndex((l) => l.name === "no clipping");
      if (i >= 0) lines[i] = { name: "no clipping", pass: runs === 0, detail: `${runs} runs of ${E.checks.clipRunSamples} or more samples at full scale in the worse of ${d.channels} channels` };
    }
    const failed = lines.filter((l) => !l.pass).map((l) => l.name);
    const now = failed.length ? "not passed" : "passed";
    const was = checksSay(r.note);
    if (was === now) continue;
    // A take that failed two of three blind descriptions stays failed: the measured checks are not the last word
    // on it (kit/addenda/006), and measuring them again never lifts a description's verdict.
    if (now === "passed" && failedByDescription(r.note)) continue;
    r.note = `${r.note}; checked again with no call (${mtNow()}: ${why}): ${failed.length ? `check not passed: ${failed.join(" + ")}` : "checks passed"}`;
    changed.push(`${kept[1]}: was ${was}, now ${now}${failed.length ? ` (${failed.join(" + ")})` : ""}`);
    const recordFile = path.join(P.records, `${row.id}.md`);
    const old = fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8") : `# ${row.id}\n`;
    const at = old.indexOf(MARK.start);
    const section = [`## \`${kept[1]}\` checked again with no call (${mtNow()})`, "", `- Why: ${why}`, `- The ledger's row said the checks were ${was}; they are now ${now.toUpperCase()}. No call was made and no credits were spent`, ...lines.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`), ""].join("\n");
    fs.writeFileSync(recordFile, at >= 0 ? `${old.slice(0, at).trimEnd()}\n\n${section}\n${old.slice(at)}` : `${old.trimEnd()}\n\n${section}`);
  }
  // Every kept voice take (a scene, or a line voiced alone; a take and its remake each by itself), measured and cut
  // into a scratch folder with no call. The cuts under audio/voice/cuts/ are made again only for a row whose
  // verdict changed, from the take that is kept (stemToCut).
  const all = scriptLines();
  const voiceChanged = [];
  const recut = new Map();
  let voiceLooked = 0;
  const scratch = path.join(tmpDir, "recheck-cuts");
  for (const r of rows) {
    const keptName = /\bkept ([^\s;]+)\.wav/.exec(r.note);
    if (r.kind !== "voice" || !keptName || BAD_CALL.test(r.note)) continue;
    const stem = keptName[1];
    const takeFile = path.join(P.voiceSource, `${stem}.json`);
    const kept = path.join(P.voiceSource, `${stem}.wav`);
    if (!fs.existsSync(takeFile) || !fs.existsSync(kept)) continue;
    const take = JSON.parse(fs.readFileSync(takeFile, "utf8"));
    const key = r.row_id;
    const piece = pieces().find((p) => p.key === key);
    const ids = piece ? piece.ids : [key];
    const sceneRows = ids.map((id) => all.find((l) => l.id === id));
    if (sceneRows.some((x) => !x)) continue;
    const inputs = sceneInputs(sceneRows, E.voices);
    if (JSON.stringify(take.inputs) !== JSON.stringify(inputs)) {
      console.log(`  ${stem}: the texts of the kept take are not the texts of the script as it is now; not checked again.`);
      continue;
    }
    voiceLooked++;
    const m = measureScene({ key, stem, kept, answer: take.answer, inputs, sceneRows, cutsDir: scratch, byWords: take.cutBy === CUT_BY_WORDS, joinRule: take.joinRule ?? null });
    const failed = m.lines.filter((l) => !l.pass).map((l) => l.name);
    const now = failed.length ? "not passed" : "passed";
    const was = checksSay(r.note);
    const lineOfPiece = (/one line alone, of the piece ([^\s;(]+)/.exec(r.note) ?? [])[1] ?? null;
    console.log(`  ${stem}: ${now}${failed.length ? ` (${failed.join(" + ")}; rows: ${m.failedRows.join(", ") || "none named"})` : ""}`);
    // What the row's note last said failed, by name: a take that still fails, but on other checks than before, has
    // changed too, and its row and its record say so.
    const said = was === "not passed" ? ([...r.note.matchAll(/check not passed: ([^;]*)/g)].pop() ?? [])[1] : "";
    const saidNames = String(said ?? "").split(" + ").map((x) => x.trim()).filter(Boolean).sort().join(" + ");
    const sameNames = saidNames === [...failed].sort().join(" + ");
    if (was === now && (now === "passed" || sameNames)) continue;
    r.note = `${r.note}; checked again with no call (${mtNow()}: ${why}): ${failed.length ? `check not passed: ${failed.join(" + ")}` : "checks passed"}`;
    voiceChanged.push(`${stem}.wav: was ${was}${was === "not passed" ? ` (${saidNames})` : ""}, now ${now}${failed.length ? ` (${failed.join(" + ")})` : ""}`);
    take.failedRows = m.failedRows;
    take.rechecks = [...(take.rechecks ?? []), { when: mtNow(), why, was, now, failed }];
    fs.writeFileSync(takeFile, JSON.stringify(take, null, 1) + "\n");
    const recordFile = path.join(P.records, `talk.${key}.md`);
    const section = ["", `## \`${stem}.wav\` checked again with no call (${mtNow()})`, "", `- Why: ${why}`, `- The ledger's row said the checks were ${was}${was === "not passed" ? ` (${saidNames})` : ""}; they are now ${now.toUpperCase()}${failed.length ? ` (${failed.join(" + ")})` : ""}. No call was made and no credits were spent. The kept take and its kept timing data were measured again as the checks stand now: \`npm run sound -- recheck "<why>"\``, "- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):", ...m.lines.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`), `- Rows that failed a check: ${m.failedRows.length ? m.failedRows.join(", ") : "none"}`, "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)", ""].join("\n");
    fs.writeFileSync(recordFile, (fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n" : `# talk.${key}\n`) + section);
    if (was !== now) recut.set(key, { sceneRows, inputs, lineOfPiece });
  }
  writeLedger(P.ledger, rows);
  // The cuts of every row whose verdict changed are made again from the take that is kept: the first take where it
  // passes, the remake where only the remake does (Decision B30).
  const cutFrom = [];
  for (const [key, x] of recut) {
    const stem = stemToCut(key, rows);
    const take = JSON.parse(fs.readFileSync(path.join(P.voiceSource, `${stem}.json`), "utf8"));
    lineOf = x.lineOfPiece;
    measureScene({ key, stem, kept: path.join(P.voiceSource, `${stem}.wav`), answer: take.answer, inputs: x.inputs, sceneRows: x.sceneRows, byWords: take.cutBy === CUT_BY_WORDS, joinRule: take.joinRule ?? null });
    lineOf = null;
    const others = rows.filter((r) => r.row_id === key && r.kind === "voice" && /\bkept ([^\s;]+)\.wav/.test(r.note) && !r.note.includes(`kept ${stem}.wav`) && !BAD_CALL.test(r.note)).map((r) => /\bkept ([^\s;]+\.wav)/.exec(r.note)[1]);
    const line = `${key}: the cuts under audio/voice/cuts/ are made from \`${stem}.wav\`${others.length ? `; not kept: ${others.map((o) => `\`${o}\``).join(", ")}` : ""}`;
    cutFrom.push(line);
    const recordFile = path.join(P.records, `talk.${key}.md`);
    fs.writeFileSync(recordFile, fs.readFileSync(recordFile, "utf8").trimEnd() + `\n\n- After the check above (${mtNow()}): ${line}. Where a take and its remake both pass, the first take is kept and the remake is a take not kept (Decision B30); the cause of a remake that is not kept for that reason: the build's own check misread the last full stop's time.\n`);
  }
  console.log(`Checked again, no call: ${looked} kept sound takes; ${changed.length} verdicts changed.`);
  for (const c of changed) console.log(`  ${c}`);
  console.log(`Checked again, no call: ${voiceLooked} kept voice takes; ${voiceChanged.length} verdicts changed.`);
  for (const c of voiceChanged) console.log(`  ${c}`);
  for (const c of cutFrom) console.log(`  ${c}`);
};

const cmdShip = () => {
  const ctx = shipContext();
  const onlyMusic = flag("music") === true;
  const only = onlyMusic ? "(the music only)" : flag("id");
  const onlyPiece = flag("piece");
  const m = readManifest(MANIFEST());
  const g = ctx.format.game;
  m.note = "The sound files that ship, written by `npm run sound -- ship` (pipeline/sound/lib/ship.mjs). Two sets (kit/addenda/005, road A): the game loads the first and, if its decode test fails at the start, the second. Sources are the WAV files under audio/, which do not ship. Seconds are measured on the shipped file decoded by ffmpeg. A loop's `start` and `end` are the stretch the game repeats; `proven` is the loop check of kit/12-SOUND.md, section 6, on the decoded shipped file.";
  m.sets = Object.fromEntries(ctx.sets.map((s, i) => [s.name, { choice: i === 0 ? "first" : "second", folder: `public/audio/${s.name}`, extension: s.ext, encoder: s.codec[1], sampleRate: s.rate, effectsAndLoops: s.sfx, talk: s.talk, loops: s.wrapLoops ? "always wrapped" : "as they are when the loop check passes on the decoded file; wrapped when it does not" }]));
  const all = sounds();
  const rowsToShip = all.filter((s) => (only ? s.id === only : !onlyPiece) && Array.from({ length: s.takes }, (_, i) => i + 1).some((t) => fs.existsSync(path.join(P.source, `${s.id}.take${t}.wav`)) || fs.existsSync(path.join(P.source, `${s.id}.take${t}.remake.wav`)) || fs.existsSync(path.join(P.source, `${s.id}.piece${t}.wav`))));
  const loopFaults = [];
  const readFaults = [];
  const readBackOf = (id, files) => {
    for (const [name, x] of Object.entries(files ?? {})) if (!x.readBack?.pass) readFaults.push(`${x.file} (${id}, set ${name}): ${(x.readBack?.lines ?? ["no read-back"]).filter((l) => !l.startsWith("PASS")).join("; ")}`);
  };
  for (const row of rowsToShip) {
    for (const old of m.sfx.filter((e) => e.row === row.id)) for (const set of ctx.sets) fs.rmSync(path.join(root, old.files?.[set.name]?.file ?? "none"), { force: true });
    const { entries, lines, notShipped } = shipSound(row, ctx);
    // M31: a bed's pieces carry their loudness by the mix's own measure, read on the files that ship.
    listLevels(row, entries, ctx);
    if (isBed(row)) for (const e of entries) lines.push(`- \`${e.id}\`: its loudness as the mix measures it (M31; \`levelLufs\` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): ${ctx.sets.map((x) => `${x.name} ${e.files[x.name]?.foldLufs ?? e.files[x.name]?.lufs ?? "none"} LUFS (${e.files[x.name]?.measure ?? "not measured"})`).join(", ")}. The row is a bed by the mix's rule (order 1, a loop, or the group beds).`);
    for (const e of entries) if (ctx.sets.some((x) => e.files[x.name]?.lufsOver)) lines.push(`- \`${e.id}\`: the page plays this row with no place (its row of the sound log has source "${NO_PLACE_ROWS.get(row.id)}" and no \`at\`), each channel as it is. By the manager's call M42 (Dec 2, 2026, 7:53 AM MT) its listed loudness is BS.1770 over BOTH channels of the shipped file (\`levelLufs\` of tools/lib/mixer.mjs given the two channels), not the one-channel number of the line above: ${ctx.sets.map((x) => `${x.name} ${e.files[x.name]?.lufsBothChannels ?? "none"} LUFS over both channels (listed as ${e.files[x.name]?.lufs ?? "none"}), ${e.files[x.name]?.foldLufs ?? "none"} as one channel`).join("; ")}. MEASURED. No file was changed.`);
    for (const e of entries) if (e.levelListed) lines.push(`- LISTEN TO FIRST at Review stop 2: \`${e.id}\` ${e.levelListed}`);
    for (const e of entries) if (ctx.sets.some((x) => e.files[x.name]?.bandHz)) lines.push(`- \`${e.id}\`: its loudness after its band (M39; the mixer's own \`lufsAfterBand\` of tools/lib/mixer.mjs on the whole shipped file, one channel; the band is ${e.files[ctx.sets[0].name].bandHz.join(" to ")} Hz, by \`speakerBand\` of tools/mix.mjs): ${ctx.sets.map((x) => `${x.name} ${e.files[x.name]?.lufsAfterBand ?? "none"} LUFS after, ${e.files[x.name]?.lufsBeforeBand ?? "none"} before (the band changes it by ${e.files[x.name]?.bandChangesDb ?? "none"} dB)`).join("; ")}. MEASURED; the list carries \`lufsAfterBand\`. No file was changed.`);
    m.sfx = [...m.sfx.filter((e) => e.row !== row.id), ...entries];
    m.notShipped = [...(m.notShipped ?? []).filter((e) => e.row !== row.id), ...notShipped];
    const head = [`- When: ${mtNow()}. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of \`audio/FORMAT.json\` (key \`game\`; road A of \`kit/addenda/005\`). The source WAV stays under \`audio/\` and does not ship`, `- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of \`pipeline/format/\` on other files`];
    putShipped(path.join(P.records, `${row.id}.md`), row.id, [...head, ...lines, "- Listening: UNKNOWN (nobody in the build can hear)"]);
    for (const e of entries) readBackOf(e.id, e.files);
    for (const e of entries) if (e.loop) for (const [name, s] of Object.entries(e.loop.sets)) if (!s.proven) loopFaults.push(`${e.id} in the set ${name}${e.loop.source.pass ? "" : " (the source fails the loop check too)"}`);
    console.log(`Shipped ${row.id}: ${entries.map((e) => `${e.id}${e.loop ? ` (loop: ${Object.entries(e.loop.sets).map(([n, s]) => `${n} ${s.wrapped ? "wrapped" : "as it is"} ${s.proven ? "PASS" : "FAIL"}`).join(", ")})` : ""}`).join(", ") || "nothing kept"}`);
  }
  const order = new Map(all.map((s, i) => [s.id, i]));
  m.sfx.sort((a, b) => order.get(a.row) - order.get(b.row) || a.id.localeCompare(b.id, "en", { numeric: true }));

  // Voice: every cut under audio/voice/cuts/ (or one piece's rows).
  if (!only && fs.existsSync(P.voiceCuts)) {
    const ids = fs.readdirSync(P.voiceCuts).filter((n) => n.endsWith(".wav")).map((n) => n.slice(0, -4)).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
    const wanted = onlyPiece ? ids.filter((id) => JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${id}.json`), "utf8")).piece === onlyPiece) : ids;
    // A scene whose machine checks did not pass ships nothing (the lead, Dec 2, 2026, 1:31 AM MT; kit/addenda/004, section 5).
    const voiceLedger = readLedger(P.ledger);
    const sceneOf = (id) => JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${id}.json`), "utf8")).piece;
    const sceneOk = new Map();
    // The timing check of kit/addenda/009, section 4, is part of ship: one run of the tool for every row that
    // has no kept answer yet; shipVoice then checks each row against the file that ships.
    {
      const checked = timeCuts({ cutsDir: P.voiceCuts, ids: wanted, write: true });
      const not = checked.filter((r) => !r.verdict.passed);
      console.log(`Timing check (kit/addenda/009, section 4): ${checked.length} cuts, ${checked.filter((r) => r.verdict.passed).length} pass${not.length ? `; NOT PASSED, shipped saying so: ${not.map((r) => `${r.id} (${r.verdict.state})`).join(", ")}` : ""}.${alignerThere() ? "" : ` The forced aligner is not on this machine: only kept answers were used. Set it up: ${ALIGN_SETUP}`}`);
    }
    for (const id of wanted) {
      const scene = sceneOf(id);
      if (!sceneOk.has(scene)) {
        // The lead's ruling B2143 (2): a row he placed whose two takes both missed the words check ships from the
        // take he names (a cut written by pipeline/sound/ruledtake.mjs); the ledger's verdict is not rewritten.
        // B2143 (4): a first take of his order that missed on its words ships too, a line alone or the rows of a scene.
        const itsCut = JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${id}.json`), "utf8"));
        const ok = unitState(voiceLedger, scene, "voice", 1, E.paidRetries).state === "bought" || (scene === id && shipsByRuledTake(itsCut)) || shipsByFirstTake(itsCut);
        sceneOk.set(scene, ok);
        m.notShipped = (m.notShipped ?? []).filter((x) => x.row !== scene);
        if (!ok) m.notShipped.push({ row: scene, take: 1, why: `the scene \`${scene}\` did not pass its machine checks: a take whose checks did not pass ships nothing; none of its rows ships, and the game treats them as stand-ins` });
      }
      // The lead's ruling B544 (5): a line of the lines without a voice with more than three words whose words no
      // way has placed is held out of the game's list; its cut stays under audio/voice/cuts/ on the branch.
      m.notShipped = (m.notShipped ?? []).filter((x) => !(x.row === id && x.heldForItsWords));
      const held = sceneOk.get(scene) && heldForItsWords(JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${id}.json`), "utf8")));
      if (held) m.notShipped.push({ row: id, take: 1, heldForItsWords: true, why: `the line \`${id}\` has more than ${SECOND_WAY.moreWordsThan} words and neither the forced aligner nor a hearing's word times could place them: it is held out of the game's list until they are placed (${SECOND_WAY.rule}); its cut stays under audio/voice/cuts/ and the game treats the row as a stand-in` });
      // The lead's mail B4697 (3): a row he names in pipeline/sound/rest/out-on-the-leads-word.json comes out of the
      // game's list on his word (B626's stay does not hold it: the word is his own). Its cut, its record and every
      // take of it stay where they are; its two shipped files and their data go. No call is made.
      m.notShipped = (m.notShipped ?? []).filter((x) => !(x.row === id && x.outOnTheLeadsWord));
      const outRow = outOnTheLeadsWord((f) => (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), "utf8") : null)).find((r) => r.id === id);
      if (outRow) {
        const cutOf = decodeFile(path.join(P.voiceCuts, `${id}.wav`));
        const old = m.voice.find((v) => v.id === id);
        for (const set of ctx.sets) fs.rmSync(path.join(root, old?.files?.[set.name]?.file ?? path.join("public/audio", set.name, "voice", `${id}.${set.ext}`)), { force: true });
        for (const set of ctx.sets) fs.rmSync(path.join(P.ship, set.name, "voice", `${id}.json`), { force: true });
        m.voice = m.voice.filter((v) => v.id !== id);
        m.notShipped.push({ row: id, take: 1, outOnTheLeadsWord: true, why: `the row \`${id}\` is out of the game's list on the lead's word (${outRow.by}): ${outRow.why}. On its cut \`audio/voice/cuts/${id}.wav\`: ${pitchedWords(pitchedShare(cutOf.mono, cutOf.rate))}. The cut and its takes stay in the tree; the game treats the row as a stand-in. How it sounds: UNKNOWN` });
        console.log(`${id}: out of the game's list on the lead's word (${BREATH9.out}); its cut stays under audio/voice/cuts/.`);
        continue;
      }
      if (!sceneOk.get(scene) || held) {
        const old = m.voice.find((v) => v.id === id);
        // The lead's ruling B626 (a): a row that is in the list is not taken out before its replacement is in.
        // Its entry, its two files and its cut stay as they are until a new take of it passes.
        const inList = Boolean(old) && ctx.sets.every((set) => fs.existsSync(path.join(root, old.files?.[set.name]?.file ?? path.join("public/audio", set.name, "voice", `${id}.${set.ext}`))));
        if (shipOrStay({ inList, passes: sceneOk.get(scene), held }) === B626.stays) {
          m.notShipped = m.notShipped.filter((x) => x.row !== id);
          console.log(`${id}: ${held ? "it is held for its words" : "its take does not pass"}, and it is in the list: its old file stays until a new take passes (${B626.rule}).`);
          continue;
        }
        for (const set of ctx.sets) fs.rmSync(path.join(root, old?.files?.[set.name]?.file ?? path.join("public/audio", set.name, "voice", `${id}.${set.ext}`)), { force: true });
        for (const set of ctx.sets) fs.rmSync(path.join(P.ship, set.name, "voice", `${id}.json`), { force: true });
        m.voice = m.voice.filter((v) => v.id !== id);
        // The lead's ruling B559 (3): a line of the lines without a voice whose take had passed and counts as
        // missed now keeps no cut under audio/voice/cuts/, as a take that missed at its measuring keeps none.
        // The cut lies in the work folder of its take (not in git), where `halves.mjs` and the second take find it.
        if (!sceneOk.get(scene)) {
          const c = JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${id}.json`), "utf8"));
          if (c.of === REST9.of && c.made === "one line alone" && !c.halves) {
            const to = restCutOf(c.take, id);
            fs.mkdirSync(path.dirname(to), { recursive: true });
            if (!fs.existsSync(to)) fs.copyFileSync(path.join(P.voiceCuts, `${id}.json`), to);
            if (!fs.existsSync(to.replace(/\.json$/, ".wav"))) fs.copyFileSync(path.join(P.voiceCuts, `${id}.wav`), to.replace(/\.json$/, ".wav"));
            for (const f of [path.join(P.voiceCuts, `${id}.json`), path.join(P.voiceCuts, `${id}.wav`), path.join(P.voiceCuts, "levelled", `${id}.wav`)]) fs.rmSync(f, { force: true });
            console.log(`${id}: its take counts as missed (the ledger's note); it left the list and its cut left audio/voice/cuts/ (kept in ${path.relative(root, path.dirname(to))}/).`);
          }
        }
        continue;
      }
      const e = shipVoice(id, ctx);
      // A row with no word carries `bursts` and `level30` for the faces, in its record and beside its file in each set (B622 (5)).
      if (e) writeFaceFields(id, { dir: P.voiceCuts, ship: P.ship });
      if (e) m.voice = [...m.voice.filter((v) => v.id !== id), e];
      if (e) readBackOf(e.id, e.files);
    }
    m.voice.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
    console.log(`Shipped ${wanted.length} voice cuts${onlyPiece ? ` of the scene ${onlyPiece}` : ""}.`);
  }

  // The music (kit/12-SOUND.md, section 7): the radio's four pieces and the tape, on a whole ship or by `--music`.
  // No call: each file of music.sourceDir is checked against the config's hash, brought to music.matchLufs and encoded.
  if (onlyMusic || (!only && !onlyPiece)) {
    m.music = [];
    for (const piece of musicPieces(config)) {
      let e = null;
      try {
        e = shipMusic(piece, { root, shipDir: P.ship, sets: ctx.sets, config });
      } catch (err) {
        readFaults.push(String(err.message));
        console.log(`MUSIC NOT SHIPPED: ${err.message}`);
        continue;
      }
      m.music.push(e);
      readBackOf(e.id, e.files);
      console.log(`Shipped the music ${e.id} ("${e.title}"): the source measures ${e.sourceLufs} LUFS (the config says ${e.configLufs}), turned by ${e.gainDb} dB to music.matchLufs ${e.matchLufs}; ${ctx.sets.map((s) => `${s.name} ${f(e.files[s.name].bytes / 1e6, 3)} MB, ${e.files[s.name].seconds} s, ${e.files[s.name].twoChannelLufs} LUFS on both channels, ${e.files[s.name].lufs} LUFS as the mix reads it (one channel), true peak ${e.files[s.name].peakDb} dB`).join("; ")}`);
    }
    const lines = ["# The music that ships", "", `Written by \`npm run sound -- ship --music\` (${mtNow()}). No call was made and nothing was bought: no music is made (\`kit/12-SOUND.md\`, section 7).`, "", `Each file of \`${config.music.sourceDir}/\` was checked against its hash in the config, brought to \`music.matchLufs\` (${config.music.matchLufs} LUFS) before anything else, and encoded into both sets as the effects are (\`audio/FORMAT.json\`, \`game\`). The radio's treatment (one speaker, narrow band) is the game's and is not done here. Every number is MEASURED by ffmpeg on the file that ships; how any of it sounds is UNKNOWN (nobody listened). In the list \`public/audio/manifest.json\` each is an item of kind \`music\`, which the game's loader keeps out of its first load.`, "", "| id | title | source LUFS (config) | gain dB | set | file | MB | seconds | LUFS | true peak dB | read back |", "|---|---|---|---|---|---|---|---|---|---|---|"];
    for (const e of m.music) for (const s of ctx.sets) lines.push(`| ${e.id} | ${e.title} | ${e.sourceLufs} (${e.configLufs}) | ${e.gainDb} | ${s.name} | \`${e.files[s.name].file}\` | ${f(e.files[s.name].bytes / 1e6, 3)} | ${e.files[s.name].seconds} | ${e.files[s.name].twoChannelLufs} | ${e.files[s.name].peakDb} | ${e.files[s.name].readBack.pass ? "PASS" : "FAIL"} |`);
    lines.push("", `Largest file: ${f(Math.max(0, ...m.music.flatMap((e) => Object.values(e.files).map((x) => x.bytes))) / 1e6, 3)} MB, against \`budgets.site.largestFileMb\` ${config.budgets.site.largestFileMb} MB. ${ctx.sets.map((s) => `Set ${s.name}: ${f(m.music.reduce((t, e) => t + e.files[s.name].bytes, 0) / 1e6, 3)} MB`).join(". ")}.`, "", "The credit lines (`music.creditPattern`), as the list carries them:", "", ...m.music.map((e) => `- ${e.id}: ${e.credit}`), "");
    lines.push(
      "## How the loudness is measured (M31, Decision B64)",
      "",
      `- The match to \`music.matchLufs\`: ffmpeg's ebur128 (integrated, gated, BS.1770) on BOTH channels, on the source to find the gain and on the shipped file to check it, within 0.5 LU. That 0.5 is the sound owner's own number, not the kit's (the lead, Dec 2, 2026, 5:07 AM MT: it stands). The table's "LUFS" column is that reading.`,
      `- \`levelLufs\` of \`tools/lib/mixer.mjs\` (imported, not copied) on the same shipped file, both channels, agrees with it within ${MIX_AGREE_LU} LU. MEASURED: ${m.music.flatMap((e) => ctx.sets.map((s) => `${e.id} ${s.name} ${e.files[s.name].twoChannelLevelLufs} against ${e.files[s.name].twoChannelLufs}`)).join("; ")}.`,
      `- The list's \`lufs\` and \`measure\` of a music piece (Decision B64): \`levelLufs\` on the shipped file as the mix decodes it, ONE channel, the mean of the two. The radio is one speaker and the mix sets its level by that reading. MEASURED: ${m.music.flatMap((e) => ctx.sets.map((s) => `${e.id} ${s.name} ${e.files[s.name].lufs} (${e.files[s.name].measure})`)).join("; ")}. It reads lower than the two-channel number because two channels that differ lose level when they are averaged. No file was encoded again for this.`,
      "",
    );
    fs.writeFileSync(path.join(P.records, "MUSIC.md"), lines.join("\n"));
  }

  // The decode test of kit/addenda/005: one short shipped file a set, a copy of the first kept piece of the price test's sound.
  const testOf = m.sfx.find((e) => e.row === E.priceTest.sound) ?? m.sfx.filter((e) => !e.loop).sort((a, b) => a.seconds - b.seconds)[0];
  if (testOf) m.decodeTest = shipDecodeTest(testOf, ctx);
  if (m.decodeTest) readBackOf("decode-test", m.decodeTest);
  // The takes a tool's blind description names to listen to first (Decision B34, point 4; kit/addenda/006), with the
  // tool's words, on every sound that ships, as audio/records/sounds-heard.json stands now.
  {
    const heardFile = path.join(P.records, "sounds-heard.json");
    m.sfx = withDescribedFlags(m.sfx, fs.existsSync(heardFile) ? JSON.parse(fs.readFileSync(heardFile, "utf8")) : [], managerAnswers());
  }
  // The voice rows the speech-to-text check names (kit/addenda/009, section 5, M24), with what was heard, as
  // audio/records/words-heard.json stands now; and the joins of a scene placed without proof by words (section 3).
  {
    const rowsHeard = readHeard().rows ?? {};
    // Decision B68: a join after a wordless row that only the level placed names both of its rows.
    const joins = joinFlagsByRow(m.voice);
    m.voice = m.voice.map((e) => {
      const r = rowsHeard[e.id];
      const { listenFirst: _old, ...rest } = e;
      const cutFile = path.join(P.voiceCuts, `${e.id}.json`);
      const timed = [...peakFlags(e, config.mix, ctx.sets[0].name), ...timingFlags(e), ...ruledTakeFlags(fs.existsSync(cutFile) ? JSON.parse(fs.readFileSync(cutFile, "utf8")) : null), ...(joins.get(e.id) ?? [])];
      if (!r || !(r.fault || r.remake || r.listenFirst)) return timed.length ? { ...rest, listenFirst: timed } : rest;
      const said = `speech-to-text (STATED by a tool, not a hearing; two hearings): the row "${r.spoken}"; ${r.first.model} heard "${r.first.heard}"${r.second ? `; ${r.second.model} heard "${r.second.heard}"` : ""}: ${r.verdict}`;
      return { ...rest, listenFirst: [`${r.tail ? VOICE_TAIL : r.fault ? VOICE_FAULT : VOICE_HEARD}: ${said}`, ...timed] };
    });
  }
  // Decision B59: every shipped file held to the peak on the file that ships, with its numbers before and after.
  {
    const held = [...m.sfx, ...(m.voice ?? [])].filter((e) => e.peakHold);
    const over = [...m.sfx, ...(m.voice ?? [])].flatMap((e) => Object.entries(e.files ?? {}).filter(([, x]) => typeof x.peakDb === "number" && x.peakDb > config.mix.truePeakMaxDb).map(([set, x]) => `\`${e.id}\` (${set} ${x.peakDb} dB)`));
    fs.writeFileSync(
      path.join(P.records, "PEAK-HOLD.md"),
      [
        "# Shipped files held to the peak (Decision B59)",
        "",
        `Written by \`node pipeline/sound/sound.mjs ship\`, ${mtNow()}. No call, no credits. Every number is MEASURED on the files under \`public/audio/\`, decoded again: the loudest sample of any channel, in dB. Nothing here says how a file sounds.`,
        "",
        `- The rule (the lead, Dec 2, 2026, 5:11 AM MT): a shipped sound or line is held to \`mix.truePeakMaxDb\` (${config.mix.truePeakMaxDb} dB) on the file that ships. Where a set's file reads back over it, the lossless cut is turned down by the overshoot and ${PEAK_MARGIN_DB} dB and both sets are encoded again; that is done again, up to three times, while a file is still over. The list's \`peakDb\` and \`lufs\` are read on the new files.`,
        `- Never edited (the manager's call M30): ${PEAK_HOLD_NOT.map((x) => `\`${x}\``).join(", ")}.`,
        `- The music is checked on its own shipped files by its true peak (\`audio/records/MUSIC.md\`). A loop is not held by this rule yet: none reads back over the limit.`,
        `- Held: ${held.filter((e) => !e.peakHold.left).length} files a set. Left over the limit: ${over.length ? over.join(", ") : "none"}.`,
        "",
        "| File | Before (dB) | Turned down (dB) | Steps | After (dB) | The cut's whole gain now (dB) |",
        "|---|---|---|---|---|---|",
        ...held.map((e) => `| \`${e.id}\` | ${Object.entries(e.peakHold.before).map(([k, v]) => `${k} ${v}`).join(", ")} | ${e.peakHold.left ? "0: left as it is (M30)" : e.peakHold.turnedDownDb} | ${e.peakHold.steps ?? 0} | ${e.peakHold.after ? Object.entries(e.peakHold.after).map(([k, v]) => `${k} ${v}`).join(", ") : "as before"} | ${e.gainDb} |`),
        "",
      ].join("\n"),
    );
  }
  // M39: the loudness after the band of every piece that plays through one, from the record of what ships.
  fs.writeFileSync(path.join(P.records, "AFTER-BAND.md"), afterBandLines(m, ctx.sets, mtNow()).join("\n"));
  // M42: the rows the page plays with no place, and the loudness over both channels of each, from the same record.
  fs.writeFileSync(path.join(P.records, "NO-PLACE.md"), noPlaceLines(m, ctx.sets, mtNow()).join("\n"));
  writeManifest(MANIFEST(), m);

  // The road and the sets, in audio/FORMAT.json (the lead's Decision B14).
  const format = formatNow();
  format.game.road = format.game.road ?? { road: "A", by: "lead (Decision B14)", when: "Dec 2, 2026, 12:54 AM MT", rule: "kit/addenda/005-sound-that-does-not-decode.md (the manager's call M11)", what: "The second-choice set ships beside the first and is loaded in its place when the first does not decode at the start; if the second does not decode either, it is a failed start (road B).", why: "Both sets together are far under budgets.site.totalMb (counted by `npm run sound -- plan`); a player downloads one set only; the second encode costs no credits; the headset is where the game must play." };
  format.game.sets = { first: { folder: ctx.sets[0].name, path: `public/audio/${ctx.sets[0].name}`, extension: ctx.sets[0].ext }, second: { folder: ctx.sets[1].name, path: `public/audio/${ctx.sets[1].name}`, extension: ctx.sets[1].ext }, layout: "each set holds sfx/<id>.<ext> and voice/<row id>.<ext> with voice/<row id>.json (the row's timing data); public/audio/manifest.json lists every file of both", loops: "Each loop is proven on both files that ship: the loop check on the decoded file (ffmpeg's decoder). The first set ships a loop as it is when that passes and wrapped when it does not; the second set ships every loop wrapped. A wrapped loop's `start` and `end` in the manifest are the stretch the game repeats." };
  if (m.decodeTest) format.game.decodeTest = { first: m.decodeTest[ctx.sets[0].name].file, second: m.decodeTest[ctx.sets[1].name].file, note: "One short shipped file a set for the decode at the start (kit/addenda/005, section 2): a copy of a kept piece, made with no call." };
  fs.writeFileSync(P.format, JSON.stringify(format, null, 1) + "\n");
  const mb = megabytes(m);
  console.log(`On disk: ${ctx.sets.map((s) => `public/audio/${s.name}/ ${f(mb[s.name].mb, 3)} MB`).join("; ")}; ${m.sfx.length} sound files and ${m.voice.length} voice files a set.`);
  // Every file written by this run was read back from disk (it decodes, has its source's length, sounds where its source does).
  const written = [...m.sfx.filter((e) => rowsToShip.some((r) => r.id === e.row)), ...m.voice, ...(m.music ?? [])].flatMap((e) => Object.values(e.files ?? {}));
  console.log(`Read back from disk: ${written.filter((x) => x.readBack?.pass).length} of ${written.length} files written or kept by this run pass${readFaults.length ? "" : " (decodes, length, sounds where its source does)"}.`);
  if (readFaults.length) console.log(`READ BACK NOT PASSED: ${readFaults.join(" || ")}`);
  if (loopFaults.length) console.log(`LOOP NOT PROVEN on the shipped file: ${loopFaults.join("; ")}`);
  process.exit(readFaults.length ? 5 : loopFaults.length ? 3 : 0);
};

/** The verdict of a row's remakes by the manager's measures, printed and written into the row's record. No call. */
const cmdJudge = () => {
  const id = flag("id");
  const mr = managerRemake(id);
  if (!mr) fail(`pipeline/sound/remake-words.json names no remake of "${id}".`);
  const out = [
    "",
    `## The remakes by the manager's answer ${mr.call}, judged (${mtNow()})`,
    "",
    `- The rule (\`kit/addenda/009\`, section 6; ${mr.call}; Decision B38; \`pipeline/sound/remake-words.json\`): each remake is judged by its measured checks, by where its sounds lie (the first within ${mr.entry.judged.firstSoundWithinSeconds} s of the start, the loudest in the first ${mr.entry.judged.loudestWithinSeconds} s) and by three descriptions (at most ${mr.entry.judged.atMostNaming} names ${mr.entry.judged.naming}). The row ships the remakes that pass, and only them; if none passes the first takes ship as before, the row heads the list of those to listen to first and goes back to the manager. No third buy.`,
    `- How the two places are measured: the file as one channel, in slices of 10 ms, each by its loudest sample. Silence as \`kit/12-SOUND.md\`, section 6, has it: under ${E.checks.silenceBelowPeakDb} dB below the file's own peak. The first sound: the start of the first slice that is not silent. The loudest: the start of the slice that holds the file's loudest sample.`,
    ...Object.entries(mr.takes).flatMap(([take, v]) => [
      `- Remake of take ${take}, \`${v.file}\` (charged ${v.charged}): ${v.pass ? "PASSES" : v.judged ? "DOES NOT PASS" : "NOT JUDGED YET"}. First sound at ${v.where.first} s; loudest slice at ${v.where.loudest} s.`,
      ...v.lines.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}${l.detail ? `: ${l.detail}` : ""}`),
      `  - The three descriptions (STATED by a tool, not a hearing): ${v.answers.map((a) => `"${a}"`).join("; ") || "none yet"}`,
    ]),
    ...Object.entries(mr.takes).filter(([, v]) => v.first).map(([take, v]) => `- The first take ${take}, \`${v.first.file}\`, by the same measures: first sound at ${v.first.where.first} s; loudest slice at ${v.first.where.loudest} s. Its descriptions (STATED by a tool, not a hearing): ${v.first.answers.map((a) => `"${a}"`).join("; ") || "none"} (${v.first.naming} of ${v.first.answers.length} name ${mr.entry.judged.naming})`),
    ...(mr.later ? [`- ${mr.later.words}`] : []),
    `- What ships: ${mr.state}: ${Object.entries(mr.ships).map(([t, w]) => `take ${t}: ${w === "remake" ? "its remake" : w === "first" ? "the first take" : "nothing"}`).join("; ")}. All the files are kept for Brandon.`,
    "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard them)",
    "",
  ];
  console.log(out.join("\n"));
  if (!flag("print")) {
    const recordFile = path.join(P.records, `${id}.md`);
    fs.writeFileSync(recordFile, fs.readFileSync(recordFile, "utf8").trimEnd() + "\n" + out.join("\n"));
  }
};

/** The Phase 5 gate's table, measured from the files and the records. No call. `--out <file>` writes it there and leaves the repo's record alone. */
const cmdGate = () => {
  const rows = readLedger(P.ledger);
  const out = flag("out");
  console.log(writeGate({ ledger: rows, plan: planNow(rows), notKept: notKeptNow(rows), out: typeof out === "string" ? out : null }));
};

/**
 * The roads at no cost of a kept `one` take (kit/addenda/008, section 3.2; the manager's calls M16, M44 and M47;
 * the lead's Decisions B22 and B141). No call is made and no check is changed.
 *
 *   roads --id <row> [--take <n>] [--remake]
 *     Measures the take and says where it stands and what the buyer does next. Writes nothing.
 *   roads --id <row> [--take <n>] [--remake] --none "<why no road passes>" [--described "<the blind descriptions>"]
 *     Writes on the take's own ledger row that the roads were tried and none passes. A first take's one remake
 *     then comes due by the order (`next`, the loop, `buy --remake`); a remake so marked leaves its take failed.
 *     It refuses where a road still stands by the measure (`mayRuleOut`), so a word alone opens no paid call.
 *
 * The two cases this closes (B141): a held take (its note says `one sound, no hole` failed) whose roads fail had no
 * way to its remake; and a take of a row whose words name a late sound (M44, M47) that passed only because that
 * sound was trimmed away had a ledger that said "checks passed", so no remake was ever due.
 */
const cmdRoads = () => {
  const id = flag("id");
  const row = sounds().find((x) => x.id === id);
  if (!row) fail(`No sound row "${id}" in sound/sounds.json. Nothing was written.`);
  if (row.kind !== "one" || row.loop === true) fail(`"${id}" is of kind ${row.loop === true ? "loop" : row.kind}: these roads are for a \`one\` take (kit/addenda/008, section 3.2). A loop's own check tries its cut by itself (section 3.3). Nothing was written.`);
  const take = Number(flag("take", 1)) || 1;
  const isRemake = flag("remake") !== null;
  const name = `${id}.take${take}${isRemake ? ".remake" : ""}.wav`;
  const file = path.join(P.source, name);
  if (!fs.existsSync(file)) fail(`${rel(file)} is not there: no kept take to measure. Nothing was written.`);
  const rows = readLedger(P.ledger).map((r) => ({ ...r }));
  let index = -1;
  rows.forEach((r, i) => {
    if (r.row_id === id && r.kind === "sound" && r.note.includes(`kept ${name}`) && !BAD_CALL.test(r.note)) index = i;
  });
  if (index < 0) fail(`The ledger has no row that kept ${name}. Nothing was written.`);
  const d = decode(file);
  const named = Boolean(NAMED_APART[id]);
  const several = eventKind(row).kind === "several sounds";
  const data = readOneSilence();
  const r = oneRoads(d.mono, d.rate, { checks: E.checks, own: checksFor(row, E.checks, name, data), named, several, maxSeconds: data.maxSeconds });
  const measure = roadsMeasure(r, E.checks);
  const says = checksSay(rows[index].note);
  const ruledOut = rows[index].note.includes(NO_CUT_PASSES);
  const words = named ? `its words name sounds that come apart in time (the manager's call ${NAMED_APART[id]})` : several ? "its event is more than one sound (pipeline/sound/lib/pieces.mjs)" : "its words name one sound";
  const entry = r.ownSeconds !== null ? `"${id}": { "seconds": ${r.ownSeconds}, "files": { "${name}": { "hole": ${Math.round(r.over[0] * 1000) / 1000}, "heard": ["<each blind description, word for word>"] } }, "reason": "<the call, the hole, where the last sound stands>" }` : null;
  const todo = [];
  if (ruledOut) todo.push("The ledger says already that no cut of the take passes. Nothing more is written for it.");
  else if (r.state === "whole") todo.push("It passes as it came back: nothing is trimmed and nothing is held. Whether every sound the words name is in it is for the blind description (kit/addenda/006); a description fails no take and buys no remake (M25).");
  else if (r.state === "own number") todo.push(`It passes whole with the row's own oneSilenceMaxSeconds: the first road passed and nothing is trimmed.${says === "passed" ? "" : ` Type: node pipeline/sound/sound.mjs recheck "the row's own oneSilenceMaxSeconds for ${name}", then ship --id ${id}, then gate.`}`);
  else if (r.state === "trimmed") todo.push(`It passes with ${r.ticks.ticks.length} stray tick${r.ticks.ticks.length === 1 ? "" : "s"} trimmed away with the tail, and the row's words name no late sound: the trim stands (kit/addenda/008, section 3.2). Nothing to do.`);
  else {
    if (r.state === "trimmed, named") todo.push(`It passed only with ${r.ticks.ticks.length} late stretch${r.ticks.ticks.length === 1 ? "" : "es"} under 0.05 s trimmed away (${r.ticks.ticks.map((k) => `${f(k.start)} s for ${f(k.seconds, 3)} s`).join(", ")}), and ${words}: that may be a sound the words name, so the take does not ship trimmed (M44, M47). It goes the first road.`);
    else todo.push(`It fails \`one sound, no hole\` and no trim mends it: the take is held (M16). ${several ? `The row's road is the first one (${words}): its own oneSilenceMaxSeconds.` : `The row's road is the second one (${words}): a cut at the hole, the loudest whole stretch kept and described blind by itself. The lead decides it (a held \`one\` take comes to the lead each time).`}`);
    if (several && r.mayOwn) todo.push(`THE FIRST ROAD IS OPEN BY THE MEASURE (one hole of ${f(r.over[0])} s, no longer than ${r.maxSeconds} s). Describe the whole take blind (a nameless copy, the one question, three asks at the most). If it misses nothing in sounds_like and names nothing in must_not: write under "rows" of pipeline/sound/one-silence.json: ${entry} ; then: node pipeline/sound/sound.mjs recheck "the row's own oneSilenceMaxSeconds for ${name}" ; node pipeline/sound/sound.mjs ship --id ${id} ; node pipeline/sound/sound.mjs gate. If the description fails: node pipeline/sound/sound.mjs roads --id ${id} --take ${take}${isRemake ? " --remake" : ""} --none "<why>" --described "<each description, word for word>"`);
    else if (several) todo.push(`THE FIRST ROAD IS CLOSED BY THE MEASURE (${r.hair ? `the hole reads ${r.over[0]} s, a hair over ${r.ownSeconds} s, the number it rounds up to (Decision B22), and the check does not pass with that number; no check and no number is moved here: tell the lead before the remake is bought` : r.over.length === 1 ? `the hole of ${f(r.over[0])} s is longer than ${r.maxSeconds} s` : `${r.over.length} holes over ${E.checks.oneSilenceMaxSeconds} s, not one`}); the take is not cut inside. Type: node pipeline/sound/sound.mjs roads --id ${id} --take ${take}${isRemake ? " --remake" : ""} --none "<why>"`);
    else todo.push(`When the lead has said that no cut of the take passes, type: node pipeline/sound/sound.mjs roads --id ${id} --take ${take}${isRemake ? " --remake" : ""} --none "<why, with the lead's word>"`);
  }
  console.log(`ROADS ${r.state.toUpperCase()}: ${name} (${id}, ${words}). MEASURED with no call: ${measure}. The ledger's last word on its checks: ${says}${ruledOut ? `, ${NO_CUT_PASSES}` : ""}.`);
  for (const t of todo) console.log(`  ${t}`);

  const none = flag("none");
  if (none === null) return;
  if (none === true || !String(none).trim()) fail('roads --none needs its reason: --none "<why no road at no cost passes>". Nothing was written.');
  if (ruledOut) return;
  if (failedByDescription(rows[index].note)) fail(`${name} failed two of three blind descriptions (kit/addenda/006): its verdict stands and is not written again. Nothing was written.`);
  const otherFailed = says === "not passed" ? ([...rows[index].note.matchAll(/check not passed: ([^;]+)/g)].pop()?.[1] ?? "").split(" + ").map((x) => x.trim()).filter((x) => x && x !== "one sound, no hole") : [];
  if (otherFailed.length) fail(`${name} failed ${otherFailed.join(" + ")}, which is no check of its shape: its remake is due by the kit already (kit/addenda/008, section 3.1). Nothing was written.`);
  const described = flag("described");
  const may = mayRuleOut(r, { described: typeof described === "string" ? described : "" });
  if (!may.ok) fail(`Not written: ${may.why}. Nothing was written and no remake comes due.`);
  const flat = (x) => String(x).replace(/\s+/g, " ").replace(/;/g, ",").trim();
  const heard = typeof described === "string" && described.trim() ? `; the blind descriptions (STATED by a tool, not a hearing): ${flat(described)}` : "";
  const how = r.state === "trimmed, named" ? `it passed only with a late sound trimmed away, and ${words}: it does not ship so` : "it failed and no trim mends it";
  rows[index].note = `${rows[index].note}; ${ROADS_TRIED} (${mtNow()}: ${flat(none)}): check not passed: one sound, no hole; ${NO_CUT_PASSES} (${flat(measure)}, ${how}${heard})`;
  writeLedger(P.ledger, rows);
  fs.mkdirSync(P.records, { recursive: true });
  const recordFile = path.join(P.records, `${id}.md`);
  const old = fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8") : `# ${id}\n`;
  const at = old.indexOf(MARK.start);
  const section = [
    `## \`${name}\`: the roads at no cost, tried with no call (${mtNow()})`,
    "",
    `- The rule: \`kit/addenda/008-no-cost-roads-before-a-remake.md\`, section 3.2; the manager's calls M16${named ? `, M44 and M47 (the row: ${NAMED_APART[id]})` : ""}; the lead's Decisions B22 and B141`,
    `- The row: ${words}. Sounds like (the spec, not edited): ${row.sounds_like}. Must not: ${row.must_not}`,
    `- MEASURED: ${measure}. The config's oneSilenceMaxSeconds is ${E.checks.oneSilenceMaxSeconds} s; a row's own number may be ${r.maxSeconds} s at the most`,
    `  - ${r.whole.pass ? "PASS" : "FAIL"}: one sound, no hole, as the take came back: ${r.whole.detail}`,
    ...(r.ticks ? [`  - With the late stretches under 0.05 s trimmed away (${r.ticks.ticks.map((k) => `${f(k.start)} s for ${f(k.seconds, 3)} s`).join(", ")}; the main sound ends at ${f(r.ticks.end)} s and ${f(r.ticks.hole)} s of silence follow): ${r.afterTrim.pass ? "PASS" : "FAIL"}: ${r.afterTrim.detail}`] : []),
    `- The first road (the row's own number): ${!several ? "not this row's road" : r.mayOwn ? "open by the measure; closed by the blind description" : "closed by the measure"}. The take is not cut inside`,
    ...(heard ? [`- The blind descriptions, word for word (STATED by a tool, not a hearing): ${flat(described)}`] : []),
    `- Why no road passes: ${flat(none)}`,
    `- Written on the take's ledger row: check not passed: one sound, no hole; ${NO_CUT_PASSES}. ${isRemake ? "This is the row's one remake: there is no second remake (kit/12-SOUND.md, section 4)" : "Its one remake is due now"}. No call was made and no credits were spent`,
    "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
    "",
  ].join("\n");
  fs.writeFileSync(recordFile, at >= 0 ? `${old.slice(0, at).trimEnd()}\n\n${section}\n${old.slice(at)}` : `${old.trimEnd()}\n\n${section}`);
  const st = unitState(rows, id, "sound", take, E.paidRetries);
  console.log(`WRITTEN on the ledger row of ${name}: check not passed: one sound, no hole; ${NO_CUT_PASSES}. No call was made. The record: ${rel(recordFile)}.`);
  if (st.state === "remake due") console.log(`  Take ${take} of ${id} is now due its one remake, before anything else in the order. The loop buys it first: SOUND_CREDENTIAL='<handle>' node pipeline/sound/buyer.mjs --calls 1 --kind sound . By hand: pplx credentials run '<handle>' -- node pipeline/sound/sound.mjs buy --id ${id} --take ${take} --remake "failed check, one sound, no hole"`);
  else console.log(`  Take ${take} of ${id} is now ${st.state}${st.why ? ` (${st.why})` : ""}. ${st.state === "failed" ? "No further call is made for it: send the lead the row and both measures." : ""}`);
};

const commands = { roads: cmdRoads, gate: cmdGate, events: cmdEvents, judge: cmdJudge, recheck: cmdRecheck, account: cmdAccount, models: cmdModels, ledger: cmdLedger, check: cmdCheck, plan: cmdPlan, next: cmdNext, ship: cmdShip, buy: cmdBuy, scene: cmdScene };
if (!commands[command]) fail(`npm run sound -- <${Object.keys(commands).join(" | ")}>. Read the head of pipeline/sound/sound.mjs.`);
commands[command]();
