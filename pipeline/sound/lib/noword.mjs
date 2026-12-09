// The rows with no word, bought alone and first (the lead's mails B582 (1) and B591, Dec 5, 2026, 3:32 and 3:35 AM MT).
//
// B582: "A man who laughs with his mouth open and no sound is a fault in the game." "do F1.31 to F1.35 (Donnie) have
// files on your branch? If not, they go first in the next batch inside Job 3's plan, on `eleven_v4`, each in the
// listen-first list. None is called a laugh in any report until Brandon has heard it."
// B591: "For each take print the count of bursts, their lengths and the gaps between them, beside the same numbers
// for Vince's old 2.54 s laugh and for versions A, B and C. A take that reads as separate bursts with pauses like the
// old one is said so in its line and is not kept without a second take." "Sal's five and Vince's F1.17 follow
// Donnie's on the same road, inside Job 3's ceiling."
//
// Pure functions: which rows go first and as what words, and the bursts of a cut. No call is made here. The script
// (`script/lines.json`) is not this owner's and is not touched: the words a row is sent as stand in
// pipeline/sound/rest/first.json, committed before the first call, as Job 1's stood in laugh-roads.json.
import { soundRuns, RUNS_BY, NOTE_MARKS } from "../../../tools/lib/audiochecks.mjs";
import { isLaughToken } from "./laugh.mjs";
import { voicedFrames, PITCH } from "./pitch.mjs";

export const NOWORD9 = {
  rule: "the lead's mails B582 (1) and B591, Dec 5, 2026",
  file: "pipeline/sound/rest/first.json",
  // "separate bursts with pauses like the old one": two bursts or more with a silence between them of this length or
  // longer. The number is the kit's (kit/addenda/013, section 3.5: "no silence of 0.3 s or more between the cut's
  // first and its last sound"); that it is the measure of "like the old one" is the sound owner's reading. The old
  // cut's silences are 0.54, 0.56 and 0.66 s; versions A, B and C hold none over 0.20 s.
  pauseSeconds: NOTE_MARKS.laugh.silenceMaxSeconds,
  check: "a row with no word is not stop-start, short sounds with long pauses, as Vince's old cut was (B591, B612 (2))",
};

/**
 * The lead's own decision, mail B612 (2), Dec 5, 2026, 4:09 AM MT, in place of the 0.3 s number alone: "THE LAUGH
 * CHECK READS BURST LENGTH TOO." "It is a first sort and not a judgement of how a take sounds, which stays UNKNOWN
 * until Brandon hears it. His fault with Vince's old cut was 'heh (pause) heh (pause) heh': short sounds with long
 * pauses. One pause for breath between two long runs of laughing is not that fault. A wordless laugh take is named
 * stop-start if any one of these holds: (a) a silence of 0.5 s or longer; (b) more than one silence of 0.3 s or
 * longer; (c) a silence of 0.3 s or longer that stands beside a burst shorter than 0.6 s; (d) bursts shorter than
 * 0.25 s make over 15 in 100 of the voiced time, or three of them stand in a row."
 * B612 (5): "Every wordless row over 6.0 s is marked on the listen-first list with its length so that Brandon can say."
 * A cut of one burst has no silence and no stop and start: it is never named (the sound owner's reading of (d), told
 * to the lead).
 */
export const STOPSTART9 = {
  rule: "the lead's mail B612 (2), Dec 5, 2026: the lead's own decision, a first sort and not a judgement of how a take sounds",
  longSilenceSeconds: 0.5,
  silenceSeconds: 0.3,
  besideBurstSeconds: 0.6,
  shortBurstSeconds: 0.25,
  shortShareMax: 0.15,
  shortInARow: 3,
  longRowSeconds: 6.0,
  lines: "(a) a silence of 0.5 s or longer; (b) more than one silence of 0.3 s or longer; (c) a silence of 0.3 s or longer beside a burst shorter than 0.6 s; (d) bursts shorter than 0.25 s make over 15 in 100 of the voiced time, or three of them stand in a row",
};

/**
 * A row the check names that stands all the same, on the lead's word, each with why (B612 (6): "one line in the
 * check's list says why it stands"). Nothing here is bought again or cut.
 */
export const NAMED_AND_STANDS = [
  { id: "D1.r03", by: ["d"], why: "the lead's mail B612 (6), Dec 5, 2026: it is NOT cut. Its tail falls 13 to 21 dB with gaps near 0.2 s, which reads on paper as a sound dying away, and the file is joined. It stays on the listen-first list with its line" },
];

/**
 * The lead's mail B612 (3): "By it, with no call: F1.32, F1.35 and F1.03 are kept WHOLE, not the stretches, after the
 * tool's two hearings ... Each goes on the listen-first list with its length and its bursts." Their first takes
 * missed the 0.3 s number that B612 (2) takes away; `scene --rest <id> --measure --again` measures each once more.
 */
export const MEASURED_AGAIN = {
  keys: ["F1.32", "F1.35", "F1.03"],
  says: "measured again with no call by the four lines of the lead's mail B612 (2), on its point (3), Dec 5, 2026",
};

/** Which of the four lines of B612 (2) name a cut by its bursts ({ lengths, gaps }, seconds). Pure. Returns { named, by, why }. */
// The lead's mail B622 (2): "a cut of one burst is never named, however short. Write it into the function's head."
// One burst has no silence in it and so no stop and start; (d)'s share is not read for it.
export const stopStartOf = ({ lengths, gaps }) => {
  const S = STOPSTART9;
  const e = 1e-9;
  const by = [];
  const why = [];
  if (lengths.length < 2) return { named: false, by, why };
  const long = gaps.filter((g) => g >= S.longSilenceSeconds - e);
  if (long.length) { by.push("a"); why.push(`(a) a silence of ${f2(Math.max(...long))} s, ${S.longSilenceSeconds} s or longer`); }
  const pauses = gaps.filter((g) => g >= S.silenceSeconds - e);
  if (pauses.length > 1) { by.push("b"); why.push(`(b) ${pauses.length} silences of ${S.silenceSeconds} s or longer (${pauses.map(f2).join(", ")} s)`); }
  const beside = gaps.map((g, i) => ({ g, short: Math.min(lengths[i], lengths[i + 1]) })).filter((x) => x.g >= S.silenceSeconds - e && x.short < S.besideBurstSeconds - e);
  if (beside.length) { by.push("c"); why.push(`(c) a silence of ${f2(beside[0].g)} s beside a burst of ${f2(beside[0].short)} s, shorter than ${S.besideBurstSeconds} s`); }
  const short = lengths.map((l) => l < S.shortBurstSeconds - e);
  const voiced = lengths.reduce((t, l) => t + l, 0);
  const share = voiced > 0 ? lengths.filter((_, i) => short[i]).reduce((t, l) => t + l, 0) / voiced : 0;
  let row = 0;
  let longestRow = 0;
  for (const x of short) { row = x ? row + 1 : 0; longestRow = Math.max(longestRow, row); }
  if (share > S.shortShareMax + e || longestRow >= S.shortInARow) {
    by.push("d");
    why.push(`(d) bursts shorter than ${S.shortBurstSeconds} s make ${Math.round(share * 100)} in 100 of the voiced time${share > S.shortShareMax + e ? `, over ${Math.round(S.shortShareMax * 100)}` : ""}${longestRow >= S.shortInARow ? `${share > S.shortShareMax + e ? ", and" : ";"} ${longestRow} of them stand in a row` : ""}`);
  }
  return { named: by.length > 0, by, why };
};

const r2 = (x) => Math.round(x * 100) / 100;

/**
 * The bursts of a cut, counted as the kit's laugh marks count runs (tools/lib/audiochecks.mjs: slices of 10 ms by
 * each slice's mean level, within 25 dB of the loudest slice, dips under 0.15 s joined). Returns { count, lengths,
 * gaps, widest, stopStart, apart }: `stopStart` is what the four lines of B612 (2) say of it; `apart` is true where
 * one of them names it (until B612 it was: a silence of `pauseSeconds` or longer between two bursts).
 */
export const burstsOf = (mono, rate) => {
  const runs = soundRuns(mono, rate, NOTE_MARKS.runJoinSeconds, NOTE_MARKS.runWithinDb, RUNS_BY.level);
  const lengths = runs.map((r) => r2(r.end - r.start));
  const gaps = runs.slice(1).map((r, i) => r2(r.start - runs[i].end));
  const widest = gaps.reduce((t, g) => Math.max(t, g), 0);
  const stopStart = stopStartOf({ lengths, gaps });
  return { count: runs.length, lengths, gaps, widest, stopStart, apart: stopStart.named };
};

/**
 * The two fields the faces read beside a row with no word (the lead's mails B612 (5) and B622 (5), Dec 5, 2026: "so
 * that a long row is not one held open mouth"; "build both, `bursts` and `level30`, ... in the two `.json` files
 * beside each shipped row and in `audio/voice/cuts/<id>.json`, for every wordless row now ... and for every wordless
 * row cut from now on"). MEASURED from the cut's own samples, no call:
 *   bursts:  [[start, end], ...] in seconds from the file's start: the very runs the stop-start check counts.
 *   level30: the level 30 times a second: number i is the mean level (RMS, dB against full scale, one decimal) of
 *            the samples from i/30 s to (i+1)/30 s; a last stretch shorter than half of 1/30 s is left out; a
 *            stretch of pure silence reads `level30Floor`.
 * The numbers are of the cut as it lies under audio/voice/cuts/, before the game's own gain for the row.
 */
export const FACE_FIELDS = {
  rule: "the lead's mails B612 (5) and B622 (5), Dec 5, 2026",
  perSecond: 30,
  floorDb: -100,
};
export const faceFields = (mono, rate) => {
  const runs = soundRuns(mono, rate, NOTE_MARKS.runJoinSeconds, NOTE_MARKS.runWithinDb, RUNS_BY.level);
  const step = rate / FACE_FIELDS.perSecond;
  const n = Math.floor(mono.length / step + 0.5);
  const level30 = [];
  for (let i = 0; i < n; i++) {
    const from = Math.round(i * step);
    const to = Math.min(mono.length, Math.round((i + 1) * step));
    let sum = 0;
    for (let k = from; k < to; k++) sum += mono[k] * mono[k];
    const rms = to > from ? Math.sqrt(sum / (to - from)) : 0;
    level30.push(rms > 0 ? Math.max(FACE_FIELDS.floorDb, Math.round(200 * Math.log10(rms)) / 10) : FACE_FIELDS.floorDb);
  }
  return {
    bursts: runs.map((r) => [r2(r.start), r2(r.end)]),
    level30,
    faceFieldsBy: {
      rule: FACE_FIELDS.rule,
      bursts: `[start, end] in seconds from the file's start; slices of ${NOTE_MARKS.runSliceSeconds * 1000} ms within ${NOTE_MARKS.runWithinDb} dB of the loudest slice, ${RUNS_BY.level}, dips under ${NOTE_MARKS.runJoinSeconds} s joined: the stop-start check's own count`,
      level30: `number i is the mean level (RMS, dB against full scale) of the cut from i/${FACE_FIELDS.perSecond} s to (i+1)/${FACE_FIELDS.perSecond} s; pure silence reads ${FACE_FIELDS.floorDb}`,
      of: "the cut under audio/voice/cuts/, before the game's own gain for the row. MEASURED; UNKNOWN how it sounds",
    },
  };
};
/** True where a cut's record says the row has no spoken word (kit/addenda/009, section 4). */
export const isWordlessRecord = (record) => record?.timing?.state === "no words";

/**
 * The same numbers of the four cuts B591 names, MEASURED by this owner on Dec 5, 2026, 3:36 AM MT with `burstsOf`:
 * Vince's old cut of C6.21 (2.540 s; `audio/voice/cuts/C6.21.wav` as it stood before commit 9805771a, the cut Brandon
 * heard as "heh (pause) heh (pause) heh (pause)"), and the three files made for his ear under audio/trials/laugh9/
 * (a-shipped, b-take3-whole, c-take2-cut). tests/sound.noword.test.ts measures A, B and C again from the files.
 */
export const BURSTS_BESIDE = [
  { name: "Vince's old cut", seconds: 2.54, count: 4, lengths: [0.19, 0.09, 0.06, 0.11], gaps: [0.54, 0.56, 0.66] },
  { name: "version A", seconds: 2.08, count: 1, lengths: [1.93], gaps: [] },
  { name: "version B", seconds: 4.13, count: 3, lengths: [1.93, 1.55, 0.11], gaps: [0.2, 0.16] },
  { name: "version C", seconds: 3.91, count: 2, lengths: [0.75, 2.81], gaps: [0.18] },
];

const f2 = (x) => Number(x).toFixed(2);
export const burstsWords = (b) => `${b.count} burst${b.count === 1 ? "" : "s"} of ${b.lengths.map(f2).join(", ")} s${b.gaps.length ? `, gaps of ${b.gaps.map(f2).join(", ")} s` : ", no gap"}`;

/** The check's line for one cut of `seconds`: its bursts beside the four cuts B591 names. Never says how it sounds. */
export const burstsLine = (b, seconds) => {
  const ss = b.stopStart ?? stopStartOf(b);
  return {
    name: NOWORD9.check,
    pass: !ss.named,
    detail: `MEASURED on the cut (${Number(seconds).toFixed(3)} s): ${burstsWords(b)}. ${ss.named ? `It is named stop-start, as Vince's old cut is, by ${ss.why.join("; ")}. Not kept without a second take` : `Not named stop-start by any of the four lines: ${STOPSTART9.lines}`} (${STOPSTART9.rule}). Beside it, the same measure: ${BURSTS_BESIDE.map((x) => `${x.name} (${x.seconds.toFixed(2)} s) ${burstsWords(x)}${stopStartOf(x).named ? `, named by ${stopStartOf(x).by.join(", ")}` : ", not named"}`).join("; ")}. Counted in slices of 10 ms within ${NOTE_MARKS.runWithinDb} dB of the loudest slice, ${RUNS_BY.level}, dips under ${NOTE_MARKS.runJoinSeconds} s joined (${NOWORD9.rule}). UNKNOWN how it sounds`,
  };
};

/**
 * How near a cut that is not named sits to the lines (B622 (3): "F1.04 (short bursts 12 in 100 against 15) and F1.03
 * (widest silence 0.49 s against 0.50) stay as the lines read them. Each goes on the listen-first list with a line
 * that says how near it sits"). Near, the sound owner's numbers: a widest silence within 0.05 s under (a)'s 0.5 s;
 * short bursts within 5 in 100 under (d)'s 15 in 100. Pure.
 */
export const NEAR9 = { silenceSeconds: 0.05, share: 0.05 };
export const nearTheLines = ({ lengths, gaps }) => {
  const S = STOPSTART9;
  const out = [];
  if (lengths.length < 2 || stopStartOf({ lengths, gaps }).named) return out;
  const widest = gaps.reduce((t, g) => Math.max(t, g), 0);
  if (widest >= S.longSilenceSeconds - NEAR9.silenceSeconds - 1e-9) out.push(`its widest silence is ${f2(widest)} s against (a)'s ${f2(S.longSilenceSeconds)} s`);
  const voiced = lengths.reduce((t, l) => t + l, 0);
  const share = voiced > 0 ? lengths.filter((l) => l < S.shortBurstSeconds - 1e-9).reduce((t, l) => t + l, 0) / voiced : 0;
  if (share >= S.shortShareMax - NEAR9.share - 1e-9) out.push(`its bursts shorter than ${S.shortBurstSeconds} s make ${Math.round(share * 100)} in 100 of the voiced time against (d)'s ${Math.round(S.shortShareMax * 100)}`);
  return out;
};

/**
 * A ROW WITH NO WORD INSIDE A SCENE (a cue, or a sound row among lines; sent by the kit's rule as its bracket and
 * the filler " ..."). The four lines read its cut as they read a row made alone. Named: its cut is not kept and the
 * row is not bought again in this pass (the lead's mails B597 and B612 (2): "a take that ... reads as separate
 * bursts with pauses is not kept and is not bought twice in this pass"); the scene's other rows are not touched.
 * Not named: kept, with its bursts, on the listen-first list. A first sort, not a judgement of how it sounds.
 * The rows not kept so are written to `file`, which the plan reads: a scene left with only such rows is held.
 */
export const SCENE_NOWORD9 = { rule: "the lead's mails B597 and B612 (2), Dec 5, 2026", file: "pipeline/sound/rest/not-kept-in-scene.json" };
/**
 * Which rows of a scene's `keep` stay. `wordless`: [{ id, bursts }], `bursts` as `burstsOf` gives them, one for each
 * row of the scene that has no word. Returns { keep, named: [{ id, bursts, stopStart }], kept: ids with no word that stay }. Pure.
 */
export const sceneKeep = (keep, wordless) => {
  const mine = wordless.filter((w) => keep.includes(w.id)).map((w) => ({ id: w.id, bursts: w.bursts, stopStart: stopStartOf(w.bursts) }));
  const named = mine.filter((w) => w.stopStart.named);
  const out = new Set(named.map((w) => w.id));
  return { keep: keep.filter((id) => !out.has(id)), named, kept: mine.filter((w) => !out.has(w.id)).map((w) => w.id) };
};

/** The listen-first reasons of a kept row with no word, made alone: its length, its bursts, and its length again where it is over 6.0 s (B612 (3), (5)). */
export const noWordReasons = (bursts, seconds, { inScene = false } = {}) => {
  const ss = stopStartOf(bursts);
  const out = [`${inScene ? `a row with no word, made inside its scene and sent as its bracket and the filler (${SCENE_NOWORD9.rule})` : `a row with no word, bought alone and first on the lead's word (${NOWORD9.rule})`}: ${Number(seconds).toFixed(2)} s long; ${burstsWords(bursts)} (MEASURED); ${ss.named ? `named stop-start by ${ss.why.join("; ")}` : "not named stop-start by any of the four lines of B612 (2)"}. UNKNOWN how it sounds; it is called by its row's id and never by a kind of sound until Brandon has heard it`];
  const near = nearTheLines(bursts);
  if (near.length) out.push(`near a line of the stop-start check, so heard first among the rows with no word (the lead's mail B622 (3)): ${near.join("; ")} (MEASURED). It stays as the lines read it`);
  if (seconds > STOPSTART9.longRowSeconds + 1e-9) out.push(`a wordless row over ${STOPSTART9.longRowSeconds.toFixed(1)} s (the lead's mail B612 (5)): ${Number(seconds).toFixed(2)} s (MEASURED). It is kept whole: a cut inside a run cannot be judged in the build. Brandon to say`);
  return out;
};

/** A token written outside the brackets of a row with no word: a laugh written out, or a breath syllable; never a word. */
export const isNoWord = (w, syllables = []) => {
  const t = String(w).toLowerCase().replace(/[^\p{L}]/gu, "");
  // "Hmhmhm": a laugh behind a shut mouth written out (the cues B2.r01 and D2.r02, the lead's mail B827 (6)).
  return t.length > 0 && (isLaughToken(t) || syllables.includes(t) || /^(ha|he|ho|hu)+h?$/.test(t) || /^h?m+$/.test(t) || /^(hm+)+$/.test(t));
};

/**
 * What is wrong with the list of rows that go first, against the script. Each: { id, man, sentAs, spelled }.
 * A row must be a wordless sound of the script (kind `sound`) of that man; its words open with a bracket; what
 * stands outside the brackets is `spelled`, token for token, and every token is a laugh written out or a breath
 * syllable (or nothing: the filler " ..."). No string is sent twice. Returns the faults; none means it may be read.
 */
// `cuesAlone`: the cues the lead names to be bought alone (his mail B827 (6): "these three, by name, are bought alone,
// once each ... an exception to B687 (2)"); any other cue in the list is a fault, as before.
export const firstFaults = (first, lines, syllables = [], cuesAlone = []) => {
  const byId = new Map(lines.map((l) => [l.id, l]));
  const faults = [];
  const seen = new Set();
  for (const r of first) {
    const row = byId.get(r.id);
    if (!row) faults.push(`${r.id} is no row of the script`);
    else if (row.kind !== "sound" && !(row.kind === "cue" && cuesAlone.includes(r.id))) faults.push(`${r.id} is a ${row.kind}, not a wordless sound`);
    else if (row.speaker !== r.man) faults.push(`${r.id} is ${row.speaker}'s, not ${r.man}'s`);
    if (typeof r.sentAs !== "string" || !/^\[[^\]]+\]\s+\S/.test(r.sentAs)) faults.push(`${r.id} has no words to be sent as, or they do not open with a bracket and something after it`);
    else {
      const outside = r.sentAs.replace(/\[[^\]]*\]/g, " ").split(/[^\p{L}]+/u).filter(Boolean);
      const spelled = String(r.spelled ?? "").split(/[^\p{L}]+/u).filter(Boolean);
      if (outside.join(" ").toLowerCase() !== spelled.join(" ").toLowerCase()) faults.push(`${r.id}: what stands outside its brackets ("${outside.join(" ")}") is not its \`spelled\` ("${spelled.join(" ")}")`);
      const words = outside.filter((w) => !isNoWord(w, syllables));
      if (words.length) faults.push(`${r.id}: "${words.join(" ")}" is a word, not a laugh written out or a breath syllable`);
      if (seen.has(r.sentAs)) faults.push(`${r.id}: its words are another row's words too`);
      seen.add(r.sentAs);
    }
    if (first.filter((x) => x.id === r.id).length > 1) faults.push(`${r.id} stands in the list twice`);
  }
  return [...new Set(faults)];
};

// The rule for a wordless row bought alone (the lead's mail B4173 (1) and (3), Dec 8, 2026): "a check over the strings
// of first.json that names (i) to (iv) by line". MEASURED before it, on all 43 takes bought alone of 25 rows
// (pipeline/sound/scratch/look/mend/b4057/misses.txt): a bracket and the filler passed 0 of 6; a bracket that is a
// verb of a sound gave the sound twice in 10 of 10; a bracket of four words or more was named in 11 of 17.
// (v), settings unchanged, is no line here: a row's string holds no setting.
export const ALONE9 = {
  rule: "the lead's mail B4173 (1) and (3), Dec 8, 2026",
  // A bracket's one word that says the sound itself, in any of its forms. A manner says how; these say what.
  verbsOfASound: ["laugh", "giggle", "chuckle", "snicker", "chortle", "cackle", "sigh", "scoff", "exhale", "inhale", "breathe", "grunt", "groan", "moan", "cough", "snort", "sniff", "wheeze", "gasp", "pant", "puff", "blow", "hum", "whistle", "yawn", "tut", "click", "growl", "mutter", "murmur", "sob", "cry", "hiccup", "burp", "swallow", "sip", "gulp", "clear"],
  // The one exception (B4173 (1)): "[chuckles]" before m-letters with Sal's voice (2 of 3 passed, MEASURED).
  exception: { word: "chuckles", man: "Sal", token: /^(hm+)+$/i },
  sounds: ["one", "a run", "a hum"],
};
const formsOf = (stem) => [stem, `${stem}s`, `${stem}es`, `${stem}ed`, `${stem}d`, `${stem}ing`, `${stem.replace(/e$/, "")}ing`, `${stem}${stem.slice(-1)}ing`, `${stem.replace(/y$/, "ie")}s`];
const isVerbOfASound = (w) => ALONE9.verbsOfASound.some((v) => formsOf(v).includes(w.toLowerCase()));
/** One syllable: the token is not one piece said over (Haha, Hehehe, Hmhm). "Mm", "Ugh", "Ahh" are one. */
const isOneSyllable = (w) => !/^(ha|he|ho|hu|hm+|mhm|a|e){2,}h?$/i.test(w) && !/^a?(ha|he|ho|hu){2,}h?$/i.test(w);
/** Every string of a list file that is or was to be sent, wherever it stands (`sentAs`, `again`), each with its place. */
const stringsOf = (node, place = "", out = []) => {
  if (Array.isArray(node)) node.forEach((x, i) => stringsOf(x, `${place}[${x && typeof x === "object" && x.id ? x.id : i}]`, out));
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) {
    if ((k === "sentAs" || k === "again") && typeof v === "string") out.push({ place: `${place}.${k}`, text: v });
    // the strings of a call on the lead's word after a row's two (`onTheLeadsWord.strings`; B4638 (3))
    else if (k === "onTheLeadsWord" && v && Array.isArray(v.strings)) v.strings.forEach((x, i) => typeof x === "string" && out.push({ place: `${place}.${k}.strings[${i}]`, text: x }));
    else stringsOf(v, `${place}.${k}`, out);
  }
  return out;
};
/**
 * What is wrong with the strings of the rows the file's `aloneRule.rows` names, line by line of the rule.
 *   file: pipeline/sound/rest/first.json, read. takes: [{ take, text }], the text each take on record was sent as
 *   (audio/voice/source/<take>.json, `inputs`). syllables: the config's breath syllables.
 * Returns the faults, each opening with the row, which string, and the rule's line; none means the strings may be sent.
 */
export const aloneFaults = (file, takes = [], syllables = []) => {
  const faults = [];
  const all = stringsOf(file.rows ?? []).concat(stringsOf(file.held ?? [], "held"));
  for (const id of file.aloneRule?.rows ?? []) {
    const row = (file.rows ?? []).find((r) => r.id === id);
    if (!row) { faults.push(`${id}: named by the rule and no row of the list`); continue; }
    if (!ALONE9.sounds.includes(row.sound)) faults.push(`${id}: (iii) the row does not say whether it is one sound, a run or a hum (\`sound\`)`);
    // B4638 (3), Dec 8, 2026: "a third try, inside the rule as it stands; (iv) is not lifted". A row may carry the
    // lead's word for calls after its two (`onTheLeadsWord`: { by, stop, strings }); each such string is held to the
    // same five lines, and the word names its mail and its stop.
    const W = row.onTheLeadsWord;
    if (W !== undefined) {
      if (!W || typeof W.by !== "string" || !W.by.trim()) faults.push(`${id}: the lead's word on the row names no mail (\`by\`)`);
      // the mail's name goes into the ledger's note of the call: it may not hold what the ledger reads as a mark
      else if (/;|checks? (not )?passed|failed call|refused|thrown away|cut off/i.test(W.by)) faults.push(`${id}: the lead's word on the row names its mail with the ledger's own marks in it (\`by\`: no semicolon, no "checks passed", no "check not passed")`);
      if (!W || !(Number(W.stop) > 0)) faults.push(`${id}: the lead's word on the row has no stop (\`stop\`)`);
      if (!W || !Array.isArray(W.strings) || W.strings.length === 0) faults.push(`${id}: the lead's word on the row has no string (\`strings\`)`);
    }
    const onWord = Array.isArray(W?.strings) ? W.strings : [];
    for (const [label, s] of [["the string to send", row.sentAs], ["the take again", row.again], ...onWord.map((x, i) => [`string ${i + 1} on the lead's word`, x])]) {
      const at = `${id} (${label}, ${JSON.stringify(s ?? null)})`;
      if (typeof s !== "string" || !s.trim()) { faults.push(`${at}: no string`); continue; }
      const brackets = s.match(/\[[^\]]*\]/g) ?? [];
      const outside = s.replace(/\[[^\]]*\]/g, " ").split(/[^\p{L}]+/u).filter(Boolean);
      // (i) never the filler.
      if (/\.\.\.|\u2026/.test(s) || outside.length === 0) faults.push(`${at}: (i) the filler stands where the sound should be written out`);
      // (ii) the bracket: one, at the start, one word, a manner.
      if (brackets.length !== 1 || !s.startsWith("[")) faults.push(`${at}: (ii) ${brackets.length} brackets, or none at the start: one bracket opens the string`);
      else {
        const words = brackets[0].slice(1, -1).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
        if (words.length !== 1) faults.push(`${at}: (ii) the bracket holds ${words.length} words, not one`);
        else if (/\p{N}/u.test(words[0])) faults.push(`${at}: (ii) the bracket holds a count or a length`);
        else if (isVerbOfASound(words[0]) && !(words[0].toLowerCase() === ALONE9.exception.word && row.man === ALONE9.exception.man && outside.length === 1 && ALONE9.exception.token.test(outside[0]))) faults.push(`${at}: (ii) the bracket's word "${words[0]}" is a verb of a sound, not a manner`);
      }
      // (iii) one unbroken token that is no word; one syllable for a row of one sound.
      if (outside.length > 1) faults.push(`${at}: (iii) ${outside.length} tokens outside the bracket, not one unbroken token`);
      const words = outside.filter((w) => !isNoWord(w, syllables));
      if (words.length) faults.push(`${at}: (iii) "${words.join(" ")}" is a word to the check, not a sound`);
      if (row.sound === "one" && outside.length === 1 && !isOneSyllable(outside[0])) faults.push(`${at}: (iii) a row of one sound and "${outside[0]}" is more than one syllable`);
      // (iv) never sent before: once in the file, and in the record of no take but one of its own row.
      const twins = all.filter((x) => x.text === s);
      if (twins.length > 1) faults.push(`${at}: (iv) the string stands ${twins.length} times in the list (${twins.map((x) => x.place).join(", ")})`);
      const sent = takes.filter((t) => t.text === s);
      const others = sent.filter((t) => !(t.take === id || String(t.take).startsWith(`${id}.`)));
      if (others.length) faults.push(`${at}: (iv) the string was sent before for another row (${others.map((t) => t.take).join(", ")})`);
      if (sent.length - others.length > 1) faults.push(`${at}: (iv) the string was sent ${sent.length - others.length} times for this row (${sent.filter((t) => !others.includes(t)).map((t) => t.take).join(", ")}); a string is sent once`);
    }
  }
  return [...new Set(faults)];
};

/** The script's rows with the words each first row is sent as (`sentAs`, read by `textSent`). The script's file is not touched. */
export const withFirst = (lines, first) => {
  const by = new Map(first.map((r) => [r.id, r]));
  return lines.map((l) => (by.has(l.id) ? { ...l, sentAs: by.get(l.id).sentAs } : l));
};

/**
 * The hums, a kind of their own (the lead's mail B4173 (5), Dec 8, 2026): "The hums (F1.15, F1.40; later F1.12,
 * F1.13, F1.39): a kind of their own. Before one is bought, the check's rule for the kind: no word heard, three
 * notes or more, no silence over 0.6 s, the whole inside the row's length; seen red on three takes that are no hum."
 * The first three numbers are the lead's. How a note is counted is the sound owner's, told to the lead: a note is a
 * stretch of voiced sound of `noteSeconds` or longer whose pitch stays within `withinSemitones` of its own middle
 * and does not slide faster than `slideSemitonesASecond` (a sigh or a groan slides; a hummed note is held); a new
 * note begins where the voice breaks for `breakSeconds` or longer, or where the pitch has moved. Nobody in the
 * build can hear: this counts held pitches, it does not say that a take is a tune.
 */
export const HUM9 = {
  rule: "the lead's mail B4173 (5), Dec 8, 2026",
  kind: "a hum",
  check: "a hum is a hum by the rule of its kind: no word heard, three notes or more, no silence over 0.6 s, the whole inside the row's length (humFaults)",
  name: "humFaults",
  minNotes: 3,
  maxSilenceSeconds: 0.6,
  noteSeconds: 0.12,
  withinSemitones: 0.5,
  slideSemitonesASecond: 3,
  breakSeconds: 0.08,
  strayFrames: 3,
};

/** The notes of a cut: [{ start, end, hz, slide }] in seconds and Hz, `slide` in semitones a second. Pure. */
export const humNotes = (mono, rate, n = HUM9) => {
  const frames = voicedFrames(mono, rate).map((f) => ({ t: f.t, st: 12 * Math.log2(f.hz / 55) }));
  const runs = [];
  let run = [];
  const middle = (r) => { const v = r.map((f) => f.st).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
  // A frame or two read off the pitch (`strayFrames`) does not end a note: the frames after them decide.
  let stray = [];
  for (const f of frames) {
    const last = stray[stray.length - 1] ?? run[run.length - 1];
    if (last && f.t - last.t >= n.breakSeconds) { runs.push(run); if (stray.length) runs.push(stray); run = []; stray = []; }
    if (!run.length || Math.abs(f.st - middle(run)) <= n.withinSemitones) { run.push(f); stray = []; continue; }
    stray.push(f);
    if (stray.length > n.strayFrames) { runs.push(run); run = stray; stray = []; while (run.length > 1 && Math.abs(run[0].st - middle(run)) > n.withinSemitones) run.shift(); }
  }
  if (run.length) runs.push(run);
  return runs.map((r) => {
    const start = r[0].t;
    const end = r[r.length - 1].t;
    // the least-squares line through the run's pitch: its slope is the slide
    const mt = r.reduce((t, f) => t + f.t, 0) / r.length;
    const ms = r.reduce((t, f) => t + f.st, 0) / r.length;
    const den = r.reduce((t, f) => t + (f.t - mt) ** 2, 0);
    const slide = den > 0 ? r.reduce((t, f) => t + (f.t - mt) * (f.st - ms), 0) / den : 0;
    return { start: r2(start), end: r2(end), seconds: end - start, hz: Math.round(55 * 2 ** (middle(r) / 12)), slide: Math.round(slide * 10) / 10 };
  }).filter((x) => x.seconds >= n.noteSeconds - 1e-9 && Math.abs(x.slide) <= n.slideSemitonesASecond + 1e-9).map(({ seconds: _s, ...x }) => x);
};

/**
 * What the rule of the hums' kind says of one take: the faults by line, none where it is a hum by the rule.
 * `words`: the words the hearings got from the cut that are no laugh or breath syllable (speech-to-text, STATED by
 * a tool; lib/words.mjs, `hearing`, its `got`); `seconds`: the cut's length; `rowSeconds`: the row's length as
 * pipeline/sound/rest/first.json holds it, null where no code gives one. Pure.
 */
export const humFaults = ({ notes, bursts, words = [], seconds, rowSeconds = null }, n = HUM9) => {
  const out = [];
  if (words.length) out.push(`a word is heard (${words.join(", ")}; STATED by a tool): a hum holds none`);
  if (notes.length < n.minNotes) out.push(`${notes.length} note${notes.length === 1 ? "" : "s"}, under ${n.minNotes}: a note is ${n.noteSeconds} s or more of voiced sound held within ${n.withinSemitones} of a semitone, not sliding over ${n.slideSemitonesASecond} semitones a second`);
  const long = (bursts.gaps ?? []).filter((g) => g > n.maxSilenceSeconds + 1e-9);
  if (long.length) out.push(`a silence of ${long.map((g) => g.toFixed(2)).join(", ")} s, over ${n.maxSilenceSeconds} s`);
  if (rowSeconds === null || rowSeconds === undefined || !(Number(rowSeconds) > 0)) out.push("the row has no length written, so the whole cannot be read as inside it");
  else if (seconds > Number(rowSeconds) + 1e-9) out.push(`the cut is ${Number(seconds).toFixed(2)} s, over the row's length of ${Number(rowSeconds).toFixed(2)} s`);
  return out;
};

/** The check's line for a hum's cut (sound.mjs, the measure of a row bought alone). Never says how it sounds. */
export const humLine = ({ notes, bursts, words = [], seconds, rowSeconds = null }, n = HUM9) => {
  const faults = humFaults({ notes, bursts, words, seconds, rowSeconds }, n);
  return {
    name: HUM9.check,
    pass: faults.length === 0,
    detail: `MEASURED on the cut (${Number(seconds).toFixed(3)} s; the row's length ${rowSeconds ? `${Number(rowSeconds).toFixed(2)} s` : "not written"}): ${notes.length} note${notes.length === 1 ? "" : "s"}${notes.length ? ` (${notes.map((x) => `${x.hz} Hz ${x.start.toFixed(2)} to ${x.end.toFixed(2)} s`).join("; ")})` : ""}; ${burstsWords(bursts)}. ${faults.length ? `Not a hum by the rule: ${faults.join("; ")}` : `No line of the rule names it: no word heard, ${n.minNotes} notes or more, no silence over ${n.maxSilenceSeconds} s, the whole inside the row's length`} (${n.rule}). A note is a held pitch as counted; whether it is a tune is UNKNOWN`,
  };
};

/**
 * A row the script calls a breath (the lead's mail B4697 (3), Dec 8, 2026, 11:04 PM MT: "no pooled row of Vince
 * that the script calls a breath reads over 5 pitched frames in 100"). The measure is the pitch tool's own
 * (lib/pitch.mjs, voicedFrames): of the frames that sound (their loudest sample within the tool's silence line
 * under the cut's peak), how many have a pitch found. It reads a number; it never says how a cut sounds.
 */
export const BREATH9 = {
  rule: "the lead's mail B4697 (3), Dec 8, 2026, 11:04 PM MT",
  name: "pitchedShare",
  maxPitchedIn100: 5,
  out: "pipeline/sound/rest/out-on-the-leads-word.json",
};
/** Does the script call the row a breath? `text`: the row's own text, or for a cue the text of the row it names too. */
export const scriptCallsABreath = (...texts) => texts.some((t) => /\bbreath\b/i.test(String(t ?? "")));
/** { sounding, pitched, in100 }: the frames of the cut that sound and those of them with a pitch found. Pure. */
export const pitchedShare = (mono, rate, n = PITCH) => {
  let top = 0;
  for (let i = 0; i < mono.length; i++) top = Math.max(top, Math.abs(mono[i]));
  if (!(top > 0)) return { sounding: 0, pitched: 0, in100: 0 }; // pure silence: no frame sounds
  const line = top * 10 ** (-n.silenceDbUnderPeak / 20);
  const len = Math.round(n.frameSeconds * rate);
  const hop = Math.round(n.hopSeconds * rate);
  let sounding = 0;
  for (let at = 0; at + len <= mono.length; at += hop) {
    let m = 0;
    for (let i = 0; i < len; i++) m = Math.max(m, Math.abs(mono[at + i]));
    if (m >= line) sounding++;
  }
  const pitched = voicedFrames(mono, rate, 0, mono.length / rate, n).length;
  return { sounding, pitched, in100: sounding ? (100 * pitched) / sounding : 0 };
};
/** The words of the measure for a record or a list. Never says how the cut sounds. */
export const pitchedWords = (s, b = BREATH9) =>
  `${s.pitched} of ${s.sounding} sounding frames have a pitch found (${Math.round(s.in100)} in 100; the bar for a row the script calls a breath is ${b.maxPitchedIn100} in 100, ${b.rule}; MEASURED by ${b.name} of pipeline/sound/lib/noword.mjs on the pitch tool's own frames)`;
/** The rows the lead took out of the game's list by name (`BREATH9.out`), [] when the file is not there. */
export const outOnTheLeadsWord = (read) => {
  const text = read(BREATH9.out);
  return text ? JSON.parse(text).rows ?? [] : [];
};
