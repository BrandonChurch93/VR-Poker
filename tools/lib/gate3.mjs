// The gates of Phases 3 to 8 (kit/08-BUILD-ORDER.md), run by tools/gate.mjs: `npm run gate -- --phase N`.
// One line a check, named in the kit's words, each a check that can fail. Three answers:
//   PASS          measured by this run, and met.
//   FAIL          measured by this run, and not met; or a thing the kit asks for that is not there.
//   NOT MEASURED  no tool of the repo measures it (a real headset, a score by eye, Brandon's review, a sound
//                 nobody has heard), or its measure could not be run here. It counts as not passed.
// A gate never mends the game and never writes a tracked file: what it makes goes to out/work/gate/.
// The pure line functions are at the top (tests/tools.gate3.test.ts); the phases are below them.
//
// Flags (after `npm run gate -- --phase N`):
//   --no-tests   Phases 7 and 8: the whole test run is not made (it takes hours on a machine that draws in
//                software) and its line is NOT MEASURED. Without the flag the whole run is made.
//   --no-live    Phases 7 and 8: the live address is not opened, and its lines are NOT MEASURED.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { root, at, git, config } from "./paths.mjs";
import { NAMES as PREVIEW_NAMES } from "./previewcheck-plan.mjs";
import { checkPreview } from "../previewcheck.mjs";
import { sectionOf, determinismLine, hostcheckLine, emulatorFresh, emulatorLine, asItWas } from "./gate2.mjs";

const short = (s, n = 220) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const plain = (s) => String(s || "").replace(/\u001b\[[0-9;]*m/g, "");
const PASS = "pass";
const FAIL = "fail";
const NONE = "none";
const r3 = (status, detail) => ({ status, detail });

// ---------------------------------------------------------------------------------------------------------
// Pure line functions: text or data in, { status, detail } out.

// An internally consistent ledger can still exceed the amount the player authorized.
// Never accept an older report against a larger planning ceiling as a budget pass.
export const creditLimitLine = (ledger, limit) => {
  const m = /^Ledger: (\d+) rows, (\d+) of (\d+) credits, (\d+) kept files\.$/m.exec(ledger.out || "");
  if (!m || ledger.exit !== 0) return r3(FAIL, `Ledger check exit ${ledger.exit}. ${short(ledger.tail || "", 120)}`);
  if (!Number.isSafeInteger(limit) || limit <= 0 || Number(m[3]) !== limit)
    return r3(FAIL, `Ledger reports a limit of ${m[3]}, explicit authorization is ${limit ?? "unknown"}.`);
  const over = Number(m[2]) - limit;
  return r3(over > 0 ? FAIL : PASS, `${m[1]} rows, ${m[2]} of ${limit} credits explicitly authorized; ${Math.max(0, over)} over. ${m[4]} kept files checked.`);
};

/** A name pattern of `export.files` as a test of a file's name without its extension. `fill`: { Unit: "Sal" }. */
export const namePattern = (pattern, fill = {}) => {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = String(pattern)
    .split(/(<[^>]+>)/)
    .map((part) => {
      const m = /^<([^>]+)>$/.exec(part);
      if (!m) return esc(part);
      if (m[1] === "NN") return "\\d+";
      if (m[1] === "Resolution") return "\\d+x\\d+";
      return fill[m[1]] !== undefined ? (fill[m[1]] instanceof RegExp ? fill[m[1]].source : esc(String(fill[m[1]]))) : ".+?";
    })
    .join("");
  return new RegExp(`^${body}$`, "i");
};

/** The tracked files (paths) whose name, without its extension, is a name of the pattern. */
export const keptOf = (tracked, pattern, fill = {}) => {
  const re = namePattern(pattern, fill);
  return tracked.filter((f) => !/\.record\.json$/.test(f) && re.test(f.split("/").pop().replace(/\.[A-Za-z0-9]+$/, "")));
};

/** One asked-for file by its name pattern: PASS when a tracked file carries the name. */
export const keptLine = (tracked, cfg, key, fill = {}) => {
  const pattern = cfg.export?.files?.[key];
  if (!pattern) return r3(FAIL, `config export.files has no name "${key}"`);
  const found = keptOf(tracked, pattern, fill);
  return found.length ? r3(PASS, `${found.length} kept: ${short(found.slice(-2).join("; "), 200)}`) : r3(FAIL, `no tracked file is named "${String(pattern).replace(/<([^>]+)>/g, (m, n) => (fill[n] !== undefined && !(fill[n] instanceof RegExp) ? fill[n] : m))}" (export.files.${key})`);
};

/**
 * kit/09-QA-GAUNTLET.md, "The film, sound and card": "frames equal length times rate; H.264 with AAC; plays on a
 * phone; captions on; the mixed sound of its take", of "the last preview of a whole hand" (kit/08, Phase 8): one
 * line for each, with kit/08's "one whole hand with banter and several gags" and kit/07's tier, size and length.
 * `check(file)` reads one tracked file (tools/previewcheck.mjs). With no preview tracked every line fails.
 */
export const previewCheckLines = (tracked, cfg, check) => {
  const head = "the last preview of a whole hand";
  const pattern = cfg.export?.files?.previewWholeHand;
  const found = pattern ? keptOf(tracked, pattern).sort() : [];
  const all = (words) => PREVIEW_NAMES.map((n) => [`${head}: ${n}`, r3(FAIL, words)]);
  if (!found.length) return all(`no tracked file is named "${pattern}" (export.files.previewWholeHand): there is no preview to check`);
  const file = found[found.length - 1];
  let lines;
  try {
    lines = check(file);
  } catch (e) {
    return all(short(`${file}: not read: ${String(e?.message ?? e).split("\n")[0]}`, 300));
  }
  const by = new Map(lines.map((l) => [l.name, l]));
  return PREVIEW_NAMES.map((n) => {
    const l = by.get(n);
    if (!l) return [`${head}: ${n}`, r3(FAIL, `${file}: the check printed no such line`)];
    return [`${head}: ${n}`, r3(l.state === "PASS" ? PASS : l.state === "FAIL" ? FAIL : NONE, short(`${file.split("/").pop()}: ${l.words}`, 440))];
  });
};

/** True when a parsed record names the approved picture `key` (the `key` of a tools/compare.mjs record, at any depth). */
export const recordNamesKey = (record, key) => {
  if (record === null || typeof record !== "object") return false;
  if (!Array.isArray(record) && record.key === key) return true;
  return Object.values(record).some((v) => recordNamesKey(v, key));
};

/**
 * "A comparison image for every key": for each key, a tracked record (`*.record.json`) of a comparison that names
 * the key, with its picture tracked beside it. `records`: [{ file, json }], tracked only.
 */
export const comparisonLine = (keys, records, tracked) => {
  const have = new Set(tracked);
  const missing = [];
  const found = [];
  for (const key of keys) {
    const hit = records.find((r) => recordNamesKey(r.json, key) && have.has(r.file.replace(/\.record\.json$/, "")));
    if (hit) found.push(`${key}: ${hit.file.replace(/\.record\.json$/, "")}`);
    else missing.push(key);
  }
  if (!keys.length) return r3(FAIL, "no key was asked for");
  return missing.length ? r3(FAIL, `${keys.length - missing.length} of ${keys.length} keys have a committed comparison image; none for ${missing.join(", ")}`) : r3(PASS, `${keys.length} of ${keys.length} keys: ${short(found.join("; "), 200)}`);
};

/** "Look lock" written (kit/08, Phase 3): the section holds each thing the kit lists, and does not say it is unwritten. */
export const LOOK_LOCK_WANTS = [
  ["settings", /\bsettings\b/i],
  ["what worked and its cost", /what worked/i],
  ["the starting head", /starting head/i],
  ["the mouth route", /mouth route/i],
  ["the step rates", /step rates?/i],
  ["a recipe for clay", /\bclay\b/i],
  ["a recipe for cloth", /\bcloth\b/i],
  ["a recipe for hair", /\bhair\b/i],
  ["a recipe for eyes", /\beyes\b/i],
  ["a recipe for the lamp's light", /lamp/i],
  ["a recipe for the smoke", /smoke/i],
];
export const lookLockLine = (progress) => {
  const text = sectionOf(progress, "Look lock");
  if (!text.trim()) return r3(FAIL, 'kit/PROGRESS.md has no "Look lock" section');
  const unwritten = /^.*\bNot yet written\b.*$/im.exec(text);
  if (unwritten) return r3(FAIL, `the section says so itself: ${short(unwritten[0].trim(), 240)}`);
  const missing = LOOK_LOCK_WANTS.filter(([, re]) => !re.test(text)).map(([name]) => name);
  return missing.length ? r3(FAIL, `"Look lock" does not name ${missing.join(", ")}`) : r3(PASS, `"Look lock" names all ${LOOK_LOCK_WANTS.length} things the kit lists (${text.split("\n").filter((l) => l.trim()).length} lines)`);
};

/** A unit's section of kit/FAULTS.md. */
export const faultsSectionOf = (faults, unit) => {
  const lines = String(faults || "").split("\n");
  const start = lines.findIndex((l) => new RegExp(`^##\\s+${unit}\\s*$`, "i").test(l));
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^##\s/.test(l));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n");
};

/**
 * "Score and faults in kit/FAULTS.md" for a unit. No score written: FAIL. A score written: NOT MEASURED, because
 * a score is given by eye and no tool of the repo measures it.
 */
export const scoreLine = (faults, unit) => {
  const text = faultsSectionOf(faults, unit);
  if (text === null) return r3(FAIL, `kit/FAULTS.md has no section "## ${unit}"`);
  const score = /^.*\bscore\b[^0-9\n]{0,40}(\d+(?:\.\d+)?).*$/im.exec(text);
  if (!score) return r3(FAIL, `kit/FAULTS.md, "## ${unit}", holds no score${/^\s*none\s*$/im.test(text) ? ' (it says "none")' : ""}`);
  return r3(NONE, `a score by eye is written (${short(score[0].trim(), 120)}); no tool measures a score`);
};

/** The rows `node pipeline/faces/faces.mjs check` prints, as { state, text }. */
export const facesRows = (output) =>
  plain(output)
    .split("\n")
    .map((l) => /^(PASS|FAIL|NOT RUN)\s+(.*)$/.exec(l.trim()))
    .filter(Boolean)
    .map((m) => ({ state: m[1], text: m[2] }));

/** One row of the faces check as a gate line. NOT RUN is NOT MEASURED. */
export const facesRowLine = (row) => r3(row.state === "PASS" ? PASS : row.state === "FAIL" ? FAIL : NONE, short(row.text.replace(/^[^:]*:\s*/, ""), 260));
/** What a faces row checks: the text before its first colon. */
export const facesRowName = (row) => row.text.split(":")[0].trim();

/** Tests of a vitest JSON report as { file, name, status }. */
export const testsOf = (report, base = "") => (report?.testResults || []).flatMap((f) => (f.assertionResults || []).map((t) => ({ file: String(f.name || "").replace(base + "/", ""), name: t.fullName || t.title || "", status: t.status })));

/**
 * A check carried by tests named in the repo: every test whose name matches must have passed. None found: FAIL.
 * One skipped: NOT MEASURED (a skipped test measures nothing).
 */
export const namedLine = (tests, pattern, where = "") => {
  const mine = tests.filter((t) => pattern.test(t.name));
  if (!mine.length) return r3(FAIL, `no test of that name was found${where ? ` in ${where}` : ""} (${pattern})`);
  const red = mine.filter((t) => t.status === "failed");
  const notRun = mine.filter((t) => t.status !== "failed" && t.status !== "passed");
  if (red.length) return r3(FAIL, `${red.length} of ${mine.length} failed: ${short(red.map((t) => t.name).join("; "), 230)}`);
  if (notRun.length) return r3(NONE, `${notRun.length} of ${mine.length} skipped on this machine: ${short(notRun.map((t) => t.name).join("; "), 200)}`);
  return r3(PASS, `${mine.length} of ${mine.length} passed: ${short(mine.map((t) => t.name).join("; "), 200)}`);
};

/** One core grip's line from the record of tools/lib/gate-hands.ts. */
export const gripLine = (record, grip) => {
  const g = Array.isArray(record?.grips) && record.grips.find((x) => x?.grip === grip);
  if (!g) return r3(NONE, "tools/lib/gate-hands.ts gave no row for this grip");
  const why = Array.isArray(g.why) ? short(g.why.join("; "), 300) : "";
  if (g.measured !== true) return r3(NONE, why || "not measured");
  if (g.pass !== true || why) return r3(FAIL, why || "the grip did not pass");
  const n = g.numbers || {};
  const { hands: { checks }, clock: { tickHz } } = config();
  // Penetration and depth below the felt are signed: negative is clearance.
  // Gaps, offsets and travel, in contrast, are measured distances.
  const within = (x, hi) => Number.isFinite(x) && x <= hi;
  const distance = (x, hi) => within(x, hi) && x >= 0;
  if (!Number.isInteger(n.ticksHeld) || n.ticksHeld < 1 || !Number.isInteger(n.blendTicks) || n.blendTicks < 1 ||
      n.blendTicks > Math.min(n.ticksHeld, Math.round(tickHz * checks.blendInSeconds)) ||
      !within(n.deepestMm, checks.skinDeepMm) || !distance(n.thumbFromSeatMm, checks.thumbSeatMm) ||
      !distance(n.restFromAimMm, checks.returnToleranceMm))
    return r3(FAIL, "missing or out-of-bounds hold, contact, closing time or return");
  if (grip === "lamp chain" || grip === "card fan") {
    if (n.heldIn !== grip || !Number.isInteger(n.ticks) || n.ticks <= n.ticksHeld ||
        ![n.handsClearMm, n.headClearMm].every(x => Number.isFinite(x) && x > 0) || !within(n.underFeltMm, 0.001))
      return r3(FAIL, "missing or failed clearance on the way in, during the hold or on the way back");
  }
  if (grip === "lamp chain") {
    if (n.pulls !== 1 || n.pending !== "unchanged" || n.released !== true || n.ticksHeld <= n.blendTicks ||
        !Number.isFinite(n.pullMm) || n.pullMm <= 0 || !distance(n.indexGapMm, 1) || !distance(n.thumbFromSeatMm, 1) || !distance(n.gripErrorMm, 0.5))
      return r3(FAIL, "missing the measured handle pull, release or unchanged poker decision");
    return r3(PASS, `held the handle ${n.ticksHeld} ticks; deepest ${n.deepestMm} mm, thumb and index gaps ${n.thumbFromSeatMm} and ${n.indexGapMm} mm, closed by tick ${n.blendTicks}; one pull of ${n.pullMm} mm, ${n.restFromAimMm} mm extension after release, poker decision unchanged`);
  }
  if (grip === "card fan") {
    if (n.cardsReturned !== 5 || !Number.isInteger(n.ticksRaised) || n.ticksRaised < tickHz || n.ticksRaised > n.ticksHeld ||
        n.cardsMeasured !== 5 * n.ticksHeld || !distance(n.padGapMm, checks.thumbSeatMm) || !distance(n.seatGapMm, checks.thumbSeatMm) ||
        !distance(n.lagAfterMm, checks.returnToleranceMm)) return r3(FAIL, "missing a measurement for the five held or returned cards");
    return r3(PASS, `held five cards for ${n.ticksHeld} ticks, raised for ${n.ticksRaised}; deepest ${n.deepestMm} mm, thumb ${n.thumbFromSeatMm} mm from its seat, closed by tick ${n.blendTicks}; five back in their own places within ${n.restFromAimMm} mm`);
  }
  return r3(PASS, `held ${n.ticksHeld} ticks in its core grip; deepest ${n.deepestMm} mm, thumb ${n.thumbFromSeatMm} mm from its seat, in over ${n.blendTicks} ticks, put down ${n.restFromAimMm} mm from the aim`);
};

/**
 * The signed-out check's record (tools/signedout.mjs) when the host's bot check stopped the headless browser before
 * any page of the site was served: a sentence saying so, else null. Such a run measured the bot check, not the game:
 * it says nothing of what a visitor is served.
 */
export const botCheckOf = (record) => {
  const top = (record?.frames || []).find((f) => f.top) || (record?.frames || [])[0];
  if (!top || top.game) return null;
  const words = `${top.title || ""} ${top.text || ""}`;
  if (!/Just a moment|security verification|verifies you are not a bot/i.test(words)) return null;
  return `the host's bot check stopped this machine's headless browser (HTTP ${record.httpStatus ?? "?"}, page title "${short(String(top.title || ""), 40)}")`;
};

/** What a night of tools/lib/gate-night.ts says of its lines: a night that kept no lines, or heard none, proves nothing of them. */
const linesOf = (n) =>
  !Array.isArray(n.linesTwice) ? ", lines never read" : !n.linesSaid ? ", no line was said" : n.linesTwice.length ? `, ${n.linesTwice.length} of ${n.linesSaid} lines twice against the script: ${n.linesTwice.slice(0, 2).join(", ")}` : `, ${n.linesSaid} lines and none twice`;

/** A night of tools/lib/gate-night.ts as a line. */
export const nightLine = (record, seeds, mode) => {
  const nights = (record?.nights || []).filter((n) => n.mode === mode);
  const missing = seeds.filter((s) => !nights.some((n) => n.seed === s));
  if (!nights.length || missing.length) return r3(NONE, `tools/lib/gate-night.ts gave no night for seed ${missing.join(", ") || seeds.join(", ")} in ${mode}`);
  // The page reads the sound's list before a night, so a line lasts its voice file's length there; a night made
  // with no list read gives every line its silent length and is another night, with other ticks
  // (src/sound/testing/listread.ts). Only the page's night is the game's whole night.
  if (record.timed !== "the list read") return r3(NONE, `the nights were made with ${record.timed || "no word of how their lines were timed"}: not the page's night, where a line lasts its voice file's length (the list read)`);
  const words = nights.map((n) => `seed ${n.seed}: ${n.threw ? `threw: ${n.threw}` : n.ended ? `ended (${n.reason ?? "no reason given"}) after ${n.handsPlayed ?? "?"} hands, ${n.ticks} ticks` : `not ended in ${n.ticks} ticks`}${n.stuck ? `, stuck ${n.longestQuietTicks} ticks with no happening` : ""}${n.cardsWrong ? `, cards wrong at tick ${n.cardsWrongAtTick}: ${n.cardsWrong}` : n.cardTicks > 0 ? `, 52 cards on ${n.cardTicks} ticks` : ", cards never counted"}${linesOf(n)}`);
  const ok = nights.every((n) => n.ended && !n.stuck && n.cardsWrong === null && n.cardTicks > 0 && n.linesSaid > 0 && Array.isArray(n.linesTwice) && n.linesTwice.length === 0 && !n.threw);
  return r3(ok ? PASS : FAIL, short(`${record.timed}; ${words.join("; ")}`, 440));
};

/** The rows of `node pipeline/sound/sound.mjs plan` above the stop: { name, stillToMake, failed, state, failedLine }. */
export const planRows = (output) => {
  const rows = [];
  let stop = false;
  let cur = null;
  for (const line of plain(output).split("\n")) {
    if (/^---- stop:/.test(line)) {
      stop = true;
      break;
    }
    const head = /^"(.+)"\s*$/.exec(line);
    if (head) {
      cur = { name: head[1], stillToMake: null, failed: 0, state: "", failedLine: "" };
      rows.push(cur);
      continue;
    }
    if (!cur) continue;
    const m = /bought (\d+), failed (\d+), still to make (\d+);.*left \d+\.\s*(.*)$/.exec(line);
    if (m) Object.assign(cur, { bought: Number(m[1]), failed: Number(m[2]), stillToMake: Number(m[3]), state: m[4].trim() });
    const f = /^\s+failed:\s*(.*)$/.exec(line);
    if (f) cur.failedLine = f[1].trim();
  }
  return { rows, stopFound: stop };
};

/** "Every row above the stop has a kept file, or is logged as waiting with its cost": one row of the plan. */
export const planRowLine = (row) => {
  if (row.stillToMake === null) return r3(NONE, "the plan gave no counts for this row");
  if (row.stillToMake > 0) return r3(FAIL, `${row.stillToMake} still to make (bought ${row.bought}, failed ${row.failed})`);
  if (row.failed > 0 && !row.failedLine) return r3(FAIL, `${row.failed} failed and none is named with its reason`);
  return r3(PASS, `bought ${row.bought}, still to make 0${row.failed ? `; ${row.failed} failed, logged with the cost in the ledger: ${short(row.failedLine, 160)}` : ""}`);
};

/** The table of section 3 of the sound's own gate table (pipeline/sound/gate.mjs): [{ check, recorded, not }]. */
export const soundCheckRows = (table) => {
  const lines = String(table || "").split("\n");
  const start = lines.findIndex((l) => /^## 3\./.test(l));
  if (start < 0) return [];
  const rows = [];
  for (const l of lines.slice(start + 1)) {
    if (/^## /.test(l)) break;
    const m = /^\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$/.exec(l);
    if (m && !/^-+$/.test(m[1]) && m[1] !== "Check") rows.push({ check: m[1], recorded: m[2], not: m[3] });
  }
  return rows;
};
export const soundCheckLine = (row) => {
  const none = /^none\b/.test(row.not) || /:\s*none\s*$/.test(row.not);
  const of = /^(\d+) of (\d+)/.exec(row.recorded);
  const all = !of || of[1] === of[2];
  return none && all ? r3(PASS, row.recorded) : r3(FAIL, `${row.recorded}; not recorded or not passed: ${short(row.not, 200)}`);
};

/** "CREDITS.md carries the music lines": every line of the pattern is in the text, whole. */
export const musicLinesLine = (text, wanted, where) => {
  if (!wanted.length) return r3(FAIL, "no music line was given to look for");
  const missing = wanted.filter((l) => !String(text).includes(l));
  return missing.length ? r3(FAIL, `${where} lacks ${missing.length} of ${wanted.length} music lines: ${short(missing.join(" | "), 220)}`) : r3(PASS, `${where} carries all ${wanted.length} music lines, each whole by music.creditPattern`);
};

/** The review parameters (kit/05-ARCHITECTURE.md, Modes: "README.md lists them with one example each"). */
export const REVIEW_PARAMETERS = ["tier", "seed", "preset", "cards", "line", "gag", "captions", "stats", "view"];
export const readmeParametersLine = (readme) => {
  if (!readme) return r3(FAIL, "README.md is missing");
  const missing = REVIEW_PARAMETERS.filter((p) => !new RegExp(`[?&\`]${p}=[A-Za-z0-9_.,%-]+`).test(readme));
  return missing.length ? r3(FAIL, `README.md gives no example address for ${missing.join(", ")} (${REVIEW_PARAMETERS.length - missing.length} of ${REVIEW_PARAMETERS.length} have one)`) : r3(PASS, `all ${REVIEW_PARAMETERS.length} review parameters have an example: ${REVIEW_PARAMETERS.join(", ")}`);
};

/**
 * "One visitor pass in a desktop browser with mouse hands" (kit/08, Phase 7), from the record of
 * tools/visitor.mjs: a fresh browser, a real click on "Sit down", one whole hand by real pointer events and the
 * mouse hands' keys alone, the help on the watch, and leaving the table. The pass is of a build of HEAD served
 * from this machine; the live address has its own lines.
 */
export const visitorLine = (record, { head, exit = 0 } = {}) => {
  const how = `\`node tools/visitor.mjs\` exit ${exit}`;
  if (!record || record.what !== "visitor") return r3(FAIL, `${how}; it left no record`);
  const faults = [];
  const of = String(record.commit ?? "").replace(/\+changes$/, "");
  if (!(of.length >= 7 && head && (head.startsWith(of) || of.startsWith(head)))) faults.push(`the record is of commit ${record.commit ?? "none"}, not HEAD ${String(head).slice(0, 8)}`);
  if (!record.builtFrom) faults.push(`the record is of ${record.asked ?? "an address not named"}, not of a build of this tree`);
  if (exit !== 0) faults.push("the tool did not exit 0");
  if (record.failed) faults.push(`it stopped: ${record.failed}`);
  if (record.whole !== true) faults.push(`the hand was not played whole (${(record.played || []).join(", ") || "nothing played"})`);
  if (!record.money || record.money.held !== true) faults.push(`the money did not hold: ${record.money ? `${record.money.before} dollars before, ${record.money.after} after` : "no sum read"}`);
  if (!Array.isArray(record.moveKeysPressed) || record.moveKeysPressed.length) faults.push(`a key that names a move outright was pressed (${(record.moveKeysPressed || ["not recorded"]).join(", ")})`);
  if (!Array.isArray(record.pageErrors) || record.pageErrors.length) faults.push(`the page threw: ${(record.pageErrors || ["not recorded"])[0]}`);
  if (!record.help || record.help.opened !== true) faults.push("the help on the watch did not open");
  if (!record.left || record.left.nightOver !== true) faults.push("the night did not end when the player left the table");
  if (!faults.length && record.passed !== true) faults.push("the tool did not call it a pass");
  if (faults.length) return r3(FAIL, short(`${how}; ${faults.join("; ")}`, 480));
  return r3(PASS, short(`${how}; sat down by a real click, one whole hand by mouse hands (${record.played.join(", ")}; ticks ${record.ticks?.from} to ${record.ticks?.to}; ${record.money.before} dollars before and after), the help opened on the watch, the table left (${record.left.reason ?? "no reason read"}); no move key, no page error. A build of this commit served from this machine, in a headless desktop browser that draws in software: not the live address, not a headset`, 480));
};

/**
 * The page's own list of stand-ins, from the record of a still (tools/still.mjs writes info().standIns there:
 * every part flagged since the page loaded). "No stand-in path left" (kit/07, Machine checks, the parts check).
 */
export const pageStandInsLine = (record) => {
  if (!record || !Array.isArray(record.standIns)) return r3(NONE, "no record of a still with the page's list of stand-ins (standIns) was made on this machine");
  const names = record.standIns.map(String);
  const of = `preset ${record.preset ?? "?"}, seed ${record.seed ?? "?"}, frame ${record.frame ?? "?"}`;
  return names.length ? r3(FAIL, `the page names ${names.length} stand-in${names.length > 1 ? "s" : ""} (${of}): ${short(names.join(", "), 300)}`) : r3(PASS, `the page names none (${of})`);
};

/** What Phase 8 asks of README.md (kit/08, Phase 8, step 4; kit/09, The repo). */
export const readmeFinishedLine = (readme, liveAddress) => {
  if (!readme) return r3(FAIL, "README.md is missing");
  const wants = [
    ["the name VR Poker", /VR Poker/],
    ["the live address", liveAddress ? new RegExp(liveAddress.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) : /a^/],
    ["how to run", /npm ci[\s\S]*(npx vite|npm run dev)/],
    ["how to capture", /npm run (still|clip|take)/],
    ["how to build", /npm run build/],
    ["the credits", /CREDITS\.md|Credits/],
    ["what is MEASURED", /MEASURED/],
    ["what is UNKNOWN on a real headset", /UNKNOWN[\s\S]{0,400}headset|headset[\s\S]{0,400}UNKNOWN/],
  ];
  if (/@@[A-Z0-9]+@@/.test(readme)) return r3(FAIL, "README.md is not finished: it holds a place kept for a figure (@@...@@)");
  const missing = wants.filter(([, re]) => !re.test(readme)).map(([n]) => n);
  return missing.length ? r3(FAIL, `README.md lacks ${missing.join(", ")}`) : r3(PASS, `README.md holds all ${wants.length}: ${wants.map(([n]) => n).join(", ")}`);
};

/** Every preset, gag and line an address of FILMING.md names: { presets, gags, lines }. */
export const filmingNames = (text) => {
  const all = (re) => [...new Set([...String(text || "").matchAll(re)].map((m) => m[1]))];
  return { presets: all(/[?&]preset=([A-Za-z0-9_.-]+)/g), gags: all(/[?&]gag=([A-Za-z0-9_.-]+)/g), lines: all(/[?&]line=([A-Za-z0-9_.-]+)/g) };
};

/**
 * "FILMING.md exists and every event it names plays from an address" (kit/07, Deliverable checks). A name of an
 * address that the game does not have: FAIL. `plays` is the record of tools/lib/gate-plays.ts (every address of the
 * file read by the page's own reader, started by the game's own start and stepped): with none, NOT MEASURED; an
 * address that does not play: FAIL; an event kind the brief lists with no address that played it (a line, a gag, a
 * hand of chosen cards, a thing bought, a thing used): FAIL. `known`: { presets: [], gags: [], lines: [] }.
 */
export const filmingLine = (text, known, plays = null) => {
  if (!text) return r3(FAIL, "FILMING.md is missing at the repo's root");
  const n = filmingNames(text);
  const count = n.presets.length + n.gags.length + n.lines.length;
  if (!count) return r3(FAIL, "FILMING.md names no address with a preset, a gag or a line");
  const bad = [...n.presets.filter((p) => !known.presets.includes(p)).map((p) => `preset=${p}`), ...n.gags.filter((g) => !known.gags.includes(g)).map((g) => `gag=${g}`), ...n.lines.filter((l) => !known.lines.includes(l)).map((l) => `line=${l}`)];
  if (bad.length) return r3(FAIL, `${bad.length} of ${count} names in FILMING.md's addresses are not names of the game: ${short(bad.join(", "), 220)}`);
  const rows = plays?.rows;
  if (!Array.isArray(rows) || !rows.length) return r3(NONE, `${count} names in its addresses are all names of the game (${n.presets.length} presets, ${n.gags.length} gags, ${n.lines.length} lines); tools/lib/gate-plays.ts gave no record, so no address was played`);
  const failed = rows.filter((r) => !r.ok);
  if (failed.length) return r3(FAIL, `${failed.length} of ${rows.length} addresses of FILMING.md do not play: ${short(failed.map((r) => `${r.address} (${(r.why || []).join("; ")})`).join(" | "), 300)}`);
  const kinds = [
    ["a line", /^line /],
    ["a gag", /^gag /],
    ["a hand of chosen cards", /^cards /],
    ["a thing bought", /^gag buy\./],
    ["a thing used", /^gag use\./],
  ];
  const unplayed = kinds.filter(([, re]) => !rows.some((r) => (r.played || []).some((p) => re.test(p)))).map(([k]) => k);
  if (unplayed.length) return r3(FAIL, `all ${rows.length} addresses of FILMING.md play, but none of them plays ${unplayed.join(", ")}`);
  return r3(PASS, `${rows.length} of ${rows.length} addresses of FILMING.md play: each read by the page's own reader and started by the game's own start, stepped by ticks with no browser (tools/lib/gate-plays.ts); among them a line, a gag, a hand of chosen cards, a thing bought and a thing used`);
};

/**
 * What FILMING.md must hold, in the words of kit/01-BRIEF.md, What Brandon receives, 4: "how to run `capture` at
 * the film tier; the camera interface; every event the game can be told to play (a line, a gag, a hand of chosen
 * cards, a thing bought and used); the measured cost of a frame at 1920x1080 and 3840x2160; and what is MEASURED
 * and what is UNKNOWN." A word that is there proves only that the thing is written of, not that it is true.
 */
const costOf = (size) => ({ test: (text) => String(text).split("\n").some((l) => l.includes(size) && /\b\d+(\.\d+)?\s*(s|seconds)\b/.test(l) && /\bMEASURED\b/.test(l)) });
export const FILMING_WANTS = [
  ["how to run `capture` at the film tier", /mode=capture[^\n]*tier=film|tier=film[^\n]*mode=capture|--tier film/],
  ["the camera interface", /setCamera\s*\(/],
  ["a line", /[?&]line=/],
  ["a gag", /[?&]gag=/],
  ["a hand of chosen cards", /[?&]cards=/],
  ["a thing bought and used", /[?&]gag=buy\.[\s\S]*[?&]gag=use\.|[?&]gag=use\.[\s\S]*[?&]gag=buy\./],
  // One line that holds the size, a figure in seconds and the word MEASURED: a size named beside the word is not a cost.
  ["the measured cost of a frame at 1920x1080", costOf("1920x1080")],
  ["the measured cost of a frame at 3840x2160", costOf("3840x2160")],
  ["what is MEASURED", /MEASURED/],
  ["what is UNKNOWN", /UNKNOWN/],
];
export const filmingHoldsLine = (text) => {
  if (!text) return r3(FAIL, "FILMING.md is missing at the repo's root");
  if (/@@[A-Z0-9]+@@/.test(text)) return r3(FAIL, "FILMING.md is not finished: it holds a place kept for a figure (@@...@@)");
  const missing = FILMING_WANTS.filter(([, re]) => !re.test(text)).map(([n]) => n);
  return missing.length ? r3(FAIL, `FILMING.md lacks ${missing.join(", ")}`) : r3(PASS, `FILMING.md holds all ${FILMING_WANTS.length}: ${FILMING_WANTS.map(([n]) => n).join(", ")}`);
};

/** "Each unit's final number and state" (kit/08, Phase 8): a row for every unit under "Final scores". By eye: never PASS. */
export const finalScoresLine = (progress, units) => {
  const text = sectionOf(progress, "Final scores");
  const missing = units.filter((u) => !new RegExp(`\\b${u}\\b[^\\n]*\\d[^\\n]*(clear|parked|Accepted by Brandon)`, "i").test(text));
  if (missing.length) return r3(FAIL, `"Final scores" in kit/PROGRESS.md has no number and state (clear, parked or Accepted by Brandon) for ${missing.join(", ")}${/^\s*none\s*$/m.test(text) ? ' (the section says "none")' : ""}`);
  return r3(NONE, `a number and a state are written for all ${units.length} units; the numbers are scores by eye, which no tool measures`);
};

/** "Gauntlet evidence" (kit/09): a result written under "QA results" for every numbered row of the gauntlet. */
export const gauntletLine = (progress, rows) => {
  const text = sectionOf(progress, "QA results");
  if (!text.trim() || /^\s*none\s*$/m.test(text)) return r3(FAIL, `"QA results" in kit/PROGRESS.md holds nothing${text.trim() ? ' (it says "none")' : ""}: 0 of ${rows.length} rows of kit/09-QA-GAUNTLET.md have evidence`);
  const missing = rows.filter((n) => !new RegExp(`^\\|\\s*${n}\\s*\\|[^\\n]*\\b(PASS|FAIL|UNKNOWN|MEASURED)\\b`, "m").test(text));
  return missing.length ? r3(FAIL, `"QA results" has no row with a result for gauntlet rows ${missing.join(", ")}`) : r3(PASS, `"QA results" holds a row with a result for all ${rows.length} numbered rows`);
};

/** The numbered rows of kit/09-QA-GAUNTLET.md. */
export const gauntletRows = (text) => [...new Set([...String(text || "").matchAll(/^\|\s*(\d+)\s*\|/gm)].map((m) => Number(m[1])))];

/** `parts/PARTS.json`: every part `built` or `fallback` (kit/09, The repo). */
export const registerLine = (register) => {
  const rows = register?.rows || [];
  if (!rows.length) return r3(FAIL, "parts/PARTS.json holds no rows");
  const left = rows.filter((r) => r.state !== "built" && r.state !== "fallback");
  return left.length ? r3(FAIL, `${left.length} of ${rows.length} parts are neither built nor fallback: ${short(left.slice(0, 6).map((r) => r.id).join(", "), 160)}…`) : r3(PASS, `${rows.length} of ${rows.length} parts are built or fallback`);
};

/** The last line of a gate. */
export const lastLine = (phase, lines) => {
  const failed = lines.filter((l) => l.status === FAIL).length;
  const none = lines.filter((l) => l.status === NONE).length;
  if (!failed && !none) return `Phase ${phase} gate: PASS, ${lines.length} of ${lines.length} lines.`;
  return `Phase ${phase} gate: FAIL, ${failed + none} of ${lines.length} lines not passed: ${failed} FAIL, ${none} NOT MEASURED.`;
};

// ---------------------------------------------------------------------------------------------------------
// The phases. `ctx`: { say(ok, what, detail), none(what, detail), approved(), progress, flags, lines of gate.mjs }.

const work = () => {
  const dir = at("out", "work", "gate");
  mkdirSync(dir, { recursive: true });
  return dir;
};
const sh = (cmd, cmdArgs, { timeout } = {}) => {
  const r = spawnSync(cmd, cmdArgs, { cwd: root, encoding: "utf8", maxBuffer: 512 * 2 ** 20, timeout });
  const out = plain((r.stdout || "") + (r.stderr || ""));
  const tail = out.trim().split("\n").filter((l) => l.trim()).slice(-1)[0] || "";
  return { exit: r.status ?? -1, out, tail };
};
/** The newest record of tools/signedout.mjs under out/work/host/, or null. */
const newestSignedOut = () => {
  const dir = at("out", "work", "host");
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir).filter((f) => /^signedout\..*\.json$/.test(f)).map((f) => ({ f, t: statSync(`${dir}/${f}`).mtimeMs })).sort((a, b) => b.t - a.t);
  return files.length ? json(`${dir}/${files[0].f}`) : null;
};
const json = (file) => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};
const text = (file) => (existsSync(file) ? readFileSync(file, "utf8") : "");

export const laterPhase = (phase, ctx) => {
  const cfg = config();
  const dir = work();
  const head = git("rev-parse", "--short", "HEAD");
  const put = (what, r) => (r.status === NONE ? ctx.none(what, r.detail) : ctx.say(r.status === PASS, what, r.detail));
  const tracked = (spawnSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 256 * 2 ** 20 }).stdout || "").split("\0").filter(Boolean);
  const records = () => tracked.filter((f) => /^(out|deliver)\/.*\.record\.json$/.test(f)).map((file) => ({ file, json: json(at(file)) }));
  const unitName = { sal: "Sal", room: "The Room", table: "The Table", hands: "The Hands", vince: "Vince", donnie: "Donnie", shop: /(The )?(Shop|Buy Menu)/ };

  // Named tests of the repo, run from their own files alone (never the whole run).
  const runTests = (key, files) => {
    const there = files.filter((f) => existsSync(at(f)));
    const out = `${dir}/phase${phase}.${key}.vitest.json`;
    rmSync(out, { force: true });
    if (there.length) sh("npx", ["vitest", "run", ...there, "--reporter=json", `--outputFile=${out}`]);
    return { tests: testsOf(json(out), root), where: files.join(", ") };
  };
  const named = (what, run, pattern) => put(what, namedLine(run.tests, pattern, run.where));

  // The faces checks of kit/14-FACES.md, section 9 ("Machine checks, run by `npm run gate` from Phase 3 on").
  const faces = (men) => {
    if (!existsSync(at(".tools", "faces", "cmudict.dict"))) sh("node", ["pipeline/faces/faces.mjs", "fetch"]);
    const r = sh("node", ["pipeline/faces/faces.mjs", "check", "--strict"]);
    const rows = facesRows(r.out).filter((row) => !["Sal", "Vince", "Donnie"].some((m) => new RegExp(`\\b${m}'s\\b`).test(facesRowName(row)) && !men.includes(m)));
    if (!rows.length) return ctx.say(false, "the checks of kit/14-FACES.md, section 9 (`faces check`)", `\`node pipeline/faces/faces.mjs check --strict\` exit ${r.exit} and printed no row. ${short(r.tail, 160)}`);
    for (const row of rows) put(`faces, section 9: ${facesRowName(row)}`, facesRowLine(row));
    const live = runTests("faces", ["tests/faces.live.test.ts", "tests/faces.config.test.ts", "tests/men.test.ts"]);
    named("faces, section 9: the lids close fully in every blink", live, /every blink shuts the lids fully for a whole step/);
    named("faces, section 9: the same seed and the same input give the same faces, tick for tick", live, /tick for tick, over a minute, for the three men|the same seed and input give the same faces/);
    named("faces, section 9: every frequent action has its variants (section 4)", live, /each frequent action has at least acting\.actionVariantsMin performances/);
    for (const man of men) {
      const unit = man.toLowerCase();
      const rec = `${dir}/phase${phase}.parts.${unit}.json`;
      rmSync(rec, { force: true });
      sh("node", ["tools/parts.mjs", "--unit", unit, "--record", rec]);
      const all = (json(rec)?.parts || []).filter((x) => x.unit === unit && x.group === "action");
      const built = all.filter((x) => x.pass === true);
      ctx.say(all.length > 0 && built.length === all.length, `faces, section 9: every action of section 4 exists for ${man}`, `${built.length} of ${all.length} action parts of ${man} pass the parts check (node tools/parts.mjs --unit ${unit})`);
    }
    ctx.none("faces, section 9: no hand passes through what it holds, and no tooth, tongue or eyeball through lips, cheeks or lids", "this gate knows no tool of the repo that reads these with a bar on every man's built head and hands; `faces check` prints what it can run above");
  };

  // The every-tick hand checks (kit/03-METHOD.md, The hands), for the grips named.
  const grips = (names) => {
    const rec = `${dir}/phase${phase}.hands.json`;
    rmSync(rec, { force: true });
    sh("npx", ["tsx", "tools/lib/gate-hands.ts", "--out", rec]);
    const record = json(rec);
    for (const g of names) put(`the every-tick hand check, core grip "${g}"`, gripLine(record, g));
  };

  // The standins view from the seat, drawn once, for the parts check of a unit.
  // The measure counts every pixel that is not black, so it is a true one only where the page's
  // standins view paints what is not flagged black (src/core/CONTRACT.md, the standins view). Where the
  // tree has not that mend the line reads NOT MEASURED: a count of the room's own colours is no measure.
  const standinsMended = existsSync(at("src", "capture", "standinspaint.ts"));
  const notMended = "this tree's standins view leaves unflagged shapes in their own colour, so a count of pixels that are not black measures nothing; until src/capture/standinspaint.ts is in the tree a unit's proof is each still record's standIns list";
  let standins = null;
  const standinsStill = () => {
    if (standins !== null) return standins;
    if (!standinsMended) return (standins = "");
    const out = `${dir}/phase${phase}.standins.seat.${head}.png`;
    if (!existsSync(out)) sh("node", ["tools/still.mjs", "--preset", "night.first", "--tier", "rough", "--format", "preview", "--diagnostic", "standins", "--out", out], { timeout: 15 * 60 * 1000 });
    standins = existsSync(out) ? out : "";
    return standins;
  };
  const partsOf = (unit) => {
    const still = standinsStill();
    const rec = `${dir}/phase${phase}.parts.${unit}.json`;
    const r = sh("node", ["tools/parts.mjs", "--unit", unit, "--record", rec, ...(still ? ["--standins", still] : [])]);
    const flagged = r.out.split("\n").find((l) => /no flagged pixel/.test(l)) || "";
    ctx.say(r.exit === 0, `the parts check, unit ${unit}: built with no stand-in left`, `\`node tools/parts.mjs --unit ${unit}${still ? " --standins <the seat's standins view>" : ""}\` exit ${r.exit}. ${short(r.tail, 120)}${flagged ? ` ${short(flagged.replace(/^\w+\s+/, "").replace(/^.*?, no flagged pixel in the standins view, [^:]*:/, "standins view:"), 120)}` : still ? "" : standinsMended ? " The standins view could not be drawn." : ` Standins view NOT MEASURED: ${notMended}.`}`);
  };

  const facts = () => json2(sh("npx", ["tsx", "tools/lib/gate-facts.ts"]).out) || { presets: [], gags: [], creditsPage: [], musicCredits: [] };
  const json2 = (s) => {
    try {
      return JSON.parse(s.trim().split("\n").filter((l) => l.startsWith("{")).pop());
    } catch {
      return null;
    }
  };
  const liveAddress = (/^- Live address:\s*(https:\/\/\S+)/m.exec(ctx.progress) || [])[1] || "";

  // ---- Phase 3, the look sample: "comparison images committed; "Look lock" written; score and faults in
  // kit/FAULTS.md; the checks of kit/14-FACES.md, section 9, green for Sal."
  const phase3 = () => {
    ctx.approved();
    put("comparison images committed: one for each of Sal's approved pictures", comparisonLine(cfg.units.sal?.keys || cfg.units.sal || [], records(), tracked));
    put("Review stop 1: Sal beside his sheet (export.files.lookSampleStill)", keptLine(tracked, cfg, "lookSampleStill"));
    put("Review stop 1: the room from the seat (export.files.roomStill)", keptLine(tracked, cfg, "roomStill"));
    put("Review stop 1: a clip of Sal talking, stepped and smooth side by side (export.files.salTalking)", keptLine(tracked, cfg, "salTalking"));
    put("Review stop 1: Sal's four faces beside F1 (export.files.facesStill)", keptLine(tracked, cfg, "facesStill", { Man: "Sal" }));
    put('"Look lock" written', lookLockLine(ctx.progress));
    put("score and faults in kit/FAULTS.md, for Sal", scoreLine(text(at("kit", "FAULTS.md")), "sal"));
    faces(["Sal"]);
  };

  // ---- Phase 4, the remaining units: "every unit built with no stand-in left; parts check green for those units;
  // a comparison image for every key in `keys`; the every-tick hand checks of kit/03-METHOD.md green for every
  // core grip whose thing is built by this gate." And, from Phase 4, the loose-things test (kit/07, Machine checks).
  const LATER_GRIPS = ["house card", "cigar", "cigar cutter"];
  const phase4 = () => {
    ctx.approved();
    for (const unit of Object.keys(cfg.units).filter((u) => u !== "sal" && u !== "shop")) partsOf(unit);
    put("a comparison image for every key in `keys`", comparisonLine(Object.keys(cfg.keys), records(), tracked));
    grips(cfg.hands.coreGrips.filter((g) => !LATER_GRIPS.includes(g)));
    const fan = runTests("hands", ["tests/hands.fan-hold.test.ts", "tests/hands.wrap.test.ts", "tests/hands.grips.test.ts"]);
    named("the fan of five in the hand: no finger deeper than the skin gives, no card through the palm", fan, /the thumb's pad is 0 to 0\.5 mm in the face of the top card/);
    const loose = runTests("loose", ["tests/table.sim.test.ts"]);
    named("the loose-things test: nothing passes through the table, a wall, a man or the floor, and nothing rests in the air, on any tick", loose, /lets nothing pass through the table, a wall, a man or the floor, and nothing rest in the air, on any tick/);
    named("the loose-things test: the same seed gives the same end state", loose, /gives the same end state from the same seed twice/);
    named("the loose-things test: exactly 52 cards", loose, /still holds exactly 52 cards, each one once/);
    faces(["Sal", "Vince", "Donnie"]);
  };

  // ---- Phase 5, sound and the first talking: "every row above the stop in `elevenlabs.order` has a kept file, or
  // is logged as waiting with its cost; the checks of kit/12-SOUND.md, section 6, recorded for each;
  // `audio/LEDGER.csv` adds up (every kept file has a row, the rows sum to the total, and the total is at or under
  // `elevenlabs.cap`); `CREDITS.md` and the Credits page carry the music lines." No call is made: every tool here reads.
  const phase5 = () => {
    ctx.approved();
    const plan = planRows(sh("node", ["pipeline/sound/sound.mjs", "plan"]).out);
    if (!plan.rows.length || !plan.stopFound) ctx.say(false, "every row above the stop in `elevenlabs.order`", "`node pipeline/sound/sound.mjs plan` printed no rows above a stop line");
    for (const row of plan.rows) put(`above the stop: "${short(row.name, 90)}": a kept file, or logged as waiting with its cost`, planRowLine(row));
    const tableFile = `${dir}/phase5.sound-gate.md`;
    rmSync(tableFile, { force: true });
    const made = sh("node", ["pipeline/sound/sound.mjs", "gate", "--out", tableFile]);
    const table = text(tableFile);
    const rows = soundCheckRows(table);
    if (!rows.length) ctx.say(false, "the checks of kit/12-SOUND.md, section 6, recorded for each", `\`node pipeline/sound/sound.mjs gate --out ${tableFile.replace(root + "/", "")}\` exit ${made.exit} and gave no table of section 3. ${short(made.tail, 140)}`);
    for (const row of rows) put(`section 6, recorded for each: ${short(row.check.replace(/`/g, ""), 110)}`, soundCheckLine(row));
    const none = /^\| Sounds,[^\n]*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*$/m.exec(table);
    const talkNone = /^\| Review talking,[^\n]*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*$/m.exec(table);
    const shortRows = (table.match(/^- Short: .*$/gm) || []).join(" ");
    const notShipped = (json(at("public", "audio", "manifest.json"))?.notShipped || []).map((x) => x.row);
    const shortIds = [...shortRows.matchAll(/`([^`]+)` ships/g)].map((m) => m[1]);
    const unlogged = shortIds.filter((id) => !notShipped.includes(id));
    ctx.say(!!none && !!talkNone && Number(none[2]) === 0 && Number(talkNone[2]) === 0 && !unlogged.length, "every row above the stop ships a file, and a row that ships fewer than it asks is named with its reason", none && talkNone ? `sounds with no shipped file ${none[2]}, short ${none[1]}; review talking with none ${talkNone[2]}, short ${talkNone[1]}${shortIds.length ? `; short: ${shortIds.join(", ")}${unlogged.length ? `, not named in the manifest's notShipped: ${unlogged.join(", ")}` : ", each named in the manifest's notShipped with its reason"}` : ""}` : "the sound's gate table has no rows of section 1");
    const ledger = sh("node", ["pipeline/sound/sound.mjs", "check"]);
    put("`audio/LEDGER.csv` reconciles and does not exceed the explicitly authorized credits", creditLimitLine(ledger, cfg.elevenlabs.authorizedCredits));
    const f = facts();
    put("`CREDITS.md` carries the music lines", musicLinesLine(text(at("CREDITS.md")), f.musicCredits, "CREDITS.md"));
    put("the Credits page carries the music lines", musicLinesLine(f.creditsPage.join("\n"), f.musicCredits, "the Credits page's own lines (src/copy.ts, copy.credits.lines, drawn by src/ui/page/page.ts)"));
    const groups = [...new Set((json(at("sound", "sounds.json"))?.sounds || []).map((s) => s.group))].filter((g) => g && g !== "shop");
    const samplerPattern = cfg.export?.files?.soundSampler || "";
    const haveSampler = groups.filter((g) => keptOf(tracked, samplerPattern, { Group: new RegExp(g.replace(/[_-]/g, "[ _-]"), "i") }).length);
    ctx.say(groups.length > 0 && haveSampler.length === groups.length, "Review stop 2: a sound sampler for each group of the game's own sounds (every group but `shop`; export.files.soundSampler)", `${haveSampler.length} of ${groups.length} groups have a tracked sampler${haveSampler.length < groups.length ? `; none for ${short(groups.filter((g) => !haveSampler.includes(g)).join(", "), 160)}` : ""}`);
    put("Review stop 2: the radio sampler (export.files.radioSampler)", keptLine(tracked, cfg, "radioSampler"));
    const talk = keptOf(tracked, cfg.export?.files?.reviewTalk || "", {});
    const inRoom = keptOf(tracked, cfg.export?.files?.reviewTalkInRoom || "\u0000", {});
    ctx.say(talk.length >= 8 && inRoom.length >= 1, "Review stop 2: the nine files of test talking (the eight pieces, and one as it sounds in the room)", `${talk.length} tracked files by export.files.reviewTalk (8 asked), ${inRoom.length} by export.files.reviewTalkInRoom (1 asked)`);
    ctx.none("how the sounds are heard", "nobody in the build can hear and Brandon has not heard them (kit/12-SOUND.md, section 6: listening stays UNKNOWN)");
  };

  // ---- Phase 6, the buy menu and hands on the men: "all eighteen things buyable and usable; every answer of the
  // men built as an act; the come-back test of kit/13-SHOP.md, section 7, green; the hand checks green for the
  // grips of the things built here; the unit's judged views captured."
  const phase6 = () => {
    ctx.approved();
    const shop = runTests("shop", ["tests/shop.items.test.ts", "tests/shop.comeback.test.ts", "tests/shop.gags.test.ts", "tests/shop.disposal.test.ts", "tests/shop.flow3d.test.ts", "tests/shop.buying.test.ts"]);
    ctx.say(cfg.shop.items.length === 18, "eighteen things in `shop.items`", `${cfg.shop.items.length} things`);
    named("all eighteen things buyable", shop, /buys all 18 items, decrements bankroll accurately|audits all 18 catalog items: purchase validation/);
    named("all eighteen things usable: every event of script/shop_events.json can be raised", shop, /can raise every single one of the 125 events declared in script\/shop_events\.json/);
    named("every answer of the men built as an act: one gag for each event", shop, /there is one gag for each of the 125 events of script\/shop_events\.json/);
    partsOf("shop");
    named("the come-back test of kit/13-SHOP.md, section 7", shop, /kit\/13-SHOP\.md section 7 gauntlet: fires items at every man mid-hand, recovers all protected objects, and finishes the poker hand cleanly/);
    named("the come-back test: every kind of `shop.alwaysComeBack` comes back inside `shop.returnSeconds`", shop, /automatically returns all 5 shop\.alwaysComeBack kinds within shop\.returnSeconds/);
    grips(LATER_GRIPS);
    put("the working sheet of the card and its eighteen things (export.files.shopSheet)", keptLine(tracked, cfg, "shopSheet"));
    put("the unit's judged views captured (export.files.unitStill, the buy menu shown alone)", keptLine(tracked, cfg, "unitStill", { Unit: unitName.shop }));
    ctx.none("the unit's judged views judged", "a judged view is scored by eye; no tool measures a score");
  };

  // ---- Phase 7, the whole game: "tests, `determinism`, `hostcheck` and the parts check green; the every-tick
  // hand checks green for every core grip; the scripted whole night plays to its end in `capture`; freeze logged;
  // the game opens from the deployed address signed out." And what the phase builds: one visitor pass with mouse
  // hands and in the headset emulator, the site inside `budgets.site`, FILMING.md, README.md (kit/07, Deliverable
  // checks), and what Review stop 3 shows.
  const phase7 = (seeds = [cfg.seed], modes = ["capture"]) => {
    ctx.approved();
    const build = sh("npm", ["run", "-s", "build"]);
    ctx.say(build.exit === 0, "the build", `\`npm run -s build\` exit ${build.exit}. ${short(build.tail, 120)}`);
    // tests
    if (ctx.flags.has("no-tests")) ctx.none("tests: every test of the repo", "not run: --no-tests was given (the whole run takes hours on a machine that draws in software)");
    else {
      const reportFile = `${dir}/phase${phase}.vitest.json`;
      rmSync(reportFile, { force: true });
      const t = sh("npx", ["vitest", "run", "--reporter=json", `--outputFile=${reportFile}`]);
      const report = json(reportFile);
      const red = testsOf(report, root).filter((x) => x.status === "failed");
      ctx.say(t.exit === 0 && !!report && report.numFailedTests === 0 && report.numTotalTests > 0, "tests: every test of the repo", report ? `${report.numPassedTests} of ${report.numTotalTests} passed in ${report.testResults.length} files (vitest exit ${t.exit})${red.length ? `; failed: ${short(red.slice(0, 12).map((x) => `${x.file}: ${x.name}`).join("; "), 1200)}` : ""}` : `vitest gave no report (exit ${t.exit})`);
    }
    const tsc = sh("npx", ["tsc", "--noEmit"]);
    ctx.say(tsc.exit === 0, "tests: the typecheck", `\`npx tsc --noEmit\` exit ${tsc.exit}. ${short(tsc.tail, 140)}`);
    // determinism
    const determinismFile = at("out", "work", "determinism", "determinism.json");
    rmSync(determinismFile, { force: true });
    const determinism = sh("npm", ["run", "-s", "determinism", "--", "--preset", "hand.whole"]);
    const d = determinismLine(determinismFile, { preset: "hand.whole", head, exit: determinism.exit });
    // The tool's own words when it did not run to its end (a page that closed, a take too big to hand over).
    const didNotRun = determinism.out.split("\n").find((l) => /^Determinism failed to run:/.test(l.trim()));
    ctx.say(d.ok, "`determinism`: the whole hand (preset hand.whole), the same hash every time", d.ok || !didNotRun ? d.detail : `${d.detail}; the tool said: ${short(didNotRun.trim(), 160)}`);
    // hostcheck --strict: the site's sizes against budgets.site, the headset permission, the sound that ships
    const hostFile = at("out", "work", "hostcheck", "hostcheck.json");
    rmSync(hostFile, { force: true });
    const host = sh("node", ["tools/hostcheck.mjs", "--strict"]);
    const changed = (spawnSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).stdout || "").split("\n").filter((l) => l.trim()).map((l) => l.slice(3).replace(/^.* -> /, ""));
    const h = hostcheckLine(hostFile, { head, strict: true, exit: host.exit, changed });
    ctx.say(h.ok, "`hostcheck --strict`: the shipped site fits `budgets.site`, the headset permission, the sound that ships", h.detail);
    // the parts check, whole, with the standins view
    const still = standinsStill();
    const partsFile = `${dir}/phase${phase}.parts.json`;
    rmSync(partsFile, { force: true });
    const partsRun = sh("node", ["tools/parts.mjs", "--record", partsFile]);
    const p = ctx.partsPassLine(partsFile, { exit: partsRun.exit });
    ctx.say(p.ok, "the parts check: every part built, no stand-in path left", p.detail);
    if (still) {
      const flagged = sh("node", ["tools/parts.mjs", "--unit", "room", "--standins", still]).out.split("\n").find((l) => /no flagged pixel/.test(l)) || "";
      ctx.say(/^PASS/.test(flagged.trim()), "the parts check: no flagged pixel in the standins view from the seat", flagged ? short(flagged.replace(/^\w+\s+[^:]*:\s*/, ""), 160) : "tools/parts.mjs printed no line for the standins view");
    } else ctx.none("the parts check: no flagged pixel in the standins view from the seat", standinsMended ? "the standins view could not be drawn on this machine" : notMended);
    // The page's own list (a still record's standIns: every part flagged since the page loaded). It also names
    // a flag with no shape and a flag whose id the code puts together, which no pixel and no reading of the source shows.
    put("the parts check: the page names no stand-in in a night drawn from the seat", pageStandInsLine(still ? json(`${still}.record.json`) : null));
    // every core grip
    grips(cfg.hands.coreGrips);
    // the scripted whole night
    const nightRecord = {};
    for (const mode of modes) {
      const rec = `${dir}/phase${phase}.night.${mode}.json`;
      rmSync(rec, { force: true });
      sh("npx", ["tsx", "tools/lib/gate-night.ts", "--mode", mode, "--seeds", seeds.join(","), "--out", rec], { timeout: 60 * 60 * 1000 });
      nightRecord[mode] = json(rec);
      put(`the scripted whole night plays to its end in \`${mode}\`${seeds.length > 1 ? `, ${seeds.length} seeds` : ""}: no stuck turn, no line twice against the rules of the script, exactly 52 cards throughout`, nightLine(nightRecord[mode], seeds, mode));
    }
    // freeze
    const fr = ctx.freezeLine(ctx.progress);
    ctx.say(fr.ok, "freeze logged", fr.detail);
    // signed out, opened now
    if (ctx.flags.has("no-live")) ctx.none("the game opens from the deployed address signed out", "not run: --no-live was given");
    else if (!liveAddress) ctx.say(false, "the game opens from the deployed address signed out", 'kit/PROGRESS.md has no "- Live address:" line');
    else {
      const so = sh("node", ["tools/signedout.mjs"], { timeout: 10 * 60 * 1000 });
      const why = { 0: "the game's page was served and said it is ready", 2: "a wall or an error was served", 3: "the game's page was served and said it failed, or never said it was ready", 1: "the check itself failed" }[so.exit] || "the check did not end";
      const botCheck = so.exit === 0 ? null : botCheckOf(newestSignedOut());
      if (botCheck) ctx.none("the game opens from the deployed address signed out", `\`node tools/signedout.mjs\` exit ${so.exit}: ${botCheck}. What a visitor is served is not measured from this machine`);
      else ctx.say(so.exit === 0, "the game opens from the deployed address signed out", `\`node tools/signedout.mjs\` exit ${so.exit}: ${why}. ${short(so.tail, 160)}`);
      const deployed = /commit[^0-9a-f]{0,12}([0-9a-f]{7,40})/i.exec(so.out);
      if (so.exit === 0 && !(deployed && git("rev-parse", "HEAD").startsWith(deployed[1]))) ctx.none("the deployed address serves this commit", `the signed-out check does not say which commit the address serves${deployed ? ` (it names ${deployed[1]}, HEAD is ${head})` : ""}`);
    }
    // one visitor pass: the emulator's record, and mouse hands
    const trackedRecord = at("tools", "emulator", "records", "emulator_hands.json");
    const runRecord = `${dir}/phase${phase}.emulator_hands.json`;
    const emulatorFile = emulatorFresh(trackedRecord, head) ? trackedRecord : runRecord;
    const fresh = emulatorFresh(emulatorFile, head);
    const emulator = fresh ? { exit: 0 } : existsSync(at("tools", "emulator", "hands-play.mjs")) ? asItWas(trackedRecord, runRecord, () => sh("node", ["tools/emulator/hands-play.mjs"], { timeout: 30 * 60 * 1000 })) : { exit: -1 };
    const e = emulatorLine(emulatorFile, { head, ran: !fresh, exit: emulator.exit });
    ctx.say(e.ok, "one visitor pass in the headset emulator: a hand played to its end (an emulator, not a headset)", e.detail);
    const visitorDir = `${dir}/phase${phase}.visitor`;
    rmSync(visitorDir, { recursive: true, force: true });
    const visit = existsSync(at("tools", "visitor.mjs")) ? sh("node", ["tools/visitor.mjs", "--seed", String(cfg.seed), "--every", "0", "--out", visitorDir], { timeout: 60 * 60 * 1000 }) : { exit: -1 };
    put("one visitor pass in a desktop browser with mouse hands", visitorLine(json(`${visitorDir}/visitor.json`), { head, exit: visit.exit }));
    ctx.none("the game in a real headset", "nobody in the build has a headset; an emulator is not a headset (UNKNOWN)");
    // the papers
    const f = facts();
    const filming = text(at("FILMING.md"));
    const known = { presets: f.presets, gags: f.gags, lines: (json(at("script", "lines.json")) || []).map((l) => l.id).filter(Boolean) };
    put("`FILMING.md` is written: it holds what kit/01-BRIEF.md asks", filmingHoldsLine(filming));
    const playsFile = `${dir}/phase${phase}.plays.json`;
    rmSync(playsFile, { force: true });
    if (filming) sh("npx", ["tsx", "tools/lib/gate-plays.ts", "--out", playsFile], { timeout: 20 * 60 * 1000 });
    put("`FILMING.md` exists and every event it names plays from an address", filmingLine(filming, known, json(playsFile)));
    put("`README.md` lists every review parameter with one example", readmeParametersLine(text(at("README.md"))));
    // Review stop 3
    put("Review stop 3: a preview video of one whole hand (export.files.previewWholeHand)", keptLine(tracked, cfg, "previewWholeHand"));
    for (const unit of Object.keys(cfg.units)) put(`Review stop 3: one still of ${unit}${unit === "shop" ? ", shown alone" : " beside its approved picture"} (export.files.unitStill)`, keptLine(tracked, cfg, "unitStill", { Unit: unitName[unit] ?? unit }));
    return nightRecord;
  };

  // ---- Phase 8, quality finish and delivery: "each unit's final number and state from the frozen build; gauntlet
  // evidence; files delivered with measured sizes; signed-out check done." kit/09-QA-GAUNTLET.md asks that `npm
  // test`, `npm run determinism` and this gate are green on the frozen commit, so Phase 7's lines are run again
  // here, with the whole night on three seeds in `capture` and in `autopilot` (the gauntlet's row 10).
  const phase8 = () => {
    phase7([cfg.seed, cfg.seed + 1, cfg.seed + 2], ["capture", "autopilot"]);
    put("each unit's final number and state from the frozen build", finalScoresLine(ctx.progress, Object.keys(cfg.units)));
    put("gauntlet evidence: a result for every row of kit/09-QA-GAUNTLET.md", gauntletLine(ctx.progress, gauntletRows(text(at("kit", "09-QA-GAUNTLET.md")))));
    put("`parts/PARTS.json`: every part `built` or `fallback`", registerLine(json(at("parts", "PARTS.json"))));
    for (const [name, r] of previewCheckLines(tracked, cfg, (f) => checkPreview({ file: at(f) }))) put(name, r);
    const delivered = ["previewWholeHand", "unitStill"].flatMap((k) => keptOf(tracked, cfg.export?.files?.[k] || "\u0000", {}));
    const sized = delivered.filter((f) => tracked.includes(`${f}.record.json`) && statSync(at(f)).size > 0);
    ctx.say(delivered.length > 0 && sized.length === delivered.length && existsSync(at("FILMING.md")), "files delivered with measured sizes", delivered.length ? `${sized.length} of ${delivered.length} delivered files have a record beside them; FILMING.md ${existsSync(at("FILMING.md")) ? `${statSync(at("FILMING.md")).size} bytes` : "missing"}` : "no preview of a whole hand and no unit still is tracked, so nothing is delivered to measure");
    const big = tracked.filter((f) => existsSync(at(f)) && statSync(at(f)).size > cfg.repo.maxFileMb * 2 ** 20);
    ctx.say(!big.length, "the repo: no file over `repo.maxFileMb`", big.length ? `${big.length} tracked files over ${cfg.repo.maxFileMb} MB: ${short(big.join(", "), 200)}` : `${tracked.length} tracked files, none over ${cfg.repo.maxFileMb} MB`);
    put("`README.md` finished: the live address, how to run and capture, the credits, what is MEASURED and what is UNKNOWN on a real headset", readmeFinishedLine(text(at("README.md")), liveAddress));
    ctx.none("a hand played at the live address, signed out", "the signed-out check above opens the address and waits for the game to say it is ready; nobody played a hand there in this run");
    ctx.none("Review stop 3 approved by Brandon", "Brandon's own review: no tool measures it");
  };

  ({ 3: phase3, 4: phase4, 5: phase5, 6: phase6, 7: () => phase7(), 8: phase8 })[phase]();
};
