// Makes one row's performance: every layer of kit/14-FACES.md, section 5, added together and kept
// inside the face's range, then written as FORMAT.md says. Nothing here reads a clock or a random
// number: the same input gives the same file.
import { soundSpans, mouthFromSounds, easeInPlace } from "./letters.mjs";
import { fromServiceLetters, fromSilentLetters, fromCheckedWords, roomForSounds } from "./timing.mjs";
import { picksFor, closuresKeptAfterStepping, encodeCurve, FORMAT_VERSION } from "./format.mjs";
import { loudness, relativeLoudness } from "./wav.mjs";

/** The version of these rules. It goes up when the bake writes something else for the same input. */
export const RULES = 3;

const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const bump = (f, peak, rise, fall) => (f <= peak ? smooth((f - (peak - rise)) / Math.max(1, rise)) : smooth((peak + fall - f) / Math.max(1, fall)));
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const OPEN_VOWELS = ["viseme_aa", "viseme_E", "viseme_I", "viseme_O", "viseme_U"];
const SMALL_WORDS = new Set("a an the of to and in on at it is i'm i you he she we they for but or so as be was are that this with my your his its me him".split(" "));
const isMouthShape = (n) => n.startsWith("viseme_") || n.startsWith("jaw") || n.startsWith("mouth") || n === "tongueOut";
const isLowerFace = (n) => isMouthShape(n) || n.startsWith("cheek") || n.startsWith("nose");

/** A man's sheet faces with the shapes a preset may never set taken out. */
function cleanPresets(presets, banned) {
  const out = {};
  for (const [name, face] of Object.entries(presets)) { out[name] = {}; for (const [k, v] of Object.entries(face)) if (!banned.has(k) && v !== 0) out[name][k] = v; }
  return out;
}

/** The face of a mood at full strength: a mix of the sheet faces, plus shapes of the 52. */
export function moodFace(moods, presets, name) {
  const mood = moods.moods[name];
  if (!mood) throw new Error(`no mood named ${name} in moods.json`);
  const neutral = presets.neutral || {};
  let left = 1;
  const out = {};
  for (const [p, share] of Object.entries(mood.from)) {
    if (!presets[p]) throw new Error(`mood ${name} mixes the sheet face "${p}", which the man does not have`);
    left -= share;
    for (const [k, v] of Object.entries(presets[p])) out[k] = (out[k] || 0) + share * v;
  }
  for (const [k, v] of Object.entries(neutral)) out[k] = (out[k] || 0) + left * v;
  for (const [k, v] of Object.entries(mood.add)) out[k] = (out[k] || 0) + v;
  for (const k of Object.keys(out)) out[k] = clamp01(out[k]);
  return out;
}

/** Which wordless sound a text names ("a short laugh through the nose"), and how big. */
export function wordlessKind(wordless, text) {
  const has = (w) => new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(text || "");
  const kind = wordless.kinds.find((k) => k.words.some(has)) || wordless.fallback;
  const size = (wordless.sizes.find((s) => s.words.some(has)) || { size: wordless.defaultSize }).size;
  return { kind, size };
}

/** The pulses of a sound: the peaks of its loudness between two frames. */
function pulsesOf(loud, from, to) {
  const s = Float64Array.from(loud);
  easeInPlace(s, 2);
  const out = [];
  for (let f = Math.max(1, from); f <= Math.min(s.length - 2, to); f++) {
    if (s[f] < 0.2 || s[f] < s[f - 1] || s[f] <= s[f + 1]) continue;
    const prev = out[out.length - 1];
    if (prev && f - prev.frame < 7) { if (s[f] > prev.level) { prev.frame = f; prev.level = s[f]; } continue; }
    out.push({ frame: f, level: s[f] });
  }
  return out;
}

/**
 * Make a row's file. `inp`:
 *   row      the row of script/lines.json
 *   config   config/showcase.json
 *   data     { table, moods, style, wordless, rowMood: [[mood, strength, startShare]], presets }
 *   words    the row's words with their sounds (lib/words.mjs `pronounce`)
 *   voice    null, or { samples, rate, seconds, characters, wordTimes, timing, timingFile, timingSha, soundSha }
 *   route    letters | model | hybrid
 *   model    for model and hybrid: { hz, names, frames: [[52 numbers], ...] }
 * Returns { file, record }.
 */
export function perform(inp) {
  const { row, config, data, words, voice = null, route = "letters", model = null } = inp;
  const hz = config.faces.bakeHz, per = hz / config.faces.stepHz;
  if (!Number.isInteger(per)) throw new Error(`faces.bakeHz ${hz} is not a whole number of steps of faces.stepHz ${config.faces.stepHz}`);
  const man = row.speaker;
  const shapes = config.faces.shapes;
  const extras = (shapes.extras && shapes.extras[man]) || [];
  const allNames = [...shapes.arkit, ...shapes.visemes, ...extras];
  const known = new Set(allNames);
  const style = data.style.men[man];
  if (!style) throw new Error(`row ${row.id}: no style for ${man} in style.json`);
  const warnings = [];
  const wordless = words.length === 0;
  const silent = !voice;

  // 1. how long, and when each word is said
  let seconds, times = null, timing, lead = 0;
  if (voice) {
    seconds = voice.seconds;
    const passed = !!(voice.timing && voice.timing.passed === true);
    if (wordless) timing = { from: "pulses", checked: false, field: null, file: voice.timingFile, sha: voice.timingSha };
    else {
      let t;
      // checked timing: the word times that passed the check, as the manifest gives them
      if (passed && voice.wordTimes && voice.wordTimes.length === words.length) t = fromCheckedWords(words, voice.wordTimes, seconds);
      else {
        if (passed) warnings.push(`the checked timing has ${voice.wordTimes ? voice.wordTimes.length : 0} words, the row has ${words.length}; the timing file's letters were used`);
        t = fromServiceLetters(words, row.spoken, voice.characters || [], seconds);
      }
      // the tool that times the words can end a word early (a word of two sounds in 0.02 s): a word
      // takes the room its sounds need from the quiet after it, never from the next word
      t.words = roomForSounds(t.words, words, seconds);
      lead = data.style.mouthLead.seconds;
      times = t.words; warnings.push(...t.warnings);
      timing = { from: passed ? "checked" : "service", checked: passed, field: passed ? `items.${row.id}.timing.passed` : null, file: voice.timingFile, sha: voice.timingSha };
    }
  } else {
    if (wordless) seconds = config.talk.silentMinimumSeconds;
    else { const t = fromSilentLetters(words, row.spoken, config.talk.silentCharactersPerSecond, config.talk.silentMinimumSeconds); seconds = t.seconds; times = t.words; }
    timing = { from: "silent", checked: false, field: null, file: null, sha: null };
  }
  const frames = Math.round(seconds * hz) + 1, last = frames - 1;
  const frameOf = (t) => Math.max(0, Math.min(last, Math.round(t * hz)));

  // 2. the mouth from the words
  const spans = wordless ? [] : soundSpans(words, times, data.table);
  // 3 (first half). loudness of the sound, needed here to hold a word to the end of its sound
  const heard = voice ? relativeLoudness(loudness(voice, hz, frames)) : null;
  let held = 0, led = 0;
  if (heard && !wordless) {
    // The tool marks the heart of a word, not its first and last sound (MEASURED, style.json
    // mouthLead.note). So beside a quiet the mouth does not wait for the tool: the first sound of
    // a word after a quiet starts `lead` seconds early, and the last sound of a word before a
    // quiet is held to where the sound stops. A closure or a lip-to-teeth sound is not held on.
    const quiet = data.style.mouthLead.quietSeconds;
    for (let i = 0; i < spans.length; i++) {
      const s = spans[i], before = spans[i - 1], next = spans[i + 1];
      if (lead > 0 && (!before || (before.word !== s.word && times[s.word].start - times[before.word].end >= quiet))) {
        const from = Math.max(before ? before.end + 0.03 : 0, s.start - lead);
        if (from < s.start) { s.start = from; led++; }
      }
      if (next && next.word === s.word) continue; // not the last sound of its word
      if (s.closed || s.teeth || data.style.mouthLead.holdToTheSound === false) continue;
      if (next && times[next.word].start - times[s.word].end < quiet) continue; // no quiet after this word
      const limit = next ? times[next.word].start - lead - 0.03 : seconds - 0.12;
      let f = frameOf(s.end);
      const stop = frameOf(limit);
      while (f < stop && heard[f] > 0) f++;
      const until = Math.min(limit, f / hz);
      if (until > s.end + 1 / hz) { s.end = until; held++; }
    }
  }
  const mouth = mouthFromSounds(spans, { hz, frames, per, shapes: shapes.visemes });
  const { closed, teeth, talk } = mouth;
  if (mouth.dropped) warnings.push(`${mouth.dropped} lip-to-teeth hold(s) had no room beside a closure and were left out`);
  // the first and last frames of a file are a resting mouth: everything the line adds fades in and out
  const edge = new Float64Array(frames).fill(1);
  edge[0] = 0; if (frames > 2) edge[1] = 0.5;
  for (let d = 0; d < 4 && last - d >= 0; d++) edge[last - d] = Math.min(edge[last - d], d / 4);
  for (let f = 0; f < frames; f++) talk[f] *= edge[f];

  // 3. loudness: of the sound, or for a silent row a stand-in from the open sounds
  let loud;
  if (voice) loud = heard;
  else { loud = new Float64Array(frames); for (let f = 0; f < frames; f++) { let v = 0; for (const n of OPEN_VOWELS) v += mouth.weights.get(n)[f]; loud[f] = Math.min(1, v) * 0.8; } }

  // every layer adds into `add`; the rest face and the mood stand in `base`
  const add = new Map(), base = new Map();
  const curve = (map, name) => { if (!known.has(name)) throw new Error(`row ${row.id}: the shape ${name} is not in faces.shapes for ${man}`); let c = map.get(name); if (!c) { c = new Float64Array(frames); map.set(name, c); } return c; };

  const usesModel = (route === "model" || route === "hybrid") && !wordless;
  if (usesModel) {
    if (!model) throw new Error(`row ${row.id}: the ${route} route needs the model's curves; run "npm run faces -- model --row ${row.id}" first`);
    // the model's lower-face curves, from its own rate to the bake's, by straight blend
    model.names.forEach((name, i) => {
      if (!known.has(name) || !(isLowerFace(name) || name.startsWith("brow"))) return;
      const c = curve(add, name);
      for (let f = 0; f < frames; f++) { const x = (f / hz) * model.hz, a = Math.min(model.frames.length - 1, Math.floor(x)), b = Math.min(model.frames.length - 1, a + 1); c[f] = clamp01(model.frames[a][i] * (1 - (x - a)) + model.frames[b][i] * (x - a)); }
    });
    if (route === "hybrid") { const pp = curve(add, "viseme_PP"), ff = curve(add, "viseme_FF"); for (let f = 0; f < frames; f++) { pp[f] = closed[f]; ff[f] = teeth[f]; } }
  } else if (!wordless) {
    const follow = data.style.followTheSound;
    for (const [name, w] of mouth.weights) {
      const c = curve(add, name), open = OPEN_VOWELS.includes(name), held = name === "viseme_PP" || name === "viseme_FF";
      for (let f = 0; f < frames; f++) {
        const heldNow = held && (name === "viseme_PP" ? closed[f] : teeth[f]) > 0;
        const share = !voice || heldNow ? 1 : open ? follow.openQuiet + (1 - follow.openQuiet) * loud[f] : follow.otherQuiet + (1 - follow.otherQuiet) * Math.min(1, loud[f] / follow.otherFullAt);
        c[f] = Math.max(w[f] * share, heldNow ? w[f] : 0);
      }
    }
    // the jaw follows the loudness of the voice (kit/14, section 5)
    const jaw = curve(add, "jawOpen");
    // it fills in where the speech shapes open the mouth little, and adds nothing on top of a full
    // open vowel, so the mouth never opens past the head's widest speech shape
    for (let f = 0; f < frames; f++) { let open = 0; for (const n of OPEN_VOWELS) open += add.get(n)[f]; jaw[f] += style.jawFromLoudness * loud[f] * (voice ? 1 : talk[f]) * Math.max(0, 1 - open); }
  }

  // 4. the rest face and the mood
  const banned = new Set([...data.moods.neverFromAPreset, ...extras]);
  const presets = cleanPresets(data.presets, banned);
  const neutral = presets.neutral || {};
  const moodSpans = data.rowMood.map(([name, strength, share]) => ({ name, strength, frame: wordless || share === 0 ? 0 : frameOf(times[Math.min(words.length - 1, Math.round(share * words.length))].start) }));
  if (!moodSpans.length || moodSpans[0].frame !== 0) throw new Error(`row ${row.id}: its mood in row_moods.json must start at 0`);
  const faces = moodSpans.map((m) => { const full = moodFace(data.moods, presets, m.name), face = {}; for (const k of new Set([...Object.keys(full), ...Object.keys(neutral)])) face[k] = (neutral[k] || 0) + m.strength * ((full[k] || 0) - (neutral[k] || 0)); return face; });
  const blend = Math.round(0.4 * hz);
  const pressers = new Set(data.style.whileTalking.pressers), keep = data.style.whileTalking.keep;
  for (const name of new Set(faces.flatMap((f) => Object.keys(f)))) {
    const c = curve(base, name);
    for (let f = 0; f < frames; f++) {
      let v = faces[0][name] || 0;
      for (let i = 1; i < faces.length; i++) v += ((faces[i][name] || 0) - (faces[i - 1][name] || 0)) * smooth((f - (moodSpans[i].frame - blend / 2)) / blend);
      c[f] = v * (pressers.has(name) ? 1 - (1 - keep) * talk[f] : 1);
    }
  }
  // the man's own shape (Sal's cigar) holds through the line
  const own = { ...Object.fromEntries(Object.entries(data.presets.neutral || {}).filter(([k]) => extras.includes(k))), ...Object.fromEntries(Object.entries(style.own || {}).filter(([k]) => extras.includes(k))) };
  for (const [name, v] of Object.entries(own)) curve(base, name).fill(v);
  const browWay = (f) => { let way = data.moods.moods[moodSpans[0].name].brow; for (const m of moodSpans) if (m.frame <= f) way = data.moods.moods[m.name].brow; return way; };

  // 5. laughs and other wordless sounds, from the pulses of the sound
  const marks = mouth.marks.slice(), accents = [], looks = [], pulseNotes = [];
  const stretches = [];
  let midNotBaked = false;
  // A line whose timing record carries no word (kit/addenda/013, section 3.5) is the sound its `sound_lead` and its
  // direction name, not its caption ("Heh." names no sound): the laugh is sought and worn over the whole cut.
  if (wordless) stretches.push({ from: 1, to: last - 1, text: inp.noWord && row.spoken ? [row.sound_lead, row.tag || row.how].filter(Boolean).join(" ") : row.text || row.tag || "" });
  else if (voice) {
    if (row.sound_lead) stretches.push({ from: 1, to: frameOf(times[0].start - 0.05), text: row.sound_lead });
    // A LAUGH INSIDE A LINE (`sound_mid`: after so many words the voice laughs): where the voice laughs the face
    // laughs. The stretch is the quiet between that word and the next, as the voice's own timing gives it, and the
    // pulses are sought in the sound there. Only a sound that wears a sheet face (a laugh) is taken: the other
    // sounds inside a line (a sigh, a scoff) stay as they were. A silent row has no sound to seek in and its
    // made-up length leaves no room between two words (its length is the talk's, `talk.silentCharactersPerSecond`),
    // so it gets none, and the record says so.
    for (const mid of row.sound_mid || []) {
      const { kind } = wordlessKind(data.wordless, mid.tag || "");
      if (!kind.sheet) continue;
      const k = mid.after_words;
      if (!(k >= 1 && k < times.length)) { warnings.push(`the sound inside the line ("${mid.tag}") stands after word ${k} of ${times.length}: not between two words, not baked`); continue; }
      const from = frameOf(times[k - 1].end + 0.03), to = frameOf(times[k].start - 0.03);
      if (to - from < 4) { warnings.push(`the sound inside the line ("${mid.tag}") has ${Math.max(0, to - from)} frames between word ${k} and the next: no room, not baked`); continue; }
      stretches.push({ from, to, text: mid.tag });
    }
  } else if ((row.sound_mid || []).some((mid) => wordlessKind(data.wordless, mid.tag || "").kind.sheet)) midNotBaked = true;
  for (const st of stretches) {
    const { kind, size } = wordlessKind(data.wordless, st.text);
    let pulses;
    if (voice) pulses = pulsesOf(loud, st.from, st.to);
    else { pulses = []; const n = kind.silentPulses, a = Math.round(0.2 * hz), b = last - Math.round(0.45 * hz); for (let i = 0; i < n; i++) pulses.push({ frame: Math.round(n === 1 ? a + 4 : a + ((b - a) * i) / (n - 1)), level: 1 - 0.15 * i }); }
    pulseNotes.push({ sound: kind.kind, size, from: st.from, to: st.to, pulses: pulses.length });
    if (!pulses.length) { warnings.push(`no pulse was found in the wordless stretch "${st.text}" (frames ${st.from} to ${st.to})`); continue; }
    const top = Math.max(...pulses.map((p) => p.level));
    const first = Math.max(1, pulses[0].frame - 6), end = Math.min(last - 1, pulses[pulses.length - 1].frame + 14);
    const worn = new Float64Array(frames), beat = new Float64Array(frames);
    for (let f = 0; f < frames; f++) {
      worn[f] = smooth((f - first) / 9) * smooth((end - f) / 15) * edge[f];
      for (const p of pulses) beat[f] = Math.max(beat[f], (p.level / top) * bump(f, p.frame, 3, 7));
      beat[f] *= edge[f];
    }
    // BY THE SHEET (a man whose sheet faces are his own head script's, and a kind that says `bySheet`): the
    // sheet face is reached WHOLE at the peak of the biggest pulse of a laugh of size 1. A pulse shape the
    // sheet names takes its height from the sheet and not from `pulse`: the jaw, which no mood may take from
    // a sheet face (`neverFromAPreset`), is read from the sheet here as the height of a pulse and of nothing
    // else; the others (the cheeks) are carried by the sheet's own share below, so they stop at the sheet's number.
    const bySheet = kind.sheet && kind.bySheet && data.ownSheet ? kind.bySheet : null;
    const rawSheet = bySheet ? data.presets[kind.sheet] || {} : {};
    for (const [name, v] of Object.entries(kind.pulse)) {
      // In a row WITH words the cheeks keep the pulse's own number on top of the sheet's share, as before the laugh went
      // by the sheet: without it the lids stood more open at every pulse of D1.14 than before (cheekSquint 0.76 against
      // 0.94 to 0.99; the fresh reviewer r24 read the eyes 4 to 7 px more open), and the manager's M72 does not let that
      // row read as less of a laugh than it did. A row with no word keeps the sheet's number as the top.
      const top = bySheet && rawSheet[name] ? (banned.has(name) ? rawSheet[name] : wordless ? 0 : v) : v;
      if (!top) continue;
      const c = curve(add, name);
      // By the sheet, in a row with NO word (a laugh and nothing else) the jaw is the pulse's alone, so the biggest
      // pulse of the biggest laugh stops at the sheet's number. In a row WITH words the jaw the loudness of the voice
      // gives stays, and the pulse's jaw is laid on top of it (kit/14, section 5: the jaw follows "the loudness of
      // the voice", and the layers add; the manager's reading M72 and the lead's ruling of 2 December 2026, 3:25 PM
      // MT). The sum is kept inside faces.checks.maxShapeValue where every curve is, in step 7.
      const alone = bySheet && banned.has(name) && wordless;
      for (let f = 0; f < frames; f++) c[f] = (alone ? c[f] * (1 - Math.max(worn[f], beat[f])) : c[f]) + size * top * beat[f];
    }
    for (const [name, v] of Object.entries(kind.hold)) { const c = curve(add, name); for (let f = 0; f < frames; f++) c[f] += size * v * worn[f]; }
    if (kind.sheet) {
      // a laugh: the sheet face is the peak of the biggest pulse, not the start of every one
      if (!presets[kind.sheet]) throw new Error(`row ${row.id}: the man has no sheet face "${kind.sheet}"`);
      // The man's own shape (Sal's cigar, `sal_cigarClench`) is NOT taken from the sheet at a laugh: it holds the rest's
      // number through the row, as step 4 leaves it (the lead's ruling of 2 December 2026, 4:50 PM MT). From RULES 2 to
      // here it took the sheet's 0.7 at a pulse (0.776 in D1.14), and at the pulses of D1.14 and D2.10 the cigar then
      // stood deeper under the skin (6.1 mm against 4.5 mm, 17 points against 14, measured on the head of that day).
      // The sheet's own number stays the head's sheet number; no file of the head is touched.
      const sheet = presets[kind.sheet];
      for (const name of new Set([...Object.keys(sheet), ...Object.keys(neutral)])) {
        const c = curve(add, name), b = curve(base, name);
        const hold = !bySheet ? 0.45 : kind.pulse[name] !== undefined ? (wordless ? bySheet.holdOfPulseShapes : 0.45) : bySheet.hold;
        for (let f = 0; f < frames; f++) {
          const d = (sheet[name] || 0) - b[f];
          // by the sheet, what the laugh takes AWAY from the face under it (the rest face's frown and shrug) stays away from
          // the first pulse to the last: a laughing man does not go back to his frown between two pulses
          // (and a pulse that comes before the laugh is fully worn, the first one, still reaches its whole share)
          const on = bySheet ? Math.max(worn[f], beat[f]) : worn[f];
          const share = bySheet && d < 0 ? on : hold * on + (1 - hold) * beat[f];
          c[f] += size * share * d;
        }
      }
    }
    for (const p of pulses) { marks.push(["open", Math.max(0, p.frame - 1), Math.min(last, p.frame + 1), p.frame]); accents.push(["beat", p.frame, Math.round((p.level / top) * 100) / 100, 3, 7]); }
    if (kind.look) looks.push([first, end]);
  }

  // 6. brows, lids and nods on the words he leans on
  const leaned = [];
  if (!wordless) {
    const phrases = [[]];
    words.forEach((w, i) => {
      if (i > 0 && (times[i].start - times[i - 1].end >= 0.22 || /[,.;:!?\u2014\u2026]/.test(row.spoken.slice(words[i - 1].end, w.at)))) phrases.push([]);
      phrases[phrases.length - 1].push(i);
    });
    for (const phrase of phrases) {
      const want = Math.min(style.accentsAPhrase, Math.ceil(phrase.length / 3));
      const ranked = phrase.map((i) => {
        const a = frameOf(times[i].start), b = frameOf(times[i].end);
        let peak = 0; for (let f = a; f <= b; f++) peak = Math.max(peak, loud[f]);
        const text = words[i].text, letters = text.replace(/[^\p{L}]/gu, "");
        const weight = (voice ? peak : Math.min(1, letters.length / 8)) * (SMALL_WORDS.has(text.toLowerCase()) ? 0.6 : 1) * (letters.length > 1 && letters === letters.toUpperCase() ? 1.3 : 1);
        return { i, weight };
      }).sort((x, y) => y.weight - x.weight || x.i - y.i).slice(0, want);
      ranked.forEach(({ i }, rank) => {
        const mine = spans.filter((s) => s.word === i);
        const hit = mine.find((s) => s.stress === 1) || mine.find((s) => s.kind === "vowel") || mine[0];
        const frame = Math.max(6, Math.min(last - 12, frameOf((hit.start + hit.end) / 2)));
        leaned.push({ word: i, frame, amount: [1, 0.7, 0.5][rank] ?? 0.5, first: rank === 0 });
      });
    }
    leaned.sort((a, b) => a.frame - b.frame);
    for (const l of leaned) {
      const up = browWay(l.frame) === "up", amount = Math.round(style.browAccent * l.amount * 100) / 100;
      const brows = up ? { browInnerUp: 1, browOuterUpLeft: 0.8, browOuterUpRight: 0.8 } : { browDownLeft: 0.8, browDownRight: 0.8 };
      const lids = up ? ["eyeWideLeft", "eyeWideRight"] : ["eyeSquintLeft", "eyeSquintRight"];
      for (const [name, share] of Object.entries(brows)) { const c = curve(add, name); for (let f = l.frame - 5; f <= l.frame + 12; f++) if (f > 0 && f < last) c[f] += amount * share * bump(f, l.frame, 5, 12) * edge[f]; }
      for (const name of lids) { const c = curve(add, name); for (let f = l.frame - 5; f <= l.frame + 12; f++) if (f > 0 && f < last) c[f] += style.lidAccent * l.amount * bump(f, l.frame, 5, 12) * edge[f]; }
      accents.push(["brow", l.frame, amount, 5, 12]);
      if (l.first) accents.push(["nod", l.frame, Math.round(style.nodDegrees * 10) / 10, 5, 9]);
    }
  }

  // 7. add the layers, keep a closure shut and a lip-to-teeth sound at the teeth, keep inside the range
  const openers = new Set(data.style.atAClosure.openers);
  const forceHolds = route !== "model" || wordless;
  const curves = {};
  let pastTop = 0;
  for (const name of allNames) {
    if (name.startsWith("eyeLook")) continue; // where he looks is the live layer's
    const a = add.get(name), b = base.get(name);
    if (!a && !b) continue;
    const out = new Float64Array(frames);
    for (let f = 0; f < frames; f++) {
      let v = (b ? b[f] : 0) + (a ? a[f] * (isMouthShape(name) ? edge[f] : 1) : 0);
      if (forceHolds && openers.has(name)) v *= (1 - closed[f]) * (1 - teeth[f]);
      if (v > 1.0005) pastTop++;
      out[f] = clamp01(v);
    }
    const enc = encodeCurve(out);
    if (enc !== 0) curves[name] = enc;
  }
  if (pastTop) warnings.push(`${pastTop} values were past the top of a shape's range before they were kept inside it`);

  // 8. the marks, the steps, the words
  marks.sort((x, y) => x[1] - y[1] || x[3] - y[3]);
  const file = {
    v: FORMAT_VERSION, id: row.id, man, kind: row.kind, silent, seconds, hz, frames, timing,
    made: { route: wordless ? "pulses" : route, rules: RULES, sound: voice ? voice.soundSha : null, words: inp.wordsSha || null },
    curves,
    words: wordless ? [] : words.map((w, i) => [frameOf(times[i].start), frameOf(times[i].end), w.text]),
    marks,
    steps: { hz: config.faces.stepHz, per, picks: Array.from({ length: per }, (_, phase) => picksFor(marks, frames, per, phase)) },
    accents: accents.sort((x, y) => x[1] - y[1] || (x[0] < y[0] ? -1 : 1)),
    mood: moodSpans.map((m) => [m.frame, m.name, m.strength]),
    looks,
  };
  const faults = closuresKeptAfterStepping(file);
  if (faults.length) throw new Error(`row ${row.id}: after stepping, a closure has no step of its own (${JSON.stringify(faults.slice(0, 3))})`);
  for (const [kind, first, lastFrame] of marks) if (kind === "closed" && (lastFrame - first + 1 < per || lastFrame > last - per || first < per)) throw new Error(`row ${row.id}: a closure (${first} to ${lastFrame}) is shorter than a step or sits in the first or the last step`);
  const record = {
    id: row.id, man, route: file.made.route, silent, seconds, frames, timing,
    // how far the mouth leads the tool's start of a word after a quiet, how many words it led, and how many were held to the end of their sound
    lead: { seconds: lead, wordsLed: led, wordsHeldToTheSound: held },
    words: words.map((w, i) => ({ word: w.text, sounds: w.sounds.join(" "), from: w.from, start: Math.round(times[i].start * 1000) / 1000, end: Math.round(times[i].end * 1000) / 1000 })),
    sounds: spans.map((s) => ({ word: s.word, sound: s.sound, closed: s.closed, teeth: s.teeth, start: Math.round(s.start * 1000) / 1000, end: Math.round(s.end * 1000) / 1000 })),
    closures: marks.filter((m) => m[0] === "closed").length, lipToTeeth: marks.filter((m) => m[0] === "teeth").length,
    pastTop, wordless: pulseNotes, leanedOn: leaned.map((l) => words[l.word].text), mood: file.mood, warnings,
  };
  // a laugh inside a line that could not be baked because the row has no voice yet (see step 5)
  if (midNotBaked) record.laughInsideTheLineNotBaked = "the row is silent: no sound to seek the pulses in, and no room between two words of its made-up timing";
  return { file, record, loud };
}
