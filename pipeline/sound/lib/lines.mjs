// A piece of the review set is not a scene by itself (kit/addenda/004, section 5: the manager's call M17; the
// lead's Decision B23). kit/11-TALK.md, section 7: "A conversation is a `sequence` moment or a reply chain.
// Single calls of the game (bets, the deal) are made one line at a time." A piece of script/review_set.json is a
// list of rows to play in order; it does not say how they are voiced. The rule is read from script/moments.json,
// not from a list of ids.

/** The moment that holds a row, or null. `moments` is the `moments` list of script/moments.json. */
export const momentOf = (rowId, moments) => moments.find((m) => (m.entries ?? []).some((e) => e.id === rowId)) ?? null;

/** True when a moment is a conversation: a `sequence`, or one end of a reply chain. */
export const isConversation = (moment, moments) => Boolean(moment) && (moment.play === "sequence" || Boolean(moment.reply_to) || moments.some((m) => m.reply_to === moment.id));

/**
 * How a piece is voiced: "lines" when every one of its rows sits in a moment that is neither a `sequence` nor
 * part of a reply chain (each row is then made alone, one call a row); "scene" otherwise (one call for the piece).
 * A row that is in no moment at all leaves the piece a scene: nothing is guessed.
 */
export const madeAs = (piece, moments) => {
  const ms = piece.ids.map((id) => momentOf(id, moments));
  return ms.length > 0 && ms.every((m) => m && !isConversation(m, moments)) ? "lines" : "scene";
};

/**
 * The most the planned calls of a piece made one line at a time may add up to, in credits (Decision B23: "refuse
 * to start if the sum of the 23 planned is over 470"): the piece's price as one scene plus 7 in 100 for the
 * rounding up of each call.
 */
export const LINES_SUM_OVER_SCENE = 1.07;
/** A first line voiced alone that costs more than this a character stops the piece (the lead, Dec 2, 2026, 1:53 AM MT). */
export const LINE_PRICE_STOP = 1;
/** The words a ledger note of a line made alone carries. */
export const LINE_NOTE = "one line alone";

/**
 * The one row that is made first as the proof of the shape and the price (Decision B23: "first ONE row as the
 * proof of the shape and the price, the shortest"): the row of the piece with the fewest characters in its `v4`,
 * the first of them in the piece's order where two are as short.
 */
export const proofLine = (piece, lines) =>
  piece.ids.map((id) => ({ id, n: String(lines.find((l) => l.id === id)?.v4 ?? "").length })).reduce((a, b) => (b.n < a.n ? b : a)).id;
/**
 * The pieces whose proof passed, each with what was measured (written by the buyer after the proof line's checks
 * passed on the file that ships). Until a piece is here, no other row of it is bought (Decision B23: "Only when
 * its checks pass on the shipped file do the other 22 go").
 */
export const LINE_PROOF = {
  hand: "A6.34 made alone Dec 2, 2026, 2:29:35 AM MT: one input accepted (HTTP 200), eleven_v4 named by the service's history item, 18 characters charged 8 (0.444 credits a character), 9 of 9 machine checks passed, and the two shipped files read back (audio/records/talk.A6.34.md; commit c0f024f)",
};
