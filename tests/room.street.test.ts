// The street outside (src/scenes/room/street.ts): the schedule by the seed alone, and the rows of a car and a horn.
// No night is played here: the siren's start is the talk's, and tests/room.street.nights.test.ts runs whole nights.
import { describe, expect, it } from "vitest";
import soundList from "../sound/sounds.json";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type World } from "../src/core/world";
import { SOUND, STREET, carTicks, fileSeconds, firstHalfOfMiddle, hornTicks, sirenHands, streetAt, streetOff, streetPath, system, systemAlone, ticksOf } from "../src/scenes/room";

const clock = clockNumbers();
const hz = clock.tickHz;
const phases = config.game.phases;
const SEEDS = Array.from({ length: 500 }, (_, i) => i + 1);
const HOUR = 60 * 60 * hz;
const row = (id: string) => (soundList.sounds as { id: string; when?: string; seconds?: number }[]).find((s) => s.id === id)!;

/** Steps the room alone (no game, no talk) and gives its world. */
const roomAlone = (seed: number, ticks: number, room = system, before?: (world: World) => void): World => {
  const world = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  room.init(world, ctx);
  before?.(world);
  for (let i = 0; i < ticks; i++) {
    const tick = world.tick;
    room.step(world, stillInputs(tick, config), tick, ctx);
    world.tick = tick + 1;
  }
  return world;
};
const streetRows = (world: World) => world.sound.events.filter((e) => e.id.startsWith("street."));

describe("the street's schedule, by the seed alone", () => {
  it("the list's rows are the ones the schedule was read from", () => {
    expect(row(SOUND.streetSiren).when).toBe("once or twice a night; the men go quiet until it has passed");
    expect(row(SOUND.streetCar).when).toBe("now and then, every few minutes");
    expect(row(SOUND.streetHorn).when).toBe("rarely");
    expect([fileSeconds(SOUND.streetSiren), fileSeconds(SOUND.streetCar), fileSeconds(SOUND.streetHorn)]).toEqual([12, 8, 3]);
  });

  it("seeds 1 to 500: each night's count of sirens due is 1 or 2, never 0, never 3", () => {
    const counts = new Map<number, number>();
    const firstAt = new Map<number, number>();
    const secondAt = new Map<number, number>();
    const [from, to] = firstHalfOfMiddle(phases);
    for (const seed of SEEDS) {
      const hands = sirenHands(seed, phases);
      expect(hands.length === 1 || hands.length === 2, `seed ${seed}: ${hands.length} sirens due`).toBe(true);
      counts.set(hands.length, (counts.get(hands.length) ?? 0) + 1);
      // Siren 1: in the first half of the middle of the night, by the config's own phases.
      expect(hands[0], `seed ${seed}, siren 1's hand`).toBeGreaterThanOrEqual(from);
      expect(hands[0], `seed ${seed}, siren 1's hand`).toBeLessThanOrEqual(to);
      expect(hands[0]).toBeGreaterThanOrEqual(phases.middleHands[0]);
      expect(hands[0]).toBeLessThanOrEqual(phases.middleHands[1]);
      firstAt.set(hands[0], (firstAt.get(hands[0]) ?? 0) + 1);
      if (hands.length === 2) {
        // Siren 2: in the late hands, after the whole middle.
        expect(hands[1], `seed ${seed}, siren 2's hand`).toBeGreaterThanOrEqual(phases.lateFromHand);
        expect(hands[1], `seed ${seed}, siren 2's hand`).toBeLessThan(phases.lateFromHand + STREET.siren.secondLateHands);
        expect(hands[1]).toBeGreaterThan(phases.middleHands[1]);
        secondAt.set(hands[1], (secondAt.get(hands[1]) ?? 0) + 1);
      }
    }
    expect(counts.get(0) ?? 0).toBe(0);
    expect(counts.get(3) ?? 0).toBe(0);
    expect((counts.get(1) ?? 0) + (counts.get(2) ?? 0)).toBe(500);
    // Both words of "once or twice" are met among the 500.
    expect(counts.get(1) ?? 0).toBeGreaterThan(0);
    expect(counts.get(2) ?? 0).toBeGreaterThan(0);
    const spread = (m: Map<number, number>) => [...m].sort((a, b) => a[0] - b[0]).map(([h, n]) => `hand ${h}: ${n}`).join(", ");
    console.log(`MEASURED the schedule alone, seeds 1 to 500: one siren due in ${counts.get(1)} nights, two in ${counts.get(2)}, none in 0, three in 0; siren 1 due from ${spread(firstAt)}; siren 2 due from ${spread(secondAt)}`);
  });

  it("the same seed gives the same night, every time it is asked", () => {
    for (const seed of [1, 2, 3, 27, 1987, 500]) {
      expect(sirenHands(seed, phases)).toEqual(sirenHands(seed, phases));
      expect(carTicks(seed, HOUR, hz)).toEqual(carTicks(seed, HOUR, hz));
      expect(hornTicks(seed, HOUR, hz)).toEqual(hornTicks(seed, HOUR, hz));
      // A shorter night is the start of the longer one: what is due does not depend on how long is asked.
      expect(carTicks(seed, HOUR / 2, hz)).toEqual(carTicks(seed, HOUR, hz).filter((t) => t <= HOUR / 2));
    }
    // Two seeds do not share one night.
    expect(carTicks(2, HOUR, hz)).not.toEqual(carTicks(3, HOUR, hz));
  });

  it("seeds 1 to 500: a car every two to five minutes, a far horn every ten to twenty-five", () => {
    const gaps = (ticks: number[]) => ticks.map((t, i) => (t - (i ? ticks[i - 1] : 0)) / hz);
    let carLow = Infinity, carHigh = 0, hornLow = Infinity, hornHigh = 0;
    const carsIn30: number[] = [];
    const hornsIn30: number[] = [];
    for (const seed of SEEDS) {
      const cars = carTicks(seed, HOUR, hz);
      const horns = hornTicks(seed, HOUR, hz);
      for (const g of gaps(cars)) {
        expect(g, `seed ${seed}, a car's gap`).toBeGreaterThanOrEqual(STREET.car.gapSeconds[0]);
        expect(g, `seed ${seed}, a car's gap`).toBeLessThanOrEqual(STREET.car.gapSeconds[1]);
        carLow = Math.min(carLow, g);
        carHigh = Math.max(carHigh, g);
      }
      for (const g of gaps(horns)) {
        expect(g, `seed ${seed}, a horn's gap`).toBeGreaterThanOrEqual(STREET.horn.gapSeconds[0]);
        expect(g, `seed ${seed}, a horn's gap`).toBeLessThanOrEqual(STREET.horn.gapSeconds[1]);
        hornLow = Math.min(hornLow, g);
        hornHigh = Math.max(hornHigh, g);
      }
      carsIn30.push(cars.filter((t) => t <= HOUR / 2).length);
      hornsIn30.push(horns.filter((t) => t <= HOUR / 2).length);
    }
    // "Every few minutes": the numbers of street.ts say two to five. "Rarely": far less often than a car.
    expect(STREET.car.gapSeconds).toEqual([120, 300]);
    expect(STREET.horn.gapSeconds[0]).toBeGreaterThanOrEqual(STREET.car.gapSeconds[1]);
    const span = (v: number[]) => `${Math.min(...v)} to ${Math.max(...v)}`;
    console.log(`MEASURED seeds 1 to 500, an hour each: a car's gap ${carLow.toFixed(1)} to ${carHigh.toFixed(1)} s, a horn's gap ${hornLow.toFixed(1)} to ${hornHigh.toFixed(1)} s; in the first 30 minutes ${span(carsIn30)} cars and ${span(hornsIn30)} horns a night`);
  });
});

describe("the rows of a car and a horn", () => {
  const seed = 1987;
  const until = 30 * 60 * hz;
  const world = roomAlone(seed, until);
  const rows = streetRows(world);

  it("a car is played on each tick of the schedule, from the line's left end, and moved to its right end over its file", () => {
    const due = carTicks(seed, until - 1, hz);
    const plays = rows.filter((e) => e.id === SOUND.streetCar && e.action === "play");
    expect(due.length).toBeGreaterThan(0);
    expect(plays.map((e) => e.tick)).toEqual(due);
    const lasts = ticksOf(fileSeconds(SOUND.streetCar), hz);
    for (const p of plays) {
      expect(p.at).toEqual(streetPath.from);
      expect(p.key).toBe(SOUND.streetCar);
      // The plain level: no new level number.
      expect([p.gain, p.rate, p.kind, p.loop]).toEqual([1, 1, "sound", false]);
      if (p.tick + lasts > until) continue;
      const moves = rows.filter((e) => e.id === SOUND.streetCar && e.action === "set" && e.tick > p.tick && e.tick < p.tick + lasts);
      expect(moves.length).toBe(Math.ceil(lasts / STREET.moveEveryTicks) - 1);
      let x = p.at![0];
      for (const m of moves) {
        expect(m.key).toBe(p.key);
        expect([m.gain, m.rate, m.take]).toEqual([1, 1, p.take]);
        expect(m.at![0]).toBeGreaterThan(x);
        expect([m.at![1], m.at![2]]).toEqual([streetPath.from[1], streetPath.from[2]]);
        x = m.at![0];
      }
      // The last place written is one step short of the line's right end.
      expect(x).toBeLessThan(streetPath.to[0]);
      expect(streetPath.to[0] - x).toBeLessThan(((streetPath.to[0] - streetPath.from[0]) * STREET.moveEveryTicks) / lasts + 1e-9);
    }
    // The line runs from the seat's left (-x) to its right (+x): the list's "left to right".
    expect(streetPath.from[0]).toBeLessThan(0);
    expect(streetPath.to[0]).toBeGreaterThan(0);
    console.log(`MEASURED seed ${seed}, the room alone for 30 minutes: ${plays.length} cars at seconds ${plays.map((e) => (e.tick / hz).toFixed(1)).join(", ")}; takes ${plays.map((e) => e.take).join(", ")}; ${rows.length} street rows in all`);
  });

  it("a far horn is played on each tick of the schedule, at the outside wall, and is not moved", () => {
    const due = hornTicks(seed, until - 1, hz);
    const horns = rows.filter((e) => e.id === SOUND.streetHorn);
    expect(horns.map((e) => e.tick)).toEqual(due);
    for (const h of horns) expect([h.action, h.at, h.gain, h.rate, h.key]).toEqual(["play", streetAt, 1, 1, null]);
    console.log(`MEASURED seed ${seed}, the room alone for 30 minutes: ${horns.length} far horn(s) at seconds ${horns.map((e) => (e.tick / hz).toFixed(1)).join(", ") || "none"}`);
  });

  it("no siren's row is written where the talk has started none", () => {
    expect(rows.filter((e) => e.id === SOUND.streetSiren)).toEqual([]);
  });

  it("the room that writes every row and the room beside the sound system write the same street rows", () => {
    expect(streetRows(roomAlone(seed, 10 * 60 * hz, systemAlone))).toEqual(streetRows(roomAlone(seed, 10 * 60 * hz, system)));
  });

  it("the same seed writes the same rows, and the test switch writes none", () => {
    expect(streetRows(roomAlone(seed, 10 * 60 * hz))).toEqual(rows.filter((e) => e.tick < 10 * 60 * hz));
    expect(streetRows(roomAlone(seed, 10 * 60 * hz, system, streetOff))).toEqual([]);
  });
});
