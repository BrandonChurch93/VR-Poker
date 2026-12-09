// The join before a row that opens with a wordless sound keeps a word's last release with its word (the manager's
// call M81, Dec 2, 2026). The rule is keepsRelease in pipeline/sound/lib/scene.mjs; the dry look over the kept
// takes is pipeline/sound/joinrule.mjs. No call, no credits; no file is written by these tests.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
// @ts-expect-error plain .mjs module without types
import { keepsRelease, JOIN_KEEPS_RELEASE, WALL_SILENCE_SECONDS, MIN_SILENCE_SECONDS } from "../pipeline/sound/lib/scene.mjs";
// @ts-expect-error plain .mjs module without types
import { HEAD_SECONDS } from "../pipeline/sound/headsounds.mjs";
// @ts-expect-error plain .mjs module without types
import { readAll, report, LAUGH, sceneTakes, sceneTakesWithNoWav } from "../pipeline/sound/joinrule.mjs";

const root = path.resolve(__dirname, "..");
type Run = { from: number; to: number };
type Join = { before: string; next: string; old: number; new: number; moved: boolean; ships: string[]; newSilence: Run; oldSilence: Run; part: Run; cutsOld: { before: { start: number; end: number }; next: { start: number; end: number } }; cutsNew: { before: { start: number; end: number }; next: { start: number; end: number } } | null };
type Take = { stem: string; joins: Join[] };

describe("the rule on measured silences (keepsRelease)", () => {
  const first = { from: 3.92, to: 4.0 };
  const second = { from: 4.06, to: 4.37 };
  const third = { from: 4.4, to: 5.0 };

  it("takes its two numbers from where they already stand", () => {
    expect(JOIN_KEEPS_RELEASE.maxSeconds).toBe(HEAD_SECONDS);
    expect(JOIN_KEEPS_RELEASE.wallSeconds).toBe(WALL_SILENCE_SECONDS);
    expect(MIN_SILENCE_SECONDS).toBe(0.05);
  });

  it("moves the join past a short sound that stands nearer the row before", () => {
    const got = keepsRelease([first, second], first);
    expect(got.run).toBe(second);
    expect(got.release.from).toBe(4.0);
    expect(got.release.to).toBe(4.06);
    expect(got.release.silenceBefore).toBeCloseTo(0.08, 9);
    expect(got.release.silenceAfter).toBeCloseTo(0.31, 9);
  });

  it("moves once, never twice", () => {
    // After the first short sound a second short sound follows (4.37 to 4.40): the join still goes to the second silence.
    expect(keepsRelease([first, second, third], first).run).toBe(second);
  });

  it("stays where the sound after the silence is longer than 0.1 s", () => {
    expect(keepsRelease([first, { from: 4.11, to: 4.5 }], first)).toBeNull();
    expect(keepsRelease([first, { from: 4.1, to: 4.5 }], first)).not.toBeNull(); // 0.1 s itself is still short
  });

  it("stays where the silence before the sound is a wall of 0.2 s or more", () => {
    expect(keepsRelease([{ from: 3.8, to: 4.0 }, { from: 4.06, to: 4.9 }], { from: 3.8, to: 4.0 })).toBeNull();
    const wall = { from: 3.8, to: 4.0 };
    expect(keepsRelease([wall, { from: 4.06, to: 4.9 }], wall)).toBeNull();
    const under = { from: 3.81, to: 4.0 };
    expect(keepsRelease([under, { from: 4.06, to: 4.9 }], under)).not.toBeNull();
  });

  it("stays where the sound stands nearer the next sound than the row before", () => {
    const before = { from: 3.9, to: 4.0 };
    expect(keepsRelease([before, { from: 4.06, to: 4.12 }], before)).toBeNull(); // 0.10 s before, 0.06 s after
    expect(keepsRelease([before, { from: 4.06, to: 4.16 }], before)).toBeNull(); // the same length: not the shorter one
  });

  it("stays where no measured silence follows the sound, or the silence is not in the list", () => {
    expect(keepsRelease([first], first)).toBeNull();
    expect(keepsRelease([second], first)).toBeNull();
  });
});

describe("the rule on the kept takes, dry (pipeline/sound/joinrule.mjs)", () => {
  const all: Take[] = readAll();
  const joins = all.flatMap((t) => t.joins.map((j) => ({ ...j, stem: t.stem })));
  // The lead's B4117 (6), Dec 8, 2026: a kept take whose record is on the disk and whose wav is not (a tree that
  // leaves audio/**/*.wav out to save room) is left out of the look without a word, so each row that reads the
  // takes' samples fails by name here, with the missing wav's path.
  const noWav: string[] = sceneTakesWithNoWav();
  const needTakes = () => {
    if (noWav.length) throw new Error(`kept takes whose record is on the disk and whose wav is not: ${noWav.length} (${noWav.join(", ")}); this tree holds no such wav (the file is not on the disk); the row reads each kept take's samples and cannot be read on a tree without them`);
  };

  it("puts the laugh's join inside the manager's silence of 4.06 to 4.37 s", () => {
    needTakes();
    const j = all.find((t) => t.stem === LAUGH.stem)!.joins[0];
    expect([j.before, j.next]).toEqual(["C6.20", "C6.21"]);
    expect(j.old).toBeCloseTo(3.96, 3);
    expect(j.part.from).toBeCloseTo(4.0, 3);
    expect(j.part.to).toBeCloseTo(4.06, 3);
    expect(j.moved).toBe(true);
    expect(j.new).toBeCloseTo(4.215, 3);
    expect(j.new).toBeGreaterThan(LAUGH.managerSilence.from);
    expect(j.new).toBeLessThan(LAUGH.managerSilence.to);
    // The small sound goes with the row before: its cut ends after it, and the laugh's cut starts after it.
    expect(j.cutsNew!.before.end).toBeGreaterThan(j.part.to);
    expect(j.cutsNew!.next.start).toBeGreaterThan(j.part.to);
    expect(j.cutsOld.next.start).toBeLessThan(j.part.from);
    expect(j.ships).toEqual([]);
  });

  it("moves the join of no shipped row", () => {
    needTakes();
    expect(joins.length).toBeGreaterThanOrEqual(18);
    const shipped = joins.filter((j) => j.ships.length > 0);
    expect(shipped.length).toBeGreaterThanOrEqual(12);
    expect(shipped.filter((j) => j.moved)).toEqual([]);
    // And where the planner ran with the rule, every shipped row's planned cut is the same with it and without it.
    for (const j of shipped) if (j.cutsNew) expect(j.cutsNew).toEqual(j.cutsOld);
  });

  it("finds no kept take of today that is cut by the rule: only a take bought from now on names it", () => {
    // The lead's B4131 (2), Dec 8, 2026: "a row that reads nothing does not pass". The takes read here are the ones
    // whose wav and record are both on the disk; on a tree with no wavs that was none, and the row passed.
    needTakes();
    const kept = sceneTakes();
    expect(kept.length, "the row read no kept take: none has both its wav and its record under audio/voice/source in this tree").toBeGreaterThan(0);
    for (const t of kept) {
      const rec = JSON.parse(fs.readFileSync(path.join(root, "audio/voice/source", `${t.stem}.json`), "utf8"));
      expect(rec.joinRule, t.stem).toBeUndefined();
    }
    expect(JOIN_KEEPS_RELEASE.on).toBe(true);
    expect(JOIN_KEEPS_RELEASE.decision).toBe("M81");
  });

  it("writes the report that is on disk (the time of reading aside)", () => {
    needTakes();
    const strip = (s: string) => s.split("\n").filter((l) => !l.startsWith("Read ")).join("\n");
    const disk = fs.readFileSync(path.join(root, "pipeline/sound/reports/join-before-wordless.md"), "utf8");
    expect(strip(report(all))).toBe(strip(disk));
  });
});
