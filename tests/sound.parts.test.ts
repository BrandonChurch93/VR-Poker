// The manager's call M50 (Dec 2, 2026, 1:26 PM MT): tape.load and rocket.launch by their parts. A PLAN ONLY.
// These tests hold the plan (six calls, the manager's words, the ledger's price), the guard that says no, the join
// and R2's one measure more, on signals made here by arithmetic. Nothing is bought and nothing is decoded.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper of the sound pipeline
import { PART_ROWS, PART_ROW_IDS, PARTS_CLOSING, PARTS_TOP_DB, M50_OPEN, partPrompt, partsPlan, partsMayBuy, joinParts, pitchRise } from "../pipeline/sound/lib/parts.mjs";
// @ts-expect-error plain JavaScript helper shared with the tools
import { peak, db } from "../tools/lib/audiochecks.mjs";

const rate = 48000;
const root = path.resolve(__dirname, "..");
const list = JSON.parse(fs.readFileSync(path.join(root, "sound/sounds.json"), "utf8"));
const sounds = list.sounds ?? list.rows ?? list;
const rand = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 2 ** 32) * 2 - 1;
};
const burst = (seconds: number, level: number, seed = 7) => {
  const r = rand(seed);
  return Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) => r() * level * Math.exp(-i / (0.03 * rate)));
};
const noise = (seconds: number, level: number, seed = 9) => {
  const r = rand(seed);
  return Float32Array.from({ length: Math.round(seconds * rate) }, () => r() * level);
};
const glide = (seconds: number, fromHz: number, toHz: number, level = 0.5) => {
  const n = Math.round(seconds * rate);
  let phase = 0;
  return Float32Array.from({ length: n }, (_, i) => {
    phase += (2 * Math.PI * (fromHz + ((toHz - fromHz) * i) / n)) / rate;
    return Math.sin(phase) * level;
  });
};
const part = (samples: Float32Array) => ({ samples, rate });

describe("M50, the plan: six calls, the manager's words, the ledger's price", () => {
  const plan = partsPlan({ sounds, price: 11.05, model: "eleven_text_to_sound_v3" });
  it("is six calls: three a row, in the row's order", () => {
    expect(PART_ROW_IDS).toEqual(["tape.load", "rocket.launch"]);
    expect(plan.calls).toBe(6);
    expect(plan.units.map((u: { key: string }) => u.key)).toEqual(["T1", "T2", "T3", "R1", "R2", "R3"]);
    expect(plan.units.map((u: { seconds: number }) => u.seconds)).toEqual([1, 1, 1, 1, 1.5, 0.5]);
  });
  it("costs what the manager measured: 71 planned (36 and 35), 142 with a remake of every part", () => {
    expect(plan.units.map((u: { cost: number }) => u.cost)).toEqual([12, 12, 12, 12, 17, 6]);
    expect(plan.byRow).toEqual({ "tape.load": 36, "rocket.launch": 35 });
    expect(plan.planned).toBe(71);
    expect(plan.withARemakeOfEveryPart).toBe(142);
  });
  it("sends each part's sentence followed by the rows' own closing sentence, with the row's prompt_influence", () => {
    for (const u of plan.units) {
      expect(u.prompt.endsWith(` ${PARTS_CLOSING}`)).toBe(true);
      expect(u.prompt_influence).toBe(sounds.find((s: { id: string }) => s.id === u.id).prompt_influence);
    }
    expect(partPrompt(PART_ROWS["rocket.launch"].parts[1])).toBe("A small bottle rocket firework flying off, one thin whistle rising in pitch, indoors. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices.");
    // The closing sentence is the one the two rows of the list end on today.
    for (const id of PART_ROW_IDS) expect(sounds.find((s: { id: string }) => s.id === id).prompt.endsWith(PARTS_CLOSING)).toBe(true);
  });
  it("is not open: the guard says no, and the plan's code holds no call", () => {
    expect(M50_OPEN).toBe(false);
    expect(plan.open).toBe(false);
    expect(partsMayBuy().ok).toBe(false);
    for (const file of ["pipeline/sound/lib/parts.mjs", "pipeline/sound/parts.mjs"]) {
      const text = fs.readFileSync(path.join(root, file), "utf8");
      expect(text).not.toMatch(/fetch\(|elevenlabs\.io|xi-api-key|ELEVENLABS_API_KEY|child_process/);
    }
  });
});

describe("M50, the join at no cost", () => {
  it("tape.load: silence between the parts, the door's shutting the loudest, the others within 3 dB", () => {
    const parts = [part(burst(0.2, 0.9, 1)), part(burst(0.3, 0.3, 2)), part(burst(0.15, 0.5, 3))];
    const j = joinParts("tape.load", parts, { rowSeconds: 3 });
    expect(j.pass).toBe(true);
    expect(j.seconds).toBeCloseTo(0.2 + 0.3 + 0.15 + 2 * 0.3, 3);
    expect(j.places.map((p: { start: number }) => +p.start.toFixed(3))).toEqual([0, 0.5, 1.1]);
    // The silence between the parts is silence.
    expect(peak(j.samples.subarray(Math.round(0.21 * rate), Math.round(0.49 * rate)))).toBe(0);
    const peaks = j.places.map((p: { peakDb: number }) => p.peakDb);
    expect(peaks[2]).toBeCloseTo(PARTS_TOP_DB, 3);
    expect(peaks[2] - peaks[0]).toBeCloseTo(2, 3);
    expect(peaks[2] - peaks[1]).toBeCloseTo(2, 3);
  });
  it("rocket.launch: a crossfade and no silence; the pop the loudest, the whistle 6 dB and the fuse 12 dB under it", () => {
    const parts = [part(noise(0.9, 0.2)), part(glide(1.2, 1800, 2600)), part(noise(0.3, 0.8, 5))];
    const j = joinParts("rocket.launch", parts, { rowSeconds: 3 });
    expect(j.pass).toBe(true);
    expect(j.seconds).toBeCloseTo(0.9 + 1.2 + 0.3 - 2 * 0.03, 3);
    const peaks = j.places.map((p: { peakDb: number }) => p.peakDb);
    expect(peaks[2]).toBeCloseTo(PARTS_TOP_DB, 3);
    expect(peaks[2] - peaks[1]).toBeCloseTo(6, 3);
    expect(peaks[2] - peaks[0]).toBeCloseTo(12, 3);
    // Where two parts cross they add, so the joined file's peak may stand over the loudest part's; it stays under full scale.
    expect(db(peak(j.samples))).toBeLessThan(0);
  });
  it("fails a join outside the manager's range, a level outside his range and a whole longer than the row", () => {
    const tape = [part(burst(0.2, 0.9, 1)), part(burst(0.3, 0.3, 2)), part(burst(0.15, 0.5, 3))];
    expect(joinParts("tape.load", tape, { rowSeconds: 3, joinSeconds: 0.6 }).pass).toBe(false);
    expect(joinParts("tape.load", tape, { rowSeconds: 3, under: { T1: 5 } }).pass).toBe(false);
    expect(joinParts("tape.load", tape, { rowSeconds: 1 }).pass).toBe(false);
    expect(joinParts("rocket.launch", tape, { rowSeconds: 3, joinSeconds: 0.1 }).pass).toBe(false);
    expect(() => joinParts("tape.load", tape.slice(0, 2), { rowSeconds: 3 })).toThrow();
  });
});

describe("M50, R2's one measure more: the whistle rises", () => {
  it("passes a tone that rises by a semitone or more, with the two pitches it read", () => {
    const r = pitchRise(glide(1.2, 1800, 2600), rate);
    expect(r.measured).toBe(true);
    expect(r.pass).toBe(true);
    expect(r.semitones).toBeGreaterThan(3);
    expect(r.first.hz).toBeGreaterThan(1800);
    expect(r.last.hz).toBeLessThan(2600);
  });
  it("fails a tone that stays, and a tone that falls", () => {
    expect(pitchRise(glide(1.2, 2000, 2000), rate).pass).toBe(false);
    expect(pitchRise(glide(1.2, 2600, 1800), rate).pass).toBe(false);
  });
  it("says NOT MEASURED where no clear pitch can be read, and that decides nothing", () => {
    const r = pitchRise(noise(1.2, 0.3), rate);
    expect(r.measured).toBe(false);
    expect(r.pass).toBeNull();
    expect(r.detail).toMatch(/^NOT MEASURED/);
    expect(pitchRise(new Float32Array(rate), rate).pass).toBeNull();
  });
});
