// The listen-first rows of Job 3 as one list, each with its reason (pipeline/sound/listenfirst.mjs; the lead's
// rulings B559 (6) and B565 (2), Dec 5, 2026). Held here: the two reasons that are measured only by that tool, on
// made samples; which cuts are Job 3's; and that the list on this branch names the rows the lead named.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { measuredReasons, ofJob3, ASK_FIRST, askFirstLines, spanReading, notMetUnits, NOT_MET, heldOutUnits, HELD_OUT } from "../pipeline/sound/listenfirst.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rate = 48000;
/** A take of `seconds`: a 220 Hz tone where `on(t)` is true, silence elsewhere. */
const take = (seconds: number, on: (t: number) => boolean) => {
  const samples = new Int16Array(Math.round(seconds * rate));
  for (let i = 0; i < samples.length; i++) samples[i] = on(i / rate) ? Math.round(12000 * Math.sin((2 * Math.PI * 220 * i) / rate)) : 0;
  return { samples, rate };
};
const on = (a: number, b: number) => (t: number) => t >= a && t < b;

describe("the listen-first rows of Job 3, one list with reasons (B559 (6))", () => {
  it("a one-word take with one short sound after its word is named, with its numbers; a word said once and clean is not", () => {
    const click = measuredReasons({ of: "rest9", made: "one line alone" }, "Call.", take(1.0, (t) => on(0.08, 0.54)(t) || on(0.79, 0.8)(t)));
    expect(click.length).toBe(1);
    expect(click[0]).toMatch(/^a one-word take with a short sound after its word \(MEASURED\): 0\.460 s of sound, a silence of 0\.250 s, then 0\.010 s of sound/);
    expect(click[0]).toContain("UNKNOWN what the short sound is");
    expect(measuredReasons({ of: "rest9", made: "one line alone" }, "Call.", take(1.0, on(0.08, 0.54)))).toEqual([]);
    // Not asked of a line of more words, nor of a cut already made at the silence between two sayings.
    expect(measuredReasons({ of: "rest9", made: "one line alone" }, "I call.", take(1.0, (t) => on(0.08, 0.54)(t) || on(0.79, 0.8)(t)))).toEqual([]);
    expect(measuredReasons({ of: "rest9", made: "one line alone", halves: { kept: "second", b544: { measures: { second: {} } } } }, "Call.", take(1.0, (t) => on(0.08, 0.54)(t) || on(0.79, 0.8)(t)))).toEqual([]);
  });

  it("a stretch kept whose last sound was counted as the word's stop and release is named, with its numbers", () => {
    const cut = { of: "rest9", made: "one line alone", halves: { kept: "second", b544: { measures: { first: {}, second: { release: { quietBefore: 0.06, seconds: 0.07 } } } } } };
    const r = measuredReasons(cut, "Bet.", null);
    expect(r.length).toBe(1);
    expect(r[0]).toContain("counted as the word's own stop and release");
    expect(r[0]).toContain("0.070 s of sound after a quiet of 0.060 s");
    expect(r[0]).toContain("UNKNOWN to the build whether it is the release or a breath");
  });

  it("C9.04's other saying is named as the other choice at no call (B1003 (2)); a third take with other words is named with its words and its sound (B979 (3))", () => {
    const halves = { kept: "second", other: { file: "audio/voice/cuts/other/C9.04.wav", start: 0, end: 1.07 }, heard: { first: { "small.en": "I quit.", "medium.en": "I quit." }, second: { "small.en": "I quit.", "medium.en": "I quit." } }, b544: { measures: { first: {}, second: {} } } };
    const both = measuredReasons({ id: "C9.04", of: "rest9", made: "one line alone", halves }, "I quit.", null);
    expect(both.length).toBe(1);
    expect(both[0]).toContain("B1003 (2)");
    expect(both[0]).toContain("the second saying of its take ships");
    expect(both[0]).toContain("audio/voice/cuts/other/C9.04.wav (1.07 s)");
    expect(both[0]).toContain('"I quit."');
    expect(both[0]).toContain("STATED by a tool");
    expect(both[0]).toContain("at no call");
    // No other row cut by this road is named so.
    expect(measuredReasons({ id: "A5.07", of: "rest9", made: "one line alone", halves }, "I quit.", null)).toEqual([]);
    const third = measuredReasons({ id: "F1.26", of: "rest9", made: "one line alone", take: "F1.26.take1.third", seconds: 0.59, noWord: { bursts: { count: 1, lengths: [0.15], gaps: [] } } }, "", null);
    expect(third.some((w: string) => w.includes("its one third take") && w.includes('"[dry] Hah!"') && w.includes("B979 (3)") && w.includes("0.15 s") && w.includes("0.30 s"))).toBe(true);
    expect(measuredReasons({ id: "F1.26", of: "rest9", made: "one line alone", take: "F1.26.take1.remake", seconds: 0.59, noWord: { bursts: { count: 1, lengths: [0.15], gaps: [] } } }, "", null).some((w: string) => w.includes("third take"))).toBe(false);
  });

  it("B5.02 and B9.06 stand first on the list, each with the row's word and what both hearings wrote beside it (B1056 (2))", () => {
    const row = (id: string, spoken: string) => ({ id, speaker: "Sal", spoken, files: [`public/audio/opus/voice/${id}.ogg`], reasons: ["x"] });
    const lines: string[] = askFirstLines([row("A1.01", "Ante up."), row("B9.06", "Lou's in Florida now."), row("B5.02", "Easy, twenty's the bet. Nobody needs a hero.")]);
    expect(lines[0]).toBe("## First of all");
    const items = lines.filter((l) => l.startsWith("- "));
    expect(items.length).toBe(2);
    expect(items[0].startsWith("- `B5.02` Sal")).toBe(true);
    expect(items[1].startsWith("- `B9.06` Sal")).toBe(true);
    expect(items[0]).toContain(`the row's word is "twenty's"; both hearings wrote "20's"`);
    expect(items[1]).toContain(`the row's word is "Lou's"; both hearings wrote "Lose"`);
    for (const l of items) { expect(l).toContain("STATED by a tool, not a hearing"); expect(l).toContain("UNKNOWN to the build which is said"); }
    expect(lines.join("\n")).toContain("B1056 (2)");
    expect(askFirstLines([row("A1.01", "Ante up.")])).toEqual([]);
    // Third, C6.04 (B1082 (1)): its wordless start with the span's measured reading and the tool's writing beside it.
    const reading = { start: 0.03, end: 2.02, bursts: 3, lengths: [0.4, 0.5, 0.3], widest: 0.21, levelDb: -24.1, wordsLevelDb: -20.3, heard: "Hahaha" };
    const three: string[] = askFirstLines([row("C6.04", "Right off the head!"), row("B9.06", "Lou's in Florida now."), row("B5.02", "Easy, twenty's the bet. Nobody needs a hero.")], { "C6.04": reading }).filter((l: string) => l.startsWith("- "));
    expect(three.map((l) => l.slice(0, 9))).toEqual(["- `B5.02`", "- `B9.06`", "- `C6.04`"]);
    expect(three[2]).toContain("0.03 to 2.02 s");
    expect(three[2]).toContain("3 bursts of 0.40, 0.50, 0.30 s");
    expect(three[2]).toContain("longest silence between two bursts 0.21 s");
    expect(three[2]).toContain("-24.1 dBFS beside the words' -20.3 dBFS");
    expect(three[2]).toContain(`"Hahaha" (STATED by a tool, not a hearing)`);
    expect(three[2]).toContain("UNKNOWN to the build what the sound is");
    expect(three[2]).toContain("B1082 (1)");
    expect(three[2].toLowerCase()).not.toMatch(/a laugh|is laughing|laughter/);
    // With no reading the row is not written half: it is left out of the section.
    expect(askFirstLines([row("C6.04", "Right off the head!")]).filter((l: string) => l.startsWith("- ")).length).toBe(0);
    // The reading itself: bursts, the longest silence between two, the span's level beside the words' (pure, on samples).
    const rate = 16000;
    const tone = (sec: number, amp: number) => Array.from({ length: Math.round(sec * rate) }, (_, i) => amp * Math.sin((2 * Math.PI * 220 * i) / rate));
    const hush = (sec: number) => new Array(Math.round(sec * rate)).fill(0);
    const mono = Float32Array.from([...hush(0.1), ...tone(0.3, 0.2), ...hush(0.4), ...tone(0.3, 0.2), ...hush(0.1), ...tone(0.8, 0.4), ...hush(0.1)]);
    const got = spanReading(mono, rate, { start: 0.1, end: 1.2 }, { start: 1.2, end: 2.0 });
    expect(got.bursts).toBe(2);
    expect(got.widest).toBeCloseTo(0.4, 1);
    expect(got.lengths.length).toBe(2);
    expect(got.wordsLevelDb - got.levelDb).toBeGreaterThan(6);
    expect(got.start).toBe(0.1);
    expect(got.end).toBe(1.2);
    // The two writings are the tool's own, as each cut's record holds them; and the list written on this branch opens with the section.
    for (const a of ASK_FIRST.rows.filter((x: { word?: string }) => x.word)) {
      const cut = JSON.parse(readFileSync(join(root, `audio/voice/cuts/${a.id}.json`), "utf8"));
      expect(cut.firstTakeShips.heard, a.id).toContain(a.word);
      expect(cut.firstTakeShips.heard, a.id).toContain(a.written);
    }
    const md = readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.md"), "utf8");
    expect(md.indexOf("## First of all")).toBeGreaterThan(0);
    expect(md.indexOf("## First of all")).toBeLessThan(md.indexOf("## By reason"));
    const json = JSON.parse(readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.json"), "utf8"));
    expect(json.first.map((f: { id: string }) => f.id)).toEqual(["B5.02", "B9.06", "C6.04"]);
    const c604 = json.first[2];
    const cut604 = JSON.parse(readFileSync(join(root, "audio/voice/cuts/C6.04.json"), "utf8"));
    expect(c604.reading.start).toBe(cut604.timing.wordlessStart.start);
    expect(c604.reading.end).toBe(cut604.timing.wordlessStart.end);
    expect(c604.reading.heard).toBe(cut604.timing.wordlessStart.heard);
    expect(c604.reading.bursts).toBeGreaterThan(0);
    expect(md.indexOf("- `B9.06`")).toBeLessThan(md.indexOf("- `C6.04`"));
  });

  it("a cut of Job 3 is a line made alone for it, or a row of one of its scenes", () => {
    expect(ofJob3({ of: "rest9", take: "A6.39.take1" })).toBe(true);
    expect(ofJob3({ take: "rest.A13.m02.take1" })).toBe(true);
    expect(ofJob3({ of: "hand", take: "C6.21.take1" })).toBe(false);
    expect(ofJob3({ take: "A6.s01.take2" })).toBe(false);
  });

  it("the list written on this branch names A6.39 and A6.01 for the short sound after the word, and no row of it says how a line sounds", () => {
    const file = join(root, "pipeline/sound/reports/listen-first-job3.json");
    expect(existsSync(file)).toBe(true);
    const list = JSON.parse(readFileSync(file, "utf8")) as { rows: number; withFile: number; list: { id: string; reasons: string[] }[] };
    expect(list.list.length).toBe(list.rows);
    expect(list.rows).toBeLessThanOrEqual(list.withFile);
    // The rows the lead put on the list by name that are not of Job 3 (B602 (4a)): each with its line, and none judged.
    const also = (JSON.parse(readFileSync(file, "utf8")) as { also: { id: string; reasons: string[]; by: string }[] }).also;
    expect(also.map((r) => r.id)).toContain("D1.r03");
    for (const r of also) {
      expect(r.by, r.id).toMatch(/the lead's mail B\d+/);
      expect(r.reasons.some((w) => /MEASURED/.test(w) && /UNKNOWN/.test(w)), r.id).toBe(true);
      expect(list.list.some((x) => x.id === r.id), r.id).toBe(false);
      for (const w of r.reasons) expect(w.replace(/"[^"]*"/g, '""'), r.id).not.toMatch(/\b(sounds good|sounds right|sounds fine|is good|well voiced|natural)\b/i);
    }
    const short = list.list.filter((r) => r.reasons.some((w) => w.startsWith("a one-word take with a short sound after its word"))).map((r) => r.id);
    expect(short).toEqual(expect.arrayContaining(["A6.01", "A6.39"]));
    for (const r of list.list) {
      expect(r.reasons.length, r.id).toBeGreaterThan(0);
      // What stands between quotation marks is the row's own words or a tool's hearing of them ("Now is good."), not this list's judgement.
      for (const w of r.reasons) expect(w.replace(/"[^"]*"/g, '""'), r.id).not.toMatch(/\b(sounds good|sounds right|sounds fine|is good|well voiced|natural)\b/i);
    }
  });

  it("the two units not met after the take again are on the list by name, both takes kept, the words heard beside the script's (B2346 (2))", () => {
    // The lead's mail B2346 (2), Dec 7, 2026, 2:37 AM MT: "Keep both takes of each on your disk and put the two units
    // on the listen-first list with the words heard beside the script's." The words are read by the tool from each
    // unit's own record (audio/records/talk.<unit>.md), where the hearings wrote them: STATED by a tool, not an ear.
    type Heard = { id: string; speaker: string; script: string; small: string; medium: string };
    type Unit = { unit: string; rows: string[]; by: string; takes: { file: string; onDisk: boolean; bought: string; heard: Heard[] }[] };
    expect(NOT_MET).toBe("pipeline/sound/rest/listen-notmet.json");
    const units: Unit[] = notMetUnits();
    expect(units.map((u: Unit) => u.unit)).toEqual(["rest.G5.m01", "C5.06"]);
    const items = (JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, unknown> }).items;
    for (const u of units) {
      expect(u.by, u.unit).toMatch(/the lead's mail B2346 \(2\)/);
      expect(u.takes.map((t) => t.file), u.unit).toEqual([`audio/voice/source/${u.unit}.take1.wav`, `audio/voice/source/${u.unit}.take1.remake.wav`]);
      for (const t of u.takes) {
        expect(t.onDisk, t.file).toBe(true);
        expect(existsSync(join(root, t.file)), t.file).toBe(true);
        expect(t.bought, t.file).toMatch(/^Dec 7, 2026, 2:2\d:\d\d AM MT$/);
        expect(t.heard.length, t.file).toBe(1);
      }
      // Not met: no row of the unit is in the game's list.
      for (const id of u.rows) expect(items[id], id).toBeUndefined();
    }
    const [g5, c5] = units;
    expect(g5.rows).toEqual(["G5.01", "G5.02"]);
    for (const t of g5.takes) {
      expect(t.heard[0].id).toBe("G5.02");
      expect(t.heard[0].script).toBe("Then why's he looking at me? Uncle Sal, why is he looking at me?");
      expect(t.heard[0].small).toMatch(/^Then why is he looking at me\?/);
      expect(t.heard[0].medium).toMatch(/^Then why is he looking at me\?/);
    }
    expect(c5.rows).toEqual(["C5.06"]);
    for (const t of c5.takes) {
      expect(t.heard[0].script).toBe("The jacket! Did it get the jacket? We're good, we're good.");
      expect(t.heard[0].small).toMatch(/^The jacket! Did we get the jacket\?/);
      expect(t.heard[0].medium).toMatch(/^The jacket! Did we get the jacket\?/);
    }
    // The written list carries them, in the report and in its data, and judges nothing.
    const md = readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.md"), "utf8");
    expect(md).toContain("## Not met after the take again: not in the game's list, both takes kept");
    for (const u of units) for (const t of u.takes) expect(md).toContain(`\`${t.file}\``);
    expect(md).toContain('small.en heard "Then why is he looking at me? Uncle Sal, why is he looking at me?"');
    expect(md).toContain("UNKNOWN");
    const data = JSON.parse(readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.json"), "utf8")) as { notMet: Unit[]; list: { id: string }[] };
    expect(data.notMet.map((u) => u.unit)).toEqual(["rest.G5.m01", "C5.06"]);
    for (const u of data.notMet) for (const id of u.rows) expect(data.list.some((r) => r.id === id), id).toBe(false);
  });
  it("H1.10, whose take again passed the machine checks and is held out for its words, is on the list beside them (B2359 (2))", () => {
    // The lead's mail B2359 (2), Dec 7, 2026, 2:51 AM MT: "H1.10 passed the machine checks and is held out by B544 (5),
    // its last word scored 0.001 by the aligner and no hearing placing its ten words: it stays out of the list. No third
    // take. It goes on the listen-first list beside the two units not met, with the words heard beside the script's."
    type Take = { file: string; onDisk: boolean; bought: string; sceneHeard: string; heard: { id: string; script: string; small: string; medium: string }[] };
    type Row = { id: string; speaker: string; script: string; cut: string; cutOnDisk: boolean; take: string; inTheList: boolean; timing: { passed: boolean; state: string; why: string } | null };
    type Unit = { unit: string; rows: Row[]; by: string; record: string; takes: Take[] };
    expect(HELD_OUT).toBe("pipeline/sound/rest/listen-heldout.json");
    const units: Unit[] = heldOutUnits();
    expect(units.map((u: Unit) => u.unit)).toEqual(["H1.10"]);
    const [u] = units;
    expect(u.by).toMatch(/the lead's mail B2359 \(2\)/);
    expect(u.record).toBe("audio/records/talk.H1.10.md");
    expect(u.takes.map((t) => t.file)).toEqual(["audio/voice/source/H1.10.take1.wav", "audio/voice/source/H1.10.take1.remake.wav"]);
    for (const t of u.takes) {
      expect(t.onDisk, t.file).toBe(true);
      expect(t.bought, t.file).toMatch(/^Dec 7, 2026, 2:23:\d\d AM MT$/);
    }
    // The words heard, each take's, beside the script's: STATED by a tool, read from the unit's own record.
    expect(u.takes[0].sceneHeard).toBe("Kid, give me a towel. A clean one. Forget it.");
    expect(u.takes[0].heard.map((h) => [h.id, h.small, h.medium])).toEqual([["H1.10", "Kid, give me a towel. A clean one. Forget it.", "Kid, give me a towel. A clean one. Forget it."]]);
    expect(u.takes[1].sceneHeard).toBe("Kid, get me a towel, a clean one. Forget it.");
    expect(u.takes[1].heard).toEqual([]);
    expect(u.rows.length).toBe(1);
    const [row] = u.rows;
    expect([row.id, row.speaker, row.script]).toEqual(["H1.10", "Sal", "Kid, get me a towel... a clean one... forget it."]);
    // Its cut is kept, of the take again; its words' times did not pass, and the tool says of which word; it is not in the game's list.
    expect([row.cut, row.cutOnDisk, row.take]).toEqual(["audio/voice/cuts/H1.10.wav", true, "H1.10.take1.remake"]);
    expect(row.timing?.passed).toBe(false);
    expect(row.timing?.why).toContain('"it." (score 0.001');
    expect(row.inTheList).toBe(false);
    const items = (JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, unknown> }).items;
    expect(items["H1.10"]).toBeUndefined();
    // The written list carries it, in the report and in its data, and judges nothing.
    const md = readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.md"), "utf8");
    expect(md).toContain("## Held out of the game's list for its words: the kept take passed its machine checks");
    for (const t of u.takes) expect(md).toContain(`\`${t.file}\``);
    expect(md).toContain('the scene as heard "Kid, get me a towel, a clean one. Forget it."');
    const data = JSON.parse(readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.json"), "utf8")) as { heldOut: Unit[]; list: { id: string }[] };
    expect(data.heldOut.map((x) => x.unit)).toEqual(["H1.10"]);
    expect(data.list.some((r) => r.id === "H1.10")).toBe(false);
  });
});
