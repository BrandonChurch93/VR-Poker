// WHEN A TELL WAS PUT ON AND TAKEN OFF (CONTRACT.md section M): beside `tells`, a man's slice holds
// `tellSince` (the tick each word showing now was put on) and `tellUntil` (`{ since, until }` for each word
// taken off, so a stateless drawer can ease out of a tell row stopped part way).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { CHARACTERS, MEN } from "../src/scenes/sal/puppet/api";
import { playMenNight } from "../src/scenes/sal/puppet/night";
import { makeManSystem } from "../src/scenes/sal/puppet/system";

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
  const wasOff: Record<ManName, Record<string, { since: number; until: number }>> = { Sal: {}, Vince: {}, Donnie: {} };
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
        const beforeOff = wasOff[man];
        const keys = Object.keys(s.tellSince);
        // The same words as `tells`, in the same order, each once.
        if (JSON.stringify(keys) !== JSON.stringify(s.tells)) bad(`${man} at tick ${tick}: tells ${JSON.stringify(s.tells)}, tellSince ${JSON.stringify(s.tellSince)}`);
        for (const word of keys) {
          const since = s.tellSince[word];
          if (word in s.tellUntil) bad(`${man} at tick ${tick}: "${word}" is in both tellSince and tellUntil`);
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
        for (const word of Object.keys(before)) {
          if (!(word in s.tellSince)) {
            r.off++;
            const rec = s.tellUntil[word];
            if (!rec) bad(`${man} at tick ${tick}: "${word}" left tellSince with no tellUntil`);
            else if (rec.since !== before[word] || rec.until !== tick) bad(`${man} at tick ${tick}: "${word}" tellUntil ${JSON.stringify(rec)}, expected {since:${before[word]},until:${tick}}`);
            if (tick % K !== 0) bad(`${man} at tick ${tick}: "${word}" left off a puppet step`);
          }
        }
        // A word that stayed off keeps its tellUntil record unchanged.
        for (const [word, prev] of Object.entries(beforeOff)) {
          if (!(word in s.tellSince)) {
            const cur = s.tellUntil[word];
            if (!cur || cur.since !== prev.since || cur.until !== prev.until) bad(`${man} at tick ${tick}: "${word}" tellUntil moved from ${JSON.stringify(prev)} to ${JSON.stringify(cur)}`);
          }
        }
        was[man] = { ...s.tellSince };
        wasOff[man] = Object.fromEntries(Object.entries(s.tellUntil).map(([w, v]) => [w, { ...v }]));
      }
    },
  });
  r.ticks = played.ticks;
  return r;
};

describe("the men: the tick each tell was put on and taken off", () => {
  it("a man with no tell has empty tellSince and tellUntil, and they are plain data", () => {
    const played = playMenNight({ seed: 2, places: false, maxTicks: 1 });
    for (const man of MEN) {
      expect(played.world.men[man].tellSince, man).toEqual({});
      expect(played.world.men[man].tellUntil, man).toEqual({});
    }
  });

  it("tellSince and tellUntil track every put-on and take-off across whole nights (silent lengths)", () => {
    const lines: string[] = [];
    const problems: string[] = [];
    for (const seed of SEEDS) {
      const r = readNight(seed);
      lines.push(`seed ${seed} (silent lengths): ${r.ticks} ticks; the game said "a tell shows" ${r.shows} times and "a tell stops" ${r.stops} times; on the slices ${r.on} words put on, ${r.off} taken off`);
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

  it("a tell taken off part way writes { since, until } into tellUntil, and putting it on again clears tellUntil", () => {
    const sys = makeManSystem(CHARACTERS.Sal, { places: false });
    const world = emptyWorld(config, 2);
    const ctx = { config, clock, random: createRandom(2), mode: "capture" as const };
    sys.init(world, ctx);
    const step = (tick: number, happenings: typeof world.game.happenings = []) => {
      world.tick = tick;
      world.game.happenings = happenings;
      sys.step(world, stillInputs(tick, config), tick, ctx);
    };
    const word = "sal_puffs_faster";
    // Put on at tick 7 (processed on puppet step T = 8).
    step(7, [{ kind: "tell_shows", man: "Sal", tell: word, plain: true, tick: 7, hand: 1 }]);
    expect(world.men.Sal.tells).toEqual([word]);
    expect(world.men.Sal.tellSince).toEqual({ [word]: 8 });
    expect(world.men.Sal.tellUntil).toEqual({});
    // Taken off 3 puppet steps later at tick 19 (processed on puppet step T = 20).
    step(19, [{ kind: "tell_stops", man: "Sal", tell: word, tick: 19, hand: 1 }]);
    expect(world.men.Sal.tells).toEqual([]);
    expect(world.men.Sal.tellSince).toEqual({});
    expect(world.men.Sal.tellUntil).toEqual({ [word]: { since: 8, until: 20 } });
    // Stays in tellUntil on later puppet steps while off.
    step(23, []);
    expect(world.men.Sal.tellUntil).toEqual({ [word]: { since: 8, until: 20 } });
    // Put on again at tick 27 (T = 28): clears tellUntil and records the new tellSince.
    step(27, [{ kind: "tell_shows", man: "Sal", tell: word, plain: true, tick: 27, hand: 1 }]);
    expect(world.men.Sal.tells).toEqual([word]);
    expect(world.men.Sal.tellSince).toEqual({ [word]: 28 });
    expect(world.men.Sal.tellUntil).toEqual({});
  });
});
