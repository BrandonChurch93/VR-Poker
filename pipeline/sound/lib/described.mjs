// The blind description of a kept sound take (kit/12-SOUND.md, section 6; kit/addenda/006, the manager's call M12).
// Pure: what was asked and answered in; what happens next out. The asking itself is done by the buyer with a tool
// that takes audio and costs no ElevenLabs credits; what the tool says is STATED by a tool, never a hearing.

/** How many times a file is described when its first description fails it. */
export const ASKS = 3;

/**
 * `asks`: the descriptions of one file in the order they were asked, each { fails: true | false }.
 * `fails` is true when the description names something in the row's `must_not` or misses the thing in its
 * `sounds_like`. The rule of kit/addenda/006, section 3:
 * - a first description that passes: the take passes this check;
 * - a first description that fails is not yet a failed take: the same file is described twice more;
 * - the take fails only if at least two of the three fail it (then it is remade once, at once);
 * - if only one of the three failed, the take passes and is named at Review stop 2 among those to listen to first.
 */
export const descriptionVerdict = (asks) => {
  if (!asks.length) return { state: "not run", pass: null, askAgain: 0, remake: false, listenFirst: false, failed: 0 };
  const three = asks.slice(0, ASKS);
  const failed = three.filter((a) => a.fails).length;
  if (!three[0].fails) return { state: "passed", pass: true, askAgain: 0, remake: false, listenFirst: false, failed: 0 };
  if (three.length < ASKS) return { state: "asked again", pass: null, askAgain: ASKS - three.length, remake: false, listenFirst: false, failed };
  if (failed >= 2) return { state: "failed", pass: false, askAgain: 0, remake: true, listenFirst: false, failed };
  return { state: "passed, described three times and failed once", pass: true, askAgain: 0, remake: false, listenFirst: true, failed };
};

/** What the ledger row's note gets when the three descriptions fail the take: the words the plan reads (checksSay). */
export const descriptionNote = (verdict, when) => (verdict.remake ? `blind description, asked ${ASKS} times and failed ${verdict.failed} (${when}; kit/addenda/006): check not passed: blind description` : null);

/** A file is described only after its measured checks pass (kit/addenda/006, section 3, "Order"). */
export const mayDescribe = (checksWord) => checksWord === "passed";


/** The name of the check in a ledger note and in a remake's reason. */
export const DESCRIPTION_CHECK = "blind description";

/** "once TEN remakes have been bought on a description alone, buy no more that way until the manager has seen the list" (M19). */
export const DESCRIPTION_REMAKE_CAP = 10;

/** The remakes bought on a description alone so far, from the ledger. */
export const descriptionRemakes = (ledger) => ledger.filter((r) => /^remake of (take|piece)/.test(r.note ?? "") && (r.note ?? "").split(";")[0].includes(DESCRIPTION_CHECK) && Number(r.credits_charged) > 0);

/**
 * The words a remake on a description adds to the row's own (written in the record only; sound/sounds.json is not edited).
 * A row is here only by a call of the manager's that gives the words.
 */
export const DESCRIPTION_REMAKE_WORDS = {
  // M18: "its words adding one short metallic pop of the cap before a brief hiss".
  "beer.cap": "One short metallic pop of the cap before a brief hiss.",
};

/** The words sent by a remake on a description: the row's prompt and the manager's sentence; null where no words were given (same words again). */
export const descriptionRemakeWords = (row) => (DESCRIPTION_REMAKE_WORDS[row.id] ? `${row.prompt} ${DESCRIPTION_REMAKE_WORDS[row.id]}` : null);

/** The words a ledger note gets when a take was described: by them a row is known to carry its description's verdict. */
export const DESCRIBED_MARK = "described blind with no call";

/** True when a ledger note says the take failed two of three blind descriptions (the words described.mjs writes). */
export const failedByDescription = (note) => new RegExp(`${DESCRIBED_MARK} \\([^)]*\\): check not passed: (the )?${DESCRIPTION_CHECK}`).test(note ?? "");

// ---- Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): every answer on the record; the mark held ----

/** The decision that holds the mark of a take failing two of three until the manager has seen the table. */
export const HELD_BY = "Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT)";

/** How many times more an ask that came back with no description at all is asked (B34, point 2). */
export const EMPTY_ASKS_MORE = 3;

/**
 * True when the tool's answer is no description at all: it says it got no sound, or nothing, or silence. For a file
 * that measures as not silent that is the tool's fault and not a description (B34, point 2): the ask is asked again,
 * and written `not run` when it stays empty. It counts neither as a pass nor as a fail.
 */
export const isNoDescription = (heard) => {
  const t = String(heard ?? "").trim();
  return !t || /^(nothing|silence|no sound)\b[\s.]*(\(.*\))?$/i.test(t) || /\bno audio\b[^.]*\b(provided|attached|included)\b/i.test(t) || /^no audio\b/i.test(t);
};

/**
 * The verdict of one take from its asks, each { heard, fails, half, notRun }. An ask with `notRun` is no description
 * and is left out of the count. The rule of kit/addenda/006 on the descriptions that are left:
 * the first passes: not failed; two of the first three fail: failed; three asked and one failed: not failed, listen
 * first; fewer than three real descriptions and no two fails: not decided.
 * `half` of a failed take: "a" where a failing description names something in `must_not`, else "b" (it only misses
 * the thing in `sounds_like`).
 */
export const takeVerdict = (asks) => {
  const real = asks.filter((a) => !a.notRun);
  const three = real.slice(0, ASKS);
  const failing = three.filter((a) => a.fails);
  const half = failing.some((a) => a.half === "a") ? "a" : failing.length ? "b" : null;
  if (!real.length) return { verdict: "not run", failed: false, listenFirst: false, half: null, real: 0 };
  if (!three[0].fails) {
    // Asks past the first are more than the rule needs; where both of them fail the take is named to listen to first.
    const later = three.slice(1);
    return { verdict: "not failed", failed: false, listenFirst: later.length === 2 && later.every((a) => a.fails), half: null, real: real.length };
  }
  if (failing.length >= 2) return { verdict: "failed: two of three", failed: true, listenFirst: true, half, real: real.length };
  if (three.length === ASKS) return { verdict: "not failed: one fail of three", failed: false, listenFirst: true, half, real: real.length };
  return { verdict: "not decided: an ask was not run", failed: false, listenFirst: true, half, real: real.length };
};

/** The words a ledger note gets for a take that failed two of three. */
export const describedNote = (d) => `${DESCRIBED_MARK} (${d.when}): check not passed: ${DESCRIPTION_CHECK} (two of three fail, ${String(d.why).replace(/;/g, ",")})`;

/**
 * The letter of kit/12, section 6, and kit/addenda/006, applied to every take whose mark is held: each such take's
 * ledger row gets the mark (its one remake is then due, and a row with a piece so marked ships nothing until then).
 * Pure: the data and the ledger rows in; the new data, the new rows and the files marked out.
 */
export const applyHeld = (data, ledger) => {
  const rows = ledger.map((r) => ({ ...r }));
  const marked = [];
  const out = data.map((d) => {
    if (!d.held || !String(d.verdict).startsWith("failed")) return d;
    const i = rows.findIndex((r) => r.kind === "sound" && (r.note ?? "").includes(`kept ${d.file}`));
    if (i >= 0 && !rows[i].note.includes(DESCRIBED_MARK)) {
      rows[i].note = `${rows[i].note}; ${describedNote(d)}`;
      marked.push(d.file);
    }
    const { held, ...rest } = d;
    return { ...rest, wasHeldBy: held };
  });
  return { data: out, rows, marked };
};

/** The first words of the flag a described take carries among those to listen to first. */
export const DESCRIBED_FLAG = "blind description";

/**
 * The flag of each described take that is named to listen to first (B34, point 4; kit/addenda/006), with the tool's
 * words: a take that failed two of three with the mark held, one that failed one of three, one not decided, and one
 * whose two asks beyond the rule both failed. A map from the take's file name to the flag.
 */
export const describedFlags = (data) => {
  const out = new Map();
  for (const d of data ?? []) {
    if (!d.listenFirst && !(d.held && String(d.verdict).startsWith("failed"))) continue;
    const words = d.heard.map((h, i) => `${i + 1}: ${h.notRun ? "no description came back (not run)" : `"${h.heard}"${h.fails ? ` (fails, ${h.half ?? "b"})` : ""}`}`).join("; ");
    const what = String(d.verdict).startsWith("failed") ? `failed two of three${d.held ? `, the mark held by ${d.held}` : ""}` : d.verdict === "not failed" ? "not failed at the first ask; the two asks beyond the rule both fail" : d.verdict;
    out.set(d.file, `${DESCRIBED_FLAG} (STATED by a tool, not a hearing): ${what}: ${words}`);
  }
  return out;
};

/** The entries of the manifest's record with the flags of the descriptions as they stand now (older ones taken away). */
export const withDescribedFlags = (entries, data) => {
  const flags = describedFlags(data);
  return entries.map((e) => {
    const rest = (e.listenFirst ?? []).filter((w) => !String(w).startsWith(DESCRIBED_FLAG));
    const flag = flags.get(e.take_file);
    if (!flag && rest.length === (e.listenFirst ?? []).length) return e;
    return { ...e, listenFirst: flag ? [...rest, flag] : rest };
  });
};
