// The manager's call M50 (Dec 2, 2026, 1:26 PM MT): tape.load and rocket.launch by their parts. A PLAN ONLY.
// These tests hold the plan (six calls, the manager's words, the ledger's price), the guard that says no, the join
// and R2's one measure more, on signals made here by arithmetic. Nothing is bought and nothing is decoded.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper of the sound pipeline
import { PART_ROWS, PART_ROW_IDS, PARTS_CLOSING, PARTS_TOP_DB, M50_OPEN, M66, partPrompt, partsPlan, partsMayBuy, joinParts, holdJoined, MIXER_MEASURE, pitchRise, partLength, firstSounding } from "../pipeline/sound/lib/parts.mjs";
// @ts-expect-error plain JavaScript helper of the sound pipeline
import { PEAK_MARGIN_DB } from "../pipeline/sound/lib/ship.mjs";
// @ts-expect-error plain JavaScript helper shared with the tools
import { truePeakDb } from "../tools/lib/mixer.mjs";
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
// M80: the limit of the joined file is the config's own, never a number written here.
const truePeakMaxDb: number = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")).mix.truePeakMaxDb;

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
    const j = joinParts("tape.load", parts, { truePeakMaxDb, rowSeconds: 3 });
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
    const j = joinParts("rocket.launch", parts, { truePeakMaxDb, rowSeconds: 3 });
    expect(j.pass).toBe(true);
    expect(j.seconds).toBeCloseTo(0.9 + 1.2 + 0.3 - 2 * 0.03, 3);
    const peaks = j.places.map((p: { peakDb: number }) => p.peakDb);
    expect(peaks[2]).toBeCloseTo(PARTS_TOP_DB, 3);
    expect(peaks[2] - peaks[1]).toBeCloseTo(6, 3);
    expect(peaks[2] - peaks[0]).toBeCloseTo(12, 3);
    // Where two parts cross they add (M66: the part after starts whole under the fading end of the part before), so
    // the joined file's loudest sample may stand over the loudest part's own peak. It is measured and said, not hidden.
    expect(db(peak(j.sum))).toBeGreaterThanOrEqual(PARTS_TOP_DB - 1e-6);
    expect(j.inJoined.map((q: { sumDb: number }) => Number.isFinite(q.sumDb))).toEqual([true, true, true]);
  });
  it("fails a join outside the manager's range, a level outside his range and a whole longer than the row", () => {
    const tape = [part(burst(0.2, 0.9, 1)), part(burst(0.3, 0.3, 2)), part(burst(0.15, 0.5, 3))];
    expect(joinParts("tape.load", tape, { truePeakMaxDb, rowSeconds: 3, joinSeconds: 0.6 }).pass).toBe(false);
    expect(joinParts("tape.load", tape, { truePeakMaxDb, rowSeconds: 3, under: { T1: 5 } }).pass).toBe(false);
    expect(joinParts("tape.load", tape, { truePeakMaxDb, rowSeconds: 1 }).pass).toBe(false);
    expect(joinParts("rocket.launch", tape, { truePeakMaxDb, rowSeconds: 3, joinSeconds: 0.1 }).pass).toBe(false);
    expect(() => joinParts("tape.load", tape.slice(0, 2), { truePeakMaxDb, rowSeconds: 3 })).toThrow();
  });
});

describe("M66, into M50's plan: the lengths, the joins of the rocket and the mark", () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
  const tol = config.elevenlabs.checks.lengthToleranceFraction;
  const rocket = PART_ROWS["rocket.launch"].parts;
  it("(a) the kit's 10% holds for each part's take against the seconds of its own call: 1 s, 1.5 s, 0.5 s", () => {
    expect(tol).toBe(0.1); // the kit's number, read from the config, never written into the code
    expect(rocket.map((p: { seconds: number }) => p.seconds)).toEqual([1, 1.5, 0.5]);
    expect(partLength(rocket[0], 1.0, tol).pass).toBe(true);
    expect(partLength(rocket[0], 1.1, tol).pass).toBe(true);
    expect(partLength(rocket[0], 1.11, tol).pass).toBe(false);
    expect(partLength(rocket[1], 1.36, tol).pass).toBe(true); // 1.5 s: 1.35 to 1.65 s
    expect(partLength(rocket[1], 1.34, tol).pass).toBe(false);
    expect(partLength(rocket[1], 1.66, tol).pass).toBe(false);
    expect(partLength(rocket[2], 0.45, tol).pass).toBe(true); // 0.5 s: 0.45 to 0.55 s
    expect(partLength(rocket[2], 0.44, tol).pass).toBe(false);
    expect(partLength(rocket[2], 0.3, tol).detail).toContain("0.5 s of its own call");
  });
  it("(a) for the joined file only M50's own line holds: a joined file of 1.23 s or of 2.34 s passes, one over 3 s does not", () => {
    const tape = joinParts("tape.load", [part(burst(0.18, 0.5, 1)), part(burst(0.3, 0.7, 2)), part(burst(0.15, 0.4, 3))], { truePeakMaxDb, rowSeconds: 3 });
    expect(tape.seconds).toBeCloseTo(1.23, 3);
    expect(tape.pass).toBe(true);
    const rock = joinParts("rocket.launch", [part(noise(0.9, 0.2)), part(glide(1.2, 1800, 2600)), part(burst(0.3, 0.8, 5))], { truePeakMaxDb, rowSeconds: 3 });
    expect(rock.seconds).toBeCloseTo(2.34, 3);
    expect(rock.pass).toBe(true);
    // No line of the join asks 10% of the row's 3 s; only "no longer than the row".
    expect(rock.lines.map((l: { name: string }) => l.name)).not.toContain("length");
    const long = joinParts("rocket.launch", [part(noise(1.1, 0.2)), part(glide(1.65, 1800, 2600)), part(burst(0.55, 0.8, 5))], { truePeakMaxDb, rowSeconds: 3 });
    expect(long.seconds).toBeCloseTo(3.24, 3);
    expect(long.lines.find((l: { name: string }) => l.name === "the whole is no longer than the row").pass).toBe(false);
  });
  it("(b) at the rocket's two joins the part before fades out under the part after it, and the part after it starts whole", () => {
    const x = Math.round(0.03 * rate);
    const fuse = noise(0.9, 0.2);
    const pop = burst(0.3, 0.8, 5); // its loudest sample is among its first: the sound a fade-in would turn down
    const whistle = new Float32Array(Math.round(1.2 * rate)); // a silent part between, so each neighbour can be read alone
    whistle[1000] = 0.5;
    const j = joinParts("rocket.launch", [part(fuse), part(whistle), part(pop)], { truePeakMaxDb, rowSeconds: 3 });
    const g1 = 10 ** (j.gains[0].gainDb / 20);
    const g3 = 10 ** (j.gains[2].gainDb / 20);
    // The fuse's end fades out over the 30 ms: its last sample is all but gone, and before the fade it is as levelled.
    const end1 = fuse.length;
    expect(Math.abs(j.sum[end1 - 1])).toBeLessThan(Math.abs(fuse[end1 - 1]) * g1 * 0.03 + 1e-9);
    expect(j.sum[end1 - x - 1]).toBeCloseTo(fuse[end1 - x - 1] * g1, 6);
    // The pop starts whole: from its first sounding sample on, every sample of it stands in the joined file as levelled.
    const at3 = Math.round(j.places[2].start * rate);
    const first = firstSounding(pop);
    for (const n of [first, first + 1, first + 10, first + 100, x - 1, x + 5]) expect(j.sum[at3 + n]).toBeCloseTo(pop[n] * g3, 6);
    expect(j.fades.map((q: { fadeOutSeconds: number }) => q.fadeOutSeconds)).toEqual([0.03, 0.03, 0]);
    for (const q of j.fades) expect(q.fadeInSeconds).toBeLessThanOrEqual(M66.fadeInMaxSeconds);
    expect(j.lines.find((l: { name: string }) => l.name === "no part's first sound is faded").pass).toBe(true);
    // The join's own number still holds: 20 to 50 ms.
    expect(joinParts("rocket.launch", [part(fuse), part(whistle), part(pop)], { truePeakMaxDb, rowSeconds: 3, joinSeconds: 0.06 }).pass).toBe(false);
    expect(joinParts("rocket.launch", [part(fuse), part(whistle), part(pop)], { truePeakMaxDb, rowSeconds: 3, joinSeconds: 0.02 }).pass).toBe(true);
  });
  it("a fade-in is laid only before the first sounding sample, and over no more than 2 ms", () => {
    const lead = Math.round(0.01 * rate); // 10 ms of near silence before the pop
    const pop = new Float32Array(lead + 4800);
    for (let i = 0; i < lead; i++) pop[i] = 0.0005 * (i % 2 ? 1 : -1); // more than 40 dB under the peak
    for (let i = lead; i < pop.length; i++) pop[i] = 0.8 * Math.exp(-(i - lead) / 500) * (i % 2 ? 1 : -1);
    expect(firstSounding(pop)).toBe(lead);
    const j = joinParts("rocket.launch", [part(noise(0.9, 0.2)), part(glide(1.2, 1800, 2600)), part(pop)], { truePeakMaxDb, rowSeconds: 3 });
    expect(j.fades[2].fadeInSeconds).toBeCloseTo(0.002, 6);
    expect(j.inJoined[2].offDb).toBeCloseTo(0, 6);
  });
  it("the mark: each part's peak in the joined file within 0.2 dB of its own after levelling; a peak in a fading end misses", () => {
    const ok = joinParts("rocket.launch", [part(noise(0.9, 0.2)), part(glide(1.2, 1800, 2600)), part(burst(0.3, 0.8, 5))], { truePeakMaxDb, rowSeconds: 3 });
    const mark = (j: { lines: { name: string; pass: boolean; detail: string }[] }) => j.lines.find((l) => l.name === "each part's peak in the joined file")!;
    expect(mark(ok).pass).toBe(true);
    for (const q of ok.inJoined) expect(Math.abs(q.offDb)).toBeLessThanOrEqual(M66.peakWithinDb);
    // A fuse whose one loud sample lies in its last 30 ms: the fade out turns its peak down, and the mark says so.
    const fuse = noise(0.9, 0.05);
    fuse[fuse.length - 100] = 0.9;
    const bad = joinParts("rocket.launch", [part(fuse), part(glide(1.2, 1800, 2600)), part(burst(0.3, 0.8, 5))], { truePeakMaxDb, rowSeconds: 3 });
    expect(mark(bad).pass).toBe(false);
    expect(bad.inJoined[0].offDb).toBeLessThan(-M66.peakWithinDb);
    expect(bad.pass).toBe(false);
    // The tape's parts stand in silence: each keeps its peak to the sample.
    const tape = joinParts("tape.load", [part(burst(0.2, 0.9, 1)), part(burst(0.3, 0.3, 2)), part(burst(0.15, 0.5, 3))], { truePeakMaxDb, rowSeconds: 3 });
    expect(mark(tape).pass).toBe(true);
    for (const q of tape.inJoined) expect(q.offDb).toBeCloseTo(0, 6);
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

describe("M80, into M50's plan: the joined file's ceiling", () => {
  const rocket = () => [part(noise(0.9, 0.2)), part(glide(1.2, 1800, 2600)), part(burst(0.3, 0.8, 5))];
  const tone = (seconds: number, level: number) => glide(seconds, 440, 440, level);

  it("reads its limit from the config and its margin from the ship's own rule; it writes no number of its own", () => {
    expect(truePeakMaxDb).toBe(-1);
    expect(PEAK_MARGIN_DB).toBe(0.1);
    const code = fs.readFileSync(path.join(root, "pipeline/sound/lib/parts.mjs"), "utf8");
    const body = code.slice(code.indexOf("export const holdJoined"), code.indexOf("const gained ="));
    expect(body).not.toMatch(/\d\.\d/); // no number with a point stands in the rule's own code
    expect(() => holdJoined(tone(0.2, 0.5), undefined)).toThrow(/mix\.truePeakMaxDb/);
    expect(() => joinParts("rocket.launch", rocket(), { rowSeconds: 3 })).toThrow(/mix\.truePeakMaxDb/);
  });

  it("turns the whole joined file down by one gain, the overshoot and the margin, where the sum's true peak is over the limit", () => {
    const j = joinParts("rocket.launch", rocket(), { truePeakMaxDb, rowSeconds: 3 });
    const c = j.ceiling;
    expect(c.sumTruePeakDb).toBeGreaterThan(truePeakMaxDb);
    expect(c.sumTruePeakDb).toBeCloseTo(truePeakDb([j.sum]), 9);
    expect(c.gainDb).toBeCloseTo(-(c.sumTruePeakDb - truePeakMaxDb + PEAK_MARGIN_DB), 9);
    expect(c.afterTruePeakDb).toBeCloseTo(truePeakMaxDb - PEAK_MARGIN_DB, 3);
    expect(c.afterTruePeakDb).toBeCloseTo(truePeakDb([j.samples]), 9);
    expect(c.held).toBe(true);
    expect(j.lines.find((l: { name: string }) => l.name === "the joined file's ceiling").pass).toBe(true);
    // One gain over the whole file: every sample of what is written is the sum's sample times the same number.
    const g = Math.pow(10, c.gainDb / 20);
    expect(j.samples.length).toBe(j.sum.length);
    let worst = 0;
    for (let i = 0; i < j.sum.length; i++) worst = Math.max(worst, Math.abs(j.samples[i] - j.sum[i] * g));
    expect(worst).toBeLessThan(1e-6);
  });

  it("keeps the sum in float: a sum over full scale is not clipped, and no limiter flattens it", () => {
    // Two parts that cross at full level: the sum stands over full scale and stays so until the gain.
    const loud = joinParts("rocket.launch", [part(tone(0.5, 0.9)), part(tone(0.5, 0.9)), part(tone(0.5, 0.9))], { truePeakMaxDb, rowSeconds: 3, under: { R1: 10, R2: 4 } });
    const over = holdJoined(Float32Array.from(tone(0.3, 0.9), (v) => v * 2), truePeakMaxDb);
    expect(over.record.sumSamplePeakDb).toBeGreaterThan(0);
    expect(over.record.afterTruePeakDb).toBeCloseTo(truePeakMaxDb - PEAK_MARGIN_DB, 3);
    // The shape is kept: the gained file over the sum is one number at the peak and at a quiet sample alike.
    const g = Math.pow(10, over.record.gainDb / 20);
    expect(peak(over.samples)).toBeCloseTo(1.8 * g, 3);
    expect(loud.ceiling.held).toBe(true);
  });

  it("holds by a second measure too where the caller hands one in: the gain answers the higher reading", () => {
    // A stand-in for a measure that reads 1 dB higher than the mixer's (as ffmpeg's did on the dry run's noise).
    const higher = { read: (x: Float32Array) => MIXER_MEASURE.read(x) + 1, by: "a made-up measure 1 dB higher" };
    const sum = tone(0.3, 0.95);
    const own = holdJoined(sum, truePeakMaxDb);
    const both = holdJoined(sum, truePeakMaxDb, higher);
    expect(both.record.gainDb).toBeCloseTo(own.record.gainDb - 1, 6);
    expect(both.record.afterTruePeakDb).toBeCloseTo(truePeakMaxDb - PEAK_MARGIN_DB, 3);
    expect(MIXER_MEASURE.read(both.samples)).toBeCloseTo(truePeakMaxDb - PEAK_MARGIN_DB - 1, 3);
    expect(both.record.by).toBe("a made-up measure 1 dB higher");
    expect(both.record.held).toBe(true);
  });

  it("asks no gain where the sum's true peak is at or under the limit, and hands back the sum itself", () => {
    const quiet = tone(0.3, 0.5);
    const h = holdJoined(quiet, truePeakMaxDb);
    expect(h.record.gainDb).toBe(0);
    expect(h.samples).toBe(quiet);
    expect(h.record.afterTruePeakDb).toBe(h.record.sumTruePeakDb);
    expect(h.record.held).toBe(true);
  });

  it("leaves M66's mark as built: each part as laid, before the sum and before the gain; no part gives way alone", () => {
    const j = joinParts("rocket.launch", rocket(), { truePeakMaxDb, rowSeconds: 3 });
    expect(j.ceiling.gainDb).toBeLessThan(0);
    // The parts' levels against each other are M50's: the pop at the top, the whistle 6 dB and the fuse 12 dB under it.
    const laid = Object.fromEntries(j.inJoined.map((q: { key: string; joinedDb: number }) => [q.key, q.joinedDb]));
    expect(laid.R3).toBeCloseTo(PARTS_TOP_DB, 2);
    expect(laid.R3 - laid.R2).toBeCloseTo(6, 2);
    expect(laid.R3 - laid.R1).toBeCloseTo(12, 2);
    for (const q of j.inJoined) expect(Math.abs(q.offDb)).toBeLessThanOrEqual(M66.peakWithinDb);
    // The record names the sum's peak, the gain and the peak after it.
    const line = j.lines.find((l: { name: string }) => l.name === "the joined file's ceiling").detail;
    expect(line).toContain(`the sum's true peak is ${j.ceiling.sumTruePeakDb.toFixed(2)} dB`);
    expect(line).toContain(`one gain of ${j.ceiling.gainDb.toFixed(2)} dB`);
    expect(line).toContain(`its true peak after it is ${j.ceiling.afterTruePeakDb.toFixed(2)} dB`);
  });
});

describe("Call 195 (M106 point 2): higher of two true-peak readings sets the gain and is named in the record", () => {
  const rocket = () => [part(noise(0.9, 0.2)), part(glide(1.2, 1800, 2600)), part(burst(0.3, 0.8, 5))];
  const tone = (seconds: number, level: number) => glide(seconds, 440, 440, level);
  const shifted = (offsetDb: number, by: string) => ({ read: (x: Float32Array) => MIXER_MEASURE.read(x) + offsetDb, by });

  it("when reading A > reading B, gain is set by A, the record names A, and both readings hold the true-peak line", () => {
    const readingA = shifted(1.2, "reading A (higher)");
    const readingB = shifted(0.3, "reading B (lower)");
    const sum = tone(0.3, 0.95);
    const aSum = readingA.read(sum);
    const bSum = readingB.read(sum);
    expect(aSum).toBeGreaterThan(bSum);

    const h = holdJoined(sum, truePeakMaxDb, [readingA, readingB]);
    expect(h.record.sumTruePeakDb).toBeCloseTo(aSum, 9);
    expect(h.record.gainDb).toBeCloseTo(-(aSum - truePeakMaxDb + PEAK_MARGIN_DB), 9);
    expect(h.record.by).toBe(readingA.by);
    expect(h.record.gainBy).toBe(readingA.by);
    expect(h.record.held).toBe(true);
    expect(h.record.readings).toHaveLength(2);
    expect(readingA.read(h.samples)).toBeCloseTo(truePeakMaxDb - PEAK_MARGIN_DB, 3);
    expect(readingB.read(h.samples)).toBeCloseTo(truePeakMaxDb - PEAK_MARGIN_DB - 0.9, 3);
    expect(readingA.read(h.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
    expect(readingB.read(h.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
    for (const r of h.record.readings) {
      expect(r.afterTruePeakDb).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
      expect(r.held).toBe(true);
    }
  });

  it("when reading B > reading A, gain is set by B, the record names B, and both readings hold the true-peak line", () => {
    const readingA = shifted(0.2, "reading A (lower)");
    const readingB = shifted(1.5, "reading B (higher)");
    const sum = tone(0.3, 0.95);
    const aSum = readingA.read(sum);
    const bSum = readingB.read(sum);
    expect(bSum).toBeGreaterThan(aSum);

    const h = holdJoined(sum, truePeakMaxDb, [readingA, readingB]);
    expect(h.record.sumTruePeakDb).toBeCloseTo(bSum, 9);
    expect(h.record.gainDb).toBeCloseTo(-(bSum - truePeakMaxDb + PEAK_MARGIN_DB), 9);
    expect(h.record.by).toBe(readingB.by);
    expect(h.record.gainBy).toBe(readingB.by);
    expect(h.record.held).toBe(true);
    expect(h.record.readings).toHaveLength(2);
    expect(readingB.read(h.samples)).toBeCloseTo(truePeakMaxDb - PEAK_MARGIN_DB, 3);
    expect(readingA.read(h.samples)).toBeCloseTo(truePeakMaxDb - PEAK_MARGIN_DB - 1.3, 3);
    expect(readingA.read(h.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
    expect(readingB.read(h.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
    for (const r of h.record.readings) {
      expect(r.afterTruePeakDb).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
      expect(r.held).toBe(true);
    }
  });

  it("when only the higher reading exceeds the limit, that reading sets the gain and both hold the line", () => {
    // Tone at 0.85 has true peak around -1.41 dB (under -1.0 dB), so A is under the limit and B (+1.0 dB) is over it.
    const readingA = shifted(0, "reading A (under limit)");
    const readingB = shifted(1.0, "reading B (over limit)");
    const sum = tone(0.3, 0.85);
    expect(readingA.read(sum)).toBeLessThan(truePeakMaxDb);
    expect(readingB.read(sum)).toBeGreaterThan(truePeakMaxDb);

    const h = holdJoined(sum, truePeakMaxDb, [readingA, readingB]);
    expect(h.record.gainDb).toBeCloseTo(-(readingB.read(sum) - truePeakMaxDb + PEAK_MARGIN_DB), 9);
    expect(h.record.by).toBe(readingB.by);
    expect(h.record.gainBy).toBe(readingB.by);
    expect(h.record.held).toBe(true);
    expect(readingA.read(h.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
    expect(readingB.read(h.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
  });

  it("joinParts records which reading gave the gain in both ceiling and detail line, and holds the line by both", () => {
    const aHigh = shifted(1.1, "measure A");
    const bLow = shifted(0.1, "measure B");
    const jA = joinParts("rocket.launch", rocket(), { truePeakMaxDb, rowSeconds: 3, measure: [aHigh, bLow] });
    expect(jA.pass).toBe(true);
    expect(jA.ceiling.by).toBe("measure A");
    expect(jA.ceiling.gainBy).toBe("measure A");
    expect(jA.ceiling.held).toBe(true);
    expect(aHigh.read(jA.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
    expect(bLow.read(jA.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
    const lineA = jA.lines.find((l: { name: string }) => l.name === "the joined file's ceiling").detail;
    expect(lineA).toContain("gain set by the higher reading (measure A)");

    const aLow = shifted(0.1, "measure A");
    const bHigh = shifted(1.4, "measure B");
    const jB = joinParts("rocket.launch", rocket(), { truePeakMaxDb, rowSeconds: 3, measure: [aLow, bHigh] });
    expect(jB.pass).toBe(true);
    expect(jB.ceiling.by).toBe("measure B");
    expect(jB.ceiling.gainBy).toBe("measure B");
    expect(jB.ceiling.held).toBe(true);
    expect(aLow.read(jB.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
    expect(bHigh.read(jB.samples)).toBeLessThanOrEqual(truePeakMaxDb + 1e-9);
    const lineB = jB.lines.find((l: { name: string }) => l.name === "the joined file's ceiling").detail;
    expect(lineB).toContain("gain set by the higher reading (measure B)");
  });

  it("rejects an empty measures array", () => {
    expect(() => holdJoined(tone(0.2, 0.5), truePeakMaxDb, [])).toThrow(/at least one true-peak measure/);
  });
});
