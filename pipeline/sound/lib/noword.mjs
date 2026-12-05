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

export const NOWORD9 = {
  rule: "the lead's mails B582 (1) and B591, Dec 5, 2026",
  file: "pipeline/sound/rest/first.json",
  // "separate bursts with pauses like the old one": two bursts or more with a silence between them of this length or
  // longer. The number is the kit's (kit/addenda/013, section 3.5: "no silence of 0.3 s or more between the cut's
  // first and its last sound"); that it is the measure of "like the old one" is the sound owner's reading. The old
  // cut's silences are 0.54, 0.56 and 0.66 s; versions A, B and C hold none over 0.20 s.
  pauseSeconds: NOTE_MARKS.laugh.silenceMaxSeconds,
  check: "a row with no word is not separate bursts with pauses between them, as Vince's old cut was (B591)",
};

const r2 = (x) => Math.round(x * 100) / 100;

/**
 * The bursts of a cut, counted as the kit's laugh marks count runs (tools/lib/audiochecks.mjs: slices of 10 ms by
 * each slice's mean level, within 25 dB of the loudest slice, dips under 0.15 s joined). Returns { count, lengths,
 * gaps, widest, apart }: `apart` is true where two bursts or more stand with a silence of `pauseSeconds` or longer
 * between them.
 */
export const burstsOf = (mono, rate) => {
  const runs = soundRuns(mono, rate, NOTE_MARKS.runJoinSeconds, NOTE_MARKS.runWithinDb, RUNS_BY.level);
  const lengths = runs.map((r) => r2(r.end - r.start));
  const gaps = runs.slice(1).map((r, i) => r2(r.start - runs[i].end));
  const widest = gaps.reduce((t, g) => Math.max(t, g), 0);
  return { count: runs.length, lengths, gaps, widest, apart: runs.length > 1 && widest >= NOWORD9.pauseSeconds - 1e-9 };
};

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
export const burstsLine = (b, seconds) => ({
  name: NOWORD9.check,
  pass: !b.apart,
  detail: `MEASURED on the cut (${Number(seconds).toFixed(3)} s): ${burstsWords(b)}. ${b.apart ? `It reads as separate bursts with pauses, as Vince's old cut does: a silence of ${f2(b.widest)} s between two bursts, at or over ${NOWORD9.pauseSeconds} s. Not kept without a second take` : `No silence of ${NOWORD9.pauseSeconds} s or more between two bursts`}. Beside it, the same measure: ${BURSTS_BESIDE.map((x) => `${x.name} (${f2(x.seconds)} s) ${burstsWords(x)}`).join("; ")}. Counted in slices of 10 ms within ${NOTE_MARKS.runWithinDb} dB of the loudest slice, ${RUNS_BY.level}, dips under ${NOTE_MARKS.runJoinSeconds} s joined (${NOWORD9.rule}). UNKNOWN how it sounds`,
});

/** A token written outside the brackets of a row with no word: a laugh written out, or a breath syllable; never a word. */
export const isNoWord = (w, syllables = []) => {
  const t = String(w).toLowerCase().replace(/[^\p{L}]/gu, "");
  return t.length > 0 && (isLaughToken(t) || syllables.includes(t) || /^(ha|he|ho|hu)+h?$/.test(t) || /^h?m+$/.test(t));
};

/**
 * What is wrong with the list of rows that go first, against the script. Each: { id, man, sentAs, spelled }.
 * A row must be a wordless sound of the script (kind `sound`) of that man; its words open with a bracket; what
 * stands outside the brackets is `spelled`, token for token, and every token is a laugh written out or a breath
 * syllable (or nothing: the filler " ..."). No string is sent twice. Returns the faults; none means it may be read.
 */
export const firstFaults = (first, lines, syllables = []) => {
  const byId = new Map(lines.map((l) => [l.id, l]));
  const faults = [];
  const seen = new Set();
  for (const r of first) {
    const row = byId.get(r.id);
    if (!row) faults.push(`${r.id} is no row of the script`);
    else if (row.kind !== "sound") faults.push(`${r.id} is a ${row.kind}, not a wordless sound`);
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

/** The script's rows with the words each first row is sent as (`sentAs`, read by `textSent`). The script's file is not touched. */
export const withFirst = (lines, first) => {
  const by = new Map(first.map((r) => [r.id, r]));
  return lines.map((l) => (by.has(l.id) ? { ...l, sentAs: by.get(l.id).sentAs } : l));
};
