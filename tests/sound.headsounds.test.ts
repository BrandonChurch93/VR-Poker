// The look for a small sound at the head of a voice cut that is not the row's own (the manager's call M75, point 6).
// No call. Made-up sounds only; nobody in the build can hear.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module with no types
import { shareAbove, soundingParts, headSound, HEAD_SECONDS, HIGH_HZ } from "../pipeline/sound/headsounds.mjs";

const rate = 44100;
const tone = (hz: number, seconds: number, level = 0.5) => Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) => level * Math.sin((2 * Math.PI * hz * i) / rate));
const join = (...parts: Float32Array[]) => {
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
const silence = (seconds: number) => new Float32Array(Math.round(seconds * rate));

describe("a small high sound at the head of a voice cut", () => {
  it("reads the share of a stretch's energy above 5 kHz on its spectrum", () => {
    expect(shareAbove(tone(8000, 0.03), rate, HIGH_HZ)).toBeGreaterThan(0.99);
    expect(shareAbove(tone(1000, 0.03), rate, HIGH_HZ)).toBeLessThan(0.01);
    const both = tone(8000, 0.03).map((v, i) => v + tone(1000, 0.03)[i]);
    expect(shareAbove(both, rate, HIGH_HZ)).toBeGreaterThan(0.45);
    expect(shareAbove(both, rate, HIGH_HZ)).toBeLessThan(0.55);
  });
  it("names a cut whose first part is short, high and followed by a silence, and not one that opens on its own low sound", () => {
    const marked = join(silence(0.03), tone(8000, 0.03, 0.1), silence(0.3), tone(300, 0.5));
    const h = headSound(marked, rate);
    expect(h.sign).toBe(true);
    expect(h.whollyInHead).toBe(true);
    expect(h.from).toBeLessThan(HEAD_SECONDS);
    expect(h.silence).toBeGreaterThan(0.25);
    const plain = join(silence(0.03), tone(300, 0.04, 0.1), silence(0.3), tone(300, 0.5));
    expect(headSound(plain, rate).sign).toBe(false);
    // One sound and no silence inside: nothing to name.
    expect(headSound(join(silence(0.03), tone(300, 0.5)), rate)).toBeNull();
    // A first part that starts after the first 0.1 s is not at the head.
    expect(headSound(join(silence(0.2), tone(8000, 0.03, 0.1), silence(0.3), tone(300, 0.5)), rate)).toBeNull();
    expect(soundingParts(marked, rate)).toHaveLength(2);
  });
});
