// kit/addenda/009, section 4 (M23): the timing data that ships beside a voice file is checked against that file's
// own sound, and a row outside the tolerance is timed again with a free tool at no cost. This file is the rule
// itself, with no file read and no tool run: every function here is pure, so the tests can hold it.
//
// The tool is a forced aligner (pipeline/sound/align/). It is given the words that are known to be said and lays
// them over the sound. What it gives is a tool's word (STATED), never a claim about how a voice sounds.

/** kit/addenda/009, section 4: "The tolerance starts at 0.1 s and is the Builder's number". Sound: 40 dB under the file's own peak, 10 ms slices (elevenlabs.checks). */
export const TIMING = {
  toleranceSeconds: 0.1,
  sliceSeconds: 0.01,
  silenceDbUnderPeak: 40,
  edgeSlackSeconds: 0.02,
  // The tool's own score for a word runs from 0 to 1 (the mean likelihood it gives the word's letters where it
  // put them). Under this, the tool did not find the word and its answer for the row is not used. MEASURED on
  // the 76 kept cuts (Dec 2, 2026): 2 of 423 words score under 0.1 (0.021 and 0.048), the next lowest is 0.136;
  // the 0.048 is A5.07, a row of one word that the tool put at 0.546 to 0.607 s in a file that sounds from
  // 0.15 to 0.72 s. The sound owner's number, not the kit's.
  toolScoreMin: 0.1,
};

/** The words of the manifest's field `timing.state`. */
export const STATE = {
  none: "no words",
  asCame: "within the tolerance as it came",
  again: "timed again",
  untimed: "not timed: the tool could not place the words",
  unchecked: "not checked: no alignment of this file is kept and the tool is not on this machine",
  // The lead's ruling B544 (5), Dec 5, 2026, 1:55 AM MT: a line of more than three words that the forced aligner
  // could not place has its words placed by a second way that costs no credits, and the row says so.
  second: "placed by a second way: the word times of a hearing",
  // The lead's ruling B1337 (2), Dec 5, 2026, 11:41 PM MT: a named line of one word that no tool could place has
  // its word placed on the file's own sound (see ENVELOPE), and the row says so.
  envelope: "placed by the file's own envelope: one word, from the file's first sounding slice to its last",
  // The lead's ruling B1368 (2), Dec 6, 2026, 1:15 AM MT: a named line that both hearings wrote with another word
  // in a word's place has its words placed by the forced aligner given the words the hearings wrote (see HEARD_WORDS).
  heardWords: "placed by the forced aligner on the words the hearings wrote, put on the row's words by their place",
  // The lead's ruling B2143 (2), Dec 6, 2026, 10:39 PM MT: a row he named whose words the tool placed, every one
  // inside the file's sound, but with a fault of its own measure (a score under the floor, a silence inside a
  // word) ships the tool's times as they stand, listen-first with that fault as the reason (see RULED_PLACED).
  ruled: "placed by a ruling: the forced aligner's times as they stand, listen-first",
};
export const BY = { service: "the service's letter times as they came", tool: "the forced aligner", none: "nothing to time", heard: "the word times of a speech-to-text hearing of the file", envelope: "the file's own envelope", heardWords: "the forced aligner, given the words the hearings wrote" };

/** The second way of the lead's ruling B544 (5): for lines of more words than this, when the forced aligner cannot place them. */
/** The lead's mails B827 (5) and B854 (3): the wordless start of a spoken row, written into its times. */
export const WORDLESS_START = {
  rule: "the lead's mails B827 (5) and B854 (3), Dec 5, 2026",
  // The rows that may have one, each with the number of the lead's mail that named it (B1082 (2): "No row joins the
  // list without a number of mine"). C6.04's rule is its own mail's.
  // B3.05 (B1200 (b), Dec 5, 2026): "the row goes on the wordless-start list with its measured span
  // (0.03 to 1.24 s), so the caption starts at the first word and the mouth follows the wordless rule". Its start is
  // not a hearing's syllables (both hearings put the row's own "Ohh," there, STATED): it is the MEASURED sound
  // before the first word, and `span` is the span the lead named. What the sound is stays UNKNOWN until heard.
  // E5.08 (B2180 (2), Dec 6, 2026, 11:22 PM MT): "add its wordless start, MEASURED (the file's first sound to the
  // first word at 1.263 s), row first, as B3.05 carries its own." Its file sounds without a break from 0.03 s past
  // its first word (one sounding run, 0.03 to 1.56 s, MEASURED), so no silence ends the span: `toFirstWord` ends
  // it at the first word's start, as he names it. What the sound is stays UNKNOWN until heard.
  rows: [{ id: "C4.05", by: "B827" }, { id: "D2.41", by: "B854" }, { id: "C6.04", by: "B1082" }, { id: "B3.05", by: "B1200", span: { start: 0.03, end: 1.24 } }, { id: "E5.08", by: "B2180", span: { start: 0.03, end: 1.263 }, toFirstWord: true }],
  rules: { "C6.04": "the lead's mail B1082 (1), Dec 5, 2026", "B3.05": "the lead's mail B1200 (b), Dec 5, 2026", "E5.08": "the lead's ruling B2180 (2), Dec 6, 2026" },
};

/**
 * May this row have a wordless start written into its times? Only a row the lead has named (`WORDLESS_START.rows`)
 * whose script row asks for a wordless sound at its start (`asked`: the ids with a `sound_lead` in script/lines.json).
 * The rule was ruled for two rows; a third, C6.04, met it by the tool alone on Dec 5, 2026, 2:28 PM MT, before any
 * mail named it (this owner's fault; B1082 (1) then said yes). A row goes onto the list by the lead's word, never by
 * the tool's; any other row whose words cannot be placed is held out by B544 (5) (B1082 (2)). Pure.
 */
export const mayHaveWordlessStart = (id, asked) => WORDLESS_START.rows.some((r) => r.id === id) && asked.has(id);

/** The rule written beside a row's wordless start: the mail that named the row; null for a row not on the list. Pure. */
export const wordlessRuleOf = (id) => (WORDLESS_START.rows.some((r) => r.id === id) ? WORDLESS_START.rules[id] ?? WORDLESS_START.rule : null);

/**
 * The wordless start of a listed row whose span the lead named as MEASURED (B1200 (b)): from the file's first
 * sounding slice to the end of the last sounding run that ends before the row's first word. Null for a row with no
 * such span on the list, for a row whose script asks for no sound at its start, and for a file whose measured span
 * is not the one the lead named (a new take is another file: it needs his word again). Pure.
 */
export const measuredWordlessStart = (id, sound, wordTimes, asked) => {
  const row = WORDLESS_START.rows.find((r) => r.id === id && r.span);
  if (!row || !asked.has(id) || !(wordTimes ?? []).length) return null;
  const before = (sound.runs ?? []).filter(([, b]) => b <= wordTimes[0].start + EPS);
  // `toFirstWord` (E5.08, B2180 (2)): the file sounds on into the first word, so the span ends at the word's start.
  if (!row.toFirstWord && !before.length) return null;
  if (row.toFirstWord && !(sound.from < wordTimes[0].start)) return null;
  const span = { start: r3(sound.from), end: row.toFirstWord ? r3(wordTimes[0].start) : r3(before[before.length - 1][1]) };
  if (Math.abs(span.start - row.span.start) > 0.005 || Math.abs(span.end - row.span.end) > 0.005) return null;
  return { ...span, measured: true, rule: wordlessRuleOf(id) };
};

/**
 * `named`: the lead's ruling B1301 (2), Dec 5, 2026: rows he named, of one to three words (or not lines without a
 * voice), that the forced aligner cannot place are put to the same second way, at no cost. Only the lead adds to
 * the list. A named row that no hearing can place stays not timed, on the service's times. D1.13 (five words, a
 * row of a scene, not timed since before that day) was added by his ruling B1315 (5): `named.rules`.
 */
export const SECOND_WAY = {
  moreWordsThan: 3,
  rule: "the lead's ruling B544 (5), Dec 5, 2026, 1:55 AM MT",
  named: {
    // C11.13 (the lead's mail B2655 (2), Dec 7, 2026, 11:02 AM MT): "both hearings wrote the row's words, so the
    // sound says the row; only the last word's place is missing ... No credits for it. By my word it takes road (b):
    // a named row, placed at no credits, and by my word it goes on the listen-first list."
    rows: ["A3.16", "A9.11", "A9.20", "A13.06", "B6.04", "C11.06", "D1.13", "D1.17", "D1.157", "C11.13"],
    rule: "the lead's ruling B1301 (2), Dec 5, 2026, 9:49 PM MT",
    rules: { "D1.13": "the lead's ruling B1315 (5), Dec 5, 2026, 10:18 PM MT", "A3.16": "the lead's ruling B1368 (1), Dec 6, 2026, 1:15 AM MT", "D1.157": "the lead's ruling B1368 (3), Dec 6, 2026, 1:15 AM MT", "C11.13": "the lead's mail B2655 (2), Dec 7, 2026, 11:02 AM MT" },
    // The lead's ruling B1368 (1) and (3): for the rows he named there, and for no other, a hearing's word that
    // holds a measured silence longer than the tolerance starts at that silence's end (see afterSilence). It is a
    // list because the same step on every row would place B3.05, whose "stung." holds a silence INSIDE the word
    // (a hiss before it, the lead's rulings B1200 and B1214: the row stays held). Only the lead adds to it.
    // C11.13: the lead named it to be placed at no credits (B2655 (2)); the hearing's first word holds a measured
    // silence of 0.16 s (the file sounds before the word), so the step of B1368 (1) is what places it. That it is
    // this step and not the aligner's times as they stand is the sound owner's choice, told to the lead with both.
    afterSilence: { rows: ["A3.16", "D1.157", "C11.13"], rule: "the lead's ruling B1368 (1), Dec 6, 2026, 1:15 AM MT: a hearing's word that holds a measured silence longer than the tolerance starts at that silence's end", rules: { "C11.13": "the lead's mail B2655 (2), Dec 7, 2026, 11:02 AM MT (a named row, placed at no credits), by the step of his ruling B1368 (1): a hearing's word that holds a measured silence longer than the tolerance starts at that silence's end" } },
    // What stays UNKNOWN of a named row, in the lead's own words, written into the row's record.
    unknown: { "A3.16": "the lead's ruling B1368 (1): where the last word starts stays UNKNOWN between the tools (1.14 s by the hearing, 1.23 s by the service; the aligner's 1.489 s has a score of 0 and is not used). One hearing and not two is taken for this row, since the service's start of the middle word lies on the same side of the silence" },
  },
};

/** Is this row one the lead named for the second way whatever its count of words (B1301 (2))? Pure. */
export const namedForSecondWay = (id) => SECOND_WAY.named.rows.includes(id);

/** The rule written beside a named row placed by the second way: the mail that named it. Pure. */
export const namedRuleOf = (id) => SECOND_WAY.named.rules[id] ?? SECOND_WAY.named.rule;

/** Is this row one whose hearing's word may start after a silence it holds (B1368 (1), (3))? Pure. */
export const startsAfterSilence = (id) => SECOND_WAY.named.afterSilence.rows.includes(id);
/** The rule written beside a row whose word was moved to its silence's end: the mail that named the row for it. Pure. */
export const afterSilenceRuleOf = (id) => SECOND_WAY.named.afterSilence.rules?.[id] ?? SECOND_WAY.named.afterSilence.rule;

/** What the lead ruled stays UNKNOWN of a named row, or null. Pure. */
export const unknownOf = (id) => SECOND_WAY.named.unknown[id] ?? null;

/**
 * The words a hearing wrote, the lead's ruling B1368 (2), Dec 6, 2026, 1:15 AM MT (the row A10.30, "Aw, man.", that
 * both hearings wrote "Oh, man."): "the aligner is given the words both hearings wrote and its two times go on the
 * row's two words by their place; the caption stays as B1165 has it." Only for the rows he named (`rows`), only
 * where two hearings of the file wrote the same words, as many as the row has, and only where the forced aligner
 * is sure of every one of THOSE words (its score, the sound, no silence inside: toolFault). `firstWordFromSound`:
 * "the first word starts at the file's first sounding slice ... and ends where the aligner ends it. Reason: a mouth
 * that stays shut through 0.35 s of the man's own sound is the worse fault of the two." That start is a ruling and
 * not a tool's reading; what sounds before the aligner's own start of the word is UNKNOWN to the build.
 */
export const HEARD_WORDS = {
  rows: ["A10.30"],
  rule: "the lead's ruling B1368 (2), Dec 6, 2026, 1:15 AM MT: the forced aligner is given the words both hearings wrote and its times go on the row's words by their place; the caption stays (B1165)",
  firstWordFromSound: { rows: ["A10.30"], rule: "the lead's ruling B1368 (2), Dec 6, 2026, 1:15 AM MT: the first word starts at the file's first sounding slice and ends where the aligner ends it; a ruling, not a tool's reading" },
};

/** Is this row one the lead named for the words the hearings wrote (B1368 (2))? Pure. */
export const namedForHeardWords = (id) => HEARD_WORDS.rows.includes(id);

/**
 * The lead's ruling B2143 (2), Dec 6, 2026, 10:39 PM MT: seven rows that played with a plate and no sound are
 * placed in the game's list at no credits, as listen-first rows flagged for Brandon's ear, each with what the
 * tools wrote beside it. "Their timing files are written from the aligner's times as they stand and marked
 * listen-first with the reason, so the mouth moves with the sound." ONLY THE LEAD ADDS A ROW (B1082 (2)). For a
 * row on the list the forced aligner's own answer is used although its own measure names a fault in it (a word's
 * score under `toolScoreMin`, a silence inside a word longer than the tolerance), as long as it placed every word
 * and every word lies inside the file's sound; the fault is written beside the times (`timing.ruled.fault`). The
 * floor of B544 (5) is not moved for any other row. Nobody in the build has heard any of them: how each sounds
 * and whether it says its words is UNKNOWN until Brandon has heard it at Review stop 2.
 */
export const RULED_PLACED = {
  rows: ["B3.05", "E2.05", "A6.53", "E5.08", "G3.12", "G4.24", "A6.60"],
  rule: "the lead's ruling B2143 (2), Dec 6, 2026, 10:39 PM MT: placed in the game's list at no credits, listen-first, the timing written from the aligner's times as they stand",
};
/** Is this row one the lead placed by his ruling B2143 (2)? Pure. */
export const placedByRuling = (id) => RULED_PLACED.rows.includes(id);
/**
 * The rows of that ruling that had no cut under audio/voice/cuts/: both takes of each missed a check of its words, so
 * the ledger's road ships neither. The ruling names the take: "A6.53 (take 2, the one without the doubled word)",
 * "G4.24 (the better of its two takes by the tools)". `pipeline/sound/ruledtake.mjs --row <id>` copies that take's
 * cut in with a `ruledTake` field, and `ship` lets a cut so marked through; the ledger's verdict of the take is
 * not rewritten and nothing is charged. G4.24's measure is the sound owner's choice, named as such: the forced
 * aligner's least score of a word, then its mean (MEASURED Dec 6, 2026: the remake 0.643 and 0.901, the first
 * take 0.562 and 0.875; both hearings wrote both takes alike, "What did I do? I didn't do anything!").
 */
export const RULED_TAKES = {
  rule: RULED_PLACED.rule,
  rows: {
    "A6.53": { take: "A6.53.take1.remake", why: "take 2, the one without the doubled word (the hearings wrote take 1 \"Race. Sorry. Sorry, kid.\")" },
    "G4.24": { take: "G4.24.take1.remake", why: "the better of its two takes by the tools, by the sound owner's choice of measure: the forced aligner's least score of a word is 0.643 in it and 0.562 in the first take, the mean of its eight scores 0.901 and 0.875; both hearings wrote both takes alike" },
  },
};
/**
 * The lead's ruling B2143 (4), Dec 6, 2026, 10:39 PM MT, on the first takes bought by his (3): "A first take that
 * misses on its words ships listen-first (addendum 009 section 5) and gets no second take now." No list of rows:
 * the ruling names a kind of take. `pipeline/sound/ruledtake.mjs --row <id>` copies the cut of such a take in with
 * a `ruledTake` field after reading in the ledger that the call was made on B2143 (3), that it is the unit's one
 * take, and that every check it missed is one of `wordsChecks` (the checks of the words a tool heard; a take that
 * missed any other check ships nothing and is named to the lead). The row's word times come by the roads that
 * stand for every row of the lines without a voice (no word time is ruled here); a row no road places is held out
 * as B544 (5) says and is named to the lead. Nobody in the build has heard any of them: which words are said is
 * UNKNOWN until Brandon has heard the row at Review stop 2.
 */
export const FIRST_TAKES = {
  rule: "the lead's ruling B2143 (4), Dec 6, 2026, 10:39 PM MT: a first take that misses on its words ships listen-first (addendum 009 section 5) and gets no second take now",
  ledgerReason: "B2143 (3)",
  wordsChecks: ["the words heard in each cut file are the row's own words", "a line voiced alone is not heard with the same other word by both hearings", "a one-word line is said once in its take"],
};
/** Did the take miss on its words and on nothing else? `missed` is the ledger's own phrase ("a + b" for two checks). Pure. */
export const missedOnWords = (missed) => {
  const each = String(missed ?? "").split(" + ").map((x) => x.trim()).filter(Boolean);
  return each.length > 0 && each.every((x) => FIRST_TAKES.wordsChecks.some((c) => x.startsWith(c)));
};
/** May this cut ship as a first take of the lead's order that missed on its words (B2143 (4))? Only one the ruled road wrote, of a take 1. Pure. */
export const shipsByFirstTake = (cut) => Boolean(cut && cut.ruledTake?.rule === FIRST_TAKES.rule && cut.take === cut.ruledTake.take && /\.take1$/.test(cut.take ?? "") && missedOnWords(cut.ruledTake.missed));
/** May this cut ship though the ledger's verdict of its take is not "passed"? Only a ruled row's named take, marked by the ruled road, or a first take of B2143 (4). Pure. */
export const shipsByRuledTake = (cut) => Boolean(cut && placedByRuling(cut.id) && RULED_TAKES.rows[cut.id] && cut.take === RULED_TAKES.rows[cut.id].take && cut.ruledTake?.rule === RULED_TAKES.rule) || shipsByFirstTake(cut);
/** Does this row's first word start at the file's first sounding slice by the lead's ruling (B1368 (2))? Pure. */
export const firstWordFromSound = (id) => HEARD_WORDS.firstWordFromSound.rows.includes(id);

/**
 * The envelope, the lead's ruling B1337 (2), Dec 5, 2026, 11:41 PM MT: "a line of one word needs no aligner; read
 * the word's start and end off the file's own envelope (name your threshold), make its mouth file from those and
 * write the row's source as the envelope; no paid call." Only for the rows he named (`rows`), only for a row of
 * exactly `words` word, and only where the forced aligner's answer cannot be used and no hearing placed the word.
 * THE THRESHOLD, the sound owner's: the one this file measures every sound by. A slice of TIMING.sliceSeconds
 * (0.01 s) sounds when its loudest sample is no more than TIMING.silenceDbUnderPeak (40) dB under the file's own
 * peak; the word starts at the start of the first sounding slice and ends at the end of the last. A file that
 * holds a measured silence longer than the tolerance between two sounding runs is not placed so: one word is not
 * said across a silence, and what lies before such a silence may be no part of the word. MEASURED by a tool; what
 * the sound between the two edges is, word or breath, is UNKNOWN to the build.
 */
export const ENVELOPE = { rows: ["A5.07"], words: 1, rule: "the lead's ruling B1337 (2), Dec 5, 2026, 11:41 PM MT: a line of one word is placed by the file's own envelope" };

/** Is this row one the lead named for the envelope (B1337 (2))? Pure. */
export const namedForEnvelope = (id) => ENVELOPE.rows.includes(id);

const isLetter = (c) => /[\p{L}\p{N}]/u.test(c);
const r3 = (x) => Math.round(x * 1000) / 1000;
const EPS = 1e-9;

/**
 * A sound outside the row's words, the lead's ruling B1398 (4)(b), Dec 6, 2026, 2:41 AM MT: "a field for a sound
 * after the last word, so that the 5 stretches at the end and the 5 at the start with no sound_lead carry a pulse".
 * MEASURED and nothing more: the file sounds, and no word of the row is placed there. `after`: from the end of the
 * row's last word to the end of the file's last sounding slice. `before`: from the start of the file's first
 * sounding slice to the start of the row's first word, written only for a row whose script asks for no wordless
 * sound at its start (a row with a `sound_lead` has its stretch from the script already; B827 (5), B854 (3) stand).
 * A stretch is written when it is longer than `seconds`, the 0.5 s of the lead's reading B1375. `sounds` is how
 * much of the stretch sounds (the sounding runs inside it, added up). What the sound is (a breath, a word drawn
 * out, a sound of the room) is UNKNOWN to the build: nobody heard it, and no word time is moved by this field.
 */
export const OUTSIDE_WORDS = {
  seconds: 0.5,
  rule: "the lead's ruling B1398 (4)(b), Dec 6, 2026, 2:41 AM MT: a field for a sound after the row's last word, and for a sound before the first word of a row whose script asks for no wordless sound there, so that a mouth made from it carries a pulse while the file sounds outside the row's words",
  unknown: "what the sound is stays UNKNOWN to the build (a breath, a word drawn out, a sound of the room): nobody heard it; no word time is moved by this field",
};

/**
 * The stretches of B1398 (4)(b). Pure. `wordTimes` are the row's placed words, `sound` where the file sounds
 * (soundOfSamples: from, to and, where given, the runs), `asksLead` whether the script row has a `sound_lead`.
 * Returns null when no stretch is longer than `n.seconds`.
 */
export const soundOutsideWords = (wordTimes, sound, asksLead = false, n = OUTSIDE_WORDS) => {
  if (!wordTimes?.length || !sound || !(sound.to > sound.from)) return null;
  const stretch = (a, b) => {
    if (!(b - a > n.seconds + EPS)) return null;
    const runs = sound.runs?.length ? sound.runs : [[sound.from, sound.to]];
    let sounds = 0;
    for (const [x, y] of runs) sounds += Math.max(0, Math.min(b, y) - Math.max(a, x));
    return { start: r3(a), end: r3(b), sounds: r3(sounds) };
  };
  const before = asksLead ? null : stretch(sound.from, wordTimes[0].start);
  const after = stretch(wordTimes[wordTimes.length - 1].end, sound.to);
  return before || after ? { ...(before ? { before } : {}), ...(after ? { after } : {}) } : null;
};

/**
 * The loudest slice of a stretch a to b of a file, MEASURED on its samples with the slices of soundOfSamples:
 * `at` is the slice's start in seconds from the file's start, `dbUnderPeak` how far its loudest sample lies under
 * the file's own peak. The first slice wins a tie. Null where the stretch holds no slice or the file is silent.
 * It is written beside a stretch of B1398 (4)(b) so that a mouth made from it has a moment to open on where the
 * sound is too quiet for a reader of loudness to find a peak. Pure.
 */
export const loudestIn = (samples, rate, a, b, n = TIMING) => {
  const step = Math.max(1, Math.round(rate * n.sliceSeconds));
  let top = 0;
  for (let i = 0; i < samples.length; i++) top = Math.max(top, Math.abs(samples[i]));
  if (!(top > 0)) return null;
  let best = null;
  for (let i = 0, k = 0; i < samples.length; i += step, k++) {
    const from = k * n.sliceSeconds;
    if (from < a - EPS || from + n.sliceSeconds > b + EPS) continue;
    let m = 0;
    for (let j = i; j < Math.min(samples.length, i + step); j++) m = Math.max(m, Math.abs(samples[j]));
    if (!best || m > best.m) best = { m, at: r3(from) };
  }
  if (!best || !(best.m > 0)) return null;
  return { at: best.at, dbUnderPeak: Math.round(20 * Math.log10(top / best.m) * 10) / 10 };
};

/**
 * The start of a row's first word, set by the lead's ruling for the rows he named and for no other (B1082 (2): a
 * row joins a named list by his word alone). The lead's ruling B1420 (2) and (3), Dec 6, 2026, 3:23 AM MT:
 * "H1.12: the first word's start moves from 1.202 s to 0.96 s, where the service's letter times and medium.en on
 * the whole file agree; the sound before it (0 to about 0.76 s) stays a sound outside the words with its own
 * shape." "C11.14: both tools write 0 to 0.942 s as one word, so the stretch is taken as the first sound of Okay
 * drawn out: the word's start moves to 0 s, for the mouth and the caption alike."
 * `at` is the start he ruled, in seconds from the file's start. A word never starts before the file's first
 * sounding slice (MEASURED), so C11.14's start is that slice, 0.03 s, and not 0 s. Only the first letter of the
 * first word moves: it starts earlier and ends where it ended; no other letter and no other word moves.
 * What the tools wrote is STATED by tools and heard by nobody: pipeline/sound/reports/outside-words.md.
 */
export const FIRST_WORD_START = {
  rows: {
    "H1.12": { at: 0.96, rule: "the lead's ruling B1420 (2), Dec 6, 2026, 3:23 AM MT: the first word's start moves from 1.202 s to 0.96 s, where the service's letter times and medium.en on the whole file agree; the sound before it stays a sound outside the words" },
    "C11.14": { at: 0, rule: "the lead's ruling B1420 (3), Dec 6, 2026, 3:23 AM MT: both tools write 0 to 0.942 s as one word, so the stretch is taken as the first sound of Okay drawn out: the word's start moves to 0 s, for the mouth and the caption alike" },
  },
  unknown: "how the row sounds stays UNKNOWN to the build: the tools' writings are STATED by tools and heard by nobody",
};

/** The start the lead ruled for this row's first word, or null. Pure. */
export const ruledFirstWordStart = (id) => FIRST_WORD_START.rows[id] ?? null;

/**
 * A row's letters with the first word starting where the lead ruled (`ruled.at`, never before `sound.from`).
 * Pure. Returns { characters, firstWordStart: { from, to, asked, rule } }, or null when there is nothing to move
 * (no letter, the first word starts there already, or the ruled start is not before the first letter's end).
 */
export const withFirstWordStart = (characters, sound, ruled) => {
  if (!ruled || !characters?.length) return null;
  const i = characters.findIndex((ch) => /[\p{L}\p{N}]/u.test(ch.c));
  if (i < 0) return null;
  const from = characters[i].start;
  const to = r3(Math.max(ruled.at, sound?.from ?? 0));
  if (Math.abs(to - from) < EPS || !(to < characters[i].end)) return null;
  const moved = characters.map((ch, k) => (k < i ? { ...ch, start: Math.min(ch.start, to), end: to } : k === i ? { ...ch, start: to } : ch));
  return { characters: moved, firstWordStart: { from: r3(from), to, asked: ruled.at, rule: ruled.rule } };
};

/** The words of a file's timing data: each run of characters between spaces that holds a letter, from its first letter to its last. Pure. */
export const wordsOfTiming = (characters) => {
  const out = [];
  let cur = null;
  for (const ch of characters) {
    if (/\s/.test(ch.c)) {
      if (cur) out.push(cur);
      cur = null;
      continue;
    }
    if (!cur) cur = { w: "", start: null, end: null };
    cur.w += ch.c;
    if (isLetter(ch.c)) {
      if (cur.start === null) cur.start = ch.start;
      cur.end = ch.end;
    }
  }
  if (cur) out.push(cur);
  return out.filter((w) => w.start !== null);
};

/**
 * Where a file sounds, from its samples: the first and last sounding slice, and every sounding run between.
 * A slice sounds when its loudest sample is no more than `silenceDbUnderPeak` dB under the file's own peak.
 */
export const soundOfSamples = (samples, rate, n = TIMING) => {
  const step = Math.max(1, Math.round(rate * n.sliceSeconds));
  let top = 0;
  for (let i = 0; i < samples.length; i++) top = Math.max(top, Math.abs(samples[i]));
  const line = top * 10 ** (-n.silenceDbUnderPeak / 20);
  const runs = [];
  for (let i = 0, k = 0; i < samples.length; i += step, k++) {
    let m = 0;
    for (let j = i; j < Math.min(samples.length, i + step); j++) m = Math.max(m, Math.abs(samples[j]));
    if (top > 0 && m >= line) {
      const a = r3(k * n.sliceSeconds);
      const b = r3((k + 1) * n.sliceSeconds);
      if (runs.length && Math.abs(runs[runs.length - 1][1] - a) < EPS) runs[runs.length - 1][1] = b;
      else runs.push([a, b]);
    }
  }
  return { from: runs.length ? runs[0][0] : 0, to: runs.length ? runs[runs.length - 1][1] : 0, runs, seconds: r3(samples.length / rate) };
};

/** The longest measured silence that lies wholly inside the stretch a to b. 0 where the runs are not given. */
export const silenceInside = (sound, a, b) => {
  let worst = 0;
  const runs = sound.runs ?? [];
  for (let i = 0; i + 1 < runs.length; i++) {
    const from = Math.max(a, runs[i][1]);
    const to = Math.min(b, runs[i + 1][0]);
    if (to - from > worst) worst = to - from;
  }
  return r3(Math.max(0, worst));
};

/** True when the moment t lies on sound: inside a sounding run, with the edge slack. Without runs, inside the sounding stretch. */
export const onSound = (sound, t, n = TIMING) => {
  if (t < sound.from - n.edgeSlackSeconds - EPS || t > sound.to + n.edgeSlackSeconds + EPS) return false;
  if (!sound.runs?.length) return true;
  return sound.runs.some(([a, b]) => t >= a - n.edgeSlackSeconds - EPS && t <= b + n.edgeSlackSeconds + EPS);
};

/** The words that start or end outside the file's sounding stretch (with the edge slack). */
export const outsideSound = (words, sound, n = TIMING) => words.filter((w) => w.start < sound.from - n.edgeSlackSeconds - EPS || w.end > sound.to + n.edgeSlackSeconds + EPS);

/**
 * One timing against the tool's, word by word in order: is every word inside the sounding stretch, and how far
 * its start and its end lie from the tool's. `within` asks both the start and the end of every word.
 */
export const compareWords = (words, toolWords, sound, n = TIMING) => {
  const outside = outsideSound(words, sound, n);
  const paired = words.length === toolWords.length;
  let worstStart = null;
  let worstEnd = null;
  if (paired) {
    words.forEach((w, i) => {
      const ds = Math.abs(w.start - toolWords[i].start);
      const de = Math.abs(w.end - toolWords[i].end);
      if (!worstStart || ds > worstStart.by) worstStart = { w: w.w, by: r3(ds), timing: r3(w.start), tool: r3(toolWords[i].start) };
      if (!worstEnd || de > worstEnd.by) worstEnd = { w: w.w, by: r3(de), timing: r3(w.end), tool: r3(toolWords[i].end) };
    });
  }
  const within = paired && words.length > 0 && worstStart.by <= n.toleranceSeconds + EPS && worstEnd.by <= n.toleranceSeconds + EPS;
  return { inside: outside.length === 0, outside: outside.map((w) => w.w), paired, worstStart, worstEnd, within };
};

/**
 * The tool's words kept inside the file's sounding stretch. The tool counts in slices of 0.02 s and must put every
 * letter somewhere, a silent one too, so a word's edge can poke past the last sounding slice. Where the sound is
 * MEASURED and the tool's edge is STATED, the sound wins: an edge that lies outside by no more than the tolerance
 * is moved to the stretch's edge. Farther out it is left, and toolFault() names it. Returns { words, trimmed }.
 */
export const fitToSound = (toolWords, sound, n = TIMING) => {
  const trimmed = [];
  const lo = sound.from;
  const hi = sound.to;
  const words = (toolWords ?? []).map((w) => {
    let { start, end } = w;
    if (start < lo - EPS && lo - start <= n.toleranceSeconds + EPS && end > lo) {
      trimmed.push({ w: w.w, edge: "start", from: r3(start), to: r3(lo) });
      start = lo;
    }
    if (end > hi + EPS && end - hi <= n.toleranceSeconds + EPS && start < hi) {
      trimmed.push({ w: w.w, edge: "end", from: r3(end), to: r3(hi) });
      end = hi;
    }
    if (start === w.start && end === w.end) return w;
    const clamp = (t) => Math.min(end, Math.max(start, t));
    return { ...w, start, end, letters: (w.letters ?? []).map((l) => ({ ...l, start: clamp(l.start), end: clamp(l.end) })) };
  });
  return { words, trimmed };
};

/** Why the tool's own answer for a file cannot be used, or null. It is proven on the file's sound before it is trusted. */
export const toolFault = (aligned, wordCount, sound, n = TIMING) => {
  if (!aligned) return "no answer of the tool";
  if (aligned.fault) return `the tool says: ${aligned.fault}`;
  const words = aligned.words ?? [];
  if (words.length !== wordCount) return `the tool placed ${words.length} of ${wordCount} words`;
  const out = outsideSound(words, sound, n);
  if (out.length) return `the tool puts ${out.map((w) => `"${w.w}" (${r3(w.start)} to ${r3(w.end)} s)`).join(", ")} outside the file's sound (${r3(sound.from)} to ${r3(sound.to)} s)`;
  const unsure = words.filter((w) => typeof w.score === "number" && w.score < n.toolScoreMin);
  if (unsure.length) return `the tool is not sure of ${unsure.map((w) => `"${w.w}" (score ${w.score}, at ${r3(w.start)} to ${r3(w.end)} s)`).join(", ")}: its own score for the word is under ${n.toolScoreMin}`;
  const holed = words.map((w) => ({ w, hole: silenceInside(sound, w.start, w.end) })).filter((x) => x.hole > n.toleranceSeconds + EPS);
  if (holed.length) return `the tool's ${holed.map((x) => `"${x.w.w}" (${r3(x.w.start)} to ${r3(x.w.end)} s) holds a measured silence of ${x.hole} s`).join(", ")}, longer than the tolerance: one word is not said across a silence`;
  return null;
};

/**
 * The letters of a row timed by the tool. `asCame` is the row's characters (letters, spaces and marks, in order);
 * `toolWords` are the tool's words, each with `n` (its number among the runs between spaces) and its letters with
 * `at` (the letter's place in that run). A letter runs from its own start to the start of the next letter of its
 * word; the last letter of a word ends where the tool ends it. A mark has no length: the tool times no marks. A
 * space runs from the end of the word before it to the start of the word after it.
 */
export const charactersFromAligned = (asCame, toolWords) => {
  const letter = new Map();
  const word = new Map();
  for (const w of toolWords) {
    word.set(w.n, w);
    for (const l of w.letters) letter.set(`${w.n}:${l.at}`, l);
  }
  // Each character's run between spaces and its place in it.
  const where = [];
  let run = -1;
  let at = 0;
  let inRun = false;
  for (const ch of asCame) {
    if (/\s/.test(ch.c)) {
      inRun = false;
      where.push(null);
    } else {
      if (!inRun) {
        run++;
        at = 0;
        inRun = true;
      }
      where.push([run, at++]);
    }
  }
  const timedRuns = [...word.keys()].sort((a, b) => a - b);
  const first = timedRuns.length ? word.get(timedRuns[0]).start : 0;
  const last = timedRuns.length ? word.get(timedRuns[timedRuns.length - 1]).end : 0;
  const endBefore = (r) => {
    const k = timedRuns.filter((x) => x < r);
    return k.length ? word.get(k[k.length - 1]).end : first;
  };
  const startAfter = (r) => {
    const k = timedRuns.filter((x) => x > r);
    return k.length ? word.get(k[0]).start : last;
  };
  let runBefore = -1; // the last run seen, for the spaces
  return asCame.map((ch, i) => {
    const w = where[i];
    if (!w) return { c: ch.c, start: r3(runBefore < 0 ? first : endBefore(runBefore + 1)), end: r3(runBefore < 0 ? first : startAfter(runBefore)) };
    const [r, place] = w;
    runBefore = r;
    const own = letter.get(`${r}:${place}`);
    const tw = word.get(r);
    if (!tw) return { c: ch.c, start: r3(endBefore(r)), end: r3(startAfter(r)) }; // a run with no letter (a dash alone): the gap it stands in
    if (own) {
      const next = tw.letters.find((l) => l.at > place);
      return { c: ch.c, start: r3(own.start), end: r3(next ? Math.max(own.start, next.start) : own.end) };
    }
    const next = tw.letters.find((l) => l.at > place);
    const t = next ? next.start : tw.end;
    return { c: ch.c, start: r3(t), end: r3(t) };
  });
};

/**
 * The lead's mails B827 (5) and B854 (3), Dec 5, 2026 (the rows C4.05 and D2.41): a hearing that writes wordless
 * syllables BEFORE a row's first word ("Ah, ah, best sound there is.") has more words than the row, and so placed
 * nothing. Such syllables are no word of the row where every one of them is on the config's list
 * (elevenlabs.checks.sameWords.wordless.syllables; letters only, case aside) and they stand at the row's START:
 * the hearing's words beyond the row's count are taken off its front, never off its middle or its end.
 * `wordCount`: the row's words. Returns null where there is none or one of them is not on the list; else
 * { count, heard, start, end, words }: `heard` as the hearing wrote them, times in seconds from the file's start. Pure.
 */
export const leadingSyllables = (wordCount, heardWords, syllables = []) => {
  const heard = (heardWords ?? []).filter((w) => [...String(w.w)].some(isLetter));
  const surplus = heard.length - wordCount;
  if (!(wordCount > 0) || !(surplus > 0) || !syllables.length) return null;
  const lead = heard.slice(0, surplus);
  const lettersOf = (w) => [...String(w).toLowerCase()].filter(isLetter).join("");
  if (!lead.every((w) => syllables.includes(lettersOf(w.w)))) return null;
  return { count: surplus, heard: lead.map((w) => String(w.w).trim()).join(" ").replace(/[\s,.;:!?\u2026-]+$/u, ""), start: lead[0].start, end: lead[lead.length - 1].end, words: lead.map((w) => ({ w: String(w.w).trim(), start: r3(w.start), end: r3(w.end) })) };
};

/**
 * The words a hearing heard on a file, as the tool's words are written (`n`: the word's number among the runs
 * between spaces; its letters spread evenly from the word's start to its end, for a hearing times words, not
 * letters). Null when the hearing's words are not the row's words, one for one and in order (`sameWord` says
 * whether two words are the same word). Pure.
 */
export const heardAsToolWords = (asCame, heardWords, sameWord = (a, b) => a.toLowerCase() === b.toLowerCase(), syllables = []) => {
  const runs = [];
  let cur = null;
  let n = -1;
  for (const ch of asCame) {
    if (/\s/.test(ch.c)) {
      cur = null;
      continue;
    }
    if (!cur) {
      n++;
      cur = { n, chars: [] };
      runs.push(cur);
    }
    cur.chars.push(ch.c);
  }
  const lettered = runs.filter((r) => r.chars.some(isLetter));
  const lead = leadingSyllables(lettered.length, heardWords, syllables);
  const heard = (heardWords ?? []).filter((w) => [...String(w.w)].some(isLetter)).slice(lead ? lead.count : 0);
  if (!lettered.length || lettered.length !== heard.length) return null;
  const out = [];
  for (let i = 0; i < lettered.length; i++) {
    const r = lettered[i];
    const h = heard[i];
    if (!sameWord(r.chars.join(""), String(h.w)) || !(h.end > h.start)) return null;
    const letters = r.chars.map((c, at) => ({ c, at })).filter((x) => isLetter(x.c));
    const each = (h.end - h.start) / letters.length;
    out.push({ n: r.n, w: r.chars.join(""), start: h.start, end: h.end, letters: letters.map((l, k) => ({ c: l.c, at: l.at, start: h.start + k * each, end: h.start + (k + 1) * each })) });
  }
  return out;
};

/**
 * The lead's ruling B1368 (1), Dec 6, 2026, 1:15 AM MT: "a hearing's word that holds a measured silence longer than
 * the tolerance starts at that silence's end." A hearing lays each word from the end of the word before, so a
 * silence between two words falls inside one of them. `words` are a hearing's words as heardAsToolWords() writes
 * them. A silence is held where the part of it inside the word is longer than the tolerance and the word goes on
 * after it; where a word holds more than one, it starts at the end of the last. The word's letters are spread
 * evenly again over what is left of it. A word that ENDS in a silence is not touched (toolFault() names it).
 * Returns { words, moved: [{ w, from, to, silence }] }. Pure.
 */
export const afterSilence = (words, sound, n = TIMING) => {
  const runs = sound.runs ?? [];
  const moved = [];
  const out = (words ?? []).map((w) => {
    let start = w.start;
    let silence = 0;
    for (let i = 0; i + 1 < runs.length; i++) {
      const from = Math.max(w.start, runs[i][1]);
      const to = Math.min(w.end, runs[i + 1][0]);
      if (to - from > n.toleranceSeconds + EPS && runs[i + 1][0] < w.end - EPS && runs[i + 1][0] > start) {
        start = runs[i + 1][0];
        silence = r3(to - from);
      }
    }
    if (start === w.start) return w;
    moved.push({ w: w.w, from: r3(w.start), to: r3(start), silence });
    const letters = w.letters ?? [];
    const each = letters.length ? (w.end - start) / letters.length : 0;
    return { ...w, start, letters: letters.map((l, k) => ({ ...l, start: start + k * each, end: start + (k + 1) * each })) };
  });
  return { words: out, moved };
};

/**
 * The manager's call M33. A word that starts inside the file's sound and ends after its last sounding slice has
 * its end moved to that edge: the letters of the word that lie later are brought back to it, and so is what
 * follows the word. A word that starts after the sound is left as it came (there is no edge to put it on).
 * Returns { characters, moved: [{ w, from, to }] }. Pure.
 */
export const endAtSound = (characters, sound) => {
  const edge = sound.to;
  const late = wordsOfTiming(characters).filter((w) => w.start < edge - EPS && w.end > edge + EPS);
  if (!late.length) return { characters, moved: [] };
  const first = Math.min(...late.map((w) => w.start));
  return {
    characters: characters.map((c) => (c.end > edge + EPS && c.end >= first - EPS ? { ...c, start: Math.min(c.start, edge), end: edge } : c)),
    moved: late.map((w) => ({ w: w.w, from: r3(w.end), to: r3(edge) })),
  };
};

/**
 * The verdict for one row, and the timing that ships for it.
 *   row:     { kind, characters }: the timing as it came (the service's letters, moved to the cut's start)
 *   aligned: the tool's answer for this file ({ words, fault }), or null when none is kept and the tool is not there
 *   sound:   where the file sounds ({ from, to, runs })
 *   second:  null, or { hearings: [{ model, words }], sameWord, syllables }: what the hearings heard on this same
 *            file; `syllables`: the config's wordless syllables where the row's `sound_lead` asks for a wordless
 *            sound at its start, else none (see leadingSyllables). Read
 *            only where the tool's answer cannot be used and the row has more than SECOND_WAY.moreWordsThan words
 *            (or `named`). `afterSilence: true` (B1368 (1)): a hearing's word that holds a measured silence starts
 *            at its end; `unknown`: the lead's words on what stays UNKNOWN, written into the row's record. A hearing
 *            may carry `language` (a hearing told the row's language). `heardWords` (B1368 (2)): { rule, text,
 *            models, aligned, firstWordFromSound, firstRule }: the forced aligner's answer for the words the
 *            hearings wrote, read where no hearing's own times placed the row.
 * Returns { passed, state, by, why, characters, wordTimes, came, moved, toolFault }.
 */
export const timeRow = (row, aligned, sound, n = TIMING, second = null) => {
  const came = row.characters ?? [];
  const cameWords = row.kind === "line" ? wordsOfTiming(came) : [];
  const words3 = (ws) => ws.map((w) => ({ w: w.w, start: r3(w.start), end: r3(w.end) }));
  if (!cameWords.length) return { passed: true, state: STATE.none, by: BY.none, why: "the row has no spoken word", characters: came, wordTimes: [], came: null, moved: null, toolFault: null };
  if (!aligned) {
    const out = outsideSound(cameWords, sound, n);
    return { passed: false, state: STATE.unchecked, by: BY.service, why: "the check was not run", characters: came, wordTimes: words3(cameWords), came: { inside: out.length === 0, outside: out.map((w) => w.w) }, moved: null, toolFault: null };
  }
  const fit = fitToSound(aligned.words, sound, n);
  const tool = { ...aligned, words: fit.words };
  const fault = toolFault(tool, cameWords.length, sound, n);
  if (fault) {
    const out = outsideSound(cameWords, sound, n);
    // The lead's ruling B544 (5): the words placed by a hearing's word times, proven on the file's sound as the
    // tool's are (every word inside the sound, none said across a silence). The first hearing that holds is used.
    if (second && (cameWords.length > SECOND_WAY.moreWordsThan || second.named === true)) {
      const secondRule = second.named === true ? second.rule ?? SECOND_WAY.named.rule : SECOND_WAY.rule;
      for (const h of second.hearings ?? []) {
        const heardWords = heardAsToolWords(came, h.words, second.sameWord, second.syllables ?? []);
        if (!heardWords) continue;
        // B1368 (1): for a row the lead named for it, a hearing's word that holds a measured silence starts at its end.
        const stepped = second.afterSilence === true ? afterSilence(heardWords, sound, n) : { words: heardWords, moved: [] };
        const fitted = fitToSound(stepped.words, sound, n);
        if (toolFault({ words: fitted.words }, cameWords.length, sound, n)) continue;
        const characters = charactersFromAligned(came, fitted.words);
        const wordTimes = wordsOfTiming(characters);
        const against = compareWords(cameWords, fitted.words, sound, n);
        // B827 (5), B854 (3): the wordless start is written into the row's times. It runs from the file's first
        // sounding slice (MEASURED) to the start of the row's first word as the hearing places it.
        const lead = leadingSyllables(cameWords.length, h.words, second.syllables ?? []);
        const wordlessStart = lead && wordTimes.length && wordTimes[0].start > sound.from + EPS ? { start: r3(sound.from), end: r3(wordTimes[0].start), heard: lead.heard, by: h.model, syllables: lead.words, rule: second.wordlessRule ?? WORDLESS_START.rule } : null;
        if (lead && !wordlessStart) continue;
        const told = h.language ? `, told the language ${h.language}` : "";
        const stepWhy = stepped.moved.length ? `; ${stepped.moved.map((m) => `"${m.w}" starts at the end of the silence of ${m.silence} s it held, ${m.to} s and not ${m.from} s`).join(", ")} (${second.afterSilenceRule ?? SECOND_WAY.named.afterSilence.rule})` : "";
        return { ...(wordlessStart ? { wordlessStart } : {}), passed: true, state: STATE.second, by: `${BY.heard} (${h.model}${told})`, why: `${fault}; its ${cameWords.length} words were placed by the word times of ${h.model}${told}, at no cost (${secondRule})${stepWhy}`, characters, wordTimes: words3(wordTimes), came: { ...against, inside: out.length === 0, outside: out.map((w) => w.w) }, moved: { start: against.worstStart, end: against.worstEnd }, trimmed: fitted.trimmed, toolFault: fault, secondWay: { model: h.model, ...(h.language ? { language: h.language } : {}), rule: secondRule, tried: (second.hearings ?? []).map((x) => x.model), ...(stepped.moved.length ? { afterSilence: { rule: second.afterSilenceRule ?? SECOND_WAY.named.afterSilence.rule, words: stepped.moved } } : {}), ...(second.unknown ? { unknown: second.unknown } : {}) } };
      }
    }
    // The lead's ruling B1368 (2): a named row that no hearing's own times placed, and that two hearings wrote with
    // the same other words, is placed by the forced aligner given THOSE words; its times go on the row's own words
    // by their place. The aligner's answer for them is proven as its answer for the row's words is (toolFault).
    const hw = second?.heardWords;
    if (hw?.aligned) {
      const fitH = fitToSound(hw.aligned.words, sound, n);
      if (!toolFault({ ...hw.aligned, words: fitH.words }, cameWords.length, sound, n)) {
        const fromSound = hw.firstWordFromSound === true && fitH.words[0].start > sound.from + EPS;
        const placed = fitH.words.map((w, i) => ({ w: w.w, start: i === 0 && fromSound ? sound.from : w.start, end: w.end }));
        const as = heardAsToolWords(came, placed, () => true);
        if (as && !toolFault({ words: as }, cameWords.length, sound, n)) {
          const characters = charactersFromAligned(came, as);
          const wordTimes = wordsOfTiming(characters);
          const against = compareWords(cameWords, as, sound, n);
          const firstWhy = fromSound ? `; the first word starts at the file's first sounding slice, ${r3(sound.from)} s, not at the aligner's ${r3(fitH.words[0].start)} s (${hw.firstRule ?? HEARD_WORDS.firstWordFromSound.rule})` : "";
          return { passed: true, state: STATE.heardWords, by: BY.heardWords, why: `${fault}; its ${cameWords.length} words were placed by the forced aligner given the words the hearings wrote ("${hw.text}"), each on the row's word in its place, at no cost (${hw.rule ?? HEARD_WORDS.rule})${firstWhy}`, characters, wordTimes: words3(wordTimes), came: { ...against, inside: out.length === 0, outside: out.map((w) => w.w) }, moved: { start: against.worstStart, end: against.worstEnd }, trimmed: fitH.trimmed, toolFault: fault, heardWords: { rule: hw.rule ?? HEARD_WORDS.rule, text: hw.text, models: hw.models ?? [], scores: fitH.words.map((w) => w.score), ...(fromSound ? { firstWordStart: { from: r3(fitH.words[0].start), to: r3(sound.from), rule: hw.firstRule ?? HEARD_WORDS.firstWordFromSound.rule } } : {}) } };
        }
      }
    }
    // The lead's ruling B1337 (2): a named line of ONE word is placed on the file's own sound, from its first
    // sounding slice to its last, proven as the tool's words are (inside the sound, not said across a silence).
    if (second?.envelope === true && cameWords.length === ENVELOPE.words && sound.to > sound.from + EPS) {
      const as = heardAsToolWords(came, [{ w: cameWords[0].w, start: sound.from, end: sound.to }], () => true);
      if (as && !toolFault({ words: as }, cameWords.length, sound, n)) {
        const characters = charactersFromAligned(came, as);
        const wordTimes = wordsOfTiming(characters);
        const against = compareWords(cameWords, as, sound, n);
        const rule = second.envelopeRule ?? ENVELOPE.rule;
        return { passed: true, state: STATE.envelope, by: BY.envelope, why: `${fault}; its one word was placed on the file's own sound, ${r3(sound.from)} to ${r3(sound.to)} s, at no cost (${rule})`, characters, wordTimes: words3(wordTimes), came: { ...against, inside: out.length === 0, outside: out.map((w) => w.w) }, moved: { start: against.worstStart, end: against.worstEnd }, toolFault: fault, envelope: { rule, from: r3(sound.from), to: r3(sound.to), silenceDbUnderPeak: n.silenceDbUnderPeak, sliceSeconds: n.sliceSeconds, longestSilenceInside: silenceInside(sound, sound.from, sound.to) } };
      }
    }
    // The lead's ruling B2143 (2): a row he named ships the forced aligner's times as they stand, listen-first,
    // when the tool placed every word and every word lies inside the file's sound; the tool's own fault (its
    // score for a word, a silence inside a word) is written beside the times and is the listen-first reason.
    if (second?.ruled === true && !aligned.fault && (tool.words ?? []).length === cameWords.length && !outsideSound(tool.words, sound, n).length) {
      const characters = charactersFromAligned(came, tool.words);
      const wordTimes = wordsOfTiming(characters);
      const against = compareWords(cameWords, tool.words, sound, n);
      const rule = second.ruledRule ?? RULED_PLACED.rule;
      return { passed: true, state: STATE.ruled, by: BY.tool, why: `${fault}; the row ships the tool's times as they stand all the same, listen-first, at no cost (${rule})`, characters, wordTimes: words3(wordTimes), came: { ...against, inside: out.length === 0, outside: out.map((w) => w.w) }, moved: { start: against.worstStart, end: against.worstEnd }, trimmed: fit.trimmed, toolFault: fault, ruled: { rule, fault, scores: tool.words.map((w) => w.score ?? null), listenFirst: true } };
    }
    // The manager's call M33: the row ships the service's times, not passed, but no word of it may end after the
    // file has stopped sounding. Such an end is moved to the edge of the sounding stretch; nothing else moves.
    const held = endAtSound(came, sound);
    return { passed: false, state: STATE.untimed, by: BY.service, why: fault, characters: held.characters, wordTimes: words3(wordsOfTiming(held.characters)), came: { inside: out.length === 0, outside: out.map((w) => w.w) }, moved: null, toolFault: fault, endMoved: held.moved };
  }
  const before = compareWords(cameWords, tool.words, sound, n);
  if (before.inside && before.within) return { passed: true, state: STATE.asCame, by: BY.service, why: `every word inside the sound; its start and end within ${n.toleranceSeconds} s of the tool's`, characters: came, wordTimes: words3(cameWords), came: before, moved: null, toolFault: null };
  const characters = charactersFromAligned(came, tool.words);
  const wordTimes = wordsOfTiming(characters);
  const after = compareWords(wordTimes, tool.words, sound, n);
  const why = before.inside ? `as it came a word lay more than ${n.toleranceSeconds} s from where the tool finds it` : `as it came ${before.outside.length} word${before.outside.length === 1 ? "" : "s"} lay outside the file's sound`;
  return { passed: after.inside && after.within, state: STATE.again, by: BY.tool, why, characters, wordTimes: words3(wordTimes), came: before, moved: { start: before.worstStart, end: before.worstEnd }, trimmed: fit.trimmed, toolFault: null };
};
