#!/usr/bin/env node
// kit/addenda/009, section 4 (M23): the timing data that ships beside a voice file is checked against that
// file's own sound. Every word starts and ends inside the file's sounding stretch, and its start and its end lie
// within a tolerance (0.1 s to start) of where a free tool finds that word in the file. A row outside the
// tolerance is timed again with that tool at no cost and ships the new timing.
//
//   node pipeline/sound/timing.mjs            checks every cut under audio/voice/cuts/ and proves the tool; writes
//                                             audio/records/TIMING.md and timing.json. It changes no timing.
//   node pipeline/sound/timing.mjs --write    the same, and writes the timing that ships into each cut's own
//                                             audio/voice/cuts/<row>.json (what `sound.mjs ship` does for the rows it ships)
//
// The tool is a forced aligner, pinned in pipeline/sound/align/ (its record: pipeline/sound/align/TOOL.md). Its
// answers are kept in audio/records/aligned.json by the file's sha256, the model and the words, so a machine
// without the tool still checks and ships. Set it up once, outside what ships:
//   python3 -m venv out/work/align/venv && out/work/align/venv/bin/pip install --index-url https://download.pytorch.org/whl/cpu -r pipeline/sound/align/requirements.txt
// (or point SOUND_ALIGN_PYTHON at a Python that has them). The speech-to-text word times of section 5
// (audio/records/words-heard.json) are the second tool: they are compared, and they time no row.
// No call is made; nothing here says how a voice sounds. The rule itself is in lib/retime.mjs.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readData, sameWords, MODELS, TOOL, readLanguages, languageOf, languageKey } from "./hear.mjs";
import { wordsOf } from "./lib/words.mjs";
import { TIMING, STATE, BY, SECOND_WAY, ENVELOPE, HEARD_WORDS, namedForSecondWay, namedRuleOf, namedForEnvelope, namedForHeardWords, firstWordFromSound, startsAfterSilence, afterSilenceRuleOf, unknownOf, wordsOfTiming, soundOfSamples, onSound, outsideSound, silenceInside, compareWords, timeRow, mayHaveWordlessStart, wordlessRuleOf, OUTSIDE_WORDS, soundOutsideWords, loudestIn, FIRST_WORD_START, ruledFirstWordStart, withFirstWordStart, RULED_PLACED, placedByRuling, measuredWordlessStart } from "./lib/retime.mjs";
import { REST9 } from "./lib/rest.mjs";
import { headTrimRow, moveCut, moveAligned } from "./lib/headtrim.mjs";

export { TIMING, STATE, BY, SECOND_WAY, wordsOfTiming, soundOfSamples, compareWords, timeRow };

/** Is this cut a row of the lines without a voice (the ninth owner's brief, Job 3)? A line made alone, or a row of one of its scenes. */
export const isRestCut = (cut) => cut.of === REST9.of || String(cut.piece ?? "").startsWith("rest.");

/**
 * The lead's ruling B544 (5): a line of the lines without a voice with more than three words whose words no way
 * could place is held out of the game's list (it stays on the branch) until they are placed.
 */
export const heldForItsWords = (cut) => isRestCut(cut) && cut.kind === "line" && cut.timing && cut.timing.passed === false && (cut.wordTimes ?? []).length > SECOND_WAY.moreWordsThan;
export { charactersFromAligned, toolFault, onSound, silenceInside } from "./lib/retime.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
/** The pinned forced aligner (pipeline/sound/align/requirements.txt). Nothing of it ships. */
export const ALIGN = { model: "WAV2VEC2_ASR_BASE_960H", tool: "torchaudio 2.9.1 on torch 2.9.1, forced_align, model WAV2VEC2_ASR_BASE_960H (MIT), CPU, one channel at 16 kHz" };
export const ALIGN_SETUP = "python3 -m venv out/work/align/venv && out/work/align/venv/bin/pip install --index-url https://download.pytorch.org/whl/cpu -r pipeline/sound/align/requirements.txt (or SOUND_ALIGN_PYTHON=<a python that has them>)";
const alignedFile = () => process.env.SOUND_ALIGNED_FILE || path.join(root, "audio/records/aligned.json");
const alignPython = () => process.env.SOUND_ALIGN_PYTHON || path.join(root, "out/work/align/venv/bin/python");
export const alignerThere = () => fs.existsSync(alignPython());
const shaOf = (file) => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()) + " MT";
export const readAligned = () => (fs.existsSync(alignedFile()) ? JSON.parse(fs.readFileSync(alignedFile(), "utf8")) : { note: "", files: {} });
export const writeAligned = (data) => {
  data.note = "kit/addenda/009, section 4 (M23). The forced aligner's answers, kept by the file's sha256, the model and the words handed over, so that a file is aligned once and a machine without the tool still checks and ships. Written by pipeline/sound/timing.mjs. A tool's word (STATED), not a hearing. Times are seconds from the start of the file.";
  data.tool = ALIGN.tool;
  const files = Object.fromEntries(Object.entries(data.files).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.writeFileSync(alignedFile(), JSON.stringify({ note: data.note, tool: data.tool, files }) + "\n");
};
const keyOf = (wav, words) => `${shaOf(wav)}:${ALIGN.model}:${createHash("sha256").update(words.join(" ")).digest("hex").slice(0, 12)}`;

/** Where a file sounds, MEASURED on its samples (ffmpeg decodes it to one channel). */
const samplesOfFile = (wav) => {
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 }).stdout;
  return new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
};
export const soundOfFile = (wav) => soundOfSamples(samplesOfFile(wav), 48000);

/**
 * The tool's answer for each job ({ wav, words }): what is kept is read, the rest is aligned in one run where the
 * tool is on this machine. Returns a Map wav -> answer, or null for a file with no kept answer and no tool.
 */
export const alignFiles = (jobs, data = readAligned(), { run = true } = {}) => {
  const out = new Map();
  const need = [];
  for (const j of jobs) {
    const key = keyOf(j.wav, j.words);
    if (data.files[key]) out.set(j.wav, data.files[key]);
    else need.push({ ...j, key });
  }
  if (need.length && run && alignerThere()) {
    const r = spawnSync(alignPython(), [path.join(root, "pipeline/sound/align/align.py"), ALIGN.model], { input: JSON.stringify({ files: need.map((x) => ({ id: x.key, wav: x.wav, words: x.words })) }), encoding: "utf8", maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`The forced aligner did not run (${alignPython()}): ${String(r.stderr || r.error).slice(-400)}`);
    const j = JSON.parse(r.stdout.slice(r.stdout.indexOf("{")));
    for (const x of need) {
      data.files[x.key] = { ...j.files[x.key], file: path.relative(root, x.wav), text: x.words.join(" ") };
      out.set(x.wav, data.files[x.key]);
    }
    writeAligned(data);
  } else for (const x of need) out.set(x.wav, null);
  return out;
};

const textWords = (characters) => characters.map((c) => c.c).join("").split(/\s+/).filter(Boolean);
/** The timing of a cut as it came from the service, moved to the cut's start: kept under `charactersAsCame` once a row is timed again. */
export const cameOf = (cut) => cut.charactersAsCame ?? cut.characters ?? [];

const lettered = (words) => (words ?? []).filter((w) => /[\p{L}\p{N}]/u.test(String(w.w)));

/**
 * The lead's ruling B1368 (2): what timeRow() is handed for a row named for the words the hearings wrote, or null.
 * Two hearings of the file must be kept, each with as many words as the row, and the same words one for one
 * (`sameWord`). The forced aligner is then given the first hearing's words as it wrote them; its answer is kept
 * in audio/records/aligned.json like any other, so a machine without the tool still ships the row.
 */
export const wordsBothHeard = (r, english, sameWord, data, run) => {
  const count = wordsOfTiming(r.came).length;
  const two = english.slice(0, 2).map((h) => ({ model: h.model, words: lettered(h.words) }));
  if (two.length < 2 || two.some((h) => h.words.length !== count)) return null;
  if (!two[0].words.every((w, i) => sameWord(String(w.w), String(two[1].words[i].w)))) return null;
  const words = two[0].words.map((w) => String(w.w).trim());
  const aligned = alignFiles([{ wav: r.wav, words }], data, { run }).get(r.wav);
  if (!aligned) return null;
  return { rule: HEARD_WORDS.rule, text: words.join(" "), models: two.map((h) => h.model), aligned, firstWordFromSound: firstWordFromSound(r.id), firstRule: HEARD_WORDS.firstWordFromSound.rule };
};

/**
 * Checks the cuts named (all of `cutsDir` when none is), and times again each row outside the tolerance.
 * With `write`, each cut's own JSON gets the timing that ships: `characters`, `wordTimes`, `timing`, and
 * `charactersAsCame` where the row was timed again. Returns one entry a row: { id, cut, wav, sound, aligned, verdict }.
 */
export const timeCuts = ({ cutsDir = path.join(root, "audio/voice/cuts"), ids = null, write = false, run = true, data = readAligned() } = {}) => {
  const names = (ids ?? fs.readdirSync(cutsDir).filter((x) => x.endsWith(".json")).map((x) => x.slice(0, -5))).sort((x, y) => x.localeCompare(y, "en", { numeric: true }));
  const rows = [];
  for (const id of names) {
    const file = path.join(cutsDir, `${id}.json`);
    const wav = path.join(cutsDir, `${id}.wav`);
    if (!fs.existsSync(file) || !fs.existsSync(wav)) continue;
    const cut = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!cut.id) continue;
    // A row whose head the lead had trimmed (lib/headtrim.mjs): it is timed on its untrimmed cut, which is kept, and
    // its times are moved by the trim's length at the end of the loop below.
    const trimRow = headTrimRow(id);
    if (trimRow && cut.timing?.headTrim) {
      const uWav = path.join(root, `${trimRow.untrimmed}.wav`);
      const uJson = path.join(root, `${trimRow.untrimmed}.json`);
      if (!fs.existsSync(uWav) || !fs.existsSync(uJson) || shaOf(uWav).slice(0, 16) !== trimRow.sha16) throw new Error(`The untrimmed cut of ${id} (${trimRow.untrimmed}.wav and .json, sha256 ${trimRow.sha16}...) is not on this machine as the table names it: the row cannot be timed.`);
      const uCut = JSON.parse(fs.readFileSync(uJson, "utf8"));
      rows.push({ id, file: uJson, wav: uWav, cut: uCut, came: cameOf(uCut), trimmed: { file, wav, seconds: cut.timing.headTrim.seconds, before: cut.timing.headTrim.before, untrimmed: { wav: `${trimRow.untrimmed}.wav`, json: `${trimRow.untrimmed}.json`, sha16: trimRow.sha16 } } });
      continue;
    }
    rows.push({ id, file, wav, cut, came: cameOf(cut) });
  }
  const lines = rows.filter((r) => r.cut.kind === "line" && wordsOfTiming(r.came).length);
  const answers = alignFiles(lines.map((r) => ({ wav: r.wav, words: textWords(r.came) })), data, { run });
  // The second way (B544 (5)) is for the lines without a voice only: what the two hearings heard on the cut file
  // itself, read from the record (audio/records/words-heard.json, by the file's sha256); nothing is heard here.
  const heard = readData().heard ?? {};
  const languages = readLanguages(); // B1368 (3): the rows that are not in English, each with its language
  const { same, wordless } = sameWords();
  const sameWord = (a, b) => JSON.stringify(wordsOf(a, same)) === JSON.stringify(wordsOf(b, same));
  // B827 (5), B854 (3): only a row whose `sound_lead` asks for a wordless sound at its start may have one written.
  const leadRows = new Set(JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8")).filter((l) => l.sound_lead).map((l) => l.id));
  for (const r of rows) {
    r.sound = soundOfFile(r.wav);
    r.aligned = answers.get(r.wav) ?? null;
    const named = namedForSecondWay(r.id); // B1301 (2): rows the lead named, whatever their count of words
    const envelope = namedForEnvelope(r.id); // B1337 (2): a line of one word the lead named, placed by the file's own envelope
    const byHeardWords = namedForHeardWords(r.id); // B1368 (2): the aligner given the words both hearings wrote
    const sha = shaOf(r.wav);
    const english = MODELS.map((m) => heard[`${sha}:${m}`]).filter((h) => h && Array.isArray(h.words));
    // B1368 (3): a row not in English is heard by the model of many languages, told its language (the table
    // pipeline/sound/row-languages.json); that hearing is read first.
    const language = languageOf(r.id, languages);
    const inItsLanguage = language ? [heard[languageKey(sha, language)]].filter((h) => h && Array.isArray(h.words)) : [];
    const hearings = [...inItsLanguage, ...english].map((h) => ({ model: h.model, ...(h.language ? { language: h.language } : {}), words: h.words }));
    const heardWords = byHeardWords && r.cut.kind === "line" ? wordsBothHeard(r, english, sameWord, data, run) : null;
    const ruled = placedByRuling(r.id); // B2143 (2): rows the lead placed, the aligner's times as they stand
    const second = (isRestCut(r.cut) || named || envelope || byHeardWords || ruled) && r.cut.kind === "line" ? { ...(ruled ? { ruled: true, ruledRule: RULED_PLACED.rule } : {}), ...(named ? { named: true, rule: namedRuleOf(r.id) } : {}), ...(named && startsAfterSilence(r.id) ? { afterSilence: true, afterSilenceRule: afterSilenceRuleOf(r.id) } : {}), ...(named && unknownOf(r.id) ? { unknown: unknownOf(r.id) } : {}), ...(envelope ? { envelope: true, envelopeRule: ENVELOPE.rule } : {}), ...(heardWords ? { heardWords } : {}), hearings, sameWord, syllables: mayHaveWordlessStart(r.id, leadRows) ? wordless.syllables : [], wordlessRule: wordlessRuleOf(r.id) ?? undefined } : null;
    r.verdict = timeRow({ kind: r.cut.kind, characters: r.came }, r.aligned, r.sound, TIMING, second);
    // B1200 (b), wired in the commit that places the row (B2143 (2)): the MEASURED sound before the first word of a
    // listed row whose span the lead named; `heard` is empty, for no hearing wrote it (the faces' owner's answer).
    if (r.cut.kind === "line" && r.verdict.passed === true && !r.verdict.wordlessStart) {
      const ws = measuredWordlessStart(r.id, r.sound, r.verdict.wordTimes, leadRows);
      if (ws) r.verdict.wordlessStart = { start: ws.start, end: ws.end, heard: "", measured: true, by: "the file's own sound (MEASURED), no hearing", rule: ws.rule };
    }
    // B1420 (2), (3): the start of the first word of a row the lead named for it, where he ruled it; only for a row whose timing passed.
    const ruledStart = r.cut.kind === "line" && r.verdict.passed === true ? withFirstWordStart(r.verdict.characters, r.sound, ruledFirstWordStart(r.id)) : null;
    if (ruledStart) r.verdict = { ...r.verdict, characters: ruledStart.characters, wordTimes: wordsOfTiming(ruledStart.characters).map((w) => ({ w: w.w, start: Math.round(w.start * 1000) / 1000, end: Math.round(w.end * 1000) / 1000 })), firstWordStart: ruledStart.firstWordStart };
    // B1398 (4)(b): where the file sounds for over 0.5 s outside the row's placed words (MEASURED; it moves no word).
    const outside = r.cut.kind === "line" && r.verdict.passed === true ? soundOutsideWords(r.verdict.wordTimes, r.sound, leadRows.has(r.id)) : null;
    if (outside) {
      // the loudest slice of each stretch, MEASURED on the same samples: a moment for a mouth to open on
      const samples = samplesOfFile(r.wav);
      for (const side of ["before", "after"]) if (outside[side]) outside[side].loudest = loudestIn(samples, 48000, outside[side].start, outside[side].end);
      r.verdict.soundOutsideWords = outside;
    }
    if (write || r.trimmed) {
      const next = { ...r.cut, characters: r.verdict.characters, wordTimes: r.verdict.wordTimes, timing: timingOf(r.verdict, r.sound, shaOf(r.wav).slice(0, 16)) };
      delete next.charactersAsCame;
      if (r.verdict.state === STATE.again || r.verdict.state === STATE.second || r.verdict.state === STATE.envelope || r.verdict.state === STATE.heardWords || r.verdict.endMoved?.length) next.charactersAsCame = r.came;
      const text = JSON.stringify(next, null, 1) + "\n";
      if (write && text !== fs.readFileSync(r.file, "utf8")) fs.writeFileSync(r.file, text);
      r.cut = next;
    }
    if (r.trimmed) {
      // The row from here on is the trimmed cut: its file, its sound MEASURED on it, and every time moved.
      const t = r.trimmed;
      const sound = soundOfFile(t.wav);
      const moved = moveCut(r.cut, t.seconds, { sound, sha16: shaOf(t.wav).slice(0, 16), untrimmed: t.untrimmed, before: t.before });
      const text = JSON.stringify(moved, null, 1) + "\n";
      if (write && text !== fs.readFileSync(t.file, "utf8")) fs.writeFileSync(t.file, text);
      r.verdict = { ...r.verdict, characters: moved.characters, wordTimes: moved.wordTimes, headTrim: moved.timing.headTrim };
      r.aligned = moveAligned(r.aligned, t.seconds);
      r.came = cameOf(moved);
      r.sound = sound;
      r.file = t.file;
      r.wav = t.wav;
      r.cut = moved;
    }
  }
  return rows;
};

/** How late the first word of a row starts after the file's first sounding slice, in seconds (Decision B48); null on a row with no word. */
export const firstWordGap = (wordTimes, sound) => (wordTimes?.length ? Math.round((wordTimes[0].start - sound.from) * 1000) / 1000 : null);

/**
 * What a cut's JSON says of a row's timing. `passed` is the field the game and the faces read. `sound` is where
 * the file sounds (MEASURED on the lossless cut the shipped files are made from): `from` is the start of its first
 * sounding slice and `to` the end of its last, in seconds from the file's start (Decision B48).
 */
export const timingOf = (v, sound, cutSha = null) => ({
  passed: v.passed,
  state: v.state,
  by: v.by,
  why: v.why,
  rule: "kit/addenda/009, section 4 (M23)",
  toleranceSeconds: TIMING.toleranceSeconds,
  tool: v.by === BY.none ? null : v.heardWords ? `${ALIGN.tool}, given the words the hearings (${v.heardWords.models.join(", ")}) wrote and not the row's own, which it could not place` : v.envelope ? `none: the forced aligner (${ALIGN.tool}) could not place the word and no hearing wrote it; the file's own sound was read` : v.secondWay ? `${TOOL}, model ${v.secondWay.model}${v.secondWay.language ? `, told the language ${v.secondWay.language} (pipeline/sound/row-languages.json) and not left to guess it` : ""}; the forced aligner (${ALIGN.tool}) could not place the words` : ALIGN.tool,
  ...(v.secondWay ? { secondWay: { ...v.secondWay, note: "the words are the hearing's, one for one the row's; each word's letters are spread evenly over the word, for a hearing times words and not letters. `movedBy` is the largest distance from the service's times as they came. Not the check of kit/addenda/009, section 4: a second way, so that a caption and a mouth are not left on times nothing has placed." } } : {}),
  ...(v.heardWords ? { heardWords: { ...v.heardWords, note: "the forced aligner could not place the row's own words; two hearings wrote the same other words (`text`; STATED by tools, heard by nobody), and the aligner placed those (`scores`: its own score for each). Each of its words' times stands on the row's word in the same place; the row's letters are spread evenly over each word. The caption is the script's and is not changed (B1165). `firstWordStart`, where it stands: the first word's start is a ruling of the lead and not a tool's reading; UNKNOWN to the build what sounds between `to` and `from`. `movedBy` is the largest distance from the service's times as they came." } } : {}),
  ...(v.envelope ? { envelope: { ...v.envelope, note: "the row's one word runs from the start of the file's first sounding slice to the end of its last (MEASURED: a slice sounds when its loudest sample is no more than `silenceDbUnderPeak` dB under the file's own peak, slices of `sliceSeconds` s); its letters are spread evenly over it. `movedBy` is the distance from the service's times as they came. No tool placed this word and nobody heard it: UNKNOWN to the build whether the sound between the two edges is all the word." } } : {}),
  cut: cutSha,
  sound: { from: sound.from, to: sound.to },
  firstWordAfterSound: firstWordGap(v.wordTimes, sound),
  ...(v.wordlessStart ? { wordlessStart: { ...v.wordlessStart, note: v.wordlessStart.measured === true ? "the file sounds before the row's first word and the script's `sound_lead` asks for a wordless sound there: `start` is the file's first sounding slice and `end` the end of that sound as the lead named it, read off the file (MEASURED); `heard` is empty, for no hearing wrote a syllable for it. What the sound is: UNKNOWN until a person has heard it" : "the file starts with a sound that is no word of the row: `start` is the file's first sounding slice (MEASURED), `end` the start of the row's first word as the hearing places it, `heard` what that hearing wrote for it (STATED by a tool, not a hearing by a person); every syllable of it is on the config's list of wordless syllables and the script's `sound_lead` asks for a wordless sound there" } } : {}),
  ...(v.ruled ? { ruled: { ...v.ruled, note: "the lead named this row: the forced aligner placed every word inside the file's sound, and its own measure names a fault in its answer (`fault`; `scores`: its own score for each word, 0 to 1). The times ship as the tool gave them, so that a caption and a mouth follow the sound; the row is listen-first for that fault. A tool's times (STATED), heard by nobody: whether the row says its words is UNKNOWN until Brandon has heard it." } } : {}),
  ...(v.firstWordStart ? { firstWordStart: { ...v.firstWordStart, unknown: FIRST_WORD_START.unknown, note: "the first word starts at `to` and not at `from`, where the row's timing had placed it: only the word's first letter moves, it ends where it ended, and no other word moves. `asked` is the start the ruling names; a word never starts before the file's first sounding slice (MEASURED)." } } : {}),
  ...(v.soundOutsideWords ? { soundOutsideWords: { ...v.soundOutsideWords, seconds: OUTSIDE_WORDS.seconds, rule: OUTSIDE_WORDS.rule, unknown: OUTSIDE_WORDS.unknown, note: "MEASURED: the file sounds and no word of the row is placed there. `after` runs from the end of the row's last word to the end of the file's last sounding slice; `before` from the start of the file's first sounding slice to the start of the row's first word, written only for a row whose script asks for no wordless sound at its start. A stretch is written when it is longer than `seconds`; `sounds` is how much of it sounds, in seconds (slices of 0.01 s within 40 dB of the file's peak); `loudest` is the stretch's loudest slice: `at` its start in seconds from the file's start, `dbUnderPeak` how far its loudest sample lies under the file's own peak." } } : {}),
  ...(v.moved ? { movedBy: { start: v.moved.start, end: v.moved.end, note: "the largest distance, in seconds, between a word as it came and the same word as the tool places it: its start, and its end" } } : {}),
  ...(v.came && !v.came.inside ? { outsideTheSoundAsItCame: v.came.outside } : {}),
  ...(v.trimmed?.length ? { trimmedToTheSound: v.trimmed } : {}),
  ...(v.endMoved?.length ? { endMovedToTheSound: { words: v.endMoved, note: "the manager's call M33: the word as it came ended after the file's last sounding slice (slices of 0.01 s, within 40 dB of the file's peak); its end is moved to that edge, in seconds from the file's start. Nothing else of the row's timing is changed and the row stays not passed." } } : {}),
});

/** Each word as its compared tokens (a number as its words), every token carrying its word's times. Pure. */
const tokens = (words, same) => words.flatMap((w) => wordsOf(w.w, same).map((t) => ({ t, start: w.start, end: w.end })));

/** The pairs of the longest common run of tokens, in order. Pure. */
export const pairUp = (a, b) => {
  const n = a.length;
  const m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i].t === b[j].t ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i].t === b[j].t) out.push([a[i++], b[j++]]);
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return out;
};

/** One row's verdict from its timing words, the tool's words and the file's sounding stretch. Pure. */
export const checkTiming = (timingWords, toolWords, sound, same = [], n = TIMING) => {
  const a = tokens(timingWords, same);
  const b = tokens(toolWords, same);
  const pairs = pairUp(a, b);
  const diffs = pairs.map(([x, y]) => Math.abs(x.start - y.start));
  const worst = diffs.length ? Math.max(...diffs) : null;
  const outside = timingWords.filter((w) => w.start < sound.from - n.edgeSlackSeconds || w.end > sound.to + n.edgeSlackSeconds);
  const allFound = pairs.length === a.length;
  const within = worst !== null && worst <= n.toleranceSeconds;
  const state = !a.length ? "no words" : outside.length ? "outside the sound" : !pairs.length ? "not found by the tool" : !within ? "outside the tolerance" : allFound ? "within" : "within, not every word found by the tool";
  return { words: a.length, found: pairs.length, worst, outside: outside.map((w) => w.w), state, worstPair: diffs.length ? pairs[diffs.indexOf(worst)].map((x) => ({ t: x.t, start: x.start })) : null };
};


const f3 = (x) => (x === null || x === undefined ? "n/a" : x.toFixed(3));
const spread = (v) => {
  if (!v.length) return null;
  const s = [...v].sort((a, b) => a - b);
  const abs = v.map(Math.abs).sort((a, b) => a - b);
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const at = (arr, q) => arr[Math.min(arr.length - 1, Math.floor(q * arr.length))];
  return { n: v.length, median: at(s, 0.5), mean, sd: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length), p90: at(abs, 0.9), max: abs[abs.length - 1], within: abs.filter((x) => x <= TIMING.toleranceSeconds + 1e-9).length };
};
const spreadWords = (s) => (s ? `${s.n} words: median ${f3(s.median)} s, mean ${f3(s.mean)} s, spread (standard deviation) ${f3(s.sd)} s, 9 in 10 within ${f3(s.p90)} s, largest ${f3(s.max)} s, ${s.within} of ${s.n} within ${TIMING.toleranceSeconds} s` : "no words");

/**
 * The three proofs of the tool, and the fourth measure (the first word against the first sound). Reads only.
 * `rows` are those of timeCuts(); `lines` is script/lines.json; `heard` is audio/records/words-heard.json.
 */
export const proofs = (rows, lines, heard, same, data = readAligned(), { run = true } = {}) => {
  const byId = new Map(lines.map((l) => [l.id, l]));
  const spoken = rows.filter((r) => r.cut.kind === "line" && r.aligned && !r.aligned.fault && r.aligned.words.length === wordsOfTiming(r.came).length);
  // (a) The rows voiced one at a time: the tool on the take file itself, against the service's letters as they came.
  const alone = rows.filter((r) => r.cut.made === "one line alone" && r.cut.kind === "line");
  const takeJobs = alone.map((r) => ({ wav: path.join(root, r.cut.scene.file), words: r.came.map((c) => c.c).join("").split(/\s+/).filter(Boolean) }));
  const takes = alignFiles(takeJobs, data, { run });
  const a = [];
  for (const r of alone) {
    const t = takes.get(path.join(root, r.cut.scene.file));
    const service = wordsOfTiming(r.came).map((w) => ({ w: w.w, start: w.start + r.cut.scene.start, end: w.end + r.cut.scene.start }));
    if (!t || t.fault || t.words.length !== service.length) {
      a.push({ id: r.id, take: r.cut.take, words: service.length, fault: t ? t.fault ?? `the tool placed ${t.words.length} of ${service.length} words` : "no answer of the tool", pairs: [], twice: Boolean(r.cut.halves) });
      continue;
    }
    a.push({ id: r.id, take: r.cut.take, words: service.length, twice: Boolean(r.cut.halves), pairs: service.map((w, i) => ({ w: w.w, service: [w.start, w.end], tool: [t.words[i].start, t.words[i].end], start: t.words[i].start - w.start, end: t.words[i].end - w.end })) });
  }
  const aPairs = a.filter((x) => !x.twice).flatMap((x) => x.pairs);
  // (b) Every word the tool places starts and ends inside the file's sounding stretch.
  const b = spoken.map((r) => ({ id: r.id, words: r.aligned.words.length, outside: outsideSound(r.aligned.words, r.sound).map((w) => w.w), offSound: r.aligned.words.filter((w) => !onSound(r.sound, w.start) || !onSound(r.sound, w.end)).map((w) => w.w), holed: r.aligned.words.filter((w) => silenceInside(r.sound, w.start, w.end) > TIMING.toleranceSeconds + 1e-9).map((w) => `${w.w} (${f3(silenceInside(r.sound, w.start, w.end))} s)`) }));
  // (c) The tool against the speech-to-text word times: where they differ by more than the tolerance, which side the sound supports.
  const c = [];
  for (const r of spoken) {
    const sha = shaOf(r.wav);
    const verdict = heard.rows?.[r.id];
    const model = verdict && !verdict.first.pass && verdict.second?.pass ? MODELS[1] : MODELS[0];
    const h = heard.heard?.[`${sha}:${model}`];
    if (!h) {
      c.push({ id: r.id, model, heardThere: false, pairs: 0, apart: [] });
      continue;
    }
    const pairs = pairUp(tokens(r.aligned.words, same), tokens(h.words ?? [], same));
    const apart = pairs.filter(([x, y]) => Math.abs(x.start - y.start) > TIMING.toleranceSeconds + 1e-9).map(([x, y]) => {
      const tool = onSound(r.sound, x.start);
      const stt = onSound(r.sound, y.start);
      return { t: x.t, tool: x.start, stt: y.start, by: Math.abs(x.start - y.start), supports: tool && !stt ? "the aligner" : stt && !tool ? "speech-to-text" : tool ? "both lie on sound" : "neither lies on sound" };
    });
    c.push({ id: r.id, model, heardThere: true, pairs: pairs.length, apart });
  }
  // (d) Rows that ask for no wordless sound before the first word: the first word's start against the file's first sound.
  const d = [];
  for (const r of spoken) {
    const line = byId.get(r.id);
    if (!line || line.sound_lead) continue;
    const sha = shaOf(r.wav);
    const verdict = heard.rows?.[r.id];
    const model = verdict && !verdict.first.pass && verdict.second?.pass ? MODELS[1] : MODELS[0];
    const h = heard.heard?.[`${sha}:${model}`];
    d.push({ id: r.id, sound: r.sound.from, service: wordsOfTiming(r.came)[0].start - r.sound.from, tool: r.aligned.words[0].start - r.sound.from, stt: h?.words?.length ? h.words[0].start - r.sound.from : null });
  }
  return { a, aStart: spread(aPairs.map((p) => p.start)), aEnd: spread(aPairs.map((p) => p.end)), b, c, d, dService: spread(d.map((x) => x.service)), dTool: spread(d.map((x) => x.tool)), dStt: spread(d.filter((x) => x.stt !== null).map((x) => x.stt)) };
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname;
if (isMain) {
  const write = process.argv.includes("--write");
  const heard = readData();
  const { same } = sameWords();
  const lines = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8"));
  const data = readAligned();
  const rows = timeCuts({ write, data });
  const p = proofs(rows, Array.isArray(lines) ? lines : lines.lines ?? Object.values(lines), heard, same, data);
  const count = (st) => rows.filter((r) => r.verdict.state === st).length;
  const states = Object.values(STATE).filter((st) => count(st));
  const again = rows.filter((r) => r.verdict.state === STATE.again);
  const named = rows.filter((r) => !r.verdict.passed);
  const lineList = Array.isArray(lines) ? lines : lines.lines ?? Object.values(lines);
  const leadOf = (id) => lineList.find((l) => l.id === id)?.sound_lead || "";
  const late = rows.filter((r) => (firstWordGap(r.verdict.wordTimes, r.sound) ?? 0) > TIMING.toleranceSeconds + 1e-9);
  const scores = rows.flatMap((r) => (r.aligned?.words ?? []).map((w) => w.score)).filter((x) => typeof x === "number").sort((a, b) => a - b);
  const trims = rows.flatMap((r) => (r.verdict.trimmed ?? []).map((t) => ({ id: r.id, ...t })));
  const cApart = p.c.flatMap((x) => x.apart.map((y) => ({ id: x.id, ...y })));
  const cBy = (w) => cApart.filter((x) => x.supports === w).length;
  const out = {
    note: "kit/addenda/009, section 4 (M23). Written by node pipeline/sound/timing.mjs. No call was made. Word times are a tool's (STATED); the sounding stretch is MEASURED.",
    when: mtNow(),
    wrote: write ? "the timing that ships was written into audio/voice/cuts/<row>.json" : "nothing: this run only measured",
    tool: ALIGN.tool,
    secondTool: TOOL,
    numbers: TIMING,
    counts: Object.fromEntries(states.map((st) => [st, count(st)])),
    proofs: p,
    rows: rows.map((r) => ({ id: r.id, piece: r.cut.of ?? r.cut.piece, sound: { from: r.sound.from, to: r.sound.to }, ...timingOf(r.verdict, r.sound), wordTimes: r.verdict.wordTimes, toolWords: r.aligned?.words?.map((w) => ({ w: w.w, start: w.start, end: w.end, score: w.score })) ?? null })),
  };
  fs.writeFileSync(path.join(root, "audio/records/timing.json"), JSON.stringify(out, null, 1) + "\n");
  const cell = (x) => (x ? `${x.w}: ${f3(x.timing)}, ${f3(x.tool)} (${f3(x.by)})` : "n/a");
  const md = [
    "# The timing data that ships, checked against each file's own sound and timed again (M23)",
    "",
    `Written ${mtNow()} by \`node pipeline/sound/timing.mjs${write ? " --write" : ""}\`. Rule: \`kit/addenda/009\`, section 4. No call was made and no credits were spent. Nobody in the build can hear: the word times are those of tools (STATED, not a hearing); where a file sounds is MEASURED.`,
    "",
    `- The tool: a forced aligner, ${ALIGN.tool}. Its record, licences and how it was picked: \`pipeline/sound/align/TOOL.md\`. Its answers are kept in \`audio/records/aligned.json\`. The second tool, compared only: ${TOOL}.`,
    `- The check: each cut's timing data is read as words, from a word's first letter to its last. Every word must start and end inside the file's sounding stretch (${TIMING.silenceDbUnderPeak} dB under the file's own peak, slices of ${TIMING.sliceSeconds} s, ${TIMING.edgeSlackSeconds} s of slack at each end), and its start and its end must each lie within ${TIMING.toleranceSeconds} s of where the tool finds that word.`,
    `- A row that passes ships the service's letter times as they came. A row that does not is timed again by the tool and ships the tool's times; the service's data stays as it came in \`audio/voice/source/<take>.json\`, and the letters as they came (moved to the cut's start) stay in the cut's own JSON under \`charactersAsCame\`, which does not ship. A row the tool cannot time is named below with its numbers and ships marked \`passed: false\`.`,
    `- ${rows.length} cut files: ${states.map((st) => `${count(st)} ${st}`).join("; ")}.${write ? "" : " THIS RUN ONLY MEASURED: no timing was written."}`,
    "",
    "## Rows the tool could not time (named for the manager)",
    "",
    ...(named.length ? ["| Row | Piece | State | Why | The file sounds (s) | The words as they came, which ship (s) | Inside the sound as they came | The tool's words (s, score) |", "|---|---|---|---|---|---|---|---|", ...named.map((r) => `| \`${r.id}\` | ${r.cut.of ?? r.cut.piece} | ${r.verdict.state} | ${r.verdict.why} | ${f3(r.sound.from)} to ${f3(r.sound.to)} | ${r.verdict.wordTimes.map((w) => `${w.w} ${f3(w.start)} to ${f3(w.end)}`).join("; ")} | ${r.verdict.came?.inside ? "yes" : `no: ${(r.verdict.came?.outside ?? []).join(" ")}`} | ${(r.aligned?.words ?? []).map((w) => `${w.w} ${f3(w.start)} to ${f3(w.end)} (${w.score})`).join("; ") || "none"} |`)] : ["None."]),
    "",
    ...named.filter((r) => r.verdict.endMoved?.length).map((r) => `- \`${r.id}\`, the manager's call M33: ${r.verdict.endMoved.map((m) => `"${m.w}" ended at ${f3(m.from)} s as it came and the file stops sounding at ${f3(m.to)} s (MEASURED: slices of ${TIMING.sliceSeconds} s, within ${TIMING.silenceDbUnderPeak} dB of the file's peak); its end ships as ${f3(m.to)} s`).join("; ")}. Nothing else of the row's timing is changed; the row stays not passed. The letters as they came stay in the cut's own JSON under \`charactersAsCame\`.`),
    ...(named.some((r) => r.verdict.endMoved?.length) ? [""] : []),
    "## Proof (a): the tool against the service's letters on the takes voiced one line at a time",
    "",
    `The rows of \`hand\` were voiced alone (M17). The tool was run on each take file itself (\`audio/voice/source/\`), where the service's letter times are as they came. Differences are the tool's time minus the service's. Neither side is a hearing: this table gives how far the two lie apart, and proof (d) says which side the sound supports.`,
    "",
    `- Word starts, ${spreadWords(p.aStart)}.`,
    `- Word ends, ${spreadWords(p.aEnd)}.`,
    `- Left out of the two lines above: ${p.a.filter((x) => x.twice).map((x) => `\`${x.id}\` (its take holds the word twice, M27)`).join(", ") || "none"}.`,
    "",
    "| Row | Take | Words | Largest start difference (s) | Largest end difference (s) |",
    "|---|---|---|---|---|",
    ...p.a.map((x) => {
      if (x.fault) return `| \`${x.id}\` | ${x.take} | ${x.words} | ${x.fault} | |`;
      const ws = [...x.pairs].sort((m, n) => Math.abs(n.start) - Math.abs(m.start))[0];
      const we = [...x.pairs].sort((m, n) => Math.abs(n.end) - Math.abs(m.end))[0];
      return `| \`${x.id}\` | ${x.take} | ${x.words} | ${ws.w}: ${f3(ws.start)} (service ${f3(ws.service[0])}, tool ${f3(ws.tool[0])}) | ${we.w}: ${f3(we.end)} (service ${f3(we.service[1])}, tool ${f3(we.tool[1])}) |`;
    }),
    "",
    "## Proof (b): every word the tool places lies inside the file's sounding stretch",
    "",
    `- ${p.b.length} lines, ${p.b.reduce((s, x) => s + x.words, 0)} words placed by the tool. Words that start or end outside the file's sounding stretch: ${p.b.reduce((s, x) => s + x.outside.length, 0)}${p.b.some((x) => x.outside.length) ? ` (${p.b.filter((x) => x.outside.length).map((x) => `\`${x.id}\`: ${x.outside.join(" ")}`).join("; ")})` : ""}.`,
    `- A harder measure than the rule asks: words whose start or end lies in a measured silence inside the file (more than ${TIMING.edgeSlackSeconds} s from any sounding slice): ${p.b.reduce((s, x) => s + x.offSound.length, 0)}${p.b.some((x) => x.offSound.length) ? ` (${p.b.filter((x) => x.offSound.length).map((x) => `\`${x.id}\`: ${x.offSound.join(" ")}`).join("; ")})` : ""}.`,
    `- Words that hold a measured silence longer than ${TIMING.toleranceSeconds} s inside them (the tool's answer is not used for such a row): ${p.b.reduce((s, x) => s + x.holed.length, 0)}${p.b.some((x) => x.holed.length) ? ` (${p.b.filter((x) => x.holed.length).map((x) => `\`${x.id}\`: ${x.holed.join(" ")}`).join("; ")})` : ""}.`,
    "",
    "## Proof (c): the tool against the speech-to-text word times",
    "",
    `- ${p.c.filter((x) => x.heardThere).length} lines with a kept hearing, ${p.c.reduce((s, x) => s + x.pairs, 0)} words paired. Word starts that differ by more than ${TIMING.toleranceSeconds} s: ${cApart.length}, on ${p.c.filter((x) => x.apart.length).length} lines.`,
    `- Of those ${cApart.length}, where the two starts lie against the measured sound: the aligner's start lies on sound and the speech-to-text start in silence or outside the file's sound: ${cBy("the aligner")}; the other way round: ${cBy("speech-to-text")}; both lie on sound (the sound cannot say): ${cBy("both lie on sound")}; neither: ${cBy("neither lies on sound")}.`,
    "",
    "| Row | Words paired | Starts apart by more than the tolerance | The largest (word: aligner, speech-to-text) | The sound supports |",
    "|---|---|---|---|---|",
    ...p.c.filter((x) => x.apart.length).map((x) => {
      const w = [...x.apart].sort((m, n) => n.by - m.by)[0];
      const kinds = [...new Set(x.apart.map((y) => y.supports))];
      return `| \`${x.id}\` | ${x.pairs} | ${x.apart.length} | ${w.t}: ${f3(w.tool)}, ${f3(w.stt)} | ${kinds.map((k) => `${k} (${x.apart.filter((y) => y.supports === k).length})`).join("; ")} |`;
    }),
    "",
    "## Proof (d): the first word against the first sound",
    "",
    `On the ${p.d.length} lines that ask for no wordless sound before their first word (\`sound_lead\` empty in \`script/lines.json\`) and whose words the tool placed, the first word should start where the file starts to sound. The first word's start minus the first sounding slice:`,
    "",
    `- The service's letters as they came: ${spreadWords(p.dService)}.`,
    `- The forced aligner: ${spreadWords(p.dTool)}.`,
    `- Speech-to-text: ${spreadWords(p.dStt)}.`,
    "",
    "Decision B48 (the lead, Dec 2, 2026, 4:41 AM MT): the first word's start is NOT mended. It is UNKNOWN whether the sound before the word is breath or the word. The tool's starts ship as measured; the file's first and last sounding slice ship beside the word times (`timing.sound.from`, `timing.sound.to`), and each row's gap as `timing.firstWordAfterSound`.",
    "",
    `Rows that ship with a first word more than ${TIMING.toleranceSeconds} s after the file's first sound, named for Review stop 2 (not failed, not made again): ${late.length}.`,
    "",
    ...(late.length ? ["| Row | Piece | First word | Its start (s) | The file sounds from (s) | Apart (s) | Timing by | The row asks for a wordless sound first |", "|---|---|---|---|---|---|---|---|", ...late.map((r) => `| \`${r.id}\` | ${r.cut.of ?? r.cut.piece} | ${r.verdict.wordTimes[0].w} | ${f3(r.verdict.wordTimes[0].start)} | ${f3(r.sound.from)} | ${f3(firstWordGap(r.verdict.wordTimes, r.sound))} | ${r.verdict.by} | ${leadOf(r.id) ? `yes: ${leadOf(r.id)}` : "no"} |`)] : []),
    "",
    "## Two numbers of the sound's owner (Decision B48 lets them stand)",
    "",
    `- \`toolScoreMin\` ${TIMING.toolScoreMin}: the tool's own score for a word runs from 0 to 1; under ${TIMING.toolScoreMin} its answer for the row is not used and the row is named. MEASURED on the ${p.b.length} lines: ${scores.filter((x) => x < TIMING.toolScoreMin).length} of ${scores.length} words score under it (${scores.filter((x) => x < TIMING.toolScoreMin).join(", ") || "none"}); the next lowest is ${scores.find((x) => x >= TIMING.toolScoreMin)}.`,
    `- An edge of a tool's word that lies outside the file's sounding stretch by no more than the tolerance is moved to the stretch's edge: the sound is MEASURED, the tool counts in slices of 0.02 s. Words moved so: ${trims.length}${trims.length ? ` (${trims.map((x) => `\`${x.id}\` "${x.w}" ${x.edge} ${f3(x.from)} to ${f3(x.to)} s`).join("; ")})` : ""}. Farther out, the row is named.`,
    "",
    "## Rows timed again",
    "",
    again.length ? "| Row | Piece | Why | Largest move of a word's start (word: as it came, the tool; by) | Largest move of a word's end | Words outside the sound as it came |" : "None.",
    ...(again.length ? ["|---|---|---|---|---|---|"] : []),
    ...again.map((r) => `| \`${r.id}\` | ${r.cut.of ?? r.cut.piece} | ${r.verdict.why} | ${cell(r.verdict.moved.start)} | ${cell(r.verdict.moved.end)} | ${r.verdict.came.outside.join(" ") || "none"} |`),
    "",
    "## Every row",
    "",
    "| Row | Piece | Passed | State | Timing by | Words | Sound (s) | First word after the first sound (s) |",
    "|---|---|---|---|---|---|---|---|",
    ...rows.map((r) => `| \`${r.id}\` | ${r.cut.of ?? r.cut.piece} | ${r.verdict.passed ? "yes" : "NO"} | ${r.verdict.state} | ${r.verdict.by} | ${r.verdict.wordTimes.length} | ${f3(r.sound.from)} to ${f3(r.sound.to)} | ${r.verdict.wordTimes.length ? f3(firstWordGap(r.verdict.wordTimes, r.sound)) : "n/a"} |`),
    "",
  ].join("\n");
  fs.writeFileSync(path.join(root, "audio/records/TIMING.md"), md);
  console.log(`${rows.length} cut files: ${states.map((st) => `${count(st)} ${st}`).join("; ")}.${write ? " Written into the cuts." : " Measured only."}`);
  console.log(`(a) starts: ${spreadWords(p.aStart)}`);
  console.log(`(a) ends: ${spreadWords(p.aEnd)}`);
  console.log(`(d) first word minus first sound. service: ${spreadWords(p.dService)} | aligner: ${spreadWords(p.dTool)} | speech-to-text: ${spreadWords(p.dStt)}`);
  console.log(`First word more than ${TIMING.toleranceSeconds} s after the first sound, as it ships: ${late.length} rows (${late.map((r) => r.id).join(", ")}).`);
  for (const r of named) console.log(`  NOT PASSED ${r.id}: ${r.verdict.state}; ${r.verdict.why}`);
}
