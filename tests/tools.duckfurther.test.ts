// THE OFFLINE MIX TURNS A NAMED PLAIN SOUND FURTHER DOWN UNDER A VOICE, AS THE PAGE DOES (the lead's B8650,
// Dec 16, 2026: "Add the extinguisher tail to voice ducking if it can meet +10 dB with no clipping, measured
// before/after, also separate no-voice case.").
//
// The rule is the game's: furtherUnderVoiceDb of src/sound/levels.ts over TUNING.duckFurtherDb (the live player's
// side: tests/livesound.further.test.ts). Here: the mixer lays such a row mix.voiceOverRestMinDb plus its number
// down while a line sounds, over the same spans and the same ramp as the other plain sounds; with no line it is
// the mix it was, sample for sample; the other plain sounds are not moved by it.
// Nothing here sleeps, reads the time or asks the network; the night is counted in ticks.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { RATE, renderMix } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper command
import { furtherUnderVoiceDb } from "../tools/mix.mjs";
import { BED_IDS } from "../src/sound/book";
import { furtherUnderVoiceDb as liveRule } from "../src/sound/levels";
import { TUNING } from "../src/sound/tuning";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const tickHz: number = cfg.clock.tickHz;
const DEPTH: number = cfg.mix.voiceOverRestMinDb;
const FURTHER = TUNING.duckFurtherDb["ext.end"] as number;
const sine = (hz: number, seconds: number, db: number) => {
  const x = new Float32Array(Math.round(seconds * RATE));
  const a = 10 ** (db / 20);
  for (let n = 0; n < x.length; n++) x[n] = a * Math.sin((2 * Math.PI * hz * n) / RATE);
  return x;
};
const steady = (seconds: number, value: number) => new Float32Array(Math.round(seconds * RATE)).fill(value);
type Row = { id: string; kind?: string };
type Mix = { left: Float32Array; right: Float32Array; programGain: number; stats: { truePeakDb: number; duck: { further?: { furtherDb: number; depthDb: number; rows: number }[]; rowsTurned: number } } };
const dbOf = (x: number) => 20 * Math.log10(Math.max(Math.abs(x), 1e-12));

describe("a plain sound that stands further down under a voice, in the mix (renderMix, B8650)", () => {
  const quiet = { ...cfg.mix, programLufs: -40 };
  const turned = (row: Row) => row.kind !== "line";
  const duck = { depthDb: DEPTH, rampSeconds: TUNING.duckSeconds, turned };
  const further = { ...duck, furtherDb: (row: Row) => (row.id === "ext.end" ? FURTHER : 0) };
  const release = { tick: 0, id: "ext.end" };
  const line = { tick: 2 * tickHz, id: "G4.22", kind: "line", key: "line:Sal" };
  const base = { ticks: 6 * tickHz, tickHz, mix: quiet, reverb: false };
  const bank: Record<string, Float32Array> = { "G4.22": sine(300, 2, -20), "ext.end": steady(6, 0.25), "cards.deal": steady(6, 0.125) };
  const load = (row: Row) => bank[row.id] ?? null;
  const mixOf = (events: object[], d: object): Mix => renderMix({ ...base, load, events, duck: d });
  /** One mix less another, each before its program gain, at a time: what the rows only the first has put there. */
  const less = (a: Mix, b: Mix, seconds: number) => {
    const n = Math.round(seconds * RATE);
    return a.left[n]! / a.programGain - b.left[n]! / b.programGain;
  };

  it("lays it the further dB under the other plain sounds while the line sounds, and at its own level before and after", () => {
    const voice = mixOf([line], duck);
    const before = mixOf([release, line], duck);
    const after = mixOf([release, line], further);
    const rows = [1, 3, 5].map((s) => ({ s, before: dbOf(less(before, voice, s)), after: dbOf(less(after, voice, s)) }));
    const own = dbOf(less(before, voice, 1));
    // before the rule: mix.voiceOverRestMinDb under the line, as every plain sound
    expect(rows[1]!.before - own).toBeCloseTo(-DEPTH, 3);
    // with it: that and the number
    expect(rows[1]!.after - own).toBeCloseTo(-(DEPTH + FURTHER), 3);
    // outside the line: as it was
    expect(rows[0]!.after).toBeCloseTo(rows[0]!.before, 4);
    expect(rows[2]!.after).toBeCloseTo(rows[2]!.before, 4);
    // the same ramp at the same instants: half way down the ramp into the line both are between their ends
    const half = 2 + TUNING.duckSeconds / 2;
    expect(dbOf(less(after, voice, half))).toBeLessThan(own);
    expect(dbOf(less(after, voice, half))).toBeGreaterThan(own - (DEPTH + FURTHER));
    expect(dbOf(less(after, voice, 2 + TUNING.duckSeconds + 0.01)) - own).toBeCloseTo(-(DEPTH + FURTHER), 3);
    expect(dbOf(less(after, voice, 4 + TUNING.duckSeconds + 0.01)) - own).toBeCloseTo(0, 3);
    expect(after.stats.duck.further).toEqual([{ furtherDb: FURTHER, depthDb: DEPTH + FURTHER, rows: 1 }]);
    expect(before.stats.duck.further).toBeUndefined();
    expect(after.stats.duck.rowsTurned).toBe(before.stats.duck.rowsTurned);
    // no sample of the mix is higher for it
    expect(after.stats.truePeakDb).toBeLessThanOrEqual(before.stats.truePeakDb + 1e-9);
    console.log(`Further under a voice, the mixer, MEASURED on made-up files: the release against its own level ${rows.map((r) => `at ${r.s} s before ${(r.before - own).toFixed(2)} dB, after ${(r.after - own).toFixed(2)} dB`).join("; ")} (the line sounds 2 s to 4 s; the rule ${FURTHER} dB on top of ${DEPTH}).`);
  });

  it("THE NO-VOICE CASE: with no line in the take the mix is the mix without the rule, sample for sample", () => {
    const before = mixOf([release, { tick: 30, id: "cards.deal" }], duck);
    const after = mixOf([release, { tick: 30, id: "cards.deal" }], further);
    expect(after.left.length).toBe(before.left.length);
    let differ = 0;
    for (let n = 0; n < before.left.length; n++) if (before.left[n] !== after.left[n] || before.right[n] !== after.right[n]) differ++;
    expect(differ, "samples that differ with no voice in the take").toBe(0);
    expect(after.programGain).toBe(before.programGain);
    console.log(`Further under a voice, the no-voice case, MEASURED: ${before.left.length} samples a side, ${differ} differ.`);
  });

  it("moves no other plain sound: a card dealt under the same line is mix.voiceOverRestMinDb down with and without the rule", () => {
    const card = { tick: 0, id: "cards.deal" };
    const withRelease = mixOf([release, line], further);
    const both = mixOf([release, card, line], further);
    const own = dbOf(less(both, withRelease, 1));
    expect(dbOf(less(both, withRelease, 3)) - own).toBeCloseTo(-DEPTH, 3);
    expect(both.stats.duck.further).toEqual([{ furtherDb: FURTHER, depthDb: DEPTH + FURTHER, rows: 1 }]);
  });

  it("is not turned at all when the turn is off, and a number under 0 or a rule that is no function is refused", () => {
    const off = mixOf([release, line], { ...further, off: true });
    const plainOff = mixOf([release, line], { ...duck, off: true });
    let differ = 0;
    for (let n = 0; n < off.left.length; n++) if (off.left[n] !== plainOff.left[n]) differ++;
    expect(differ).toBe(0);
    expect(() => mixOf([release, line], { ...duck, furtherDb: () => -3 })).toThrow(/0 or more dB/);
    expect(() => mixOf([release, line], { ...duck, furtherDb: 8 })).toThrow(/function of a row/);
  });
});

describe("the mixer's rule is the game's (tools/mix.mjs, furtherUnderVoiceDb)", () => {
  it("gives every row the number the live player gives it", () => {
    const rows = [{ id: "ext.end", kind: "sound" }, { id: "ext.blast", kind: "sound" }, { id: "ext.start", kind: "sound" }, { id: "cards.deal", kind: "sound" }, { id: "bed.room_tone", kind: "sound" }, { id: "tape.hiss", kind: "sound" }, { id: cfg.music.radio[0].id, kind: "music" }, { id: "G4.22", kind: "line" }];
    for (const row of rows) expect(furtherUnderVoiceDb(row), row.id).toBe(liveRule(row, BED_IDS, TUNING.duckFurtherDb));
    expect(furtherUnderVoiceDb({ id: "ext.end", kind: "sound" })).toBe(FURTHER);
    expect(rows.filter((r) => furtherUnderVoiceDb(r) > 0).map((r) => r.id)).toEqual(["ext.end"]);
  });
});
