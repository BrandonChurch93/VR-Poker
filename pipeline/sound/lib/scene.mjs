// A conversation voiced as one scene and cut into one file a row (kit/11-TALK.md, section 7).
// Pure functions: the text that is sent, where each row lies in the answer's timing data, where the cuts
// go, and the checks that need no ears. The paid call itself is in ../sound.mjs.
import { sliceLevels } from "../../../tools/lib/audiochecks.mjs";

/** The text sent for a row: a line's `v4` exactly; a cue or a wordless sound as its `text` in square brackets. */
export const textSent = (row) => (row.kind === "line" ? row.v4 : `[${row.text}]`);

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
  const out = [];
  let inside = false;
  let bracket = 0;
  for (const ch of text) {
    if (ch === "[" && !inside) {
      inside = true;
      bracket++;
    }
    if (inside) out.push(row.kind === "line" && bracket === 1 && row.tag ? "d" : "s");
    else out.push(/\s/.test(ch) ? " " : "w");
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
 */
export const planCuts = (rows, inputs, answer, mono, rate, checks, pads = { lead: 0.03, tail: 0.12, reach: 0.1 }) => {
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
    const sound = span(timedOf(laid.sent, (k) => k === "s"));
    const direction = span(timedOf(laid.sent, (k) => k === "d"));
    const segment = Number.isFinite(r.start) && Number.isFinite(r.end) ? { start: r.start, end: r.end } : null;
    // What is heard of the row: its words and its bracketed sounds; a row with neither timed, its segment.
    const both = [words, sound].filter(Boolean);
    const heard = both.length ? { start: Math.min(...both.map((x) => x.start)), end: Math.max(...both.map((x) => x.end)) } : segment;
    return { row, laid, words, sound, direction, segment, heard, voices: r.voices };
  });

  // A boundary between two rows: the middle of the longest silence between what is heard of one and of the next.
  const boundaries = [];
  for (let i = 0; i + 1 < rows.length; i++) {
    const marks = [spans[i].heard?.end, spans[i + 1].heard?.start, spans[i].segment?.end, spans[i + 1].segment?.start].filter(Number.isFinite);
    if (!marks.length) {
      boundaries.push({ t: NaN, silent: false, silence: 0, lo: NaN, hi: NaN });
      continue;
    }
    const lo = Math.max(0, Math.min(...marks) - pads.reach);
    const hi = Math.min(total, Math.max(...marks) + pads.reach);
    let best = null;
    let run = null;
    for (let s = at(lo); s <= at(hi); s++) {
      if (quiet(s)) {
        run = run ? { from: run.from, to: s } : { from: s, to: s };
        if (!best || run.to - run.from > best.to - best.from) best = { ...run };
      } else run = null;
    }
    if (best) boundaries.push({ t: ((best.from + best.to + 1) / 2) * slice, silent: true, silence: (best.to - best.from + 1) * slice, lo, hi });
    else {
      let q = at(lo);
      for (let s = at(lo); s <= at(hi); s++) if (levels[s] < levels[q]) q = s;
      boundaries.push({ t: (q + 0.5) * slice, silent: false, silence: 0, lo, hi });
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
    const start = sounding ? Math.max(from, first * slice - pads.lead) : from;
    const end = sounding ? Math.min(to, (last + 1) * slice + pads.tail) : to;
    // Sound inside the direction's own stretch of time: a direction read aloud would fill it.
    let directionSounding = 0;
    if (sp.direction) for (let s = at(sp.direction.start); s < Math.min(levels.length, Math.ceil(sp.direction.end / slice - 1e-9)); s++) if (!quiet(s)) directionSounding += slice;
    return {
      id: sp.row.id,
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

  // No word clipped: every spoken character that carries a time lies inside its row's cut.
  const clipped = ids((c) => c.words && (c.words.start < c.cut.start - tolerance || c.words.end > c.cut.end + tolerance));
  add("no word is clipped", clipped.length === 0 && edges.length === 0, `by the timing data every spoken character of ${cuts.length - clipped.length} of ${cuts.length} rows lies inside the row's own cut (a word outside its cut: ${list(clipped)}), and no file starts or ends on sound (${list(edges)})`);

  let spoken = 0;
  let timed = 0;
  const untimed = [];
  const backwards = [];
  const beyond = [];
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
      if ((ch.s < -tolerance || ch.e > total + tolerance) && !beyond.includes(c.id)) beyond.push(c.id);
    }
  }
  add("the timing data covers the words that are said", spoken > 0 && timed === spoken && backwards.length === 0 && beyond.length === 0 && strays.length === 0, `${timed} of ${spoken} spoken characters of the sent text carry a start and an end time (rows with one that has none: ${list(untimed)}); rows whose times run backwards: ${list(backwards)}; rows with a time outside the scene's ${f(total, 3)} s: ${list(beyond)}; rows where the timing data holds characters that were not sent: ${list(strays)}`);

  const wrongVoice = ids((c) => c.voicesNamed.length > 0 && !(c.voicesNamed.length === 1 && c.voicesNamed[0] === c.voice_id));
  add("each row is in its own speaker's voice", wrongVoice.length === 0, `the answer's segments name the voice that was asked for on ${cuts.length - wrongVoice.length} of ${cuts.length} rows (another voice named: ${list(wrongVoice)})${cuts.every((c) => c.voicesNamed.length === 0) ? "; the answer named no voice for any row, so this is by the request only" : ""}`);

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
