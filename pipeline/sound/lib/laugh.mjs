// Vince's laugh, row C6.21, on Brandon's word of Dec 4, 2026 (kit/notes/brief-sound-ninth-owner.md, Job 1):
// "everything sounds great except for Vince's laugh. It literally sounds like this heh (pause) heh (pause) heh
// (pause) it doesn't actually sound like laughing". The brief opens up to four calls and 300 credits, three roads,
// and five pass marks read on the cut alone. Pure functions here; the calls are made by sound.mjs
// (`scene --piece peanut --note --laugh <n>`), each call's words written into pipeline/sound/laugh-roads.json and
// committed before it is made.
import { num } from "./ledger.mjs";
import { hearing } from "./words.mjs";
import { soundRuns, RUNS_BY, NOTE_MARKS, rms } from "../../../tools/lib/audiochecks.mjs";

export const LAUGH9 = {
  reason: "Brandon's word on Vince's laugh, read Dec 4, 2026 (kit/notes/brief-sound-ninth-owner.md, Job 1)",
  maxCalls: 4,
  ceiling: 300,
  piece: "peanut",
  id: "peanut.note", // the ledger's row id of every call of two rows made for this laugh (kit/addenda/012)
  before: "C6.20",
  row: "C6.21",
  stem: (n) => `peanut.note.laugh${n}`,
};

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
  `on Brandon's word, call ${call.n} of ${LAUGH9.maxCalls} for Vince's laugh, road ${call.road}: ${LAUGH9.reason}, ${LAUGH9.row} sent as "${call.v4}"${call.cutAway ? `, its words "${call.cutAway}" to be cut away and never shipped` : ""}${call.spelled && !call.cutAway ? `, the laugh written out in letters as "${call.spelled}", which is the row's sound and no word of the row` : ""}`;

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
  if (mine.length >= LAUGH9.maxCalls) return no(`Vince's laugh has had its ${LAUGH9.maxCalls} calls. No fifth call is made; the lead is told.`);
  if (call.n !== mine.length + 1) return no(`call ${call.n} is not the next: ${mine.length} of ${LAUGH9.maxCalls} calls are in the ledger, so the next is call ${mine.length + 1}.`);
  const said = (r) => (/check not passed/.test(r.note) || /checks passed/.test(r.note) ? (r.note.lastIndexOf("check not passed") > r.note.lastIndexOf("checks passed") ? "not passed" : "passed") : null);
  const waiting = mine.find((r) => /\bkept [^\s;]+\.wav/.test(r.note) && said(r) === null);
  if (waiting) return no("the take before is kept and not measured yet: scene --piece peanut --note --laugh <n> --measure comes first.");
  if (mine.some((r) => said(r) === "passed")) return no("a take has passed all five marks: the job stops at the first take that passes.");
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
