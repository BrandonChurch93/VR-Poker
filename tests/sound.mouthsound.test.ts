// The mouth against the sound, from the jaw of the drawn mesh (the lead's B1856 (4), Dec 6, 2026): how long
// the jaw rests while the voice's file sounds, the longest such rest, and how the jaw follows the loudness.
// The same reading as the sound's numbers from the mouths' files (rest: within 5 of 255 of the lowest jaw;
// sounding: within 30 dB of the file's loudest step), so the two can be laid side by side.
import { describe, expect, it } from "vitest";
// @ts-expect-error pipeline/sound/mouthsound.mjs is plain ESM without a .d.ts file
import { loudDbOf, mouthAgainstSoundOf } from "../pipeline/sound/mouthsound.mjs";

const step = 1 / 30;
describe("mouthAgainstSoundOf: the drawn jaw beside the file's loudness, step by step", () => {
  it("a jaw that opens with the sound: no rest while it sounds, correlation 1", () => {
    const loudDb = [-90, -20, -14, -20, -90, -90];
    const jaw = loudDb.map((d) => 10 ** (d / 20));
    const r = mouthAgainstSoundOf({ jaw, loudDb, stepSeconds: step });
    expect(r).toMatchObject({ steps: 6, soundsSeconds: 0.1, restWhileSoundsSeconds: 0, longestRestWhileSoundsSeconds: 0, correlation: 1 });
  });
  it("counts every step the jaw rests while the file sounds, and the longest run of them", () => {
    //            sounds: 6 at rest, 2 open, 3 at rest, then silence with the jaw open
    const loudDb = [-20, -20, -20, -20, -20, -20, -20, -20, -20, -20, -20, -90, -90];
    const jaw = [0, 0, 0, 0, 0, 0, 0.5, 0.5, 0, 0, 0, 0.5, 0];
    const r = mouthAgainstSoundOf({ jaw, loudDb, stepSeconds: step });
    expect(r).toMatchObject({ soundsSeconds: 0.37, restWhileSoundsSeconds: 0.3, longestRestWhileSoundsSeconds: 0.2 });
    expect(r.widest).toEqual({ step: 6, jaw: 0.5 });
  });
  it("a step more than 30 dB under the loudest is not sounding", () => {
    const r = mouthAgainstSoundOf({ jaw: [0, 0, 0.4], loudDb: [-10, -40.1, -39.9], stepSeconds: step });
    expect(r).toMatchObject({ soundsSeconds: 0.07, restWhileSoundsSeconds: 0.03 });
  });
  it("rest is the lowest jaw and anything within 5 of 255 above it", () => {
    const loudDb = [-10, -10, -10, -10];
    expect(mouthAgainstSoundOf({ jaw: [0.1, 0.1 + 5 / 255, 0.1 + 6 / 255, 0.6], loudDb, stepSeconds: step })).toMatchObject({ jawRest: 0.1, restWhileSoundsSeconds: 0.07 });
  });
  it("fails loudly on a frame in which the man's head was not read, and on nothing to read", () => {
    expect(() => mouthAgainstSoundOf({ jaw: [0, null, 0.2], loudDb: [-10, -10, -10], stepSeconds: step })).toThrow(/step 1/);
    expect(() => mouthAgainstSoundOf({ jaw: [], loudDb: [], stepSeconds: step })).toThrow(/nothing/);
  });
});

describe("loudDbOf: the file's loudness in each step, from 16-bit samples", () => {
  it("gives one number a step: full scale near 0 dB, silence very low, a short last step left out", () => {
    const per = 4;
    const pcm = Buffer.alloc(2 * (2 * per + 3));
    for (let i = 0; i < per; i++) pcm.writeInt16LE(i % 2 ? 32767 : -32768, 2 * i);
    const db = loudDbOf(pcm, per, 0, 5);
    expect(db).toHaveLength(2);
    expect(db[0]).toBeGreaterThan(-0.01);
    expect(db[1]).toBeLessThan(-100);
  });
  it("starts at the step asked for", () => {
    const per = 2;
    const pcm = Buffer.alloc(2 * 3 * per);
    pcm.writeInt16LE(16384, 2 * (2 * per));
    pcm.writeInt16LE(16384, 2 * (2 * per + 1));
    const db = loudDbOf(pcm, per, 2, 5);
    expect(db).toHaveLength(1);
    expect(db[0]).toBeCloseTo(-6.02, 1);
  });
});
