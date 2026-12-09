import sys,re
root=sys.argv[1]
def patch(file, pairs):
    p=root+'/'+file
    s=open(p).read()
    for old,new in pairs:
        assert s.count(old)==1, (file, old[:70], s.count(old))
        s=s.replace(old,new)
    open(p,'w').write(s)

# ---- lib/retime.mjs
patch('pipeline/sound/lib/retime.mjs', [
('''  unchecked: "not checked: no alignment of this file is kept and the tool is not on this machine",
};
export const BY = { service: "the service's letter times as they came", tool: "the forced aligner", none: "nothing to time" };
''','''  unchecked: "not checked: no alignment of this file is kept and the tool is not on this machine",
  // The lead's ruling B544 (5), Dec 5, 2026, 1:55 AM MT: a line of more than three words that the forced aligner
  // could not place has its words placed by a second way that costs no credits, and the row says so.
  second: "placed by a second way: the word times of a hearing",
};
export const BY = { service: "the service's letter times as they came", tool: "the forced aligner", none: "nothing to time", heard: "the word times of a speech-to-text hearing of the file" };

/** The second way of the lead's ruling B544 (5): for lines of more words than this, when the forced aligner cannot place them. */
export const SECOND_WAY = { moreWordsThan: 3, rule: "the lead's ruling B544 (5), Dec 5, 2026, 1:55 AM MT" };
'''),
('''/**
 * The manager's call M33. A word that starts inside''','''/**
 * The words a hearing heard on a file, as the tool's words are written (`n`: the word's number among the runs
 * between spaces; its letters spread evenly from the word's start to its end, for a hearing times words, not
 * letters). Null when the hearing's words are not the row's words, one for one and in order (`sameWord` says
 * whether two words are the same word). Pure.
 */
export const heardAsToolWords = (asCame, heardWords, sameWord = (a, b) => a.toLowerCase() === b.toLowerCase()) => {
  const runs = [];
  let cur = null;
  let n = -1;
  for (const ch of asCame) {
    if (/\\s/.test(ch.c)) {
      cur = null;
      continue;
    }
    if (!cur) {
      n++;
      cur = { n, chars: [] };
      runs.push(cur);
    }
    cur.chars.push(ch.c);
  }
  const lettered = runs.filter((r) => r.chars.some(isLetter));
  const heard = (heardWords ?? []).filter((w) => [...String(w.w)].some(isLetter));
  if (!lettered.length || lettered.length !== heard.length) return null;
  const out = [];
  for (let i = 0; i < lettered.length; i++) {
    const r = lettered[i];
    const h = heard[i];
    if (!sameWord(r.chars.join(""), String(h.w)) || !(h.end > h.start)) return null;
    const letters = r.chars.map((c, at) => ({ c, at })).filter((x) => isLetter(x.c));
    const each = (h.end - h.start) / letters.length;
    out.push({ n: r.n, w: r.chars.join(""), start: h.start, end: h.end, letters: letters.map((l, k) => ({ c: l.c, at: l.at, start: h.start + k * each, end: h.start + (k + 1) * each })) });
  }
  return out;
};

/**
 * The manager's call M33. A word that starts inside'''),
(''' * Returns { passed, state, by, why, characters, wordTimes, came, moved, toolFault }.
 */
export const timeRow = (row, aligned, sound, n = TIMING) => {''',''' *   second:  null, or { hearings: [{ model, words }], sameWord }: what the hearings heard on this same file. Read
 *            only where the tool's answer cannot be used and the row has more than SECOND_WAY.moreWordsThan words.
 * Returns { passed, state, by, why, characters, wordTimes, came, moved, toolFault }.
 */
export const timeRow = (row, aligned, sound, n = TIMING, second = null) => {'''),
('''  if (fault) {
    const out = outsideSound(cameWords, sound, n);
''','''  if (fault) {
    const out = outsideSound(cameWords, sound, n);
    // The lead's ruling B544 (5): the words placed by a hearing's word times, proven on the file's sound as the
    // tool's are (every word inside the sound, none said across a silence). The first hearing that holds is used.
    if (second && cameWords.length > SECOND_WAY.moreWordsThan) {
      for (const h of second.hearings ?? []) {
        const as = heardAsToolWords(came, h.words, second.sameWord);
        if (!as) continue;
        const fitted = fitToSound(as, sound, n);
        if (toolFault({ words: fitted.words }, cameWords.length, sound, n)) continue;
        const characters = charactersFromAligned(came, fitted.words);
        const wordTimes = wordsOfTiming(characters);
        const against = compareWords(cameWords, fitted.words, sound, n);
        return { passed: true, state: STATE.second, by: `${BY.heard} (${h.model})`, why: `${fault}; its ${cameWords.length} words were placed by the word times of ${h.model}, at no cost (${SECOND_WAY.rule})`, characters, wordTimes: words3(wordTimes), came: { ...against, inside: out.length === 0, outside: out.map((w) => w.w) }, moved: { start: against.worstStart, end: against.worstEnd }, trimmed: fitted.trimmed, toolFault: fault, secondWay: { model: h.model, rule: SECOND_WAY.rule, tried: (second.hearings ?? []).map((x) => x.model) } };
      }
    }
'''),
])

# ---- timing.mjs
patch('pipeline/sound/timing.mjs', [
('''import { TIMING, STATE, BY, wordsOfTiming, soundOfSamples, onSound, outsideSound, silenceInside, compareWords, timeRow } from "./lib/retime.mjs";''',
 '''import { TIMING, STATE, BY, SECOND_WAY, wordsOfTiming, soundOfSamples, onSound, outsideSound, silenceInside, compareWords, timeRow } from "./lib/retime.mjs";
import { REST9 } from "./lib/rest.mjs";'''),
('''export { TIMING, STATE, BY, wordsOfTiming, soundOfSamples, compareWords, timeRow };''','''export { TIMING, STATE, BY, SECOND_WAY, wordsOfTiming, soundOfSamples, compareWords, timeRow };

/** Is this cut a row of the lines without a voice (the ninth owner's brief, Job 3)? A line made alone, or a row of one of its scenes. */
export const isRestCut = (cut) => cut.of === REST9.of || String(cut.piece ?? "").startsWith("rest.");

/**
 * The lead's ruling B544 (5): a line of the lines without a voice with more than three words whose words no way
 * could place is held out of the game's list (it stays on the branch) until they are placed.
 */
export const heldForItsWords = (cut) => isRestCut(cut) && cut.kind === "line" && cut.timing && cut.timing.passed === false && (cut.wordTimes ?? []).length > SECOND_WAY.moreWordsThan;'''),
('''  const answers = alignFiles(lines.map((r) => ({ wav: r.wav, words: textWords(r.came) })), data, { run });
  for (const r of rows) {
    r.sound = soundOfFile(r.wav);
    r.aligned = answers.get(r.wav) ?? null;
    r.verdict = timeRow({ kind: r.cut.kind, characters: r.came }, r.aligned, r.sound);''','''  const answers = alignFiles(lines.map((r) => ({ wav: r.wav, words: textWords(r.came) })), data, { run });
  // The second way (B544 (5)) is for the lines without a voice only: what the two hearings heard on the cut file
  // itself, read from the record (audio/records/words-heard.json, by the file's sha256); nothing is heard here.
  const heard = readData().heard ?? {};
  const { same } = sameWords();
  const sameWord = (a, b) => JSON.stringify(wordsOf(a, same)) === JSON.stringify(wordsOf(b, same));
  for (const r of rows) {
    r.sound = soundOfFile(r.wav);
    r.aligned = answers.get(r.wav) ?? null;
    const second = isRestCut(r.cut) && r.cut.kind === "line" ? { hearings: MODELS.map((m) => heard[`${shaOf(r.wav)}:${m}`]).filter((h) => h && Array.isArray(h.words)).map((h) => ({ model: h.model, words: h.words })), sameWord } : null;
    r.verdict = timeRow({ kind: r.cut.kind, characters: r.came }, r.aligned, r.sound, TIMING, second);'''),
('''      if (r.verdict.state === STATE.again || r.verdict.endMoved?.length) next.charactersAsCame = r.came;''','''      if (r.verdict.state === STATE.again || r.verdict.state === STATE.second || r.verdict.endMoved?.length) next.charactersAsCame = r.came;'''),
('''  tool: v.by === BY.none ? null : ALIGN.tool,''','''  tool: v.by === BY.none ? null : v.secondWay ? `${TOOL}, model ${v.secondWay.model}; the forced aligner (${ALIGN.tool}) could not place the words` : ALIGN.tool,
  ...(v.secondWay ? { secondWay: { ...v.secondWay, note: "the words are the hearing's, one for one the row's; each word's letters are spread evenly over the word, for a hearing times words and not letters. `movedBy` is the largest distance from the service's times as they came. Not the check of kit/addenda/009, section 4: a second way, so that a caption and a mouth are not left on times nothing has placed." } } : {}),'''),
])
print("patched")

patch('pipeline/sound/sound.mjs', [
('''      if (!sceneOk.get(scene)) {
        const old = m.voice.find((v) => v.id === id);''','''      // The lead's ruling B544 (5): a line of the lines without a voice with more than three words whose words no
      // way has placed is held out of the game's list; its cut stays under audio/voice/cuts/ on the branch.
      m.notShipped = (m.notShipped ?? []).filter((x) => !(x.row === id && x.heldForItsWords));
      const held = sceneOk.get(scene) && heldForItsWords(JSON.parse(fs.readFileSync(path.join(P.voiceCuts, `${id}.json`), "utf8")));
      if (held) m.notShipped.push({ row: id, take: 1, heldForItsWords: true, why: `the line \\`${id}\\` has more than ${SECOND_WAY.moreWordsThan} words and neither the forced aligner nor a hearing's word times could place them: it is held out of the game's list until they are placed (${SECOND_WAY.rule}); its cut stays under audio/voice/cuts/ and the game treats the row as a stand-in` });
      if (!sceneOk.get(scene) || held) {
        const old = m.voice.find((v) => v.id === id);'''),
])
import subprocess
s=open(root+'/pipeline/sound/sound.mjs').read()
m=re.search(r'import \{([^}]*)\} from "./timing.mjs";', s)
assert m, "no timing import"
names=m.group(1)
if 'heldForItsWords' not in names:
    s=s.replace(m.group(0), 'import {'+names.rstrip()+', heldForItsWords, SECOND_WAY } from "./timing.mjs";')
    open(root+'/pipeline/sound/sound.mjs','w').write(s)
print("patched sound.mjs")
