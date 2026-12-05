// The listen-first rows of Job 3 as one list, each with its reason (pipeline/sound/listenfirst.mjs; the lead's
// rulings B559 (6) and B565 (2), Dec 5, 2026). Held here: the two reasons that are measured only by that tool, on
// made samples; which cuts are Job 3's; and that the list on this branch names the rows the lead named.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { measuredReasons, ofJob3 } from "../pipeline/sound/listenfirst.mjs";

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
});
