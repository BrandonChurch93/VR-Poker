import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the build's tools
import { voicedFrames, endOfPitch, PITCH } from "../pipeline/sound/lib/pitch.mjs";
// @ts-expect-error a plain module of the build's tools
import { twoHalves, stretchMeasures, levelOfSound, B544 } from "../pipeline/sound/halves.mjs";

const rate = 16000;
/** A voice-like sound: a pulse train (a fundamental and its overtones) whose pitch goes from `a` to `b` Hz between `from` and `to`. */
const voice = (seconds: number, parts: { from: number; to: number; a: number; b: number; level?: number }[]) => {
  const s = new Int16Array(Math.round(seconds * rate));
  for (const p of parts) {
    let phase = 0;
    for (let i = Math.round(p.from * rate); i < Math.round(p.to * rate); i++) {
      const at = (i / rate - p.from) / (p.to - p.from);
      const hz = p.a + (p.b - p.a) * at;
      phase += (2 * Math.PI * hz) / rate;
      let v = 0;
      for (let k = 1; k <= 5; k++) v += Math.sin(k * phase) / k;
      s[i] = Math.round((p.level ?? 9000) * v);
    }
  }
  return s;
};

describe("how a one-word take ends: the pitch of its last voiced 150 ms (the lead's ruling B544 (3)(a))", () => {
  it("reads the pitch of a steady voice within 2 Hz, and no pitch in silence", () => {
    const s = voice(0.6, [{ from: 0.1, to: 0.5, a: 110, b: 110 }]);
    const frames = voicedFrames(s, rate);
    expect(frames.length).toBeGreaterThan(40);
    for (const f of frames) expect(Math.abs(f.hz - 110)).toBeLessThan(2);
    expect(voicedFrames(new Int16Array(rate), rate)).toEqual([]);
  });

  it("says down for a voice that falls, held for one that stays, up for one that rises", () => {
    const end = (a: number, b: number) => endOfPitch(voicedFrames(voice(0.7, [{ from: 0.1, to: 0.6, a, b }]), rate));
    const down = end(130, 90);
    expect(down.ends).toBe("down");
    expect(down.semitones).toBeLessThan(-PITCH.holdsWithinSemitones);
    expect(down.hzTo).toBeLessThan(down.hzFrom);
    const held = end(110, 110);
    expect(held.ends).toBe("held");
    expect(Math.abs(held.semitones)).toBeLessThan(0.2);
    const up = end(90, 130);
    expect(up.ends).toBe("up");
    expect(up.semitones).toBeGreaterThan(PITCH.holdsWithinSemitones);
  });

  it("reads only the end: a voice that rises and then falls over its last 150 ms ends down", () => {
    const s = voice(0.9, [{ from: 0.1, to: 0.5, a: 90, b: 140 }, { from: 0.5, to: 0.8, a: 140, b: 95 }]);
    expect(endOfPitch(voicedFrames(s, rate)).ends).toBe("down");
  });

  it("says nothing of a sound with fewer voiced frames than it needs, and says why", () => {
    const e = endOfPitch(Array.from({ length: PITCH.leastFrames - 1 }, (_, i) => ({ t: i * PITCH.hopSeconds, hz: 110 })));
    expect(e.ends).toBeNull();
    expect(e.why).toMatch(/voiced frame/);
    expect(endOfPitch([]).ends).toBeNull();
  });
});

describe("what a stretch of a take that holds its word twice must measure (B544 (3)(a) and (b))", () => {
  const twice = voice(2.0, [{ from: 0.2, to: 0.7, a: 120, b: 125 }, { from: 1.2, to: 1.7, a: 130, b: 90 }]);

  it("one sound, the quiet kept on both sides, both ends of the cut in quiet, and how each stretch ends", () => {
    const h = twoHalves(twice, rate);
    expect(h.silence).not.toBeNull();
    const [a, b] = h.stretches.map((x: unknown) => stretchMeasures(twice, rate, h.runs, x));
    for (const m of [a, b]) {
      expect(m.oneSound).toBe(true);
      expect(m.quietKept).toBe(true);
      expect(m.quietBefore).toBeGreaterThanOrEqual(B544.quietKeptSeconds);
      expect(m.quietAfter).toBeGreaterThanOrEqual(B544.quietKeptSeconds);
      expect(m.cutInQuiet).toBe(true);
    }
    expect(a.pitch.ends).toBe("held");
    expect(b.pitch.ends).toBe("down");
    expect(a.endsDownOrHeld && b.endsDownOrHeld).toBe(true);
  });

  it("a breath over the silence line inside a stretch is a second sound: the stretch does not hold", () => {
    const s = voice(2.0, [{ from: 0.2, to: 0.7, a: 120, b: 100 }, { from: 0.85, to: 0.9, a: 300, b: 300, level: 600 }, { from: 1.4, to: 1.8, a: 130, b: 90 }]);
    const h = twoHalves(s, rate);
    const first = stretchMeasures(s, rate, h.runs, h.stretches[0]);
    expect(first.sounds).toBe(2);
    expect(first.oneSound).toBe(false);
    expect(stretchMeasures(s, rate, h.runs, h.stretches[1]).oneSound).toBe(true);
  });

  it("a stretch that ends up does not hold", () => {
    const s = voice(2.0, [{ from: 0.2, to: 0.7, a: 100, b: 140 }, { from: 1.2, to: 1.7, a: 130, b: 90 }]);
    const h = twoHalves(s, rate);
    expect(stretchMeasures(s, rate, h.runs, h.stretches[0]).endsDownOrHeld).toBe(false);
    expect(stretchMeasures(s, rate, h.runs, h.stretches[1]).endsDownOrHeld).toBe(true);
  });

  it("the level is that of the sounding slices only: silence around a sound does not lower it, half the size is 6 dB less", () => {
    const loud = voice(1.0, [{ from: 0.3, to: 0.7, a: 110, b: 110 }]);
    const padded = voice(3.0, [{ from: 1.3, to: 1.7, a: 110, b: 110 }]);
    const soft = voice(1.0, [{ from: 0.3, to: 0.7, a: 110, b: 110, level: 4500 }]);
    expect(levelOfSound(padded, rate).rmsDb).toBeCloseTo(levelOfSound(loud, rate).rmsDb, 1);
    expect(levelOfSound(loud, rate).rmsDb - levelOfSound(soft, rate).rmsDb).toBeCloseTo(6.02, 1);
  });
});
