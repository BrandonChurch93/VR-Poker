// Shape checks and the roads at no cost (the manager's call M16, Dec 2, 2026, 1:40 AM MT; the lead's Decisions
// B20 and B22). A take that failed ONLY a shape check buys no remake until the take already bought has been
// tried again at no cost; a remake is bought only if no cut of that take passes. The unattended buyer holds
// such a take and moves on.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
