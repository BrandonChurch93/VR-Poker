// The gap between two rows in a clip's sound (the lead's B1963 (1), Dec 6, 2026): its length, the level in it
// and at both of its edges, and what else sounds in it. pipeline/sound/gapread.mjs measures; how the gap sits
// by ear is not in it and stays UNKNOWN (nobody in the build can hear).
import { describe, expect, it } from "vitest";
// @ts-expect-error pipeline/sound/gapread.mjs is plain ESM without a .d.ts file
import { gapByListOf, gapReadOf, levelDbOf, partOf, soundingInOf, soundingOf, toFileEndOf } from "../pipeline/sound/gapread.mjs";

const RATE = 48000;
const tone = (seconds: number, db: number, hz = 220) => Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => 10 ** (db / 20) * Math.SQRT2 * Math.sin((2 * Math.PI * hz * i) / RATE));
const laid = (seconds: number, parts: Array<{ at: number; x: Float32Array }>) => {
  const y = new Float32Array(Math.round(seconds * RATE));
  for (const p of parts) for (let i = 0; i < p.x.length; i++) y[Math.round(p.at * RATE) + i] += p.x[i];
  return y;
};

describe("levelDbOf: the level of a stretch, the mean square of every channel, full scale 0 dB", () => {
  it("a sine of -20 dB reads -20.0 over whole waves; a stretch outside it reads the floor", () => {
    const x = laid(2, [{ at: 0.5, x: tone(1, -20) }]);
    expect(levelDbOf([x, x], RATE, 0.5, 1.5)).toBeCloseTo(-20, 1);
    expect(levelDbOf([x, x], RATE, 0, 0.5)).toBeLessThan(-100);
  });
  it("one channel silent and one at -20 dB read 3 dB lower than both at -20 dB", () => {
    const x = tone(1, -20);
    expect(levelDbOf([x, new Float32Array(x.length)], RATE, 0, 1)).toBeCloseTo(-23.01, 1);
  });
  it("fails loudly on a stretch that is not inside the sound", () => {
    expect(() => levelDbOf([tone(1, -20)], RATE, 0.5, 1.5)).toThrow(/not inside/);
    expect(() => levelDbOf([tone(1, -20)], RATE, 0.5, 0.5)).toThrow(/not inside/);
  });
});

describe("soundingOf: where a file sounds, by the rule of the mouth read (a step within 30 dB of the file's loudest step)", () => {
  it("gives the first and the last moment that sound, in steps of 0.01 s", () => {
    // 0.2 s of nothing, 1 s at -20 dB, a tail 40 dB lower for 0.3 s
    const x = laid(1.5, [{ at: 0.2, x: tone(1, -20) }, { at: 1.2, x: tone(0.3, -60) }]);
    const s = soundingOf(x, RATE);
    expect(s.fromSeconds).toBeCloseTo(0.2, 2);
    expect(s.toSeconds).toBeCloseTo(1.2, 2);
    expect(s.loudestDb).toBeCloseTo(-20, 0);
    expect(s).toMatchObject({ stepSeconds: 0.01, withinDb: 30 });
  });
  it("a tail 20 dB under the loudest step still sounds", () => {
    const x = laid(1.5, [{ at: 0.2, x: tone(1, -20) }, { at: 1.2, x: tone(0.3, -40) }]);
    expect(soundingOf(x, RATE).toSeconds).toBeCloseTo(1.5, 2);
  });
  it("fails loudly on a file with no sample over nothing", () => {
    expect(() => soundingOf(new Float32Array(RATE), RATE)).toThrow(/never sounds/);
  });
});

describe("gapByListOf: the gap as the take's list has it, in the take's ticks and in the clip's seconds", () => {
  it("from the end of the first row's file to the tick the second begins on", () => {
    // the first begins on tick 120 and its file is 1.05 s (63 ticks at 60 a second): it ends on tick 183
    const g = gapByListOf({ after: { id: "B12.05", tick: 120, fileSeconds: 1.05 }, before: { id: "B12.07", tick: 228 }, tickHz: 60, clipFromTick: 60 });
    expect(g).toMatchObject({ after: "B12.05", before: "B12.07", fromTick: 183, toTick: 228, ticks: 45, seconds: 0.75 });
    expect(g.fromSeconds).toBeCloseTo(2.05, 6);
    expect(g.toSeconds).toBeCloseTo(2.8, 6);
  });
  it("says so when the second row begins before the first row's file has ended: no gap", () => {
    expect(() => gapByListOf({ after: { id: "a", tick: 0, fileSeconds: 2 }, before: { id: "b", tick: 60 }, tickHz: 60, clipFromTick: 0 })).toThrow(/no gap/);
  });
  it("fails loudly on a gap that is not wholly inside the clip", () => {
    expect(() => gapByListOf({ after: { id: "a", tick: 0, fileSeconds: 1 }, before: { id: "b", tick: 120 }, tickHz: 60, clipFromTick: 90 })).toThrow(/not wholly inside/);
  });
});

describe("soundingInOf: the rows of the mixer's own list that sound somewhere in a stretch", () => {
  const played = [
    { tick: 0, id: "bed.room_tone", class: "bed", seconds: 10 },
    { tick: 0, id: "B12.05", class: "voice", seconds: 2.05 },
    { tick: 130, id: "chip.click", class: "sound", seconds: 0.2 },
    { tick: 168, id: "B12.07", class: "voice", seconds: 1 },
    { tick: 30, id: "fan.tick", class: "sound", seconds: 0.3 },
  ];
  it("names each with its class, where it begins and ends, and how long it sounds inside the stretch", () => {
    const rows = soundingInOf(played, { fromSeconds: 2.05, toSeconds: 2.8, tickHz: 60, clipFromTick: 0 });
    expect(rows.map((r: { id: string }) => r.id)).toEqual(["bed.room_tone", "chip.click"]);
    expect(rows[1]).toMatchObject({ id: "chip.click", class: "sound", tick: 130, insideSeconds: 0.2 });
    expect(rows[0].insideSeconds).toBeCloseTo(0.75, 6);
  });
  it("a row begun before the take (a tick under 0) sounds from the take's first moment for the seconds the mixer gives it", () => {
    // the mixer's `seconds` of such a row are counted from the take's start, not from its own tick
    const rows = soundingInOf([{ tick: -5000, id: "bed.street", class: "bed", seconds: 10 }], { fromSeconds: 2.05, toSeconds: 2.8, tickHz: 60, clipFromTick: 60 });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: "bed.street", tick: -5000, fromSeconds: -1, toSeconds: 9 });
    expect(rows[0].insideSeconds).toBeCloseTo(0.75, 6);
  });
  it("a row that ends on the stretch's first moment or begins on its last is not in it", () => {
    const rows = soundingInOf(played, { fromSeconds: 2.05, toSeconds: 2.8, tickHz: 60, clipFromTick: 0 });
    expect(rows.some((r: { id: string }) => r.id === "B12.05" || r.id === "B12.07" || r.id === "fan.tick")).toBe(false);
  });
});

describe("toFileEndOf: the mixer counts a keyed row to the next row on its key; a file that is not looped sounds no further than its own end", () => {
  it("a voice the mixer counts 9.28 s (to the man's next line) sounds its file's 4.63 s", () => {
    expect(toFileEndOf({ tick: 159, seconds: 9.28 }, { fileSeconds: 4.63, loop: false, offsetTicks: 0, rate: 1, tickHz: 60 })).toMatchObject({ tick: 159, seconds: 4.63 });
  });
  it("a row stopped before its file's end keeps the mixer's seconds", () => {
    expect(toFileEndOf({ tick: 0, seconds: 1.5 }, { fileSeconds: 4, loop: false, offsetTicks: 0, rate: 1, tickHz: 60 }).seconds).toBe(1.5);
  });
  it("a looped row keeps the mixer's seconds", () => {
    expect(toFileEndOf({ tick: -5000, seconds: 25 }, { fileSeconds: 30, loop: true, offsetTicks: 0, rate: 1, tickHz: 60 }).seconds).toBe(25);
  });
  it("a row begun before the take: what is left of its file after the take's first moment, and 0 when the file ended before it", () => {
    // begun 120 ticks (2 s) before the take, a file of 3 s: 1 s is left
    expect(toFileEndOf({ tick: -120, seconds: 8 }, { fileSeconds: 3, loop: false, offsetTicks: 0, rate: 1, tickHz: 60 }).seconds).toBeCloseTo(1, 6);
    expect(toFileEndOf({ tick: -3728, seconds: 8 }, { fileSeconds: 1.2, loop: false, offsetTicks: 0, rate: 1, tickHz: 60 }).seconds).toBe(0);
  });
  it("a file begun part way in (offsetTicks) is that much shorter", () => {
    expect(toFileEndOf({ tick: 0, seconds: 100 }, { fileSeconds: 10, loop: false, offsetTicks: 120, rate: 1, tickHz: 60 }).seconds).toBeCloseTo(8, 6);
  });
});

describe("partOf: one part of a mix, brought to the mix's own one gain", () => {
  it("a part mixed alone with another one gain comes back at the level it has inside the whole", () => {
    const voice = tone(1, -20), bed = tone(1, -50, 97);
    const whole = Float32Array.from(voice, (v, i) => (v + bed[i]) * 0.5); // the whole's one gain is 0.5
    const voiceAlone = Float32Array.from(voice, (v) => v * 2); // mixed alone, its one gain came out as 2
    const p = partOf({ whole: { left: whole, right: whole, gain: 0.5 }, part: { left: voiceAlone, right: voiceAlone, gain: 2 } });
    expect(levelDbOf([p.inWhole.left, p.inWhole.right], RATE, 0, 1)).toBeCloseTo(-26.02, 1);
    expect(levelDbOf([p.rest.left, p.rest.right], RATE, 0, 1)).toBeCloseTo(-56.02, 1);
  });
});

describe("gapReadOf: the gap in the clip's own sound", () => {
  // A clip of 4 s: a bed at -50 dB all through; the first row sounds 0.5 to 2.0 s at -20 dB and its file runs
  // 0.05 s of nothing more; the second begins at 2.8 s at -26 dB.
  const bed = tone(4, -50, 97);
  const x = laid(4, [{ at: 0, x: bed }, { at: 0.5, x: tone(1.5, -20) }, { at: 2.8, x: tone(1, -26) }]);
  const read = () => gapReadOf({ channels: [x, x], rate: RATE, list: { fromSeconds: 2.05, toSeconds: 2.8 }, sounding: { fromSeconds: 2.0, toSeconds: 2.8 } });
  it("its length two ways: by the list, and between the two rows' sounding parts", () => {
    const r = read();
    expect(r.byList.seconds).toBeCloseTo(0.75, 6);
    expect(r.betweenSounding.seconds).toBeCloseTo(0.8, 6);
  });
  it("the level in it, and its lowest and highest step of 0.05 s with where they are", () => {
    const r = read();
    expect(r.betweenSounding.levelDb).toBeCloseTo(-50, 0);
    expect(r.betweenSounding.lowest.db).toBeGreaterThan(-51);
    expect(r.betweenSounding.highest.db).toBeLessThan(-49);
    expect(r.betweenSounding.lowest.atSeconds).toBeGreaterThanOrEqual(2.0);
    expect(r.betweenSounding.highest.atSeconds).toBeLessThan(2.8);
  });
  it("the level at both edges: the last 0.25 s the first row sounds and the first 0.25 s the second sounds, and the fall and the rise", () => {
    const r = read();
    expect(r.edges.before).toMatchObject({ fromSeconds: 1.75, toSeconds: 2 });
    expect(r.edges.after).toMatchObject({ fromSeconds: 2.8, toSeconds: 3.05 });
    expect(r.edges.before.levelDb).toBeCloseTo(-20, 0);
    expect(r.edges.after.levelDb).toBeCloseTo(-26, 0);
    expect(r.fallDb).toBeCloseTo(30, 0);
    expect(r.riseDb).toBeCloseTo(24, 0);
  });
  it("says how it was read and that how it sounds is not in it", () => {
    const r = read();
    expect(r.rule).toMatchObject({ stepSeconds: 0.05, edgeSeconds: 0.25 });
    expect(r.heard).toMatch(/^UNKNOWN/);
  });
  it("fails loudly when an edge is not inside the clip", () => {
    expect(() => gapReadOf({ channels: [x, x], rate: RATE, list: { fromSeconds: 0.1, toSeconds: 0.4 }, sounding: { fromSeconds: 0.1, toSeconds: 0.4 } })).toThrow(/not inside/);
  });
});
