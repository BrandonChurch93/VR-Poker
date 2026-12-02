// A new take of a named piece on a note from Brandon (kit/addenda/012, section 3.2; the manager's call M56).
// Brandon heard the sounds at Review stop 2 on Dec 2, 2026, about 12:30 PM MT and named four things to make again.
// This file holds what may be bought on that note and nothing else: the pieces, the two voice rows, the ledger's
// reason, the one remake, the one retry, and the hard stop at the ceiling. Pure: the ledger in, an answer out.
import { num } from "./ledger.mjs";
import { BAD, checksSay } from "./plan.mjs";
import { passMarksOf } from "../../../tools/lib/audiochecks.mjs";

export const NOTE = {
  addendum: "kit/addenda/012-his-answer-at-review-stop-2.md",
  call: "M56",
  /** The reason every ledger row of the note carries, word for word. */
  reason: "Brandon's note, Dec 2, 2026, about 12:30 PM MT",
  /** "inside a ceiling of 275 credits charged for all of M56, remakes and retries included". */
  ceiling: 275,
};

/** The pieces Brandon named, in the order they are bought. `characters` is the length of the row's prompt as the addendum gives it. */
export const NOTE_PIECES = [
  { id: "cigar.ash", pieces: [1, 2, 3], seconds: 1, characters: 265 },
  { id: "watch.button", pieces: [1, 2, 3], seconds: 0.5, characters: 223 },
  { id: "peanut.ashtray", pieces: [1], seconds: 1, characters: 222 },
];
/** Vince's laugh: one call of two rows in the scene's order; only the last row's new cut is kept. */
export const NOTE_VOICE = { piece: "peanut", rows: ["C6.20", "C6.21"], keep: "C6.21", v4: "[a real laugh, caught off guard, three beats] ...", model: "eleven_v4", stem: "peanut.note" };

/**
 * kit/addenda/013, section 3.5 (the manager's call M65): one more call for the laugh, with no word in it. "One call.
 * No remake on the same string, whatever the checks say. The kit's one retry after a failed call stands, inside the
 * ceiling." It is a unit of its own in the ledger, so the two takes of addendum 012 do not close it and it does not
 * open them again. It counts against the same ceiling: its rows carry the same reason.
 */
export const NOTE_LAUGH = { addendum: "kit/addenda/013-cuts-from-the-takes-and-the-wordless-laugh.md", short: "kit/addenda/013", call: "M65", unit: `the laugh with no word, rows ${NOTE_VOICE.rows.join(" and ")}`, take: "wordless" };

export const notePiece = (id, n) => {
  const e = NOTE_PIECES.find((p) => p.id === id && p.pieces.includes(n));
  return e ? { id, piece: n, seconds: e.seconds, characters: e.characters } : null;
};

/** The first words of a ledger note of the road. They match none of the kit's own (`take 1 of`, `piece 1 of`), so the order's plan reads the old rows as before. */
const head = (what, unit) => `on a note, ${what} for ${unit}`;
/** `by`: the addendum and the call the unit was opened by (addendum 012, M56, unless it is named). */
export const noteWhy = (unit, { remake = null, retry = null, by = null } = {}) => {
  const from = `(${by?.short ?? "kit/addenda/012"}, ${by?.call ?? NOTE.call})`;
  return remake ? `${head("remake", unit)}: ${remake}; ${NOTE.reason} ${from}` : retry ? `${head("retry", unit)}: ${retry}; ${NOTE.reason} ${from}` : `${head("new take", unit)}: ${NOTE.reason} ${from}`;
};
export const unitOf = (piece) => `piece ${piece}`;
export const VOICE_UNIT = `rows ${NOTE_VOICE.rows.join(" and ")}`;

export const isNoteRow = (r) => String(r.note ?? "").includes(NOTE.reason);
/** The credits charged so far for the addendum: every closed row's charge; a row still open counts at its planned credits. */
export const noteCharged = (ledger) => ledger.filter(isNoteRow).reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);
/** The hard stop: "adds the credits charged so far for addendum 012 to this call's planned credits and refuses the call if the sum would pass 275". */
export const noteMayBuy = (ledger, planned, ceiling = NOTE.ceiling) => {
  const charged = noteCharged(ledger);
  const sum = charged + planned;
  return sum > ceiling
    ? { ok: false, charged, sum, why: `addendum 012 has ${charged} credits charged so far and this call is planned at ${planned}: the sum of ${sum} would pass its ceiling of ${ceiling}. The lead is told` }
    : { ok: true, charged, sum, why: "" };
};

/** The state of one unit of the note, from the ledger alone. */
export const noteState = (ledger, id, kind, unit, paidRetries = 1) => {
  const mine = ledger.filter((r) => r.row_id === id && r.kind === kind && isNoteRow(r) && new RegExp(`^on a note, (new take|remake|retry) for ${unit}:`).test(r.note));
  const isRemake = (r) => r.note.startsWith(head("remake", unit));
  const isRetry = (r) => r.note.startsWith(head("retry", unit));
  const closed = mine.filter((r) => num(r.credits_charged) !== null);
  const bad = closed.filter((r) => BAD.test(r.note));
  const good = closed.filter((r) => !BAD.test(r.note) && num(r.credits_charged) > 0);
  const remade = good.filter(isRemake).pop() ?? null;
  // The first take is the new take, or the retry that stood in for a failed call of it.
  const first = good.filter((r) => !isRemake(r)).pop() ?? null;
  const retries = mine.filter(isRetry).length;
  let state;
  if (remade) state = checksSay(remade.note) === "passed" ? "bought" : "failed";
  else if (first) state = checksSay(first.note) === "passed" ? "bought" : "remake due";
  else if (bad.length > paidRetries) state = "failed";
  else state = bad.length ? "retry due" : "waiting";
  return { state, first, remade, retries, bad: bad.length, calls: mine.length, spent: mine.reduce((t, r) => t + (num(r.credits_charged) ?? 0), 0) };
};

/**
 * May this call of the note be made? One new take; one remake after a failed check or mark, with the same words;
 * one retry after a failed call; never a third call for a unit.
 */
export const noteGuard = (ledger, { id, kind = "sound", unit, remake = null, retry = null, paidRetries = 1, noRemake = false, by = null }) => {
  const st = noteState(ledger, id, kind, unit, paidRetries);
  const no = (why) => ({ ok: false, why, state: st.state });
  // kit/addenda/013, section 3.5: this unit is one call. Its take is never made again, whatever the checks say.
  if (noRemake && remake) return no(`${id}, ${unit}: one call, and no remake on the same string, whatever the checks say (${by?.short ?? "the addendum"}, section 3.5). If it missed a mark it is not kept and its numbers go to the lead.`);
  if (noRemake && (st.first || st.remade) && !retry) return no(`${id}, ${unit}, has its one call in the ledger. No remake on the same string, whatever the checks say (${by?.short ?? "the addendum"}, section 3.5): nothing more is bought for it.`);
  if (remake === true) return no('A remake needs its reason: --remake "<the check or the mark that failed>".');
  if (retry === true) return no('A retry needs its reason: --retry "<what failed>".');
  if (remake && retry) return no("A call is a remake or a retry, not both.");
  if (retry) {
    if (!st.bad) return no(`${id}, ${unit}: no call of the note has failed, so there is nothing to retry.`);
    if (st.retries >= paidRetries) return no(`${id}, ${unit}, has had its ${paidRetries} retry after a failed call. The lead is told (kit/12-SOUND.md, section 5).`);
    // The retry stands for the call that failed: of the remake if the first take is there, else of the first take.
    if (noRemake && (st.first || st.remade)) return no(`${id}, ${unit}, has its one call in the ledger: there is no failed call left to retry.`);
    return { ok: true, state: st.state, note: noteWhy(unit, { retry, by }) };
  }
  if (st.state === "retry due" || (st.bad && !st.first && st.retries < paidRetries)) return no(`${id}, ${unit}: the call of the note failed. One retry at most, and only once the failure is understood: --retry "<what failed>".`);
  if (remake) {
    if (!st.first) return no(`${id}, ${unit}, has no take on the note in the ledger: a remake is of a take that is there.`);
    if (st.remade) return no(`${id}, ${unit}, has had its one remake on the note. Never a third call for a piece: both takes go to the lead with their numbers (kit/addenda/012, section 3.2).`);
    if (checksSay(st.first.note) === "passed") return no(`${id}, ${unit}: the take on the note passed its checks and its marks. A remake is bought only after a failed check or mark.`);
    return { ok: true, state: st.state, note: noteWhy(unit, { remake, by }) };
  }
  if (st.first || st.remade) return no(`${id}, ${unit}, has its one take on the note in the ledger. ${st.state === "remake due" ? 'It missed a check or a mark: its one remake is bought with --remake "<what failed>".' : "The same audio is not made over and over."}`);
  if (st.state === "failed") return no(`${id}, ${unit}: the call of the note failed and its one retry failed. The lead is told.`);
  return { ok: true, state: st.state, note: noteWhy(unit, { by }) };
};

/**
 * The laugh's one call on paper (kit/addenda/013, section 3.5): what is sent, what it is planned to cost, what the
 * addendum has been charged, and whether the guard and the ceiling let it through. Pure: the ledger in, lines out.
 * `texts`: the two texts as sent; `price`: credits a character; `paidRetries`: the kit's retries after a failed call.
 */
export const laughPlan = (ledger, texts, price, paidRetries = 1) => {
  const characters = texts.reduce((n, t) => n + t.length, 0);
  const planned = Math.ceil(characters * price - 1e-9);
  const mine = ledger.filter(isNoteRow);
  const charged = noteCharged(ledger);
  const guard = noteGuard(ledger, { id: NOTE_VOICE.stem, kind: "voice", unit: NOTE_LAUGH.unit, paidRetries, noRemake: true, by: NOTE_LAUGH });
  const may = noteMayBuy(ledger, planned);
  return {
    rows: NOTE_VOICE.rows,
    texts,
    characters,
    price,
    planned,
    /** The ledger's rows that carry the note's reason: how many calls were made, and how many of them were charged more than nothing. */
    callsMade: mine.length,
    rowsCharged: mine.filter((r) => (num(r.credits_charged) ?? 0) > 0).length,
    charged,
    sum: charged + planned,
    ceiling: NOTE.ceiling,
    left: NOTE.ceiling - charged,
    leftAfter: NOTE.ceiling - charged - planned,
    guard,
    may,
    ok: guard.ok && may.ok,
  };
};

/**
 * The pass marks of a piece (tools/lib/audiochecks.mjs), measured on the piece as the ship step cuts it: the kept
 * stretch with `lead` s before it and `tail` s after, faded in and out. `kept` is { start, end } in seconds.
 */
export const marksOfPiece = (id, mono, rate, kept, cutRule) => {
  const fn = passMarksOf(id);
  if (!fn || !kept) return [];
  const a = Math.max(0, Math.round((kept.start - cutRule.lead) * rate));
  const b = Math.min(mono.length, Math.round((kept.end + cutRule.tail) * rate));
  const cut = Float32Array.from(mono.subarray(a, b));
  const fi = Math.round(cutRule.fadeIn * rate);
  const fo = Math.round(cutRule.fadeOut * rate);
  for (let k = 0; k < Math.min(fi, cut.length); k++) cut[k] *= k / fi;
  for (let k = 0; k < Math.min(fo, cut.length); k++) cut[cut.length - 1 - k] *= k / fo;
  return fn(cut, rate);
};

/** The plan on paper: the eight calls in their order, with seconds or characters and planned credits. Each call is rounded up. */
export const notePlan = (ledger, prices, voiceCharacters) => {
  const cost = (amount, price) => Math.ceil(amount * price - 1e-9);
  const calls = [
    ...NOTE_PIECES.flatMap((p) => p.pieces.map((n) => ({ kind: "sound", id: p.id, unit: unitOf(n), piece: n, amount: p.seconds, measure: "s", planned: cost(p.seconds, prices.sound), ...noteState(ledger, p.id, "sound", unitOf(n)) }))),
    { kind: "voice", id: NOTE_VOICE.stem, unit: VOICE_UNIT, amount: voiceCharacters, measure: "characters", planned: cost(voiceCharacters, prices.voice), ...noteState(ledger, NOTE_VOICE.stem, "voice", VOICE_UNIT) },
  ].map((c, i) => ({ n: i + 1, ...c }));
  return { calls, sum: calls.reduce((t, c) => t + c.planned, 0), charged: noteCharged(ledger), ceiling: NOTE.ceiling };
};
