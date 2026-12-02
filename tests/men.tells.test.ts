// WHEN A TELL WAS PUT ON (the lead's word of Dec 2, 2026, 3:08 PM MT, asked by the built man's owner): beside
// `tells`, a man's slice holds `tellSince`, the tick each word showing now was put on. A drawer that plays
// whole performances reads it to know how long a tell has shown. CONTRACT.md section M.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { ManName } from "../src/game/events";
import { MEN } from "../src/scenes/sal/puppet/api";
import { playMenNight } from "../src/scenes/sal/puppet/night";

const clock = clockNumbers(config);
const K = clock.tickHz / clock.puppetStepHz;
const SEEDS = [2, 1987, 3];

interface Read {
  seed: number;
  ticks: number;
  shows: number;
  stops: number;
  /** Words seen put on, and words seen taken off, on the men's slices. */
  on: number;
  off: number;
  problems: string[];
}

const readNight = (seed: number): Read => {
  const r: Read = { seed, ticks: 0, shows: 0, stops: 0, on: 0, off: 0, problems: [] };
  const was: Record<ManName, Record<string, number>> = { Sal: {}, Vince: {}, Donnie: {} };
  const bad = (text: string): void => {
    if (r.problems.length < 20) r.problems.push(`seed ${seed}: ${text}`);
  };
  const played = playMenNight({
    seed,
    places: false,
    each: (world, happenings) => {
      const tick = world.tick;
      for (const e of happenings) {
        if (e.kind === "tell_shows") r.shows++;
        if (e.kind === "tell_stops") r.stops++;
      }
      for (const man of MEN) {
        const s = world.men[man];
        const before = was[man];
        const keys = Object.keys(s.tellSince);
        // The same words as `tells`, in the same order, each once.
        if (JSON.stringify(keys) !== JSON.stringify(s.tells)) bad(`${man} at tick ${tick}: tells ${JSON.stringify(s.tells)}, tellSince ${JSON.stringify(s.tellSince)}`);
        for (const word of keys) {
          const since = s.tellSince[word];
          if (word in before) {
            // A word still showing keeps the tick it was put on.
            if (since !== before[word]) bad(`${man} at tick ${tick}: "${word}" was put on at ${before[word]} and now says ${since}`);
          } else {
            r.on++;
            // A word put on now: the tick is this one, and it is a puppet step.
            if (since !== tick) bad(`${man} at tick ${tick}: "${word}" came now and says ${since}`);
            if (tick % K !== 0) bad(`${man} at tick ${tick}: "${word}" came off a puppet step`);
          }
        }
        for (const word of Object.keys(before)) if (!(word in s.tellSince)) r.off++;
        was[man] = { ...s.tellSince };
      }
    },
  });
  r.ticks = played.ticks;
  return r;
};

describe("the men: the tick each tell was put on", () => {
  it("a man with no tell has an empty tellSince, and it is plain data", () => {
    const played = playMenNight({ seed: 2, places: false, maxTicks: 1 });
    for (const man of MEN) expect(played.world.men[man].tellSince, man).toEqual({});
  });

  it("tellSince names the words of tells and no other, each with the puppet step it was put on, kept while it shows and gone when it is taken off", () => {
    const lines: string[] = [];
    const problems: string[] = [];
    for (const seed of SEEDS) {
      const r = readNight(seed);
      lines.push(`seed ${seed}: ${r.ticks} ticks; the game said "a tell shows" ${r.shows} times and "a tell stops" ${r.stops} times; on the slices ${r.on} words put on, ${r.off} taken off`);
      problems.push(...r.problems);
      // The night must have tells in it, or this test reads nothing.
      expect(r.shows, `seed ${seed}: tells shown by the game`).toBeGreaterThan(0);
      expect(r.on, `seed ${seed}: words put on`).toBeGreaterThan(0);
      expect(r.off, `seed ${seed}: words taken off`).toBeGreaterThan(0);
      // No word is put on a slice that the game did not show, and none is taken off that it did not stop.
      expect(r.on, `seed ${seed}: words put on against the game's`).toBeLessThanOrEqual(r.shows);
      expect(r.off, `seed ${seed}: words taken off against the game's`).toBeLessThanOrEqual(r.stops);
    }
    console.log(lines.join("\n"));
    expect(problems).toEqual([]);
  });
});
