// kit/addenda/009, section 4 (M23, Decisions B44 and B48): a row whose timing lies outside the tolerance is timed
// again by the pinned forced aligner, and what ships says, row by row, whether its timing passed. The rule is pure
// (pipeline/sound/lib/retime.mjs) and is tested here on made-up numbers; the ship step is tested on a kept cut of
// the repo with the aligner's kept answer (audio/records/aligned.json), so the test needs no tool and makes no call.
import { afterAll, describe, expect, it } from "vitest";
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { TIMING, STATE, BY, SECOND_WAY, ENVELOPE, namedForSecondWay, namedRuleOf, namedForEnvelope, timeRow, toolFault, fitToSound, charactersFromAligned, heardAsToolWords, leadingSyllables, WORDLESS_START, mayHaveWordlessStart, wordlessRuleOf, wordsOfTiming, soundOfSamples } from "../pipeline/sound/lib/retime.mjs";
// @ts-expect-error a plain module with no types
import { readAligned, firstWordGap, heldForItsWords, isRestCut } from "../pipeline/sound/timing.mjs";
// @ts-expect-error a plain module with no types
import { shipVoice, setsOf, gameManifest, listenFirstOf, timingFlags, TIMING_NOT_PASSED, TIMING_LATE, TIMING_SECOND_WAY, TIMING_ENVELOPE, VOICE_ORDER } from "../pipeline/sound/lib/ship.mjs";

type Ch = { c: string; start: number; end: number };
type Word = { w: string; start: number; end: number };
type ToolWord = Word & { n: number; score: number; letters: { c: string; at: number; start: number; end: number }[] };

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const chars = (text: string, start: number, each: number): Ch[] => [...text].map((c, i) => ({ c, start: start + i * each, end: start + (i + 1) * each }));
/** The tool's words for a text: each word from `start`, its letters `each` seconds long, `gap` between words. */
const tool = (text: string, start: number, each: number, gap: number, score = 0.9): ToolWord[] => {
  let t = start;
  return text.split(" ").map((w, n) => {
    const letters = [...w].map((c, at) => ({ c, at })).filter((l) => /[\p{L}\p{N}]/u.test(l.c)).map((l, i) => ({ ...l, start: t + i * each, end: t + (i + 1) * each }));
    const out = { n, w, start: t, end: t + letters.length * each, score, letters };
    t = out.end + gap;
    return out;
  });
};
const sound = (from: number, to: number, runs: number[][] = [[from, to]]) => ({ from, to, runs, seconds: to + 0.05 });
const line = (characters: Ch[]) => ({ kind: "line", characters });

describe("the rule: a row outside the tolerance is timed again (kit/addenda/009, section 4)", () => {
  it("the tolerance is the Builder's number, 0.1 s", () => {
    expect(TIMING.toleranceSeconds).toBe(0.1);
  });

  it("a row within the tolerance ships the service's letters as they came", () => {
    const came = chars("Two pair.", 0.2, 0.1); // Two 0.2 to 0.5, pair 0.6 to 1.0
    const v = timeRow(line(came), { words: tool("Two pair.", 0.22, 0.1, 0.1) }, sound(0.18, 1.1));
    expect(v.passed).toBe(true);
    expect(v.state).toBe(STATE.asCame);
    expect(v.by).toBe(BY.service);
    expect(v.characters).toBe(came);
    expect(v.wordTimes.map((w: Word) => w.w)).toEqual(["Two", "pair."]);
  });

  it("a row whose letters lie 0.3 s off its sound is timed again, and what ships passes", () => {
    const came = chars("Two pair.", 0.5, 0.1); // 0.3 s late
    const words = tool("Two pair.", 0.2, 0.1, 0.1);
    const v = timeRow(line(came), { words }, sound(0.18, 1.0));
    expect(v.state).toBe(STATE.again);
    expect(v.by).toBe(BY.tool);
    expect(v.passed).toBe(true);
    expect(v.moved.start.by).toBeCloseTo(0.3, 3);
    // The same characters in the same order, now where the tool finds them.
    expect(v.characters.map((c: Ch) => c.c).join("")).toBe("Two pair.");
    expect(v.wordTimes[0].start).toBeCloseTo(0.2, 3);
    expect(v.wordTimes[0].end).toBeCloseTo(0.5, 3);
    expect(v.wordTimes[1].start).toBeCloseTo(0.6, 3);
    for (let i = 1; i < v.characters.length; i++) expect(v.characters[i].start).toBeGreaterThanOrEqual(v.characters[i - 1].start);
    for (const c of v.characters) expect(c.end).toBeGreaterThanOrEqual(c.start);
    // Checked again as it ships: it is inside the sound and within the tolerance of the tool.
    const again = timeRow(line(v.characters), { words }, sound(0.18, 1.0));
    expect(again.state).toBe(STATE.asCame);
    expect(again.passed).toBe(true);
  });

  it("a word's end is checked as well as its start", () => {
    const came = chars("Two", 0.2, 0.1); // 0.2 to 0.5
    const words = tool("Two", 0.2, 0.2, 0); // 0.2 to 0.8: same start, the end 0.3 s later
    const v = timeRow(line(came), { words }, sound(0.18, 0.9));
    expect(v.state).toBe(STATE.again);
    expect(v.moved.end.by).toBeCloseTo(0.3, 3);
  });

  it("a row as it came with a word outside the file's sound is timed again", () => {
    const came = chars("Two pair.", -0.3, 0.1);
    const v = timeRow(line(came), { words: tool("Two pair.", 0.2, 0.1, 0.1) }, sound(0.18, 1.0));
    expect(v.came.inside).toBe(false);
    expect(v.came.outside).toContain("Two");
    expect(v.state).toBe(STATE.again);
    expect(v.passed).toBe(true);
  });

  it("a row the tool cannot time is named, ships the service's letters and does not pass", () => {
    const came = chars("Two pair.", 0.2, 0.1);
    // The tool is not sure of a word.
    const unsure = tool("Two pair.", 0.2, 0.1, 0.1);
    unsure[0].score = 0.05;
    const a = timeRow(line(came), { words: unsure }, sound(0.18, 1.0));
    expect(a.passed).toBe(false);
    expect(a.state).toBe(STATE.untimed);
    expect(a.characters).toBe(came);
    expect(a.why).toContain("0.05");
    // The tool's word holds a measured silence longer than the tolerance.
    const holed = tool("Two", 0.2, 0.3, 0); // 0.2 to 1.1
    const b = timeRow(line(chars("Two", 0.2, 0.1)), { words: holed }, sound(0.18, 1.2, [[0.18, 0.4], [0.75, 1.2]]));
    expect(b.passed).toBe(false);
    expect(b.why).toContain("silence");
    // The tool placed another count of words than the row holds.
    expect(toolFault({ words: tool("Two", 0.2, 0.1, 0) }, 2, sound(0.18, 1.0))).toBeTruthy();
    // The tool itself gave a fault.
    expect(timeRow(line(came), { fault: "no path", words: [] }, sound(0.18, 1.0)).passed).toBe(false);
  });

  it("a row with no kept answer and no tool is not checked, and does not pass", () => {
    const v = timeRow(line(chars("Two pair.", 0.2, 0.1)), null, sound(0.18, 1.1));
    expect(v.passed).toBe(false);
    expect(v.state).toBe(STATE.unchecked);
  });

  it("a row with no spoken word has nothing to time and passes", () => {
    const v = timeRow({ kind: "cue", characters: [] }, null, sound(0.1, 1));
    expect(v.passed).toBe(true);
    expect(v.state).toBe(STATE.none);
    expect(v.wordTimes).toEqual([]);
  });

  it("a tool's edge just past the sounding stretch is moved to its edge; farther out the row is named", () => {
    const near = tool("Two", 0.2, 0.1, 0); // ends 0.5
    const fit = fitToSound(near, sound(0.1, 0.46));
    expect(fit.words[0].end).toBeCloseTo(0.46, 3);
    expect(fit.trimmed).toHaveLength(1);
    for (const l of fit.words[0].letters) expect(l.end).toBeLessThanOrEqual(0.46 + 1e-9);
    const far = tool("Two", 0.2, 0.1, 0);
    const kept = fitToSound(far, sound(0.1, 0.3)); // 0.2 s past: more than the tolerance
    expect(kept.words[0].end).toBeCloseTo(0.5, 3);
    expect(toolFault({ words: kept.words }, 1, sound(0.1, 0.3))).toBeTruthy();
  });

  it("the letters of a row timed again: marks have no length, a space fills the gap between two words", () => {
    const came = chars("Oh, no!", 0, 0.1);
    const out = charactersFromAligned(came, tool("Oh, no!", 0.3, 0.1, 0.2)) as Ch[];
    expect(out.map((c) => c.c).join("")).toBe("Oh, no!");
    const comma = out[2];
    expect(comma.end - comma.start).toBeCloseTo(0, 6);
    const space = out[3];
    expect(space.start).toBeCloseTo(0.5, 3);
    expect(space.end).toBeCloseTo(0.7, 3);
    expect(wordsOfTiming(out).map((w: Word) => [w.w, Math.round(w.start * 1000), Math.round(w.end * 1000)])).toEqual([["Oh,", 300, 500], ["no!", 700, 900]]);
  });

  it("where a file sounds is measured on its samples", () => {
    const rate = 1000;
    const s = new Int16Array(2000);
    for (let i = 300; i < 900; i++) s[i] = i % 2 ? 9000 : -9000;
    for (let i = 1400; i < 1600; i++) s[i] = i % 2 ? 9000 : -9000;
    const m = soundOfSamples(s, rate);
    expect(m.from).toBeCloseTo(0.3, 2);
    expect(m.to).toBeCloseTo(1.6, 2);
    expect(m.runs).toHaveLength(2);
  });
});

describe("the check is part of ship: what ships says whether its timing passed", () => {
  const dir = mkdtempSync(join(tmpdir(), "sound-retime-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const config = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8"));
  const format = JSON.parse(readFileSync(join(root, "audio/FORMAT.json"), "utf8"));
  const ctx = { root: dir, cutsDir: join(dir, "audio/voice/cuts"), shipDir: join(dir, "public/audio"), sets: setsOf(format), checks: config.elevenlabs.checks, truePeakMaxDb: config.mix.truePeakMaxDb, workDir: join(dir, "out/work"), timing: { run: false, data: readAligned() } };
  mkdirSync(ctx.cutsDir, { recursive: true });
  const cuts = join(root, "audio/voice/cuts");
  // A kept cut of the repo whose timing passed as it came: its letters are the service's.
  const kept = readdirSync(cuts).filter((n) => n.endsWith(".json")).map((n) => JSON.parse(readFileSync(join(cuts, n), "utf8"))).find((c) => c.timing?.state === STATE.asCame && c.characters?.length > 8);
  type Shipped = { id: string; timing: { passed: boolean; state: string; by: string; sound: { from: number; to: number }; firstWordAfterSound: number; toleranceSeconds: number; words: Word[] }; files: Record<string, { timing: string }>; listenFirst?: string[] };

  it("a kept cut whose letters are put 0.3 s off its sound is timed again by the kept answer, and what ships passes", () => {
    expect(kept).toBeTruthy();
    copyFileSync(join(cuts, `${kept.id}.wav`), join(ctx.cutsDir, "OFF.wav"));
    const { timing: _t, wordTimes: _w, ...rest } = kept;
    const off = kept.characters.map((c: Ch) => ({ ...c, start: c.start + 0.3, end: c.end + 0.3 }));
    writeFileSync(join(ctx.cutsDir, "OFF.json"), JSON.stringify({ ...rest, id: "OFF", characters: off }));
    const e = shipVoice("OFF", ctx) as Shipped;
    expect(e.timing.state).toBe(STATE.again);
    expect(e.timing.passed).toBe(true);
    // What ships: the tool's times, each word within the tolerance of where the row passed as it came.
    const before = wordsOfTiming(kept.characters) as Word[];
    expect(e.timing.words.map((w) => w.w)).toEqual(before.map((w) => w.w));
    e.timing.words.forEach((w, i) => {
      expect(Math.abs(w.start - before[i].start)).toBeLessThanOrEqual(TIMING.toleranceSeconds + 1e-6);
      expect(Math.abs(w.end - before[i].end)).toBeLessThanOrEqual(TIMING.toleranceSeconds + 1e-6);
      expect(w.start).toBeGreaterThanOrEqual(e.timing.sound.from - TIMING.edgeSlackSeconds - 1e-6);
      expect(w.end).toBeLessThanOrEqual(e.timing.sound.to + TIMING.edgeSlackSeconds + 1e-6);
    });
    for (const set of ctx.sets) {
      const shipped = JSON.parse(readFileSync(join(dir, e.files[set.name].timing), "utf8"));
      expect(shipped.timing.passed).toBe(true);
      expect(shipped.timing.state).toBe(STATE.again);
      expect(shipped.timing.movedBy.start.by).toBeGreaterThan(0.2);
      expect(shipped.wordTimes).toEqual(e.timing.words);
      expect(wordsOfTiming(shipped.characters).map((w: Word) => w.w)).toEqual(before.map((w) => w.w));
      // The letters as they came do not ship; they stay in the cut's own JSON.
      expect(shipped.charactersAsCame).toBeUndefined();
    }
    expect(JSON.parse(readFileSync(join(ctx.cutsDir, "OFF.json"), "utf8")).charactersAsCame).toEqual(off);
    // The list the game reads carries the field, the word times and where the file sounds.
    const item = gameManifest({ sets: { [ctx.sets[0].name]: { extension: ctx.sets[0].ext } }, sfx: [], voice: [e] }).items.OFF;
    expect(item.timing.passed).toBe(true);
    expect(item.timing.words).toEqual(e.timing.words);
    expect(item.timing.sound).toEqual(e.timing.sound);
    expect(typeof item.timing.firstWordAfterSound).toBe("number");
  });

  it("a voice file with no kept answer, on a machine without the tool, ships saying it did not pass", () => {
    copyFileSync(join(cuts, `${kept.id}.wav`), join(ctx.cutsDir, "NEW.wav"));
    const { timing: _t, wordTimes: _w, ...rest } = kept;
    writeFileSync(join(ctx.cutsDir, "NEW.json"), JSON.stringify({ ...rest, id: "NEW" }));
    const e = shipVoice("NEW", { ...ctx, timing: { run: false, data: { files: {} } } }) as Shipped;
    expect(e.timing.passed).toBe(false);
    expect(e.timing.state).toBe(STATE.unchecked);
    const shipped = JSON.parse(readFileSync(join(dir, e.files[ctx.sets[0].name].timing), "utf8"));
    expect(shipped.timing.passed).toBe(false);
    expect(gameManifest({ sets: { [ctx.sets[0].name]: { extension: ctx.sets[0].ext } }, sfx: [], voice: [e] }).items.NEW.timing.passed).toBe(false);
    expect(timingFlags(e)[0].startsWith(TIMING_NOT_PASSED)).toBe(true);
  });

  it("a voice row shipped before the check existed is said to be not checked", () => {
    const old = { id: "OLD", files: { [ctx.sets[0].name]: { file: `public/audio/${ctx.sets[0].name}/voice/OLD.${ctx.sets[0].ext}`, seconds: 1, peakDb: -3 } }, source: "audio/voice/cuts/OLD.wav" };
    const t = gameManifest({ sets: { [ctx.sets[0].name]: { extension: ctx.sets[0].ext } }, sfx: [], voice: [old] }).items.OLD.timing;
    expect(t.passed).toBe(false);
    expect(t.state).toContain("not checked");
  });

  it("a first word more than the tolerance after the first sound is named, and nothing else is (Decision B48)", () => {
    const row = (gap: number, passed = true) => ({ timing: { passed, state: "s", why: "y", toleranceSeconds: 0.1, sound: { from: 0.03, to: 1 }, firstWordAfterSound: gap, words: [{ w: "Two", start: 0.03 + gap, end: 0.5 }] } });
    expect(firstWordGap([{ w: "Two", start: 0.25, end: 0.5 }], { from: 0.03 })).toBeCloseTo(0.22, 3);
    expect(firstWordGap([], { from: 0.03 })).toBeNull();
    expect(timingFlags(row(0.1))).toEqual([]);
    expect(timingFlags(row(0.22))[0].startsWith(TIMING_LATE)).toBe(true);
    expect(timingFlags(row(0.05, false))[0].startsWith(TIMING_NOT_PASSED)).toBe(true);
    expect(timingFlags({})).toEqual([]);
  });

  it("rows named by the timing check alone stand after the rest of the list and before the breath rows", () => {
    const list = listenFirstOf({ sfx: [], notShipped: [], voice: [
      { id: "V3", piece: "p", listenFirst: [`${TIMING_LATE}: x`] },
      { id: "V1", piece: "p", listenFirst: ["a voice row heard with another word: x", `${TIMING_LATE}: x`] },
      { id: "V4", piece: "p", listenFirst: ["a voice row passed with a breath heard where it asks for a wordless sound: x"] },
      { id: "V0", piece: "p", listenFirst: ["a voice row both hearings hear wrong: x"] },
    ] }) as { id: string; order: string }[];
    expect(list.map((x) => x.id)).toEqual(["V0", "V1", "V3", "V4"]);
    expect(list[2].order).toBe(VOICE_ORDER[3]);
  });
});

describe("what the repo ships now", () => {
  const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
  const lines = Object.entries(manifest.items as Record<string, { kind: string; timing?: { passed: boolean; state: string; by: string; sound: { from: number; to: number }; firstWordAfterSound: number | null; words: Word[] } }>).filter(([, i]) => i.kind === "line");

  it("every voice row of the manifest says whether its timing passed, in one of the states of lib/retime.mjs", () => {
    expect(lines.length).toBeGreaterThan(0);
    for (const [id, item] of lines) {
      expect(typeof item.timing?.passed, id).toBe("boolean");
      expect(Object.values(STATE), id).toContain(item.timing!.state);
      expect(typeof item.timing!.sound.from, id).toBe("number");
      expect(typeof item.timing!.sound.to, id).toBe("number");
      expect(Array.isArray(item.timing!.words), id).toBe(true);
    }
  });

  it("on a row that passed, every word starts and ends inside the file's sounding stretch", () => {
    for (const [id, item] of lines) {
      if (!item.timing!.passed) continue;
      for (const w of item.timing!.words) {
        expect(w.start, `${id} ${w.w}`).toBeGreaterThanOrEqual(item.timing!.sound.from - TIMING.edgeSlackSeconds - 1e-6);
        expect(w.end, `${id} ${w.w}`).toBeLessThanOrEqual(item.timing!.sound.to + TIMING.edgeSlackSeconds + 1e-6);
        expect(w.end, `${id} ${w.w}`).toBeGreaterThanOrEqual(w.start);
      }
    }
  });

  it("the timing file beside each shipped voice file holds the same word times, letters too, and not the letters as they came", () => {
    for (const set of Object.values(manifest.sets as Record<string, { dir: string }>)) {
      for (const [id, item] of lines) {
        const file = join(root, "public/audio", set.dir, "voice", `${id}.json`);
        expect(existsSync(file), file).toBe(true);
        const j = JSON.parse(readFileSync(file, "utf8"));
        expect(j.timing.passed, id).toBe(item.timing!.passed);
        expect(j.wordTimes, id).toEqual(item.timing!.words);
        expect(j.charactersAsCame, id).toBeUndefined();
        const fromLetters = (wordsOfTiming(j.characters ?? []) as Word[]).map((w) => ({ w: w.w, start: Math.round(w.start * 1000) / 1000, end: Math.round(w.end * 1000) / 1000 }));
        if (j.kind === "line") expect(fromLetters, id).toEqual(item.timing!.words);
      }
    }
  });

  it("a row that did not pass, or whose first word starts late, is on the list to listen to first with its numbers", () => {
    const listed = new Map((manifest.listenFirst as { id: string; why: string[] }[]).map((x) => [x.id, x.why.join(" ")]));
    for (const [id, item] of lines) {
      if (!item.timing!.passed) expect(listed.get(id) ?? "", id).toContain(TIMING_NOT_PASSED);
      if ((item.timing!.firstWordAfterSound ?? 0) > TIMING.toleranceSeconds + 1e-9) expect(listed.get(id) ?? "", id).toContain(TIMING_LATE);
    }
  });
});

// The lead's ruling B544 (5), Dec 5, 2026, 1:55 AM MT: a man's mouth and the captions move by the word times. A
// line of the lines without a voice with more than three words that the forced aligner cannot place is held out
// of the game's list until its words are placed by a second way that costs no credits: one of the two hearings'
// word times, marked so in the row. Lines of one to three words may ship with the service's times.
describe("the second way: a hearing's word times place the words the tool could not (the lead's ruling B544 (5))", () => {
  const text = "Not past the new guy.";
  const came = chars(text, 0.1, 0.08);
  const badTool = () => tool(text, 0.1, 0.08, 0.02).map((w, i, all) => (i === all.length - 1 ? { ...w, score: 0 } : w));
  const heardWords = [
    { w: "Not", start: 0.1, end: 0.3 },
    { w: "past", start: 0.36, end: 0.66 },
    { w: "the", start: 0.7, end: 0.9 },
    { w: "new", start: 0.96, end: 1.2 },
    { w: "guy.", start: 1.26, end: 1.6 },
  ];
  const snd = sound(0.08, 1.75);

  it("the number is the lead's: more than three words", () => {
    expect(SECOND_WAY.moreWordsThan).toBe(3);
  });

  it("a hearing's words become the tool's words only when they are the row's words, one for one and in order", () => {
    const as = heardAsToolWords(came, heardWords);
    expect(as.map((w: ToolWord) => w.w)).toEqual(["Not", "past", "the", "new", "guy."]);
    expect(as[4].letters.map((l: { c: string }) => l.c).join("")).toBe("guy");
    expect(as[4].letters[0].start).toBeCloseTo(1.26, 6);
    expect(as[4].letters[2].end).toBeCloseTo(1.6, 6);
    expect(heardAsToolWords(came, heardWords.slice(0, 4))).toBeNull();
    expect(heardAsToolWords(came, heardWords.map((w, i) => (i === 1 ? { ...w, w: "fast" } : w)))).toBeNull();
    expect(heardAsToolWords(came, heardWords.map((w, i) => (i === 2 ? { ...w, end: w.start } : w)))).toBeNull();
  });

  it("with no second way given the row is not timed, as before", () => {
    const v = timeRow(line(came), { words: badTool() }, snd);
    expect(v.passed).toBe(false);
    expect(v.state).toBe(STATE.untimed);
  });

  // The lead's rulings B1301 (2) and B1311 (2), Dec 5, 2026: the rows the forced aligner could not place are put to
  // the hearing at no cost whatever their count of words. The rows are a list, and only the lead adds to it.
  it("a row of two words the lead named is placed by a hearing; the same row not named stays on the service's times", () => {
    const two = "Still you.";
    const cameTwo = chars(two, 0.1, 0.08);
    const badTwo = () => tool(two, 0.1, 0.08, 0.02).map((w, i, all) => (i === all.length - 1 ? { ...w, score: 0 } : w));
    const heardTwo = [
      { w: "Still", start: 0.1, end: 0.5 },
      { w: "you.", start: 0.5, end: 0.86 },
    ];
    const s2 = sound(0.08, 0.95);
    const hearings = [{ model: "small.en", words: heardTwo }];
    const notNamed = timeRow(line(cameTwo), { words: badTwo() }, s2, TIMING, { hearings });
    expect(notNamed.passed).toBe(false);
    expect(notNamed.state).toBe(STATE.untimed);
    const named = timeRow(line(cameTwo), { words: badTwo() }, s2, TIMING, { hearings, named: true });
    expect(named.passed).toBe(true);
    expect(named.state).toBe(STATE.second);
    expect(named.secondWay).toEqual({ model: "small.en", rule: SECOND_WAY.named.rule, tried: ["small.en"] });
    expect(named.wordTimes).toEqual(heardTwo);
    expect(named.why).toContain(SECOND_WAY.named.rule);
    // A named row whose hearing is not its words, one for one, stays not timed.
    const other = timeRow(line(cameTwo), { words: badTwo() }, s2, TIMING, { hearings: [{ model: "small.en", words: [{ w: "Steel", start: 0.1, end: 0.5 }, heardTwo[1]] }], named: true });
    expect(other.passed).toBe(false);
    expect(other.state).toBe(STATE.untimed);
  });

  it("the named rows are the seven the hearing placed on Dec 5, 2026, and no other; D1.13 carries its own mail", () => {
    expect(SECOND_WAY.named.rows).toEqual(["A9.11", "A9.20", "A13.06", "B6.04", "C11.06", "D1.13", "D1.17"]);
    expect(SECOND_WAY.named.rule).toContain("B1301 (2)");
    expect(namedRuleOf("A9.11")).toBe(SECOND_WAY.named.rule);
    expect(namedRuleOf("D1.13")).toContain("B1315 (5)");
    expect(namedForSecondWay("A9.11")).toBe(true);
    expect(namedForSecondWay("A3.16")).toBe(false);
  });

  // The lead's ruling B1337 (2), Dec 5, 2026, 11:41 PM MT: "a line of one word needs no aligner; read the word's
  // start and end off the file's own envelope (name your threshold) ... write the row's source as the envelope".
  it("a named line of one word the tool cannot place is placed on the file's own sound, first sounding slice to last; not named, or across a silence, it stays on the service's times", () => {
    const one = "One.";
    const cameOne = chars(one, 0.5, 0.03); // as it came: 0.5 to 0.59 s, in a file that sounds from 0.15 to 0.72 s
    const badOne = () => tool(one, 0.546, 0.02, 0).map((w) => ({ ...w, score: 0.048 }));
    const s1 = sound(0.15, 0.72);
    const hearings = [{ model: "small.en", words: [{ w: "1", start: 0.1, end: 0.7 }] }]; // not the row's word
    const notNamed = timeRow(line(cameOne), { words: badOne() }, s1, TIMING, { hearings });
    expect(notNamed.passed).toBe(false);
    expect(notNamed.state).toBe(STATE.untimed);
    const v = timeRow(line(cameOne), { words: badOne() }, s1, TIMING, { hearings, envelope: true, envelopeRule: ENVELOPE.rule });
    expect(v.passed).toBe(true);
    expect(v.state).toBe(STATE.envelope);
    expect(v.by).toBe(BY.envelope);
    expect(v.wordTimes).toEqual([{ w: "One.", start: 0.15, end: 0.72 }]);
    expect(v.characters.map((c: Ch) => c.c).join("")).toBe(one);
    // The three letters share the word evenly; the mark has no length and stands at the word's end.
    expect(v.characters.map((c: Ch) => [c.start, c.end])).toEqual([[0.15, 0.34], [0.34, 0.53], [0.53, 0.72], [0.72, 0.72]]);
    expect(v.envelope).toEqual({ rule: ENVELOPE.rule, from: 0.15, to: 0.72, silenceDbUnderPeak: TIMING.silenceDbUnderPeak, sliceSeconds: TIMING.sliceSeconds, longestSilenceInside: 0 });
    expect(v.why).toContain("B1337 (2)");
    expect(v.why).toContain("0.15 to 0.72 s");
    expect(v.moved.start.by).toBeCloseTo(0.35, 3);
    expect(v.secondWay).toBeUndefined();
    // A hearing that writes the row's word wins over the envelope: the envelope is the last way, not the first.
    const heardIt = timeRow(line(cameOne), { words: badOne() }, s1, TIMING, { hearings: [{ model: "small.en", words: [{ w: "One.", start: 0.2, end: 0.7 }] }], named: true, envelope: true });
    expect(heardIt.state).toBe(STATE.second);
    // One word is not said across a silence: a file with 0.2 s of measured silence inside is not placed so.
    const holed = timeRow(line(cameOne), { words: badOne() }, sound(0.15, 0.72, [[0.15, 0.3], [0.5, 0.72]]), TIMING, { hearings, envelope: true });
    expect(holed.passed).toBe(false);
    expect(holed.state).toBe(STATE.untimed);
    // A silence no longer than the tolerance inside the word does not stop it.
    const dip = timeRow(line(cameOne), { words: badOne() }, sound(0.15, 0.72, [[0.15, 0.4], [0.48, 0.72]]), TIMING, { hearings, envelope: true });
    expect(dip.state).toBe(STATE.envelope);
    expect(dip.envelope.longestSilenceInside).toBeCloseTo(0.08, 3);
    // A row of two words is never placed by the envelope, named for it or not.
    const two = chars("Still you.", 0.1, 0.08);
    const twoWords = timeRow(line(two), { words: tool("Still you.", 0.1, 0.08, 0.02).map((w) => ({ ...w, score: 0 })) }, sound(0.08, 0.95), TIMING, { hearings: [], envelope: true });
    expect(twoWords.passed).toBe(false);
    // A row the tool does place is not touched by the envelope.
    const placed = timeRow(line(chars(one, 0.16, 0.14)), { words: tool(one, 0.16, 0.14, 0) }, sound(0.15, 0.6), TIMING, { hearings, envelope: true });
    expect(placed.state).toBe(STATE.asCame);
  });

  it("the envelope's rows are a list of the lead's: A5.07 and no other; a row so placed is on the list to listen to first with the rule's name", () => {
    expect(ENVELOPE.rows).toEqual(["A5.07"]);
    expect(ENVELOPE.words).toBe(1);
    expect(ENVELOPE.rule).toContain("B1337 (2)");
    expect(namedForEnvelope("A5.07")).toBe(true);
    expect(namedForEnvelope("A3.16")).toBe(false);
    expect(namedForSecondWay("A5.07")).toBe(false);
    const flags = timingFlags({ timing: { passed: true, state: STATE.envelope, why: "x", envelope: { rule: ENVELOPE.rule, from: 0.15, to: 0.72, silenceDbUnderPeak: 40, sliceSeconds: 0.01 }, firstWordAfterSound: 0, toleranceSeconds: 0.1, words: [{ w: "One.", start: 0.15, end: 0.72 }], sound: { from: 0.15, to: 0.72 } } });
    expect(flags.length).toBe(1);
    expect(flags[0]).toContain(TIMING_ENVELOPE);
    expect(flags[0]).toContain("B1337 (2)");
    expect(flags[0]).toContain("UNKNOWN");
  });

  it("a line of five words the tool is not sure of is placed by the first hearing that holds, and the row says so", () => {
    const v = timeRow(line(came), { words: badTool() }, snd, TIMING, { hearings: [{ model: "small.en", words: heardWords.slice(0, 3) }, { model: "medium.en", words: heardWords }] });
    expect(v.passed).toBe(true);
    expect(v.state).toBe(STATE.second);
    expect(v.by).toContain(BY.heard);
    expect(v.by).toContain("medium.en");
    expect(v.secondWay).toEqual({ model: "medium.en", rule: SECOND_WAY.rule, tried: ["small.en", "medium.en"] });
    expect(v.wordTimes).toEqual(heardWords);
    expect(v.characters.map((c: Ch) => c.c).join("")).toBe(text);
    expect(v.why).toContain("its own score for the word is under");
    expect(v.why).toContain("at no cost");
  });

  it("wordless syllables heard before the row's first word, on the config's list and only at its start, are no word of it; the wordless start is written into the row's times (B827 (5), B854 (3))", () => {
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
    expect(withStart.map((c) => c.id).sort()).toEqual(["C4.05", "C6.04", "D2.41"]);
    // The way is held to the ids of the code's list, each with the number of the lead's mail that put it there
    // (B1082 (2): "No row joins the list without a number of mine"). C6.04 was bought Dec 5, 2026, 2:28 PM MT, and
    // the tool wrote its wordless start before any mail named it: this owner's fault, told; B1082 (1) said yes.
    expect(WORDLESS_START.rows).toEqual([{ id: "C4.05", by: "B827" }, { id: "D2.41", by: "B854" }, { id: "C6.04", by: "B1082" }]);
    const asked = new Set(["C4.05", "C6.04", "D2.38"]);
    expect(mayHaveWordlessStart("C4.05", asked)).toBe(true);
    expect(mayHaveWordlessStart("C6.04", asked)).toBe(true);
    expect(mayHaveWordlessStart("D2.38", asked)).toBe(false); // asked for by the script, not named by the lead
    expect(mayHaveWordlessStart("D2.41", asked)).toBe(false); // named by the lead, not asked for by the script
    expect(wordlessRuleOf("C4.05")).toBe(WORDLESS_START.rule);
    expect(wordlessRuleOf("C6.04")).toContain("B1082 (1)");
    expect(wordlessRuleOf("D2.38")).toBeNull();
    const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
    const inList = Object.entries(list.items as Record<string, { timing?: { wordlessStart?: unknown } }>).filter(([, e]) => e.timing?.wordlessStart).map(([id]) => id).sort();
    expect(inList).toEqual(["C4.05", "C6.04", "D2.41"]);
    expect(withStart.find((c) => c.id === "C6.04").timing.wordlessStart.rule).toContain("B1082 (1)");
    expect(withStart.find((c) => c.id === "C4.05").timing.wordlessStart.rule).toBe(WORDLESS_START.rule);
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
    // E5.08, the third row of that shape (the lead's mail B953 (4)): it may carry the field, the floor of B544 (5)
    // not moved. Its hearing writes no syllable before its words and gives the word "I" no length, so nothing places
    // its words: it carries no field and stays held out of the game's list.
    const e = JSON.parse(readFileSync("audio/voice/cuts/E5.08.json", "utf8"));
    expect(e.timing.passed).toBe(false);
    expect(e.timing.wordlessStart).toBeUndefined();
    expect(heldForItsWords(e)).toBe(true);
    expect(items["E5.08"]).toBeUndefined();
  });

  it("a hearing whose words lie outside the file's sound, or across a silence, places nothing", () => {
    const outside = heardWords.map((w) => ({ ...w, start: w.start + 1, end: w.end + 1 }));
    expect(timeRow(line(came), { words: badTool() }, snd, TIMING, { hearings: [{ model: "small.en", words: outside }] }).state).toBe(STATE.untimed);
    const across = sound(0.08, 1.75, [[0.08, 1.3], [1.5, 1.75]]);
    const wide = heardWords.map((w, i) => (i === 4 ? { ...w, start: 1.26, end: 1.7 } : w));
    expect(timeRow(line(came), { words: badTool() }, across, TIMING, { hearings: [{ model: "small.en", words: wide }] }).state).toBe(STATE.untimed);
  });

  it("a line of three words or fewer is never placed by a hearing: it ships the service's times, not passed", () => {
    const three = chars("Look at you.", 0.1, 0.08);
    const bad = tool("Look at you.", 0.1, 0.08, 0.02).map((w, i) => (i === 2 ? { ...w, score: 0 } : w));
    const heard3 = [{ w: "Look", start: 0.1, end: 0.4 }, { w: "at", start: 0.45, end: 0.6 }, { w: "you.", start: 0.65, end: 0.95 }];
    const v = timeRow(line(three), { words: bad }, sound(0.08, 1.1), TIMING, { hearings: [{ model: "small.en", words: heard3 }] });
    expect(v.state).toBe(STATE.untimed);
    expect(v.passed).toBe(false);
  });

  it("a row the tool places itself never reads the hearing", () => {
    const v = timeRow(line(came), { words: tool(text, 0.1, 0.08, 0.02) }, snd, TIMING, { hearings: [{ model: "small.en", words: heardWords.map((w) => ({ ...w, start: w.start + 0.05 })) }] });
    expect([STATE.asCame, STATE.again]).toContain(v.state);
    expect(v.secondWay).toBeUndefined();
    expect(v.by).not.toContain(BY.heard);
  });

  it("the hold: only a line of the lines without a voice, with more than three words, whose timing did not pass", () => {
    const wt = (n: number) => Array.from({ length: n }, (_, i) => ({ w: `w${i}`, start: i, end: i + 0.5 }));
    expect(isRestCut({ of: "rest9" })).toBe(true);
    expect(isRestCut({ piece: "rest.A13.m02" })).toBe(true);
    expect(isRestCut({ piece: "scene.A7" })).toBe(false);
    expect(heldForItsWords({ of: "rest9", kind: "line", timing: { passed: false }, wordTimes: wt(4) })).toBe(true);
    expect(heldForItsWords({ piece: "rest.A13.m02", kind: "line", timing: { passed: false }, wordTimes: wt(7) })).toBe(true);
    expect(heldForItsWords({ of: "rest9", kind: "line", timing: { passed: false }, wordTimes: wt(3) })).toBe(false);
    expect(heldForItsWords({ of: "rest9", kind: "line", timing: { passed: true }, wordTimes: wt(7) })).toBe(false);
    expect(heldForItsWords({ piece: "scene.A7", kind: "line", timing: { passed: false }, wordTimes: wt(7) })).toBe(false);
  });

  it("a row placed by the second way is on the list to listen to first, with the rule's name", () => {
    const flags = timingFlags({ timing: { passed: true, state: STATE.second, why: "x", secondWay: { model: "small.en", rule: SECOND_WAY.rule }, firstWordAfterSound: 0, toleranceSeconds: 0.1 } });
    expect(flags.length).toBe(1);
    expect(flags[0]).toContain(TIMING_SECOND_WAY);
    expect(flags[0]).toContain("B544 (5)");
  });
});
