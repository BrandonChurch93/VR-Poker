// The head of a voice row's cut, trimmed: a sound before the row's first word that the script does not write.
//
// The lead's mails B2689 (3), Dec 7, 2026, 11:23 AM MT ("The sound before C11.13's first word ...: read it once at no
// credits (its peak and length) and say whether it is breath or a click; a click is trimmed, a breath stays.") and
// B2699 (1), 11:32 AM MT ("first read the row's line in the script. If the script writes a sound before the first
// word (a tut, a click of the tongue, a laugh, a cough), the bursts are the performance and stay; nothing is trimmed.
// If it writes none, trim as you plan: test first, its own commit after group 3's, the untrimmed cut kept in source,
// word times moved by the same length. ... I do not rule what it is by ear; I cannot hear it.").
//
// MEASURED on C11.13's cut as it shipped until then (audio/voice/cuts/C11.13.wav, sha256 c8b29700755d46ad..., Dec 7,
// 2026, 11:30 AM MT): before the silence that ends at the first word stand four bursts, at 0.046 to 0.084, 0.106 to
// 0.146, 0.158 to 0.210 and 0.232 to 0.272 s, with peaks 5.9, 2.5, 3.8 and 7.5 dB under full scale (the file's peak:
// 1.5 dB under). The script writes `sound_lead: ""` for the row. What the bursts are, by ear: UNKNOWN.
//
// How it is done, at no credits. The row is cut, heard and timed on its untrimmed cut exactly as before; that cut and
// its record are kept (HEAD_TRIM.rows[id].untrimmed). The cut that ships is the same samples from the trim on, with
// the cut's own fade at its new start, and every time of its record is the untrimmed cut's time less the trim's
// length. No word is heard again to be timed, and no word moves against the sound.
import { TIMING, soundOfSamples } from "./retime.mjs";

const r3 = (x) => Math.round(x * 1000) / 1000;
const EPS = 1e-9;

export const HEAD_TRIM = Object.freeze({
  rule: "the lead's mails B2689 (3), Dec 7, 2026, 11:23 AM MT, and B2699 (1), 11:32 AM MT: the script writes no sound before the row's first word, so the sound before it is trimmed; the untrimmed cut is kept and every time is moved by the trim's length",
  // The cut's own lead before a row's first sound (lib/scene.mjs, planCuts: `pads.lead`), and its own fade (sound.mjs, measureScene).
  leadSeconds: 0.03,
  fadeSeconds: 0.005,
  unknown: "what the trimmed sound is, by ear: UNKNOWN",
  rows: Object.freeze({
    "C11.13": Object.freeze({ untrimmed: "audio/voice/source/untrimmed/C11.13", sha16: "c8b29700755d46ad" }),
  }),
});

/** The table's entry for a row the lead named, or null. */
export const headTrimRow = (id) => HEAD_TRIM.rows[id] ?? null;

/**
 * Where the head of a cut is trimmed, MEASURED on its samples: the cut's own lead before the row's first word as it
 * was placed. It is trimmed only when a sound stands before that word and the file is silent (by the timing check's
 * own silence line) from the trim to the word. Returns { ok, seconds, before: { from, to, peakDbUnderFilePeak },
 * silence: { from, to } } or { ok: false, why }.
 */
export const headTrimSeconds = (samples, rate, wordTimes, n = TIMING) => {
  if (!wordTimes?.length) return { ok: false, why: "the row has no placed word" };
  const first = wordTimes[0].start;
  const seconds = r3(first - HEAD_TRIM.leadSeconds);
  const sound = soundOfSamples(samples, rate, n);
  const before = sound.runs.filter(([a]) => a < first - EPS && a < seconds - EPS);
  if (seconds <= EPS || !before.length) return { ok: false, why: `no sound before the first word (it starts at ${first} s; the file's first sound is at ${sound.from} s): nothing to trim` };
  const inside = sound.runs.filter(([a, b]) => b > seconds + EPS && a < first - EPS);
  if (inside.length) return { ok: false, why: `the file is not silent from the trim (${seconds} s) to the first word (${first} s): it sounds at ${inside.map(([a, b]) => `${a} to ${b} s`).join(", ")}` };
  const from = before[0][0];
  const to = before[before.length - 1][1];
  let top = 0;
  for (let i = 0; i < samples.length; i++) top = Math.max(top, Math.abs(samples[i]));
  let peak = 0;
  for (let i = Math.round(from * rate); i < Math.min(samples.length, Math.round(to * rate)); i++) peak = Math.max(peak, Math.abs(samples[i]));
  return { ok: true, seconds, before: { from, to, peakDbUnderFilePeak: peak > 0 ? Math.round(-200 * Math.log10(peak / top)) / 10 : null }, silence: { from: to, to: r3(first) } };
};

// The fields of a cut's `timing` this tool knows: those with a time are moved below, the others hold none.
const TIMING_KEYS = new Set(["passed", "state", "by", "why", "rule", "toleranceSeconds", "tool", "secondWay", "cut", "sound", "firstWordAfterSound", "movedBy", "headTrim"]);

/**
 * A cut's record moved to the trimmed cut: every time less `seconds`, none under 0. `at` is MEASURED on the trimmed
 * file: { sound: { from, to }, sha16, untrimmed: { wav, json, sha16 }, before }. A record that holds a time this
 * tool does not move is refused (it throws): nothing ships half moved.
 */
export const moveCut = (cut, seconds, at) => {
  for (const key of Object.keys(cut.timing ?? {})) if (!TIMING_KEYS.has(key)) throw new Error(`The head of ${cut.id} is not trimmed: its timing holds "${key}", which pipeline/sound/lib/headtrim.mjs does not move.`);
  const mv = (x) => r3(Math.max(0, x - seconds));
  const chars = (list) => list.map((c) => ({ ...c, start: mv(c.start), end: mv(c.end) }));
  const wordTimes = (cut.wordTimes ?? []).map((w) => ({ ...w, start: mv(w.start), end: mv(w.end) }));
  const { headTrim: _was, ...timing } = cut.timing ?? {};
  const side = (x) => (x ? { ...x, ...(Number.isFinite(x.timing) ? { timing: mv(x.timing) } : {}), ...(Number.isFinite(x.tool) ? { tool: mv(x.tool) } : {}) } : x);
  return {
    ...cut,
    ...(cut.scene ? { scene: { ...cut.scene, start: r3(cut.scene.start + seconds) } } : {}),
    seconds: r3(cut.seconds - seconds),
    ...(cut.characters ? { characters: chars(cut.characters) } : {}),
    ...(cut.charactersAsCame ? { charactersAsCame: chars(cut.charactersAsCame) } : {}),
    wordTimes,
    timing: {
      ...timing,
      cut: at.sha16,
      sound: { from: at.sound.from, to: at.sound.to },
      firstWordAfterSound: wordTimes.length ? r3(wordTimes[0].start - at.sound.from) : null,
      ...(timing.movedBy ? { movedBy: { ...timing.movedBy, start: side(timing.movedBy.start), end: side(timing.movedBy.end) } } : {}),
      headTrim: {
        seconds,
        rule: HEAD_TRIM.rule,
        untrimmed: { ...at.untrimmed },
        before: { ...at.before },
        unknown: HEAD_TRIM.unknown,
        note: "the head of the cut was trimmed by `seconds`. The row was heard and timed on its untrimmed cut (`untrimmed`, kept); every time of this record is that cut's time less `seconds`. The times written inside `why` and `secondWay` are the untrimmed cut's. `before`: where the untrimmed cut sounded before the silence that ends at the first word, and how far under the file's peak its loudest sample lay (MEASURED).",
      },
    },
  };
};

/** The forced aligner's answer for the untrimmed cut, moved the same way (read by the proofs and the join by level). */
export const moveAligned = (aligned, seconds) => {
  if (!aligned) return aligned;
  const mv = (x) => r3(Math.max(0, x - seconds));
  return { ...aligned, ...(Number.isFinite(aligned.seconds) ? { seconds: r3(aligned.seconds - seconds) } : {}), words: (aligned.words ?? []).map((w) => ({ ...w, start: mv(w.start), end: mv(w.end), ...(w.letters ? { letters: w.letters.map((l) => ({ ...l, start: mv(l.start), end: mv(l.end) })) } : {}) })) };
};
