// Vince's laugh with no word in it (kit/addenda/013, section 3.5; the manager's call M65). No call is made here:
// the scene, its timing data and the ledgers are made by arithmetic. What is held: (1) the cut of a row sent with
// no word is everything that sounds after the first measured silence after the last word of the row before; (2) its
// timing record carries no word; the marks; the words heard; and the guard of the one call.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { textSent, sceneInputs, sendsNoWord, characterKinds, planCuts, checkCuts } from "../pipeline/sound/lib/scene.mjs";
// @ts-expect-error a plain module with no types
import { hearing, twoHearings } from "../pipeline/sound/lib/words.mjs";
// @ts-expect-error a plain module with no types
import { timeRow, wordsOfTiming } from "../pipeline/sound/lib/retime.mjs";
// @ts-expect-error a plain module with no types
import { NOTE, NOTE_VOICE, NOTE_LAUGH, VOICE_UNIT, noteWhy, noteGuard, noteCharged, noteMayBuy, laughPlan, isNoteRow } from "../pipeline/sound/lib/note.mjs";
// @ts-expect-error a plain module with no types
import { planRow, closeRow, readLedger, measuredPrice } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error a plain module with no types
import { decode } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error plain JavaScript helper shared with the tools
import { NOTE_MARKS, RUNS_BY, marksLaugh, soundRuns } from "../tools/lib/audiochecks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "config", "showcase.json"), "utf8"));
const checks = config.elevenlabs.checks;
const script = JSON.parse(readFileSync(join(root, "script", "lines.json"), "utf8")) as Row[];
const rate = 48000;
const voices = { Sal: { id: "voice-sal" }, Vince: { id: "voice-vince" } };
type Row = { id: string; speaker: string; kind: string; v4?: string; text?: string; spoken?: string; tag?: string | null; sound_lead?: string };
type Timed = { c: string; s: number; e: number };
type Cut = { id: string; cut: { start: number; end: number }; words: unknown; sent: { c: string; kind: string }[]; boundaryAfter: { t: number; silent: boolean; how: string; withoutWords: boolean } | null };

const signal = (seconds: number, bursts: [number, number][]) => {
  const out = new Float32Array(Math.round(seconds * rate));
  for (const [a, b] of bursts) for (let i = Math.round(a * rate); i < Math.round(b * rate) && i < out.length; i++) out[i] = 0.5 * Math.sin((2 * Math.PI * 440 * i) / rate);
  return out;
};
const spread = (text: string, s: number, e: number): Timed[] => [...text].map((c, i, all) => ({ c, s: s + ((e - s) * i) / all.length, e: s + ((e - s) * (i + 1)) / all.length }));
const answerOf = (rows: Row[], timed: Timed[][]) => {
  const all = timed.flat();
  let at = 0;
  const voice_segments = timed.map((t, i) => {
    const seg = { dialogue_input_index: i, character_start_index: at, character_end_index: at + t.length, start_time_seconds: t[0].s, end_time_seconds: t[t.length - 1].e, voice_id: voices[rows[i].speaker as "Sal" | "Vince"].id };
    at += t.length;
    return seg;
  });
  return { alignment: { characters: all.map((x) => x.c), character_start_times_seconds: all.map((x) => x.s), character_end_times_seconds: all.map((x) => x.e) }, voice_segments };
};
const word = (w: string, start: number, end: number) => ({ w, start, end });
const sal = script.find((l) => l.id === "C6.20")!;
const laugh = script.find((l) => l.id === "C6.21")!;

describe("a row sent with no word (kit/addenda/013, section 3.5, M65)", () => {
  it("the script's C6.21 is a line whose sent text holds no word; C6.20 and a line with a lead sound hold words", () => {
    expect(textSent(laugh)).toBe("[a real laugh, caught off guard, three beats] ...");
    expect(laugh.kind).toBe("line");
    expect(sendsNoWord(laugh)).toBe(true);
    expect(sendsNoWord(sal)).toBe(false);
    expect(sendsNoWord({ id: "x", speaker: "Vince", kind: "line", v4: "[dry] [chuckles] Heh." })).toBe(false);
    expect(sendsNoWord({ id: "x", speaker: "Sal", kind: "cue", text: "a real laugh" })).toBe(true);
    // In the whole script it is the one line sent so.
    expect(script.filter((l) => l.kind === "line" && sendsNoWord(l)).map((l) => l.id)).toEqual(["C6.21"]);
  });
  it("(2) its three dots are not letters: no character of it is a spoken one or a direction", () => {
    const kinds: string[] = characterKinds(laugh, textSent(laugh));
    expect(kinds).not.toContain("w");
    expect(kinds).not.toContain("d"); // the bracket is the laugh itself, as in a cue
    expect(kinds.slice(-4)).toEqual([" ", "s", "s", "s"]);
    // A line with words is laid as before: its tag is the direction, its letters are spoken.
    const k2: string[] = characterKinds(sal, textSent(sal));
    expect(k2[0]).toBe("d");
    expect(k2.filter((k) => k === "w").length).toBe("Thatisnowathree-dollarwhiskeywithafreepeanut.".length);
  });

  // A made-up scene of the two rows: Sal's words 0.3 to 3.0 s, a silence, then a laugh in three beats with two short dips, to 5.6 s of 6 s.
  const rows = [sal, laugh];
  const inputs = sceneInputs(rows, voices);
  const bursts: [number, number][] = [[0.3, 1.4], [1.6, 3.0], [3.5, 4.2], [4.3, 4.9], [5.0, 5.6]];
  const mono = signal(6, bursts);
  // The service's own times put the laugh's bracket and its dots late and short, as a service may: they place nothing.
  const timed = [spread(inputs[0].text, 0.2, 3.1), spread(inputs[1].text, 4.4, 5.0)];
  const salWords = "That is now a three-dollar whiskey with a free peanut.".split(" ").map((w, i, all) => word(w, 0.3 + (2.7 * i) / all.length, 0.3 + (2.7 * (i + 1)) / all.length));
  const cutsWith = (heardInLaugh: { w: string; start: number; end: number }[]) => planCuts(rows, inputs, answerOf(rows, timed), mono, rate, checks, { lead: 0.03, tail: 0.12, reach: 0.1 }, { words: [...salWords, ...heardInLaugh], same: [] }) as Cut[];

  it("(1) the cut is everything that sounds after the first measured silence after the last word of the row before", () => {
    for (const heard of [[], [word("Ha", 3.5, 3.9), word("ha", 4.3, 4.6), word("ha.", 5.0, 5.4)], [word("Heh.", 5.0, 5.5)]]) {
      const cuts = cutsWith(heard);
      const join = cuts[0].boundaryAfter!;
      expect(join.silent).toBe(true);
      expect(join.how).toBe("the first measured silence after the last word of the row before (the next row opens with a wordless sound)");
      expect(join.withoutWords).toBe(false);
      // The join lies in the silence of 3.0 to 3.5 s: not in the dip inside Sal's line, not in a dip of the laugh.
      expect(join.t).toBeGreaterThan(3.0);
      expect(join.t).toBeLessThan(3.5);
      // The laugh's cut: from just before its first sound to just after its last, the dips inside it kept.
      expect(cuts[1].cut.start).toBeGreaterThanOrEqual(3.0);
      expect(cuts[1].cut.start).toBeLessThanOrEqual(3.5);
      expect(cuts[1].cut.start).toBeGreaterThan(3.5 - 0.05);
      expect(cuts[1].cut.end).toBeGreaterThanOrEqual(5.6);
      expect(cuts[1].cut.end).toBeLessThanOrEqual(5.6 + 0.13);
      // Sal's cut holds nothing of the laugh.
      expect(cuts[0].cut.end).toBeLessThanOrEqual(3.5);
      expect(cuts[1].words).toBeNull();
      const lines = checkCuts(cuts, 6, checks) as { name: string; pass: boolean }[];
      expect(lines.filter((l) => !l.pass).map((l) => l.name)).toEqual([]);
    }
  });
  it("the same scene with the old string, where the word is not heard, was placed by the service's time (what M65 leaves behind)", () => {
    const old: Row = { ...laugh, v4: "[laughing, caught off guard, quick] [laughs] Heh.", tag: "[laughing, caught off guard, quick]" };
    const oldInputs = sceneInputs([sal, old], voices);
    const cuts = planCuts([sal, old], oldInputs, answerOf([sal, old], [spread(oldInputs[0].text, 0.2, 3.1), spread(oldInputs[1].text, 4.4, 5.0)]), mono, rate, checks, { lead: 0.03, tail: 0.12, reach: 0.1 }, { words: salWords, same: [] }) as Cut[];
    expect(cuts[0].boundaryAfter!.how).toContain("nearest the service's time");
    expect(cuts[0].boundaryAfter!.withoutWords).toBe(true);
  });
  it("(2) the timing record of the cut carries no word: no letter time, no word time, and the row passes as one with nothing to time", () => {
    const c = cutsWith([])[1];
    // What sound.mjs writes as the cut's `characters`: the spoken ones and the spaces. Here: the one space, no dot.
    const characters = c.sent.filter((x) => x.kind === "w" || x.kind === " ").map((x) => ({ c: x.c, start: 0, end: 0 }));
    expect(characters.map((x) => x.c)).toEqual([" "]);
    expect(wordsOfTiming(characters)).toEqual([]);
    const t = timeRow({ kind: "line", characters }, null, { from: 0.03, to: 2.1, runs: [] });
    expect(t).toMatchObject({ passed: true, by: "nothing to time", why: "the row has no spoken word", wordTimes: [] });
  });
});

describe("the words heard in a cut sent with no word (kit/addenda/013, section 3.5)", () => {
  const syllables: string[] = config.elevenlabs.checks.sameWords.wordless.syllables;
  const hear = (heard: string) => hearing({ spoken: "", heard, wordless: true, before: sal.spoken, after: "", direction: laugh.tag ?? "", same: [], syllables });
  it("laugh syllables pass, and nothing heard passes", () => {
    for (const h of ["", "Ha ha ha.", "Heh heh heh.", "Hahaha!", "Hmm."]) expect(hear(h).pass, h).toBe(true);
    expect(twoHearings(hear(""), null).verdict).toBe("passed");
    expect(twoHearings(hear("Ha ha ha."), null)).toMatchObject({ pass: true, fault: false });
  });
  it("a word of the direction or a word of C6.20 heard in the cut fails it, by both hearings", () => {
    const dir = hear("A real laugh, three beats.");
    expect(dir.pass).toBe(false);
    expect(dir.neighbour).toEqual(expect.arrayContaining(["laugh", "beats"]));
    expect(twoHearings(dir, hear("a real laugh")).fault).toBe(true);
    const row = hear("free peanut. Ha ha.");
    expect(row.neighbour).toEqual(["free", "peanut"]);
    const v = twoHearings(row, hear("Peanut, ha."));
    expect(v).toMatchObject({ pass: false, fault: true });
    expect(v.verdict).toContain("words of the direction or of another row");
  });
  it("one hearing alone fails nothing (kit/addenda/009, section 5): heard by the first, not by the second, the cut passes", () => {
    expect(twoHearings(hear("peanut"), hear("Ha ha."))).toMatchObject({ pass: true, by: "the second hearing" });
  });
  it("both hearings hearing nothing is no word missing where the row has no word; the row with the word Heh was faulted so", () => {
    expect(twoHearings(hear(""), hear("")).pass).toBe(true);
    const withWord = (heard: string) => hearing({ spoken: "Heh.", heard, wordless: true, same: [], syllables });
    expect(twoHearings(withWord(""), withWord("")).verdict).toContain("a word missing");
  });
});

describe("the laugh's marks as kit/addenda/013 gives them", () => {
  it("no silence of 0.3 s or more inside, no longer than 4 s; the run, 0.3 s in the addendum, is 0.8 s by Brandon's word of Dec 4, 2026, and the cut at least 1.2 s", () => {
    expect(NOTE_MARKS.laugh).toEqual({ runMinSeconds: 0.3, silenceMaxSeconds: 0.3, maxSeconds: 4 });
    expect(NOTE_MARKS).toMatchObject({ runSliceSeconds: 0.01, runWithinDb: 25, runJoinSeconds: 0.15 });
    // three beats with dips of 0.1 s: one run; passes all three
    const three = signal(2.4, [[0.1, 0.7], [0.8, 1.4], [1.5, 2.2]]);
    expect(marksLaugh(three, rate).map((l: { pass: boolean }) => l.pass)).toEqual([true, true, true]);
    // "heh (pause) heh (pause) heh": short sounds with silences of 0.4 s fail the first two
    const heh = signal(2.4, [[0.1, 0.25], [0.65, 0.8], [1.2, 1.35], [1.75, 1.9]]);
    expect(marksLaugh(heh, rate).map((l: { pass: boolean }) => l.pass)).toEqual([false, false, true]);
    // a long first run, then a silence of 0.3 s before a last small sound: the silence fails alone
    const tail = signal(2.4, [[0.1, 1.3], [1.6, 1.7]]);
    expect(marksLaugh(tail, rate).map((l: { pass: boolean }) => l.pass)).toEqual([true, false, true]);
    // The take of Dec 2 (peanut.note.wordless): runs of 0.52 s at the longest. It passed the run of 0.3 s; it misses 0.8 s.
    const dec2 = signal(2.4, [[0.1, 0.62], [0.8, 1.2], [1.4, 1.8]]);
    expect(marksLaugh(dec2, rate).map((l: { pass: boolean }) => l.pass)).toEqual([false, true, true]);
    // A cut under 1.2 s misses the length.
    expect(marksLaugh(signal(1.1, [[0.05, 1.0]]), rate).map((l: { pass: boolean }) => l.pass)).toEqual([true, true, false]);
  });
  it("on the cuts the addendum names, by this machine's measure", () => {
    const read = (id: string) => {
      const d = decode(join(root, "audio/voice/cuts", `${id}.wav`));
      const runs = (soundRuns(d.mono, d.rate, NOTE_MARKS.runJoinSeconds, NOTE_MARKS.runWithinDb, RUNS_BY.level) as { start: number; end: number }[]).map((r) => [Math.round(r.start * 100) / 100, Math.round(r.end * 100) / 100]);
      return { seconds: Math.round(d.seconds * 100) / 100, runs, pass: marksLaugh(d.mono, d.rate).map((l: { pass: boolean }) => l.pass) };
    };
    // The manager's numbers: D1.r03, 2.28 s, one unbroken run of 1.11 s (0.05 to 1.16 s), then small sounds.
    const r03 = read("D1.r03");
    expect(r03.seconds).toBe(2.28);
    expect(r03.runs[0]).toEqual([0.05, 1.16]);
    expect(r03.runs).toHaveLength(5); // then four small sounds
    expect(r03.pass).toEqual([true, true, true]);
    // D2.10, 3.54 s, runs at 0.05 to 1.81 s and 1.99 to 3.43 s: it passes all three now that the length is 4 s.
    const d210 = read("D2.10");
    expect(d210.seconds).toBe(3.54);
    expect(d210.runs).toEqual([[0.05, 1.81], [1.99, 3.43]]);
    expect(d210.pass).toEqual([true, true, true]);
    // D1.14, 3.27 s, runs at 0.10 to 0.93 s and 1.19 to 3.01 s.
    const d114 = read("D1.14");
    expect(d114.seconds).toBe(3.27);
    expect(d114.runs).toEqual([[0.1, 0.93], [1.19, 3.01]]);
    expect(d114.pass).toEqual([true, true, true]);
    // D2.78, one run, 0.04 to 1.80 s.
    expect(read("D2.78").runs).toEqual([[0.04, 1.8]]);
    // Measured by each slice's loudest sample instead, D1.14 (a laugh he passed) would read a silence of 0.40 s and miss the mark: that is not the manager's measure.
    const d = decode(join(root, "audio/voice/cuts/D1.14.wav"));
    const bySample = soundRuns(d.mono, d.rate) as { start: number; end: number }[];
    expect(Math.round((bySample[1].start - bySample[0].end) * 100) / 100).toBe(0.4);
  });
});

describe("the guard of the one call (kit/addenda/013, section 3.5: one call, no remake, one retry after a failed call)", () => {
  type L = Record<string, string>;
  const call = (rows: L[], note: string, planned: number, charged: number | null, tail = "kept x.wav; checks passed"): L[] => {
    const p = planRow(rows, { time_mt: "Dec 2, 2026, 3:30:00 PM MT", row_id: NOTE_VOICE.stem, kind: "voice", model: "eleven_v4", seconds_or_characters: "135", planned_credits: String(planned), note });
    return charged === null ? p.rows : closeRow(p.rows, p.index, { charged, accountRemaining: 89000, note: tail });
  };
  const guard = (rows: L[], more: Record<string, unknown> = {}) => noteGuard(rows, { id: NOTE_VOICE.stem, kind: "voice", unit: NOTE_LAUGH.unit, noRemake: true, by: NOTE_LAUGH, ...more });
  // The two takes of addendum 012, both missed a mark: that unit is closed.
  let before: L[] = call([], noteWhy(VOICE_UNIT), 60, 59, "kept peanut.note.take1.wav; check not passed: mark, laugh: no silence inside");
  before = call(before, noteWhy(VOICE_UNIT, { remake: "mark, laugh: no silence inside" }), 60, 59, "kept peanut.note.take1.remake.wav; check not passed: mark, laugh: no silence inside");

  it("is a unit of its own: open after the two takes of addendum 012, which stay closed", () => {
    expect(noteGuard(before, { id: NOTE_VOICE.stem, kind: "voice", unit: VOICE_UNIT }).ok).toBe(false);
    expect(noteGuard(before, { id: NOTE_VOICE.stem, kind: "voice", unit: VOICE_UNIT, remake: "again" }).ok).toBe(false);
    const g = guard(before);
    expect(g.ok).toBe(true);
    expect(g.note).toBe("on a note, new take for the laugh with no word, rows C6.20 and C6.21: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/013, M65)");
    expect(isNoteRow({ note: g.note })).toBe(true); // the same reason: it counts against the same ceiling
  });
  it("after the one call nothing more is bought, whatever the checks say; a remake is refused before and after", () => {
    expect(guard(before, { remake: "a mark" }).ok).toBe(false);
    for (const tail of ["kept peanut.note.wordless.wav; check not passed: mark, laugh: one unbroken run", "kept peanut.note.wordless.wav; checks passed", "kept peanut.note.wordless.wav"]) {
      const after = call(before, guard(before).note, 60, 59, tail);
      expect(guard(after).ok, tail).toBe(false);
      expect(guard(after).why).toContain("No remake on the same string, whatever the checks say");
      expect(guard(after, { remake: "mark, laugh: one unbroken run" }).ok, tail).toBe(false);
      expect(guard(after, { retry: "x" }).ok, tail).toBe(false);
      expect(noteCharged(after)).toBe(177);
      // The unit of addendum 012 is not opened again by it.
      expect(noteGuard(after, { id: NOTE_VOICE.stem, kind: "voice", unit: VOICE_UNIT, remake: "again" }).ok).toBe(false);
    }
  });
  it("a failed call has the kit's one retry, and never a second", () => {
    const failed = call(before, guard(before).note, 60, 0, "failed call: HTTP 500, x; charged by the drop");
    expect(guard(failed).ok).toBe(false); // not a plain second call: the failure is understood first
    const retry = guard(failed, { retry: "HTTP 500" });
    expect(retry.ok).toBe(true);
    expect(retry.note).toContain("on a note, retry for the laugh with no word, rows C6.20 and C6.21: HTTP 500");
    expect(retry.note).toContain("(kit/addenda/013, M65)");
    const twice = call(failed, retry.note, 60, 0, "failed call: HTTP 500, x; charged by the drop");
    expect(guard(twice, { retry: "HTTP 500" }).ok).toBe(false);
    expect(guard(twice).ok).toBe(false);
    const good = call(failed, retry.note, 60, 59, "kept peanut.note.wordless.wav");
    expect(guard(good).ok).toBe(false);
    expect(guard(good, { retry: "again" }).ok).toBe(false);
  });
  it("the ceiling of 275 holds for addendum 012 and 013 together", () => {
    expect(NOTE.ceiling).toBe(275);
    let rows: L[] = before;
    rows = call(rows, noteWhy("piece 1"), 90, 89); // made up: 207 charged in all
    expect(noteCharged(rows)).toBe(207);
    expect(noteMayBuy(rows, 60)).toMatchObject({ ok: true, sum: 267 });
    expect(noteMayBuy(rows, 69).ok).toBe(false);
    // a failed call that was charged, then its retry: over the ceiling, refused
    const failed = call(rows, guard(rows).note, 60, 59, "failed call: HTTP 500, x; charged by the header");
    expect(noteMayBuy(failed, 60)).toMatchObject({ ok: false, sum: 326 });
  });
  it("the plan on paper is the addendum's: two rows, 135 characters, 60 credits planned at the ledger's price", () => {
    const ledger = readLedger(join(root, "audio/LEDGER.csv")) as L[];
    const voice = measuredPrice(ledger, "voice") ?? config.elevenlabs.statedPrices.voiceCreditsPerCharacter;
    const p = laughPlan(ledger.filter((r) => !String(r.note).includes(NOTE_LAUGH.unit)), [textSent(sal), textSent(laugh)], voice);
    expect(p.rows).toEqual(["C6.20", "C6.21"]);
    expect(p.texts[1]).toBe(NOTE_VOICE.v4);
    expect(p.characters).toBe(135);
    expect(p.planned).toBe(60);
    expect(p.planned).toBeLessThanOrEqual(68);
    // The ledger before the call of addendum 013: 11 calls made on the note, 11 charged, 207 credits.
    expect({ made: p.callsMade, charged: p.rowsCharged, credits: p.charged }).toEqual({ made: 11, charged: 11, credits: 207 });
    expect(p.sum).toBe(267);
    expect(p.leftAfter).toBe(8);
    expect(p.ok).toBe(true);
  });
  it("the command prints the plan with no key and writes nothing; a new take of a sound on the note is closed", () => {
    const before = readFileSync(join(root, "audio/LEDGER.csv"), "utf8");
    const env = { ...process.env, HTTPS_PROXY: "", https_proxy: "" };
    const plan = spawnSync("node", ["pipeline/sound/sound.mjs", "scene", "--piece", "peanut", "--note", "--plan"], { cwd: root, encoding: "utf8", timeout: 60000, env });
    expect(plan.stdout).toContain("No call is made by this command.");
    expect(plan.stdout).toContain('C6.21 (Vince, 49 characters): "[a real laugh, caught off guard, three beats] ..."');
    expect(plan.stdout).toContain("characters sent: 135");
    const buy = spawnSync("node", ["pipeline/sound/sound.mjs", "buy", "--id", "cigar.ash", "--piece", "3", "--note"], { cwd: root, encoding: "utf8", timeout: 60000, env });
    expect(buy.status).toBe(7);
    expect(buy.stderr).toContain("Nothing was bought.");
    expect(readFileSync(join(root, "audio/LEDGER.csv"), "utf8")).toBe(before);
    expect(existsSync(join(root, "audio/voice/cuts/C6.21.wav"))).toBe(true);
  });
});
