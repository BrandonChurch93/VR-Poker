// Offline evidence only. No buyer import, credential, fetch, encoder or output file.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { checkLedger, openRows, parseCsv, runningTotal } from "../../pipeline/sound/lib/ledger.mjs";
import { makePlan, unitState } from "../../pipeline/sound/lib/plan.mjs";
import { eventKind, eventsOf, THIRD_BUY_ROWS } from "../../pipeline/sound/lib/pieces.mjs";
import { REST9 } from "../../pipeline/sound/lib/rest.mjs";
import { BREATH9, isNoWord, stopStartOf } from "../../pipeline/sound/lib/noword.mjs";
import { NOT_SILENT_MIN_DB } from "../../tools/lib/audiochecks.mjs";

const receipts = "ed4f587ae85426893b5f85e65f92d239da84c14f";
const queue = "5533471b7f706cc6604c90f23486e1ffbaa88b34";
const game = "d320ddce63590c5e72df56afffb11176b0a5fa79";
const join = "0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523";
const root = fileURLToPath(new URL("../../", import.meta.url));
const git = (...args) => execFileSync("git", ["--no-lazy-fetch", ...args], { cwd: root, maxBuffer: 16 << 20 });
const blob = (rev, path) => git("cat-file", "blob", rev + ":" + path);
const text = path => blob(game, path).toString();
const json = path => JSON.parse(text(path));
const sha = b => createHash("sha256").update(b).digest("hex");
const proposal = JSON.parse(readFileSync(new URL("./proposals.json", import.meta.url)));

const holds = {
  "F1.13": "B4243 breath scope only. B4289 did not add the triple-puff token. Three cigar.draw marks already supply tobacco, not breath.",
  "F1.15": "B4285: two misses, 2 and 0 notes vs 3. Counter fixed; neither ships, no third.",
  "F1.17": "B4493 pair spent after two earlier calls. B4697 excludes fourth: pitched 54/149 vs 5% breath limit. D2.r04 is not a replacement.",
  "F1.21": "B846: no listed inhale. Exhalation and speech are not alternatives.",
  "F1.28": "B854/B4173: effect proposal only; no catalog entry or playable click.",
  "F1.30": "B854/B4173/B4243: held physical effect, no catalog entry or contact trigger.",
  "F1.39": "B4243: no authorized off-key tune string. Radio-off witness is not a recording; no F1.38 or music substitution.",
  "F1.40": "B4243/B4285: unbought, requires F1.15 pass; 4 s maximum is not a guaranteed same-track lull.",
  "F1.44": "B4285: six knock marks already use table.fingertap. Do not buy, duplicate or count a voice.",
  "tape.load": "M44/008: 1.19 s failed blind review; 1.75 s exceeds 1.5 s exception. B4155 no third; no internal splice, buttons or M50 calls."
};

// These actions describe review evidence or a future test, never a new request.
const treatment = {
  "F1.13": ["token-unavailable", "Retain only the three existing draws (shown bluff steps 4/11/18); separate breath remains unsupplied. No concatenation or reuse of F1.12."],
  "F1.15": ["exhausted", "Preserve audio/trials/b4285/F1.15.first-then-second.wav for human review only. Do not relax note, gap or 3.53 s limits."],
  "F1.17": ["excluded", "Keep the pool and exclusion untouched. Only the existing b4697 comparison is review evidence; neither pilot is a new road."],
  "F1.21": ["token-unavailable", "Keep the silent visible reaction at another shown two-pair-or-better loss when Vince did not win. Do not infer an inhale from the allowed breath spelling."],
  "F1.28": ["catalog-hold", "Resolve the composite-event conflict and prove the idle edge, with a negative stopped-pick control, before a catalog decision."],
  "F1.30": ["catalog-hold", "Require carried-glass contact, later swallow, and interruption controls. A missing or cut sip contributes no delayed sound."],
  "F1.39": ["no-approved-string", "Keep the non-late quiet radio-off witness. Require natural onset evidence separately; a constructed witness is insufficient."],
  "F1.40": ["prerequisite-failed", "Keep after=F1.15 and no purchase. Preserve the quiet, non-late same-radio-piece witness; a station change cancels it."],
  "F1.44": ["already-sounded", "Check six existing table.fingertap events per complete drum, none doubled. Keep rail placement and seat fallback. No register reclassification."],
  "tape.load": ["exhausted", "Keep door-open play and tape.buttons separate. Preserve both failed originals and closed parts gate. Rocket exception does not apply."]
};

function history() {
  const handover = text("pipeline/sound/HANDOVER.md");
  const earlier = text("pipeline/sound/scratch/look/mend/b4057/cutfirst.txt");
  const record = text("audio/records/talk.F1.17.md");
  for (const gap of ["0.60", "0.65", "0.29"]) assert(record.includes("gaps of " + gap + " s"));
  assert(handover.includes("A (take 1): 1.12 s") && handover.includes("B (take 2): 1.14 s"));
  assert(earlier.includes("14 of 73") && earlier.includes("9 of 76"));
  assert(text("audio/trials/b4697/README.md").includes("54 of 149"));
  assert.equal(BREATH9.maxPitchedIn100, 5);
  assert(json("pipeline/sound/rest/out-on-the-leads-word.json").rows.some(r => r.take === "F1.17.take1.fourth"));
  const tape = text("audio/records/tape.load.md");
  assert(tape.includes("closed by the blind description") && tape.includes("1.190 s") && tape.includes("1.750 s"));
  const hum = text("audio/records/talk.F1.15.md");
  assert(hum.includes("2 notes, under 3") && hum.includes("0 notes, under 3"));
  return {
    f117: {
      originalsGapSeconds: [0.60, 0.65],
      B2795: "1.12/1.14 s halves passed burst checks. Tool A: Sigh unresolved; B: Whew passed. Measurement only.",
      B4117: "0.87/0.90 s first bursts: 14/73 and 9/76 voiced at 70–400 Hz. Not the later BREATH9 metric.",
      B4493: "Third gap 0.29 s below 0.30 s single-cut criterion. Fourth passed stop-start, then removed.",
      B4697: "54/149 pitched at 55–400 Hz; limit 5%. audio/trials/b4697/D2.r04.then.F1.17.wav is a comparison only."
    }
  };
}

export function reconcile(csv, config) {
  const e = config.elevenlabs, rows = parseCsv(csv);
  assert.equal(e.paidCallsOpen, false);
  assert.equal(e.authorizedCredits, 26400);
  assert.equal(e.cap, e.authorizedCredits);
  assert.equal(rows.length, 855);
  assert.deepEqual(openRows(rows), []);
  assert.deepEqual(checkLedger(rows, e.authorizedCredits), { total: 25486, faults: [] });
  assert.equal(runningTotal(rows.slice(0, 842)), 25407);
  assert.equal(sha(csv), "9f946edaf4783d25847e5252d536a02dcac9f687eda7214cb7cc34a4afb59b35");
  return rows;
}

// Compare original bytes and cut duration without decoding, mixing or hearing.
function duration(b) {
  assert.equal(b.toString("ascii", 0, 4), "RIFF");
  assert.equal(b.readUInt32LE(4) + 8, b.length);
  assert.equal(b.toString("ascii", 8, 16), "WAVEfmt ");
  assert.deepEqual([b.readUInt16LE(20), b.readUInt16LE(22), b.readUInt32LE(24), b.readUInt16LE(34)], [1, 1, 48000, 16]);
  const p = b.indexOf("data", 36);
  assert(p >= 36 && b.readUInt32LE(p + 4) + p + 8 === b.length);
  return b.readUInt32LE(p + 4) / 96000;
}

export function checkReceipt(r, order, meta, voice) {
  const cost = +r.credits_charged;
  assert.equal(r.row_id, order.id);
  assert.equal(r.kind, "voice");
  assert.equal(r.model, "eleven_v4");
  assert.equal(meta.piece, order.id);
  assert.equal(meta.take, order.id + ".take1");
  assert.equal(meta.output_format, "pcm_48000");
  assert.equal(meta.model_sent, r.model);
  assert.equal(meta.history.found, true);
  assert.equal(meta.history.model_id, r.model);
  assert(meta.history.request_id && meta.history.request_id === meta.headers["request-id"]);
  assert(meta.history.history_item_id && meta.history.history_item_id === meta.headers["history-item-id"]);
  assert.equal(meta.history.charged, cost);
  assert.equal(+meta.headers["character-cost"], cost);
  assert.deepEqual(meta.inputs, [{ text: order.sentAs, voice_id: voice }]);
  assert.equal(+r.seconds_or_characters, order.sentAs.length);
  assert(r.note.includes("sent as " + order.sentAs + ")"));
}

function originals(rows, first, e, lines) {
  const ordered = first.rows.filter(a => a.ordered?.startsWith("B16826,"));
  assert.equal(ordered.length, 13);
  const requests = new Set();
  const cuts = new Set(git("ls-tree", "--name-only", receipts + ":audio/voice/cuts").toString().split("\n"));
  return ordered.map((a, i) => {
    const id = a.id, r = rows[842 + i], voice = e.voices[a.man].id;
    assert.equal(lines.find(l => l.id === id)?.speaker, a.man);
    const base = "audio/voice/source/" + id + ".take1";
    const meta = JSON.parse(blob(receipts, base + ".json"));
    checkReceipt(r, a, meta, voice);
    assert(!requests.has(meta.history.request_id));
    requests.add(meta.history.request_id);
    const wav = blob(receipts, base + ".wav");
    const sourceSeconds = duration(wav);
    assert(sourceSeconds > 0);
    const passed = r.note.endsWith("checks passed");
    for (const ext of [".json", ".wav"]) assert.equal(cuts.has(id + ext), passed, id);
    const out = { id, charged: +r.credits_charged, sourceSha256: sha(wav), passed };
    if (!passed) {
      assert.equal(id, "F1.41");
      assert.match(r.note, /check not passed: .*stop-start/);
      const record = blob(receipts, "audio/records/talk.F1.41.md").toString();
      assert(record.includes("2 bursts of 0.61, 0.56 s, gaps of 0.50 s"));
      const bursts = { lengths: [.61, .56], gaps: [.50] };
      assert(stopStartOf(bursts).named);
      return { ...out, bursts, status: "B16826 measured miss, no cut; only one alternate after first pass with fresh authorization. No retry here." };
    }
    const cut = "audio/voice/cuts/" + id, m = JSON.parse(blob(receipts, cut + ".json"));
    assert(m.id === id && m.take === meta.take && m.voice_id === voice && m.model === r.model);
    assert(m.speaker === a.man && m.text_sent === a.sentAs && m.scene.file === base + ".wav");
    assert(m.seconds > 0 && m.scene.start >= 0 && m.scene.end <= sourceSeconds + 1 / 48000);
    assert(m.noWord.bursts.count > 0 && m.pulses.length > 0);
    const kept = blob(receipts, cut + ".wav");
    assert(Math.abs(duration(kept) - m.seconds) <= 1 / 48000);
    return { ...out, cutSha256: sha(kept), seconds: m.seconds };
  });
}

// Fixture contract only. These are existing action clocks, not audio callbacks.
export function edge(id, f, clock) {
  if (!f || f.man !== "Vince" || f.quiet !== true || f.continuous !== true || f.interrupted !== false ||
      f.first !== true || !Array.isArray(f.mouth) || f.mouth.length !== 3 ||
      ![0, 1, 2].every(i => Number.isFinite(f.mouth[i])) ||
      !Number.isSafeInteger(f.tick) || !Number.isSafeInteger(f.since) || f.since < 0 || f.tick < f.since) return false;
  if (id === "F1.28") return f.action === "idle" && f.act === id && f.actSince === f.tick &&
    f.tick - f.since === clock.idleEdge && f.home === true && f.pickMoving === true && f.tellOrRecent === false;
  const s = clock.sips[f.drawn];
  return id === "F1.30" && f.action === "sip" && Object.hasOwn(clock.sips, f.drawn) && f.glassCarried === true &&
    f.previousStep === s.top - 1 && f.step === s.top && f.tick - f.since >= s.top * clock.k;
}

// Hypothetical annotated *heard* marks in ticks from the edge, not generated
// audio, syllable counts, trigger times or a way to approve a take.
export function fits(id, frame, marks, clock) {
  if (!edge(id, frame, clock) || !Array.isArray(marks) || marks[0]?.at !== 0) return false;
  const limit = id === "F1.28" ? clock.idleEndExclusive - clock.idleEdge :
    (clock.sips[frame.drawn].back - frame.step) * clock.k;
  if (marks.length < 2 || marks.length > 3) return false;
  for (const [i, m] of marks.entries()) {
    if (!Number.isInteger(m?.at) || !Number.isInteger(m.until) || m.until <= m.at ||
        m.until > limit || (i && m.at < marks[i - 1].until)) return false;
  }
  if (id === "F1.28") return marks.every(m => m.what === "wood tick");
  return marks.length === 2 && marks[0].what === "sip" && marks[1].what === "swallow" &&
    marks[1].at === (clock.sips[frame.drawn].lowers - frame.step) * clock.k;
}

function effects(config, ledger, catalog, manifest) {
  const p = proposal, historical = json("pipeline/sound/proposals/sounds-vince-F1.28-F1.30.json");
  assert(p.active === false && p.authorizedCalls === 0 && p.cases.length === 2);
  assert(p.model === config.elevenlabs.soundModel && p.model === catalog.model);
  assert(p.route.kind === "sound" && !p.route.voiceAlias && !p.route.mouthPulse && !p.route.loop);
  const { tickHz, puppetStepHz } = config.clock, k = tickHz / puppetStepHz;
  const sips = json("src/scenes/vince/built/seconds.json").sips;
  const settle = +text("src/scenes/men/drawn.ts").match(/TELL_SETTLE_STEPS = (\d+)/)[1];
  const span = +text("src/faces/acts.ts").match(/ACT_SECONDS = ([\d.]+)/)[1] * tickHz;
  const clock = { tickHz, k, idleEdge: settle * k + 1, idleEndExclusive: settle * k + span, sips };
  const tuning = text("src/sound/tuning.ts");
  const softest = +tuning.match(/softestGain: ([\d.]+)/)[1];
  const spread = +tuning.match(/levelSpreadDb: ([\d.]+)/)[1];
  assert(text("src/sound/log.ts").includes("Math.pow(TUNING.softestGain, 1 - clamp01(force))"));
  const rows = historical.rows;
  const plan = makePlan({ config, sounds: rows, pieces: [], lines: [], ledger });
  const order = plan.rows.find(o => o.key === "order3");
  const cases = rows.map((r, i) => {
    const c = p.cases[i];
    assert(c.id === r.id && c.script === r.script_row && r.loop === false);
    assert(!catalog.sounds.some(a => a.id === r.id) && !manifest.items[r.id]);
    assert(!ledger.some(a => a.row_id === r.id));
    const units = order.units.filter(u => u.id === r.id);
    assert(units.length && units.every(u => u.state === "waiting"));
    const calls = units.map(u => ({ seconds: u.amount, planned: u.cost }));
    const { id, group, kind, seconds, takes, keep, sounds_like, must_not, prompt, prompt_influence } = r;
    // Bounds before distance, ducking, room and master. No level inferred from absent audio.
    const trim = config.mix.trimDb[id] ?? 0;
    const gainRange = [-spread, spread].map(db =>
      +Math.min(1, softest ** (1 - c.force) * 10 ** ((db + trim) / 20)).toFixed(6));
    return { ...c, group, kind, seconds, takes, keep, sounds_like, must_not, prompt, prompt_influence,
      proposedLogGainRange: gainRange, trimDb: trim,
      historicalCatalogCredits: seconds * takes * catalog.credits_per_second,
      plannerClassification: eventKind(r).kind,
      plannerWords: kind === "perf" ? eventsOf(r)[0].words : prompt,
      protectedComposite: false, hypotheticalOnly: calls,
      cost: calls.reduce((sum, u) => sum + u.planned, 0), eligible: false };
  });
  assert.equal(order.atPrice, cases.reduce((sum, c) => sum + c.cost, 0));
  return { ...p, clock, cases, creditsPerSecond: plan.prices.sound, hypotheticalFirstPass: order.atPrice,
    limits: { silentUnderDb: NOT_SILENT_MIN_DB, quietUnderDb: config.elevenlabs.checks.peakMinDb,
      voiceAboveRestDb: config.mix.voiceOverRestMinDb, truePeakMaxDb: config.mix.truePeakMaxDb } };
}

export function audit() {
  const config = json("config/showcase.json"), e = config.elevenlabs;
  const csv = blob(receipts, "audio/LEDGER.csv").toString();
  const rows = reconcile(csv, config), total = runningTotal(rows);
  assert(blob(join, "audio/LEDGER.csv").toString() === csv);
  for (const path of ["public/audio/manifest.json", "config/showcase.json", "src/sound", "src/faces",
    "pipeline/sound/lib", "sound/sounds.json", "src/scenes/vince/built/seconds.json"]) {
    const [before, after] = git("rev-parse", game + ":" + path, join + ":" + path).toString().trim().split("\n");
    assert.equal(before, after, path);
  }
  const dev = text("audio/LEDGER.csv");
  assert(csv.startsWith(dev) && runningTotal(parseCsv(dev)) === 25474);
  const paper = blob(queue, "out/B15727/QUEUE.md").toString();
  assert.equal(sha(paper), "b2cc2ccf875fdc6a8de5f139fc13679134de1f66952e700b4a6d4f58f27e5f63");
  const ids = Array.from(paper.matchAll(/^\| (F1\.\d\d|tape\.load) [|]/gm), m => m[1]);
  const manifest = json("public/audio/manifest.json"), lines = json("script/lines.json");
  const missing = lines.filter(l => l.block === "F1" && !manifest.items[l.id]).map(l => l.id);
  assert(!manifest.items["tape.load"]);
  assert.deepEqual(ids, [...missing, "tape.load"]);
  const first = json("pipeline/sound/rest/first.json");
  const takes = originals(rows, first, e, lines);
  assert.deepEqual(takes.filter(t => !t.passed).map(t => t.id), ["F1.41"]);
  const remaining = ids.filter(id => !takes.some(t => t.id === id));
  assert.deepEqual(remaining, Object.keys(holds));
  const listed = id => first.rows.find(a => a.id === id);
  assert(!listed("F1.13") && !listed("F1.39") && !isNoWord("pfftpfftpfft", e.checks.sameWords.wordless.syllables));
  assert.deepEqual(first.heldByTheLead.map(a => a.id), ["F1.21", "F1.28", "F1.30"]);
  assert(listed("F1.40").after === "F1.15" && listed("F1.15").seconds === 3.53 && listed("F1.40").seconds === 4);
  assert(manifest.notShipped.some(a => a.row === "F1.17" && a.outOnTheLeadsWord));
  assert.match(text("src/sound/gesture-approval.ts"), /const approved: readonly Acceptance\[\] = \[\]/);
  assert(manifest.items["table.fingertap"] && manifest.items["cigar.draw"]);
  assert.match(text("src/sound/system.ts"), /action: "drum the rail", mark: "knock", id: "table.fingertap"/);
  assert.equal(unitState(rows, "tape.load", "sound", 1).state, "failed");
  assert(!THIRD_BUY_ROWS.includes("tape.load"));
  assert.match(text("pipeline/sound/lib/parts.mjs"), /export const M50_OPEN = false;/);
  const gaps = remaining.map(id => {
    const past = rows.filter(r => r.row_id === id);
    const [status, next] = treatment[id];
    return { id, calls: past.length, charged: runningTotal(past), eligible: false, status, reason: holds[id], next };
  });
  return { scope: { game, receipts, queue, join }, eligibleCalls: [], hearing: "UNKNOWN",
    credits: { ledgerSha256: sha(csv), rows: rows.length, historicalOverrunAt842: 25407 - 25000,
      total, chargedOriginals: runningTotal(rows.slice(842)), authorizedTotal: e.authorizedCredits,
      generalRoom: e.authorizedCredits - total, b4173Stop: REST9.b4173.budget, b4173Room: REST9.b4173.budget - total },
    manifestGapsAtGame: ids.length, approvalsAtGame: 0, originals: takes, gaps, historicalEvidence: history(),
    proposals: effects(config, rows, json("sound/sounds.json"), manifest) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  assert.equal(process.argv.length, 2, "No action options. This report can never authorize a call.");
  console.log(JSON.stringify(audit(), null, 2));
}
