p='tests/sound.retime.test.ts'; s=open(p).read()
old='''  it("a hearing whose words lie outside the file's sound, or across a silence, places nothing", () => {'''
assert s.count(old)==1
new='''  it("wordless syllables heard before the row's first word, on the config's list and only at its start, are no word of it; the wordless start is written into the row's times (B827 (5), B854 (3))", () => {
    const cameLate = chars(text, 1.1, 0.08);
    const badLate = tool(text, 1.1, 0.08, 0.02).map((w, i, all) => (i === all.length - 1 ? { ...w, score: 0 } : w));
    const late = heardWords.map((w) => ({ ...w, start: Math.round((w.start + 1) * 1000) / 1000, end: Math.round((w.end + 1) * 1000) / 1000 }));
    const ahs = [{ w: "Ah,", start: 0.05, end: 0.4 }, { w: "ah,", start: 0.5, end: 0.9 }];
    const snd2 = sound(0.05, 2.75);
    const row = (words: object[], syllables?: string[]) => timeRow(line(cameLate), { words: badLate }, snd2, TIMING, { hearings: [{ model: "small.en", words }], ...(syllables ? { syllables } : {}) });
    // On the list and at the start: the words are placed, and the row's times say where the wordless start lies.
    const v = row([...ahs, ...late], ["ah", "hahaha"]);
    expect(v.passed).toBe(true);
    expect(v.state).toBe(STATE.second);
    expect(v.wordTimes).toEqual(late);
    expect(v.wordlessStart).toMatchObject({ start: 0.05, end: 1.1, heard: "Ah, ah", by: "small.en", rule: WORDLESS_START.rule });
    expect(v.wordlessStart.syllables).toEqual([{ w: "Ah,", start: 0.05, end: 0.4 }, { w: "ah,", start: 0.5, end: 0.9 }]);
    expect(row([{ w: "Hahaha,", start: 0.05, end: 0.9 }, ...late], ["ah", "hahaha"]).wordlessStart).toMatchObject({ start: 0.05, end: 1.1, heard: "Hahaha" });
    // No list given (a row whose script asks for no wordless sound at its start): as before, nothing is placed.
    expect(row([...ahs, ...late]).state).toBe(STATE.untimed);
    expect(row([...ahs, ...late], []).state).toBe(STATE.untimed);
    // A syllable that is not on the list, or one syllable of several that is not: nothing is placed.
    expect(row([...ahs, ...late], ["hahaha"]).state).toBe(STATE.untimed);
    expect(row([{ w: "Well,", start: 0.05, end: 0.4 }, ...late], ["ah"]).state).toBe(STATE.untimed);
    expect(row([ahs[0], { w: "well,", start: 0.5, end: 0.9 }, ...late], ["ah"]).state).toBe(STATE.untimed);
    // Only at the row's start: a syllable in the middle or at the end places nothing.
    expect(row([late[0], { w: "ah,", start: 1.31, end: 1.35 }, ...late.slice(1)], ["ah"]).state).toBe(STATE.untimed);
    expect(row([...late, { w: "ah.", start: 2.62, end: 2.7 }], ["ah"]).state).toBe(STATE.untimed);
    // A row heard with no syllable before it has no wordless start written.
    const plain = row(late, ["ah"]);
    expect(plain.state).toBe(STATE.second);
    expect(plain.wordlessStart).toBeUndefined();
    // The pure halves of it.
    expect(heardAsToolWords(cameLate, [...ahs, ...late])).toBeNull();
    expect(heardAsToolWords(cameLate, [...ahs, ...late], undefined, ["ah"]).map((w: ToolWord) => w.w)).toEqual(["Not", "past", "the", "new", "guy."]);
    expect(leadingSyllables(5, [...ahs, ...late], ["ah"])).toMatchObject({ count: 2, heard: "Ah, ah" });
    expect(leadingSyllables(5, late, ["ah"])).toBeNull();
    expect(leadingSyllables(5, [...late, ahs[0]], ["ah"])).toBeNull();
  });

  it("the two rows the lead names ship their wordless start, and no other row's times are written by this rule", () => {
    const withStart = readdirSync("audio/voice/cuts").filter((n) => n.endsWith(".json")).map((n) => JSON.parse(readFileSync(`audio/voice/cuts/${n}`, "utf8"))).filter((c) => c.timing?.wordlessStart);
    expect(withStart.map((c) => c.id).sort()).toEqual(["C4.05", "D2.41"]);
    const syllables: string[] = JSON.parse(readFileSync("config/showcase.json", "utf8")).elevenlabs.checks.sameWords.wordless.syllables;
    const items = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")).items;
    for (const c of withStart) {
      const ws = c.timing.wordlessStart;
      expect(c.timing.passed, c.id).toBe(true);
      expect(ws.start, c.id).toBe(c.timing.sound.from);
      expect(ws.end, c.id).toBe(c.wordTimes[0].start);
      expect(ws.end, c.id).toBeGreaterThan(ws.start);
      for (const s of ws.syllables) expect(syllables, c.id).toContain(String(s.w).toLowerCase().replace(/[^a-z]/g, ""));
      expect(heldForItsWords(c), c.id).toBe(false);
      expect(items[c.id].timing.wordlessStart, c.id).toEqual({ start: ws.start, end: ws.end, heard: ws.heard });
    }
  });

'''+old
s=s.replace(old,new)
old='heardAsToolWords, wordsOfTiming, soundOfSamples } from "../pipeline/sound/lib/retime.mjs";'
assert s.count(old)==1
s=s.replace(old,'heardAsToolWords, leadingSyllables, WORDLESS_START, wordsOfTiming, soundOfSamples } from "../pipeline/sound/lib/retime.mjs";')
open(p,'w').write(s)
print("test added")
