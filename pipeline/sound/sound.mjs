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
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { readLedger, writeLedger, runningTotal, openRows, mayBuy, planRow, closeRow, checkLedger, measuredPrice, num } from "./lib/ledger.mjs";
import { checkSound, cutPerf, clipRuns, peak, db } from "../../tools/lib/audiochecks.mjs";
import { sceneInputs, sceneCharacters, planCuts, checkCuts, clippedRows, directionEvidence, wordlessFiller } from "./lib/scene.mjs";
import { channelRatio, ratioSays } from "./lib/raw.mjs";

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
const base = dry ? path.join(root, "out/work/sound/dry") : root;
const P = {
  ledger: path.join(base, "audio/LEDGER.csv"),
  source: path.join(base, "audio/sfx/source"),
  records: path.join(base, "audio/records"),
  format: path.join(base, "audio/FORMAT.json"),
  voiceSource: path.join(base, "audio/voice/source"),
  voiceCuts: path.join(base, "public/audio/voice"),
};
const config = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
const E = config.elevenlabs;
const API = "https://api.elevenlabs.io";

const fail = (message, code = 1) => {
  console.error(message);
  process.exit(code);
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
process.on("exit", () => fs.rmSync(tmpDir, { recursive: true, force: true }));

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
  const bodyFile = path.join(tmpDir, `body-${Date.now()}.json`);
  const headFile = path.join(tmpDir, `head-${Date.now()}.txt`);
  fs.writeFileSync(bodyFile, JSON.stringify(body));
  const r = spawnSync("curl", ["-sS", "--max-time", "600", "-X", "POST", "-H", "Content-Type: application/json", "--data-binary", `@${bodyFile}`, "-D", headFile, "-o", outFile, "-w", "%{http_code}", API + route], { encoding: "utf8" });
  return { status: Number((r.stdout || "").trim()) || 0, headers: readHeaders(headFile), curlExit: r.status, curlError: (r.stderr || "").trim().slice(0, 200) };
};

let dryLeft = 100000;
const readAccount = () => {
  if (dry) return { tier: "dry run", used: 0, limit: 100000, left: dryLeft };
  const { status, json, curlError } = getJson("/v1/user/subscription");
  if (status !== 200 || !json || typeof json.character_limit !== "number") fail(`The account could not be read (HTTP ${status}${curlError ? `; ${curlError}` : ""}). Nothing was bought.`);
  return { tier: json.tier, used: json.character_count, limit: json.character_limit, left: json.character_limit - json.character_count };
};

// ---- sound files ----

const wavHeader = (bytes, rate, channels) => {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + bytes, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * channels * 2, 28);
  h.writeUInt16LE(channels * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(bytes, 40);
  return h;
};
/** Decodes any kept file to its channels as Float32Arrays, at its own rate. */
const decode = (file) => {
  const probe = spawnSync("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate,channels", "-of", "json", file], { encoding: "utf8" });
  const stream = JSON.parse(probe.stdout || "{}").streams?.[0];
  if (!stream) fail(`The file does not decode: ${rel(file)}`, 3);
  const rate = Number(stream.sample_rate);
  const channels = Number(stream.channels);
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-acodec", "pcm_f32le", "pipe:1"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) fail(`The file does not decode: ${rel(file)}`, 3);
  const all = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.byteLength / 4));
  const n = Math.floor(all.length / channels);
  const chans = Array.from({ length: channels }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < channels; c++) chans[c][i] = all[i * channels + c];
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let c = 0; c < channels; c++) s += chans[c][i];
    mono[i] = s / channels;
  }
  return { rate, channels, chans, mono, seconds: n / rate };
};
const loudness = (file) => {
  const r = spawnSync("ffmpeg", ["-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" });
  const text = r.stderr || "";
  const tail = text.slice(text.lastIndexOf("Summary:"));
  const lufs = Number((tail.match(/I:\s*(-?[\d.]+) LUFS/) || [])[1]);
  const truePeak = Number((tail.match(/Peak:\s*(-?[\d.]+) dBFS/) || [])[1]);
  return { lufs, truePeak };
};
const sha = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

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
  console.log(`This project: ${runningTotal(rows)} of ${E.cap} credits spent in ${rows.length} ledger rows.`);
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
  console.log(`ElevenLabs credits spent: ${runningTotal(rows)} of ${E.cap}`);
};

const cmdCheck = () => {
  const rows = readLedger(P.ledger);
  const { total, faults } = checkLedger(rows, E.cap);
  const kept = [];
  for (const dir of [P.source, path.join(base, "audio/voice/source")]) if (fs.existsSync(dir)) for (const name of fs.readdirSync(dir)) kept.push(name);
  for (const name of kept) {
    const id = name.replace(/(\.take\d+(\.remake)?)?\.[a-z0-9]+$/i, "");
    if (!rows.some((r) => r.row_id === id && num(r.credits_charged) !== null)) faults.push(`the kept file ${name} has no closed row in the ledger`);
  }
  console.log(`Ledger: ${rows.length} rows, ${total} of ${E.cap} credits, ${kept.length} kept files.`);
  for (const x of faults) console.log(`  FAULT: ${x}`);
  console.log(faults.length ? "The ledger does not add up." : "The ledger adds up.");
  process.exit(faults.length ? 2 : 0);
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

const orderGuard = (rows, id) => {
  if (flag("order-open")) return;
  const bought = (rowId) => rows.some((r) => r.row_id === rowId && num(r.credits_charged) > 0 && !/failed|refused|cut off/i.test(r.note));
  if (id === E.priceTest.sound) return;
  if (!bought(E.priceTest.sound)) fail(`The order (elevenlabs.order): the price test, the sound ${E.priceTest.sound}, is bought first. Nothing was bought.`);
  fail(`The order (elevenlabs.order): after the price test come the two early talk pieces (${config.faces.earlyPieces.join(", ")}), and nothing else is bought in Phase 0. The rest of the order is opened by the owner of pipeline/sound/ from Phase 2. Nothing was bought.`);
};

const cmdBuy = () => {
  needWrapper();
  const id = flag("id");
  const row = sounds().find((s) => s.id === id);
  if (!row) fail(`No sound row "${id}" in sound/sounds.json. Nothing was bought.`);
  let rows = closeCutOff(readLedger(P.ledger));
  orderGuard(rows, id);

  // Which take this is, and whether it may be bought (kit/12-SOUND.md, sections 4 and 5).
  const mine = rows.filter((r) => r.row_id === id);
  const good = mine.filter((r) => num(r.credits_charged) > 0 && !/failed call|refused/i.test(r.note));
  const remake = flag("remake");
  const retry = flag("retry");
  let take = Number(flag("take", 0)) || good.filter((r) => !/remake/i.test(r.note)).length + 1;
  let why = `take ${take} of ${row.takes}`;
  if (remake) {
    take = Number(flag("take", 0)) || Math.max(1, good.filter((r) => !/remake/i.test(r.note)).length);
    if (remake === true) fail('A remake needs its reason: --remake "<which check failed>". Nothing was bought.');
    if (mine.some((r) => new RegExp(`remake of take ${take}\\b`).test(r.note))) fail(`Take ${take} of ${id} has had its one remake. It is marked failed and the manager is told (kit/12-SOUND.md, section 4). Nothing was bought.`);
    why = `remake of take ${take} of ${row.takes}: ${remake}`;
  } else if (retry) {
    if (retry === true) fail('A retry needs its reason: --retry "<what failed>". Nothing was bought.');
    const tries = mine.filter((r) => new RegExp(`retry of take ${take}\\b`).test(r.note)).length;
    if (tries >= E.paidRetries) fail(`Take ${take} of ${id} has had its ${E.paidRetries} retry. The manager is told (kit/12-SOUND.md, section 5). Nothing was bought.`);
    why = `retry of take ${take} of ${row.takes}: ${retry}`;
  } else if (take > row.takes) fail(`${id} names ${row.takes} take(s) and the ledger has them. Extra takes are only the ones Brandon asks for at Review stop 2. Nothing was bought.`);

  let format = formatNow().soundFormat;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const price = soundPrice(rows);
    const planned = id === E.priceTest.sound && measuredPrice(rows, "sound") === null ? E.priceTest.plannedCredits : Math.ceil(row.seconds * price);
    const may = mayBuy(rows, planned, E.cap);
    if (!may.ok) fail(`Not bought: ${may.why}. (kit/12-SOUND.md, section 5: tell the manager what is unmade and what it costs.)`, 4);
    const before = readAccount();
    const last = rows.filter((r) => num(r.account_remaining) !== null).pop();
    if (last && before.left !== num(last.account_remaining)) console.log(`Cross-check: the account has moved by ${before.left - num(last.account_remaining)} since the last ledger row (other projects spend from it too).`);
    if (before.left < planned) fail(`Not bought: the account has ${before.left} credits left and this call is planned at ${planned}. The manager is told.`, 4);

    const ownWords = remake && typeof flag("prompt") === "string" ? flag("prompt") : null;
    const promptSent = ownWords ?? row.prompt;
    const body = { text: promptSent, duration_seconds: row.seconds, prompt_influence: row.prompt_influence, loop: row.loop === true, model_id: E.soundModel };
    const planned_ = planRow(rows, { time_mt: mtNow(), row_id: id, kind: "sound", model: E.soundModel, seconds_or_characters: String(row.seconds), planned_credits: String(planned), note: `${why}; format ${format}; account before ${before.left}` });
    rows = planned_.rows;
    writeLedger(P.ledger, rows);
    console.log(`Planned ${planned} credits for ${id} (${why}); running total ${may.total} of ${E.cap}; the account has ${before.left}. Calling.`);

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
    let after = readAccount();
    for (let i = 0; i < 4 && !dry && res.status === 200 && before.left - after.left === 0; i++) {
      spawnSync("sleep", ["4"]);
      after = readAccount();
    }
    const drop = before.left - after.left;

    if (res.status !== 200) {
      const message = res.status ? errorText(raw) : `no answer (curl exit ${res.curlExit}: ${res.curlError})`;
      const charged = headerCost !== null && Number.isFinite(headerCost) ? headerCost : Math.max(0, drop);
      rows = closeRow(rows, planned_.index, { charged, accountRemaining: after.left, note: `failed call: HTTP ${res.status}, ${message.replace(/\s+/g, " ")}; charged by ${headerCost !== null ? "the API's header" : "the drop between the two reads"}` });
      writeLedger(P.ledger, rows);
      console.log(`The call failed: HTTP ${res.status}, ${message}. Charged ${charged}; the account has ${after.left}.`);
      const formatRefused = res.status >= 400 && res.status < 500 && /output.?format|pcm|subscription|tier|upgrade/i.test(message);
      const next = E.soundFormats[E.soundFormats.indexOf(format) + 1];
      if (attempt === 1 && formatRefused && charged === 0 && next && !retry) {
        fs.mkdirSync(path.dirname(P.format), { recursive: true });
        fs.writeFileSync(P.format, JSON.stringify({ soundFormat: next, measured: true, when: mtNow(), note: `The account (tier ${after.tier}) refused ${format}: ${message.replace(/\s+/g, " ")}. Nothing was charged. The next of elevenlabs.soundFormats is asked for from here on.` }, null, 1) + "\n");
        console.log(`The account does not allow ${format}; nothing was charged. Asking once more with ${next} (the one retry).`);
        why = `retry of take ${take} of ${row.takes}: the account refused the format ${format}`;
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
      kept = path.join(P.source, `${id}.take${take}${remake ? ".remake" : ""}.wav`);
      fs.writeFileSync(kept, Buffer.concat([wavHeader(bytes.length, rate, channels), bytes]));
    } else {
      kept = path.join(P.source, `${id}.take${take}${remake ? ".remake" : ""}.${ext}`);
      fs.writeFileSync(kept, bytes);
      shape = `${format}, kept as it came`;
    }
    const charged = headerCost !== null && Number.isFinite(headerCost) ? headerCost : Math.max(0, drop);
    const how = headerCost !== null ? "the API's character-cost header" : "the drop between the two account reads (the API reported no cost)";
    rows = closeRow(rows, planned_.index, { charged, accountRemaining: after.left, note: `charged by ${headerCost !== null ? "the API's header" : "the drop between the two reads"}; the account dropped ${drop}; kept ${path.basename(kept)}` });
    writeLedger(P.ledger, rows);
    if (!fs.existsSync(P.format) || !formatNow().measured) {
      fs.mkdirSync(path.dirname(P.format), { recursive: true });
      fs.writeFileSync(P.format, JSON.stringify({ soundFormat: format, measured: true, when: mtNow(), note: `The account (tier ${after.tier}) answered a sound call in ${format}.` }, null, 1) + "\n");
    }

    const d = decode(kept);
    const lines = checkSound(d.mono, d.rate, row, E.checks);
    if (d.channels > 1) {
      const runs = Math.max(...d.chans.map((c) => clipRuns(c, E.checks.clipRunSamples)));
      const i = lines.findIndex((l) => l.name === "no clipping");
      if (i >= 0) lines[i] = { name: "no clipping", pass: runs === 0, detail: `${runs} runs of ${E.checks.clipRunSamples} or more samples at full scale in the worse of ${d.channels} channels` };
    }
    const top = Math.max(...d.chans.map((c) => peak(c)));
    const loud = loudness(kept);
    const pieces = row.kind === "perf" ? cutPerf(d.mono, d.rate, E.checks) : [];
    const passed = lines.every((l) => l.pass);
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
      `## Take ${take}${remake ? ", the remake" : ""} (${mtNow()})`,
      "",
      `- Why this call: ${why}`,
      `- Tool and model: ElevenLabs sound effects, \`POST /v1/sound-generation\`, model \`${E.soundModel}\` sent as \`model_id\`${dry ? " (DRY RUN: no call was made)" : ""}`,
      `- Prompt as sent: "${promptSent}"${ownWords ? " (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)" : ""}`,
      `- Settings: duration_seconds ${row.seconds}, prompt_influence ${row.prompt_influence}, loop ${row.loop === true}, output_format ${format}`,
      `- Credits: planned ${planned}, charged ${charged} by ${how}; running total ${runningTotal(rows)} of ${E.cap}. The account read ${before.left} before and ${after.left} after (a drop of ${drop}). That is ${f(perAsked, 2)} credits a second asked for, ${f(perSecond, 2)} a second as measured; the stated price is ${E.statedPrices.soundCreditsPerSecond}`,
      `- Answer headers kept: ${Object.entries(res.headers).map(([k, v]) => `${k}: ${v}`).join("; ") || "none"}`,
      `- File kept: \`${rel(kept)}\` (${fs.statSync(kept).size} bytes, sha256 ${sha(kept).slice(0, 16)}); ${shape}`,
      `- Measured: ${f(d.seconds, 3)} s, ${d.rate} Hz, ${d.channels} channel${d.channels > 1 ? "s" : ""}; loudest sample ${f(db(top), 1)} dB; true peak ${f(loud.truePeak, 1)} dB; loudness ${f(loud.lufs, 1)} LUFS${overPeak ? `; over mix.truePeakMaxDb (${config.mix.truePeakMaxDb} dB), so it is turned down at no cost before it ships (not a failed take)` : ""}`,
      "- Checks that need no ears (`kit/12-SOUND.md`, section 6):",
      ...lines.map((l) => `  - ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`),
      ...(pieces.length ? [`- Pieces (cut at silences of ${E.checks.perfGapMinSeconds} s or longer): ${pieces.map((p, i) => `${i + 1}: ${f(p.start, 2)} to ${f(p.end, 2)} s`).join("; ")}`] : []),
      "- Blind description by a tool: not run",
      "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
      "",
    ].join("\n");
    fs.writeFileSync(recordFile, head + section);

    console.log(`Bought ${id}, ${why}. Charged ${charged} (${how}); planned ${planned}; the account dropped ${drop}.`);
    console.log(`  ${f(perAsked, 2)} credits a second asked for (stated: ${E.statedPrices.soundCreditsPerSecond}).${perAsked !== E.statedPrices.soundCreditsPerSecond ? " DIFFERENT FROM THE STATED PRICE: count the whole list again and tell the manager at once." : " The same as the stated price."}`);
    console.log(`  kept ${rel(kept)}: ${f(d.seconds, 3)} s, ${d.rate} Hz, ${d.channels} ch, peak ${f(db(top), 1)} dB, true peak ${f(loud.truePeak, 1)} dB, ${f(loud.lufs, 1)} LUFS`);
    for (const l of lines) console.log(`  ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
    console.log(`  record ${rel(recordFile)}; ledger ${rel(P.ledger)}: running total ${runningTotal(rows)} of ${E.cap}`);
    console.log(passed ? "Every machine check passed. Commit and push the ledger and the kept file before the next call." : 'A machine check failed: remake at once, once: --remake "<the check that failed>" (kit/12-SOUND.md, section 4). Commit and push first.');
    process.exit(passed ? 0 : 3);
  }
};

// ---- a conversation as one scene (kit/11-TALK.md, section 7) ----

const pieces = () => JSON.parse(fs.readFileSync(path.join(root, config.talk.reviewSet), "utf8")).pieces;
const voicePrice = (rows) => measuredPrice(rows, "voice") ?? E.statedPrices.voiceCreditsPerCharacter;

/** The service's own history item of a call (free to read): which model it says made the sound, and its charge. */
const historyOf = (requestId, sinceUnix, firstText) => {
  const { status, json } = getJson("/v1/history?page_size=20");
  if (status !== 200 || !json || !Array.isArray(json.history)) return { found: false, why: `the history could not be read (HTTP ${status})` };
  const pick = (h, by) => ({ found: true, by, history_item_id: h.history_item_id, request_id: h.request_id, model_id: h.model_id, source: h.source, charged: Number.isFinite(h.character_count_change_to - h.character_count_change_from) ? h.character_count_change_to - h.character_count_change_from : null });
  const byRequest = requestId ? json.history.find((h) => h.request_id === requestId) : null;
  if (byRequest) return pick(byRequest, "the request id");
  const recent = json.history.filter((h) => Number(h.date_unix) >= sinceUnix - 5 && ((typeof h.text === "string" && h.text.includes(firstText)) || (Array.isArray(h.dialogue) && h.dialogue.some((x) => x.text === firstText))));
  if (recent.length === 1) return pick(recent[0], "its time and its first text (the answer carried no request id that the history holds)");
  return { found: false, why: `the history's last ${json.history.length} items hold none for this call` };
};

/** Measures a kept scene, plans and checks its cuts, and writes one file a row with its timing data. No call is made. */
const measureScene = ({ key, stem, kept, answer, inputs, sceneRows }) => {
  const d = decode(kept);
  const cuts = planCuts(sceneRows, inputs, answer, d.mono, d.rate, E.checks);
  const lines = checkCuts(cuts, d.seconds, E.checks);
  const top = Math.max(...d.chans.map((c) => peak(c)));
  const runs = Math.max(...d.chans.map((c) => clipRuns(c, E.checks.clipRunSamples)));
  lines.unshift({ name: "not silent", pass: db(top) > E.checks.peakMinDb, detail: `the scene's loudest peak is ${f(db(top), 1)} dB (must be above ${E.checks.peakMinDb} dB)` });
  lines.unshift({ name: "no clipping", pass: runs === 0, detail: `${runs} runs of ${E.checks.clipRunSamples} or more samples at full scale` });
  const evidence = directionEvidence(cuts, config.talk.silentCharactersPerSecond);
  const aloud = evidence.filter((x) => x.verdict === "read aloud");
  const cannot = evidence.filter((x) => x.verdict === "cannot be told by timing");
  lines.push({ name: "no bracketed direction is spoken aloud, as far as timing can tell", pass: aloud.length === 0, detail: `before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (${config.talk.silentCharactersPerSecond}): ${evidence.map((x) => `${x.id} ${f(x.soundBeforeFirstWord, 2)} s against ${f(x.ifReadAloud, 2)} s`).join("; ")}; read aloud by this measure: ${aloud.length ? aloud.map((x) => x.id).join(", ") : "none"}; cannot be told by timing (the line opens with a wordless sound): ${cannot.length ? cannot.map((x) => x.id).join(", ") : "none"}. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears` });
  const clipped = clippedRows(cuts);
  const failedRows = [...new Set(cuts.filter((c) => !c.sounding || !c.edgeStartQuiet || !c.edgeEndQuiet || (c.boundaryAfter && !c.boundaryAfter.silent) || c.strays > 0 || clipped.includes(c.id) || c.sent.some((x) => x.kind === "w" && !Number.isFinite(x.s)) || aloud.some((x) => x.id === c.id)).map((c) => c.id))];
  const passed = lines.every((l) => l.pass);
  const loud = loudness(kept);

  // One file a row, each cut in silence, with a 5 ms fade at each end (in the silence, so no word is touched).
  fs.mkdirSync(P.voiceCuts, { recursive: true });
  const made = [];
  for (const c of cuts) {
    const out = path.join(P.voiceCuts, `${c.id}.wav`);
    const len = Math.max(0.02, c.cut.end - c.cut.start);
    const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", kept, "-ss", String(c.cut.start), "-t", String(len), "-af", `afade=t=in:st=0:d=0.005,afade=t=out:st=${Math.max(0, len - 0.005)}:d=0.005`, "-c:a", "pcm_s16le", out]);
    if (r.status !== 0) fail(`The cut of ${c.id} could not be written: ${String(r.stderr).slice(0, 200)}`, 3);
    const rel0 = (t) => (Number.isFinite(t) ? Math.round((t - c.cut.start) * 1000) / 1000 : null);
    const timing = {
      id: c.id,
      speaker: c.speaker,
      kind: c.kind,
      piece: key,
      take: stem,
      model: E.voiceModel,
      voice_id: c.voice_id,
      text_sent: c.text,
      scene: { file: rel(kept), start: Math.round(c.cut.start * 1000) / 1000, end: Math.round(c.cut.end * 1000) / 1000 },
      seconds: Math.round(len * 1000) / 1000,
      words: c.words ? { start: rel0(c.words.start), end: rel0(c.words.end) } : null,
      characters: c.sent.filter((x) => x.kind === "w" || x.kind === " ").map((x) => ({ c: x.c, start: rel0(x.s), end: rel0(x.e) })),
      matched: c.matched,
      note: "Times are in seconds from the start of this file. Characters are the spoken ones and the spaces between them; bracketed directions and sounds are left out.",
    };
    fs.writeFileSync(path.join(P.voiceCuts, `${c.id}.json`), JSON.stringify(timing, null, 1) + "\n");
    made.push({ c, out, len });
  }
  return { d, cuts, lines, top, failedRows, passed, loud, made };
};

/** One row's cut, as the record writes it. */
const cutLine = ({ c, len }) => `  - ${c.id} (${c.speaker}): cut ${f(c.cut.start, 3)} to ${f(c.cut.end, 3)} (${f(len, 3)} s)${c.words ? `; words ${f(c.words.start, 3)} to ${f(c.words.end, 3)}` : "; no words (a wordless sound)"}${c.boundaryAfter ? `; then ${c.boundaryAfter.silent ? `a silence of ${f(c.boundaryAfter.silence, 3)} s, cut at ${f(c.boundaryAfter.t, 3)}` : `NO SILENCE, cut at the quietest slice, ${f(c.boundaryAfter.t, 3)}`}` : ""}; file \`public/audio/voice/${c.id}.wav\``;

/** Cuts a kept scene again with no call: for when the cutting or a check was at fault and not the take. */
const recutScene = ({ key, sceneRows, inputs, reason }) => {
  const stem = [`${key}.take1.remake`, `${key}.take1`].find((x) => fs.existsSync(path.join(P.voiceSource, `${x}.json`)));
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
  const m = measureScene({ key, stem, kept, answer: take.answer, inputs, sceneRows });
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
    "- Wrong words by a speech-to-text check: not run",
    "- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)",
    "",
  ].join("\n");
  fs.writeFileSync(recordFile, (fs.existsSync(recordFile) ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n" : "") + section);
  console.log(`Cut the kept scene ${stem} again. No call, no credits. Why: ${reason}`);
  for (const { c, len } of m.made) console.log(`  ${c.id} ${c.speaker}: ${f(c.cut.start, 3)} to ${f(c.cut.end, 3)} (${f(len, 3)} s)${c.boundaryAfter ? `, then ${c.boundaryAfter.silent ? `silence ${f(c.boundaryAfter.silence, 3)} s` : "NO SILENCE"}` : ""}`);
  for (const l of m.lines) console.log(`  ${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
  console.log(`  rows cut again: ${moved.length ? "" : "none"}`);
  for (const l of movedLines) console.log(`  ${l}`);
  console.log(`  record ${rel(recordFile)}`);
  console.log(m.passed ? "Every machine check passed on the kept take." : "A machine check still fails on the kept take.");
  process.exit(m.passed ? 0 : 3);
};

const cmdScene = () => {
  if (!flag("recut")) needWrapper();
  const key = flag("piece");
  const piece = pieces().find((p) => p.key === key);
  if (!piece) fail(`No piece "${key}" in ${config.talk.reviewSet}. Nothing was bought.`);
  const all = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8"));
  const sceneRows = piece.ids.map((id) => all.find((l) => l.id === id));
  const missing = piece.ids.filter((_, i) => !sceneRows[i]);
  if (missing.length) fail(`The piece ${key} names rows that are not in script/lines.json: ${missing.join(", ")}. Nothing was bought.`);
  const inputs = sceneInputs(sceneRows, E.voices);
  const characters = sceneCharacters(inputs);
  // The script's own count, plus the ellipsis that follows each cue or wordless sound (the service refuses a bracketed tag alone).
  const wordless = sceneRows.filter((r) => r.kind !== "line").length;
  const counted = piece.characters + wordless * wordlessFiller.length;
  if (characters !== counted) fail(`The piece ${key} is counted at ${piece.characters} characters in ${config.talk.reviewSet}${wordless ? `, ${counted} with the ${wordlessFiller.length} characters that follow each of its ${wordless} wordless rows` : ""}; the texts to send add up to ${characters}. Nothing was bought.`);
  if (characters > E.dialogueMaxCharacters) fail(`The piece ${key} is ${characters} characters, over elevenlabs.dialogueMaxCharacters (${E.dialogueMaxCharacters}). It is cut into scenes first. Nothing was bought.`);

  // A second cut of a kept take buys nothing: it comes before every rule of buying.
  const recut = flag("recut");
  if (recut) {
    if (recut === true) fail('A second cut needs its reason: --recut "<why>".');
    return recutScene({ key, sceneRows, inputs, reason: recut });
  }

  let rows = closeCutOff(readLedger(P.ledger));
  const bought = (rowId) => rows.some((r) => r.row_id === rowId && num(r.credits_charged) > 0 && !/failed|refused|cut off|thrown away/i.test(r.note));
  if (!bought(E.priceTest.sound)) fail(`The order (elevenlabs.order): the price test, the sound ${E.priceTest.sound}, is bought first. Nothing was bought.`);
  if (!config.faces.earlyPieces.includes(key) && !flag("order-open")) fail(`The order (elevenlabs.order): after the price test come the two early talk pieces (${config.faces.earlyPieces.join(", ")}); the rest of the review talking comes after the game's sounds. Nothing was bought.`);
  if (rows.some((r) => r.kind === "voice" && /named another model/i.test(r.note))) fail(`A voice answer named a model other than ${E.voiceModel}. Nothing more is asked of the voices until the manager answers (kit/12-SOUND.md, section 5). Nothing was bought.`);

  // Takes: one. The one remake is the scene's whole call again (kit/11-TALK.md, section 7).
  const mine = rows.filter((r) => r.row_id === key && r.kind === "voice");
  const good = mine.filter((r) => num(r.credits_charged) > 0 && !/failed call|refused|thrown away/i.test(r.note));
  const remake = flag("remake");
  const retry = flag("retry");
  let why = "take 1 of 1";
  if (remake) {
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
    const before = readAccount();
    const last = rows.filter((r) => num(r.account_remaining) !== null).pop();
    if (last && before.left !== num(last.account_remaining)) console.log(`Cross-check: the account has moved by ${before.left - num(last.account_remaining)} since the last ledger row (other projects spend from it too).`);
    if (before.left < planned) fail(`Not bought: the account has ${before.left} credits left and this call is planned at ${planned}. The manager is told.`, 4);

    const body = { inputs, model_id: E.voiceModel };
    const planned_ = planRow(rows, { time_mt: mtNow(), row_id: key, kind: "voice", model: E.voiceModel, seconds_or_characters: String(characters), planned_credits: String(planned), note: `${why}; one scene of ${sceneRows.length} rows (${piece.ids.join(" ")}); format ${format}; account before ${before.left}` });
    rows = planned_.rows;
    writeLedger(P.ledger, rows);
    console.log(`Planned ${planned} credits for the scene ${key} (${why}; ${characters} characters in ${sceneRows.length} rows); running total ${may.total} of ${E.cap}; the account has ${before.left}. Calling.`);

    const answerFile = path.join(tmpDir, "answer.json");
    const startedUnix = Math.floor(Date.now() / 1000);
    let res;
    if (dry) {
      fs.copyFileSync(dryFile, answerFile);
      dryLeft -= planned;
      res = { status: 200, headers: { "character-cost": String(planned) }, curlExit: 0, curlError: "" };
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
    let after = readAccount();
    const told = (headerCost !== null && Number.isFinite(headerCost)) || (hist.found && Number.isFinite(hist.charged));
    for (let i = 0; i < 15 && !dry && res.status === 200 && !told && before.left - after.left === 0; i++) {
      spawnSync("sleep", ["5"]);
      after = readAccount();
    }
    const drop = before.left - after.left;
    const charged = headerCost !== null && Number.isFinite(headerCost) ? headerCost : hist.found && Number.isFinite(hist.charged) ? hist.charged : Math.max(0, drop);
    const how = headerCost !== null && Number.isFinite(headerCost) ? "the API's character-cost header" : hist.found && Number.isFinite(hist.charged) ? "the service's history item of the call" : "the drop between the two account reads (the API reported no cost)";

    if (!answered) {
      const message = res.status === 200 ? "the answer held no sound" : res.status ? errorText(answerFile) : `no answer (curl exit ${res.curlExit}: ${res.curlError})`;
      rows = closeRow(rows, planned_.index, { charged, accountRemaining: after.left, note: `failed call: HTTP ${res.status}, ${message.replace(/\s+/g, " ")}; charged by ${how}` });
      writeLedger(P.ledger, rows);
      console.log(`The call failed: HTTP ${res.status}, ${message}. Charged ${charged}; the account has ${after.left}.`);
      const formatRefused = res.status >= 400 && res.status < 500 && /output.?format|pcm|subscription|tier|upgrade/i.test(message);
      const next = E.soundFormats[E.soundFormats.indexOf(format) + 1];
      if (attempt === 1 && formatRefused && charged === 0 && next && !retry) {
        fs.writeFileSync(P.format, JSON.stringify({ ...formatNow(), voiceFormat: next, voiceMeasured: true, voiceWhen: mtNow(), voiceNote: `The account (tier ${after.tier}) refused ${format} for a voice scene: ${message.replace(/\s+/g, " ")}. Nothing was charged. The next of elevenlabs.soundFormats is asked for from here on.` }, null, 1) + "\n");
        console.log(`The account does not allow ${format} for a voice scene; nothing was charged. Asking once more with ${next} (the one retry).`);
        why = `retry of take 1 of 1: the account refused the format ${format}`;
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
    const stem = `${key}.take1${remake ? ".remake" : ""}`;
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

    const { d, cuts, lines, top, failedRows, passed, loud, made } = measureScene({ key, stem, kept, answer, inputs, sceneRows });
    const { audio_base64: _sound, ...rest } = answer;
    fs.writeFileSync(path.join(P.voiceSource, `${stem}.json`), JSON.stringify({ piece: key, take: stem, when: mtNow(), model_sent: E.voiceModel, model_named: named, output_format: format, inputs, headers: res.headers, history: hist, failedRows, answer: rest }, null, 1) + "\n");

    const perCharacter = charged / characters;
    fs.mkdirSync(P.records, { recursive: true });
    const recordFile = path.join(P.records, `talk.${key}.md`);
    const head = fs.existsSync(recordFile)
      ? fs.readFileSync(recordFile, "utf8").trimEnd() + "\n"
      : [`# talk.${key}: ${piece.name}`, "", `- Piece: \`${config.talk.reviewSet}\`, \`${key}\`: ${sceneRows.length} rows (${piece.ids.join(", ")}), ${characters} characters, voiced as one scene (\`kit/11-TALK.md\`, section 7)`, `- Voices: ${[...new Set(sceneRows.map((r) => r.speaker))].map((s) => `${s} \`${E.voices[s].id}\` (${E.voices[s].name})`).join("; ")}`, ""].join("\n");
    const section = [
      "",
      `## Take 1${remake ? ", the remake" : ""} (${mtNow()})`,
      "",
      `- Why this call: ${why}`,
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
      "- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence. The format the game loads is chosen by measurement later, and each file is made again from the same cut then",
      "- Wrong words by a speech-to-text check: not run",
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
    console.log(passed ? "Every machine check passed. Commit and push the ledger and the kept files before the next call." : 'A machine check failed: the scene is remade at once, once: --remake "<the check that failed>" (kit/11-TALK.md, section 7). Commit and push first.');
    process.exit(passed ? 0 : 3);
  }
};

const commands = { account: cmdAccount, models: cmdModels, ledger: cmdLedger, check: cmdCheck, buy: cmdBuy, scene: cmdScene };
if (!commands[command]) fail(`npm run sound -- <${Object.keys(commands).join(" | ")}>. Read the head of pipeline/sound/sound.mjs.`);
commands[command]();
