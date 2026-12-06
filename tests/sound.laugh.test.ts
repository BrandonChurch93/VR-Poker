// Vince's laugh, row C6.21, on Brandon's word of Dec 4, 2026 (kit/notes/brief-sound-ninth-owner.md, Job 1). No call
// is made here. What is held: the guard of the four calls and the 300 credits; that the same words are never sent
// twice; where a laugh that runs into words ends; what the speech-to-text mark passes and misses; the level mark;
// the name of a kept take; and that the plan on paper needs no key and writes nothing.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { LAUGH9, SENT_BEFORE, isLaugh9Row, laugh9Charged, laugh9Guard, laughWhy, roadRow, laughEnd, laughWords, laughLevel, isLaughToken, isLaughTrial, laughSyllables, LAUGH_SYLLABLES, laughShape, LAUGH_SHAPE } from "../pipeline/sound/lib/laugh.mjs";
// @ts-expect-error a plain module with no types
import { FILES as READ_FILES, readSome } from "../pipeline/sound/laughread.mjs";
// @ts-expect-error a plain module with no types
import { decode } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error a plain module with no types
import { NOTE, isNoteRow, noteCharged } from "../pipeline/sound/lib/note.mjs";
// @ts-expect-error a plain module with no types
import { planRow, closeRow, readLedger } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error a plain module with no types
import { keptFileId } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain module with no types
import { sceneInputs, sendsNoWord, characterKinds } from "../pipeline/sound/lib/scene.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "config", "showcase.json"), "utf8"));
const roads = JSON.parse(readFileSync(join(root, "pipeline/sound/laugh-roads.json"), "utf8"));
const script = JSON.parse(readFileSync(join(root, "script", "lines.json"), "utf8")) as { id: string; speaker: string; kind: string; v4: string; spoken: string; text: string; tag: string | null }[];
const rate = 48000;
type L = Record<string, string>;
type Call = { n: number; road: string; v4: string; cutAway?: string; spelled?: string; why: string };
const call = (n: number, v4: string, road = "b"): Call => ({ n, road, v4, cutAway: v4.replace(/\[[^\]]*\]/g, "").trim(), why: "a reason" });
const bought = (rows: L[], c: Call, planned: number, charged: number, tail: string): L[] => {
  const p = planRow(rows, { time_mt: "Dec 5, 2026, 12:00:00 AM MT", row_id: LAUGH9.id, kind: "voice", model: "eleven_v4", seconds_or_characters: "164", planned_credits: String(planned), note: `${laughWhy(c)}; one scene of 2 rows (C6.20 C6.21); format pcm_48000` });
  return closeRow(p.rows, p.index, { charged, accountRemaining: 1, note: tail });
};
const signal = (seconds: number, bursts: [number, number][]) => {
  const out = new Float32Array(Math.round(seconds * rate));
  for (const [a, b] of bursts) for (let i = Math.round(a * rate); i < Math.round(b * rate) && i < out.length; i++) out[i] = 0.5 * Math.sin((2 * Math.PI * 440 * i) / rate);
  return out;
};

describe("the guard of Vince's laugh: four calls and 300 credits, whichever comes first", () => {
  it("is a unit of its own: its rows do not carry the reason of addendum 012 and are not counted against its 275", () => {
    const rows = bought([], call(1, "[x] [laughs] One."), 73, 72, "kept peanut.note.laugh1.wav; check not passed: mark 1, laugh: one unbroken run");
    expect(isLaugh9Row(rows[0])).toBe(true);
    expect(isNoteRow(rows[0])).toBe(false);
    expect(noteCharged(rows)).toBe(0);
    expect(laugh9Charged(rows)).toBe(72);
    expect(LAUGH9.reason).not.toContain(NOTE.reason);
    // The real ledger's rows of addenda 012 and 013 are not rows of this job.
    const real = readLedger(join(root, "audio/LEDGER.csv")) as L[];
    expect(real.filter((r) => r.row_id === "peanut.note" && isNoteRow(r)).length).toBe(3);
    expect(real.filter((r) => isNoteRow(r) && isLaugh9Row(r)).length).toBe(0);
  });
  it("the calls go in their order, and none is made while the take before waits to be measured", () => {
    expect(laugh9Guard([], call(1, "[x] [laughs] One."), 73).ok).toBe(true);
    expect(laugh9Guard([], call(2, "[x] [laughs] One."), 73).ok).toBe(false);
    const waiting = bought([], call(1, "[x] [laughs] One."), 73, 72, "kept peanut.note.laugh1.wav");
    expect(laugh9Guard(waiting, call(2, "[y] [laughs] Two."), 73)).toMatchObject({ ok: false });
    expect(laugh9Guard(waiting, call(2, "[y] [laughs] Two."), 73).why).toContain("not measured yet");
  });
  it("the same words are never sent twice: not the strings sent before this job, not a string of an earlier call", () => {
    for (const old of SENT_BEFORE) expect(laugh9Guard([], call(1, old), 60).why).toContain("never sent twice");
    expect(roads.sentBefore).toEqual(SENT_BEFORE);
    expect(SENT_BEFORE).toContain(script.find((l) => l.id === "C6.21")!.v4);
    const one = bought([], call(1, "[x] [laughs] One."), 73, 72, "kept peanut.note.laugh1.wav; check not passed: mark 2");
    expect(laugh9Guard(one, call(2, "[x] [laughs] One."), 73).why).toContain("never sent twice");
    expect(laugh9Guard(one, call(2, "[x]  [laughs] one."), 73).why).toContain("never sent twice"); // spaces and case aside
    expect(laugh9Guard(one, call(2, "[y] [laughs] Two."), 73).ok).toBe(true);
  });
  it("stops at the first take that passes, at the fourth call, and at 300 credits", () => {
    const passed = bought([], call(1, "[x] [laughs] One."), 73, 72, "kept peanut.note.laugh1.wav; checks passed");
    expect(laugh9Guard(passed, call(2, "[y] [laughs] Two."), 73).why).toContain("stops at the first take that passes");
    let rows: L[] = [];
    for (let n = 1; n <= 4; n++) {
      expect(laugh9Guard(rows, call(n, `[x] [laughs] Words ${n}.`), 73).ok).toBe(true);
      rows = bought(rows, call(n, `[x] [laughs] Words ${n}.`), 73, 72, `kept peanut.note.laugh${n}.wav; check not passed: mark 1`);
    }
    expect(laugh9Charged(rows)).toBe(288);
    expect(laugh9Guard(rows, call(5, "[x] [laughs] Words 5."), 73).why).toContain("No fifth call");
    // 300 credits before the fourth call: three calls at 100 leave nothing for a fourth.
    let dear: L[] = [];
    for (let n = 1; n <= 3; n++) dear = bought(dear, call(n, `[x] [laughs] Dear ${n}.`), 100, 100, `kept peanut.note.laugh${n}.wav; check not passed: mark 1`);
    expect(laugh9Guard(dear, call(4, "[x] [laughs] Dear 4."), 1).why).toContain("would pass the ceiling of 300");
    // A call that failed counts as a call.
    const failed = bought([], call(1, "[x] [laughs] One."), 73, 0, "failed call: HTTP 500");
    expect(laugh9Guard(failed, call(1, "[x] [laughs] Again."), 73).ok).toBe(false);
    expect(laugh9Guard(failed, call(2, "[x] [laughs] Again."), 73).ok).toBe(true);
  });
  it("letters outside the brackets are named, as words to cut away or as a laugh written out, or the call is refused", () => {
    expect(laugh9Guard([], { n: 1, road: "a", v4: "[x] Hahahaha!", why: "r" }, 73).why).toContain("named neither");
    expect(laugh9Guard([], { n: 1, road: "a", v4: "[x] Hahahaha!", spelled: "Hahahaha!", why: "r" }, 73).ok).toBe(true);
    expect(laugh9Guard([], { n: 1, road: "a", v4: "[x] Hahahaha, stop!", spelled: "Hahahaha, stop!", why: "r" }, 73).why).toContain("no laugh");
    expect(laugh9Guard([], { n: 1, road: "b", v4: "[x] [laughs] Get out!", cutAway: "Get in!", why: "r" }, 73).why).toContain("not the end");
    expect(laugh9Guard([], { n: 1, road: "c", v4: "[starts laughing] [laughs harder]", why: "r" }, 73).ok).toBe(true);
  });
  it("a call with no road, no words or no reason is refused", () => {
    expect(laugh9Guard([], { n: 1, road: "d", v4: "[x] One.", why: "r" }, 73).ok).toBe(false);
    expect(laugh9Guard([], { n: 1, road: "a", v4: " ", why: "r" }, 73).ok).toBe(false);
    expect(laugh9Guard([], { n: 1, road: "a", v4: "[x] One.", why: "" }, 73).ok).toBe(false);
  });
});

describe("the calls written down before they are made (pipeline/sound/laugh-roads.json)", () => {
  it("each call has its number in order, a road, words that were never sent before, and one line of reason", () => {
    const calls = roads.calls as Call[];
    expect(calls.length).toBeGreaterThanOrEqual(1);
    expect(calls.length).toBeLessThanOrEqual(LAUGH9.maxCalls);
    calls.forEach((c, i) => {
      expect(c.n).toBe(i + 1);
      expect(["a", "b", "c"]).toContain(c.road);
      expect(c.why.length).toBeGreaterThan(20);
      expect(SENT_BEFORE).not.toContain(c.v4);
      if (c.road === "b") expect(c.v4.endsWith(c.cutAway!)).toBe(true);
      if (c.spelled) expect(c.v4.endsWith(c.spelled)).toBe(true);
    });
    expect(new Set(calls.map((c) => c.v4.toLowerCase())).size).toBe(calls.length);
  });
  it("the row as sent keeps the script's row untouched; a laugh sent with words is a row with words, cut after a wordless lead", () => {
    const row = script.find((l) => l.id === "C6.21")!;
    const c = (roads.calls as Call[])[0];
    const sent = roadRow(row, c);
    expect(row.v4).toBe("[a real laugh, caught off guard, three beats] ...");
    expect([row.text, row.spoken]).toEqual(["Heh.", "Heh."]);
    expect(sent.v4).toBe(c.v4);
    expect(sent.spoken).toBe(c.cutAway);
    expect(sceneInputs([sent], { Vince: { id: "v" } })[0].text).toBe(c.v4);
    expect(sendsNoWord(sent)).toBe(false);
    const kinds = (characterKinds(sent, c.v4) as string[]).join("");
    expect(kinds.startsWith("d")).toBe(true); // the first bracket is the direction
    expect(kinds).toContain("s"); // the laugh tag is a wordless sound
    expect(kinds.endsWith("w".repeat(c.cutAway!.split(" ").pop()!.length))).toBe(true);
  });
  it("a laugh written out in letters is the row's sound: the row is laid and cut as a row with no word", () => {
    const row = script.find((l) => l.id === "C6.21")!;
    const c: Call = { n: 2, road: "a", v4: "[bursts out laughing] Hahahaha!", spelled: "Hahahaha!", why: "r" };
    const sent = roadRow(row, c);
    expect(sent.spoken).toBe("");
    expect(sendsNoWord(sent)).toBe(true);
    expect(new Set(characterKinds(sent, c.v4) as string[])).toEqual(new Set(["s", " "]));
    expect(sendsNoWord(row)).toBe(true); // the script's own row, sent as a bracket and dots, as before
    expect(sendsNoWord({ ...row, v4: "[x] Hahahaha!" })).toBe(false); // letters that are not named a sound are words, as before
    expect(laughWhy(c)).toContain('the laugh written out in letters as "Hahahaha!"');
  });
  it("a laugh a tool writes in one piece is laughing; a word is a word", () => {
    for (const w of ["ha", "Haha!", "hahahahahaha", "Ahahaha", "bahaha", "mwahaha", "heh", "hehehe", "hoho", "hah", "aha"]) expect(isLaughToken(w), w).toBe(true);
    for (const w of ["oh", "get", "out", "here", "that", "peanut", "hat", "had", "he", "a", "ah", "hello", "have"]) expect(isLaughToken(w), w).toBe(false);
  });
  it("the plan on paper needs no key, makes no call and writes nothing", () => {
    const before = readFileSync(join(root, "audio/LEDGER.csv"), "utf8");
    const r = spawnSync(process.execPath, [join(root, "pipeline/sound/sound.mjs"), "scene", "--piece", "peanut", "--note", "--laugh", "1", "--plan"], { encoding: "utf8", env: { ...process.env, HTTPS_PROXY: "", https_proxy: "" } });
    expect(r.stdout).toContain("No call is made by this command.");
    expect(r.stdout).toContain(`"${(roads.calls as Call[])[0].v4}"`);
    expect(r.stdout).toContain("the ceiling of 300");
    expect(readFileSync(join(root, "audio/LEDGER.csv"), "utf8")).toBe(before);
    // A call that is not written down is refused before anything else.
    const none = spawnSync(process.execPath, [join(root, "pipeline/sound/sound.mjs"), "scene", "--piece", "peanut", "--note", "--laugh", "9", "--plan"], { encoding: "utf8" });
    expect(none.status).toBe(7);
    expect(none.stderr).toContain("has no call 9");
  });
});

describe("where a laugh that runs into words ends", () => {
  it("in the measured silence before the first word, where there is one", () => {
    // a laugh of 0.05 to 1.6 s, a silence of 0.2 s, words from 1.8 s
    const mono = signal(3, [[0.05, 1.6], [1.8, 2.8]]);
    const e = laughEnd(mono, rate, 1.8);
    expect(e.inSilence).toBe(true);
    expect(e.end).toBeGreaterThan(1.6);
    expect(e.end).toBeLessThanOrEqual(1.64);
    // An estimate that is 0.2 s early or 0.1 s late finds the same silence.
    expect(laughEnd(mono, rate, 1.65).end).toBeCloseTo(e.end, 6);
    expect(laughEnd(mono, rate, 1.75).end).toBeCloseTo(e.end, 6);
  });
  it("at the quietest slice of the 0.25 s before the word, with a fade, where the laugh runs straight into it", () => {
    const mono = signal(3, [[0.05, 2.8]]);
    for (let i = Math.round(1.7 * rate); i < Math.round(1.72 * rate); i++) mono[i] *= 0.2; // a dip, not a silence
    const e = laughEnd(mono, rate, 1.8);
    expect(e.inSilence).toBe(false);
    expect(e.how).toContain("NO MEASURED SILENCE");
    expect(e.fade).toBe(0.03);
    expect(e.end).toBeGreaterThanOrEqual(1.7);
    expect(e.end).toBeLessThanOrEqual(1.73);
  });
  it("a silence far before the word is not the place: the cut does not give away the laugh's last second", () => {
    const mono = signal(3, [[0.05, 0.5], [0.8, 2.8]]);
    const e = laughEnd(mono, rate, 1.8);
    expect(e.inSilence).toBe(false);
    expect(e.end).toBeGreaterThan(1.5);
  });
});

describe("mark 4: what speech-to-text hears in the laugh's cut", () => {
  const { same, wordless } = { same: config.elevenlabs.checks.sameWords.same.map((x: { said: string; heard: string }) => [x.said, x.heard]), wordless: config.elevenlabs.checks.sameWords.wordless };
  const ask = { direction: "[laughing hard, caught off guard, can barely say it]", before: "That is now a three-dollar whiskey with a free peanut.", cutAway: "Get out of here!", same: [], syllables: wordless.syllables };
  void same;
  const hear = (...texts: string[]) => laughWords(texts.map((text, i) => ({ model: ["small.en", "medium.en"][i], text })), ask);
  it("laugh syllables pass, and nothing heard passes", () => {
    expect(hear("Ha ha ha ha!", "Hahaha.").pass).toBe(true);
    expect(hear("", "").pass).toBe(true);
    expect(hear("Heh heh.", "").pass).toBe(true);
    expect(hear("Ahahahaha!", "Bahahaha.").pass).toBe(true);
  });
  it("a word of the words cut away, of C6.20 or of the direction, heard by one hearing, misses it", () => {
    expect(hear("Ha ha ha. Get", "Ha ha ha.").pass).toBe(false);
    expect(hear("Ha ha.", "Ha ha, out of here.").pass).toBe(false);
    expect(hear("peanut. Ha ha.", "Ha ha.").pass).toBe(false);
    expect(hear("Ha ha.", "laughing hard").pass).toBe(false);
    expect(hear("Ha ha. Get", "Ha ha.").detail).toContain("small.en: get");
  });
  it("another word heard by one hearing alone is a flag and fails nothing; heard by both it misses", () => {
    const one = hear("Oh ha ha.", "Ha ha.");
    expect([one.pass, one.flag]).toEqual([true, true]);
    expect(hear("Oh ha ha.", "Thank you.").pass).toBe(false);
  });
});

describe("mark 5 and the name of a kept take", () => {
  const rules = { truePeakMaxDb: -1, notSilentMinDb: -45 };
  it("passes a cut whose peak ships at or under mix.truePeakMaxDb and whose loudness can be measured", () => {
    expect(laughLevel({ truePeakDb: -1.1, lufs: -19.7, samplePeakDb: -1.1, clipRuns: 0, seconds: 2 }, rules)).toMatchObject({ pass: true, gainDb: 0 });
    const hot = laughLevel({ truePeakDb: -0.2, lufs: -17, samplePeakDb: -0.4, clipRuns: 0, seconds: 2 }, rules);
    expect(hot.pass).toBe(true);
    expect(hot.gainDb).toBe(-0.8); // turned down to ship, as `ship` does for every voice cut
    expect(laughLevel({ truePeakDb: 0, lufs: -17, samplePeakDb: 0, clipRuns: 2, seconds: 2 }, rules).pass).toBe(false);
    expect(laughLevel({ truePeakDb: -50, lufs: -80, samplePeakDb: -50, clipRuns: 0, seconds: 2 }, rules).pass).toBe(false);
    expect(laughLevel({ truePeakDb: -3, lufs: NaN, samplePeakDb: -3, clipRuns: 0, seconds: 0.3 }, rules).pass).toBe(false);
  });
  it("a take of the laugh's calls belongs to the ledger's row peanut.note; the names of every other kept file read as before", () => {
    expect(keptFileId("peanut.note.laugh1.wav")).toBe("peanut.note");
    expect(keptFileId("peanut.note.laugh4.json")).toBe("peanut.note");
    expect(keptFileId("peanut.note.wordless.wav")).toBe("peanut.note"); // the two FAULT lines `check` printed for this take are gone
    expect(keptFileId("peanut.note.take1.remake.json")).toBe("peanut.note");
    expect(keptFileId("bed.neon.take1.wav")).toBe("bed.neon");
    expect(keptFileId("cigar.ash.piece1.note.remake.wav")).toBe("cigar.ash");
    expect(keptFileId("A5.16.take1.remake.json")).toBe("A5.16");
    expect(LAUGH9.stem(2)).toBe("peanut.note.laugh2");
  });
});

describe("a trial take of Vince's laugh made alone, on the lead's word (B846 (1), B874 (5), B884 (3)); the syllables' table is a description", () => {
  const trial = { n: 4, road: "a", trial: true, alone: true, v4: "[laughing hard] Ahahahaha!", spelled: "Ahahahaha!", why: "r" };
  const ledger = readLedger(join(root, "audio/LEDGER.csv")) as { row_id: string; note: string; credits_charged: string; planned_credits: string }[];
  const before = ledger.filter((r) => !r.note.includes(LAUGH9.trials.rule));

  it("one trial, call 4, 12 credits: open after the take that passed; no other number, no word to cut away, nothing over 12, and it says both `trial` and `alone`", () => {
    expect(LAUGH9.trials.calls).toEqual([4]);
    expect(LAUGH9.trials.ceiling).toBe(12);
    expect(isLaughTrial(trial)).toBe(true);
    const g = laugh9Guard(before, trial, 12);
    expect(g.ok, g.why).toBe(true);
    expect(g.note).toContain("a trial take of the row made alone");
    expect(g.note).toContain("not put in the game");
    expect(g.note).toContain(LAUGH9.reason);
    expect(laugh9Guard(before, trial, 13).why).toContain("would pass the 12 the lead gave");
    expect(laugh9Guard(before, { ...trial, trial: false }, 12).ok).toBe(false);
    expect(laugh9Guard(before, { ...trial, alone: false }, 12).ok).toBe(false);
    expect(laugh9Guard(before, { ...trial, n: 5 }, 12).ok).toBe(false);
    expect(laugh9Guard(before, { ...trial, v4: "[laughing hard] Ahaha, stop!", spelled: undefined, cutAway: "stop!" }, 12).ok).toBe(false);
    // The same words are never sent twice, a trial too; and a call that is no trial is still closed after the pass.
    for (const c of roads.calls.slice(0, 3)) expect(laugh9Guard(before, { ...trial, v4: c.v4, spelled: c.spelled ?? "Ha" }, 12).ok, c.v4).toBe(false);
    expect(laugh9Guard(before, { n: 4, road: "a", v4: "[x] Hahaha!", spelled: "Hahaha!", why: "r" }, 12).ok).toBe(false);
  });

  it("the roads' call 4 is that trial, written before the call, and its folder is under audio/trials/laugh9/", () => {
    const four = roads.calls.find((c: { n: number }) => c.n === 4);
    expect(four).toMatchObject({ n: 4, road: "a", trial: true, alone: true, v4: "[laughing hard] Ahahahaha!", spelled: "Ahahahaha!" });
    expect(LAUGH9.trials.folder(4)).toBe("audio/trials/laugh9/d-alone-call4");
    // A trial is never in the game: where its record is written, the game's cut is not the trial's cut.
    const rec = join(root, LAUGH9.trials.folder(4), "record.json");
    if (existsSync(rec)) {
      const r = JSON.parse(readFileSync(rec, "utf8")) as { cut: { sha256: string }; model: { byTheHistoryItem: boolean }; what: string };
      expect(r.what).toContain("NOT SHIPPED");
      expect(r.model.byTheHistoryItem).toBe(true);
      expect(createHash("sha256").update(readFileSync(join(root, "audio/voice/cuts/C6.21.wav"))).digest("hex")).not.toBe(r.cut.sha256);
    }
  });

  it("the syllables: tops nearer than the lead's 0.16 s are one syllable; numbers only, no verdict", () => {
    expect(LAUGH_SYLLABLES.joinSeconds).toBe(0.16);
    const read = (f: string) => { const d = decode(join(root, f)); return laughSyllables(d.mono, d.rate) as Record<string, any>; };
    const a = read("audio/trials/laugh9/a-shipped/cuts/C6.21.wav");
    const c = read("audio/trials/laugh9/c-take2-cut/cuts/C6.21.wav");
    const sal = read("audio/voice/cuts/F1.03.wav");
    // As sent to the lead, Dec 5, 2026, 10:08 AM MT (MEASURED): A 10 pulses in 5 syllables, C 16 in 14, F1.03 30 in 26.
    expect([a.pulses, a.syllables, a.byFirstTop.steps]).toEqual([10, 5, [0.54, 0.34, 0.25, 0.27]]);
    expect([c.pulses, c.syllables, c.byFirstTop.median, c.byFirstTop.mostInFirst, c.byHighestTop.mostInFirst, c.quietShare]).toEqual([16, 14, 0.26, 0.5, 0.3, 50]);
    expect([sal.pulses, sal.syllables, sal.byFirstTop.median, sal.byFirstTop.mostInFirst]).toEqual([30, 26, 0.34, 0.52]);
    // B884 (1): the range is withdrawn; the reader gives no "inside" and no pass.
    for (const r of [a, c, sal]) expect(Object.keys(r).some((k) => /inside|pass/i.test(k))).toBe(false);
  });

});

describe("three more rows of the description: the pitch's fall, what lies between syllables, the steps' spread (the lead's mail B884 (4))", () => {
  it("the floor of silence, 40 dB under the file's loudest slice, is named in the code as the sound owner's; numbers only, no verdict", () => {
    expect(LAUGH_SHAPE).toMatchObject({ pitchNearSeconds: 0.05, silentDbUnderLoudest: 40 });
    expect(LAUGH_SHAPE.rule).toContain("B884 (4)");
    const src = readFileSync(join(root, "pipeline/sound/lib/laugh.mjs"), "utf8");
    expect(src).toContain("THIS OWNER'S FLOOR");
    const d = decode(join(root, "audio/voice/cuts/F1.03.wav"));
    const h = laughShape(d.mono, d.rate) as Record<string, unknown>;
    expect(Object.keys(h).some((k) => /inside|pass|laugh/i.test(k))).toBe(false);
    expect(String(h.note)).toContain("Brandon's ear rules");
  });

  // The eight files are read in two halves, each a test of its own: on an idle machine the eight in one test took
  // 24.6 s (alone) and 25.3 s (among this owner's files) of the 30 s limit, over the 20 s the lead named, and the
  // limit stands (the lead's mails B1301 (5) and B1311 (4), Dec 5, 2026). The numbers, the names, their order and the
  // written reading are what they were: every one of the eight is still read and still held to its row.
  type ReadRow = { name: string; file: string; shape: { syllables: number; pitched: number; firstHz: number; lastHz: number; fallSemitones: number; between: { seconds: number; voiced: number; breathed: number; silent: number }; spread: { byFirstTop: number; byHighestTop: number } } };
  const line = (r: ReadRow) => [r.shape.syllables, r.shape.pitched, r.shape.firstHz, r.shape.lastHz, r.shape.fallSemitones, r.shape.between.seconds, r.shape.between.voiced, r.shape.between.breathed, r.shape.between.silent, r.shape.spread.byFirstTop, r.shape.spread.byHighestTop];
  const READ_AS_SENT: Record<string, number[]> = {
    "Sal F1.03": [26, 20, 336, 245, -5.5, 3.6, 26, 36, 38, 4.62, 4.62],
    "Donnie F1.33": [30, 30, 276, 189, -6.6, 3.39, 27, 50, 22, 2, 2.22],
    "Vince A": [5, 5, 375, 222, -9.1, 0.51, 73, 18, 10, 2.16, 2.16],
    "Vince B": [12, 11, 375, 248, -7.2, 1.52, 48, 28, 24, 2.36, 2.36],
    "Vince C": [14, 13, 387, 240, -8.3, 1.63, 44, 34, 22, 2.27, 1.36],
    "Vince D": [8, 8, 312, 190, -8.6, 1.23, 37, 24, 40, 2.04, 2.04],
    "Donnie F1.31": [8, 8, 356, 227, -7.8, 0.82, 45, 32, 23, 2.47, 2.18],
    "Sal D2.10": [9, 6, 271, 350, 4.4, 0.32, 19, 50, 31, 5.35, 5.35],
  };
  const READ_ORDER = ["Sal F1.03", "Donnie F1.33", "Vince A", "Vince B", "Vince C", "Vince D", "Donnie F1.31", "Sal D2.10"];
  const READ_HALVES: [number, number][] = [[0, 2], [2, 8]];
  const readHalf = (from: number, to: number) => {
    const rows = readSome(from, to) as ReadRow[];
    expect(rows.map((r) => r.name)).toEqual(READ_ORDER.slice(from, to));
    expect(Object.fromEntries(rows.map((r) => [r.name, line(r)]))).toEqual(Object.fromEntries(READ_ORDER.slice(from, to).map((n) => [n, READ_AS_SENT[n]])));
    const written = JSON.parse(readFileSync(join(root, "audio/trials/laugh9/reading.json"), "utf8"));
    expect(written.rows.slice(from, to).map((r: { name: string; shape: unknown; syllables: unknown }) => [r.name, r.shape, r.syllables])).toEqual(rows.map((r) => [r.name, JSON.parse(JSON.stringify(r.shape)), JSON.parse(JSON.stringify((r as unknown as { syllables: unknown }).syllables))]));
    return written;
  };

  it("the eight files read as sent to the lead on Dec 5, 2026, 10:23 AM MT, the first two (the longest), and the written reading holds the same numbers", () => {
    expect(READ_FILES.map((f: { name: string }) => f.name)).toEqual(READ_ORDER);
    expect(Object.keys(READ_AS_SENT)).toEqual(READ_ORDER);
    expect(READ_HALVES.flat()).toEqual([0, 2, 2, READ_ORDER.length]);
    expect(READ_FILES.find((f: { name: string }) => f.name === "Vince C").file).toBe("audio/trials/laugh9/c-take2-cut/cuts/C6.21.wav");
    const written = readHalf(...READ_HALVES[0]);
    expect(written.rows.length).toBe(READ_ORDER.length);
    expect(written.what).toContain("not a gate");
  });

  it("the eight files read as sent: the other six, by the same reading and held to the same written file", () => {
    readHalf(...READ_HALVES[1]);
  });
});
