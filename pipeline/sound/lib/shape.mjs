// Shape checks and the roads at no cost (the manager's call M16, Dec 2, 2026, 1:40 AM MT; the lead's Decisions
// B20 and B22). A take that failed ONLY a shape check buys no remake until the take already bought has been
// tried again at no cost; a remake is bought only if no cut of that take passes. The unattended buyer holds
// such a take and moves on.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkOne, strayTicks, countingParts, STRAY_TAIL_SECONDS } from "../../../tools/lib/audiochecks.mjs";

/** The checks of a take's shape (tools/lib/audiochecks.mjs gives the names). */
export const SHAPE_CHECKS = ["one sound, no hole", "the loop's two ends", "separate pieces"];
/** The words a ledger note gets when every road at no cost was tried on a take and none passed. */
export const NO_CUT_PASSES = "no cut of the take passes";

/** The checks a closed ledger row's note says were not passed (the last word on it), as a list of names. */
export const failedChecks = (note) => {
  const all = [...String(note).matchAll(/check not passed: ([^;]+)/gi)];
  return all.length ? all[all.length - 1][1].split(" + ").map((s) => s.trim()).filter(Boolean) : [];
};
/** True when the note's failed checks are shape checks and nothing else, and no road at no cost has been ruled out yet. */
export const waitsOnNoCostRoads = (note) => {
  const failed = failedChecks(note);
  return failed.length > 0 && failed.every((n) => SHAPE_CHECKS.includes(n)) && !String(note).includes(NO_CUT_PASSES);
};

const here = path.dirname(fileURLToPath(import.meta.url));
export const ONE_SILENCE_FILE = path.join(here, "..", "one-silence.json");
export const readOneSilence = (file = ONE_SILENCE_FILE) => JSON.parse(fs.readFileSync(file, "utf8"));

/** A measured hole rounded up to the next 0.05 s (Decision B22, road i). */
export const holeNumber = (hole) => Math.round(Math.ceil(hole / 0.05 - 1e-6) * 0.05 * 100) / 100;

/**
 * Whether a take may get its row's own number (Decision B22, road i): `holes` are the silences between the
 * take's sounding parts, in seconds. One hole over the config's number, and it no longer than `maxSeconds`.
 */
export const mayGetOwnNumber = (holes, checks, maxSeconds) => {
  const over = holes.filter((h) => h > checks.oneSilenceMaxSeconds + 1e-9);
  return over.length === 1 && over[0] <= maxSeconds + 1e-9;
};

/**
 * The checks' numbers for one kept file: the config's, with the row's own oneSilenceMaxSeconds where the row
 * has one and the file is one of those it was given for. The config's number itself is never changed.
 */
export const checksFor = (row, checks, fileName, data = readOneSilence()) => {
  const own = data.rows?.[row.id];
  if (!own || !own.files?.[fileName]) return checks;
  if (own.seconds > data.maxSeconds) throw new Error(`${row.id}: its own oneSilenceMaxSeconds (${own.seconds}) is above ${data.maxSeconds} s`);
  return { ...checks, oneSilenceMaxSeconds: own.seconds };
};

// ---- the roads of a `one` take, measured (kit/addenda/008, section 3.2; the manager's calls M44 and M47) ----

/** What a ledger note gets when the roads at no cost were tried on a `one` take and none passed (`sound.mjs roads --none`). */
export const ROADS_TRIED = "the roads at no cost tried with no call";

/**
 * Where a kept `one` take stands on the roads at no cost. Measured, with no call and no check changed:
 * `checkOne` and `strayTicks` are run as they are, at the config's number and at the row's own where it has one.
 * `named`: the row's own words name sounds that come apart in time (NAMED_APART of lib/pieces.mjs).
 * `several`: the row's event is more than one sound (`eventKind`), so the first road (its own number) is its road.
 * `own`: the checks with the row's own number for this file (`checksFor`), or the config's where it has none.
 * The states:
 * - "whole": the take passes as it came back. Nothing is trimmed and nothing is held.
 * - "own number": it passes whole with the row's own number. Nothing is trimmed. `recheck` says so on the ledger.
 * - "trimmed": it passes only with stray ticks trimmed away with the tail, and the row's words name no late sound:
 *   the trim stands (kit/addenda/008, section 3.2).
 * - "trimmed, named": the same, on a row whose words name a late sound: the trim would cut what may be that
 *   sound. The row goes the first road; the take does not ship trimmed.
 * - "held": it fails `one sound, no hole` and no trim mends it (the manager's call M16).
 * `mayOwn`: by the measure alone the first road is open (one hole over the config's number, no longer than
 * `maxSeconds`). The blind description is the other half of that road and is never measured here.
 */
export const oneRoads = (samples, rate, { checks, own = checks, named = false, several = named, maxSeconds = 1.5 }) => {
  // The parts that count, as `checkOne` reads them (the lead's B3641 (1)): a sliver bounds no hole.
  const parts = countingParts(samples, rate, checks).parts;
  const holes = parts.slice(1).map((p, i) => p.start - parts[i].end);
  const over = holes.filter((h) => h > checks.oneSilenceMaxSeconds + 1e-9);
  const whole = checkOne(samples, rate, checks)[0];
  const hasOwn = own.oneSilenceMaxSeconds !== checks.oneSilenceMaxSeconds;
  const withOwn = hasOwn ? checkOne(samples, rate, own)[0] : null;
  const ticks = whole.pass ? null : strayTicks(samples, rate, checks);
  const afterTrim = ticks ? checkOne(samples.subarray(0, Math.min(samples.length, Math.round((ticks.end + STRAY_TAIL_SECONDS) * rate))), rate, checks)[0] : null;
  const state = whole.pass ? "whole" : withOwn?.pass ? "own number" : afterTrim?.pass ? (named ? "trimmed, named" : "trimmed") : "held";
  const hole = over.length ? Math.max(...over) : 0;
  const last = parts.length ? parts[parts.length - 1] : null;
  // The number offered is the hole rounded up to 0.05 s (Decision B22). `hair` is a guard: it is true only if the take
  // would not pass with the number offered. Since the lead's ruling B160 (the margin of 1e-9 s in `checkOne`) a hole
  // that reads a hair over a round number (from 1.6 s to 2.8 s, read as 1.2000000000000002 s) passes at that number, so it is false there.
  const ownSeconds = over.length === 1 ? holeNumber(over[0]) : null;
  const hair = ownSeconds !== null && ownSeconds <= maxSeconds + 1e-9 && !checkOne(samples, rate, { ...checks, oneSilenceMaxSeconds: ownSeconds })[0].pass;
  return {
    state,
    parts,
    holes,
    over,
    hole,
    last,
    ticks,
    whole,
    withOwn,
    afterTrim,
    several,
    named,
    mayOwn: several && mayGetOwnNumber(holes, checks, maxSeconds) && !hair,
    ownSeconds,
    hair,
    maxSeconds,
  };
};

/** The measure of a take's holes in plain words: for the ledger's note, the record and the message to the lead. */
export const roadsMeasure = (r, checks) => {
  const s = (x) => x.toFixed(2);
  if (!r.parts.length) return "the take holds no sound";
  const where = r.last ? `the last sound stands at ${s(r.last.start)} s for ${(r.last.end - r.last.start).toFixed(3)} s` : "";
  if (!r.over.length) return `${r.parts.length} sounding parts and no silence over ${checks.oneSilenceMaxSeconds} s; ${where}`;
  return `${r.parts.length} sounding parts; ${r.over.length === 1 ? `one silence over ${checks.oneSilenceMaxSeconds} s, of ${s(r.over[0])} s` : `${r.over.length} silences over ${checks.oneSilenceMaxSeconds} s (${r.over.map(s).join(", ")} s)`}; ${where}`;
};

/**
 * Whether `sound.mjs roads --none` may write that no road at no cost passes, and so open the take's one remake.
 * It refuses wherever a road still stands by the measure, so that no remake is bought on a word alone:
 * - a take that passes whole, or with its row's own number, or by a trim that takes no named sound, has nothing to rule out;
 * - where the first road is open by the measure (`mayOwn`), only a failed blind description closes it: its words
 *   must be given (`described`), word for word.
 * Returns { ok, why }.
 */
export const mayRuleOut = (r, { described = "" } = {}) => {
  if (r.state === "whole") return { ok: false, why: "the take passes `one sound, no hole` as it came back: nothing is trimmed, nothing is held, and there is no road to rule out" };
  if (r.state === "own number") return { ok: false, why: "the take passes whole with its row's own oneSilenceMaxSeconds (pipeline/sound/one-silence.json): the first road passed. Run `node pipeline/sound/sound.mjs recheck \"<why>\"` so the ledger says so" };
  if (r.state === "trimmed") return { ok: false, why: "the take passes with stray ticks trimmed away with the tail, and the row's words name no late sound (it is not one of the rows of the manager's calls M44 and M47): the trim stands (kit/addenda/008, section 3.2) and no remake is due" };
  if (r.mayOwn && !String(described).trim()) return { ok: false, why: `by the measure the first road is open (one hole of ${r.over[0].toFixed(2)} s, no longer than ${r.maxSeconds} s): only a blind description that misses a thing in sounds_like or names a thing in must_not closes it. Give its words: --described "<each description, word for word>"` };
  return { ok: true, why: "" };
};
