// kit/addenda/009, section 4 (M23, Decisions B44 and B48): a row whose timing lies outside the tolerance is timed
// again by the pinned forced aligner, and what ships says, row by row, whether its timing passed. The rule is pure
// (pipeline/sound/lib/retime.mjs) and is tested here on made-up numbers; the ship step is tested on a kept cut of
// the repo with the aligner's kept answer (audio/records/aligned.json), so the test needs no tool and makes no call.
import { afterAll, describe, expect, it } from "vitest";
import { voiceStem } from "./B16829/inventory";
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { TIMING, STATE, BY, SECOND_WAY, ENVELOPE, HEARD_WORDS, namedForSecondWay, namedRuleOf, namedForEnvelope, namedForHeardWords, firstWordFromSound, startsAfterSilence, afterSilenceRuleOf, unknownOf, afterSilence, timeRow, toolFault, fitToSound, charactersFromAligned, heardAsToolWords, leadingSyllables, WORDLESS_START, mayHaveWordlessStart, wordlessRuleOf, measuredWordlessStart, RULED_PLACED, RULED_TAKES, FIRST_TAKES, missedOnWords, shipsByFirstTake, shipsByRuledTake, placedByRuling, wordsOfTiming, soundOfSamples, OUTSIDE_WORDS, soundOutsideWords, loudestIn, FIRST_WORD_START, ruledFirstWordStart, withFirstWordStart } from "../pipeline/sound/lib/retime.mjs";
// @ts-expect-error a plain module with no types
import { readAligned, firstWordGap, heldForItsWords, isRestCut, soundOfFile } from "../pipeline/sound/timing.mjs";
// @ts-expect-error a plain module with no types
import { shipVoice, setsOf, gameManifest, listenFirstOf, timingFlags, TIMING_NOT_PASSED, TIMING_LATE, TIMING_SECOND_WAY, TIMING_ENVELOPE, TIMING_HEARD_WORDS, TIMING_RULED, RULED_TAKE, FIRST_TAKE_MISSED, ruledTakeFlags, VOICE_ORDER } from "../pipeline/sound/lib/ship.mjs";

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
        const file = join(root, "public/audio", set.dir, "voice", `${voiceStem(id)}.json`);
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

  it("the named rows are the seven the hearing placed on Dec 5, 2026, the two of B1368 (Dec 6, 2026) and C11.13 of B2655 (2) (Dec 7, 2026), and no other; D1.13, A3.16, D1.157 and C11.13 carry their own mails", () => {
    expect(SECOND_WAY.named.rows).toEqual(["A3.16", "A9.11", "A9.20", "A13.06", "B6.04", "C11.06", "D1.13", "D1.17", "D1.157", "C11.13"]);
    expect(namedRuleOf("C11.13")).toContain("B2655 (2)");
    expect(namedForSecondWay("C11.13")).toBe(true);
    expect(namedForSecondWay("D3.23")).toBe(false);
    expect(SECOND_WAY.named.rule).toContain("B1301 (2)");
    expect(namedRuleOf("A9.11")).toBe(SECOND_WAY.named.rule);
    expect(namedRuleOf("D1.13")).toContain("B1315 (5)");
    expect(namedRuleOf("A3.16")).toContain("B1368 (1)");
    expect(namedRuleOf("D1.157")).toContain("B1368 (3)");
    expect(namedForSecondWay("A9.11")).toBe(true);
    expect(namedForSecondWay("A3.16")).toBe(true);
    expect(namedForSecondWay("D1.157")).toBe(true);
    expect(namedForSecondWay("A10.30")).toBe(false);
  });

  // The lead's ruling B1368 (1), Dec 6, 2026, 1:15 AM MT (A3.16, Sal, "Forty to you."): "the one line joins the rule
  // in pipeline/sound/lib/retime.mjs with its test: a hearing's word that holds a measured silence longer than the
  // tolerance starts at that silence's end. The test fails without the line (one mutation)." The numbers are the
  // row's own as measured: the file sounds 0.03 to 1.63 s with a silence 0.76 to 0.89 s; the hearing laid its
  // middle word from 0.56 to 1.14 s, across it.
  describe("a hearing's word that holds a measured silence starts at the silence's end (the lead's ruling B1368 (1))", () => {
    const three = "Forty to you.";
    const cameThree = chars(three, 0.05, 0.1);
    const badThree = () => tool(three, 0.2, 0.06, 0.12).map((w, i, all) => (i === all.length - 1 ? { ...w, score: 0 } : w));
    const heardThree = [
      { w: "Forty", start: 0, end: 0.56 },
      { w: "to", start: 0.56, end: 1.14 },
      { w: "you.", start: 1.14, end: 1.4 },
    ];
    const s3 = sound(0.03, 1.63, [[0.03, 0.76], [0.89, 1.63]]);
    const hearings = [{ model: "small.en", words: heardThree }];

    it("named and without the line the hearing is refused, one word across a silence; with the line the three words are placed and the row's record says what moved and what stays UNKNOWN", () => {
      const without = timeRow(line(cameThree), { words: badThree() }, s3, TIMING, { hearings, named: true, rule: namedRuleOf("A3.16") });
      expect(without.passed).toBe(false);
      expect(without.state).toBe(STATE.untimed);
      const v = timeRow(line(cameThree), { words: badThree() }, s3, TIMING, { hearings, named: true, rule: namedRuleOf("A3.16"), afterSilence: true, afterSilenceRule: SECOND_WAY.named.afterSilence.rule, unknown: unknownOf("A3.16") });
      expect(v.passed).toBe(true);
      expect(v.state).toBe(STATE.second);
      expect(v.wordTimes).toEqual([
        { w: "Forty", start: 0.03, end: 0.56 },
        { w: "to", start: 0.89, end: 1.14 },
        { w: "you.", start: 1.14, end: 1.4 },
      ]);
      expect(v.secondWay).toEqual({ model: "small.en", rule: namedRuleOf("A3.16"), tried: ["small.en"], afterSilence: { rule: SECOND_WAY.named.afterSilence.rule, words: [{ w: "to", from: 0.56, to: 0.89, silence: 0.13 }] }, unknown: unknownOf("A3.16") });
      expect(v.why).toContain("B1368 (1)");
      expect(v.why).toContain('"to" starts at the end of the silence of 0.13 s it held, 0.89 s and not 0.56 s');
      expect(v.characters.map((c: Ch) => c.c).join("")).toBe(three);
      expect(unknownOf("A3.16")).toContain("stays UNKNOWN");
      expect(unknownOf("A3.16")).toContain("1.14 s by the hearing, 1.23 s by the service");
      expect(unknownOf("A9.11")).toBeNull();
      const flags = timingFlags({ timing: { passed: true, state: STATE.second, why: v.why, secondWay: v.secondWay, firstWordAfterSound: 0, toleranceSeconds: 0.1, words: v.wordTimes, sound: { from: 0.03, to: 1.63 } } });
      expect(flags.length).toBe(1);
      expect(flags[0]).toContain(TIMING_SECOND_WAY);
      expect(flags[0]).toContain("stays UNKNOWN between the tools");
    });

    it("the step itself: the word's letters are spread again over what is left; a silence within the tolerance, or one the word ends in, moves nothing", () => {
      const as = heardAsToolWords(cameThree, heardThree);
      const stepped = afterSilence(as, s3);
      expect(stepped.moved).toEqual([{ w: "to", from: 0.56, to: 0.89, silence: 0.13 }]);
      expect(stepped.words[0]).toBe(as[0]);
      expect(stepped.words[2]).toBe(as[2]);
      expect(stepped.words[1].start).toBe(0.89);
      expect(stepped.words[1].end).toBe(1.14);
      expect(stepped.words[1].letters[0].start).toBeCloseTo(0.89, 6);
      expect(stepped.words[1].letters[0].end).toBeCloseTo(1.015, 6);
      expect(stepped.words[1].letters[1].end).toBeCloseTo(1.14, 6);
      // A silence of 0.08 s, within the tolerance: nothing moves.
      expect(afterSilence(as, sound(0.03, 1.63, [[0.03, 0.76], [0.84, 1.63]])).moved).toEqual([]);
      // A word that ends in the silence (0.56 to 1.14 s, the sound comes back at 1.2 s): not moved, and toolFault names it.
      const endsIn = sound(0, 1.63, [[0, 0.76], [1.2, 1.63]]);
      expect(afterSilence(as, endsIn).moved).toEqual([]);
      expect(toolFault({ words: as }, 3, endsIn)).toContain("holds a measured silence");
      // Two silences inside one word: it starts at the end of the last.
      const twice = afterSilence([{ ...as[1], start: 0.3, end: 1.4 }], sound(0.03, 1.63, [[0.03, 0.4], [0.55, 0.76], [0.89, 1.63]]));
      expect(twice.moved.map((m: { to: number }) => m.to)).toEqual([0.89]);
    });

    it("the rows are the lead's two, A3.16 and D1.157, and C11.13, which he named to be placed at no credits (B2655 (2)), and no other: B3.05, whose word holds its silence inside itself, stays held (B1214)", () => {
      expect(SECOND_WAY.named.afterSilence.rows).toEqual(["A3.16", "D1.157", "C11.13"]);
      expect(afterSilenceRuleOf("A3.16")).toBe(SECOND_WAY.named.afterSilence.rule);
      expect(afterSilenceRuleOf("C11.13")).toContain("B2655 (2)");
      expect(afterSilenceRuleOf("C11.13")).toContain("B1368 (1)");
      expect(startsAfterSilence("C11.13")).toBe(true);
      expect(SECOND_WAY.named.afterSilence.rule).toContain("B1368 (1)");
      expect(startsAfterSilence("A3.16")).toBe(true);
      expect(startsAfterSilence("D1.157")).toBe(true);
      expect(startsAfterSilence("B3.05")).toBe(false);
      expect(startsAfterSilence("A9.11")).toBe(false);
      expect(namedForSecondWay("B3.05")).toBe(false);
    });

    it("a hearing told its language says so in the row: the model and the language handed over (B1368 (3))", () => {
      const v = timeRow(line(cameThree), { words: badThree() }, s3, TIMING, { hearings: [{ model: "small", language: "sv", words: heardThree }], named: true, rule: namedRuleOf("D1.157"), afterSilence: true });
      expect(v.passed).toBe(true);
      expect(v.by).toBe(`${BY.heard} (small, told the language sv)`);
      expect(v.secondWay.model).toBe("small");
      expect(v.secondWay.language).toBe("sv");
      expect(v.secondWay.rule).toContain("B1368 (3)");
      expect(v.secondWay.unknown).toBeUndefined();
    });
  });

  // The lead's ruling B1368 (2), Dec 6, 2026, 1:15 AM MT (A10.30, Donnie, "Aw, man.", which both hearings wrote
  // "Oh, man."): "the aligner is given the words both hearings wrote and its two times go on the row's two words by
  // their place; the caption stays as B1165 has it. ... the first word starts at the file's first sounding slice
  // (0.03 s) and ends where the aligner ends it (0.483 s)." The numbers are the row's own as measured.
  describe("the aligner given the words the hearings wrote (the lead's ruling B1368 (2))", () => {
    const aw = "Aw, man.";
    const cameAw = chars(aw, 0.05, 0.15);
    const badAw = () => tool(aw, 0.3, 0.1, 0.2).map((w) => ({ ...w, score: 0.01 }));
    const sAw = sound(0.03, 1.51);
    const word = (n: number, w: string, start: number, end: number, score: number): ToolWord => {
      const ls = [...w].map((c, at) => ({ c, at })).filter((l) => /[\p{L}\p{N}]/u.test(l.c));
      const each = (end - start) / ls.length;
      return { n, w, start, end, score, letters: ls.map((l, i) => ({ ...l, start: start + i * each, end: start + (i + 1) * each })) };
    };
    const heardAligned = (first = 0.844) => ({ words: [word(0, "Oh,", 0.382, 0.483, first), word(1, "man.", 0.725, 1.268, 0.206)] });
    const handed = (more: object = {}) => ({ rule: HEARD_WORDS.rule, text: "Oh, man.", models: ["small.en", "medium.en"], aligned: heardAligned(), firstWordFromSound: true, firstRule: HEARD_WORDS.firstWordFromSound.rule, ...more });
    const hearings = [{ model: "small.en", words: [{ w: "Oh,", start: 0, end: 0.48 }, { w: "man.", start: 0.94, end: 1.0 }] }];

    it("its times go on the row's words by their place, the caption's letters stay, and the first word starts at the file's first sounding slice by ruling", () => {
      const none = timeRow(line(cameAw), { words: badAw() }, sAw, TIMING, { hearings });
      expect(none.passed).toBe(false);
      expect(none.state).toBe(STATE.untimed);
      const v = timeRow(line(cameAw), { words: badAw() }, sAw, TIMING, { hearings, heardWords: handed() });
      expect(v.passed).toBe(true);
      expect(v.state).toBe(STATE.heardWords);
      expect(v.by).toBe(BY.heardWords);
      expect(v.wordTimes).toEqual([
        { w: "Aw,", start: 0.03, end: 0.483 },
        { w: "man.", start: 0.725, end: 1.268 },
      ]);
      expect(v.characters.map((c: Ch) => c.c).join("")).toBe(aw);
      expect(v.heardWords).toEqual({ rule: HEARD_WORDS.rule, text: "Oh, man.", models: ["small.en", "medium.en"], scores: [0.844, 0.206], firstWordStart: { from: 0.382, to: 0.03, rule: HEARD_WORDS.firstWordFromSound.rule } });
      expect(v.why).toContain("B1368 (2)");
      expect(v.why).toContain("a ruling, not a tool's reading");
      const flags = timingFlags({ timing: { passed: true, state: STATE.heardWords, why: v.why, heardWords: v.heardWords, firstWordAfterSound: 0, toleranceSeconds: 0.1, words: v.wordTimes, sound: { from: 0.03, to: 1.51 } } });
      expect(flags.length).toBe(1);
      expect(flags[0]).toContain(TIMING_HEARD_WORDS);
      expect(flags[0]).toContain("is a ruling and not a tool's reading: UNKNOWN to the build what sounds from 0.03 to 0.382 s");
      expect(flags[0]).toContain("the caption is the script's and is not changed");
    });

    it("without the ruling on the first word it starts where the aligner starts it; an aligner not sure of the heard words, or a silence before its first word, places nothing", () => {
      const plain = timeRow(line(cameAw), { words: badAw() }, sAw, TIMING, { hearings, heardWords: handed({ firstWordFromSound: false }) });
      expect(plain.wordTimes[0]).toEqual({ w: "Aw,", start: 0.382, end: 0.483 });
      expect(plain.heardWords.firstWordStart).toBeUndefined();
      const unsure = timeRow(line(cameAw), { words: badAw() }, sAw, TIMING, { hearings, heardWords: handed({ aligned: heardAligned(0.05) }) });
      expect(unsure.passed).toBe(false);
      expect(unsure.state).toBe(STATE.untimed);
      // The file's first sound and the aligner's first word lie on two sides of a silence of 0.2 s: one word is not said across it.
      const holed = timeRow(line(cameAw), { words: badAw() }, sound(0.03, 1.51, [[0.03, 0.1], [0.3, 1.51]]), TIMING, { hearings, heardWords: handed() });
      expect(holed.passed).toBe(false);
      // The aligner placed one word of the two: nothing is placed.
      const short = timeRow(line(cameAw), { words: badAw() }, sAw, TIMING, { hearings, heardWords: handed({ aligned: { words: [word(0, "Oh,", 0.382, 0.483, 0.844)] } }) });
      expect(short.passed).toBe(false);
    });

    it("the rows are a list of the lead's: A10.30 and no other", () => {
      expect(HEARD_WORDS.rows).toEqual(["A10.30"]);
      expect(HEARD_WORDS.firstWordFromSound.rows).toEqual(["A10.30"]);
      expect(HEARD_WORDS.rule).toContain("B1368 (2)");
      expect(HEARD_WORDS.rule).toContain("B1165");
      expect(namedForHeardWords("A10.30")).toBe(true);
      expect(firstWordFromSound("A10.30")).toBe(true);
      expect(namedForHeardWords("A3.16")).toBe(false);
      expect(namedForSecondWay("A10.30")).toBe(false);
      expect(namedForEnvelope("A10.30")).toBe(false);
    });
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
    expect(withStart.map((c) => c.id).sort()).toEqual(["B3.05", "C4.05", "C6.04", "D2.41", "E5.08"]);
    // The way is held to the ids of the code's list, each with the number of the lead's mail that put it there
    // (B1082 (2): "No row joins the list without a number of mine"). C6.04 was bought Dec 5, 2026, 2:28 PM MT, and
    // the tool wrote its wordless start before any mail named it: this owner's fault, told; B1082 (1) said yes.
    // B3.05 joined by the lead's mail B1200 (b), Dec 5, 2026, with its MEASURED span: "the row goes on the
    // wordless-start list with its measured span (0.03 to 1.24 s)". It was held out (its "stung." holds a
    // silence of 0.12 s) until the lead's ruling B2143 (2), Dec 6, 2026, placed it with the aligner's times as
    // they stand: its file carries the MEASURED start now, and the lists below hold four.
    // E5.08 joined by the lead's ruling B2180 (2), Dec 6, 2026, 11:22 PM MT: "add its wordless start, MEASURED (the
    // file's first sound to the first word at 1.263 s), row first, as B3.05 carries its own." Its file sounds
    // without a break from 0.03 s past the first word (one run, 0.03 to 1.56 s, MEASURED), so its span ends at the
    // first word's start and not at a silence before it (`toFirstWord`).
    expect(WORDLESS_START.rows).toEqual([{ id: "C4.05", by: "B827" }, { id: "D2.41", by: "B854" }, { id: "C6.04", by: "B1082" }, { id: "B3.05", by: "B1200", span: { start: 0.03, end: 1.24 } }, { id: "E5.08", by: "B2180", span: { start: 0.03, end: 1.263 }, toFirstWord: true }]);
    expect(wordlessRuleOf("B3.05")).toContain("B1200 (b)");
    expect(wordlessRuleOf("E5.08")).toContain("B2180 (2)");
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
    expect(inList).toEqual(["B3.05", "C4.05", "C6.04", "D2.41", "E5.08"]);
    expect(withStart.find((c) => c.id === "C6.04").timing.wordlessStart.rule).toContain("B1082 (1)");
    expect(withStart.find((c) => c.id === "C4.05").timing.wordlessStart.rule).toBe(WORDLESS_START.rule);
    // B1200 (b): the span of B3.05 is read off its own file. It runs from the file's first sounding slice to the end
    // of the last sounding run that ends before the row's first word, and it must be the span the lead named.
    const b305 = JSON.parse(readFileSync("audio/voice/cuts/B3.05.json", "utf8"));
    const sound305 = soundOfFile("audio/voice/cuts/B3.05.wav");
    const asked305 = new Set(["B3.05"]);
    expect(measuredWordlessStart("B3.05", sound305, b305.wordTimes, asked305)).toEqual({ start: 0.03, end: 1.24, measured: true, rule: "the lead's mail B1200 (b), Dec 5, 2026" });
    expect(measuredWordlessStart("B3.05", sound305, b305.wordTimes, new Set())).toBeNull(); // not asked for by the script
    expect(measuredWordlessStart("C4.05", sound305, b305.wordTimes, new Set(["C4.05"]))).toBeNull(); // a row with no span of the lead's
    expect(measuredWordlessStart("B3.05", { ...sound305, from: 0.2, runs: [[0.2, 1.24], ...sound305.runs.slice(2)] }, b305.wordTimes, asked305)).toBeNull(); // another file: not the span he named
    expect(measuredWordlessStart("B3.05", sound305, [], asked305)).toBeNull();
    const syllables: string[] = JSON.parse(readFileSync("config/showcase.json", "utf8")).elevenlabs.checks.sameWords.wordless.syllables;
    const items = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")).items;
    for (const c of withStart) {
      const ws = c.timing.wordlessStart;
      expect(c.timing.passed, c.id).toBe(true);
      expect(ws.start, c.id).toBe(c.timing.sound.from);
      // A start the lead named by its MEASURED span (B3.05, B1200 (b)) ends where the file's sound before the first
      // word ends, not at the word, and holds no syllable: no hearing wrote one.
      if (ws.measured) expect(ws.end, c.id).toBeLessThanOrEqual(c.wordTimes[0].start);
      else expect(ws.end, c.id).toBe(c.wordTimes[0].start);
      expect(ws.end, c.id).toBeGreaterThan(ws.start);
      for (const s of ws.syllables ?? []) expect(syllables, c.id).toContain(String(s.w).toLowerCase().replace(/[^a-z]/g, ""));
      expect(Boolean(ws.measured), c.id).toBe(c.id === "B3.05" || c.id === "E5.08");
      // The note beside a MEASURED start names no hearing and no syllable: none wrote it.
      if (ws.measured) { expect(ws.note, c.id).not.toMatch(/as the hearing places it|every syllable/); expect(ws.note, c.id).toContain("MEASURED"); expect(ws.note, c.id).toContain("UNKNOWN"); }
      else expect(ws.note, c.id).toContain("as the hearing places it");
      expect(heldForItsWords(c), c.id).toBe(false);
      expect(items[c.id].timing.wordlessStart, c.id).toEqual({ start: ws.start, end: ws.end, heard: ws.heard, ...(ws.measured ? { measured: true } : {}) });
    }
    // E5.08, the third row of that shape (the lead's mail B953 (4)). No hearing places its words (its hearing writes
    // no syllable before them and gives the word "I" no length); since the lead's ruling B2143 (2), Dec 6, 2026, it
    // is in the game's list by the aligner's times as they stand, and since his ruling B2180 (2) it carries its
    // wordless start, MEASURED on its own file: from the file's first sounding slice to its first word's start.
    const e = JSON.parse(readFileSync("audio/voice/cuts/E5.08.json", "utf8"));
    const sound508 = soundOfFile("audio/voice/cuts/E5.08.wav");
    const asked508 = new Set(["E5.08"]);
    expect(measuredWordlessStart("E5.08", sound508, e.wordTimes, asked508)).toEqual({ start: 0.03, end: 1.263, measured: true, rule: "the lead's ruling B2180 (2), Dec 6, 2026" });
    expect(sound508.runs[0][0]).toBe(0.03);
    expect(sound508.runs[0][1]).toBeGreaterThan(e.wordTimes[0].start); // no silence between the sound and the word
    expect(measuredWordlessStart("E5.08", sound508, e.wordTimes, new Set())).toBeNull(); // not asked for by the script
    expect(measuredWordlessStart("E5.08", sound508, [{ ...e.wordTimes[0], start: 1.4 }, ...e.wordTimes.slice(1)], asked508)).toBeNull(); // other times: not the span he named
    expect(measuredWordlessStart("E5.08", { ...sound508, from: 0.2, runs: [[0.2, 1.56], ...sound508.runs.slice(1)] }, e.wordTimes, asked508)).toBeNull(); // another file
    expect(e.timing.wordlessStart).toMatchObject({ start: 0.03, end: 1.263, heard: "", measured: true });
    expect(mayHaveWordlessStart("E5.08", asked508)).toBe(true);
    expect(e.timing.state).toBe(STATE.ruled);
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

describe("a sound outside the row's words is written into its timing (the lead's ruling B1398 (4)(b), Dec 6, 2026, 2:41 AM MT)", () => {
  const words = (first: number, lastEnd: number): Word[] => [{ w: "Well", start: first, end: first + 0.2 }, { w: "played.", start: lastEnd - 0.3, end: lastEnd }];

  it("the number is the 0.5 s of the lead's reading B1375, and the rule names his mail", () => {
    expect(OUTSIDE_WORDS.seconds).toBe(0.5);
    expect(OUTSIDE_WORDS.rule).toContain("B1398 (4)(b)");
    expect(OUTSIDE_WORDS.unknown).toContain("UNKNOWN");
  });

  it("a file that sounds for over 0.5 s after its last word has the stretch written: from the word's end to the file's last sounding slice", () => {
    expect(soundOutsideWords(words(0.05, 1.2), sound(0.03, 1.74, [[0.03, 1.21], [1.38, 1.74]]))).toEqual({ after: { start: 1.2, end: 1.74, sounds: 0.37 } });
    // 0.5 s is not over 0.5 s; nor is less
    expect(soundOutsideWords(words(0.05, 1.24), sound(0.03, 1.74))).toBeNull();
    expect(soundOutsideWords(words(0.05, 1.6), sound(0.03, 1.74))).toBeNull();
  });

  it("the same before the first word, only for a row whose script asks for no wordless sound there", () => {
    expect(soundOutsideWords(words(0.91, 1.95), sound(0.03, 2.12), false)).toEqual({ before: { start: 0.03, end: 0.91, sounds: 0.88 } });
    expect(soundOutsideWords(words(0.91, 1.95), sound(0.03, 2.12), true)).toBeNull();
    // a row with a `sound_lead` still has a stretch after its last word written
    expect(soundOutsideWords(words(0.91, 1.95), sound(0.03, 2.8), true)).toEqual({ after: { start: 1.95, end: 2.8, sounds: 0.85 } });
    expect(soundOutsideWords(words(0.91, 1.95), sound(0.03, 2.8), false)).toEqual({ before: { start: 0.03, end: 0.91, sounds: 0.88 }, after: { start: 1.95, end: 2.8, sounds: 0.85 } });
  });

  it("a row with no placed word, or a file that does not sound, has none; without the runs the whole stretch counts as sounding", () => {
    expect(soundOutsideWords([], sound(0.03, 2.12))).toBeNull();
    expect(soundOutsideWords(words(0.91, 1.95), { from: 0, to: 0, runs: [], seconds: 2 })).toBeNull();
    expect(soundOutsideWords(words(0.91, 1.95), { from: 0.03, to: 2.12 })).toEqual({ before: { start: 0.03, end: 0.91, sounds: 0.88 } });
  });

  it("the loudest slice of a stretch is measured on the samples: where it starts and how far under the file's peak", () => {
    // 1 s at 1,000 samples a second, slices of 0.01 s: the file's peak (10,000) at 0.2 s, a sound of 1,000 at 0.7 s, 100 at 0.8 s
    const samples = new Int16Array(1000);
    samples[205] = 10000; samples[703] = -1000; samples[713] = 1000; samples[801] = 100;
    expect(loudestIn(samples, 1000, 0.5, 1)).toEqual({ at: 0.7, dbUnderPeak: 20 });
    expect(loudestIn(samples, 1000, 0.75, 1)).toEqual({ at: 0.8, dbUnderPeak: 40 });
    expect(loudestIn(samples, 1000, 0, 1)).toEqual({ at: 0.2, dbUnderPeak: 0 });
    // a stretch with no sample over 0, a stretch that holds no whole slice, a silent file: none
    expect(loudestIn(samples, 1000, 0.85, 1)).toBeNull();
    expect(loudestIn(samples, 1000, 0.701, 0.709)).toBeNull();
    expect(loudestIn(new Int16Array(1000), 1000, 0, 1)).toBeNull();
  });

  describe("it is written by ship, into the cut's JSON, the timing file and the game's list", () => {
    const dir = mkdtempSync(join(tmpdir(), "sound-outside-"));
    afterAll(() => rmSync(dir, { recursive: true, force: true }));
    const config = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8"));
    const format = JSON.parse(readFileSync(join(root, "audio/FORMAT.json"), "utf8"));
    const ctx = { root: dir, cutsDir: join(dir, "audio/voice/cuts"), shipDir: join(dir, "public/audio"), sets: setsOf(format), checks: config.elevenlabs.checks, truePeakMaxDb: config.mix.truePeakMaxDb, workDir: join(dir, "out/work"), timing: { run: false, data: readAligned() } };
    mkdirSync(ctx.cutsDir, { recursive: true });
    const cuts = join(root, "audio/voice/cuts");

    it("D1.158's kept cut, shipped under another name: 0.629 s of the file after \"that?\" with no word placed there", () => {
      const kept = JSON.parse(readFileSync(join(cuts, "D1.158.json"), "utf8"));
      copyFileSync(join(cuts, "D1.158.wav"), join(ctx.cutsDir, "AFTER.wav"));
      const { timing: _t, wordTimes: _w, ...rest } = kept;
      writeFileSync(join(ctx.cutsDir, "AFTER.json"), JSON.stringify({ ...rest, id: "AFTER" }));
      const e = shipVoice("AFTER", ctx) as { timing: { passed: boolean; sound: { from: number; to: number }; words: Word[]; soundOutsideWords?: { before?: object; after?: { start: number; end: number; sounds: number; loudest: { at: number; dbUnderPeak: number } } } }; files: Record<string, { timing: string }> };
      expect(e.timing.passed).toBe(true);
      const last = e.timing.words[e.timing.words.length - 1];
      expect(e.timing.soundOutsideWords).toMatchObject({ after: { start: last.end, end: e.timing.sound.to, sounds: 0.369 } });
      expect(Object.keys(e.timing.soundOutsideWords!)).toEqual(["after"]);
      // the stretch's loudest slice: inside the stretch, within the 40 dB under the file's peak that count as sound
      const loudest = e.timing.soundOutsideWords!.after!.loudest;
      expect(loudest.at).toBeGreaterThanOrEqual(last.end);
      expect(loudest.at).toBeLessThan(e.timing.sound.to);
      expect(loudest.dbUnderPeak).toBeGreaterThan(0);
      expect(loudest.dbUnderPeak).toBeLessThanOrEqual(TIMING.silenceDbUnderPeak);
      expect(e.timing.sound.to - last.end).toBeGreaterThan(OUTSIDE_WORDS.seconds);
      // the cut's own JSON and the timing file that ships say the rule and what is UNKNOWN; no word time moved
      const cut = JSON.parse(readFileSync(join(ctx.cutsDir, "AFTER.json"), "utf8"));
      expect(cut.timing.soundOutsideWords).toMatchObject({ after: e.timing.soundOutsideWords!.after, seconds: 0.5, rule: OUTSIDE_WORDS.rule, unknown: OUTSIDE_WORDS.unknown });
      expect(cut.wordTimes).toEqual(kept.wordTimes);
      for (const set of ctx.sets) expect(JSON.parse(readFileSync(join(dir, e.files[set.name].timing), "utf8")).timing.soundOutsideWords.after).toEqual(e.timing.soundOutsideWords!.after);
      const item = gameManifest({ sets: { [ctx.sets[0].name]: { extension: ctx.sets[0].ext } }, sfx: [], voice: [e] }).items.AFTER;
      expect(item.timing.soundOutsideWords).toEqual(e.timing.soundOutsideWords);
    });
  });

  describe("what the repo ships now", () => {
    type Timing = { passed: boolean; sound: { from: number; to: number } | null; words: Word[]; soundOutsideWords?: { before?: { start: number; end: number; sounds: number; loudest?: { at: number; dbUnderPeak: number } }; after?: { start: number; end: number; sounds: number; loudest?: { at: number; dbUnderPeak: number } } } };
    const items = (JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { kind: string; timing?: Timing }> }).items;
    const asksLead = new Set((JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8")) as { id: string; sound_lead?: string }[]).filter((l) => l.sound_lead).map((l) => l.id));
    const withField = Object.keys(items).filter((id) => items[id].timing?.soundOutsideWords).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

    // The lead's ruling B1420 (3), Dec 6, 2026, 3:23 AM MT: C11.14's stretch before its first word "is taken as the first
    // sound of Okay drawn out": the word starts there, so the row left this list by his word. Ten rows before, nine now.
    // The lead's ruling B2143 (2), Dec 6, 2026, 10:39 PM MT, placed G4.24 from a take of it: the rule finds 0.513 s of
    // sound before its first word (0.02 to 0.643 s, MEASURED), so the row carries the field. It joined by the rule's
    // own measure when it was placed; the join is named to the lead in the report of that placing.
    // The lead's ruling B2143 (3)(a), Dec 6, 2026: a first take of E8.07 was bought with E8.08 (one scene). The rule
    // finds 0.992 s of sound before its first word (0.03 to 1.022 s, MEASURED; the two hearings wrote the row's
    // words in order and no word before them, STATED by tools; what the sound is: UNKNOWN). It joined by the
    // rule's own measure when it shipped; the join is named to the lead in the report of that buying.
    // The lead's ruling B2638 (2), Dec 7, 2026, 10:25 AM MT (the third group): a first take of C1.03 was bought and
    // shipped. The rule finds 0.287 s of sound after its last word (0.973 to 1.52 s, the loudest slice at 1.06 s,
    // 12.7 dB under the file's peak, MEASURED; the hearing wrote the row's two words and no word after them, STATED
    // by a tool; what the sound is: UNKNOWN). It joined by the rule's own measure when it shipped; the join is named
    // to the lead in the report of that buying.
    it("the rows are the nine of the lead's mails, G4.24, E8.07 and C1.03, by id: six before the first word, six after the last; a row that joins or leaves fails here until a mail names it", () => {
      expect(withField.filter((id) => items[id].timing!.soundOutsideWords!.before)).toEqual(["A10.39", "A12.04", "D2.34", "E8.07", "G4.24", "H1.12"]);
      expect(withField.filter((id) => items[id].timing!.soundOutsideWords!.after)).toEqual(["A7.05", "B1.04", "C1.03", "D1.15", "D1.124", "D1.158"]);
    });

    it("every line whose timing passed carries the field where the rule finds a stretch, with the rule's start and end, and nowhere else", () => {
      let read = 0;
      for (const [id, item] of Object.entries(items)) {
        const t = item.timing;
        if (item.kind !== "line" || !t || t.passed !== true || !t.sound || !t.words.length) { expect(t?.soundOutsideWords, id).toBeUndefined(); continue; }
        read++;
        const want = soundOutsideWords(t.words, t.sound, asksLead.has(id)) as Timing["soundOutsideWords"] | null;
        const got = t.soundOutsideWords ?? null;
        expect(Object.keys(got ?? {}), id).toEqual(Object.keys(want ?? {}));
        for (const side of ["before", "after"] as const) {
          if (!want?.[side]) continue;
          expect([got![side]!.start, got![side]!.end], id).toEqual([want[side]!.start, want[side]!.end]);
          expect(got![side]!.sounds, id).toBeGreaterThan(0);
          expect(got![side]!.sounds, id).toBeLessThanOrEqual(got![side]!.end - got![side]!.start + 1e-9);
          expect(got![side]!.loudest!.at, id).toBeGreaterThanOrEqual(got![side]!.start);
          expect(got![side]!.loudest!.at, id).toBeLessThan(got![side]!.end);
          expect(got![side]!.loudest!.dbUnderPeak, id).toBeLessThanOrEqual(TIMING.silenceDbUnderPeak);
        }
      }
      expect(read).toBeGreaterThan(500);
    });

    it("the cut's own JSON of each of the nine names the rule and what is UNKNOWN, and the timing file that ships holds the same stretch", () => {
      for (const id of withField) {
        const cut = JSON.parse(readFileSync(join(root, `audio/voice/cuts/${id}.json`), "utf8"));
        expect(cut.timing.soundOutsideWords.rule, id).toBe(OUTSIDE_WORDS.rule);
        expect(cut.timing.soundOutsideWords.unknown, id).toBe(OUTSIDE_WORDS.unknown);
        const { before, after } = cut.timing.soundOutsideWords;
        expect({ ...(before ? { before } : {}), ...(after ? { after } : {}) }, id).toEqual(items[id].timing!.soundOutsideWords);
      }
    });
  });
});

describe("the start of a row's first word where the lead ruled it (the lead's ruling B1420 (2) and (3), Dec 6, 2026, 3:23 AM MT)", () => {
  type Letter = { c: string; start: number; end: number };
  const shipped = (id: string) => (JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { timing: { passed: boolean; sound: { from: number; to: number }; words: Word[]; soundOutsideWords?: { before?: { start: number; end: number } } } }> }).items[id].timing;
  const cutOf = (id: string) => JSON.parse(readFileSync(join(root, `audio/voice/cuts/${id}.json`), "utf8")) as { characters: Letter[]; charactersAsCame?: Letter[]; wordTimes: Word[]; timing: { firstWordStart?: { from: number; to: number; asked: number; rule: string; unknown: string } } };
  // The first letter of the first word starts at the ruled start and ends later; what stands before it ends there.
  const firstLetterAt = (id: string, to: number) => {
    const cut = cutOf(id);
    const i = cut.characters.findIndex((ch) => /[\p{L}\p{N}]/u.test(ch.c));
    expect(cut.characters[i].start, id).toBe(to);
    expect(cut.characters[i].end, id).toBeGreaterThan(to);
    for (const ch of cut.characters.slice(0, i)) expect(ch.end, id).toBe(to);
    for (let k = i + 1; k < cut.characters.length; k++) expect(cut.characters[k].start, id + " letter " + k).toBeGreaterThanOrEqual(cut.characters[k - 1].end - 1e-9);
  };

  it("H1.12: the first word starts at 0.96 s and not at 1.202 s; it ends where it ended, no other word moves, and the sound before it stays a sound outside the words", () => {
    expect(Object.keys(FIRST_WORD_START.rows).sort()).toEqual(["C11.14", "H1.12"]); // B1082 (2): the lead alone adds a row
    expect(ruledFirstWordStart("H1.12")!.at).toBe(0.96);
    expect(ruledFirstWordStart("A1.01")).toBeNull();
    const t = shipped("H1.12");
    expect(t.passed).toBe(true);
    expect(t.words.map((w) => [w.w, w.start, w.end])).toEqual([["Ahh!", 0.96, 1.302], ["Cold!", 1.643, 2.044], ["Okay,", 2.565, 2.805], ["okay.", 3.066, 3.326], ["I", 3.887, 3.907], ["probably", 4.128, 4.508], ["had", 4.568, 4.689], ["that", 4.749, 4.869], ["coming.", 4.929, 5.19]]);
    const cut = cutOf("H1.12");
    expect(cut.wordTimes).toEqual(t.words);
    expect(cut.timing.firstWordStart).toMatchObject({ from: 1.202, to: 0.96, asked: 0.96, rule: FIRST_WORD_START.rows["H1.12"].rule, unknown: FIRST_WORD_START.unknown });
    // the sound before the word: from the file's first sounding slice to the word's new start
    expect([t.soundOutsideWords!.before!.start, t.soundOutsideWords!.before!.end]).toEqual([t.sound.from, 0.96]);
    // the rule itself, on made-up letters: the first letter starts earlier and ends where it ended; nothing else moves
    const letters: Letter[] = [{ c: " ", start: 1.2, end: 1.2 }, { c: "A", start: 1.2, end: 1.24 }, { c: "h", start: 1.24, end: 1.3 }, { c: "!", start: 1.3, end: 1.3 }, { c: " ", start: 1.3, end: 1.6 }, { c: "C", start: 1.6, end: 2 }];
    const moved = withFirstWordStart(letters, { from: 0.02, to: 5 }, { at: 0.96, rule: "r" })!;
    expect(moved.firstWordStart).toEqual({ from: 1.2, to: 0.96, asked: 0.96, rule: "r" });
    expect(moved.characters).toEqual([{ c: " ", start: 0.96, end: 0.96 }, { c: "A", start: 0.96, end: 1.24 }, ...letters.slice(2)]);
    expect(wordsOfTiming(moved.characters).map((w: Word) => [w.w, w.start, w.end])).toEqual([["Ah!", 0.96, 1.3], ["C", 1.6, 2]]);
    // nothing to move: no rule, no letter, the start already there, a start not before the first letter's end
    expect(withFirstWordStart(letters, { from: 0.02, to: 5 }, null)).toBeNull();
    expect(withFirstWordStart([{ c: " ", start: 0, end: 0 }], { from: 0.02, to: 5 }, { at: 0.5, rule: "r" })).toBeNull();
    expect(withFirstWordStart(letters, { from: 0.02, to: 5 }, { at: 1.2, rule: "r" })).toBeNull();
    expect(withFirstWordStart(letters, { from: 0.02, to: 5 }, { at: 1.24, rule: "r" })).toBeNull();
    firstLetterAt("H1.12", 0.96);
  });

  it("C11.14: the first word starts where the file first sounds, 0.03 s, for the ruling's 0 s, and not at 0.582 s; no other word moves and the row has no sound before its words any more", () => {
    expect(ruledFirstWordStart("C11.14")!.at).toBe(0);
    const t = shipped("C11.14");
    expect(t.passed).toBe(true);
    expect(t.sound.from).toBe(0.03);
    expect(t.words.map((w) => [w.w, w.start, w.end])).toEqual([["Okay,", 0.03, 0.942], ["fine!", 1.183, 1.584], ["It's", 1.925, 2.045], ["a", 2.085, 2.126], ["good", 2.206, 2.406], ["hand!", 2.507, 2.888], ["Happy?", 3.228, 3.69]]);
    const cut = cutOf("C11.14");
    expect(cut.wordTimes).toEqual(t.words);
    expect(cut.timing.firstWordStart).toMatchObject({ from: 0.582, to: 0.03, asked: 0, rule: FIRST_WORD_START.rows["C11.14"].rule });
    expect(t.soundOutsideWords).toBeUndefined();
    // a word never starts before the file's first sounding slice: 0 s asked, the slice's start given
    const letters: Letter[] = [{ c: "O", start: 0.582, end: 0.722 }, { c: "k", start: 0.722, end: 0.942 }];
    expect(withFirstWordStart(letters, { from: 0.03, to: 3.73 }, { at: 0, rule: "r" })).toEqual({ characters: [{ c: "O", start: 0.03, end: 0.722 }, letters[1]], firstWordStart: { from: 0.582, to: 0.03, asked: 0, rule: "r" } });
    firstLetterAt("C11.14", 0.03);
  });
});

// The lead's ruling B2143 (2), Dec 6, 2026, 10:39 PM MT: seven rows that played with a plate and no sound go into
// the game's list at no credits, listen-first. "Their timing files are written from the aligner's times as they
// stand and marked listen-first with the reason, so the mouth moves with the sound." Only the lead adds a row.
describe("rows placed by the lead's ruling with the aligner's times as they stand (B2143 (2))", () => {
  const text = "Two stacks a bet. It hurts.";
  const came = chars(text, 0.1, 0.05);
  const snd = sound(0.08, 3.0);
  const unsure = () => tool(text, 0.2, 0.05, 0.1).map((w, i) => (i === 2 ? { ...w, score: 0.099 } : w));
  const ruled = { ruled: true, ruledRule: RULED_PLACED.rule, hearings: [], sameWord: (a: string, b: string) => a === b };

  it("the list is the lead's seven rows and no other", () => {
    expect(RULED_PLACED.rows).toEqual(["B3.05", "E2.05", "A6.53", "E5.08", "G3.12", "G4.24", "A6.60"]);
    expect(RULED_PLACED.rule).toContain("B2143 (2)");
    expect([placedByRuling("E2.05"), placedByRuling("A6.60"), placedByRuling("E2.04"), placedByRuling("D2.r02")]).toEqual([true, true, false, false]);
  });

  it("a word the tool is not sure of: a row on the list ships the tool's times and says so; any other row stays not timed", () => {
    const v = timeRow(line(came), { words: unsure() }, snd, TIMING, ruled);
    expect(v.passed).toBe(true);
    expect(v.state).toBe(STATE.ruled);
    expect(v.by).toBe(BY.tool);
    expect(v.wordTimes.map((w: Word) => [w.w, w.start, w.end])).toEqual(unsure().map((w) => [w.w, Math.round(w.start * 1000) / 1000, Math.round(w.end * 1000) / 1000]));
    expect(v.ruled.fault).toContain('not sure of "a" (score 0.099');
    expect(v.ruled.scores).toEqual([0.9, 0.9, 0.099, 0.9, 0.9, 0.9]);
    expect(v.ruled.listenFirst).toBe(true);
    expect(v.why).toContain("B2143 (2)");
    // not on the list: the floor of B544 (5) is not moved
    const not = timeRow(line(came), { words: unsure() }, snd, TIMING, { hearings: [], sameWord: () => true });
    expect([not.passed, not.state]).toEqual([false, STATE.untimed]);
    expect(timeRow(line(came), { words: unsure() }, snd, TIMING, null).passed).toBe(false);
  });

  it("a word that holds a measured silence longer than the tolerance: the same, with that fault named", () => {
    const holed = sound(0.08, 3.0, [[0.08, 0.5], [0.62, 3.0]]);
    const words = tool(text, 0.2, 0.05, 0.1).map((w, i) => (i === 1 ? { ...w, start: 0.45, end: 0.9 } : i === 0 ? { ...w, end: 0.4 } : { ...w, start: w.start + 0.3, end: w.end + 0.3 }));
    const v = timeRow(line(came), { words }, holed, TIMING, ruled);
    expect([v.passed, v.state]).toEqual([true, STATE.ruled]);
    expect(v.ruled.fault).toContain("holds a measured silence of 0.12 s");
  });

  it("the ruling places nothing the tool did not place: a word outside the file's sound, or a word short, stays not timed", () => {
    const outside = unsure().map((w, i, all) => (i === all.length - 1 ? { ...w, start: 3.4, end: 3.6 } : w));
    expect(timeRow(line(came), { words: outside }, snd, TIMING, ruled).state).toBe(STATE.untimed);
    expect(timeRow(line(came), { words: unsure().slice(0, 5) }, snd, TIMING, ruled).state).toBe(STATE.untimed);
    expect(timeRow(line(came), { fault: "no path", words: [] }, snd, TIMING, ruled).state).toBe(STATE.untimed);
  });

  it("a row the tool places with no fault of its own passes as any other row does, and carries no ruled field", () => {
    const v = timeRow(line(came), { words: tool(text, 0.2, 0.05, 0.1) }, snd, TIMING, ruled);
    expect(v.passed).toBe(true);
    expect(v.ruled).toBeUndefined();
    expect(v.state).not.toBe(STATE.ruled);
  });

  it("the flag written on the list names the tool's fault and its scores, and says nobody has heard the row", () => {
    const t = { passed: true, state: STATE.ruled, toleranceSeconds: 0.1, firstWordAfterSound: 0.05, sound: { from: 0.03, to: 1 }, words: [{ w: "a", start: 0.1, end: 0.2 }, { w: "bet.", start: 0.3, end: 0.6 }], ruled: { rule: RULED_PLACED.rule, fault: 'the tool is not sure of "a" (score 0.099)', scores: [0.099, 0.978] } };
    const flags = timingFlags({ timing: t });
    expect(flags).toHaveLength(1);
    expect(flags[0].startsWith(TIMING_RULED)).toBe(true);
    expect(flags[0]).toContain("a 0.099, bet. 0.978");
    expect(flags[0]).toContain("Nobody in the build has heard it");
    expect(timingFlags({ timing: { ...t, ruled: undefined } })).toEqual([]);
  });

  it("the four rows whose cut stood are in the game's list with the tool's times, each listen-first with its fault; B3.05 carries its measured wordless start", () => {
    const m = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
    const faults: Record<string, string> = { "B3.05": '"stung." (2.945 to 3.466 s) holds a measured silence of 0.12 s', "E2.05": 'not sure of "a" (score 0.099', "E5.08": 'not sure of "the" (score 0.065', "G3.12": 'not sure of "pal!" (score 0.069' };
    for (const [id, fault] of Object.entries(faults)) {
      const cut = JSON.parse(readFileSync(join(root, "audio/voice/cuts", `${id}.json`), "utf8"));
      expect([cut.timing.passed, cut.timing.state], id).toEqual([true, STATE.ruled]);
      expect(cut.timing.ruled.fault, id).toContain(fault);
      expect(heldForItsWords(cut), id).toBe(false);
      expect(m.items[id], id).toBeDefined();
      expect(m.items[id].timing.passed, id).toBe(true);
      expect(m.items[id].timing.words.length, id).toBe(cut.wordTimes.length);
      expect((m.notShipped ?? []).some((x: { row: string }) => x.row === id), id).toBe(false);
      const listed = (m.listenFirst ?? []).find((x: { id: string }) => x.id === id);
      expect(listed, id).toBeDefined();
      expect(listed.why.some((w: string) => w.startsWith(TIMING_RULED) && w.includes(fault)), id).toBe(true);
      // the aligner's answer as kept, word for word: no time is moved by hand (B1409 (4))
      const aligned = Object.values(readAligned().files as Record<string, { file: string; words: Word[] }>).find((a) => a.file === `audio/voice/cuts/${id}.wav`);
      expect(aligned, id).toBeDefined();
      cut.wordTimes.forEach((w: Word, i: number) => {
        expect(Math.abs(w.start - aligned!.words[i].start), `${id} ${w.w}`).toBeLessThanOrEqual(TIMING.toleranceSeconds + 0.001);
        expect(Math.abs(w.end - aligned!.words[i].end), `${id} ${w.w}`).toBeLessThanOrEqual(TIMING.toleranceSeconds + 0.001);
      });
    }
    expect(m.items["B3.05"].timing.wordlessStart).toEqual({ start: 0.03, end: 1.24, heard: "", measured: true });
  });

  it("a row with no cut ships by the take the ruling names, and by no other: the ledger's verdict of the take is not rewritten", () => {
    expect(Object.keys(RULED_TAKES.rows)).toEqual(["A6.53", "G4.24"]);
    expect(RULED_TAKES.rows["A6.53"].take).toBe("A6.53.take1.remake"); // "take 2, the one without the doubled word"
    expect(["G4.24.take1", "G4.24.take1.remake"]).toContain(RULED_TAKES.rows["G4.24"].take); // "the better of its two takes by the tools"
    expect(RULED_TAKES.rows["G4.24"].why).toContain("least score");
    const cut = { id: "A6.53", take: "A6.53.take1.remake", ruledTake: { rule: RULED_TAKES.rule } };
    expect(shipsByRuledTake(cut)).toBe(true);
    expect(shipsByRuledTake({ ...cut, take: "A6.53.take1" })).toBe(false); // the other take
    expect(shipsByRuledTake({ ...cut, ruledTake: undefined })).toBe(false); // a cut the ruled road did not write
    expect(shipsByRuledTake({ ...cut, id: "A6.52" })).toBe(false); // a row the lead did not name
    expect(shipsByRuledTake({ id: "E2.05", take: "E2.05.take1", ruledTake: { rule: RULED_TAKES.rule } })).toBe(false); // a ruled row with a cut that stood: the ledger's road
    expect(shipsByRuledTake(null)).toBe(false);
    expect(ruledTakeFlags(null)).toEqual([]);
    expect(ruledTakeFlags({ id: "E2.05" })).toEqual([]); // a cut the ruled road did not write carries no such reason
  });

  it("the three rows that had no cut are in the game's list from the take the ruling names, each listen-first, and their ledger rows stand as they were charged", () => {
    const m = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
    for (const id of ["A6.53", "G4.24"]) {
      const cut = JSON.parse(readFileSync(join(root, "audio/voice/cuts", `${id}.json`), "utf8"));
      expect(shipsByRuledTake(cut), id).toBe(true);
      // the check the ledger says the take missed, as written there
      expect(cut.ruledTake.missed, id).toContain(id === "A6.53" ? "a line voiced alone is not heard with the same other word by both hearings" : "the words heard in each cut file are the row's own words");
      expect(cut.timing.passed, id).toBe(true);
      expect(m.items[id], id).toBeDefined();
      expect(m.items[id].timing.passed, id).toBe(true);
      expect((m.notShipped ?? []).some((x: { row: string }) => x.row === id), id).toBe(false);
      const listed = (m.listenFirst ?? []).find((x: { id: string }) => x.id === id);
      expect(listed, id).toBeDefined();
      expect(listed.why.some((w: string) => w.startsWith(RULED_TAKE) && w.includes("B2143 (2)") && w.includes(cut.take) && w.includes(cut.ruledTake.missed)), id).toBe(true);
      expect(ruledTakeFlags(cut)).toHaveLength(1);
    }
    // A6.60: one whole saying of its word, cut at the take's own silence by the road of kit/addenda/009, section 6.
    const again = JSON.parse(readFileSync(join(root, "audio/voice/cuts", "A6.60.json"), "utf8"));
    expect(again.halves).toBeDefined();
    expect(m.items["A6.60"]).toBeDefined();
    expect((m.listenFirst ?? []).some((x: { id: string }) => x.id === "A6.60")).toBe(true);
    // No credit is charged or taken back by the placing: the three rows' charged sums are as they were bought.
    const ledger = readFileSync(join(root, "audio/LEDGER.csv"), "utf8").split("\n").filter((l) => /,(A6\.53|G4\.24|A6\.60),voice,/.test(l));
    expect(ledger.map((l) => l.split(",voice,eleven_v4,")[1].split(",").slice(0, 3).join(","))).toEqual(["31,14,14", "36,16,16", "36,16,16", "31,14,14", "65,29,29", "65,29,29"]);
  });

  // The lead's ruling B2143 (4), Dec 6, 2026, 10:39 PM MT: "A first take that misses on its words ships listen-first
  // (addendum 009 section 5) and gets no second take now."
  it("a first take of the lead's order that missed on its words ships by that take alone; a miss of another kind does not", () => {
    expect(FIRST_TAKES.rule).toContain("B2143 (4)");
    const words = "the words heard in each cut file are the row's own words (speech-to-text, two hearings)";
    expect([missedOnWords(words), missedOnWords(`${words} + a one-word line is said once in its take`), missedOnWords("a line voiced alone is not heard with the same other word by both hearings")]).toEqual([true, true, true]);
    expect([missedOnWords("not silent"), missedOnWords(`${words} + no clipping`), missedOnWords(""), missedOnWords(null)]).toEqual([false, false, false, false]);
    const cut = { id: "X1.01", take: "X1.01.take1", ruledTake: { rule: FIRST_TAKES.rule, take: "X1.01.take1", missed: words } };
    expect([shipsByFirstTake(cut), shipsByRuledTake(cut)]).toEqual([true, true]);
    expect(shipsByFirstTake({ ...cut, id: "B13.01", take: "rest.B13.m01.take1", ruledTake: { ...cut.ruledTake, take: "rest.B13.m01.take1" } })).toBe(true); // a row of a scene
    expect(shipsByRuledTake({ ...cut, take: "X1.01.take1.remake", ruledTake: { ...cut.ruledTake, take: "X1.01.take1.remake" } })).toBe(false); // never a second take
    expect(shipsByRuledTake({ ...cut, take: "X1.01.take2" })).toBe(false); // not the take the record names
    expect(shipsByRuledTake({ ...cut, ruledTake: { ...cut.ruledTake, missed: "not silent" } })).toBe(false); // a miss that is not of its words
    expect(shipsByRuledTake({ ...cut, ruledTake: { ...cut.ruledTake, rule: "another rule" } })).toBe(false);
    expect(shipsByRuledTake({ ...cut, ruledTake: undefined })).toBe(false);
    const flags = ruledTakeFlags({ ...cut, ruledTake: { ...cut.ruledTake, why: "its one take", heard: 'The row "a"; small.en wrote "b"' } });
    expect(flags).toHaveLength(1);
    expect(flags[0].startsWith(FIRST_TAKE_MISSED)).toBe(true);
    expect(flags[0]).toContain("no second take");
    expect(flags[0]).not.toContain("Both its takes");
  });

  it("every cut that ships by a missed first take is the first take of a call the ledger holds on the lead's ruling B2143 (3), not passed there, in the list and listen-first", () => {
    const m = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
    const ledger = readFileSync(join(root, "audio/LEDGER.csv"), "utf8").split("\n");
    const dir = join(root, "audio/voice/cuts");
    const cuts = readdirSync(dir).filter((n) => n.endsWith(".json")).map((n) => JSON.parse(readFileSync(join(dir, n), "utf8"))).filter((c) => c.ruledTake?.rule === FIRST_TAKES.rule);
    expect(cuts.map((c) => c.id)).toContain("A11.01");
    for (const cut of cuts) {
      const id = cut.id;
      expect(shipsByFirstTake(cut), id).toBe(true);
      const rows = ledger.filter((l) => l.includes(`kept ${cut.take}.wav`));
      expect(rows, id).toHaveLength(1);
      expect(rows[0], id).toContain("B2143 (3)");
      expect(rows[0], id).toContain(`check not passed: ${cut.ruledTake.missed}`);
      expect(rows[0], id).not.toContain("checks passed"); // the ledger's verdict of the take stands as written
      expect(ledger.filter((l) => l.includes(`,${cut.piece},voice,`)), id).toHaveLength(1); // one take, no second
      expect(cut.timing.passed, id).toBe(true);
      expect(m.items[id], id).toBeDefined();
      expect((m.notShipped ?? []).some((x: { row: string }) => x.row === id || x.row === cut.piece), id).toBe(false);
      const listed = (m.listenFirst ?? []).find((x: { id: string }) => x.id === id);
      expect(listed, id).toBeDefined();
      expect(listed.why.some((w: string) => w.startsWith(FIRST_TAKE_MISSED) && w.includes("B2143 (4)") && w.includes(cut.take) && w.includes(cut.ruledTake.missed)), id).toBe(true);
    }
  });
});
