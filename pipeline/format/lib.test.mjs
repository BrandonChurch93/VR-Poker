// Tests for the pure helpers of the sound format measurement. Run: npx vitest run pipeline/format
import { describe, it, expect } from "vitest";
import { readWav16, writeWav16, mono, bestLag, cut, seeded, makeLoop, projectSeconds } from "./lib.mjs";
import { checkLoop } from "../../tools/lib/audiochecks.mjs";
import { config } from "../../tools/lib/paths.mjs";

describe("WAV in and out", () => {
  it("writes 16-bit PCM and reads the same samples back", () => {
    const l = new Float32Array([0, 0.5, -0.5, 0.25]);
    const r = new Float32Array([0.125, -0.125, 0, -1]);
    const buf = writeWav16([l, r], 48000);
    expect(buf.length).toBe(44 + 4 * 2 * 2);
    const wav = readWav16(buf);
    expect(wav.rate).toBe(48000);
    expect(wav.channels).toBe(2);
    expect(wav.length).toBe(4);
    expect(Array.from(wav.chans[0])).toEqual(Array.from(l));
    expect(Array.from(wav.chans[1])).toEqual(Array.from(r));
  });
  it("refuses a file that is not a WAV", () => {
    expect(() => readWav16(Buffer.from("OggS0000000000000000"))).toThrow(/not a WAV/);
  });
});

describe("mono", () => {
  it("averages the channels", () => {
    expect(Array.from(mono([new Float32Array([1, 0]), new Float32Array([0, 0.5])]))).toEqual([0.5, 0.25]);
  });
});

describe("cut", () => {
  it("keeps a stretch and fills what is missing with silence", () => {
    const s = new Float32Array([1, 2, 3, 4]);
    expect(Array.from(cut(s, 1, 2))).toEqual([2, 3]);
    expect(Array.from(cut(s, -1, 3))).toEqual([0, 1, 2]);
    expect(Array.from(cut(s, 3, 3))).toEqual([4, 0, 0]);
  });
});

describe("bestLag", () => {
  const next = seeded(7);
  const source = Float32Array.from({ length: 4000 }, () => next() * 2 - 1);
  it("finds padding put in front", () => {
    const padded = new Float32Array(4100);
    padded.set(source, 37);
    const r = bestLag(source, padded, 100, 1000, 1000);
    expect(r.lag).toBe(37);
    expect(r.match).toBeCloseTo(1, 6);
  });
  it("finds a start that was cut", () => {
    const r = bestLag(source, source.subarray(24), 100, 1000, 1000);
    expect(r.lag).toBe(-24);
  });
  it("answers 0 for a copy", () => {
    expect(bestLag(source, source, 100, 1000, 1000).lag).toBe(0);
  });
});

describe("makeLoop", () => {
  it("is the same for the same seed and passes the build's loop check", () => {
    const a = makeLoop({ seed: 1987, seconds: 1, rate: 48000 });
    const b = makeLoop({ seed: 1987, seconds: 1, rate: 48000 });
    expect(a.length).toBe(48000);
    expect(Array.from(a.chans[0].subarray(0, 64))).toEqual(Array.from(b.chans[0].subarray(0, 64)));
    const lines = checkLoop(mono(makeLoop({ seed: 1987, seconds: 4, rate: 48000 }).chans), 48000, config().elevenlabs.checks);
    expect(lines.every((l) => l.pass)).toBe(true);
  });
  it("peaks where it is told to", () => {
    const a = makeLoop({ seed: 3, seconds: 1, rate: 8000, peakDb: -6 });
    let top = 0;
    for (const ch of a.chans) for (const v of ch) top = Math.max(top, Math.abs(v));
    expect(top).toBeCloseTo(Math.pow(10, -6 / 20), 5);
  });
});

describe("projectSeconds", () => {
  it("counts loop and one rows by keep, perf rows by takes, and talk by characters", () => {
    const sounds = [
      { kind: "loop", seconds: 30, takes: 2, keep: 1, order: 1 },
      { kind: "one", seconds: 2, takes: 1, keep: 3, order: 2 },
      { kind: "perf", seconds: 4, takes: 1, keep: 3, order: 2 },
    ];
    const lines = [{ spoken: "x".repeat(30) }, { spoken: "x".repeat(3) }, {}];
    const p = projectSeconds(sounds, lines, 15, 1.2);
    expect(p.sounds.loaded).toBe(30 + 6 + 4);
    expect(p.sounds.secondsTimesTakes).toBe(60 + 2 + 4);
    expect(p.sounds.secondsTimesKeep).toBe(30 + 6 + 12);
    expect(p.sounds.longest).toBe(30);
    expect(p.sounds.byOrder).toEqual({ 1: 30, 2: 10 });
    expect(p.talk.characters).toBe(33);
    expect(p.talk.plain).toBeCloseTo(2.2, 9);
    expect(p.talk.floored).toBeCloseTo(2 + 1.2 + 1.2, 9);
    expect(p.talk.longestLine).toBe(2);
  });
});
