// Cuts by the manager's word (kit/addenda/013, sections 3.1 to 3.3; the manager's calls M61, M62 and M63).
// Seven pieces are cut at no cost from takes already bought on Brandon's note of Dec 2, 2026, about 12:30 PM MT.
// Nothing here makes a call. Nobody in the build can hear: every number below is a tell-tale, never a word on how
// a piece sounds. Pure but for nothing: samples in, samples and facts out. The ship step (lib/ship.mjs) reads the
// table, writes the cut and encodes both sets from it.
import { peak, db, rms, soundingParts, clipRuns, passMarksOf, NOT_SILENT_MIN_DB, PIECE_MIN_SECONDS, checkLoop, crossfadeLoop, crossfadeLevel, checkLoopEven, loopEvenness, LOOP_FADE_MAX_SECONDS, FADE_LAWS, CROSSFADE_CHECK } from "../../../tools/lib/audiochecks.mjs";
import { kWeighted, RATE } from "../../../tools/lib/mixer.mjs";

/**
 * The filter of `cigar.ash` (M61): "first one high-pass over the whole take (second order, 12 dB an octave, 300 Hz,
 * Q 0.707)". "The filter is a new no-cost road, for this row only". No other row's table entry may name it; a test
 * holds that.
 */
export const ASH_FILTER = Object.freeze({ kind: "high-pass", order: 2, hz: 300, q: 0.707 });

/**
 * One second-order high-pass over one channel, run once forward from silence (the plain two-pole, two-zero form;
 * its numbers are the usual ones for a high-pass at `hz` with quality `q`). Far above `hz` it changes nothing; at
 * `hz` with q 0.707 it takes 3 dB; an octave lower about 12 dB, two octaves about 24 dB.
 */
export const highPass2 = (samples, rate, hz, q) => {
  const w = (2 * Math.PI * hz) / rate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * q);
  const a0 = 1 + alpha;
  const b0 = (1 + cos) / 2 / a0;
  const b1 = -(1 + cos) / a0;
  const a1 = (-2 * cos) / a0;
  const a2 = (1 - alpha) / a0;
  const out = new Float32Array(samples.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    out[i] = y;
  }
  return out;
};
/** What a second-order high-pass of quality 0.707 takes at `f` hertz, in dB (0 or under): the plain formula, for the test and the record. */
export const highPass2Db = (f, hz) => {
  const r = f / hz;
  return 20 * Math.log10((r * r) / Math.sqrt(1 + r * r * r * r));
};

/**
 * The level of M61: "the K-weighted mean level over the whole cut with no gate (the formula of B46)": -0.691 plus
 * ten times the logarithm of the mean square of the K-weighted samples, over the whole cut as one block. The
 * weighting is the mixer's own (`kWeighted` of tools/lib/mixer.mjs), imported and not copied. One channel.
 */
export const kLevelDb = (samples, rate = RATE) => {
  if (rate !== RATE) throw new Error(`The K-weighted level is measured at ${RATE} Hz, not ${rate}.`);
  if (!samples.length) return -Infinity;
  const k = kWeighted(samples);
  let sum = 0;
  for (let i = 0; i < k.length; i++) sum += k[i] * k[i];
  return sum > 0 ? -0.691 + 10 * Math.log10(sum / k.length) : -Infinity;
};

/** How even a stretch is: the standard deviation of the levels of its 10 ms slices, in dB (the addendum: "an even hiss against knocks"). */
export const sliceSpreadDb = (samples, rate) => {
  const n = Math.round(0.01 * rate);
  const v = [];
  for (let i = 0; i + n <= samples.length; i += n) {
    const level = db(rms(samples, i, i + n));
    if (Number.isFinite(level)) v.push(level);
  }
  if (!v.length) return 0;
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  return Math.sqrt(v.reduce((a, b) => a + (b - m) * (b - m), 0) / v.length);
};

/** The three old pieces of `cigar.ash`, as their shipped cuts read by `kLevelDb` (MEASURED Dec 2, 2026, 2:56 PM MT, on the cuts of commit 0d1b04ce; the manager read -29.2, -28.3 and -29.0). */
export const ASH_OLD = Object.freeze([
  Object.freeze({ file: "audio/sfx/cuts/cigar.ash.piece1.wav", sha16: "6cfdeb448e39b9a8", kDb: -29.24 }),
  Object.freeze({ file: "audio/sfx/cuts/cigar.ash.piece2.wav", sha16: "7d5f4410c435925a", kDb: -28.31 }),
  Object.freeze({ file: "audio/sfx/cuts/cigar.ash.piece3.wav", sha16: "ad3b74cfe80a8e7b", kDb: -28.97 }),
]);
export const ASH_UNDER_OLD_DB = 6;
const r2 = (x) => Math.round(x * 100) / 100;
/** "6 dB under the mean of the three old pieces": -34.84 dB by this build's numbers (the manager's: about -34.8). */
export const ASH_LEVEL_DB = r2(ASH_OLD.reduce((t, o) => t + o.kDb, 0) / ASH_OLD.length - ASH_UNDER_OLD_DB);

/** The piece road's own fades (PIECE of lib/ship.mjs): 0.005 s in, 0.02 s out. M62: "the piece's own fades". */
const OWN_FADES = Object.freeze({ fadeIn: 0.005, fadeOut: 0.02 });

/**
 * The seven cuts, as the addendum names them. `start` and `end` are seconds in the take. `sha16` is the first 16
 * characters of the take's sha256 as the addendum gives it (section 2): a take with other bytes is not cut.
 * `filter` is run over the whole take before the trim. The marks are measured on the cut before the fades.
 *   level  { k: number }        the cut, before its fades, is brought to this K-weighted level (`kLevelDb`)
 *          { kOfPiece: n }      the same, to the level piece `n` of the row ships at (its cut on disk, read at ship)
 *          { peak: number }     the cut's loudest sample of any channel, after its fades, is brought to this
 *   floorSeconds  the shortest stretch over the silence line that is a piece: the kit's 0.05 s (M14), and 0.02 s
 *                 for `watch.button` by the manager's word in M62 ("For this row the kit's floor of 0.05 s over
 *                 the silence line reads 0.02 s").
 */
export const WORD_CUTS = Object.freeze({
  "cigar.ash": Object.freeze({
    by: "kit/addenda/013, section 3.1 (M61)",
    how: "one high-pass over the whole take (second order, 12 dB an octave, 300 Hz, Q 0.707), then a trim at head and tail only, then the fades; no cut inside the take",
    floorSeconds: PIECE_MIN_SECONDS,
    pieces: Object.freeze({
      1: Object.freeze({ take: "cigar.ash.piece1.note.wav", sha16: "b549c3942031707f", start: 0.11, end: 0.44, filter: ASH_FILTER, fadeIn: 0.03, fadeOut: 0.08, level: Object.freeze({ k: ASH_LEVEL_DB }) }),
      2: Object.freeze({ take: "cigar.ash.piece2.note.remake.wav", sha16: "5200eb3d74cc1b47", start: 0.23, end: 0.61, filter: ASH_FILTER, fadeIn: 0.03, fadeOut: 0.08, level: Object.freeze({ k: ASH_LEVEL_DB }) }),
      3: Object.freeze({ take: "cigar.ash.piece3.note.wav", sha16: "b2f09a6f1ee854b3", start: 0.63, end: 0.91, filter: ASH_FILTER, fadeIn: 0.03, fadeOut: 0.08, level: Object.freeze({ k: ASH_LEVEL_DB }) }),
    }),
  }),
  "watch.button": Object.freeze({
    by: "kit/addenda/013, section 3.2 (M62)",
    how: "the tick alone, with 10 ms before it and 30 ms after it and the piece's own fades; no filter",
    floorSeconds: 0.02,
    pieces: Object.freeze({
      1: Object.freeze({ take: "watch.button.piece1.note.wav", sha16: "c51d899bb72708f4", start: 0.361, end: 0.446, filter: null, ...OWN_FADES, level: Object.freeze({ peak: -20 }) }),
      2: Object.freeze({ take: "watch.button.piece1.note.remake.wav", sha16: "a04ed87cf82d8b4c", start: 0.21, end: 0.278, filter: null, ...OWN_FADES, level: Object.freeze({ peak: -20 }) }),
      3: Object.freeze({ take: "watch.button.piece1.note.wav", sha16: "c51d899bb72708f4", start: 0.146, end: 0.197, filter: null, ...OWN_FADES, level: Object.freeze({ peak: -20 }) }),
    }),
  }),
  "peanut.ashtray": Object.freeze({
    by: "kit/addenda/013, section 3.3 (M63)",
    how: "the first hit alone, from 0.02 to 0.29 s of the take, the last 0.03 s faded out; the second sound is left out; no filter",
    floorSeconds: PIECE_MIN_SECONDS,
    pieces: Object.freeze({
      1: Object.freeze({ take: "peanut.ashtray.piece1.note.remake.wav", sha16: "0f7b511a542f54d2", start: 0.02, end: 0.29, filter: null, fadeIn: OWN_FADES.fadeIn, fadeOut: 0.03, level: Object.freeze({ kOfPiece: 2 }) }),
    }),
  }),
});
export const wordCutOf = (rowId, n) => {
  const row = WORD_CUTS[rowId];
  const cut = row?.pieces[n];
  return cut ? { ...cut, row: rowId, piece: n, by: row.by, how: row.how, floorSeconds: row.floorSeconds } : null;
};
/** Every cut of the table, in the addendum's order: [{ row, piece, ... }]. */
export const allWordCuts = () => Object.keys(WORD_CUTS).flatMap((row) => Object.keys(WORD_CUTS[row].pieces).map((n) => wordCutOf(row, Number(n))));

const maxPeak = (chans) => chans.reduce((t, c) => Math.max(t, peak(c)), 0);
const monoOf = (chans) => {
  const n = chans[0].length;
  const out = new Float32Array(n);
  for (const c of chans) for (let i = 0; i < n; i++) out[i] += c[i] / chans.length;
  return out;
};
/** A sample as 16-bit sound holds it. */
const q16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32768)));

/**
 * One cut of the table made from its take. `take`: { chans, rate } as the take decodes. `cut`: an entry of
 * `wordCutOf`. `checks`: elevenlabs.checks of the config. `kOfPieceDb`: for a level `{ kOfPiece }`, the level
 * that piece ships at. Order, as the addendum has it: the filter over the whole take, the trim at head and tail,
 * the marks on the cut BEFORE the fades, the fades, the level. Returns
 *   { ok, why[], marks[], kit[], before: { seconds, kDb, peakDb, spreadDb }, gainDb, after: { kDb, peakDb, peakAnyDb },
 *     chans (16-bit values as floats, what the cut's file holds), mono }
 * `ok` is false where a mark of addendum 012 misses or the cut is no piece by the kit's own lines; then the piece
 * keeps its old file (the addendum: "its numbers come to me and that piece keeps its old file").
 */
export const makeWordCut = (take, cut, checks, kOfPieceDb = null) => {
  const rate = take.rate;
  const filtered = cut.filter ? take.chans.map((c) => highPass2(c, rate, cut.filter.hz, cut.filter.q)) : take.chans;
  const a = Math.round(cut.start * rate);
  const b = Math.min(filtered[0].length, Math.round(cut.end * rate));
  const stretch = filtered.map((c) => Float32Array.from(c.subarray(a, b)));
  const monoBefore = monoOf(stretch);
  const marksOf = passMarksOf(cut.row);
  const marks = marksOf ? marksOf(monoBefore, rate) : [];
  const before = { seconds: (b - a) / rate, kDb: kLevelDb(monoBefore, rate), peakDb: db(peak(monoBefore)), peakAnyDb: db(maxPeak(stretch)), spreadDb: sliceSpreadDb(monoBefore, rate) };
  // The fades, straight lines as the piece road's are.
  const fi = Math.round(cut.fadeIn * rate);
  const fo = Math.round(cut.fadeOut * rate);
  for (const c of stretch) {
    for (let k = 0; k < Math.min(fi, c.length); k++) c[k] *= k / fi;
    for (let k = 0; k < Math.min(fo, c.length); k++) c[c.length - 1 - k] *= k / fo;
  }
  // The level.
  const target = cut.level.k ?? (cut.level.kOfPiece ? kOfPieceDb : null);
  const gainDb = r2("peak" in cut.level ? cut.level.peak - db(maxPeak(stretch)) : target - before.kDb);
  const g = Math.pow(10, gainDb / 20);
  const chans = stretch.map((c) => Float32Array.from(c, (v) => q16(v * g) / 32768));
  const mono = monoOf(chans);
  const after = { kDb: kLevelDb(mono, rate), peakDb: db(peak(mono)), peakAnyDb: db(maxPeak(chans)) };
  // The kit's own lines on the cut as it ships: it is a piece and not a blip, it is not clipped, it is not silent.
  const parts = soundingParts(mono, rate, checks, checks.perfGapMinSeconds);
  const longest = parts.reduce((t, p) => Math.max(t, p.end - p.start), 0);
  const runs = chans.reduce((t, c) => t + clipRuns(c, checks.clipRunSamples), 0);
  const kit = [
    { name: "a piece, not a blip", pass: longest >= cut.floorSeconds - 1e-9, detail: `the longest stretch over the silence line (${checks.silenceBelowPeakDb} dB under the cut's own peak, slices of ${checks.levelWindowSeconds} s) is ${longest.toFixed(3)} s (at least ${cut.floorSeconds} s asked${cut.floorSeconds !== PIECE_MIN_SECONDS ? `: the kit's ${PIECE_MIN_SECONDS} s reads ${cut.floorSeconds} s for this row, ${cut.by}` : ""})` },
    { name: "no clipping", pass: runs === 0, detail: `${runs} runs of ${checks.clipRunSamples} or more samples at full scale` },
    { name: "not silent", pass: after.peakAnyDb >= NOT_SILENT_MIN_DB, detail: `the loudest sample is ${after.peakAnyDb.toFixed(1)} dB (silent is under ${NOT_SILENT_MIN_DB} dB)` },
  ];
  const why = [...marks.filter((m) => !m.pass).map((m) => `mark missed: ${m.name}: ${m.detail}`), ...kit.filter((l) => !l.pass).map((l) => `${l.name}: ${l.detail}`), ...(Number.isFinite(gainDb) ? [] : ["the level cannot be set: the cut is silent or the piece it is levelled to is not on disk"])];
  return { ok: why.length === 0, why, marks, kit, before, gainDb, after, chans, mono, sounding: parts.length ? { start: parts[0].start, end: parts[parts.length - 1].end } : { start: 0, end: 0 } };
};

/** The cut's file: 16-bit sound at the take's own rate and channels, the same bytes every time it is made. */
export const wordCutWav = (chans, rate, wavHeader) => {
  const n = chans[0].length;
  const body = Buffer.alloc(n * chans.length * 2);
  for (let i = 0; i < n; i++) for (let c = 0; c < chans.length; c++) body.writeInt16LE(q16(chans[c][i]), (i * chans.length + c) * 2);
  return Buffer.concat([wavHeader(body.length, rate, chans.length), body]);
};

// ---- the loop of tape.hiss, cut again from its own take (kit/addenda/013, section 3.4; the manager's call M64) ----

/**
 * "The new loop: the stretch from 5.45 s on through the loop's own join (10.000 s is 0.000 s; the take was made as
 * a loop and that join passes) to 2.85 s, 7.40 s in all." The stretch leaves out 2.85 to 5.45 s of the take, where
 * the faults lie. "Its two new ends are joined as addendum 008, section 3.3, has it: a crossfade of at most 0.25 s
 * (equal power suits noise)". The crossfade is made inside the stretch, as that road makes it (`crossfadeLoop`):
 * the stretch's last 0.25 s fade out over its first 0.25 s fading in, so the loop is 0.25 s shorter than the
 * stretch and holds nothing of the take from outside the stretch.
 *
 * THE STRETCH THAT SHIPS (the manager's call M74, Dec 2, 2026, 3:19 PM MT). MEASURED Dec 2, 2026, 3:08 PM MT: the
 * loop of the stretch above (7.150 s) misses the kit's check of the two ends (1.40 dB apart with equal power,
 * 1.11 dB with equal gain; 1 dB allowed). His word: "THE KIT'S CHECKS HOLD. No check is waived and the old loop does
 * not stay. Of the two loops that pass, the 6.300 s one ships." "5.50 s through the take's join to 2.05 s, crossfade
 * 0.25 s, equal power, a loop of 6.300 s." "Addendum 008 names 'the longest stretch'. By this call the next longest
 * is taken for this row" (the longest that passes, 5.55 to 2.15 s, a loop of 6.350 s, passes only with equal gain,
 * and its deepest 0.1 s window lies in that crossfade; "equal power suits noise"). "If one of them fails there, the
 * 6.350 s loop ships in its place, and you tell me."
 */
export const WORD_LOOPS = Object.freeze({
  "tape.hiss": Object.freeze({ take: "tape.hiss.take1.wav", sha16: "23eec8cc098748b6", from: 5.5, to: 2.05, fadeSeconds: LOOP_FADE_MAX_SECONDS, laws: Object.freeze(["equal power"]), by: "kit/addenda/013, section 3.4 (M64), and the manager's call M74", why: "the manager's call M74 (Dec 2, 2026, 3:19 PM MT): the stretch M64 names, 5.45 to 2.85 s, gives a loop whose two ends are 1.40 dB apart (1 dB allowed); of the stretches inside it that pass every check, the longest (5.55 to 2.15 s) passes only with equal gain, so by his call the next longest is taken for this row, with equal power" }),
});
export const wordLoopOf = (rowId) => (WORD_LOOPS[rowId] ? { ...WORD_LOOPS[rowId], row: rowId } : null);

/** The stretch of a take that runs from `from` seconds on through the take's own join to `to` seconds. One channel. */
export const throughTheJoin = (samples, rate, from, to) => {
  const a = Math.round(from * rate);
  const b = Math.round(to * rate);
  const out = new Float32Array(samples.length - a + b);
  out.set(samples.subarray(a), 0);
  out.set(samples.subarray(0, b), samples.length - a);
  return out;
};

/**
 * The loop made from its take. `take`: { chans, mono, rate }. Returns { ok, why[], chans, mono, seconds,
 * stretchSeconds, x, law, lawsTried, lines (the two loop checks), crossfade, even (the three marks of M64),
 * evenness }. Equal power is tried first, then equal gain, as `loopCut` does. `ok` is false where a loop check,
 * the crossfade's level or a mark of M64 misses with both laws: then the row keeps its old loop.
 */
export const makeWordLoop = (take, def, checks) => {
  const rate = take.rate;
  const stretch = take.chans.map((c) => throughTheJoin(c, rate, def.from, def.to));
  const monoStretch = throughTheJoin(take.mono, rate, def.from, def.to);
  const x = Math.round(def.fadeSeconds * rate);
  let last = null;
  for (const law of def.laws ?? FADE_LAWS) {
    const mono = crossfadeLoop(monoStretch, 0, monoStretch.length, x, law);
    const lines = checkLoop(mono, rate, checks);
    const crossfade = crossfadeLevel(mono, x);
    const even = checkLoopEven(mono, rate);
    const why = [...lines.filter((l) => !l.pass).map((l) => `${l.name}: ${l.detail}`), ...(crossfade.pass ? [] : [`${CROSSFADE_CHECK}: the level across the crossfade is ${crossfade.db.toFixed(1)} dB; stretches of the same length elsewhere in the loop run from ${crossfade.lo.toFixed(1)} to ${crossfade.hi.toFixed(1)} dB`]), ...even.filter((l) => !l.pass).map((l) => `${l.name}: ${l.detail}`)];
    last = { ok: why.length === 0, why, chans: stretch.map((c) => crossfadeLoop(c, 0, c.length, x, law)), mono, seconds: mono.length / rate, stretchSeconds: monoStretch.length / rate, x, law, lawsTried: (def.laws ?? FADE_LAWS).slice(0, (def.laws ?? FADE_LAWS).indexOf(law) + 1), lines, crossfade, even, evenness: loopEvenness(mono, rate) };
    if (last.ok) return last;
  }
  return last;
};

/**
 * The blind tool's words on a cut, as the manager's call M76 (Dec 2, 2026, 3:38 PM MT) has them. `said` is the cut's
 * entry in pipeline/sound/word-cut-described.json. Every answer is kept word for word in the order asked; `asks` is
 * their count; `describesASound` says whether the answer in force describes a sound. A piece is asked again only at
 * no cost, only while its answer describes no sound, and at most DESCRIBED_MORE_ASKS times after the first. Pure.
 */
export const DESCRIBED_MORE_ASKS = 2;
export const NO_DESCRIPTION_LINE = "The listening tool gave no description of this piece.";
export const describedOf = (said) => {
  const answers = Array.isArray(said.answers) && said.answers.length ? said.answers.map((a) => ({ words: a.words, when: a.when, describesASound: a.describesASound === true })) : [{ words: said.words, when: said.when, describesASound: said.describesASound === true }];
  const last = answers[answers.length - 1];
  const describesASound = last.describesASound;
  return {
    words: last.words,
    tool: said.tool,
    when: last.when,
    sha16: said.sha16,
    describesASound,
    // The name agreed with the tools' owner (Dec 2, 2026, 3:49 PM MT): its cards read this field and never the words.
    describesNoSound: !describesASound,
    asks: answers.length,
    answers,
    mayBeAskedAgain: !describesASound && answers.length < 1 + DESCRIBED_MORE_ASKS,
    cardLine: describesASound ? `A tool said, and no one has heard it: "${last.words}"` : NO_DESCRIPTION_LINE,
  };
};
