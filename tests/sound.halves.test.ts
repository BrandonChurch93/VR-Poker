import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the build's tools
import { twoHalves, lettersIn, timeBySound, HALVES } from "../pipeline/sound/halves.mjs";

/** One channel at 1,000 Hz: sound where `on` says so, silence elsewhere. */
const take = (seconds: number, on: (t: number) => boolean) => {
  const rate = 1000;
  const s = new Int16Array(Math.round(seconds * rate));
  for (let i = 0; i < s.length; i++) s[i] = on(i / rate) ? (i % 2 ? 20000 : -20000) : 0;
  return { s, rate };
};

describe("a line whose take holds its words twice (kit/addenda/009, M27)", () => {
  it("finds the silence between the two halves and cuts both stretches inside it", () => {
    const { s, rate } = take(2.4, (t) => (t >= 0.4 && t < 1.0) || (t >= 1.5 && t < 2.1));
    const h = twoHalves(s, rate);
    expect(h.silence.from).toBeCloseTo(1.0, 2);
    expect(h.silence.to).toBeCloseTo(1.5, 2);
    expect(h.stretches[0].end).toBeLessThanOrEqual(1.25);
    expect(h.stretches[0].end).toBeGreaterThan(1.0);
    expect(h.stretches[1].start).toBeGreaterThanOrEqual(1.25);
    expect(h.stretches[1].start).toBeLessThan(1.5);
    expect(h.stretches[0].start).toBeCloseTo(0.4 - HALVES.keepSilenceSeconds, 2);
  });

  it("says the stretch in which the service's letters lie", () => {
    const { s, rate } = take(2.4, (t) => (t >= 0.4 && t < 1.0) || (t >= 1.5 && t < 2.1));
    const h = twoHalves(s, rate);
    expect(lettersIn(h.stretches, { start: 1.6, end: 2.0 })).toBe(1);
    expect(lettersIn(h.stretches, { start: 0.5, end: 0.9 })).toBe(0);
  });

  it("finds no halves in a take that says its words once, or with a gap shorter than the least silence", () => {
    const once = take(1.2, (t) => t >= 0.2 && t < 0.9);
    expect(twoHalves(once.s, once.rate).silence).toBeNull();
    const close = take(1.2, (t) => (t >= 0.2 && t < 0.5) || (t >= 0.6 && t < 0.9));
    expect(twoHalves(close.s, close.rate).silence).toBeNull();
  });

  it("times a row's characters by the stretch's own sound", () => {
    const c = timeBySound([" ", "O", "n", "e", "."], { from: 0.15, to: 0.75 }, 0.9);
    expect(c[0]).toEqual({ c: " ", start: 0, end: 0.15 });
    expect(c[1].start).toBeCloseTo(0.15, 3);
    expect(c[3].end).toBeCloseTo(0.75, 3);
    expect(c[4]).toEqual({ c: ".", start: 0.75, end: 0.9 });
  });
});

describe("a piece that holds more events than its row asks for (the manager's call M29)", async () => {
  // @ts-expect-error a plain module of the build's tools
  const { eventsToKeep, PIECE } = await import("../pipeline/sound/lib/ship.mjs");
  const p = (start: number, end: number) => ({ start, end });

  it("keeps the first two of three knocks and stops in the silence before the third", () => {
    const k = eventsToKeep([p(0.05, 0.2), p(0.41, 0.56), p(0.79, 0.92)], 2, 1);
    expect(k.which).toBe("first");
    expect(k.start).toBeCloseTo(0.05 - PIECE.lead, 3);
    expect(k.end).toBeCloseTo(0.56 + PIECE.tail, 3);
    expect(k.end).toBeLessThan(0.79);
  });

  it("keeps the last two where the first begins with the call's file", () => {
    const k = eventsToKeep([p(0.01, 0.13), p(0.28, 0.41), p(0.51, 0.69)], 2, 1);
    expect(k.which).toBe("last");
    expect(k.start).toBeGreaterThanOrEqual(0.13);
    expect(k.start).toBeCloseTo(0.28 - PIECE.lead, 3);
    expect(k.end).toBeCloseTo(0.69 + PIECE.tail, 3);
  });

  it("never runs into a short sound that is no event, and leaves a piece with two events alone", () => {
    const k = eventsToKeep([p(0.11, 0.27), p(0.36, 0.53), p(0.535, 0.55), p(0.64, 0.8)], 2, 1);
    expect(k.events).toHaveLength(3);
    expect(k.end).toBeLessThanOrEqual(0.535);
    expect(eventsToKeep([p(0.14, 0.27), p(0.47, 0.63)], 2, 1)).toBeNull();
  });
});
