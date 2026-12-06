// Vince's laugh, row C6.21, on Brandon's word of Dec 4, 2026 (kit/notes/brief-sound-ninth-owner.md, Job 1):
// "everything sounds great except for Vince's laugh. It literally sounds like this heh (pause) heh (pause) heh
// (pause) it doesn't actually sound like laughing". The brief opens up to four calls and 300 credits, three roads,
// and five pass marks read on the cut alone. Pure functions here; the calls are made by sound.mjs
// (`scene --piece peanut --note --laugh <n>`), each call's words written into pipeline/sound/laugh-roads.json and
// committed before it is made.
import { num } from "./ledger.mjs";
import { hearing } from "./words.mjs";
import { soundRuns, RUNS_BY, NOTE_MARKS, rms } from "../../../tools/lib/audiochecks.mjs";
import { voicedFrames } from "./pitch.mjs";

export const LAUGH9 = {
  reason: "Brandon's word on Vince's laugh, read Dec 4, 2026 (kit/notes/brief-sound-ninth-owner.md, Job 1)",
  maxCalls: 4,
  ceiling: 300,
  piece: "peanut",
  id: "peanut.note", // the ledger's row id of every call of two rows made for this laugh (kit/addenda/012)
  before: "C6.20",
  row: "C6.21",
  stem: (n) => `peanut.note.laugh${n}`,
  // The lead's mails B846 (1) and B874 (5), Dec 5, 2026: after Brandon faulted the shipped cut again, trial takes of
  // the row made ALONE (one input, no row before it), kept beside the others under audio/trials/laugh9/ for his ear.
  // A trial is never put in the game by this tool: its cut is written under `folder` and nowhere else. `ceiling` is
  // the lead's sum for the trials; `calls` are the call numbers that may be one. B884 (3), 10:08 AM MT: "D: YES at 12
  // credits, the string as you plan it, C6.21 alone, eleven_v4. No E. D is for Brandon's ear only and does not go
  // into the game": one trial, call 4, 12 credits.
  trials: {
    rule: "the lead's mails B846 (1), B874 (5) and B884 (3), Dec 5, 2026",
    calls: [4],
    ceiling: 12,
    folder: (n) => `audio/trials/laugh9/d-alone-call${n}`,
  },
};

/** Is the call a trial take made alone on the lead's word? Its number is one of the trials' and it says so itself. */
export const isLaughTrial = (call) => Boolean(call && call.trial === true && call.alone === true && LAUGH9.trials.calls.includes(call.n));
export const isLaughTrialRow = (r) => isLaugh9Row(r) && String(r.note ?? "").includes(LAUGH9.trials.rule);

/** The strings C6.21 was sent as before this job (the ledger's three rows on peanut.note and the scene's first take). Never sent again. */
export const SENT_BEFORE = [
  "[one short laugh, it escapes him] [chuckles] Heh.",
  "[laughing, caught off guard, quick] [laughs] Heh.",
  "[a real laugh, caught off guard, three beats] ...",
];

export const isLaugh9Row = (r) => String(r.note ?? "").includes(LAUGH9.reason);
/** Credits charged so far for this job: every closed row's charge; a row still open counts at its planned credits. */
export const laugh9Charged = (ledger) => ledger.filter(isLaugh9Row).reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);

/** The first words of a call's ledger note. They carry the words sent, so the ledger alone says what was sent. */
export const laughWhy = (call) =>
  isLaughTrial(call)
    ? `on the lead's word (${LAUGH9.trials.rule}), call ${call.n} for Vince's laugh, a trial take of the row made alone, kept beside the others for Brandon's ear and not put in the game, road ${call.road}: ${LAUGH9.reason}, ${LAUGH9.row} sent as "${call.v4}"${call.spelled && !call.cutAway ? `, the laugh written out in letters as "${call.spelled}", which is the row's sound and no word of the row` : ""}`
    : `on Brandon's word, call ${call.n} of ${LAUGH9.maxCalls} for Vince's laugh, road ${call.road}: ${LAUGH9.reason}, ${LAUGH9.row} sent as "${call.v4}"${call.cutAway ? `, its words "${call.cutAway}" to be cut away and never shipped` : ""}${call.spelled && !call.cutAway ? `, the laugh written out in letters as "${call.spelled}", which is the row's sound and no word of the row` : ""}`;

/** The row as it is sent for a call: the script's row with the call's words. The script's file is not touched. */
export const roadRow = (row, call) => {
  const tag = (/^\s*(\[[^\]]*\])/.exec(call.v4) ?? [])[1] ?? null;
  // A laugh written out in letters ("Hahaha") is the row's sound, not a word of the row: `sentAsSound` tells the
  // scene's cutter so (pipeline/sound/lib/scene.mjs, sendsNoWord), and the row is laid and cut as a wordless row is.
  return { ...row, v4: call.v4, spoken: call.cutAway ?? "", tag, sound_lead: row.sound_lead || "laughs", ...(call.spelled && !call.cutAway ? { sentAsSound: true } : {}) };
};

/**
 * Is a heard token a laugh written out? "ha", "haha", "hahahaha", "ahaha", "heh", "hehe", "hoho", "bahaha", "mwahaha".
 * The config's list (elevenlabs.checks.sameWords.wordless.syllables) names the short ones; a tool that hears a long
 * laugh writes it in one piece, with or without a vowel or a b in front, and that is laughing too. Set down before
 * call 2 of this job was made, not after a take was seen.
 */
export const isLaughToken = (w) => /^(?:ha|hah|heh|hee|ho|hoh)$|^(?:a|ah|b|ba|bw|bwa|mw|mwa)?(?:h[aeo]+h?){2,}$|^(?:a|ba|bwa|mwa)(?:ha)+h?$/i.test(String(w).replace(/[^\p{L}]/gu, ""));

const squash = (s) => String(s).toLowerCase().replace(/\s+/g, " ").trim();

/**
 * May the call be made? Four calls and 300 credits, whichever comes first; the calls in their order; no call
 * after a take that passed; no call while the take before is not measured; the same words never sent twice.
 */
export const laugh9Guard = (ledger, call, planned) => {
  const mine = ledger.filter((r) => r.row_id === LAUGH9.id && r.kind === "voice" && isLaugh9Row(r));
  const charged = laugh9Charged(ledger);
  const no = (why) => ({ ok: false, why, charged, sum: charged + (planned ?? 0), made: mine.length });
  if (!call || !Number.isInteger(call.n) || call.n < 1 || typeof call.v4 !== "string" || !call.v4.trim() || !call.why || !["a", "b", "c"].includes(call.road)) return no("the call has no number, no road (a, b or c), no words or no line of reason in pipeline/sound/laugh-roads.json.");
  if (call.cutAway && !call.v4.trim().endsWith(call.cutAway)) return no(`the words to cut away ("${call.cutAway}") are not the end of the words sent.`);
  if (call.spelled && !call.v4.includes(call.spelled)) return no(`the laugh written out ("${call.spelled}") is not in the words sent.`);
  if (call.spelled && !call.cutAway && !String(call.spelled).split(/\s+/).every(isLaughToken)) return no(`the laugh written out ("${call.spelled}") holds a word that is no laugh.`);
  if (!call.cutAway && !call.spelled && /[\p{L}\p{N}]/u.test(call.v4.replace(/\[[^\]]*\]/g, ""))) return no("the words sent hold letters outside the brackets that are named neither as words to cut away nor as a laugh written out.");
  const trial = isLaughTrial(call);
  if ((call.trial || call.alone) && !trial) return no(`a trial take made alone is call ${LAUGH9.trials.calls.join(" or ")} and says both \`trial\` and \`alone\` (${LAUGH9.trials.rule}).`);
  if (trial && call.cutAway) return no("a trial take made alone has no words to cut away.");
  if (trial && mine.length >= Math.max(...LAUGH9.trials.calls)) return no(`Vince's laugh has had its ${mine.length} calls, the trials among them. No further call is made; the lead is told.`);
  if (!trial && mine.length >= LAUGH9.maxCalls) return no(`Vince's laugh has had its ${LAUGH9.maxCalls} calls. No fifth call is made; the lead is told.`);
  if (call.n !== mine.length + 1) return no(`call ${call.n} is not the next: ${mine.length} of ${LAUGH9.maxCalls} calls are in the ledger, so the next is call ${mine.length + 1}.`);
  const said = (r) => (/check not passed/.test(r.note) || /checks passed/.test(r.note) ? (r.note.lastIndexOf("check not passed") > r.note.lastIndexOf("checks passed") ? "not passed" : "passed") : null);
  const waiting = mine.find((r) => /\bkept [^\s;]+\.wav/.test(r.note) && said(r) === null);
  if (waiting) return no("the take before is kept and not measured yet: scene --piece peanut --note --laugh <n> --measure comes first.");
  // A trial on the lead's word is made after a take passed (the take Brandon then faulted); its own sum stops it.
  if (!trial && mine.some((r) => said(r) === "passed")) return no("a take has passed all five marks: the job stops at the first take that passes.");
  if (trial) {
    const trials = mine.filter(isLaughTrialRow).reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);
    if (trials + planned > LAUGH9.trials.ceiling) return no(`${trials} credits are charged so far for the trial takes and this call is planned at ${planned}: the sum of ${trials + planned} would pass the ${LAUGH9.trials.ceiling} the lead gave for them (${LAUGH9.trials.rule}). The lead is told.`);
  }
  const before = [...SENT_BEFORE, ...mine.map((r) => (/sent as "([^"]*)"/.exec(r.note) ?? [])[1]).filter(Boolean)];
  if (before.some((s) => squash(s) === squash(call.v4))) return no(`the words "${call.v4}" were sent for this row before: the same words are never sent twice for the same item.`);
  if (!(Number.isFinite(planned) && planned > 0)) return no(`the planned cost is not a number above 0 (${planned}).`);
  if (charged + planned > LAUGH9.ceiling) return no(`${charged} credits are charged so far for Vince's laugh and this call is planned at ${planned}: the sum of ${charged + planned} would pass the ceiling of ${LAUGH9.ceiling}. The lead is told.`);
  return { ok: true, why: "", note: laughWhy(call), charged, sum: charged + planned, made: mine.length };
};

/** Each 10 ms slice's mean level, and the line under which a slice does not sound (25 dB under the loudest slice). */
const levelSlices = (mono, rate) => {
  const size = Math.max(1, Math.round(NOTE_MARKS.runSliceSeconds * rate));
  const n = Math.ceil(mono.length / size);
  const levels = new Float64Array(n);
  let top = 0;
  for (let s = 0; s < n; s++) {
    levels[s] = rms(mono, s * size, Math.min(mono.length, (s + 1) * size));
    if (levels[s] > top) top = levels[s];
  }
  return { size, sec: size / rate, levels, floor: top * Math.pow(10, -NOTE_MARKS.runWithinDb / 20) };
};

/**
 * Where the laugh ends in a cut that runs on into words that are cut away. `firstWord`: the earliest estimate of
 * the first word's start, in seconds of the cut. The end is the end of the last sound before that word: where a
 * measured silence (slices under the line, `silenceMin` s or longer) lies before the word and no further than `reach`
 * s before it, the cut ends `tail` s into that silence; where the laugh runs into the word with no such silence, the
 * cut ends at the quietest slice of the `reach` s before the word, with a fade of `fade` s. Pure.
 */
export const laughEnd = (mono, rate, firstWord, { reach = 0.25, silenceMin = 0.05, tail = 0.03, fade = 0.03 } = {}) => {
  const { sec, levels, floor } = levelSlices(mono, rate);
  const total = mono.length / rate;
  const T = Math.max(0, Math.min(total, firstWord));
  const last = Math.min(levels.length - 1, Math.floor(T / sec));
  // The silences that begin before the word: stretches of slices under the line.
  const silences = [];
  let start = -1;
  for (let s = 0; s <= levels.length; s++) {
    const quiet = s < levels.length && levels[s] < floor;
    if (quiet && start < 0) start = s;
    if (!quiet && start >= 0) {
      silences.push({ from: start * sec, to: Math.min(total, s * sec) });
      start = -1;
    }
  }
  const near = silences.filter((x) => x.to - x.from >= silenceMin - 1e-9 && x.from <= T + 1e-9 && x.to >= T - reach - 1e-9);
  if (near.length) {
    const x = near[near.length - 1];
    const end = Math.min(x.to, x.from + Math.min(tail, (x.to - x.from) / 2));
    return { end, fade: 0.005, inSilence: true, silence: x, how: `in the measured silence of ${(x.to - x.from).toFixed(2)} s (${x.from.toFixed(2)} to ${x.to.toFixed(2)} s) that lies before the first word` };
  }
  const lo = Math.max(0, Math.floor((T - reach) / sec));
  let best = Math.max(lo, Math.min(last, lo));
  for (let s = lo; s <= last; s++) if (levels[s] < levels[best]) best = s;
  const end = Math.min(total, (best + 1) * sec);
  const under = levels[best] > 0 && floor > 0 ? 20 * Math.log10(levels[best] / (floor * Math.pow(10, NOTE_MARKS.runWithinDb / 20))) : -Infinity;
  return { end, fade, inSilence: false, silence: null, how: `NO MEASURED SILENCE before the first word: at the quietest slice of the ${reach} s before it (${(best * sec).toFixed(2)} s, ${under.toFixed(1)} dB against the cut's loudest slice), with a fade of ${fade} s` };
};

/**
 * Mark 4: what speech-to-text hears in the laugh's cut. `hearings`: [{ model, text }]. Laugh syllables and nothing
 * pass. A word of the direction, of the row before or of the words cut away, heard by ANY hearing, misses the mark
 * (a piece of a word that must not ship is the worst miss, so one hearing is enough). Any other word heard by
 * EVERY hearing misses it; another word heard by one hearing alone is a flag and fails nothing (kit/addenda/009, 5).
 */
export const laughWords = (hearings, { direction = "", before = "", cutAway = "", same = [], syllables = [] } = {}) => {
  const each = hearings.map((h) => {
    const r = hearing({ spoken: "", heard: h.text ?? "", wordless: true, before, after: cutAway, direction, same, syllables });
    const beside = hearing({ spoken: "", heard: [before, cutAway, String(direction).replace(/[\[\]]/g, " ")].join(" "), same }).got;
    const words = r.got.filter((w) => !isLaughToken(w)); // what is left once laugh and breath syllables are taken out
    const named = words.filter((w) => beside.includes(w));
    return { model: h.model, heard: h.text ?? "", syllables: r.syllablesLeftOut, words, named, other: words.filter((w) => !beside.includes(w)) };
  });
  const named = each.filter((e) => e.named.length);
  const otherAll = each.length > 0 && each.every((e) => e.other.length);
  const flag = each.some((e) => e.other.length) && !otherAll;
  const pass = named.length === 0 && !otherAll;
  const say = each.map((e) => `${e.model} heard "${e.heard}"`).join("; ");
  const detail = `${say}. ${named.length ? `A word of the direction, of the row before or of the words cut away is heard (${named.map((e) => `${e.model}: ${e.named.join(" ")}`).join("; ")})` : otherAll ? `Every hearing hears a word that is no laugh syllable (${each.map((e) => `${e.model}: ${e.other.join(" ")}`).join("; ")})` : `No word of the direction, of the row before or of the words cut away is heard${flag ? `; one hearing alone hears another word (${each.filter((e) => e.other.length).map((e) => `${e.model}: ${e.other.join(" ")}`).join("; ")}), which fails nothing by itself and is named here` : "; only laugh syllables or nothing"}`}. STATED by a tool, not a hearing`;
  return { name: "laugh: no word heard", pass, flag, each, detail };
};

/** Mark 5 on the numbers of the cut as it would ship: peak and loudness by the rules every voice cut ships under. */
export const laughLevel = ({ truePeakDb, lufs, samplePeakDb, clipRuns, seconds }, { truePeakMaxDb, notSilentMinDb }) => {
  const gainDb = Number.isFinite(truePeakDb) && truePeakDb > truePeakMaxDb ? Math.floor((truePeakMaxDb - truePeakDb) * 10) / 10 : 0;
  const after = truePeakDb + gainDb;
  const faults = [];
  if (!(clipRuns === 0)) faults.push(`${clipRuns} runs of samples at full scale`);
  if (!(samplePeakDb >= notSilentMinDb)) faults.push(`its loudest sample is ${samplePeakDb.toFixed(1)} dB, under the not-silent line of ${notSilentMinDb} dB`);
  if (!(Number.isFinite(after) && after <= truePeakMaxDb + 1e-9)) faults.push(`its true peak cannot be held at ${truePeakMaxDb} dB`);
  if (!(Number.isFinite(lufs) && lufs > -70 && seconds >= 0.4)) faults.push("its loudness cannot be measured (the cut is under 0.4 s or under -70 LUFS)");
  return {
    name: "laugh: peak and loudness",
    pass: faults.length === 0,
    gainDb,
    detail: `true peak ${Number(truePeakDb).toFixed(1)} dB${gainDb ? `, turned down by ${-gainDb} dB to ship at or under ${truePeakMaxDb} dB (the rule of every voice cut: \`ship\` holds mix.truePeakMaxDb)` : `, at or under mix.truePeakMaxDb (${truePeakMaxDb} dB) as it is`}; loudness ${Number(lufs).toFixed(1)} LUFS, which the game brings to mix.voiceLufs by the list's number; loudest sample ${Number(samplePeakDb).toFixed(1)} dB; ${clipRuns} runs at full scale${faults.length ? `. MISSED: ${faults.join("; ")}` : ""}. The shipped files are measured again by \`ship\` and read back`,
  };
};

/** The runs of the cut, as the marks count them (for the reports: each take's readings side by side). */
export const laughRuns = (mono, rate) => soundRuns(mono, rate, NOTE_MARKS.runJoinSeconds, NOTE_MARKS.runWithinDb, RUNS_BY.level);

/**
 * The laugh's pulses, for a row that has no word to hang a mouth on (the lead's mail B511, Dec 5, 2026: "the timing
 * record of a row with no word carries the laugh's pulses, MEASURED from the cut (each pulse's start, peak and end in
 * seconds, and its level), under the name `pulses`").
 *
 * The measure: the cut in the marks' own slices (NOTE_MARKS.runSliceSeconds, 10 ms, each slice's RMS), evened over
 * `smooth` slices side by side so that one cycle of the voice's pitch is not read as a pulse. A slice sounds when it
 * is within NOTE_MARKS.runWithinDb (25 dB) of the loudest evened slice: the line the marks' runs are counted by. Inside
 * each unbroken stretch of sounding slices every local top is a pulse of its own only where the level between it and
 * the next top falls `dipDb` or more under the lower of the two; tops parted by less are one pulse (the smallest
 * dip is taken away first). A pulse runs from the lowest slice before its top to the lowest slice after it, or to the
 * stretch's edge. `smooth` (3 slices, 30 ms) and `dipDb` (6 dB, half the pressure) are this owner's numbers: the kit
 * has none for a pulse. Nobody has heard whether a pulse found this way is a "ha".
 *
 * Returns [{ start, peak, end, level, underLoudest }]: seconds from the start of the cut, rounded to 10 ms; `level`
 * is the top's evened RMS in dB against full scale, `underLoudest` the same against the loudest pulse of the cut. Pure.
 */
export const PULSES = { smoothSlices: 3, dipDb: 6 };
export const PULSES_BY = `slices of ${NOTE_MARKS.runSliceSeconds * 1000} ms by RMS, evened over ${PULSES.smoothSlices} slices; a slice sounds within ${NOTE_MARKS.runWithinDb} dB of the loudest; two tops are two pulses where the level between them falls ${PULSES.dipDb} dB or more under the lower top (pipeline/sound/lib/laugh.mjs, laughPulses)`;
export const laughPulses = (mono, rate, { smooth = PULSES.smoothSlices, dipDb = PULSES.dipDb } = {}) => {
  const { sec, levels } = levelSlices(mono, rate);
  const n = levels.length;
  const half = Math.floor(smooth / 2);
  const even = new Float64Array(n);
  let top = 0;
  for (let i = 0; i < n; i++) {
    let sum = 0;
    let count = 0;
    for (let j = Math.max(0, i - half); j <= Math.min(n - 1, i + half); j++) {
      sum += levels[j] * levels[j];
      count++;
    }
    even[i] = Math.sqrt(sum / count);
    if (even[i] > top) top = even[i];
  }
  if (!(top > 0)) return [];
  const dB = (x) => 20 * Math.log10(Math.max(x, 1e-12));
  const floor = top * Math.pow(10, -NOTE_MARKS.runWithinDb / 20);
  const total = mono.length / rate;
  const r2 = (x) => Math.round(x * 100) / 100;
  const out = [];
  let from = -1;
  for (let i = 0; i <= n; i++) {
    const sounds = i < n && even[i] >= floor;
    if (sounds && from < 0) from = i;
    if (sounds || from < 0) continue;
    const to = i; // the stretch is [from, to)
    // The tops and the lowest slice between each pair, in order.
    const tops = [];
    for (let k = from; k < to; k++) {
      const left = k === from ? -Infinity : even[k - 1];
      const right = k === to - 1 ? -Infinity : even[k + 1];
      if (even[k] > left && even[k] >= right) tops.push(k);
    }
    const lows = [];
    for (let t = 0; t + 1 < tops.length; t++) {
      let low = tops[t];
      for (let k = tops[t]; k <= tops[t + 1]; k++) if (even[k] < even[low]) low = k;
      lows.push(low);
    }
    // Take away the smallest dip until every dip left is `dipDb` or more under the lower of its two tops.
    for (;;) {
      let at = -1;
      let least = Infinity;
      for (let t = 0; t < lows.length; t++) {
        const dip = dB(Math.min(even[tops[t]], even[tops[t + 1]])) - dB(even[lows[t]]);
        if (dip < dipDb - 1e-9 && dip < least) {
          least = dip;
          at = t;
        }
      }
      if (at < 0) break;
      // The two tops become one: the higher stays. The lows on its far sides stay as they are.
      const gone = even[tops[at]] >= even[tops[at + 1]] ? at + 1 : at;
      tops.splice(gone, 1);
      lows.splice(at, 1);
      // The low now between the kept top and its new neighbour, on the side the lost top stood, is the lower of the
      // two lows that lay around the lost top: read it again from the slices.
      for (let t = Math.max(0, at - 1); t < Math.min(lows.length, at + 1); t++) {
        let low = tops[t];
        for (let k = tops[t]; k <= tops[t + 1]; k++) if (even[k] < even[low]) low = k;
        lows[t] = low;
      }
    }
    for (let t = 0; t < tops.length; t++) {
      const a = t === 0 ? from : lows[t - 1];
      const b = t === tops.length - 1 ? to : lows[t];
      out.push({ start: r2(a * sec), peak: r2(Math.min(total, (tops[t] + 0.5) * sec)), end: r2(Math.min(total, b * sec)), level: Math.round(dB(even[tops[t]]) * 10) / 10 });
    }
    from = -1;
  }
  const loudest = Math.max(...out.map((p) => p.level));
  return out.map((p) => ({ ...p, underLoudest: Math.round((loudest - p.level) * 10) / 10 }));
};

/**
 * THE LAUGH READ IN SYLLABLES: A DESCRIPTION, NOT A GATE (the lead's mails B874 (2) and B884 (1), Dec 5, 2026).
 * Read on the pulses above (this owner's numbers; no ear has ruled them), with tops nearer than `joinSeconds` joined
 * into one syllable (the LEAD's number, B874 (2)). The working range of B874 (3) is WITHDRAWN (B884 (1)): on these
 * numbers the take Brandon faulted (A) and a row he did not fault (Sal's F1.03) stand on the same side, and "a
 * measure that cannot part those two cannot rule on a laugh. Keep the reader and the table as a description. No file
 * goes into the game or stays out of it on that table, and neither 'first top' nor 'highest top' is chosen." So this
 * returns numbers only and no verdict. A joined syllable holds more than one top, so its step is given both from
 * its first top and from its highest. Quiet: the time between the highest tops of two syllables in which the level
 * is `quietDb` dB or more under the lower of the two, as a share of that time (this owner's number).
 */
export const LAUGH_SYLLABLES = { rule: "the lead's mails B874 (2) and B884 (1), Dec 5, 2026", joinSeconds: 0.16, firstSeconds: 2, quietDb: 12 };
export const laughSyllables = (mono, rate, bar = LAUGH_SYLLABLES) => {
  const r2 = (x) => Math.round(x * 100) / 100;
  const med = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return r2(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2); };
  const P = laughPulses(mono, rate);
  const size = Math.max(1, Math.round(NOTE_MARKS.runSliceSeconds * rate));
  const n = Math.floor(mono.length / size);
  const dB = (x) => 20 * Math.log10(Math.max(x, 1e-12));
  const E = Array.from({ length: n }, (_, i) => dB(rms(mono, i * size, (i + 1) * size)));
  const at = (t) => Math.min(Math.max(0, Math.round((t * rate) / size)), Math.max(0, n - 1));
  const S = [];
  for (const p of P) { const last = S[S.length - 1]; if (last && p.peak - last.tops[last.tops.length - 1] < bar.joinSeconds) last.tops.push(p.peak); else S.push({ tops: [p.peak] }); }
  for (const s of S) { s.first = s.tops[0]; s.high = s.tops.reduce((a, t) => (E[at(t)] > E[at(a)] ? t : a), s.tops[0]); }
  const read = (key) => {
    const t = S.map((s) => s[key]);
    const steps = t.slice(1).map((x, i) => r2(x - t[i]));
    const early = t.filter((x) => x - t[0] <= bar.firstSeconds);
    const earlySteps = early.slice(1).map((x, i) => r2(x - early[i]));
    const span = t.length ? Math.min(bar.firstSeconds, Math.max(mono.length / rate - t[0], 0.01)) : 0;
    return { steps, median: med(steps), least: steps.length ? Math.min(...steps) : null, most: steps.length ? Math.max(...steps) : null, inFirst: early.length, aSecondInFirst: span ? r2(early.length / span) : null, mostInFirst: earlySteps.length ? Math.max(...earlySteps) : null };
  };
  let quiet = 0;
  let span = 0;
  for (let i = 1; i < S.length; i++) {
    const a = at(S[i - 1].high);
    const b = at(S[i].high);
    const line = Math.min(E[a], E[b]) - bar.quietDb;
    for (let k = a; k <= b && k < n; k++) if (E[k] <= line) quiet++;
    span += b - a;
  }
  const quietShare = span ? Math.round((100 * quiet) / span) : null;
  return { pulses: P.length, syllables: S.length, topsInEach: S.map((s) => s.tops.length), byFirstTop: read("first"), byHighestTop: read("high"), quietShare, by: bar.rule, note: "MEASURED from the file; a description, not a gate: nothing here calls a sound a laugh or keeps a file in or out of the game." };
};

/**
 * THREE MORE ROWS OF THE DESCRIPTION (the lead's mail B884 (4), Dec 5, 2026): "three rows that might part A from
 * F1.03 ...: the pitch's fall from the first syllable's top to the last's, in semitones; the share of the time
 * between syllables that is voiced or breathed and not silent (the floor yours, and said); the steps' spread (most
 * over least). Numbers only; Brandon's ear rules." No verdict comes out of this and nothing is gated on it.
 *   pitch: a syllable's pitch is the median of the voiced frames (lib/pitch.mjs, its own numbers) within
 *          `pitchNearSeconds` of the syllable's highest top; the fall is from the first syllable that has a pitch to
 *          the last that has one, minus is down.
 *   between: the 10 ms slices between two neighbouring highest tops that lie `quietDb` or more under the lower top
 *          (the same slices as `quietShare`). A slice is SILENT at `silentDbUnderLoudest` dB or more under the file's
 *          loudest slice (THIS OWNER'S FLOOR, no ear has ruled it); VOICED when a voiced frame's middle falls in it
 *          or in a slice beside it; BREATHED when it sounds and is not voiced. Shares in 100 of those slices.
 *   spread: the longest step over the shortest, by first top and by highest top.
 */
export const LAUGH_SHAPE = { rule: "the lead's mail B884 (4), Dec 5, 2026", pitchNearSeconds: 0.05, silentDbUnderLoudest: 40 };
export const laughShape = (mono, rate, bar = LAUGH_SYLLABLES, shape = LAUGH_SHAPE) => {
  const r1 = (x) => Math.round(x * 10) / 10;
  const r2 = (x) => Math.round(x * 100) / 100;
  const med = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const P = laughPulses(mono, rate);
  const size = Math.max(1, Math.round(NOTE_MARKS.runSliceSeconds * rate));
  const n = Math.floor(mono.length / size);
  const dB = (x) => 20 * Math.log10(Math.max(x, 1e-12));
  const E = Array.from({ length: n }, (_, i) => dB(rms(mono, i * size, (i + 1) * size)));
  const at = (t) => Math.min(Math.max(0, Math.round((t * rate) / size)), Math.max(0, n - 1));
  const S = [];
  for (const p of P) { const last = S[S.length - 1]; if (last && p.peak - last.tops[last.tops.length - 1] < bar.joinSeconds) last.tops.push(p.peak); else S.push({ tops: [p.peak] }); }
  for (const s of S) { s.first = s.tops[0]; s.high = s.tops.reduce((a, t) => (E[at(t)] > E[at(a)] ? t : a), s.tops[0]); }
  const V = voicedFrames(mono, rate);
  const hz = S.map((s) => { const f = V.filter((v) => Math.abs(v.t - s.high) <= shape.pitchNearSeconds).map((v) => v.hz); return f.length ? med(f) : null; });
  const firstHz = hz.find((x) => x !== null) ?? null;
  const lastHz = [...hz].reverse().find((x) => x !== null) ?? null;
  const floor = (n ? Math.max(...E) : 0) - shape.silentDbUnderLoudest;
  const voicedSlice = new Set(V.map((v) => Math.round((v.t * rate) / size)));
  let slices = 0, voiced = 0, breathed = 0;
  for (let i = 1; i < S.length; i++) {
    const a = at(S[i - 1].high);
    const b = at(S[i].high);
    const line = Math.min(E[a], E[b]) - bar.quietDb;
    for (let k = a + 1; k < b; k++) if (E[k] <= line) {
      slices++;
      if (E[k] > floor) { if (voicedSlice.has(k) || voicedSlice.has(k - 1) || voicedSlice.has(k + 1)) voiced++; else breathed++; }
    }
  }
  const share = (x) => (slices ? Math.round((100 * x) / slices) : null);
  const spread = (key) => { const t = S.map((s) => s[key]); const st = t.slice(1).map((x, i) => x - t[i]); return st.length ? r2(Math.max(...st) / Math.min(...st)) : null; };
  return {
    syllables: S.length,
    pitched: hz.filter((x) => x !== null).length,
    hz: hz.map((x) => (x === null ? null : Math.round(x))),
    firstHz: firstHz === null ? null : Math.round(firstHz),
    lastHz: lastHz === null ? null : Math.round(lastHz),
    fallSemitones: firstHz && lastHz ? r1(12 * Math.log2(lastHz / firstHz)) : null,
    between: { seconds: r2((slices * size) / rate), voiced: share(voiced), breathed: share(breathed), silent: share(slices - voiced - breathed) },
    spread: { byFirstTop: spread("first"), byHighestTop: spread("high") },
    by: shape.rule,
    note: "MEASURED from the file; numbers only. The silence floor and the 12 dB line are this owner's; Brandon's ear rules.",
  };
};

/** The two fields a timing record of a laugh with no word carries: `pulses` and how they were measured. */
export const pulsesFields = (mono, rate) => ({
  pulses: laughPulses(mono, rate),
  pulsesBy: {
    how: PULSES_BY,
    times: "seconds from the start of this file, to 10 ms: where the pulse starts, where it is loudest (peak), where it ends",
    level: "the pulse's loudest evened slice, RMS, in dB against full scale, read on the cut before the ship's level (the shipped file is lower by the ship's gain, the same for every pulse); underLoudest is how far that is under the loudest pulse of this file, and holds at any gain",
    note: "MEASURED from the cut. The row has no word, so this is what a face can wear (the lead's mail B511, Dec 5, 2026). Whether each pulse is heard as a beat of the laugh is UNKNOWN: nobody has heard it.",
  },
});
