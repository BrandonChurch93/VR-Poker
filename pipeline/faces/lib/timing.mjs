// When each word of a row is said. Three sources (FORMAT.md, section 2, `timing.from`):
//   service: the voice service's letter times as they came, in the timing file beside the sound.
//            kit/addenda/009, section 4: these are not true to the sound on many rows. A score made
//            on them is not final.
//   checked: the word times the sound's owner adds to the manifest once they passed the check.
//   silent:  no voice: the letters spread over the line's silent length.
const isLetter = (c) => /[\p{L}\p{N}]/u.test(c);

/** Word times from the service's letters. Returns { words: [{start,end}], warnings }. */
export function fromServiceLetters(words, spoken, characters, seconds) {
  const warnings = [];
  const letters = characters.filter((c) => isLetter(c.c));
  const want = [...spoken].filter(isLetter);
  const sameLetters = letters.length === want.length && letters.every((c, i) => c.c.toLowerCase() === want[i].toLowerCase());
  if (!sameLetters) warnings.push(`the timing file's letters (${letters.length}) are not the row's spoken letters (${want.length}); the words were spread evenly between the first and last timed letter`);
  const out = [];
  let used = 0; // letters of `spoken` before this word
  let cursor = 0;
  for (const w of words) {
    // count the letters of spoken text up to the word's start and inside it
    while (cursor < w.at) { if (isLetter(spoken[cursor])) used++; cursor++; }
    let inside = 0;
    for (let i = w.at; i < w.end; i++) if (isLetter(spoken[i])) inside++;
    let start, end;
    if (sameLetters) { start = letters[used].start; end = letters[used + inside - 1].end; }
    else {
      const a = letters.length ? letters[0].start : 0, b = letters.length ? letters[letters.length - 1].end : seconds;
      start = a + ((b - a) * used) / Math.max(1, want.length); end = a + ((b - a) * (used + inside)) / Math.max(1, want.length);
    }
    out.push({ start, end });
  }
  return { words: clampToFile(out, seconds, warnings), warnings };
}

/** Word times when there is no voice: every character of the text takes an equal share of the silent length. */
export function fromSilentLetters(words, spoken, charactersPerSecond, minimumSeconds) {
  const seconds = Math.max(minimumSeconds, spoken.length / charactersPerSecond);
  // The words start a little after the line does and end a little before it ends, so the mouth
  // rests on its first and last frame. A short line keeps its letters at the config's rate and rests after.
  const lead = 0.08, tail = 0.25;
  const per = Math.min(1 / charactersPerSecond, (seconds - lead - tail) / Math.max(1, spoken.length));
  return { seconds: Math.round(seconds * 1000) / 1000, words: clampToFile(words.map((w) => ({ start: lead + w.at * per, end: lead + w.end * per })), seconds, []) };
}

/** Word times handed over as they are (the checked timing of the manifest). */
export function fromCheckedWords(words, checked, seconds) {
  const warnings = [];
  if (checked.length !== words.length) throw new Error(`the checked timing has ${checked.length} words, the row has ${words.length}`);
  return { words: clampToFile(checked.map((c) => ({ start: c.start, end: c.end })), seconds, warnings), warnings };
}

/** Give a word at least `each` seconds a sound, taken from the quiet after it and never from the next word. */
export function roomForSounds(times, words, seconds, each = 0.05) {
  return times.map((t, i) => {
    const need = each * (words[i].sounds.length + (words[i].repeats || 0));
    const limit = i + 1 < times.length ? times[i + 1].start : seconds - 0.08;
    return t.end - t.start >= need ? t : { start: t.start, end: Math.max(t.end, Math.min(limit, t.start + need)) };
  });
}

// A word timed outside the file is pulled inside it and the record says by how much. The mouth
// must be at rest on the last frame, so the last word ends a little before the file does.
function clampToFile(words, seconds, warnings) {
  const tail = 0.12;
  let worst = 0;
  const out = words.map((w) => {
    const start = Math.min(Math.max(0, w.start), Math.max(0, seconds - tail - 0.04));
    const end = Math.min(Math.max(start + 0.04, w.end), seconds - tail + 0.04);
    worst = Math.max(worst, Math.abs(start - w.start), Math.abs(end - w.end));
    return { start, end: Math.max(end, start + 0.03) };
  });
  // keep the words in order and not on top of each other
  for (let i = 1; i < out.length; i++) if (out[i].start < out[i - 1].end) { const mid = Math.min(out[i].start, out[i - 1].end); out[i - 1].end = Math.max(out[i - 1].start + 0.02, mid); out[i].start = out[i - 1].end; out[i].end = Math.max(out[i].end, out[i].start + 0.02); }
  if (worst > 0.02) warnings.push(`a word was timed outside the file or its resting tail and was pulled in by up to ${worst.toFixed(3)} s`);
  return out;
}
