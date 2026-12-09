import re,sys
def sub(p, old, new, count=1):
    s=open(p).read(); assert s.count(old)==count, (p, old[:60], s.count(old)); open(p,'w').write(s.replace(old,new))

# 1. retime.mjs
p='pipeline/sound/lib/retime.mjs'
sub(p, '''export const heardAsToolWords = (asCame, heardWords, sameWord = (a, b) => a.toLowerCase() === b.toLowerCase()) => {
  const runs = [];''', '''export const heardAsToolWords = (asCame, heardWords, sameWord = (a, b) => a.toLowerCase() === b.toLowerCase(), syllables = []) => {
  const runs = [];''')
sub(p, '''  const heard = (heardWords ?? []).filter((w) => [...String(w.w)].some(isLetter));
  if (!lettered.length || lettered.length !== heard.length) return null;
  const out = [];''', '''  const lead = leadingSyllables(lettered.length, heardWords, syllables);
  const heard = (heardWords ?? []).filter((w) => [...String(w.w)].some(isLetter)).slice(lead ? lead.count : 0);
  if (!lettered.length || lettered.length !== heard.length) return null;
  const out = [];''')
sub(p, '''/**
 * The words a hearing heard on a file, as the tool's words are written''', '''/**
 * The lead's mails B827 (5) and B854 (3), Dec 5, 2026 (the rows C4.05 and D2.41): a hearing that writes wordless
 * syllables BEFORE a row's first word ("Ah, ah, best sound there is.") has more words than the row, and so placed
 * nothing. Such syllables are no word of the row where every one of them is on the config's list
 * (elevenlabs.checks.sameWords.wordless.syllables; letters only, case aside) and they stand at the row's START:
 * the hearing's words beyond the row's count are taken off its front, never off its middle or its end.
 * `wordCount`: the row's words. Returns null where there is none or one of them is not on the list; else
 * { count, heard, start, end, words }: `heard` as the hearing wrote them, times in seconds from the file's start. Pure.
 */
export const leadingSyllables = (wordCount, heardWords, syllables = []) => {
  const heard = (heardWords ?? []).filter((w) => [...String(w.w)].some(isLetter));
  const surplus = heard.length - wordCount;
  if (!(wordCount > 0) || !(surplus > 0) || !syllables.length) return null;
  const lead = heard.slice(0, surplus);
  const lettersOf = (w) => [...String(w).toLowerCase()].filter(isLetter).join("");
  if (!lead.every((w) => syllables.includes(lettersOf(w.w)))) return null;
  return { count: surplus, heard: lead.map((w) => String(w.w).trim()).join(" ").replace(/[\\s,.;:!?\\u2026-]+$/u, ""), start: lead[0].start, end: lead[lead.length - 1].end, words: lead.map((w) => ({ w: String(w.w).trim(), start: r3(w.start), end: r3(w.end) })) };
};

/**
 * The words a hearing heard on a file, as the tool's words are written''')
sub(p, '''        const as = heardAsToolWords(came, h.words, second.sameWord);''', '''        const as = heardAsToolWords(came, h.words, second.sameWord, second.syllables ?? []);''')
sub(p, '''        return { passed: true, state: STATE.second,''', '''        // B827 (5), B854 (3): the wordless start is written into the row's times. It runs from the file's first
        // sounding slice (MEASURED) to the start of the row's first word as the hearing places it.
        const lead = leadingSyllables(cameWords.length, h.words, second.syllables ?? []);
        const wordlessStart = lead && wordTimes.length && wordTimes[0].start > sound.from + EPS ? { start: r3(sound.from), end: r3(wordTimes[0].start), heard: lead.heard, by: h.model, syllables: lead.words, rule: WORDLESS_START.rule } : null;
        if (lead && !wordlessStart) continue;
        return { ...(wordlessStart ? { wordlessStart } : {}), passed: true, state: STATE.second,''')
sub(p, '''export const SECOND_WAY = {''', '''/** The lead's mails B827 (5) and B854 (3): the wordless start of a spoken row, written into its times. */
export const WORDLESS_START = { rule: "the lead's mails B827 (5) and B854 (3), Dec 5, 2026" };
export const SECOND_WAY = {''')
s=open(p).read()
s=s.replace(''' *   second:  null, or { hearings: [{ model, words }], sameWord }: what the hearings heard on this same file. Read''',''' *   second:  null, or { hearings: [{ model, words }], sameWord, syllables }: what the hearings heard on this same
 *            file; `syllables`: the config's wordless syllables where the row's `sound_lead` asks for a wordless
 *            sound at its start, else none (see leadingSyllables). Read''')
open(p,'w').write(s)

# 2. timing.mjs
p='pipeline/sound/timing.mjs'
sub(p, '''  const { same } = sameWords();
  const sameWord = (a, b) => JSON.stringify(wordsOf(a, same)) === JSON.stringify(wordsOf(b, same));
  for (const r of rows) {''', '''  const { same, wordless } = sameWords();
  const sameWord = (a, b) => JSON.stringify(wordsOf(a, same)) === JSON.stringify(wordsOf(b, same));
  // B827 (5), B854 (3): only a row whose `sound_lead` asks for a wordless sound at its start may have one written.
  const leadRows = new Set(JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8")).filter((l) => l.sound_lead).map((l) => l.id));
  for (const r of rows) {''')
sub(p, '''.map((h) => ({ model: h.model, words: h.words })), sameWord } : null;''', '''.map((h) => ({ model: h.model, words: h.words })), sameWord, syllables: leadRows.has(r.id) ? wordless.syllables : [] } : null;''')
sub(p, '''  firstWordAfterSound: firstWordGap(v.wordTimes, sound),
''', '''  firstWordAfterSound: firstWordGap(v.wordTimes, sound),
  ...(v.wordlessStart ? { wordlessStart: { ...v.wordlessStart, note: "the file starts with a sound that is no word of the row: `start` is the file's first sounding slice (MEASURED), `end` the start of the row's first word as the hearing places it, `heard` what that hearing wrote for it (STATED by a tool, not a hearing by a person); every syllable of it is on the config's list of wordless syllables and the script's `sound_lead` asks for a wordless sound there" } } : {}),
''')

# 3. ship.mjs
p='pipeline/sound/lib/ship.mjs'
sub(p, '''firstWordAfterSound: t.firstWordAfterSound, ...(t.endMovedToTheSound ? { endMovedToTheSound: t.endMovedToTheSound.words } : {}),''', '''firstWordAfterSound: t.firstWordAfterSound, ...(t.wordlessStart ? { wordlessStart: { start: t.wordlessStart.start, end: t.wordlessStart.end, heard: t.wordlessStart.heard } } : {}), ...(t.endMovedToTheSound ? { endMovedToTheSound: t.endMovedToTheSound.words } : {}),''')
sub(p, '''      ? { passed: t.passed === true, state: t.state, by: t.by, sound: t.sound, firstWordAfterSound: t.firstWordAfterSound, words: t.words }''', '''      ? { passed: t.passed === true, state: t.state, by: t.by, sound: t.sound, firstWordAfterSound: t.firstWordAfterSound, ...(t.wordlessStart ? { wordlessStart: t.wordlessStart } : {}), words: t.words }''')

# 4. listenfirst.mjs
p='pipeline/sound/listenfirst.mjs'
sub(p, '''  // The lead's mails B827 (9) and B927 (1): "shipped named to listen to first, kept on Brandon's list".''', '''  // The lead's mails B827 (5) and B854 (3): "both listen-first".
  if (cut.timing?.wordlessStart) out.push(`a spoken row whose file starts with a sound that is no word of it (${cut.timing.wordlessStart.rule}): from ${f3(cut.timing.wordlessStart.start)} to ${f3(cut.timing.wordlessStart.end)} s, before the row's first word (MEASURED: the file's first sounding slice, and the first word's start as placed), ${cut.timing.wordlessStart.by} wrote "${cut.timing.wordlessStart.heard}" (STATED by a tool, not a hearing). The row's words were placed after it by that hearing's word times. UNKNOWN to the build what the sound is`);
  // The lead's mails B827 (9) and B927 (1): "shipped named to listen to first, kept on Brandon's list".''')
print("patched")
