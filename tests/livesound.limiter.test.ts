// THE LIMITER's own arithmetic (the manager's call M41, point 4; src/sound/limiter.ts), in plain
// numbers, in node. Nobody in the build can hear: nothing here says how anything sounds. The same
// function is measured on the browser's own graph in tests/livesound.browser.test.ts.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { LIMITER_NAME, limiterCore, limiterSource, type LimiterCore } from "../src/sound/limiter";
import { limiterCeilingDb, TUNING } from "../src/sound/tuning";

const RATE = 48000;
// The limiter's own ceiling: mix.truePeakMaxDb less TUNING.limiterUnderDb (the lead's B8041 (2)(b), Dec 15, 2026). Every
// "mix.truePeakMaxDb" of the titles below is this ceiling since then: the arithmetic is the same at any threshold.
const ceilingDb = limiterCeilingDb(config.mix.truePeakMaxDb);
const threshold = Math.pow(10, ceilingDb / 20);
const make = (rate = RATE): LimiterCore => limiterCore(rate, threshold, TUNING.limiterLookSeconds, TUNING.limiterReleaseSeconds, TUNING.limiterLandOver);
const dbOf = (v: number) => (v > 0 ? 20 * Math.log10(v) : -Infinity);
/** A seeded run of numbers from -1 to 1: the same every time. */
const noise = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2147483648 - 1;
  };
};
const tone = (hz: number, peakDb: number, frames: number, rate = RATE): Float32Array => {
  const x = new Float32Array(frames);
  const a = Math.pow(10, peakDb / 20);
  for (let i = 0; i < frames; i++) x[i] = a * Math.sin((2 * Math.PI * hz * i) / rate);
  return x;
};
const through = (core: LimiterCore, left: Float32Array, right: Float32Array = left) => {
  const l = new Float32Array(left.length);
  const r = new Float32Array(left.length);
  const gain = new Float64Array(left.length);
  core.run(left, right, l, r, left.length, gain);
  return { l, r, gain };
};
/** The size of the part of x at `hz`, as the peak of a sine. x holds whole cycles of it. */
const partAt = (x: ArrayLike<number>, hz: number): number => {
  let re = 0;
  let im = 0;
  const w = (2 * Math.PI * hz) / RATE;
  for (let n = 0; n < x.length; n++) {
    re += x[n] * Math.cos(w * n);
    im -= x[n] * Math.sin(w * n);
  }
  return (2 * Math.hypot(re, im)) / x.length;
};

describe("the limiter in front of the guard's curve (M41, point 4)", () => {
  it("its numbers are the manager's starting numbers: it looks ahead about 5 ms, comes back with about 100 ms, and its delay is inside one tick", () => {
    expect(TUNING.limiterLookSeconds).toBeCloseTo(0.005, 6);
    expect(TUNING.limiterReleaseSeconds).toBeCloseTo(0.1, 6);
    const core = make();
    expect(core.delay).toBe(240);
    expect(core.delay / RATE).toBeLessThan(1 / config.clock.tickHz);
    expect(make(44100).delay).toBe(Math.round(0.005 * 44100));
  });

  it("under mix.truePeakMaxDb nothing changes, sample for sample after the delay: two unlike ears of noise up to the threshold itself", () => {
    const core = make();
    const next = noise(1987);
    const n = RATE;
    const left = new Float32Array(n);
    const right = new Float32Array(n);
    // The largest float that is not over the threshold: a sample AT the threshold is not turned.
    let top = Math.fround(threshold);
    while (top > threshold) top = Math.fround(top * (1 - 1e-7));
    for (let i = 0; i < n; i++) {
      left[i] = Math.fround(next() * top);
      right[i] = Math.fround(next() * top);
    }
    left[500] = top;
    right[700] = -top;
    const out = through(core, left, right);
    let differ = 0;
    for (let i = core.delay; i < n; i++) if (out.l[i] !== left[i - core.delay] || out.r[i] !== right[i - core.delay]) differ++;
    for (let i = 0; i < core.delay; i++) if (out.l[i] !== 0 || out.r[i] !== 0) differ++;
    expect(differ).toBe(0);
    expect(core.counts().turnedFrames).toBe(0);
    expect(core.counts().lowestGain).toBe(1);
  });

  it("holds the sum at mix.truePeakMaxDb by sample, with ONE gain for both ears: no sample leaves over it, and the two ears are turned alike", () => {
    const core = make();
    const next = noise(27);
    const n = 2 * RATE;
    const left = new Float32Array(n);
    const right = new Float32Array(n);
    // Noise up to +6 dB with quiet stretches between, the ears unlike: a hard case, not a real one.
    for (let i = 0; i < n; i++) {
      const loud = Math.floor(i / 4800) % 3 === 0 ? 2 : 0.3;
      left[i] = Math.fround(next() * loud);
      right[i] = Math.fround(next() * loud * 0.6);
    }
    const out = through(core, left, right);
    let over = 0;
    let topOut = 0;
    let unlike = 0;
    for (let i = core.delay; i < n; i++) {
      const v = Math.max(Math.abs(out.l[i]), Math.abs(out.r[i]));
      if (v > threshold) over++;
      if (v > topOut) topOut = v;
      const g = out.gain[i];
      expect(g).toBeLessThanOrEqual(1);
      // Each ear is its own delayed sample times the one gain (to a float's rounding; a hair over is set to the threshold).
      for (const [o, x] of [[out.l[i], left[i - core.delay]], [out.r[i], right[i - core.delay]]]) if (Math.abs(o - x * g) > 2e-7) unlike++;
    }
    expect(over).toBe(0);
    expect(unlike).toBe(0);
    // It is held AT the threshold, not far under it: the loudest sample leaves within 0.01 dB of it.
    expect(dbOf(topOut)).toBeGreaterThan(ceilingDb - 0.01);
    expect(core.counts().turnedFrames).toBeGreaterThan(0);
  });

  it("M41's proof (i) on the arithmetic: tones at 110 Hz and 1 kHz driven 3.4 dB over leave with all harmonics together under -80 dB, the peak at the threshold", () => {
    for (const hz of [110, 1000]) {
      const core = make();
      const x = tone(hz, ceilingDb + 3.4, 2 * RATE);
      const out = through(core, x);
      const y = Float64Array.from(out.l.subarray(RATE, 2 * RATE));
      const one = partAt(y, hz);
      let squares = 0;
      for (let k = 2; k * hz < RATE / 2; k++) squares += partAt(y, k * hz) ** 2;
      const harmonicsDb = dbOf(Math.sqrt(squares) / one);
      let top = 0;
      for (const v of y) top = Math.max(top, Math.abs(v));
      console.log(`The limiter's arithmetic, MEASURED in node: a ${hz} Hz tone 3.4 dB over: all harmonics together ${harmonicsDb.toFixed(1)} dB against the tone, highest sample ${dbOf(top).toFixed(4)} dB, the gain between ${dbOf(Math.min(...out.gain.subarray(RATE))).toFixed(4)} and ${dbOf(Math.max(...out.gain.subarray(RATE))).toFixed(4)} dB.`);
      // The fixed curve alone gives -17.0 dB (npm run sound:guardtone). M41 asks for 20 dB under that.
      expect(harmonicsDb).toBeLessThan(-80);
      expect(top).toBeLessThanOrEqual(threshold);
      expect(dbOf(top)).toBeGreaterThan(ceilingDb - 0.01);
    }
  });

  it("goes down in time and without a step, and comes back to exactly 1: after a burst 3.4 dB over, the samples leave bit for bit again", () => {
    const core = make();
    const n = RATE;
    const x = new Float32Array(n);
    const burst = 4800;
    const loud = tone(200, ceilingDb + 3.4, n);
    const soft = tone(200, -6, n);
    for (let i = 0; i < n; i++) x[i] = i >= 2400 && i < 2400 + burst ? loud[i] : soft[i];
    const out = through(core, x);
    let firstUnder = -1;
    let lastUnder = -1;
    let step = 0;
    let lowest = 1;
    for (let i = 0; i < n; i++) {
      if (out.gain[i] < 1) {
        if (firstUnder < 0) firstUnder = i;
        lastUnder = i;
      }
      if (i > 0) step = Math.max(step, Math.abs(out.gain[i] - out.gain[i - 1]));
      lowest = Math.min(lowest, out.gain[i]);
    }
    // The gain starts down in the frame in which the first sample over the threshold comes IN: that
    // sample leaves `delay` frames later, and by then the gain is down to what it needs.
    const firstOver = x.findIndex((v) => Math.abs(v) > threshold);
    expect(firstUnder).toBe(firstOver);
    expect(out.gain[firstOver + core.delay]).toBeLessThanOrEqual(threshold / Math.abs(x[firstOver]));
    expect(out.gain[firstOver + core.delay - 1]).toBeGreaterThan(out.gain[firstOver + core.delay] - 0.004);
    const backMs = ((lastUnder - (2400 + burst + core.delay)) / RATE) * 1000;
    console.log(`The limiter's arithmetic, MEASURED in node: a burst 3.4 dB over for 100 ms: deepest gain ${dbOf(lowest).toFixed(3)} dB, the largest step of the gain between two samples ${step.toExponential(2)} (${dbOf(1 + step).toFixed(4)} dB), back at exactly 1 ${backMs.toFixed(1)} ms after the burst's last sample left.`);
    expect(dbOf(lowest)).toBeCloseTo(-3.4, 1);
    // No step: the fall of 3.4 dB is spread over the look-ahead; a jump in one sample would be 0.32.
    expect(step).toBeLessThan(0.004);
    expect(backMs).toBeGreaterThan(100);
    expect(backMs).toBeLessThan(500);
    let differ = 0;
    for (let i = lastUnder + 1; i < n; i++) if (out.l[i] !== x[i - core.delay]) differ++;
    expect(differ).toBe(0);
    let over = 0;
    for (const v of out.l) if (Math.abs(v) > threshold) over++;
    expect(over).toBe(0);
  });

  it("is the same every time, and the same whether it is fed in one piece or in the sound thread's pieces of 128", () => {
    const next = noise(3);
    const n = RATE;
    const left = new Float32Array(n);
    const right = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      left[i] = Math.fround(next() * 1.4);
      right[i] = Math.fround(next() * 1.1);
    }
    const whole = through(make(), left, right);
    const again = through(make(), left, right);
    const core = make();
    const l = new Float32Array(n);
    const r = new Float32Array(n);
    for (let from = 0; from < n; from += 128) {
      const count = Math.min(128, n - from);
      const [ol, or] = [new Float32Array(count), new Float32Array(count)];
      core.run(left.subarray(from, from + count), right.subarray(from, from + count), ol, or, count);
      l.set(ol, from);
      r.set(or, from);
    }
    expect(Buffer.from(again.l.buffer).equals(Buffer.from(whole.l.buffer))).toBe(true);
    expect(Buffer.from(again.r.buffer).equals(Buffer.from(whole.r.buffer))).toBe(true);
    expect(Buffer.from(l.buffer).equals(Buffer.from(whole.l.buffer))).toBe(true);
    expect(Buffer.from(r.buffer).equals(Buffer.from(whole.r.buffer))).toBe(true);
  });

  it("the text the sound's thread loads is that same function: run as the browser runs it, it gives the same samples", () => {
    // A made-up sound thread: the three names the browser gives such a program, and nothing else.
    type Made = new (o: unknown) => { process(i: Float32Array[][], o: Float32Array[][]): boolean };
    const got: { name: string; made: Made | null } = { name: "", made: null };
    const register = (n: string, c: Made) => {
      got.name = n;
      got.made = c;
    };
    class Base {}
    new Function("registerProcessor", "AudioWorkletProcessor", "sampleRate", limiterSource())(register, Base, RATE);
    expect(got.name).toBe(LIMITER_NAME);
    const Made = got.made as unknown as Made;
    const node = new Made({ processorOptions: { threshold, lookSeconds: TUNING.limiterLookSeconds, releaseSeconds: TUNING.limiterReleaseSeconds, landOver: TUNING.limiterLandOver } });
    const next = noise(11);
    const n = 128 * 200;
    const left = new Float32Array(n);
    const right = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      left[i] = Math.fround(next() * 1.3);
      right[i] = Math.fround(next() * 1.3);
    }
    const want = through(make(), left, right);
    const l = new Float32Array(n);
    const r = new Float32Array(n);
    for (let from = 0; from < n; from += 128) {
      const out = [new Float32Array(128), new Float32Array(128)];
      expect(node.process([[left.subarray(from, from + 128), right.subarray(from, from + 128)]], [out])).toBe(true);
      l.set(out[0], from);
      r.set(out[1], from);
    }
    expect(Buffer.from(l.buffer).equals(Buffer.from(want.l.buffer))).toBe(true);
    expect(Buffer.from(r.buffer).equals(Buffer.from(want.r.buffer))).toBe(true);
    // With no input yet (nothing plays) it gives silence and stays alive; one channel goes to both ears.
    const quiet = [new Float32Array(128), new Float32Array(128)];
    expect(node.process([[]], [quiet])).toBe(true);
    const fresh = new Made({ processorOptions: { threshold, lookSeconds: TUNING.limiterLookSeconds, releaseSeconds: TUNING.limiterReleaseSeconds, landOver: TUNING.limiterLandOver } });
    let both: Float32Array[] = [];
    for (let k = 0; k < 4; k++) {
      both = [new Float32Array(128), new Float32Array(128)];
      fresh.process([[left.subarray(k * 128, k * 128 + 128)]], [both]);
    }
    expect(Array.from(both[1])).toEqual(Array.from(both[0]));
    expect(both[0].some((v) => v !== 0)).toBe(true);
  });
});
