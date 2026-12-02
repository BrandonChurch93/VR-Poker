// The made-up player of src/core/standins/moves.ts and world.hands.reading (the hand-over's tidy, Dec 2,
// 2026): with autoplay off the list is the real reader's, and he leaves it alone; what he wrote himself he
// takes back when autoplay goes off.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs } from "../src/core/world";

const night = (seed: number, autoplay: boolean) => {
  const set = makeSystems();
  const engine = createEngine({ seed, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay });
  const madeUp = set.systems.find((s) => s.name === "moves.madeUpPlayer");
  if (!madeUp?.step) throw new Error("the made-up player is not in the list");
  const stepHim = () => madeUp.step!(engine.world, stillInputs(engine.world.tick, config), engine.world.tick, engine.ctx);
  return { engine, stepHim };
};
const marker = { sinceTick: 1, commitTick: 2, input: { do: "knock" } as const };

describe("the made-up player and world.hands.reading", () => {
  it("with autoplay off he leaves alone a reading he did not write", () => {
    const { engine, stepHim } = night(2, false);
    engine.step(600);
    const list = [marker];
    engine.world.hands.reading = list;
    stepHim();
    expect(engine.world.hands.reading).toBe(list);
    expect(engine.world.hands.reading).toEqual([marker]);
  });

  it("he takes back what he wrote himself when autoplay goes off, and nothing after that", () => {
    const { engine, stepHim } = night(2, true);
    let ticks = 0;
    while (engine.world.hands.reading.length === 0 && ticks < 20000) {
      engine.step(1);
      ticks++;
    }
    expect(engine.world.hands.reading.length).toBe(1);
    engine.world.hands.autoplay = false;
    stepHim();
    expect(engine.world.hands.reading).toEqual([]);
    const list = [marker];
    engine.world.hands.reading = list;
    stepHim();
    expect(engine.world.hands.reading).toBe(list);
  });
});
