// THE LIST READ IN NODE (the manager's M100, points 2 and 4, Dec 2, 2026). The page reads the sound's list
// before a night in a capture (src/main.ts, `start`), so a line with a voice file lasts its file's length.
// `readTheList` of src/sound/testing/listread.ts does the same in Node, for every tool and test that wants
// the page's night. Held here: what it reads, that it fails loudly, that it leaves `fetch` as it found it,
// and that the night `npm run sound:nightguard` makes is the page's by default (seed 2 ends in tick 71,325)
// and Node's old one with `--silent-lengths` (tick 68,057). Nothing is rendered and nothing is heard.
// The list-read numbers are the list's as it stands on this commit; they were tick 68,407 and 1,892 rows before
// the ninth owner's Job 3 (Dec 5, 2026). The lead's rulings B544 (2) and B565 (4): only the pinned numbers change,
// and they are written again in the same commit as every change of the list, by
// `node pipeline/sound/marknumbers.mjs --before <commit> --write`. No tip is pushed with this test failed.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const root = resolve(__dirname, "..");
type Module = typeof import("../src/sound/testing/listread");
/** A fresh copy of the function and of the page's sound: the sound keeps its list once read. */
const fresh = async (): Promise<Module> => {
  vi.resetModules();
  return (await import("../src/sound/testing/listread")) as Module;
};
const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { kind: string; pieces: { seconds?: number }[]; timing?: unknown }> };
const lines = (JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8")) as { id: string }[]).map((row) => row.id);
// Counted here from the two files themselves, not through the sound.
const timedOnDisk = lines.filter((id) => manifest.items[id]?.kind === "line" && manifest.items[id].pieces[0]?.seconds !== undefined).length;
const withWordsOnDisk = lines.filter((id) => manifest.items[id]?.kind === "line" && manifest.items[id].timing).length;

describe("readTheList: the sound's list read in Node as the page reads it before a night in a capture (M100)", () => {
  beforeEach(() => vi.resetModules());

  it("before it is called no line is timed from the list, and silentLengths says so in its words", async () => {
    const m = await fresh();
    expect(m.countTimed()).toEqual({ lines: lines.length, linesTimed: 0 });
    const s = m.silentLengths();
    expect(s).toMatchObject({ timed: "silent lengths", items: 0, lines: lines.length, linesTimed: 0, wordTimes: false });
    expect(s.said).toContain("SILENT LENGTHS");
    expect(s.said).toContain(`0 of ${lines.length} lines`);
  });

  it("reads the list from public/ on disk: every line with a voice file lasts its file's length, and the word times go to the captions", async () => {
    const m = await fresh();
    const { sound } = await import("../src/sound/index");
    const { wordTimesOf } = await import("../src/talk/captions");
    const read = await m.readTheList();
    expect(timedOnDisk).toBeGreaterThan(0);
    expect(read).toMatchObject({ timed: "the list read", items: Object.keys(manifest.items).length, lines: lines.length, linesTimed: timedOnDisk, wordRows: withWordsOnDisk, wordTimes: true });
    expect(read.said).toContain("THE LIST READ");
    expect(read.said).toContain(`${timedOnDisk} of ${lines.length} lines`);
    // The length the sound now gives for each line is the list's own number.
    for (const id of lines) expect(sound.lineSeconds(id)).toBe(manifest.items[id]?.kind === "line" ? manifest.items[id].pieces[0]?.seconds : undefined);
    // The captions hold word times for as many lines as the function says were kept.
    expect(lines.filter((id) => wordTimesOf(id) !== null).length).toBe(read.wordKept);
    expect(read.wordKept).toBeGreaterThan(0);
    // A second call reads nothing again and says the same.
    expect(await m.readTheList()).toEqual(read);
    // After it a night is not one of silent lengths, and the tool that asks for one is told so.
    expect(() => m.silentLengths()).toThrow(/already read/);
  });

  it("with wordTimes false the list alone is read: the lines are timed, the captions get no word times", async () => {
    const m = await fresh();
    const { wordTimesOf } = await import("../src/talk/captions");
    const read = await m.readTheList({ wordTimes: false });
    expect(read).toMatchObject({ timed: "the list read", linesTimed: timedOnDisk, wordRows: 0, wordKept: 0, wordTimes: false });
    expect(lines.filter((id) => wordTimesOf(id) !== null).length).toBe(0);
  });

  it("leaves globalThis.fetch as it found it: the same function, the same property, when it reads and when it fails", async () => {
    const before = Object.getOwnPropertyDescriptor(globalThis, "fetch");
    const m = await fresh();
    await m.readTheList();
    expect(Object.getOwnPropertyDescriptor(globalThis, "fetch")).toEqual(before);
    expect(globalThis.fetch).toBe(before?.value ?? globalThis.fetch);
    // A caller's own fetch is put back too, and is asked for nothing of the list.
    const asked: string[] = [];
    const own = (async (url: string) => {
      asked.push(String(url));
      throw new Error("the caller's fetch was asked");
    }) as unknown as typeof fetch;
    const real = globalThis.fetch;
    globalThis.fetch = own;
    try {
      const again = await fresh();
      await again.readTheList();
      expect(globalThis.fetch).toBe(own);
      expect(asked).toEqual([]);
      // A folder with no list in it: the function throws, and fetch is the caller's still.
      const failing = await fresh();
      await expect(failing.readTheList({ root: join(tmpdir(), "no-such-vr-poker-root") })).rejects.toThrow(/was not read/);
      expect(globalThis.fetch).toBe(own);
      expect(failing.countTimed().linesTimed).toBe(0);
    } finally {
      globalThis.fetch = real;
    }
    expect(Object.getOwnPropertyDescriptor(globalThis, "fetch")).toEqual(before);
  });
});

describe("sound:nightguard makes the page's night by default, and Node's old night with --silent-lengths (M100, point 2)", () => {
  const dir = mkdtempSync(join(tmpdir(), "livesound-listread-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const tool = (...more: string[]) =>
    new Promise<string>((done, fail) => {
      execFile(process.execPath, [join(root, "src/sound/testing/nightguard.mjs"), "--seeds", "2", "--take-only", "--takes-dir", dir, ...more], { cwd: root, maxBuffer: 1 << 24 }, (error, stdout, stderr) => (error ? fail(new Error(`${error.message}\n${stderr}`)) : done(stdout)));
    });

  // Since the lead's B4285 (3), Dec 8, 2026 (the row table.fingertap: one tap on each knock of Donnie's drumming) the
  // two nights hold 2,098 and 1,989 sound rows; before the tap 1,944 and 1,869. MEASURED that day by the tool's own
  // night: 154 of the 2,098 and 120 of the 1,989 are the tap, the others as they were; neither night's end moved.
  // The title keeps the shape pipeline/sound/marknumbers.mjs finds it by, so the tap's counts are not in it.
  //
  // THE JOIN'S NIGHT (the joiner, Dec 8, 2026, 9:42 PM MT; the lead's B4610): on the join's line the list read holds
  // 2,061 sound rows, not the 2,098 of the sound's own tip 2c8605bd. MEASURED by this row, alone, with the audio on
  // disk, on the merge bfc8dcea and on the line's top 1c51290a (2,061 both times); the same end tick, the same lines.
  // The sound's owner's print (6edb5d32, pipeline/sound/scratch/look/mend/b4566): the 37 rows are all table.fingertap
  // of Donnie; he drums 26 times on 2c8605bd and 20 on the join, where the laugh begun on a laughing row's beats
  // (src/scenes/men/laughs.ts, read by src/scenes/sal/puppet/system.ts) takes the drum's place; every other row is
  // equal one for one. Silent lengths: 1,989 on the join too (STATED by the sound's owner; this row's second half).
  //
  // THE MEN'S MEND (the joiner, Dec 9, 2026, 5:36 AM MT; the lead's B4936 (3), B4958): from the men's ab14c7dc
  // (src/scenes/sal/puppet/system.ts: a laugh heard through a cue counts as said) the list read holds 2,072 sound rows,
  // not 2,061; the same end tick, the same lines. MEASURED by this row, alone, with the audio on disk: 5 of 5 on
  // 6a1c325a, the link before his merge, with 2,061; 2,072 on 6ac6bfae and twice on 85afb534. The men's builder's
  // print by the row's own tool (nightguard.mjs --seeds 2 --take-only, the mend in and out), the rows by name:
  // table.fingertap of Donnie 129 for 117 (+12; he drums 22 times for 20), F1.33 of Donnie's mouth 1 for 0 (+1),
  // F1.32 0 for 1 (-1), F1.34 1 for 2 (-1): net +11; no other id's count differs; the rows are equal one for one up
  // to tick 21,483, where the pick of his laugh leaves out the row counted as his last. The silent lengths' 1,989 is not touched here.
  //
  // THE FOUR MARK SOUNDS (the sound's builder, Dec 15, 2026; MARK_SOUNDS of src/sound/system.ts): 2,079, not 2,072; the
  // same end tick, the same lines. MEASURED by this row's own tool, the rows by name: cigar.ash 6 for 0 (Sal's ash
  // knocked off on "puff his cigar"), money.jacket 1 for 0 (Donnie's "top up"), keys.handle and money.handle 0 on
  // this night; table.fingertap 129 as before. Each id picks its piece from its own stream, so no other row moves.
  // Silent lengths: 1,992, not 1,989 (cigar.ash 2, money.jacket 1; table.fingertap 120 as before), the same end tick.
  //
  // THE TWO AT A POINT OF AN ACTION (the same builder, the same day; chair.creak on "lean back", cigar.draw on "puff his
  // cigar"): 2,149, not 2,079; the same end tick, the same lines. MEASURED by this row's own tool, the rows by name:
  // cigar.draw 41 for 0 (Sal), chair.creak 29 for 0 (Sal 12, Donnie 11, Vince 6); the 2,079 other rows equal the old
  // take's one for one. Silent lengths: 2,067, not 1,992 (cigar.draw 36, chair.creak 39), the same end tick.
  //
  // THE THREE CLOTHS (the same builder, the same day; each man's own on "lean in" and "lean back", Vince's on "smooth
  // his jacket"): 2,193, not 2,149; the same end tick, the same lines. MEASURED by this row's own tool, the rows by
  // name: cloth.leather 20 for 0, cloth.wool 12, cloth.satin 12; the 2,149 other rows equal the old take's one for
  // one. Silent lengths: 2,120, not 2,067 (cloth.leather 25, cloth.satin 21, cloth.wool 7), the same end tick.
  //
  // THE GLASS SET DOWN (the same builder, the same day; glass.down_felt on the `release` of a man's "sip"): 2,217, not
  // 2,193; the same end tick, the same lines. MEASURED by this row's own tool: glass.down_felt 24 for 0 (Donnie 19,
  // Vince 4, Sal 1); the 2,193 other rows equal the old take's one for one. Silent lengths: 2,135, not 2,120 (15).
  //
  // THE CARDS PICKED UP (the same builder, the same day; cards.pickup on the `grab` of a man's "look at his cards"):
  // 2,253, not 2,217; the same end tick, the same lines. MEASURED by this row's own tool: cards.pickup 36 for 0 (12
  // each man); money.roll, set with it at 0.55 of "top up", 0 on this night (Donnie's one top up is cut before that
  // point). The 2,217 other rows equal the old take's one for one. Silent lengths: 2,171, not 2,135 (36).
  //
  // THE PALM ON THE TABLE (the same builder, the same day; table.slap on the `knock` of a man's laugh forward):
  // 2,254, not 2,253; the same end tick, the same lines. MEASURED by this row's own tool: table.slap 1 for 0 (Vince, tick 38,919); the
  // 2,253 other rows equal the old take's one for one. Silent lengths: 2,172, not 2,171 (one).
  //
  // THE POT PUSHED AND THE TABLE'S DRINKS (the joiner's stage 72b62091351e, Dec 15, 2026; not the sound's change):
  // the night itself moved. The list read ends in tick 71,793 with 2,259 rows, not 71,492 with 2,254; silent lengths
  // in tick 67,201 with 2,186, not 67,059 with 2,172. MEASURED the same on the bare stage and with the sound's
  // commits on it (the sound listens; it moves no tick). STATED by the joiner: the dealer now pushes the pot on
  // `pot_pushed` (the men's 72e6afaa). table.slap is 2 in the list read (Vince, tick 33,571; Sal, tick 43,918).
  //
  // THE WORDLESS SOUNDS OF F1 (the head's second builder, Dec 15, 2026, the lead's B8052 and B8067; src/faces/wordless.ts,
  // a play row from a man's mouth in a real gap of the talk): 2,257, not 2,254; the same end tick, the same lines.
  // MEASURED by this row's own tool: 3 rows of key wordless:Vince for 0 (F1.23 at tick 11,569, F1.29 at 32,227, F1.23
  // at 45,503); the 2,254 other rows are as they were (tests/faces.wordless holds the night with and without them
  // row for row). Silent lengths: 2,172 as before (no row there has a file, so none sounds).
  // Dec 15, 2026. MEASURED with the live street clock (a8c39fc8e), the joined sound
  // triggers and 635 timed lines of 657. Before the join: 71793/2259 and 67201/2186.
  // Remeasured with nightguard --seeds 2 --take-only, with and without --silent-lengths.
  // Dec 16: compared the old and new takes by id, tick, key and action. All 396/387
  // non-wordless line events and both end ticks match. With real lengths: one fewer set
  // of six taps, one fewer creak, slide and jacket sound, one more knock, one new roll,
  // and six gap sounds instead of five (F1.18 and F1.22 instead of F1.29). Silent:
  // the only new event is money.roll at 44198. Check the dialogue separately, not just totals.
  // Dec 16, on d436a9f3b against 60f96dcea, same tool both ways, rows compared by tick, action, id and source:
  // 3,038 not 2,949 and 2,916 not 2,828; both end ticks the same. Gone: cigar.ash at Sal, 5 (ticks 13913 20049
  // 33477 36689 49913) and 4 silent (18689 30829 33589 53065): the body drawn there taps no ash (B8468).
  // New: cloth.satin at Donnie 53 and 47 (fix his hair, play with his chain), cloth.wool at Sal 41 and 45 (turn to
  // a man, turn to the player): cloth where the drawn body moves (B8489). Every other row stands on its tick, in order.
  //
  // THE TELL'S THREE DRAWS (the sound's builder, Dec 16, 2026, the lead's B9142 and B9146; not the sound's change):
  // 3,027 not 3,038 and 2,906 not 2,916; both end ticks the same. MEASURED on 1052dd0cc against c82a48522, same tool
  // both ways, rows compared by tick, action, id, source and key: nothing new; gone only cigar.draw at Sal, 11 (ticks
  // 11388 13344 13900 18428 19212 19636 20036 36292 36676 37080 37408) and 10 silent (11060 13720 17208 18236 18676
  // 19068 33576 33912 34312 34680): the fourth draw of each tell that ran to its step 22. The cause is the lead's
  // "three quick puffs" (F1.13; SKIPPED_STEPS of src/scenes/sal/built/played.ts leaves out the tell's steps 15 to 21,
  // so the file's draws at 8, 15 and 22 are played at 8, none, and 15). The row below holds it tell by tell.
  //
  // THE GLASS SET DOWN WHERE IT IS DRAWN SET DOWN (the sound's builder, Dec 16, 2026, the lead's B9191 and B9192; the
  // sound's own change, stepGlassDown of src/sound/system.ts): 3,031 not 3,027 and 2,911 not 2,906; both end ticks
  // the same. MEASURED against the takes of 2eafc89b0, same tool both ways, rows compared by tick, action, id, source
  // and key: only glass.down_felt at a man's seat differs. The 21 and 13 rows of whole sips each stand 3 to 34 ticks
  // from where the puppet's mark had them (Donnie +3, -6, +30; Vince -17, +30; Sal -34, -8, +32), on the step the
  // body's file has the glass back. NEW, the sips cut with the glass in the hand, walked home and until now set down
  // in silence: Sal 4 (ticks 5064 26372 35800 60896); silent Sal 2 (11452 52016), Vince 2 (24404 67236), Donnie 1
  // (31048). tests/sound.sipdown.test.ts holds the cause sip by sip (the silent night to tick 32,000).
  //
  // THE ANTE'S RAP WHERE THE KNUCKLES ARE DRAWN DOWN (the same builder and day, B9192; stepAnteRap of the same file):
  // 3,027 not 3,031 and 2,907 not 2,911; both end ticks the same. MEASURED the same way: only table.knock at Sal's
  // seat differs. Each of the 4 calls of the ante's second way had TWO rows, 13 and 88 ticks into the action (the one
  // puppet mark, due on the action's first length and again on the length it is stretched to); now ONE, 28 ticks in,
  // on step 7 of the performance drawn. Gone 8 (ticks 8865 8940 29157 29232 44117 44192 57949 58024; silent 8441 8516
  // 26525 26600 40917 40992 54901 54976), new 4 (8880 29172 44132 57964; silent 8456 26540 40932 54916).
  // tests/sound.anterap.test.ts holds the cause.
  //
  // THE PLAYER'S ROLL (B10218). B9192 a89faf3bb → Q5t 3cef3098f: in hand 12 Sal stands to reach the roll
  // at the player's pile. At 66952 (silent 63844) the old 52-tick seated action becomes 400 ticks. The grab
  // moves from +16 to +120, displacing a turn to the player. Both nights lose one cloth.wool and gain one
  // cigar.draw. Only the list read adds a whole sip. No change to the audio list, end ticks or speech.
  //
  // B11459. The first difference from 2a51545c7 follows the player's first check: instead of the retired
  // E2.02 prompt, B1.01 now starts at 5021 (silent 4781). The manifest is unchanged. Both nights on
  // d2868bde9 and the private build agree. Check action times against the new puppet traces, not sums
  // of historic row deltas: the dialogue also changes which optional actions are interrupted.
  //
  // B12307. e588cad4f and ca5717a48 agree on both nights' timings. From 47273fc72 the talk answers
  // the game's draw reminders. Hand 3 waits 1,553 ticks: B6.01 and B6.06 at +720 and +1,500 replace
  // the quiet D5.08. The first changed wait is end_hand (22,360 → 22,383; silent 20,670 → 20,594).
  // Measured again at 5ef82909a: same actions and sound as 47273fc72, same list as e588cad4f.
  //
  // B14358/B14363. The first 2,374 silent events are unchanged. Sal's previous A1.02 (45404)
  // is exactly 150 * 60 ticks before the ante at 54404. His push holds end_hand on 49039–49055
  // inclusive. Only 8,983 ticks count towards this mandatory call's 9,000-tick lockout, so the
  // fallback picks A1.01 (talk/engine.ts; boundary controls in talk.payout.test.ts). Using only
  // 5ef82909a's talk adapter or only its engine gives the same former 66557/2912 silent take.
  // The list-read take is byte-identical with either engine. No voice length changed.
  it("seed 2: the list read ends in tick 71,057 with 3,014 sound rows; silent lengths in tick 66,601 with 2,924; the tell draws three times, tell by tell; the cut sips' glasses are heard; each says which in its first line and in its kept take, under two names", async () => {
    const [list, silent] = await Promise.all([tool(), tool("--silent-lengths")]);
    const first = (out: string) => out.split("\n")[0];
    expect(first(list)).toContain("NIGHT OF SEED 2, THE LIST READ");
    expect(first(list)).toContain(`${timedOnDisk} of ${lines.length} lines timed from the list`);
    expect(first(list)).toContain("ends in tick 71057");
    expect(first(list)).not.toMatch(/silent lengths/i);
    expect(first(silent)).toContain("NIGHT OF SEED 2, SILENT LENGTHS");
    expect(first(silent)).toContain(`0 of ${lines.length} lines timed from the list`);
    expect(first(silent)).toContain("ends in tick 66601");
    expect(first(silent)).not.toMatch(/the list read/i);
    // The kept takes: two files, so one way never overwrites the other; each carries how its lines were timed.
    const a = JSON.parse(readFileSync(join(dir, "night.first.s2.take.json"), "utf8")) as { endedAt: number; over: boolean; linesTimed: string; linesTimedFromList: number; lines: number; sound: { kind: string; key: string | null; id: string; tick: number; action?: string; source?: string }[] };
    const b = JSON.parse(readFileSync(join(dir, "night.first.s2.silent.take.json"), "utf8")) as typeof a;
    expect({ endedAt: a.endedAt, over: a.over, linesTimed: a.linesTimed, linesTimedFromList: a.linesTimedFromList, lines: a.lines, rows: a.sound.length }).toEqual({ endedAt: 71057, over: true, linesTimed: "the list read", linesTimedFromList: timedOnDisk, lines: lines.length, rows: 3014 });
    expect({ endedAt: b.endedAt, over: b.over, linesTimed: b.linesTimed, linesTimedFromList: b.linesTimedFromList, lines: b.lines, rows: b.sound.length }).toEqual({ endedAt: 66601, over: true, linesTimed: "silent lengths", linesTimedFromList: 0, lines: lines.length, rows: 2924 });
    const speech = (t: typeof a) => t.sound.filter(s => s.kind === "line" && !s.key?.startsWith("wordless:"));
    expect([speech(a).length, speech(b).length]).toEqual([400, 392]);
    expect(speech(b).filter(s => s.tick === 45404 || s.tick === 54404).map(s => [s.tick, s.id, s.source, s.action])).toEqual([
      [45404, "A1.02", "Sal.mouth", "play"], [54404, "A1.01", "Sal.mouth", "play"],
    ]);
    for (const [take, draw, later] of [[a, 18423, 65515], [b, 17354, 61380]] as const) {
      expect(speech(take).filter(s => s.id.startsWith("B6.")).map(s => [s.tick, s.id, s.source, s.action])).toEqual([
        [draw + 12 * 60, "B6.01", "Sal.mouth", "play"], [draw + 25 * 60, "B6.06", "Vince.mouth", "play"],
        [later, "B6.04", "Sal.mouth", "play"],
      ]);
    }
    expect(a.sound.filter(s => s.key?.startsWith("wordless:")).map(s => s.id)).toEqual(["F1.23", "F1.27", "F1.18", "F1.16", "F1.23", "F1.16"]);
    expect(b.sound.some(s => s.key?.startsWith("wordless:"))).toBe(false);
    const rolls = (t: typeof a) => t.sound.filter(s => s.id === "money.roll" && s.action === "play" && s.source === "seat:Donnie").map(s => s.tick);
    expect([rolls(a), rolls(b)]).toEqual([[47534], [44098]]);
    const counts = (t: typeof a) => ["play", "stop", "set"].map(action => t.sound.filter(s => s.action === action).length);
    expect([counts(a), counts(b)]).toEqual([[2389, 13, 612], [2359, 10, 555]]);
    // THE TELL'S THREE DRAWS, TELL BY TELL (B9146). The file draws again at its steps 8, 15 and 22; steps 15 to 21 are
    // not drawn, so the mark at 15 is left out and the one at 22 is played as step 15: two later draws, three in all.
    const played = await import("../src/scenes/sal/built/played");
    const { laterDrawsOf, STEP_TICKS } = await import("../src/sound/system");
    const TELL = played.TELL_PERFORMANCE;
    const knots = (JSON.parse(readFileSync(join(root, "src/scenes/sal/built/puff.json"), "utf8")) as { performances: Record<string, { knots: number[][] }> }).performances[TELL]!.knots;
    const fileMarks = knots.filter((kn, i, all) => i > 0 && kn[1]! < 1 && all[i + 1]?.[1] === 1).map((kn) => kn[0]!);
    expect(fileMarks).toEqual([8, 15, 22]);
    expect(played.SKIPPED_STEPS[TELL]).toEqual({ from: 15, count: 7 });
    expect(fileMarks.map((step) => played.beatOfFileMark(TELL, step))).toEqual([8, null, 15]);
    expect(laterDrawsOf(TELL)).toEqual([8, 15]);
    const [second, third] = laterDrawsOf(TELL).map((step) => step * STEP_TICKS) as [number, number];
    const fourth = fileMarks[2]! * STEP_TICKS; // where the old take drew a fourth time: 88 ticks into the tell
    expect([second, third, fourth]).toEqual([32, 60, 88]);
    /** The tells of a take, each by the tick it began in: a draw at its step 8 with a draw at its step 15. */
    const tells = (t: typeof a): number[] => {
      const draws = t.sound.filter(s => s.id === "cigar.draw");
      expect(draws.every(s => s.action === "play" && s.source === "seat:Sal")).toBe(true);
      const at = new Set(draws.map(s => s.tick));
      expect(at.size).toBe(draws.length); // no draw doubled on a tick
      const began = [...at].filter(tick => at.has(tick + third - second)).map(tick => tick - second);
      for (const from of began) {
        // One first draw (the row at 0.05 of the action), then the two later ones, and no fourth: three in all.
        const inTell = [...at].filter(tick => tick >= from && tick <= from + fourth).map(tick => tick - from);
        expect(inTell.length, `the tell of tick ${from}`).toBe(3);
        expect(inTell.slice(1), `the tell of tick ${from}`).toEqual([second, third]);
        expect(inTell[0]! > 0 && inTell[0]! < second, `the tell of tick ${from}`).toBe(true);
      }
      return began;
    };
    expect(tells(a)).toEqual([10496, 10868, 12572, 12944, 18360, 18764, 36164, 37240]);
    expect(tells(b)).toEqual([10196, 11244, 11700, 12144, 12568, 17832, 18272, 18664, 34256]);
    // Tells interrupted before the third draw would not appear in tells(). Check the same full window,
    // including the tick of the old fourth draw. Do not infer a cut from a missing sound.
    type Event = typeof a.sound[number];
    const puffs = (rows: readonly Event[], start: number) => rows
      .filter(s => s.id === "cigar.draw" && s.tick >= start && s.tick <= start + fourth)
      .map(s => s.tick - start);
    for (const start of [11276, 11688, 17984, 20484]) expect(puffs(a.sound, start)).toEqual([9]);
    expect(puffs(b.sound, 33240)).toEqual([9]);
    // A new action begins exactly where the third draw would have been.
    expect(puffs(a.sound, 37656)).toEqual([9, second]);
    expect(puffs(b.sound, 34672)).toEqual([9, second]);
    expect(puffs(a.sound, 19108)).toEqual([9, second]); // cut at +36
    expect(puffs(b.sound, 17436)).toEqual([9, second]); // cut at +56
    expect(puffs(a.sound, 19972)).toEqual([]); // cut at +8, first draw due at +11
    expect([a, b].map(t => t.sound.filter(s => s.id === "cigar.draw").length)).toEqual([60, 58]);
    // The glass was still in his hand when cut. A later interruption, AFTER the set-down, is
    // not a second return: see 17156 and 58688 (list), 24888 (silent) in the whole-action checks.
    const cutList = ["5064 seat:Sal", "61720 seat:Sal", "63232 seat:Sal", "68080 seat:Sal"];
    // Donnie sip.2 at 64580: held from 64604, cut at 64631, first drawn free at 64656, not 64692.
    const cutSilent = ["5380 seat:Sal", "10808 seat:Sal", "27820 seat:Sal", "44824 seat:Donnie", "64656 seat:Donnie"];
    const glasses = (t: typeof a) => t.sound.filter(s => s.id === "glass.down_felt" && s.action === "play" && /^seat:(Sal|Vince|Donnie)$/.test(s.source ?? "")).map(s => `${s.tick} ${s.source}`);
    const bySeat = (rows: string[]) => ["Sal", "Vince", "Donnie"].map(man => rows.filter(r => r.endsWith(`:${man}`)).length);
    for (const [rows, cut] of [[glasses(a), cutList], [glasses(b), cutSilent]] as const) {
      expect(new Set(rows).size).toBe(rows.length); // no glass doubled on a tick
      for (const row of cut) expect(rows, row).toContain(row);
    }
    // The standing break's late actions. Starts and lengths come from actionSince and actionUntil
    // in the independent trace, not from the rows under test.
    const { FINE, fineRollStepsOf } = await import("../src/scenes/sal/built/fine");
    const grab = fineRollStepsOf(FINE.rollTicks, STEP_TICKS).touch * STEP_TICKS;
    expect([FINE.rollTicks, grab]).toEqual([400, 120]);
    const ordinary = played.VARIANT_PERFORMANCES[played.TELL_ACTION]![2]!;
    expect(ordinary).toBe("sal.action.idle-at-the-table.5");
    expect(laterDrawsOf(ordinary)).toEqual([20]);
    const again = 20 * STEP_TICKS;
    const at = (start: number, length: number, share = 0.05) => start + Math.round(length * share);
    const back = (man: string, variant: number) => {
      const file = JSON.parse(readFileSync(join(root, "src/scenes", man, "built/glass.json"), "utf8"));
      return Number(file.performances[`${man}.action.sip.${variant}`].back) * STEP_TICKS;
    };
    const wholeSip = 70176 + back("sal", 1);
    const donnie = 64464 + back("donnie", 3);
    expect([wholeSip, donnie]).toEqual([70356, 64588]);
    expect([bySeat(glasses(a)), bySeat(glasses(b))]).toEqual([[8, 9, 14], [4, 5, 11]]);
    // Every other return by start and file variant, including sips interrupted AFTER the return
    // (Sal at 16924 and 58512, Vince at 24732). A cut before the grab must add no row.
    const whole = (man: string, starts: [number, number][]) => starts.map(([start, variant]) =>
      `${start + back(man.toLowerCase(), variant)} seat:${man}`);
    expect(glasses(a).sort()).toEqual([
      ...cutList, ...whole("Sal", [[16924, 2], [19500, 3], [58512, 3]]), `${wholeSip} seat:Sal`,
      ...whole("Vince", [[14360, 3], [15568, 1], [18132, 3], [19232, 1], [27608, 2], [34340, 3], [40292, 1], [46524, 3], [66852, 2]]),
      ...whole("Donnie", [[6084, 3], [10796, 2], [19252, 3], [19728, 1], [22472, 3], [30536, 2], [39336, 3],
        [40140, 1], [41204, 2], [43868, 1], [44380, 2], [46444, 3], [53112, 1]]), `${donnie} seat:Donnie`,
    ].sort());
    // Silent Sal sip.1: held 55120 to the return at 55248, THEN cut at 55263. His sips at
    // 58576 and 59616 are cut at 58623 and 59627 before a grab: neither adds a set-down.
    const silentGlasses = [
      ...cutSilent, ...whole("Sal", [[55068, 1]]),
      ...whole("Vince", [[17712, 3], [24732, 1], [31392, 2], [43880, 1], [63644, 2]]),
      ...whole("Donnie", [[6760, 3], [10168, 1], [11564, 2], [21424, 1], [22688, 2], [26464, 1], [30544, 2], [52024, 2], [56712, 3]]),
    ].sort();
    expect(glasses(b).sort()).toEqual(silentGlasses);
    const lateSal = (rows: readonly Event[], start: number) => rows
      .filter(r => r.tick >= start && r.source === "seat:Sal" && ["money.handle", "cloth.wool", "chair.creak", "cigar.draw", "glass.down_felt"].includes(r.id))
      .map(r => [r.tick, r.id, r.action, r.key]);
    const play = (tick: number, id: string) => [tick, id, "play", null];
    const lean = (start: number) => [play(at(start, 88), "cloth.wool"), play(at(start, 88, 0.10), "chair.creak")];
    const listStart = 67384, silentStart = 63208, silentWindow = 62860;
    const cutReturn = 68080; // sip at 67888, cut at 68015; first step no longer held
    const listTail = [
      play(listStart + grab, "money.handle"), play(cutReturn, "glass.down_felt"),
      // The lean cuts the two-puff action at +16, before its second draw.
      play(at(69068, 184), "cigar.draw"), ...lean(69084), play(wholeSip, "glass.down_felt"),
    ];
    const silentTail = [
      // Keep the full earlier window, including the turn before the standing break.
      play(at(63012, 136), "cloth.wool"), play(silentStart + grab, "money.handle"),
      play(at(63712, 216), "cigar.draw"), play(at(64360, 176), "cigar.draw"), ...lean(64632),
      play(at(65784, 216), "cigar.draw"),
    ];
    expect(lateSal(a.sound, listStart)).toEqual(listTail);
    expect(lateSal(b.sound, silentWindow)).toEqual(silentTail);
    // Same-count controls on copies only: old grab, wrong seat, scheduled instead of actual set-down,
    // and a duplicated first puff instead of a true second one in a complete ordinary two-puff action.
    const replace = (rows: readonly Event[], tick: number, id: string, change: Partial<Event>) =>
      rows.map(r => r.tick === tick && r.id === id && r.source === "seat:Sal" ? { ...r, ...change } : r);
    expect(lateSal(replace(a.sound, listStart + grab, "money.handle", { tick: listStart + 16 }), listStart)).not.toEqual(listTail);
    expect(lateSal(replace(a.sound, wholeSip, "glass.down_felt", { source: "seat:Donnie" }), listStart)).not.toEqual(listTail);
    expect(lateSal(replace(a.sound, cutReturn, "glass.down_felt", { tick: 67888 + back("sal", 2) }), listStart)).not.toEqual(listTail);
    expect(lateSal(replace(b.sound, silentStart + grab, "money.handle", { tick: silentStart + 16 }), silentWindow)).not.toEqual(silentTail);
    const both = 14644;
    expect(puffs(b.sound, both)).toEqual([9, again]);
    expect(puffs(replace(b.sound, both + again, "cigar.draw", { tick: at(both, 184) }), both)).not.toEqual([9, again]);
    // Hash every field in original event order, not just the projections above.
    const digest = (rows: readonly Event[]) => createHash("sha256").update(JSON.stringify(rows)).digest("hex");
    const silentHash = "0a5a014c4a6b526668b96243ad9915f5beedbc1a78db5675f12630031f6f1517";
    expect(digest(a.sound)).toBe("c0ce8e84ae44d0bb30f0f8309504afff27333a71e588bc07da4b0dfd4dedfe39");
    expect(digest(b.sound)).toBe(silentHash);
    expect(digest(b.sound.slice(0, 2374))).toBe("516aecf1f37f3e7fadf6fb437e265eaf3a5a69a2d8383deea0d0340834d14678");
    expect(b.sound[2374]).toMatchObject({ tick: 54404, id: "A1.01", source: "Sal.mouth", action: "play" });
    const changedAnte = b.sound.map((r, i) => i === 2374 ? { ...r, id: "A1.02" } : r);
    expect(digest(changedAnte)).not.toBe(silentHash);
    const wrongOwner = replace(b.sound, 55248, "glass.down_felt", { source: "seat:Donnie" });
    const lateReturn = b.sound.map(r => r.tick === 64656 && r.source === "seat:Donnie" && r.id === "glass.down_felt"
      ? { ...r, tick: 64580 + back("donnie", 2) } : r);
    for (const sound of [wrongOwner, lateReturn]) {
      expect(glasses({ ...b, sound }).sort()).not.toEqual(silentGlasses);
      expect(digest(sound)).not.toBe(silentHash);
    }
    // The second ante variant: one knock on step 7. No early or late duplicate from stretching the call.
    const anteList = [8552, 29108, 44200, 58320];
    const anteSilent = [8144, 26280, 40808, 54408];
    for (const [t, antes] of [[a, anteList], [b, anteSilent]] as const) {
      const salKnocks = t.sound.filter(s => s.id === "table.knock" && s.action === "play" && s.source === "seat:Sal");
      for (const start of antes) {
        expect(salKnocks.filter(s => s.tick >= start && s.tick <= start + 88).map(s => s.tick - start),
          `ante at ${start}`).toEqual([7 * STEP_TICKS]);
      }
    }
  }, 240_000);
});
