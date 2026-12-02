// The buyer's loop: down elevenlabs.order, one paid call at a time (kit/12-SOUND.md, sections 4 to 6).
// For each call: ask the order for the next one; make it through the saved credential (sound.mjs buy or scene);
// encode what was kept into the two sets (sound.mjs ship, no call); commit; push; only then the next call.
// A take that fails a machine check is remade at once, once. A voice scene that fails a check stops the loop:
// a word outside its cut is mended with --recut by the buyer, never by a remake (kit/addenda/004).
//
//   SOUND_CREDENTIAL=<handle of the saved credential> node pipeline/sound/buyer.mjs --calls <n> [--minutes <m>] [--kind sound|voice]
//
// The key is never seen here: `pplx credentials run <handle> -- node pipeline/sound/sound.mjs ...` adds it on the way out.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { readLedger, runningTotal, num } from "./lib/ledger.mjs";
import { makePlan, nextCall } from "./lib/plan.mjs";
import { DESCRIPTION_CHECK, DESCRIPTION_REMAKE_CAP, descriptionRemakes, descriptionRemakeWords } from "./lib/described.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2);
const flag = (name, fallback = null) => (args.indexOf(`--${name}`) >= 0 ? args[args.indexOf(`--${name}`) + 1] : fallback);
const handle = process.env.SOUND_CREDENTIAL;
if (!handle) {
  console.error("SOUND_CREDENTIAL is not set: the handle of the saved ElevenLabs credential. Nothing was bought.");
  process.exit(1);
}
const maxCalls = Number(flag("calls", 1));
const until = Date.now() + Number(flag("minutes", 15)) * 60000;
const onlyKind = flag("kind");
const branch = "agent/pipeline-sound";
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const config = read("config/showcase.json");
const sounds = read("sound/sounds.json").sounds;
const pieces = read(config.talk.reviewSet).pieces;
const lines = read("script/lines.json");
const ledgerFile = path.join(root, "audio/LEDGER.csv");
const logFile = path.join(root, "out/work/sound/buyer.log");
fs.mkdirSync(path.dirname(logFile), { recursive: true });
const log = (text) => fs.appendFileSync(logFile, text + "\n");
const mt = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(new Date()) + " MT";
const sh = (cmd, a) => spawnSync(cmd, a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
const git = (...a) => sh("git", a);

/** The remake's own words, written only in the record (kit/12-SOUND.md, section 4): the row's prompt and one sentence on what the check missed. */
const remakeWords = (row, failed) => {
  if (/separate pieces/.test(failed)) return `${row.prompt} Each one is separate: after each, complete silence for a full second before the next.`;
  if (/one sound, no hole/.test(failed)) return `${row.prompt} One single continuous sound from start to finish, with no pause in it.`;
  if (failed.includes(DESCRIPTION_CHECK)) return descriptionRemakeWords(row);
  return null;
};

let calls = 0;
const stop = (why, code = 0) => {
  const total = runningTotal(readLedger(ledgerFile));
  console.log(`STOPPED, ${mt()}: ${why}. Calls made in this run: ${calls}. Ledger: ${total} of ${config.elevenlabs.cap}. Branch ${branch} at ${git("rev-parse", "--short", "HEAD").stdout.trim()}.`);
  process.exit(code);
};

for (;;) {
  if (calls >= maxCalls) stop(`the ${maxCalls} calls asked for are made`);
  if (Date.now() > until) stop("the time given to this run is up");
  const ledger = readLedger(ledgerFile);
  const plan = makePlan({ config, sounds, pieces, lines, ledger, moments: read("script/moments.json").moments });
  const next = nextCall(plan, new Date());
  if (!next.unit) stop(next.why);
  const u = next.unit;
  if (onlyKind && u.kind !== onlyKind) stop(`the next call is a ${u.kind} call (${u.id}) and this run buys ${onlyKind} only`);
  if (u.kind === "voice" && next.remake && !u.line) stop(`the voice scene ${u.id} failed a machine check: the buyer looks at it (a second cut with --recut if the cut is at fault, the one remake only for a fault of the scene)`, 10);
  if (git("status", "--short").stdout.trim()) stop("the work tree is not clean before a paid call: the last call's files are committed and pushed first", 11);

  let a;
  if (u.kind === "sound") {
    const row = sounds.find((s) => s.id === u.id);
    a = ["buy", "--id", u.id, u.piece ? "--piece" : "--take", String(u.take)];
    if (next.remake) {
      const mine = ledger.filter((r) => r.row_id === u.id && r.kind === "sound" && new RegExp(`\\b${u.piece ? "piece" : "take"} ${u.take} of\\b`).test(r.note) && num(r.credits_charged) > 0);
      const failed = ((mine.pop()?.note ?? "").match(/check not passed: ([^;]*)/) || [])[1] ?? "a machine check";
      // M19: no more than ten remakes on a description alone before the manager has seen the list of them.
      if (failed.includes(DESCRIPTION_CHECK) && descriptionRemakes(ledger).length >= DESCRIPTION_REMAKE_CAP) stop(`${DESCRIPTION_REMAKE_CAP} remakes were bought on a description alone: no more that way until the manager has seen the list (M19); ${u.id} waits`, 17);
      a.push("--remake", `failed check, ${failed}`);
      // A piece bought one event a call is remade with the same words (kit/addenda/007, section 3.6).
      const words = u.piece ? null : remakeWords(row, failed);
      if (words) a.push("--prompt", words);
    } else if (next.retry) a.push("--retry", "the call before gave no kept take, see its row");
  } else {
    a = u.line ? ["scene", "--piece", u.of, "--line", u.id] : ["scene", "--piece", u.id];
    // A line made alone that failed a machine check is remade once, alone (kit/addenda/004, section 5).
    if (next.remake && u.line) {
      const mine = ledger.filter((r) => r.row_id === u.id && r.kind === "voice" && num(r.credits_charged) > 0);
      a.push("--remake", `failed check, ${((mine.pop()?.note ?? "").match(/check not passed: ([^;]*)/) || [])[1] ?? "a machine check"}`);
    }
    if (next.retry) a.push("--retry", "the call before gave no kept take, see its row");
  }
  const started = Date.now();
  const r = sh("pplx", ["credentials", "run", handle, "--", "node", "pipeline/sound/sound.mjs", ...a]);
  calls++;
  const out = `${r.stdout || ""}${r.stderr || ""}`;
  log(`\n==== ${mt()} ${a.join(" ")} (exit ${r.status}, ${((Date.now() - started) / 1000).toFixed(1)} s)\n${out}`);
  const after = readLedger(ledgerFile);
  const made = after.length > ledger.length;
  const last = after[after.length - 1];
  if (!made) stop(`${a.slice(0, 3).join(" ")} wrote no ledger row (exit ${r.status}): ${out.trim().split("\n").slice(-2).join(" | ").slice(0, 400)}`, 12);

  // Ship what was kept (no call), then commit and push before the next call.
  const ship = sh("node", ["pipeline/sound/sound.mjs", "ship", ...(u.kind === "sound" ? ["--id", u.id] : ["--piece", u.id])]);
  log(`---- ship (exit ${ship.status})\n${ship.stdout || ""}${ship.stderr || ""}`);
  // The gate's table counts the ledger and the list: it is written again (no call, under a second), so the
  // record in the repo is this run's and `tests/sound.gate.test.ts` holds on every pushed commit.
  const gate = sh("node", ["pipeline/sound/sound.mjs", "gate"]);
  log(`---- gate (exit ${gate.status})`);
  git("add", "-A", "audio", "public/audio");
  if (git("status", "--short", "references/approved").stdout.trim()) stop("references/approved shows a change: nothing is committed", 13);
  const total = runningTotal(after);
  const what = `${u.id}${u.takes > 1 ? ` ${u.piece ? "piece" : "take"} ${u.take}` : ""}${next.remake ? ", the one remake" : next.retry ? ", the one retry" : ""}`;
  const msg = `Sound: ${u.kind === "voice" ? "the scene " : ""}${what}: ${last.credits_charged} credits, ledger ${total} of ${config.elevenlabs.cap}\n\nRow of the order: "${next.row.words}".\n${last.note.slice(0, 600)}\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>`;
  const c = git("commit", "-q", "-m", msg);
  if (c.status !== 0) stop(`the commit failed: ${(c.stderr || c.stdout).slice(0, 300)}`, 14);
  const p = git("push", "-q", "origin", branch);
  if (p.status !== 0) stop(`the push failed: ${(p.stderr || "").slice(0, 300)}`, 15);
  const verdict = /checks passed$/.test(last.note) ? "checks passed" : /check not passed: ([^;]*)$/.test(last.note) ? `CHECK NOT PASSED: ${RegExp.$1}` : `NO KEPT TAKE: ${last.note.slice(-160)}`;
  const shipNote = ship.status === 0 ? "" : ` | ship: ${(ship.stdout || "").trim().split("\n").pop().slice(0, 200)}`;
  // A `one` take that did not pass whole has roads at no cost (kit/addenda/008, section 3.2; M44, M47). They are
  // read here (no call, nothing written) and named on the line, so the buyer sees which take to settle. It never stops the loop.
  let roadsNote = "";
  const oneRow = u.kind === "sound" && !u.piece ? sounds.find((s) => s.id === u.id) : null;
  if (oneRow && oneRow.kind === "one" && !oneRow.loop && /kept /.test(last.note)) {
    const rd = sh("node", ["pipeline/sound/sound.mjs", "roads", "--id", u.id, "--take", String(u.take), ...(next.remake ? ["--remake"] : [])]);
    const first = (rd.stdout || "").split("\n")[0];
    log(`---- roads (exit ${rd.status})\n${rd.stdout || ""}${rd.stderr || ""}`);
    const state = (/^ROADS ([A-Z, ]+):/.exec(first) || [])[1];
    if (state && state !== "WHOLE") roadsNote = ` | ROADS ${state}: settle it with \`node pipeline/sound/sound.mjs roads --id ${u.id} --take ${u.take}${next.remake ? " --remake" : ""}\``;
  }
  console.log(`${mt()} | ${what} | charged ${last.credits_charged} | total ${total} | ${verdict}${shipNote}${roadsNote} | ${((Date.now() - started) / 1000).toFixed(0)} s`);
  if (r.status === 4 || r.status === 6 || r.status === 7 || r.status === 1) stop(`sound.mjs stopped with exit ${r.status}: ${out.trim().split("\n").pop().slice(0, 400)}`, 16);
}
