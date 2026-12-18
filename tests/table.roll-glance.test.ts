// A palm can brush the roll on the way to the lighter. Keep the table solver
// and the real move reader, but no dealer to remove a push or mask a repeat.
import { describe, expect, it } from "vitest";
import { stillInputs, type Pose, type Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { movesSystem } from "../src/hands/moves";
import { tablePort } from "../src/hands/table-port";
import { HAND, LINE, TABLE, gripPointOf, makeThing, pushWith, radiusOf, stepFreeThings, tipped } from "../src/scenes/table";

const y = TABLE.feltY + 0.027;
const here = (x: number, z: number): Vec3 => [x, y, z];
const bench = (x = 0, z = 0.24) => {
  const { world, engine, config } = handsBench({ seed: 7, real: true });
  const { clock } = engine.ctx;
  world.ui.screen = "seated";
  const things = world.things;
  things.list.length = 0;
  const roll = makeThing(things, "roll", here(x, z), { owner: "You", data: { spot: "pile", pile: -1 } });
  const reader = movesSystem(tablePort);
  reader.init(world, engine.ctx);
  const wait = Math.round(config.game.commitSeconds * clock.tickHz);
  const moves: { at: number; move: unknown }[] = [];
  const pending: number[] = [];
  const past: number[] = [];
  let nearest = Infinity;
  const step = () => {
    const tick = world.tick;
    stepFreeThings(things, clock, tick);
    reader.step(world, stillInputs(tick, config), tick, engine.ctx);
    nearest = Math.min(nearest, Math.hypot(roll.p[0], roll.p[2]));
    if (tablePort.pastTheLine(world).money.length) past.push(tick);
    if (world.hands.reading.some(r => r.input.do === "push_stacks")) pending.push(tick);
    for (const move of world.hands.moves) moves.push({ at: tick, move });
    world.tick++;
  };
  const push = (was: Vec3, now: Vec3, holds: string | null = null) => pushWith(things, was, now, holds, clock.tickHz);
  const settle = () => {
    for (let i = 0; i < 3 * wait; ++i) step();
    expect(roll.asleep).toBe(true);
    expect(roll.where).toBe("table");
    return nearest;
  };
  return { roll, push, step, settle, moves, pending, past, wait, hz: clock.tickHz, game: config.game };
};

describe("the empty hand and the edge of the player's roll", () => {
  it("brushes the roll on the low reach without tipping it or starting an ante", () => {
    // B11883, the five resolved controller wrist poses starting at t4453.
    // No trigger and no shop state in this reproduction of the contact.
    const wrists: Pose[] = [
      { p: [-0.18, 0.7902209, 0.42], q: [0, 0, 0, 1] },
      { p: [-0.1632833, 0.7892469, 0.4090492], q: [0.0036684, -0.0127081, 0.0009549, 0.9999121] },
      { p: [-0.1465665, 0.7909292, 0.3980983], q: [0.0073362, -0.0254139, 0.0019096, 0.9996483] },
      { p: [-0.1298498, 0.8013938, 0.3871475], q: [0.0110027, -0.0381153, 0.002864, 0.9992087] },
      { p: [-0.1131331, 0.8118583, 0.3761966], q: [0.0146672, -0.0508099, 0.0038179, 0.9985933] },
    ];
    const b = bench(-0.165, 0.292);
    const path = wrists.map(gripPointOf);
    let touches = 0;
    for (let i = 1; i < path.length; ++i) {
      if (b.push(path[i - 1], path[i]).includes(b.roll.id)) ++touches;
      b.step();
      expect(tipped(b.roll)).toBe(false);
    }
    expect(touches).toBeGreaterThan(0);
    expect(b.settle()).toBeGreaterThan(LINE.radius);
    expect(b.roll.p[2]).toBeLessThan(0.292);
    expect(b.past).toEqual([]);
    expect(b.pending).toEqual([]);
    expect(b.moves).toEqual([]);
  });

  it("pushes a whole roll past the line, counts only settled time, and commits exactly once", () => {
    const b = bench();
    const at = (i: number) => here(0, 0.295 - i * 0.01);
    for (let i = 1; i <= 13; ++i) {
      expect(b.push(at(i - 1), at(i))).toEqual([b.roll.id]);
      b.step();
    }
    expect(b.roll.p[2]).toBeLessThan(LINE.radius);
    expect(b.roll.asleep).toBe(false);
    expect(b.pending).toEqual([]);
    b.settle();
    expect(b.past.length).toBeGreaterThan(2 * b.wait);
    expect(b.pending).toEqual(Array.from({ length: b.wait }, (_, i) => b.past[0] + i));
    expect(b.moves).toEqual([{ at: b.past[0] + b.wait, move: { do: "push_stacks", stacks: b.game.rollValue / b.game.stackValue } }]);
  });

  it("preserves the roll's sideways speed, not the hand's, inside the speed limit", () => {
    const b = bench();
    b.roll.v[0] = -0.23;
    b.push(here(-0.014, 0.29), here(0, 0.28));
    expect(b.roll.v[0]).toBeCloseTo(-0.23, 10);
    expect(b.roll.v[2]).toBeCloseTo(-0.01 * b.hz, 10);
    expect(tipped(b.roll)).toBe(false);
  });

  it("eases a new contact, including a jump onto a moving roll", () => {
    const b = bench();
    b.roll.v[0] = 0.99;
    const overlap = 0.025;
    b.push(here(0, 0.48), here(0, 0.24 + HAND.pushRadiusM + radiusOf(b.roll) - overlap));
    expect(b.roll.v[2]).toBeCloseTo(-overlap * b.hz / HAND.easeTicks, 10);
    expect(b.roll.v[0]).toBeGreaterThan(0);
    expect(Math.hypot(...b.roll.v)).toBeLessThanOrEqual(HAND.easeMostSpeed + 1e-10);
    expect(tipped(b.roll)).toBe(false);
  });

  it("does not move cash with a still, retreating or occupied hand", () => {
    const b = bench();
    const a = here(0, 0.29), c = here(0, 0.28);
    expect(b.push(a, a)).toEqual([]);
    expect(b.push(c, a)).toEqual([]);
    expect(b.push(a, c, "lighter")).toEqual([]);
    expect(b.roll.v).toEqual([0, 0, 0]);
    expect(b.roll.asleep).toBe(true);
  });
});
