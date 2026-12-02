// Whole events of a `perf` row over a take and its remake (the lead's Decision B82, Dec 2, 2026, 6:12 AM MT;
// the manager's call M32; kit/addenda/007, sections 3.3 and 4: "A piece must still be a whole event").
// A stretch of a take that was measured to be the take between its events is not a piece: it does not ship and
// does not count toward `keep`. Where the first take then holds fewer whole events than the row keeps, its
// whole events stay and the row is filled from its one remake, the loudest whole stretches first (Decision B19).
// Pure: no file is read or written here, and nothing here says how a piece sounds.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const WHOLE_EVENTS_FILE = path.join(here, "..", "whole-events.json");
export const readWholeEvents = (file = WHOLE_EVENTS_FILE) => JSON.parse(fs.readFileSync(file, "utf8"));

/**
 * A stretch of a filling take counts as a whole event only where its peak lies no more than this far under the
 * loudest stretch of the same take. The build's number, not the kit's (the kit gives none; the lead's ruling
 * B88, point 1, Dec 2, 2026, 6:36 AM MT: 15 stands). Why 15:
 * MEASURED on `money.drop.take1.wav`, the three whole events peak 0, 4.1 and 7.0 dB under the take's peak and the
 * stretch ruled not a piece (B82) 24.5 dB under; 15 lies between the two groups.
 */
export const WHOLE_EVENT_UNDER_LOUDEST_DB = 15;

/** The first words of the two flags a row of this kind can carry. */
export const EVENTS_SHORT = "fewer whole events than the row keeps";
export const EVENT_FROM_REMAKE = "a piece from the row's remake, beside the first take's";

/** True where a piece is one of the stretches named not whole: the same file, and more than half of the piece inside the stretch. */
export const namedNotWhole = (file, piece, notWhole = []) =>
  notWhole.find((x) => x.file === file && Math.min(piece.end, x.end) - Math.max(piece.start, x.start) > (piece.end - piece.start) / 2) ?? null;

/**
 * Which pieces of a row ship. `keep`: the row's number. `first` and `second` (the remake, or null):
 * { file, pieces: [{ n, start, end, peakDb, beginsWithFile, endsWithFile }] }, the pieces as cut at the config's
 * silence, blips left out already. `notWhole`: [{ file, start, end, why }].
 * Returns { kept: [{ file, n, from: "first" | "second" }] in the order they ship, left: [{ file, n, why }],
 * firstWhole, fromSecond, short } where `short` is how many the row still lacks.
 */
export const planWholeEvents = ({ keep, first, second = null, notWhole = [], underLoudestDb = WHOLE_EVENT_UNDER_LOUDEST_DB }) => {
  const left = [];
  const kept = [];
  for (const p of first.pieces) {
    const named = namedNotWhole(first.file, p, notWhole);
    if (named) left.push({ file: first.file, n: p.n, why: `not a whole event: ${named.why}` });
    else if (kept.length >= keep) left.push({ file: first.file, n: p.n, why: `the row keeps ${keep} and has them` });
    else kept.push({ file: first.file, n: p.n, from: "first" });
  }
  const firstWhole = kept.length;
  let fromSecond = 0;
  if (second && kept.length < keep) {
    const loudest = Math.max(...second.pieces.map((p) => p.peakDb));
    const can = [];
    for (const p of second.pieces) {
      const named = namedNotWhole(second.file, p, notWhole);
      const under = loudest - p.peakDb;
      if (named) left.push({ file: second.file, n: p.n, why: `not a whole event: ${named.why}` });
      else if (p.beginsWithFile) left.push({ file: second.file, n: p.n, why: "it begins with the file, so its start may be cut off" });
      else if (p.endsWithFile) left.push({ file: second.file, n: p.n, why: "it runs to the end of the file, so its end may be cut off" });
      else if (under > underLoudestDb + 1e-9) left.push({ file: second.file, n: p.n, why: `not counted as a whole event: its peak lies ${under.toFixed(1)} dB under the take's loudest stretch, more than ${underLoudestDb} dB` });
      else can.push(p);
    }
    const need = keep - kept.length;
    const taken = [...can].sort((a, b) => b.peakDb - a.peakDb).slice(0, need);
    for (const p of can) {
      if (taken.includes(p)) continue;
      left.push({ file: second.file, n: p.n, why: `a whole event by the measures, not needed: the row lacked ${need} and the loudest ${need === 1 ? "one is" : `${need} are`} kept (Decision B19)` });
    }
    for (const p of taken.sort((a, b) => a.start - b.start)) kept.push({ file: second.file, n: p.n, from: "second" });
    fromSecond = taken.length;
  }
  return { kept, left, firstWhole, fromSecond, short: Math.max(0, keep - kept.length) };
};

/** The words of the row's flag while it is short, as the lead's ruling B82 asks. Numbers in words up to twelve. */
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const shortWords = (firstWhole, take, keep) => `${WORDS[firstWhole] ?? firstWhole} whole event${firstWhole === 1 ? "" : "s"} in take ${take}, keep asks ${keep}`;

/**
 * What the ledger note of a take gets when its whole events were counted with no call. A take with fewer than
 * `keep` fails "separate pieces", and the words that every road at no cost was tried stand with it (M16), so the
 * order's own plan names its one remake as due.
 */
export const countedNote = ({ when, decision, whole, keep, noCut }) =>
  whole >= keep
    ? `whole events counted with no call (${when}; ${decision}): ${whole} of the ${keep} the row keeps: checks passed`
    : `whole events counted with no call (${when}; ${decision}): ${whole} of the ${keep} the row keeps: check not passed: separate pieces${noCut ? `; ${noCut}` : ""}`;
