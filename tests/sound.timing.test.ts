import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the build's tools
import { wordsOfTiming, pairUp, checkTiming, TIMING } from "../pipeline/sound/timing.mjs";

const chars = (text: string, start: number, each: number) => [...text].map((c, i) => ({ c, start: start + i * each, end: start + (i + 1) * each }));

describe("the timing data that ships, against the file's own sound (kit/addenda/009, section 4, M23)", () => {
  it("reads the timing data as words, from a word's first letter to its last", () => {
    const w = wordsOfTiming(chars("Two pair.", 0.2, 0.1));
    expect(w.map((x: { w: string }) => x.w)).toEqual(["Two", "pair."]);
    expect(w[0].start).toBeCloseTo(0.2, 3);
    expect(w[1].end).toBeCloseTo(1.0, 3); // the full stop is not counted
  });

  it("pairs the words in order", () => {
    const p = pairUp([{ t: "a" }, { t: "b" }, { t: "c" }], [{ t: "a" }, { t: "x" }, { t: "c" }]);
    expect(p.map((x: { t: string }[]) => x[0].t)).toEqual(["a", "c"]);
  });

  it("passes a row whose words start within the tolerance and lie inside the sound", () => {
    const t = wordsOfTiming(chars("Two pair.", 0.2, 0.1));
    const r = checkTiming(t, [{ w: "Two", start: 0.25, end: 0.5 }, { w: "pair.", start: 0.62, end: 1.0 }], { from: 0.18, to: 1.05 });
    expect(r.state).toBe("within");
    expect(r.worst).toBeLessThanOrEqual(TIMING.toleranceSeconds);
  });

  it("names a row whose word starts more than the tolerance from the tool's, and one with a word outside the sound", () => {
    const t = wordsOfTiming(chars("Two pair.", 0.2, 0.1));
    expect(checkTiming(t, [{ w: "Two", start: 0.5, end: 0.7 }, { w: "pair.", start: 0.62, end: 1.0 }], { from: 0.18, to: 1.05 }).state).toBe("outside the tolerance");
    expect(checkTiming(t, [{ w: "Two", start: 0.2, end: 0.5 }, { w: "pair.", start: 0.6, end: 1.0 }], { from: 0.4, to: 1.05 }).state).toBe("outside the sound");
  });
});
