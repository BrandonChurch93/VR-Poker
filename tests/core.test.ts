// The seeded random and the tick clock (kit/05-ARCHITECTURE.md, Determinism).
import { describe, expect, it } from "vitest";
import { createRandom, valueAt } from "../src/core/random";
import { TickClock, clockRuleProblems, faceStep, puppetStep, tickOfFrame } from "../src/core/tick";
import { clockNumbers } from "../src/core/config";

describe("seeded random", () => {
  it("gives the same numbers for the same seed and stream", () => {
    const a = createRandom(1987).stream("cards");
    const b = createRandom(1987).stream("cards");
    expect(Array.from({ length: 50 }, () => a.next())).toEqual(Array.from({ length: 50 }, () => b.next()));
  });
  it("keeps streams apart: a draw in one does not shift another", () => {
    const one = createRandom(1987);
    const two = createRandom(1987);
    for (let i = 0; i < 100; i++) one.stream("smoke").next();
    expect(one.stream("cards").next()).toBe(two.stream("cards").next());
    expect(createRandom(1987).stream("cards").next()).not.toBe(createRandom(1987).stream("smoke").next());
    expect(createRandom(1987).stream("cards").next()).not.toBe(createRandom(1988).stream("cards").next());
  });
  it("is the exact sequence written here, on every machine", () => {
    const s = createRandom(1987).stream("cards");
    const got = [s.next(), s.next(), s.next()].map((v) => Math.round(v * 4294967296));
    expect(got).toMatchInlineSnapshot(`
      [
        166951566,
        1648054285,
        2529574219,
      ]
    `);
  });
  it("saves and loads its state", () => {
    const s = createRandom(7).stream("x");
    s.next();
    const state = s.save();
    const after = [s.next(), s.next()];
    s.load(state);
    expect([s.next(), s.next()]).toEqual(after);
  });
  it("stays inside its range and spreads evenly enough", () => {
    const s = createRandom(3).stream("spread");
    const counts = new Array(10).fill(0);
    for (let i = 0; i < 20000; i++) {
      const v = s.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      counts[Math.floor(v * 10)]++;
    }
    for (const c of counts) expect(Math.abs(c - 2000)).toBeLessThan(200);
  });
  it("valueAt depends only on what it is given", () => {
    expect(valueAt(1987, 4, 120)).toBe(valueAt(1987, 4, 120));
    expect(valueAt(1987, 4, 120)).not.toBe(valueAt(1987, 4, 121));
  });
});

describe("tick clock", () => {
  const c = clockNumbers();
  it("the config's clock keeps the rule", () => {
    expect(clockRuleProblems(c)).toEqual([]);
  });
  it("puts every pose change on a whole drawn frame", () => {
    for (let frame = 0; frame < 120; frame++) {
      const tick = tickOfFrame(c, frame);
      expect(Number.isInteger(tick)).toBe(true);
      const previous = tickOfFrame(c, frame - 1);
      if (frame > 0 && puppetStep(c, tick) !== puppetStep(c, previous)) expect(puppetStep(c, tick - 1)).toBe(puppetStep(c, previous));
      if (frame > 0 && faceStep(c, tick) !== faceStep(c, previous)) expect(faceStep(c, tick - 1)).toBe(faceStep(c, previous));
    }
  });
  it("live play steps at most maxCatchUpTicks for one drawn frame and never owes the rest", () => {
    const clock = new TickClock(c);
    expect(clock.owed(1000 / c.tickHz)).toBe(1);
    expect(clock.owed(5000)).toBe(c.maxCatchUpTicks);
    expect(clock.owed(0)).toBe(0);
    let ticks = 0;
    for (let i = 0; i < 90; i++) ticks += clock.owed(1000 / 90);
    expect(ticks).toBe(c.tickHz);
  });
});
