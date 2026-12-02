// The turn under a voice in the offline mix (the manager's call M35): while a line sounds every plain sound
// is turned down by mix.voiceOverRestMinDb, in a straight ramp of TUNING.duckSeconds down and up, exactly as
// the live player does it (src/sound/player.ts). No number of the two is written here: the depth is read
// from the config and the ramp from src/sound/tuning.ts.
// Nothing here sleeps, reads the time or asks the network.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { RATE, duckOf, lineSpanOf, renderMix, voicesOf } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper command
import { TURNED_BY, bedIdsOf, classOf, duckFor, linesOverRestOf, mixerDuckOf, roomArgsOf, turnedDownUnderVoice } from "../tools/mix.mjs";
import { TUNING } from "../src/sound/tuning";
import { busOf } from "../src/sound/player";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const DEPTH: number = cfg.mix.voiceOverRestMinDb;
const RAMP: number = TUNING.duckSeconds;
const LOW = 10 ** (-DEPTH / 20);
const tickHz: number = cfg.clock.tickHz;

const sine = (hz: number, seconds: number, db: number) => {
  const x = new Float32Array(Math.round(seconds * RATE));
  const a = 10 ** (db / 20);
  for (let n = 0; n < x.length; n++) x[n] = a * Math.sin((2 * Math.PI * hz * n) / RATE);
  return x;
};
const steady = (seconds: number, value: number) => new Float32Array(Math.round(seconds * RATE)).fill(value);
const rms = (x: Float32Array, fromSeconds: number, toSeconds: number) => {
  let s = 0;
  const a = Math.round(fromSeconds * RATE), b = Math.round(toSeconds * RATE);
  for (let n = a; n < b; n++) s += x[n] * x[n];
  return Math.sqrt(s / (b - a));
};
const db = (ratio: number) => 20 * Math.log10(ratio);
type Row = { id: string; kind?: string };
const loadOf = (bank: Record<string, Float32Array>) => (row: Row) => bank[row.id] ?? null;

describe("the turn under a voice: the gain over time (duckOf)", () => {
  it("is 1 with no line, the depth under one, and a straight line of the gain's value over the ramp, down and up", () => {
    const d = duckOf({ spans: [{ fromSeconds: 1, toSeconds: 3 }], depthDb: DEPTH, rampSeconds: RAMP });
    expect(d.gainAt(-5)).toBe(1);
    expect(d.gainAt(1 - 0.1)).toBe(1);
    expect(d.gainAt(1)).toBe(1);
    expect(d.gainAt(1 + RAMP / 2)).toBeCloseTo((1 + LOW) / 2, 12); // half way down: the mean of the two gains, not of the two decibel values
    expect(d.gainAt(1 + RAMP)).toBeCloseTo(LOW, 12);
    expect(d.gainDbAt(2)).toBeCloseTo(-DEPTH, 9);
    expect(d.gainAt(3)).toBeCloseTo(LOW, 12); // down until the line's last instant
    expect(d.gainAt(3 + RAMP / 2)).toBeCloseTo((1 + LOW) / 2, 12);
    expect(d.gainAt(3 + RAMP)).toBeCloseTo(1, 12);
    expect(d.gainAt(3 + 0.5)).toBe(1);
    expect(d.depthDb).toBe(DEPTH);
    expect(d.rampSeconds).toBe(RAMP);
  });
  it("turns round from where it stands when a line ends before the ramp is done, and takes the whole ramp again", () => {
    // The live player: cancelAndHoldAtTime at the gain as it then is, then linearRampToValueAtTime over the ramp.
    const d = duckOf({ spans: [{ fromSeconds: 1, toSeconds: 1 + RAMP / 2 }], depthDb: DEPTH, rampSeconds: RAMP });
    const half = (1 + LOW) / 2;
    expect(d.gainAt(1 + RAMP / 2)).toBeCloseTo(half, 12);
    expect(d.gainAt(1 + RAMP)).toBeCloseTo((half + 1) / 2, 12);
    expect(d.gainAt(1 + RAMP * 1.5)).toBeCloseTo(1, 12);
    // A second line that starts while the gain is on its way back up: down again from there.
    const two = duckOf({ spans: [{ fromSeconds: 1, toSeconds: 2 }, { fromSeconds: 2 + RAMP / 2, toSeconds: 4 }], depthDb: DEPTH, rampSeconds: RAMP });
    expect(two.gainAt(2 + RAMP / 2)).toBeCloseTo(half, 12);
    expect(two.gainAt(2 + RAMP * 1.5)).toBeCloseTo(LOW, 12);
    expect(two.spans).toHaveLength(2);
  });
  it("counts lines that overlap or touch as one, and needs its two numbers", () => {
    const d = duckOf({ spans: [{ fromSeconds: 2, toSeconds: 3 }, { fromSeconds: 1, toSeconds: 2 }, { fromSeconds: 2.5, toSeconds: 5 }, { fromSeconds: 7, toSeconds: 7 }], depthDb: DEPTH, rampSeconds: RAMP });
    expect(d.spans).toEqual([{ fromSeconds: 1, toSeconds: 5 }]);
    expect(d.gainAt(2)).toBeCloseTo(LOW, 12);
    expect(d.gainAt(3)).toBeCloseTo(LOW, 12);
    expect(d.gainAt(7.01)).toBe(1);
    expect(() => duckOf({ spans: [], rampSeconds: RAMP })).toThrow(/mix\.voiceOverRestMinDb/);
    expect(() => duckOf({ spans: [], depthDb: DEPTH })).toThrow(/TUNING\.duckSeconds/);
    expect(duckOf({ spans: [], depthDb: DEPTH, rampSeconds: RAMP }).gainAt(3)).toBe(1);
  });
});

describe("when a line sounds: the live player's instants (lineSpanOf)", () => {
  const spanOf = (events: unknown[], fileSeconds: number, which = 0) => lineSpanOf(voicesOf(events, 6000).voices[which], fileSeconds, tickHz);
  it("is from the tick of the play row to the end of the decoded file, not to any checked end inside it", () => {
    expect(spanOf([{ tick: tickHz, id: "A1.01", kind: "line", key: "line:sal" }], 2.5)).toEqual({ fromSeconds: 1, toSeconds: 3.5 });
    // A row begun inside its file, or played at another speed, ends where its file runs out.
    expect(spanOf([{ tick: tickHz, id: "A1.01", kind: "line", key: "line:sal", offsetTicks: tickHz / 2 }], 2.5)).toEqual({ fromSeconds: 1, toSeconds: 3 });
    expect(spanOf([{ tick: tickHz, id: "A1.01", kind: "line", key: "line:sal", rate: 2 }], 2.5)).toEqual({ fromSeconds: 1, toSeconds: 2.25 });
    // A row before the take's first tick is followed from where it began.
    expect(spanOf([{ tick: -tickHz, id: "A1.01", kind: "line", key: "line:sal" }], 2.5)).toEqual({ fromSeconds: -1, toSeconds: 1.5 });
  });
  it("ends at the tick of its stop row at once, or at the next play on its key, where that comes before the file's end", () => {
    const stopped = [{ tick: tickHz, id: "A1.01", kind: "line", key: "line:sal" }, { tick: 2 * tickHz, action: "stop", id: "A1.01", kind: "line", key: "line:sal", fadeTicks: 12 }];
    expect(spanOf(stopped, 2.5)).toEqual({ fromSeconds: 1, toSeconds: 2 });
    const late = [{ tick: tickHz, id: "A1.01", kind: "line", key: "line:sal" }, { tick: 5 * tickHz, action: "stop", id: "A1.01", kind: "line", key: "line:sal" }];
    expect(spanOf(late, 2.5)).toEqual({ fromSeconds: 1, toSeconds: 3.5 });
    const next = [{ tick: tickHz, id: "A1.01", kind: "line", key: "line:sal" }, { tick: 2 * tickHz, id: "A1.02", kind: "line", key: "line:sal" }];
    expect(spanOf(next, 2.5, 0)).toEqual({ fromSeconds: 1, toSeconds: 2 });
    expect(spanOf(next, 2.5, 1)).toEqual({ fromSeconds: 2, toSeconds: 4.5 });
  });
});

describe("the turn under a voice in the mix (renderMix)", () => {
  const quiet = { ...cfg.mix, programLufs: -40 }; // far under the peak limit, so the one gain never meets it
  const duck = { depthDb: DEPTH, rampSeconds: RAMP, turned: (row: Row) => row.id === "chips.steady" };
  const line = { tick: 2 * tickHz, id: "A1.01", kind: "line", key: "line:sal" }; // sounds from 2 s to 4 s
  const plain = { tick: 0, id: "chips.steady" };
  const base = { ticks: 6 * tickHz, tickHz, mix: quiet, reverb: false };

  it("lays the same gain over time on a plain sound as mixerDuckOf says, across the start and the end of a line", () => {
    const bank = { "A1.01": sine(300, 2, -20), "chips.steady": steady(6, 0.25) };
    const load = loadOf(bank);
    const on = renderMix({ ...base, load, events: [plain, line], duck });
    const off = renderMix({ ...base, load, events: [plain, line], duck: { ...duck, off: true } });
    const alone = renderMix({ ...base, load, events: [plain], duck });
    const said = mixerDuckOf({ events: [plain, line], ticks: base.ticks, secondsOf: (row: Row) => bank[row.id as keyof typeof bank].length / RATE });
    expect(said.depthDb).toBe(DEPTH);
    expect(said.rampSeconds).toBe(RAMP);
    expect(said.lines).toEqual([{ tick: line.tick, id: "A1.01", fromSeconds: 2, toSeconds: 4 }]);
    expect(said.spans).toEqual([{ fromSeconds: 2, toSeconds: 4 }]);
    // The plain sound's gain in the mix at one instant: what the turn took from it, over what it is alone.
    const gainAt = (seconds: number) => {
      const n = Math.round(seconds * RATE);
      return 1 + (on.left[n] / on.programGain - off.left[n] / off.programGain) / (alone.left[n] / alone.programGain);
    };
    const instants = [2 - 0.1, 2, 2 + RAMP / 4, 2 + RAMP / 2, 2 + RAMP, 3, 4, 4 + RAMP / 2, 4 + RAMP, 4 + 0.5];
    for (const t of instants) expect(gainAt(t), `at ${t} s`).toBeCloseTo(said.gainAt(t), 4);
    expect(db(gainAt(3))).toBeCloseTo(-DEPTH, 2);
    expect(gainAt(2 - 0.1)).toBeCloseTo(1, 5);
    expect(gainAt(4 + 0.5)).toBeCloseTo(1, 5);
    // The record of the mix says what was done, with the config's and the game's numbers.
    expect(on.stats.duck).toMatchObject({ on: true, depthDb: DEPTH, rampSeconds: RAMP, rowsTurned: 1, lines: 1, stretches: 1 });
    expect(on.stats.duck.secondsDown).toBeCloseTo(2 + RAMP, 2);
    expect(off.stats.duck).toMatchObject({ on: false, rowsTurned: 1 });
    expect(on.played.find((r: Row) => r.id === "chips.steady").turnedUnderAVoice).toBe(true);
    expect(on.played.find((r: Row) => r.id === "A1.01").turnedUnderAVoice).toBe(false);
    expect(on.duck.gainAt(3)).toBeCloseTo(said.gainAt(3), 12);
  });

  it("names the mix's highest sample: when, on which side, the voices' part of it and the rows that sound there", () => {
    const load = loadOf({ "A1.01": sine(300, 2, -6), "chips.steady": steady(6, 0.05) });
    const m = renderMix({ ...base, load, events: [plain, line], duck });
    const h = m.stats.highest;
    const top = (ch: Float32Array) => ch.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
    const side = top(m.left) >= top(m.right) ? "left" : "right";
    expect(h.side).toBe(side);
    expect(h.sampleDb).toBeCloseTo(db(Math.max(top(m.left), top(m.right))), 2);
    expect(Math.abs((side === "left" ? m.left : m.right)[Math.round(h.seconds * RATE)])).toBeCloseTo(Math.max(top(m.left), top(m.right)), 6);
    expect(h.seconds).toBeGreaterThanOrEqual(2);
    expect(h.seconds).toBeLessThanOrEqual(4);
    expect(h.byAVoice).toBe(true);
    expect(h.voicesDb).toBeGreaterThan(h.restDb);
    expect(h.voices.map((v: { id: string }) => v.id)).toEqual(["A1.01"]);
    expect(h.others.map((r: { id: string }) => r.id)).toEqual(["chips.steady"]);
    // With no voice the highest sample is not a voice's, and none is named.
    const alone = renderMix({ ...base, load, events: [plain], duck });
    expect(alone.stats.highest.byAVoice).toBe(false);
    expect(alone.stats.highest.voices).toEqual([]);
  });

  it("turns nothing but the rows it is told: a bed, the radio and the voice itself keep their level under a line", () => {
    const bank = { "A1.01": sine(300, 2, -20), "bed.hum": sine(120, 6, -30), "radio.1": sine(1000, 6, -30), "chips.steady": sine(2000, 6, -30) };
    const events = [{ tick: 0, id: "bed.hum", loop: true, key: "bed" }, { tick: 0, id: "radio.1", kind: "music", key: "radio" }, line];
    const mixOf = (off: boolean) => renderMix({ ...base, load: loadOf(bank), bedIds: new Set(["bed.hum"]), events, duck: { ...duck, off } });
    const on = mixOf(false), off = mixOf(true);
    expect(on.stats.duck.rowsTurned).toBe(0);
    expect(on.programGain).toBe(off.programGain);
    expect(Buffer.from(on.left.buffer).equals(Buffer.from(off.left.buffer))).toBe(true);
    // And with no `duck` at all (the samplers) the mix is as it was: no plain sound is set apart.
    const none = renderMix({ ...base, load: loadOf(bank), bedIds: new Set(["bed.hum"]), events });
    expect(none.stats.duck).toBeNull();
    expect(none.duck).toBeNull();
    expect(Buffer.from(none.left.buffer).equals(Buffer.from(off.left.buffer))).toBe(true);
  });

  it("turns the plain sound's share of the room with it, and measures the voices over the rest block by block and line by line", () => {
    // A plain sound a few dB under the voice: not turned, no block reaches the config's number; turned, every block inside the line does.
    const bank = { "A1.01": sine(300, 2, -20), "chips.steady": sine(2000, 6, -24) };
    const mixOf = (events: unknown[], off: boolean) => renderMix({ ...base, reverb: true, ...roomArgsOf(quiet), load: loadOf(bank), events, duck: { ...duck, off } });
    const aloneOn = mixOf([plain, { ...line, id: "A1.silent" }], false);
    expect(aloneOn.stats.skipped).toBe(1); // a line with no file does not sound: nothing is turned for it
    expect(aloneOn.stats.duck.lines).toBe(0);
    const on = mixOf([plain, line], false), off = mixOf([plain, line], true);
    // Deep inside the line the room's tail of the sound before the turn has died away: dry and room together are down by the depth.
    const voiceOnly = mixOf([line], false);
    const plainOf = (m: typeof on) => m.left.map((x: number, n: number) => x / m.programGain - voiceOnly.left[n] / voiceOnly.programGain);
    expect(db(rms(plainOf(on), 3.2, 3.9) / rms(plainOf(off), 3.2, 3.9))).toBeCloseTo(-DEPTH, 1);
    expect(db(rms(plainOf(on), 0.5, 1.5) / rms(plainOf(off), 0.5, 1.5))).toBeCloseTo(0, 3);
    expect(off.stats.voiceBlocks.atOrOverDb).toBe(DEPTH);
    expect(off.stats.voiceBlocks.shareOverRest).toBe(0);
    expect(on.stats.voiceBlocks.shareOverRest).toBeGreaterThan(0.5);
    expect(on.stats.voiceBlocks.shareOverPlain).toBe(on.stats.voiceBlocks.shareOverRest); // nothing but the plain sound is under the voice here
    // The one number over all the blocks with a voice rises by less than the depth: it also counts the room's tail after the line, where the plain sound is back up.
    expect(on.stats.voiceOverRestDb - off.stats.voiceOverRestDb).toBeGreaterThan(3);
    expect(on.stats.voiceOverRestDb - off.stats.voiceOverRestDb).toBeLessThan(DEPTH);
    expect(on.stats.voiceOverPlainDb).toBe(on.stats.voiceOverRestDb);
    expect(on.stats.lines).toHaveLength(1);
    expect(on.stats.lines[0]).toMatchObject({ tick: line.tick, id: "A1.01", fromSeconds: 2, toSeconds: 4 });
    expect(on.stats.lines[0].overRestDb - off.stats.lines[0].overRestDb).toBeGreaterThan(DEPTH - 1.5);
    expect(off.stats.voiceBlocks.insideLines).toMatchObject({ shareOverRest: 0, shareOverPlain: 0 });
    expect(on.stats.voiceBlocks.insideLines).toMatchObject({ shareOverRest: 1, shareOverPlain: 1 });
    expect(on.stats.voiceBlocks.insideLines.count).toBe(17); // blocks of 0.4 s every 0.1 s wholly inside a line of 2 s
    expect(on.stats.voiceBlocks.count).toBeGreaterThan(17); // the measure as it was also counts the blocks at the line's two ends and in the room's tail
    expect(off.stats.lines[0].overRestDb).toBeLessThan(DEPTH);
    expect(on.stats.lines[0].overRestDb).toBeGreaterThanOrEqual(DEPTH);
  });

  it("refuses a turn without the game's numbers", () => {
    const load = loadOf({ "chips.steady": steady(1, 0.25) });
    expect(() => renderMix({ ...base, load, events: [plain], duck: { turned: duck.turned, rampSeconds: RAMP } })).toThrow(/mix\.voiceOverRestMinDb/);
    expect(() => renderMix({ ...base, load, events: [plain], duck: { turned: duck.turned, depthDb: DEPTH } })).toThrow(/TUNING\.duckSeconds/);
  });
});

describe("which rows are turned: the mixer's list is the live player's list", () => {
  const sounds = JSON.parse(readFileSync(join(repo, "sound", "sounds.json"), "utf8")).sounds as { id: string }[];
  const rows: Row[] = [
    ...sounds.map((s) => ({ id: s.id, kind: "sound" })),
    { id: "A6.48", kind: "line" },
    ...cfg.music.radio.map((p: { id: string }) => ({ id: p.id, kind: "music" })),
    { id: cfg.music.tape.id, kind: "music" },
    { id: "tape.hiss", kind: "sound" },
    { id: "bed.radio_static", kind: "sound" },
  ];
  const bedIds = bedIdsOf();
  it("says of every row of sound/sounds.json, a line and every piece of music what the player's effects bus says", () => {
    // If a row is moved to another bus in the player, or the mixer's rule is changed alone, the two lists part here.
    expect(rows.length).toBeGreaterThan(100);
    const mixers = rows.filter((r) => turnedDownUnderVoice({ id: r.id, kind: r.kind }, bedIds)).map((r) => r.id);
    const players = rows.filter((r) => busOf({ id: r.id, kind: r.kind as "sound" }) === "effects").map((r) => r.id);
    expect(mixers).toEqual(players);
    expect(mixers.length).toBeGreaterThan(50);
    const said = mixerDuckOf({ events: [], ticks: 60, secondsOf: () => null });
    expect(rows.filter((r) => said.turned(r)).map((r) => r.id)).toEqual(players);
    expect(duckFor(cfg.mix, bedIds)).toMatchObject({ depthDb: DEPTH, rampSeconds: RAMP, off: false });
    expect(TURNED_BY).toMatch(/src\/sound\/(levels|player)\.ts/);
  });
  it("turns every plain sound but the tape's hiss, and no bed, no radio, no voice", () => {
    const plainNotTurned = [...new Set(rows.filter((r) => classOf(r, bedIds) === "sound" && !turnedDownUnderVoice(r, bedIds)).map((r) => r.id))];
    expect(plainNotTurned).toEqual(["tape.hiss"]); // out of the tape's speaker: on the player's radio bus (src/sound/player.ts, busOf)
    expect(rows.filter((r) => classOf(r, bedIds) !== "sound" && turnedDownUnderVoice(r, bedIds))).toEqual([]);
    expect(turnedDownUnderVoice({ id: "bed.radio_static", kind: "sound" }, bedIds)).toBe(false);
  });
});
// The kit's "stretch with a voice" (kit/12, section 8) is a line over its whole length.
describe("the lines over everything else, each over its whole length", () => {
  it("counts the lines that reach the config's number, names the lowest, and leaves out a line that was not heard", () => {
    const min: number = cfg.mix.voiceOverRestMinDb;
    const lines = [{ tick: 10, id: "A1.01", overRestDb: 14.2 }, { tick: 90, id: "A5.33", overRestDb: 13.78 }, { tick: 200, id: "A2.02", overRestDb: null }];
    const all = linesOverRestOf(lines, min);
    expect(all).toMatchObject({ count: 2, reach: 2, minDb: min, all: true, lowest: { id: "A5.33", tick: 90, db: 13.78 } });
    expect(all.words).toBe(`MEASURED: 2 of 2 lines stand ${min} dB or more over everything else, each over its whole length (kit/12, section 8); the lowest is A5.33 at 13.78 dB.`);
    const one = linesOverRestOf([...lines, { tick: 300, id: "A3.03", overRestDb: min - 0.01 }], min);
    expect(one).toMatchObject({ count: 3, reach: 2, all: false, lowest: { id: "A3.03" } });
    expect(linesOverRestOf([{ tick: 1, id: "x", overRestDb: min }], min).all).toBe(true); // the number itself reaches
    expect(linesOverRestOf([], min)).toBeNull();
    expect(linesOverRestOf(undefined, min)).toBeNull();
  });
});

