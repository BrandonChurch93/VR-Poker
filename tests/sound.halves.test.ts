import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the build's tools
import { twoHalves, lettersIn, timeBySound, HALVES, B559, endsInStop, countedSounds, stretchMeasures, oneWordTwice, ONE_WORD_ONCE } from "../pipeline/sound/halves.mjs";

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

// The lead's ruling B559, Dec 5, 2026, 2:34 AM MT, point 2: inside one stretch, sounds parted by 120 ms or less
// count as one where the row's word ends in p, t or k and the last sound is 120 ms or shorter: the word's own stop
// and its release. Every other measure stands. One case must still fail: a breath of 200 ms after the word.
describe("the stop and release of a word that ends in p, t or k is one sound (the lead's ruling B559, point 2)", () => {
  const runs = (...r: number[][]) => r.map(([from, to]) => ({ from, to }));

  it("the numbers are the lead's: 120 ms of quiet or less, a last sound of 120 ms or shorter, p, t or k", () => {
    expect(B559.stopGapSeconds).toBe(0.12);
    expect(B559.releaseSeconds).toBe(0.12);
    expect(B559.stops).toBe("ptk");
  });

  it("reads the row's last letter, marks left out", () => {
    for (const w of ["Bet.", "Check.", "Yep!", "Not yet…", "I'm out"]) expect(endsInStop(w), w).toBe(true);
    for (const w of ["Three.", "Two.", "Raise.", "Nothing.", ""]) expect(endsInStop(w), w).toBe(false);
  });

  it("Sal's \"Bet.\" as measured: 0.32 s, a quiet of 60 ms, a release of 70 ms: one sound", () => {
    const c = countedSounds(runs([1.02, 1.34], [1.4, 1.47]), "Bet.");
    expect(c.sounds).toBe(1);
    expect(c.release).toEqual({ quietBefore: 0.06, seconds: 0.07 });
  });

  it("a breath of 200 ms after the word is still a second sound, near the word or far from it", () => {
    // 200 ms long, 60 ms after the word: too long to be a release.
    expect(countedSounds(runs([1.02, 1.34], [1.4, 1.6]), "Bet.").sounds).toBe(2);
    // 70 ms long, 200 ms after the word: too far to be the word's stop.
    expect(countedSounds(runs([1.02, 1.34], [1.54, 1.61]), "Bet.").sounds).toBe(2);
    // 200 ms long, 200 ms after the word.
    expect(countedSounds(runs([1.02, 1.34], [1.54, 1.74]), "Bet.").sounds).toBe(2);
  });

  it("the edges: 120 ms and 120 ms count as one; a slice more of either does not", () => {
    expect(countedSounds(runs([0.1, 0.4], [0.52, 0.64]), "Bet.").sounds).toBe(1);
    expect(countedSounds(runs([0.1, 0.4], [0.53, 0.64]), "Bet.").sounds).toBe(2);
    expect(countedSounds(runs([0.1, 0.4], [0.52, 0.65]), "Bet.").sounds).toBe(2);
  });

  it("a word that does not end in p, t or k keeps both sounds; so does a sound before the word", () => {
    expect(countedSounds(runs([1.02, 1.34], [1.4, 1.47]), "Three.").sounds).toBe(2);
    // Only the LAST sound can be a release: a short sound before the word is not joined.
    expect(countedSounds(runs([0.9, 0.97], [1.02, 1.34]), "Bet.").sounds).toBe(2);
    // Three sounds: the release is joined to the one before it, and two are left.
    expect(countedSounds(runs([0.5, 0.8], [1.02, 1.34], [1.4, 1.47]), "Bet.").sounds).toBe(2);
  });

  it("measured on samples: the stretch of a word with its release holds one sound; with a breath of 200 ms it fails", () => {
    const on = (a: number, b: number) => (t: number) => t >= a && t < b;
    // Two sayings of the word, 0.45 s of silence between; the second ends in a release 60 ms after the vowel.
    const good = take(1.8, (t) => on(0.1, 0.5)(t) || on(0.95, 1.27)(t) || on(1.33, 1.4)(t));
    const h = twoHalves(good.s, good.rate);
    expect(h.runs.length).toBe(3);
    const m = stretchMeasures(good.s, good.rate, h.runs, h.stretches[1], HALVES, undefined, "Bet.");
    expect(m.sounds).toBe(1);
    expect(m.runs).toBe(2);
    expect(m.oneSound).toBe(true);
    expect(m.quietKept).toBe(true);
    expect(m.cutInQuiet).toBe(true);
    // The same take with a row that ends in no stop: two sounds, as before the ruling.
    expect(stretchMeasures(good.s, good.rate, h.runs, h.stretches[1], HALVES, undefined, "Two.").oneSound).toBe(false);
    // A breath of 200 ms, 60 ms after the word: the stretch fails.
    const breath = take(1.8, (t) => on(0.1, 0.5)(t) || on(0.95, 1.27)(t) || on(1.33, 1.53)(t));
    const hb = twoHalves(breath.s, breath.rate);
    const mb = stretchMeasures(breath.s, breath.rate, hb.runs, hb.stretches[1], HALVES, undefined, "Bet.");
    expect(mb.sounds).toBe(2);
    expect(mb.oneSound).toBe(false);
  });
});

// The lead's ruling B559, point 3: a one-word take that holds its word more than once and has no stretch that
// holds every measure counts as missed, whatever the two hearings say. The measure reads the take's sound only:
// it is given no hearing, so no hearing can pass it.
describe("a one-word take that holds its word more than once is missed, whatever the hearings say (the lead's ruling B559, point 3)", () => {
  const on = (a: number, b: number) => (t: number) => t >= a && t < b;

  it("Vince's \"Bet.\" as measured: 0.58 s and 0.49 s of sound with 0.55 s between: more than once", () => {
    const { s, rate } = take(1.95, (t) => on(0.16, 0.74)(t) || on(1.29, 1.78)(t));
    const r = oneWordTwice(s, rate, "Bet.");
    expect(r.applies).toBe(true);
    expect(r.twice).toBe(true);
    expect(r.silence).toBeCloseTo(0.55, 2);
    expect(r.soundBefore).toBeCloseTo(0.58, 2);
    expect(r.soundAfter).toBeCloseTo(0.49, 2);
    // The function takes no hearing at all: what a tool heard cannot change its answer.
    expect(oneWordTwice.length).toBeLessThanOrEqual(3);
  });

  it("a word said once is not: no long silence; or a click of one slice after it", () => {
    const once = take(1.0, on(0.1, 0.6));
    expect(oneWordTwice(once.s, once.rate, "Call.").twice).toBe(false);
    // Donnie's "Call." as measured: 0.46 s of sound, 0.25 s of silence, one slice of 10 ms.
    const click = take(1.0, (t) => on(0.08, 0.54)(t) || on(0.79, 0.8)(t));
    const r = oneWordTwice(click.s, click.rate, "Call.");
    expect(r.twice).toBe(false);
    expect(r.silence).toBeCloseTo(0.25, 2);
    expect(r.soundAfter).toBeLessThan(B559.wordSoundSeconds);
  });

  it("a word with its own stop and release is said once", () => {
    const { s, rate } = take(1.0, (t) => on(0.1, 0.42)(t) || on(0.48, 0.55)(t));
    expect(oneWordTwice(s, rate, "Bet.").twice).toBe(false);
  });

  it("it is asked of a one-word row only", () => {
    const { s, rate } = take(2.4, (t) => on(0.05, 0.44)(t) || on(0.69, 1.39)(t));
    expect(oneWordTwice(s, rate, "Kid, today!")).toEqual({ applies: false, twice: false });
    expect(oneWordTwice(s, rate, "Today!").twice).toBe(true);
  });

  it("the check has one name, in the ledger and in the record", () => {
    expect(ONE_WORD_ONCE).toBe("a one-word line is said once in its take");
  });
});
