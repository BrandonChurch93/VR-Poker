// The loop of the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3; the lead's mail B514).
// One paid call at a time, down the order of pipeline/sound/restplan.mjs (the most plays in a night for each credit
// first), inside the job's ceiling. For each unit: the plan on paper (no call); the call through the saved
// credential; its ledger row; the take measured outside the wrapper (no call); the cuts that passed shipped into the
// two sets (no call); the gate's table; a commit; main fetched and merged; a push. Only then the next call.
//
//   SOUND_CREDENTIAL=<handle of the saved credential> node pipeline/sound/restbuyer.mjs --calls <n> [--minutes <m>] [--until <job credits>] [--mark <job credits>] [--second]
//
// --until: the run stops once the job's charged credits reach this number (the lead is written to there).
// --mark: the run stops BEFORE a unit whose planned credits would carry the job past this number (B997 (3)); the
//   plan's number is read against the mark before the call. A unit that ends exactly on the mark is bought.
// --second: the second pass. Only when no unit of the first pass that fits is left: each unit whose one take missed
//   a check is bought once more, once. A unit that misses twice is set aside and named (B514).
// The key is never seen here: `pplx credentials run <handle> -- node pipeline/sound/sound.mjs ...` adds it on the way out.
//
// --dry-dir <folder>: THE WHOLE LOOP WITH NO CALL (the lead's B524 (5); tests/sound.restloop.test.ts). The folder holds
//   its own ledger (audio/LEDGER.csv) and a file dry.json: { "unvoiced": [ids read as having no voice],
//   "answers": { "<unit>": "<file of a made-up answer>" }, "charge": { "<unit>": <a made-up charge> } }. The paid call
//   is replaced by `scene --rest <unit> --dry <answer> --dry-dir <folder>`, which measures the take as it goes.
//   Nothing is shipped, committed or pushed, no credential is read, and the repo's ledger is never written.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { readLedger, runningTotal, num } from "./lib/ledger.mjs";
import { REST9, isRest9Row, rest9Charged, restWalk, secondWhy, secondWhySetting, secondWhyKit, secondNowOrder, firstShips, kitRemakeOf, secondWhyKitNow, tagWordsHeard, OWN_GATE, ownGateDue } from "./lib/rest.mjs";
import { restNow } from "./restplan.mjs";
import { requirePaidCalls } from "./lib/spending.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2);
const flag = (name, fallback = null) => (args.indexOf(`--${name}`) >= 0 ? args[args.indexOf(`--${name}`) + 1] ?? true : fallback);
const dryDir = typeof flag("dry-dir") === "string" ? path.resolve(flag("dry-dir")) : null;
const policy = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")).elevenlabs;
if (!dryDir) requirePaidCalls(policy);
const dryPlan = dryDir ? JSON.parse(fs.readFileSync(path.join(dryDir, "dry.json"), "utf8")) : null;
const handle = process.env.SOUND_CREDENTIAL;
if (!handle && !dryDir) {
  console.error("SOUND_CREDENTIAL is not set: the handle of the saved ElevenLabs credential. Nothing was bought.");
  process.exit(1);
}
const maxCalls = Number(flag("calls", 1));
const until = Date.now() + Number(flag("minutes", 9)) * 60000;
const untilCredits = flag("until") ? Number(flag("until")) : Infinity;
// The lead's mail B997 (3), Dec 5, 2026, 12:58 PM MT: "the loop stops BEFORE a unit whose planned charge would carry
// Job 3 past the mark: read the plan's number against the mark before the call, not the log after it."
const markCredits = flag("mark") ? Number(flag("mark")) : Infinity;
const secondPass = flag("second") === true;
const branch = "agent/pipeline-sound";
const cap = policy.cap;
const ledgerFile = path.join(dryDir ?? root, "audio/LEDGER.csv");
const logFile = dryDir ? path.join(dryDir, "restbuyer.log") : path.join(root, "out/work/sound/restbuyer.log");
const dryArgs = (key) => (dryDir ? ["--dry", path.resolve(dryDir, dryPlan.answers?.[key] ?? "no-answer"), "--dry-dir", dryDir, "--dry-unvoiced", (dryPlan.unvoiced ?? []).join(","), ...(dryPlan.charge?.[key] !== undefined ? ["--dry-charge", String(dryPlan.charge[key])] : [])] : []);
fs.mkdirSync(path.dirname(logFile), { recursive: true });
const log = (text) => fs.appendFileSync(logFile, text + "\n");
const mt = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(new Date()) + " MT";
const sh = (cmd, a) => spawnSync(cmd, a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
const git = (...a) => sh("git", a);
const sound = (...a) => sh("node", ["pipeline/sound/sound.mjs", ...a]);
const TRAILER = "Co-authored-by: Perplexity <noreply@perplexity.ai>";

let calls = 0;
// B1082 (3): the units committed since the last push. A run that starts with commits not pushed counts them as one.
let unpushed = !dryDir && git("rev-parse", "HEAD").stdout.trim() !== git("rev-parse", `origin/${branch}`).stdout.trim() ? 1 : 0;
let gating = false;
const stop = (why, code = 0) => {
  // What is committed and not pushed is tested and pushed before the run ends (never over a tree that is not clean).
  if (!dryDir && !gating && ownGateDue({ unpushed, stopping: true })) {
    if (git("status", "--short").stdout.trim()) console.log(`NOT PUSHED: ${unpushed} unit${unpushed === 1 ? "" : "s"} committed on this machine only; the work tree is not clean, so my test files were not run (${OWN_GATE.rule}).`);
    else ownGateAndPush();
  }
  const ledger = readLedger(ledgerFile);
  console.log(`STOPPED, ${mt()}: ${why}. Calls made in this run: ${calls}. This job: ${rest9Charged(ledger)} of ${REST9.ceiling}. Ledger: ${runningTotal(ledger)} of ${cap}. Branch ${branch} at ${git("rev-parse", "HEAD").stdout.trim()}.`);
  process.exit(code);
};
const missedOf = (note) => (/check not passed: ([^;]*)/.exec(note.slice(Math.max(0, note.lastIndexOf("check not passed")))) ?? [])[1] ?? "a machine check";
const PINNED_TESTS = ["tests/talk.wordtimes.test.ts", "tests/livesound.listread.test.ts"];
// The lead's mail B1082 (3): my own test files that read what a unit writes, then the push; a failed file pushes nothing.
const ownGateAndPush = () => {
  gating = true;
  const files = fs.readdirSync(path.join(root, "tests")).filter((n) => OWN_GATE.files.test(n)).sort().map((n) => `tests/${n}`);
  const from = Date.now();
  const t = sh("npx", ["vitest", "run", ...files]);
  log(`---- ${mt()} my own test files that read what a unit writes: ${files.length} files, exit ${t.status}, ${Math.round((Date.now() - from) / 1000)} s, over ${unpushed} unit${unpushed === 1 ? "" : "s"} not pushed (${OWN_GATE.rule})\n${String(t.stdout || "").split("\n").filter((l) => /Test Files|Tests |Duration|FAIL|×/.test(l)).join("\n")}`);
  if (t.status !== 0) stop(`my own test files do not read 0 failed (exit ${t.status}): NOTHING IS PUSHED; ${unpushed} unit${unpushed === 1 ? "" : "s"} committed on this machine only; the lead is told at once (${OWN_GATE.rule})`, 28);
  const p = git("push", "-q", "origin", branch);
  if (p.status !== 0) stop(`the push failed: ${(p.stderr || "").slice(0, 300)}`, 15);
  log(`---- ${mt()} pushed ${git("rev-parse", "HEAD").stdout.trim()}`);
  unpushed = 0;
  gating = false;
};
const says = (note) => (note.lastIndexOf("check not passed") > note.lastIndexOf("checks passed") ? "not passed" : note.includes("checks passed") ? "passed" : "not measured");

for (;;) {
  if (calls >= maxCalls) stop(`the ${maxCalls} calls asked for are made`);
  if (Date.now() > until) stop("the time given to this run is up");
  const ledger = readLedger(ledgerFile);
  const charged = rest9Charged(ledger);
  if (charged >= untilCredits) stop(`the job has ${charged} credits charged, at or over the mark of ${untilCredits} given to this run`);
  const now = restNow(dryDir ? { ledgerFile, unvoiced: dryPlan.unvoiced ?? [] } : {});
  const mine = (key) => ledger.filter((r) => isRest9Row(r) && r.row_id === key);
  const walk = restWalk(now.units.filter((u) => !mine(u.key).length), REST9.ceiling, charged);
  let unit = walk.buy[0] ?? null;
  let second = null;
  // The lead's mail B612 (4): the one second take of the rows it names goes before the order's next unit.
  const oneMissed = (u) => {
    const rows = mine(u.key).filter((r) => (num(r.credits_charged) ?? 0) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note));
    return rows.length === 1 && says(rows[0].note) === "not passed" && !mine(u.key).some((r) => /^remake of take 1\b/.test(r.note)) && !u.held.length && charged + u.credits <= REST9.ceiling;
  };
  const onWord = now.units.find((u) => REST9.secondOnTheLeadsWord.keys.includes(u.key) && oneMissed(u)) ?? null;
  if (onWord) {
    unit = onWord;
    second = `failed check, ${missedOf(mine(unit.key).pop().note)}`.slice(0, 300);
  }
  // The lead's mails B766 (1), B777 and B778 (6): the second takes now, before the first takes that are left: the ten
  // sent with the setting, the most spoken first, then the kit's own remakes in the lead's order.
  const nowUnit = onWord ? null : secondNowOrder(now.units).find((u) => oneMissed(u)) ?? null;
  if (nowUnit) {
    unit = nowUnit;
    const missed = missedOf(mine(unit.key).pop().note);
    second = (REST9.secondNow.keys.includes(unit.key) ? secondWhySetting({ unit, missed, lines: now.lines }) : secondWhyKit({ unit, missed })).slice(0, 1400);
  }
  // The lead's mail B827 (2): "each unit with its kit remake inside the line, no third take of anything": the remake
  // of a unit that missed goes before the order's next unit. B869 (2): "a row in which a tag's word is spoken aloud
  // comes to me with its old tag before a second call": such a unit is not remade; the run stops and says so.
  const kitNow = onWord || nowUnit ? null : now.units.find((u) => oneMissed(u) && kitRemakeOf(ledger, u).ok) ?? null;
  if (kitNow) {
    const takeRow = mine(kitNow.key).pop();
    const tagRows = kitNow.ids.filter((id) => REST9.tagHeld.ids.includes(id));
    if (tagRows.length && !dryDir) {
      const stem = (/\bkept ([^\s;]+)\.wav/.exec(takeRow.note) ?? [])[1];
      const record = stem && fs.existsSync(path.join(root, "audio/voice/source", `${stem}.json`)) ? JSON.parse(fs.readFileSync(path.join(root, "audio/voice/source", `${stem}.json`), "utf8")) : null;
      const shorter = JSON.parse(fs.readFileSync(path.join(root, "pipeline/sound/rest/shorter-tags.json"), "utf8")).rows;
      const heard = [record?.wordsHeard?.scene ?? "", ...(record?.wordsHeard?.listenFirst ?? []).flatMap((x) => [...String(x.why ?? "").matchAll(/heard \"([^"]*)\"/g)].map((m) => m[1]))];
      const tags = tagRows.flatMap((id) => [now.lines.find((l) => l.id === id)?.tag ?? "", shorter.find((r) => r.id === id)?.before ?? ""]);
      const spoken = kitNow.ids.map((id) => now.lines.find((l) => l.id === id)?.spoken ?? "");
      const aloud = tagWordsHeard({ tags, spoken, heard });
      if (!record || aloud.length) stop(`${kitNow.key} missed a check (${missedOf(takeRow.note).slice(0, 160)}) and ${record ? `a word of a tag of ${tagRows.join(" ")} is heard in its take ("${aloud.join('", "')}")` : "its take's record cannot be read"}: no second call before the lead has it with its old tag (${REST9.kitRemake.tagRule}). Set it aside in REST9.kitRemake.notRemade to go on`, 27);
    }
    unit = kitNow;
    second = secondWhyKitNow({ unit, missed: missedOf(takeRow.note) }).slice(0, 1400);
  }
  if (!unit && secondPass) {
    // The second pass: the first unit of the order whose one take missed a check and that has had no second take.
    unit = now.units.find((u) => {
      const rows = mine(u.key).filter((r) => (num(r.credits_charged) ?? 0) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note));
      return rows.length === 1 && says(rows[0].note) === "not passed" && !u.held.length && charged + u.credits <= REST9.ceiling;
    }) ?? null;
    // The lead's mail B676 (4): the second take's words and one line of why stand in the plan's row.
    if (unit) second = secondWhy({ unit, missed: missedOf(mine(unit.key).pop().note), lines: now.lines });
  }
  if (!unit) stop(secondPass ? "no unit of the first pass and no second take fits what is left of the ceiling" : `no unit of the first pass fits what is left of the ceiling (${REST9.ceiling - charged} credits); held ${walk.held.length}, spoken in no night ${walk.unplayed.length}, over the ceiling ${walk.over.length}`);
  // B1082 (4), Dec 5, 2026: "a unit that does not fit skipped for the next that fits" (until then B827 (2) stopped
  // the run at the first unit of the order that did not fit).
  const firstOver = walk.over[0] ?? null;
  if (unit && unit === walk.buy[0] && firstOver && now.units.indexOf(firstOver) < now.units.indexOf(unit)) log(`---- ${mt()} ${firstOver.key} is planned at ${firstOver.credits} credits and ${REST9.ceiling - charged} are left of the ceiling of ${REST9.ceiling}: it does not fit and is skipped for the next that fits, ${unit.key} at ${unit.credits} (the lead's mail B1082 (4), Dec 5, 2026)`);
  // B827 (2): "THE LEDGER NEVER OVER 23,000 BY JOB 3".
  if (runningTotal(ledger) + unit.credits > REST9.ledgerMax) stop(`${unit.key} is planned at ${unit.credits} credits and the ledger stands at ${runningTotal(ledger)}: with it the ledger would pass ${REST9.ledgerMax} (the lead's mail B827 (2))`);
  if (charged + unit.credits > markCredits) stop(`${unit.key} is planned at ${unit.credits} credits and the job has ${charged} charged: with it the job would pass the mark of ${markCredits} given to this run, so the unit is not begun and no call is made (the lead's mail B997 (3))`);
  if (dryDir && !dryPlan.answers?.[unit.key]) stop(`the dry run holds no made-up answer for the order's next unit ${unit.key}`, 19);
  if (!dryDir && git("status", "--short").stdout.trim()) stop("the work tree is not clean before a paid call: the last call's files are committed and pushed first", 11);

  // A row with no word that the lead ordered first (B582 (1), B591) is named by its id and as what it is, never as a kind of sound.
  const what = (unit.first ?? null) !== null ? "row with no word" : "line";
  const a = ["scene", "--rest", unit.key, ...(second ? ["--second", second] : []), ...dryArgs(unit.key)];
  const started = Date.now();
  // 1. The plan on paper, with no call.
  const plan = sound(...a, "--plan");
  log(`\n==== ${mt()} ${a.join(" ")} --plan (exit ${plan.status})\n${plan.stdout || ""}${plan.stderr || ""}`);
  if (plan.status !== 0) stop(`the plan of ${unit.key} is closed (exit ${plan.status}): ${(plan.stdout || plan.stderr || "").trim().split("\n").filter((l) => /guard|cap|Not bought/.test(l)).join(" | ").slice(0, 400)}`, 12);
  // 2. The call, through the saved credential.
  const r = dryDir ? sound(...a) : sh("pplx", ["credentials", "run", handle, "--", "node", "pipeline/sound/sound.mjs", ...a]);
  calls++;
  const out = `${r.stdout || ""}${r.stderr || ""}`;
  const callSeconds = (Date.now() - started) / 1000;
  log(`---- ${mt()} the call (exit ${r.status}, ${callSeconds.toFixed(1)} s)\n${out}`);
  const after = readLedger(ledgerFile);
  const made = after.length > ledger.length;
  const last = after[after.length - 1];
  if (!made) stop(`${a.join(" ")} wrote no ledger row (exit ${r.status}): ${out.trim().split("\n").slice(-2).join(" | ").slice(0, 400)}`, 12);
  const keptTake = /\bkept [^\s;]+\.wav/.test(last.note);
  // 3. The take measured, outside the wrapper, with no call.
  let measure = { status: null, stdout: "" };
  if (keptTake && !dryDir) {
    measure = sound("scene", "--rest", unit.key, "--measure");
    log(`---- ${mt()} measured (exit ${measure.status})\n${measure.stdout || ""}${measure.stderr || ""}`);
  }
  const measured = readLedger(ledgerFile);
  const row = measured[measured.length - 1];
  // kit/addenda/009, section 5, and the lead's mail B777 (1): a line alone whose one remake is not kept ships its
  // first take, named to listen to first; measured again with no call. Any other second take that misses stays as
  // it stands (B766 (1)); a scene's remake that misses stops the loop (kit/11-TALK.md, section 7, is done by hand).
  let firstNote = "";
  let firstShipped = false;
  // B827 (8), B869 (2): "each call's model read from the service's history item as eleven_v4, none taken on the
  // request's word". A take whose record does not name the config's voice model by the history item is not kept:
  // nothing is shipped or committed, the run stops, and the lead is told at once.
  if (keptTake && !dryDir) {
    const stem = (/\bkept ([^\s;]+)\.wav/.exec(last.note) ?? [])[1];
    const file = path.join(root, "audio/voice/source", `${stem}.json`);
    const named = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).model_named ?? [] : [];
    const want = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")).elevenlabs.voiceModel;
    if (!named.some((m) => /history item/.test(String(m.where ?? "")) && m.model === want)) stop(`THE HISTORY ITEM OF ${unit.key}'s CALL DOES NOT NAME ${want} (the take's record says: ${JSON.stringify(named).slice(0, 300)}): the take is not kept, nothing is shipped, committed or pushed, and the lead is told at once (B827 (8), B869 (2)). The ledger's row and the take's files lie uncommitted in the work tree`, 26);
  }
  if ((nowUnit || kitNow) && keptTake && says(row.note) === "not passed" && !dryDir) {
    const fsOk = unit.how === "line" && firstShips(measured, unit.key);
    if (fsOk && fsOk.ok) {
      const again = sound("scene", "--rest", unit.key, "--measure", "--first-ships");
      log(`---- ${mt()} the first take measured again to ship (exit ${again.status})\n${again.stdout || ""}${again.stderr || ""}`);
      const firstRow = readLedger(ledgerFile).find((r) => isRest9Row(r) && r.row_id === unit.key && !/^remake of take 1\b/.test(r.note));
      firstShipped = again.status === 0 && says(firstRow.note) === "passed";
      firstNote = firstShipped ? " | THE FIRST TAKE SHIPS, named to listen to first (kit/addenda/009, section 5; B777 (1))" : ` | the first take could not ship (exit ${again.status}; ${missedOf(firstRow.note)}): the row stays silent`;
    } else firstNote = unit.how === "line" ? ` | stays as it stands today, silent (B766 (1))${fsOk && fsOk.why ? `: ${fsOk.why}` : ""}` : " | A SCENE'S REMAKE MISSED: kit/11-TALK.md, section 7, by hand";
  }
  const verdict = !keptTake ? `NO KEPT TAKE: ${row.note.slice(-200)}` : says(row.note) === "passed" ? "checks passed" : says(row.note) === "not passed" ? `CHECK NOT PASSED: ${missedOf(row.note)}` : `NOT MEASURED (exit ${measure.status}): ${(measure.stderr || measure.stdout || "").trim().split("\n").pop().slice(0, 200)}`;
  // 4. What passed is shipped into the two sets (no call), and the gate's table is written again.
  let shipNote = "";
  let pins = "";
  if (keptTake && (says(row.note) === "passed" || firstShipped) && !dryDir) {
    const ship = sound("ship", "--piece", unit.key);
    log(`---- ${mt()} ship (exit ${ship.status})\n${ship.stdout || ""}${ship.stderr || ""}`);
    if (ship.status !== 0) shipNote = ` | SHIP exit ${ship.status}: ${(ship.stdout || ship.stderr || "").trim().split("\n").pop().slice(0, 200)}`;
  }
  const total = runningTotal(measured);
  const job = rest9Charged(measured);
  // A dry run ships nothing and writes nothing into git.
  if (!dryDir) {
    const gate = sound("gate");
    log(`---- gate (exit ${gate.status})`);
    // 4b. The lead's ruling B565 (4), Dec 5, 2026, 2:53 AM MT: no tip is pushed with a test that reads failed. Two
    // tests pin the list's numbers; where the list changed, the numbers are written again in this same commit, the
    // two tests are run, and one line of the commit's message says why each number moved (before, after).
    if (git("diff", "--quiet", "HEAD", "--", "public/audio/manifest.json").status !== 0) {
      const w = sh("node", ["pipeline/sound/marknumbers.mjs", "--before", "HEAD", "--write", "--cause", `${unit.how === "line" ? `the ${what} ${unit.key}` : `the scene ${unit.key} (${unit.keep.join(" ")})`} got ${unit.how === "line" ? "its file" : "its files"}`]);
      log(`---- ${mt()} the pinned numbers (exit ${w.status})\n${w.stdout || ""}${w.stderr || ""}`);
      pins = (w.stdout || "").split("\n").find((l) => l.startsWith("PINS: "))?.slice(6) ?? "";
      if (w.status !== 0 || !pins) stop(`the pinned numbers could not be written (exit ${w.status}): ${(w.stderr || w.stdout || "").trim().split("\n").pop().slice(0, 300)}. Nothing is committed or pushed`, 22);
      const t = sh("npx", ["vitest", "run", ...PINNED_TESTS]);
      log(`---- ${mt()} the two tests that pin the list (exit ${t.status})\n${String(t.stdout || "").split("\n").filter((l) => /Test Files|Tests |Duration|FAIL|×/.test(l)).join("\n")}`);
      if (t.status !== 0) stop(`the two tests that pin the list do not read 0 failed after their numbers were written (exit ${t.status}). Nothing is committed or pushed`, 23);
      git("add", ...PINNED_TESTS);
    }
    // 5. Commit, main merged, push: before the next call.
    git("add", "-A", "audio", "public/audio", "pipeline/sound/rest/not-kept-in-scene.json");
    if (git("status", "--short", "references/approved").stdout.trim()) stop("references/approved shows a change: nothing is committed", 13);
    const msg = `Sound: the lines without a voice, ${unit.how === "line" ? `the ${what} ${unit.key}` : `the scene ${unit.key} (${unit.keep.join(" ")})`}${second ? ", the one second take" : ""}: ${row.credits_charged} credits, the job ${job} of ${REST9.ceiling}, ledger ${total} of ${cap}\n\n${verdict}${firstNote}\n${row.note.slice(0, 700)}${pins ? `\n\n${pins}` : ""}\n\n${TRAILER}`;
    const c = git("commit", "-q", "-m", msg);
    if (c.status !== 0) stop(`the commit failed: ${(c.stderr || c.stdout).slice(0, 300)}`, 14);
    const fetched = git("fetch", "-q", "origin", "main");
    if (fetched.status !== 0) stop(`the fetch of main failed: ${(fetched.stderr || "").slice(0, 300)}`, 15);
    if (git("merge-base", "--is-ancestor", "origin/main", "HEAD").status !== 0) {
      const m = git("merge", "--no-ff", "origin/main", "-m", "Merge remote-tracking branch 'origin/main' into agent/pipeline-sound", "-m", TRAILER);
      if (m.status !== 0) stop(`the merge of main failed: ${(m.stderr || m.stdout || "").slice(0, 300)}`, 15);
      const tsc = sh("npx", ["tsc", "--noEmit"]);
      if (tsc.status !== 0) stop(`tsc is not 0 after the merge of main (exit ${tsc.status}): nothing is pushed`, 15);
    }
    unpushed += 1;
    if (ownGateDue({ unpushed })) ownGateAndPush();
    else log(`---- ${mt()} committed, not pushed yet: ${unpushed} of ${OWN_GATE.every} units since the last push (${OWN_GATE.rule})`);
  }
  console.log(`${dryDir ? "DRY, no call | " : ""}${mt()} | ${unit.key}${unit.how === "scene" ? ` (${unit.ids.length} rows, kept ${unit.keep.length})` : ""}${second ? " SECOND" : ""} | planned ${row.planned_credits} charged ${row.credits_charged} | job ${job} | total ${total} | ${verdict}${firstNote}${shipNote} | call ${callSeconds.toFixed(0)} s, all ${((Date.now() - started) / 1000).toFixed(0)} s`);
  // What stops the buying.
  if (!dryDir && onWord && says(row.note) !== "passed") stop(`${unit.key}'s one second take on the lead's word did not pass (${verdict.slice(0, 200)}): stop and report; no third take without the lead's word (${REST9.secondOnTheLeadsWord.rule})`, 24);
  if (/HTTP 40[13]\b/.test(row.note) || /HTTP 40[13]\b/.test(out)) stop("the service answered 401 or 403: the spending stops and the lead is told", 20);
  if ((nowUnit || kitNow) && unit.how !== "line" && says(row.note) === "not passed") stop(`the remake of the scene ${unit.key} missed too (${verdict.slice(0, 200)}): kit/11-TALK.md, section 7, says what is kept and cut, by hand, no third take`, 25);
  if (!keptTake) stop(`the call kept no take: ${row.note.slice(-300)}`, 16);
  if ((num(row.credits_charged) ?? 0) > (num(row.planned_credits) ?? 0) * (1 + REST9.chargeOverPlanStops)) stop(`${unit.key} was charged ${row.credits_charged} against ${row.planned_credits} planned, more than 10 in 100 over: the lead is told at once (B514)`, 21);
  if (says(row.note) === "not measured") stop(`the kept take of ${unit.key} was not measured`, 17);
  if (shipNote) stop(`the ship of ${unit.key} did not end with 0`, 18);
  if (r.status !== 0) stop(`sound.mjs ended the call with exit ${r.status}: ${out.trim().split("\n").pop().slice(0, 400)}`, 16);
}
