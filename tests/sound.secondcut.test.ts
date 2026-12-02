// The measures for a second cut of a kept take (kit/addenda/007, section 3.3), on made numbers.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain .mjs module with no types
import { stretchesAt, bumps, mainAndBumps } from "../pipeline/sound/lib/secondcut.mjs";

const rate = 48000;
const checks = { levelWindowSeconds: 0.01, silenceBelowPeakDb: 40, perfGapMinSeconds: 0.3, peakMinDb: -30 };

// A made take: silence, with a burst of a steady tone wherever asked.
function take(seconds: number, bursts: { at: number; len: number; level: number }[]): Float32Array {
  const out = new Float32Array(Math.round(seconds * rate));
  for (const b of bursts) {
    const a = Math.round(b.at * rate), n = Math.round(b.len * rate);
    for (let i = 0; i < n; i++) out[a + i] = b.level * Math.sin((2 * Math.PI * 440 * i) / rate);
  }
  return out;
}

describe("the measures for a second cut", () => {
  // One event with a smaller second bump 0.09 s after it, and one event far off.
  const mono = take(3, [
    { at: 0.2, len: 0.1, level: 0.8 },
    { at: 0.39, len: 0.05, level: 0.25 },
    { at: 1.5, len: 0.2, level: 0.5 },
  ]);

  it("finds two stretches at the config's silence and three at a shorter one", () => {
    const long = stretchesAt(mono, rate, checks, 0.3).filter((s: { blip: boolean }) => !s.blip);
    expect(long).toHaveLength(2);
    expect(long[0].start).toBeCloseTo(0.2, 2);
    expect(long[0].end).toBeCloseTo(0.44, 2);
    const short = stretchesAt(mono, rate, checks, 0.08).filter((s: { blip: boolean }) => !s.blip);
    expect(short).toHaveLength(3);
    expect(short[1].start).toBeCloseTo(0.39, 2);
    expect(short[1].seconds).toBeCloseTo(0.05, 2);
  });

  it("gives each stretch's peak against the take's peak", () => {
    const short = stretchesAt(mono, rate, checks, 0.08).filter((s: { blip: boolean }) => !s.blip);
    expect(short[0].peakUnderTakeDb).toBeCloseTo(0, 1);
    expect(short[1].peakUnderTakeDb).toBeCloseTo(20 * Math.log10(0.25 / 0.8), 1);
    expect(short[2].peakUnderTakeDb).toBeCloseTo(20 * Math.log10(0.5 / 0.8), 1);
  });

  it("names the smaller burst as a later bump of the first piece, with its distance and level", () => {
    const first = stretchesAt(mono, rate, checks, 0.3).filter((s: { blip: boolean }) => !s.blip);
    const events = mainAndBumps(mono, rate, checks, first);
    expect(events).toHaveLength(2);
    expect(events[0].main.at).toBeCloseTo(0.2, 2);
    expect(events[0].later).toHaveLength(1);
    expect(events[0].later[0].afterMain).toBeCloseTo(0.19, 2);
    expect(events[0].later[0].underMainDb).toBeCloseTo(20 * Math.log10(0.8 / 0.25), 0);
    expect(events[1].later).toHaveLength(0);
  });

  it("counts a flat top once, not once a slice", () => {
    expect(bumps(mono, rate, checks, 1.4, 1.8)).toHaveLength(1);
  });

  it("finds nothing in silence", () => {
    const quiet = new Float32Array(rate);
    expect(mainAndBumps(quiet, rate, checks, [{ start: 0.1, end: 0.5 }])[0].main).toBeNull();
  });
});
