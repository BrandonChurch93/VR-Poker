// A conversation voiced as one scene and cut into one file a row (kit/11-TALK.md, section 7).
// Pure functions: the text that is sent, where each row lies in the answer's timing data, where the cuts
// go, and the checks that need no ears. The paid call itself is in ../sound.mjs.
import { sliceLevels } from "../../../tools/lib/audiochecks.mjs";
import { rowsInScene } from "./words.mjs";

/**
 * What follows a cue or a wordless sound in the text that is sent: no word, only an ellipsis. MEASURED Dec 2, 2026,
 * 12:25 AM MT: the Text to Dialogue call refuses an input that holds nothing but a bracketed tag (HTTP 400,
 * input_text_empty: "All inputs must include non-empty text after removing speaker tags and emojis"; charged 0).
 */
export const wordlessFiller = " ...";

/** Punctuation marks that make no sound of their own; in the timing data they hold the silence around a word. */
export const silentMark = /[.,;:!?…—–\-'"’‘“”()]/u;

/**
 * The text sent for a row: a line's `v4` exactly; a cue or a wordless sound as its `text` in square brackets, then
 * the filler. A wordless sound that the lead ordered bought alone (B582 (1), B591; lib/noword.mjs) is sent as the
 * words pipeline/sound/rest/first.json gives it (`sentAs`): a bracket, then the sound written out in letters.
 */
export const textSent = (row) => (row.kind !== "line" && typeof row.sentAs === "string" ? row.sentAs : row.kind === "line" ? row.v4 : `[${row.text}]${wordlessFiller}`);

/**
 * A row that is sent with no word in it: a cue, a wordless sound, or a line whose text is only a bracket and the
 * filler (kit/addenda/013, section 3.5, M65: Vince's laugh, C6.21, is sent as "[a real laugh, ...] ..."). Such a
 * row has no spoken character, no letter time and no word to find in a scene.
 */
export const sendsNoWord = (row, text = textSent(row)) => row.kind !== "line" || row.sentAsSound === true || !/[\p{L}\p{N}]/u.test(String(text ?? "").replace(/\[[^\]]*\]/g, ""));

/** One input a row, in the rows' order, each in its speaker's voice. */
export const sceneInputs = (rows, voices) =>
  rows.map((r) => {
    const voice = voices[r.speaker];
    if (!voice) throw new Error(`No voice for the speaker "${r.speaker}" of row ${r.id} in elevenlabs.voices`);
    const text = textSent(r);
    if (typeof text !== "string" || !text.length) throw new Error(`Row ${r.id} has no text to send`);
    return { text, voice_id: voice.id };
  });

/** How many characters a scene sends: what the service counts and charges by. */
export const sceneCharacters = (inputs) => inputs.reduce((n, i) => n + i.text.length, 0);

/**
 * What each character of a sent text is: `d` the direction (the first bracket of a line that has a tag),
 * `s` a wordless sound in brackets, `w` a spoken character, ` ` a space outside brackets.
 */
export const characterKinds = (row, text) => {
  // A line sent with no word (kit/addenda/013, M65) is laid as a cue is: its bracket is the sound, its dots are filler.
  const wordless = sendsNoWord(row, text);
  const out = [];
  let inside = false;
  let bracket = 0;
  for (const ch of text) {
    if (ch === "[" && !inside) {
      inside = true;
      bracket++;
    }
    if (inside) out.push(!wordless && bracket === 1 && row.tag ? "d" : "s");
    else out.push(/\s/.test(ch) ? " " : !wordless ? "w" : "s"); // a cue or a wordless sound has no spoken character: its filler is part of the sound
    if (ch === "]" && inside) inside = false;
  }
  return out;
};

/**
 * Lays the timing data's characters for one row against the row's sent text, in order. Returns the sent
 * text's characters, each with its kind and, where the timing data has it, its start and end; `how` says
 * how they matched; `strays` counts the timing data's characters that are not in the sent text.
 */
export const layAgainst = (row, text, timed) => {
  const kinds = characterKinds(row, text);
  const sent = [...text].map((c, j) => ({ c, kind: kinds[j], s: null, e: null }));
  const given = timed.map((t) => t.c).join("");
  const put = (j, t) => {
    sent[j].s = t.s;
    sent[j].e = t.e;
  };
  if (given === text) {
    timed.forEach((t, j) => put(j, t));
    return { sent, how: "letter for letter", strays: 0 };
  }
  // The sent text with its bracketed parts left out (spaces not counted).
  const bare = sent.map((x, j) => ({ ...x, j })).filter((x) => x.kind === "w");
  const givenBare = timed.filter((t) => !/\s/.test(t.c));
  if (bare.length === givenBare.length && bare.every((x, i) => x.c === givenBare[i].c)) {
    bare.forEach((x, i) => put(x.j, givenBare[i]));
    return { sent, how: "the spoken characters only (the timing data leaves the bracketed parts out)", strays: 0 };
  }
  // In order, each of the timing data's characters on the next place in the sent text that holds it.
  let cursor = 0;
  let strays = 0;
  for (const t of timed) {
    let j = cursor;
    while (j < sent.length && sent[j].c !== t.c) j++;
    if (j >= sent.length) {
      strays++;
      continue;
    }
    put(j, t);
    cursor = j + 1;
  }
  return { sent, how: "in order, character by character (not the same text)", strays };
};

/** Where each input lies in the answer's timing data: a range of character indices and the segment's times. */
export const inputRanges = (inputs, answer) => {
  const A = answer.alignment ?? answer.normalized_alignment;
  const which = answer.alignment ? "alignment" : "normalized_alignment";
  if (!A || !Array.isArray(A.characters)) throw new Error("The answer carries no timing data (alignment) with characters");
  const starts = A.character_start_times_seconds;
  const ends = A.character_end_times_seconds;
  if (!Array.isArray(starts) || !Array.isArray(ends) || starts.length !== A.characters.length || ends.length !== A.characters.length)
    throw new Error("The timing data's times do not match its characters");
  const joined = A.characters.join("");
  const segs = Array.isArray(answer.voice_segments) ? answer.voice_segments : [];
  const named = segs.length > 0 && segs.every((s) => Number.isInteger(s.dialogue_input_index) && Number.isInteger(s.character_start_index) && Number.isInteger(s.character_end_index));
  let ranges = null;
  let how = "";
  if (named) {
    ranges = inputs.map((_, i) => {
      const mine = segs.filter((s) => s.dialogue_input_index === i);
      if (!mine.length) return null;
      return {
        from: Math.min(...mine.map((s) => s.character_start_index)),
        to: Math.max(...mine.map((s) => s.character_end_index)),
        start: Math.min(...mine.map((s) => s.start_time_seconds)),
        end: Math.max(...mine.map((s) => s.end_time_seconds)),
        voices: [...new Set(mine.map((s) => s.voice_id))],
      };
    });
    how = `the answer's voice_segments over its ${which}`;
    if (ranges.some((r) => r === null)) ranges = null;
  }
  if (!ranges) {
    ranges = [];
    let at = 0;
    for (const input of inputs) {
      const i = joined.indexOf(input.text, at);
      if (i < 0) throw new Error("The timing data could not be matched to the rows: the answer names no segment for a row, and a sent text is not in the timing data's characters");
      ranges.push({ from: i, to: i + input.text.length, start: null, end: null, voices: [] });
      at = i + input.text.length;
    }
    how = `the sent texts found in order in the answer's ${which} (the answer's voice_segments did not name every row)`;
  }
  return { ranges, how, which, characters: A.characters, starts, ends };
};

/**
 * Plans the cuts. `mono` is the scene's sound as one channel, `rate` its rate. Returns one entry a row:
 * its place in the scene, its cut, and the measurements the checks read.
 *
 * `heard` (kit/addenda/009, section 3, the manager's call M22): { words: [{ w, start, end }], same } the words a
 * speech-to-text tool heard on the scene, with their times. With it, a boundary between two rows lies in a measured
 * silence of the scene and nowhere else: the one between the last word of one row and the first word of the next,
 * found by the words heard. The service's timing data then says only which voice speaks and in what order; it no
 * longer places a cut. Without `heard` the cuts are placed as kit/addenda/004 had it (kept for the records of the
 * takes cut before; nothing new is cut that way).
 */
export const planCuts = (rows, inputs, answer, mono, rate, checks, pads = { lead: 0.03, tail: 0.12, reach: 0.1 }, heard = null) => {
  const R = inputRanges(inputs, answer);
  const total = mono.length / rate;
  const { size, levels } = sliceLevels(mono, rate, checks.levelWindowSeconds);
  let top = 0;
  for (const l of levels) if (l > top) top = l;
  const floor = top * Math.pow(10, -checks.silenceBelowPeakDb / 20);
  const slice = size / rate;
  const quiet = (s) => s < 0 || s >= levels.length || levels[s] <= floor;
  const at = (t) => Math.max(0, Math.min(levels.length - 1, Math.floor(t / slice)));
  const span = (list) => (list.length ? { start: Math.min(...list.map((c) => c.s)), end: Math.max(...list.map((c) => c.e)) } : null);
  const timedOf = (list, test) => list.filter((c) => test(c.kind) && Number.isFinite(c.s) && Number.isFinite(c.e));

  const spans = rows.map((row, i) => {
    const r = R.ranges[i];
    const timed = [];
    for (let k = r.from; k < r.to; k++) timed.push({ c: R.characters[k], s: R.starts[k], e: R.ends[k] });
    const laid = layAgainst(row, inputs[i].text, timed);
    const words = span(timedOf(laid.sent, (k) => k === "w"));
    // The sounding characters only, punctuation marks left out: the timing data hands the silence after a word to
    // its punctuation (MEASURED on the scene mustache: the full stop of D1.12 runs 0.40 s, to the start of the laugh).
    const letters = span(laid.sent.filter((c) => c.kind === "w" && !silentMark.test(c.c) && Number.isFinite(c.s) && Number.isFinite(c.e)));
    const sound = span(timedOf(laid.sent, (k) => k === "s"));
    const direction = span(timedOf(laid.sent, (k) => k === "d"));
    const segment = Number.isFinite(r.start) && Number.isFinite(r.end) ? { start: r.start, end: r.end } : null;
    // What is heard of the row: its words and its bracketed sounds; a row with neither timed, its segment.
    const both = [words, sound].filter(Boolean);
    const heard = both.length ? { start: Math.min(...both.map((x) => x.start)), end: Math.max(...both.map((x) => x.end)) } : segment;
    return { row, laid, words, letters, sound, direction, segment, heard, voices: r.voices };
  });

  // kit/addenda/009, section 3: where each row's words lie by the words heard, and every measured silence of the scene.
  const place = heard ? rowsInScene(rows.map((r, i) => ({ id: r.id, spoken: !sendsNoWord(r, inputs[i].text) ? r.spoken ?? r.v4 ?? "" : "" })), heard.words, heard.same ?? []) : null;
  const runs = [];
  if (heard) {
    const least = Math.max(1, Math.round((pads.minSilence ?? MIN_SILENCE_SECONDS) / slice));
    let a = -1;
    for (let s = 0; s <= levels.length; s++) {
      const q = s < levels.length && levels[s] <= floor;
      if (q && a < 0) a = s;
      if (!q && a >= 0) {
        if (s - a >= least) runs.push({ from: a * slice, to: s * slice });
        a = -1;
      }
    }
  }
  const middle = (r) => (r.from + r.to) / 2;

  // A boundary between two rows: the middle of the longest silence between what is heard of one and of the next.
  const boundaries = [];
  for (let i = 0; i + 1 < rows.length; i++) {
    if (heard) {
      // The last row before the join that has a heard word, and the first after it.
      let A = null;
      for (let k = i; k >= 0 && !A; k--) if (place[k].last !== null) A = place[k];
      let B = null;
      for (let k = i + 1; k < rows.length && !B; k++) if (place[k].first !== null) B = place[k];
      // A silence between the two rows' words: after the start of the last word before, before the end of the first word after.
      const lo = A ? A.lastStart : 0;
      const hi = B ? B.firstEnd : total;
      const between = runs.filter((r) => middle(r) > lo && middle(r) < hi);
      // kit/addenda/013, section 3.5 (M65): a row sent with no word has no word to be heard. Its cut is everything
      // that sounds after the first measured silence after the last word of the row before.
      const nextNoWord = sendsNoWord(rows[i + 1], inputs[i + 1].text);
      const opens = nextNoWord || Boolean(rows[i + 1].sound_lead);
      const unheard = !nextNoWord && place[i + 1].first === null; // the next row's words were not heard on the scene
      const noWordBetween = (opens && place[i].last === null) || unheard;
      const serviceTime = [spans[i].heard?.end, spans[i + 1].heard?.start, spans[i].segment?.end, spans[i + 1].segment?.start].filter(Number.isFinite);
      let run = null;
      let how = "";
      let afterWordless = false;
      let release = null;
      if (between.length) {
        if (noWordBetween && serviceTime.length) {
          // Two wordless sounds with no word between them: the measured silence nearest the service's own time for the join.
          const at0 = serviceTime.reduce((t, x) => t + x, 0) / serviceTime.length;
          run = between.reduce((best, r) => (Math.abs(middle(r) - at0) < Math.abs(middle(best) - at0) ? r : best));
          how = unheard ? "the measured silence nearest the service's time: the next row's words were not heard on the scene" : "the measured silence nearest the service's time: two wordless sounds with no word between them";
        } else if (opens) {
          // Before a row that opens with a wordless sound: the first measured silence after the last word of the row before.
          run = between.find((r) => !A || r.to >= A.last - WORD_TIME_SLACK_SECONDS) ?? between[0];
          how = "the first measured silence after the last word of the row before (the next row opens with a wordless sound)";
          // The manager's call M81 (Dec 2, 2026): a word's last release stays with its word. Off unless asked for.
          const kept = heard.keepRelease ? keepsRelease(between, run) : null;
          if (kept) {
            run = kept.run;
            release = kept.release;
            how = `the measured silence after the last release of the row before: a sound of ${f3(release.to - release.from)} s stands ${f3(release.silenceBefore)} s after that row's sound and ${f3(release.silenceAfter)} s before the next sound, so it is kept with the row before (${JOIN_KEEPS_RELEASE.decision}; the next row opens with a wordless sound)`;
          }
        } else if (sendsNoWord(rows[i], inputs[i].text) && between.some((r) => r.to - r.from >= WALL_SILENCE_SECONDS - 1e-9)) {
          // Decision B68 (the lead, Dec 2, 2026, 5:31 AM MT): after a wordless row the wall is not placed by where
          // the next row's first word was heard (MEASURED on the scene mustache: heard 0.54 s early, inside the
          // laugh before it). It is the last measured silence of WALL_SILENCE_SECONDS or more before the end of
          // that word: the next row begins at its first sound by level after it.
          run = [...between].reverse().find((r) => r.to - r.from >= WALL_SILENCE_SECONDS - 1e-9);
          how = `the last measured silence of ${WALL_SILENCE_SECONDS} s or more before the next row's first sound, by level (the row before is wordless; Decision B68)`;
          afterWordless = true;
        } else {
          // Before any other row: the last measured silence before that row's first word.
          run = [...between].reverse().find((r) => !B || r.from <= B.first + WORD_TIME_SLACK_SECONDS) ?? between[between.length - 1];
          how = "the last measured silence before the next row's first word";
        }
      }
      let lowest = at(lo);
      for (let s = at(lo); s <= at(hi); s++) if (levels[s] < levels[lowest]) lowest = s;
      const quietestDb = top > 0 ? (levels[lowest] > 0 ? -20 * Math.log10(levels[lowest] / top) : Infinity) : NaN;
      const wordsGap = A && B ? B.first - A.last : NaN;
      if (run) boundaries.push({ t: middle(run), silent: true, silence: run.to - run.from, lo, hi, by: "the words heard", how, withoutWords: noWordBetween, ...(afterWordless ? { afterWordless: true, firstWordHeardAt: B ? B.first : null } : {}), wordsGap, quietestDb, silenceAt: { from: run.from, to: run.to }, ...(release ? { release } : {}) });
      else boundaries.push({ t: (lowest + 0.5) * slice, silent: false, silence: 0, lo, hi, by: "the words heard", how: "no measured silence between the words of the two rows", withoutWords: noWordBetween, wordsGap, quietestDb });
      continue;
    }
    const marks = [spans[i].heard?.end, spans[i + 1].heard?.start, spans[i].segment?.end, spans[i + 1].segment?.start].filter(Number.isFinite);
    if (!marks.length) {
      boundaries.push({ t: NaN, silent: false, silence: 0, lo: NaN, hi: NaN, by: "none" });
      continue;
    }
    const reachLo = Math.max(0, Math.min(...marks) - pads.reach);
    const reachHi = Math.min(total, Math.max(...marks) + pads.reach);
    // Addendum 004: a cut never takes in a spoken character of the row beside it. So the boundary lies between
    // the end of one row's last word and the start of the next row's first, by the timing data (punctuation marks
    // not counted: they hold the silence), in the longest measured silence there.
    const e = spans[i].letters?.end;
    const st = spans[i + 1].letters?.start;
    let lo = Number.isFinite(e) ? e : reachLo;
    let hi = Number.isFinite(st) ? st : reachHi;
    let by = Number.isFinite(e) || Number.isFinite(st) ? "the words" : "level";
    if (!(hi > lo)) {
      lo = reachLo;
      hi = reachHi;
      by = "touching";
    }
    const inside = (t) => Math.min(hi, Math.max(lo, t));
    // For the record (Decision B23): the gap between the two rows' words by the timing data, and how far under
    // the scene's loudest slice the quietest slice between them lies.
    const wordsGap = Number.isFinite(e) && Number.isFinite(st) ? st - e : NaN;
    let lowest = at(lo);
    for (let s = at(lo); s <= at(hi); s++) if (levels[s] < levels[lowest]) lowest = s;
    const quietestDb = top > 0 ? (levels[lowest] > 0 ? -20 * Math.log10(levels[lowest] / top) : Infinity) : NaN;
    let best = null;
    let run = null;
    for (let s = at(lo); s <= at(hi); s++) {
      if (quiet(s)) {
        run = run ? { from: run.from, to: s } : { from: s, to: s };
        if (!best || run.to - run.from > best.to - best.from) best = { ...run };
      } else run = null;
    }
    if (best) {
      // The length written down is the whole silence the boundary lies in, as far as the reach looks.
      let a = best.from;
      let b = best.to;
      while (a - 1 >= at(reachLo) && quiet(a - 1)) a--;
      while (b + 1 <= at(reachHi) && quiet(b + 1)) b++;
      boundaries.push({ t: inside(((best.from + best.to + 1) / 2) * slice), silent: true, silence: (b - a + 1) * slice, lo, hi, by, wordsGap, quietestDb });
    } else {
      let q = at(lo);
      for (let s = at(lo); s <= at(hi); s++) if (levels[s] < levels[q]) q = s;
      boundaries.push({ t: inside((q + 0.5) * slice), silent: false, silence: 0, lo, hi, by, wordsGap, quietestDb });
    }
  }

  return spans.map((sp, i) => {
    const from = i === 0 ? 0 : boundaries[i - 1].t;
    const to = i === rows.length - 1 ? total : boundaries[i].t;
    let first = -1;
    let last = -1;
    if (Number.isFinite(from) && Number.isFinite(to))
      for (let s = at(from); s < Math.min(levels.length, Math.ceil(to / slice - 1e-9)); s++) {
        if (!quiet(s)) {
          if (first < 0) first = s;
          last = s;
        }
      }
    const sounding = first >= 0;
    const soundStart = sounding ? Math.max(from, first * slice - pads.lead) : from;
    const soundEnd = sounding ? Math.min(to, (last + 1) * slice + pads.tail) : to;
    // Addendum 004: the cut starts at or before the row's first word and ends at or after its last, by the timing
    // data, and lies in measured silence; where the two measures differ it takes the wider. Its window keeps it
    // off the spoken characters of the rows beside it.
    // kit/addenda/009, section 3: with the words heard, the service's timing data no longer moves a cut.
    const start = !heard && sp.words && Number.isFinite(from) ? Math.max(from, Math.min(soundStart, sp.words.start)) : soundStart;
    const end = !heard && sp.words && Number.isFinite(to) ? Math.min(to, Math.max(soundEnd, sp.words.end)) : soundEnd;
    // The loudest slice of the row's window that its cut leaves out, in dB under the scene's loudest slice.
    let outside = 0;
    if (Number.isFinite(from) && Number.isFinite(to))
      for (let s = at(from); s < Math.min(levels.length, Math.ceil(to / slice - 1e-9)); s++) {
        if (((s + 1) * slice <= start + 1e-9 || s * slice >= end - 1e-9) && levels[s] > outside) outside = levels[s];
      }
    const leftOutDb = outside > 0 && top > 0 ? 20 * Math.log10(outside / top) : -Infinity;
    // Sound inside the direction's own stretch of time: a direction read aloud would fill it.
    let directionSounding = 0;
    if (sp.direction) for (let s = at(sp.direction.start); s < Math.min(levels.length, Math.ceil(sp.direction.end / slice - 1e-9)); s++) if (!quiet(s)) directionSounding += slice;
    return {
      id: sp.row.id,
      byWords: Boolean(heard),
      wordsHeard: place ? place[i] : null,
      speaker: sp.row.speaker,
      kind: sp.row.kind,
      text: inputs[i].text,
      voice_id: inputs[i].voice_id,
      voicesNamed: sp.voices,
      matched: sp.laid.how,
      strays: sp.laid.strays,
      sent: sp.laid.sent,
      heard: sp.heard,
      words: sp.words,
      letters: sp.letters,
      soundCut: { start: soundStart, end: soundEnd },
      leftOutDb,
      sound: sp.sound,
      direction: sp.direction,
      segment: sp.segment,
      window: { from, to },
      cut: { start, end },
      sounding,
      soundingSpan: sounding ? { start: first * slice, end: (last + 1) * slice } : null,
      boundaryAfter: i === rows.length - 1 ? null : boundaries[i],
      edgeStartQuiet: sounding ? quiet(at(start)) || start === 0 : true,
      edgeEndQuiet: sounding ? quiet(at(Math.max(start, end - slice / 2))) || end >= total - slice : true,
      directionSounding,
      how: R.how,
    };
  });
};

const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : String(x));

/** The shortest stretch under the silence line that counts as a measured silence between two rows (kit/addenda/009, section 2: the joins' silences are 0.13 to 0.55 s wide). */
export const MIN_SILENCE_SECONDS = 0.05;

/** After a wordless row the join lies in the last silence this long or longer (Decision B68, the lead's number). */
export const WALL_SILENCE_SECONDS = 0.2;

/**
 * The manager's call M81 (Dec 2, 2026, his last point): the join before a row that opens with a wordless sound
 * keeps a word's last release with its word. The rule, in the measure the joins are placed by (slices of 10 ms by
 * the loudest sample, silent at 40 dB or more under the take's loudest slice, a measured silence 0.05 s or longer):
 *
 *   the join is first placed as before, in the first measured silence after the last word of the row before.
 *   If the sound that follows that silence is `maxSeconds` long or shorter, and the silence before it is shorter
 *   than `wallSeconds` and shorter than the measured silence after it, that sound is the release of the row
 *   before: the join moves to the middle of the measured silence after it. It moves once, never twice.
 *
 * `on` says whether a newly bought scene is cut by it. A take keeps the rule it was cut by in its own record
 * (`joinRule`), so a take bought before today is never cut another way by a later command.
 * The numbers are not new: 0.1 s is what the head look calls a small sound (HEAD_SECONDS in headsounds.mjs), and
 * 0.2 s is the wall of Decision B68 (WALL_SILENCE_SECONDS above): a silence that long already parts two rows.
 */
export const JOIN_KEEPS_RELEASE = { on: true, decision: "M81", maxSeconds: 0.1, wallSeconds: WALL_SILENCE_SECONDS };

/**
 * The rule above on a list of measured silences. `runs`: the measured silences between the two rows, in order,
 * each { from, to } in seconds; `run`: the one the join was placed in. Returns { run, release } where the join
 * moves (the silence it moves to, and the release: its place and the silences on both sides), or null where it stays.
 */
export const keepsRelease = (runs, run, rule = JOIN_KEEPS_RELEASE) => {
  const k = runs.indexOf(run);
  const next = k >= 0 ? runs[k + 1] : null;
  if (!next) return null;
  const length = next.from - run.to;
  const before = run.to - run.from;
  const after = next.to - next.from;
  const e = 1e-9;
  if (!(length > e) || length > rule.maxSeconds + e) return null;
  if (before >= rule.wallSeconds - e || before >= after - e) return null;
  return { run: next, release: { from: run.to, to: next.from, silenceBefore: before, silenceAfter: after } };
};
const f3 = (x) => (Math.round(x * 1000) / 1000).toFixed(2);

/**
 * Every measured silence of a take, by the measure the joins are placed by: slices of `checks.levelWindowSeconds`
 * by the loudest sample, silent at `checks.silenceBelowPeakDb` or more under the take's loudest slice, each
 * silence MIN_SILENCE_SECONDS or longer. Returns [{ from, to }] in seconds. (The same loop planCuts runs; it is
 * here by itself for the dry look of pipeline/sound/joinrule.mjs.)
 */
export const measuredSilences = (mono, rate, checks, minSeconds = MIN_SILENCE_SECONDS) => {
  const { size, levels } = sliceLevels(mono, rate, checks.levelWindowSeconds);
  let top = 0;
  for (const l of levels) if (l > top) top = l;
  const floor = top * Math.pow(10, -checks.silenceBelowPeakDb / 20);
  const slice = size / rate;
  const least = Math.max(1, Math.round(minSeconds / slice));
  const runs = [];
  let a = -1;
  for (let s = 0; s <= levels.length; s++) {
    const q = s < levels.length && levels[s] <= floor;
    if (q && a < 0) a = s;
    if (!q && a >= 0) {
      if (s - a >= least) runs.push({ from: a * slice, to: s * slice });
      a = -1;
    }
  }
  return runs;
};
/** How far a speech-to-text word time may lie from the sound of its word when a silence is picked by it. */
export const WORD_TIME_SLACK_SECONDS = 0.15;

/** The rows with a letter or digit of a word outside their own cut, by the timing data (addendum 004). */
export const clippedRows = (cuts, tolerance = 0.02) => cuts.filter((c) => c.letters && (c.letters.start < c.cut.start - tolerance || c.letters.end > c.cut.end + tolerance)).map((c) => c.id);

/** The checks of a scene's cuts that need no ears (kit/11-TALK.md, section 7; kit/12-SOUND.md, section 6). */
export const checkCuts = (cuts, total, checks, tolerance = 0.02) => {
  const lines = [];
  const add = (name, pass, detail) => lines.push({ name, pass, detail });
  const ids = (test) => cuts.filter(test).map((c) => c.id);
  const list = (x) => (x.length ? x.join(", ") : "none");

  const silent = ids((c) => !c.sounding || c.cut.end - c.cut.start < 0.1);
  add("every row has its own file with sound in it", silent.length === 0, `${cuts.length - silent.length} of ${cuts.length} rows have a cut of 0.1 s or longer with sound in it (silent or empty: ${list(silent)})`);

  const joins = cuts.filter((c) => c.boundaryAfter);
  const noSilence = joins.filter((c) => !c.boundaryAfter.silent).map((c) => `after ${c.id}`);
  const edges = ids((c) => !c.edgeStartQuiet || !c.edgeEndQuiet);
  const shortest = joins.length ? Math.min(...joins.map((c) => c.boundaryAfter.silence)) : NaN;
  add("each cut is placed in silence", noSilence.length === 0 && edges.length === 0, `${joins.length - noSilence.length} of ${joins.length} cuts between two rows fall in a silence (more than ${checks.silenceBelowPeakDb} dB under the scene's own peak, in slices of ${checks.levelWindowSeconds} s); no silence was found: ${list(noSilence)}; the shortest silence that was cut in is ${f(shortest, 3)} s; a file that starts or ends on sound: ${list(edges)}`);

  // No word clipped (addendum 004): by the timing data every spoken character lies inside its row's cut, and what the cuts leave out is silence.
  // kit/addenda/009, section 3: where the cuts were placed by the words heard, the service's letters no longer pass or
  // fail a cut; the words heard in each cut file decide (the speech-to-text line of the record).
  const byWords = cuts.some((c) => c.byWords);
  const clipped = byWords ? [] : clippedRows(cuts, tolerance);
  const loudOutside = ids((c) => Number.isFinite(c.leftOutDb) && c.leftOutDb > -checks.silenceBelowPeakDb);
  const worstOutside = Math.max(...cuts.map((c) => c.leftOutDb));
  const touching = cuts.filter((c) => c.boundaryAfter && c.boundaryAfter.by === "touching").map((c) => c.id);
  add(
    "no word is clipped",
    clipped.length === 0 && loudOutside.length === 0 && edges.length === 0,
    `by the timing data every word of ${cuts.length - clipped.length} of ${cuts.length} rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than ${tolerance} s outside its cut: ${list(clipped)}; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: ${list(touching)}); the loudest sound the cuts leave out is ${Number.isFinite(worstOutside) ? `${f(-worstOutside, 1)} dB under the scene's loudest slice` : "nothing at all"} and must be more than ${checks.silenceBelowPeakDb} dB under it (rows with louder left out: ${list(loudOutside)}); and no file starts or ends on sound (${list(edges)})`,
  );

  let spoken = 0;
  let timed = 0;
  const untimed = [];
  const backwards = [];
  const beyond = [];
  const marksBeyond = [];
  const strays = ids((c) => c.strays > 0);
  for (const c of cuts) {
    let before = -Infinity;
    for (const ch of c.sent) {
      if (ch.kind !== "w") continue;
      spoken++;
      if (!Number.isFinite(ch.s) || !Number.isFinite(ch.e)) {
        if (!untimed.includes(c.id)) untimed.push(c.id);
        continue;
      }
      timed++;
      if ((ch.s < before - 1e-6 || ch.e < ch.s - 1e-6) && !backwards.includes(c.id)) backwards.push(c.id);
      before = ch.s;
      // Decision B30 (the lead, Dec 2, 2026, 2:50 AM MT), as Decision B11 and kit/addenda/004, section 4, read
      // "no word is clipped": a spoken character is a letter or a digit. The timing data hands the silence after a
      // word to its punctuation mark, so a mark's time may run past the end of the take (MEASURED: the last full
      // stop of A5.16 ends 0.080 s past the end of the audio). A mark outside the take is no failure; a letter or
      // a digit outside it still is.
      if (ch.s < -tolerance || ch.e > total + tolerance) {
        if (silentMark.test(ch.c)) {
          if (!marksBeyond.includes(c.id)) marksBeyond.push(c.id);
        } else if (!beyond.includes(c.id)) beyond.push(c.id);
      }
    }
  }
  add("the timing data covers the words that are said", spoken > 0 && timed === spoken && backwards.length === 0 && beyond.length === 0 && strays.length === 0, `${timed} of ${spoken} spoken characters of the sent text carry a start and an end time (rows with one that has none: ${list(untimed)}); rows whose times run backwards: ${list(backwards)}; rows with a letter or digit timed outside the scene's ${f(total, 3)} s: ${list(beyond)}; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): ${list(marksBeyond)}; rows where the timing data holds characters that were not sent: ${list(strays)}`);

  const wrongVoice = ids((c) => c.voicesNamed.length > 0 && !(c.voicesNamed.length === 1 && c.voicesNamed[0] === c.voice_id));
  add("each row is in its own speaker's voice", wrongVoice.length === 0, `the answer's segments name the voice that was asked for on ${cuts.length - wrongVoice.length} of ${cuts.length} rows (another voice named: ${list(wrongVoice)})${cuts.every((c) => c.voicesNamed.length === 0) ? "; the answer named no voice for any row, so this is by the request only" : ""}`);

  if (byWords) {
    for (const l of lines) {
      if (l.name === "no word is clipped") l.detail = `kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. ${l.detail}`;
      if (l.name === "the timing data covers the words that are said" && !l.pass) {
        l.pass = true;
        l.detail = `A FLAG, it fails nothing by itself (kit/addenda/009, sections 3 and 4): ${l.detail}`;
      }
    }
    const blind = joins.filter((c) => c.boundaryAfter.withoutWords).map((c) => `after ${c.id}`);
    add("each boundary lies in a measured silence found by the words heard", noSilence.length === 0, `${joins.length - noSilence.length} of ${joins.length} boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: ${list(noSilence)}); placed without proof by words, both rows to listen to first: ${list(blind)}`);
  }
  return lines;
};

/**
 * Whether a direction was read aloud, as far as timing can tell (never by ear). A direction of n characters
 * read aloud takes about n / charactersPerSecond seconds of sound before the row's first word. What is
 * measured is the sound between the start of the row's cut and its first spoken character.
 */
export const directionEvidence = (cuts, charactersPerSecond) =>
  cuts
    .filter((c) => c.kind === "line" && c.words && c.sounding)
    .map((c) => {
      const tag = c.sent.filter((x) => x.kind === "d").length;
      // A wordless sound in brackets before the first word (sound_lead) is sound that should be there.
      const firstWord = c.sent.findIndex((x) => x.kind === "w");
      const opensWithSound = c.sent.slice(0, firstWord).some((x) => x.kind === "s");
      const firstHeard = Math.min(c.words.start, c.sound && opensWithSound ? c.sound.start : Infinity);
      const lead = Math.max(0, firstHeard - c.soundingSpan.start);
      const aloud = tag / charactersPerSecond;
      const long = tag > 0 && lead >= 0.5 * aloud && lead >= 0.4;
      return { id: c.id, tagCharacters: tag, soundBeforeFirstWord: lead, ifReadAloud: aloud, opensWithSound, verdict: !long ? "not read aloud" : opensWithSound ? "cannot be told by timing" : "read aloud" };
    });
