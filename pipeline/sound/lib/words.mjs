// The words heard in a voice take or a cut, against the row's own (kit/addenda/009, section 5; the manager's call M24).
// Pure: what a speech-to-text tool heard in; what that means out. The hearing itself is in ../hear.mjs. What a tool
// heard is a tool's word, never a claim about how a take sounds.

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** A whole number as the words it is said with (0 to 999,999). "A number may be heard as digits or as words." */
export const numberWords = (n) => {
  if (n < 20) return [ONES[n]];
  if (n < 100) return [TENS[Math.floor(n / 10)], ...(n % 10 ? [ONES[n % 10]] : [])];
  if (n < 1000) return [ONES[Math.floor(n / 100)], "hundred", ...(n % 100 ? numberWords(n % 100) : [])];
  return [...numberWords(Math.floor(n / 1000)), "thousand", ...(n % 1000 ? numberWords(n % 1000) : [])];
};

/** The words of a text as they are compared: bracketed parts left out, letters and digits only, case aside, numbers as words. */
export const wordsOf = (text, same = []) => {
  // A sum of money written with its sign is the number and the word said: "$3" is "three dollar" (and "three-dollar" the same).
  let t = String(text ?? "").replace(/\[[^\]]*\]/g, " ").toLowerCase().replace(/[’‘]/g, "'").replace(/\$(\d+)/g, "$1 dollar ");
  for (const s of same) t = t.split(String(s.said).toLowerCase()).join(` ${String(s.heard).toLowerCase()} `);
  const out = [];
  for (const raw of t.split(/[^a-z0-9']+/)) {
    const w = raw.replace(/'/g, "");
    if (!w) continue;
    if (/^\d+$/.test(w) && Number(w) < 1e6) out.push(...numberWords(Number(w)));
    else if (/^\d+(st|nd|rd|th|s)$/.test(w)) out.push(w);
    else out.push(w);
  }
  // "a hundred" and "one hundred" are the same number said.
  return out.map((w, i) => (w === "a" && (out[i + 1] === "hundred" || out[i + 1] === "thousand") ? "one" : w));
};

/** Lays two word lists against each other in order (the longest common run of matches). Returns the pairs matched. */
export const layWords = (want, got) => {
  const n = want.length;
  const m = got.length;
  const L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = want[i] === got[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const pairs = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (want[i] === got[j]) pairs.push([i++, j++]);
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return pairs;
};

/**
 * One hearing of one row. `spoken`: the row's own words; `heard`: the text the tool heard in the row's file.
 * `wordless`: the row asks for a wordless sound (its tag, sound_lead or sound_mid), so laugh and breath syllables are
 * not words. `before`, `after`: the spoken words of the rows beside it in a scene.
 * `pass` when the row's words are heard whole and in order and nothing else is heard.
 * What was wrong, for the rule of two hearings: `missing` (a word not heard), `twice` (a word of the row heard once
 * more than it has it), `neighbour` (a word of a row beside it), `other` (another word, in a word's place or added).
 */
export const hearing = ({ spoken, heard, wordless = false, before = "", after = "", direction = "", same = [], syllables = [] }) => {
  const want = wordsOf(spoken, same);
  let got = wordsOf(heard, same);
  const isSyllable = (w) => syllables.includes(w) || /^(ha|he|ho|hu)+h?$/.test(w) || /^h?m+$/.test(w);
  const left = [];
  if (wordless) {
    // A laugh or breath syllable is left out where it is heard beside the row's words, not where it stands in the
    // place of a word of the row that is not heard ("Ah, here we go." for "Oh, here we go." is another word in a
    // word's place). So, between two matched words (and at each edge), only the syllables beyond the row's own
    // unheard words there are left out.
    const p0 = layWords(want, got);
    const edges = [[-1, -1], ...p0, [want.length, got.length]];
    const drop = new Set();
    for (let k = 0; k + 1 < edges.length; k++) {
      const missingHere = edges[k + 1][0] - edges[k][0] - 1;
      const extras = [];
      for (let j = edges[k][1] + 1; j < edges[k + 1][1]; j++) extras.push(j);
      let surplus = extras.length - missingHere;
      for (const j of extras) if (surplus > 0 && isSyllable(got[j]) && !want.includes(got[j])) (drop.add(j), surplus--);
    }
    got = got.filter((w, j) => (drop.has(j) ? (left.push(w), false) : true));
  }
  // A row whose own words are only a laugh or a breath ("Heh."): the same kind of syllables heard is the row's sound;
  // how many of them is a measure of length, not a word said twice.
  if (want.length > 0 && want.every(isSyllable) && got.length > 0 && got.every(isSyllable)) return { pass: true, want, got, missing: [], twice: [], neighbour: [], other: [], syllablesLeftOut: left, laugh: got.length };
  const pairs = layWords(want, got);
  const wi = new Set(pairs.map((p) => p[0]));
  const gi = new Set(pairs.map((p) => p[1]));
  const missing = want.filter((_, i) => !wi.has(i));
  const extra = got.filter((_, j) => !gi.has(j));
  const count = (list, w) => list.filter((x) => x === w).length;
  const twice = [...new Set(extra.filter((w) => want.includes(w) && count(got, w) > count(want, w)))];
  const beside = new Set([...wordsOf(before, same), ...wordsOf(after, same), ...wordsOf(String(direction).replace(/[\[\]]/g, " "), same)].filter((w) => !want.includes(w)));
  // A word of a row beside it is held by the cut when it is heard at an edge of the file, added to the row's words.
  // A word heard at an edge in the place of a word of the row that is not heard there ("The signal" for "A signal")
  // is another word in a word's place, whatever the rows beside it say.
  const firstPair = pairs.length ? pairs[0] : [want.length, got.length];
  const lastPair = pairs.length ? pairs[pairs.length - 1] : [-1, -1];
  const lead = got.slice(0, firstPair[1]).slice(0, Math.max(0, firstPair[1] - firstPair[0]));
  const tailExtra = got.slice(lastPair[1] + 1);
  const tail = pairs.length ? tailExtra.slice(Math.min(tailExtra.length, want.length - 1 - lastPair[0])) : [];
  const edge = [...lead, ...tail];
  const neighbour = [...new Set(edge.filter((w) => !twice.includes(w) && beside.has(w)))];
  const other = extra.filter((w) => !twice.includes(w) && !neighbour.includes(w));
  return { pass: missing.length === 0 && extra.length === 0, want, got, missing, twice, neighbour, other, syllablesLeftOut: left };
};

/**
 * The rule of two hearings (kit/addenda/009, section 5). `first`, `second`: the results of `hearing` by the smaller
 * and the larger model; `second` is null where the first passed and no second hearing was needed.
 * - either hears the row's words: the row passes;
 * - both hear a word missing, a word said twice, or words of the direction or of another row: a fault of the take;
 * - both hear the same other word in a word's place: on a line voiced alone, that line's one remake; in a scene no
 *   remake, the row ships and is named to listen to first;
 * - anything else: not a failed take, no remake unattended, named to listen to first.
 * A voice take is never marked failed on one hearing alone.
 */
export const twoHearings = (first, second, { alone = false } = {}) => {
  if (first.pass) return { verdict: "passed", pass: true, fault: false, remake: false, listenFirst: false, by: "the first hearing" };
  if (!second) return { verdict: "not decided: one hearing alone fails nothing", pass: null, fault: false, remake: false, listenFirst: true, by: "one hearing" };
  if (second.pass) return { verdict: "passed", pass: true, fault: false, remake: false, listenFirst: false, by: "the second hearing" };
  const both = (k) => first[k].length > 0 && second[k].length > 0;
  const sameGot = first.got.join(" ") === second.got.join(" ");
  // A word missing: fewer other words heard than words not heard, so a word is gone and not only said another way.
  const gone = (h) => h.missing.length > h.other.length;
  const fault = both("twice") ? "a word said twice" : both("neighbour") ? "words of the direction or of another row" : gone(first) && gone(second) ? "a word missing" : null;
  if (fault) return { verdict: `a fault of the take: both hearings hear ${fault}`, pass: false, fault: true, remake: true, listenFirst: false, by: "both hearings" };
  if (sameGot && first.other.length > 0) return alone ? { verdict: "both hearings hear the same other word in a word's place, on a line voiced alone: the line's one remake", pass: false, fault: false, remake: true, listenFirst: true, by: "both hearings" } : { verdict: "both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended", pass: null, fault: false, remake: false, listenFirst: true, by: "both hearings" };
  return { verdict: "the two hearings differ from the row and from each other: not a failed take, no remake unattended", pass: null, fault: false, remake: false, listenFirst: true, by: "both hearings" };
};

/**
 * Where each row's words lie in a scene, by the words heard on the scene (kit/addenda/009, section 3). `rows`: each
 * { id, spoken } in order (a cue or a wordless sound has no spoken words); `words`: the scene's heard words, each
 * { w, start, end }. Returns one entry a row: { id, first, firstEnd, lastStart, last, heard, of }: the start and end of its first heard
 * word and of its last, or nulls where none of its words was heard; how many of its words were heard, of how many.
 */
export const rowsInScene = (rows, words, same = []) => {
  const want = [];
  rows.forEach((r, k) => wordsOf(r.spoken ?? "", same).forEach((w) => want.push({ w, k })));
  const got = [];
  words.forEach((x) => wordsOf(x.w, same).forEach((w) => got.push({ w, start: x.start, end: x.end })));
  const pairs = layWords(want.map((x) => x.w), got.map((x) => x.w));
  return rows.map((r, k) => {
    const mine = pairs.filter(([i]) => want[i].k === k).map(([, j]) => got[j]);
    const of = want.filter((x) => x.k === k).length;
    return { id: r.id, first: mine.length ? mine[0].start : null, firstEnd: mine.length ? mine[0].end : null, lastStart: mine.length ? mine[mine.length - 1].start : null, last: mine.length ? mine[mine.length - 1].end : null, heard: mine.length, of };
  });
};

/**
 * The same-words list and the wordless syllables (kit/addenda/009, section 5; Decision B39): they live in
 * config/showcase.json under elevenlabs.checks.sameWords. Returns { same, wordless }.
 */
export const readSameWords = (config) => {
  const k = config?.elevenlabs?.checks?.sameWords;
  if (!k || !Array.isArray(k.same) || !k.wordless || !Array.isArray(k.wordless.syllables)) throw new Error("config/showcase.json has no elevenlabs.checks.sameWords with `same` and `wordless.syllables` (Decision B39).");
  return { same: k.same, wordless: k.wordless };
};
