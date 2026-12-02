// The move reader of src/hands and the car keys (src/hands/moves.ts, the keys past the line), on the REAL
// table with both hands still. Two faults MEASURED Dec 2, 2026 with the reader beside the made-up player in
// whole nights by name: seed 3, the stake named at tick 93060 was told again at 93175 (the table had laid
// the keys past the line for the game) and refused; seed 5, the keys won at tick 50722 lay in the middle, a
// man's ante woke them at 51170 and the stake was told again at 51247 and refused.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { handsBench } from "../src/hands/bench";

const commitTicks = Math.round(config.game.commitSeconds * config.clock.tickHz);
const view = (world: World, stage: string, keysHand: boolean) => void (world.game.view = { stage, keysHand } as unknown as World["game"]["view"]);

const table = () => {
  const bench = handsBench({ seed: 3, real: true });
  const world = bench.world;
  bench.tick();
  const keys = world.things.list.find((t) => t.kind === "keys")!;
  const home = [...keys.p] as [number, number, number];
  const told: number[] = [];
  const run = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      const w = bench.tick();
      if (w.hands.moves.some((m) => m.do === "stake_keys")) told.push(w.tick - 1);
    }
  };
  /** The table lays the keys in the middle (as it does for a stake the game was told by name), or back home. */
  const lay = (where: "middle" | "home") => {
    keys.p = where === "middle" ? [0.02, home[1], 0.05] : [...home];
    keys.v = [0, 0, 0];
    keys.asleep = true;
  };
  return { bench, world, keys, told, run, lay, port: bench.table.port };
};

describe("the move reader and the car keys", () => {
  it("the keys laid past the line while Sal's offer stands are stake_keys, once, after the commit wait", () => {
    const t = table();
    view(t.world, "keys_offer", true);
    t.run(commitTicks + 5);
    expect(t.told).toEqual([]);
    t.lay("middle");
    expect(t.port.keysOverLine!(t.world)).toBe(true);
    const from = t.world.tick;
    t.run(3 * commitTicks);
    expect(t.told.length).toBe(1);
    expect(t.told[0] - from).toBeGreaterThanOrEqual(commitTicks - 1);
    expect(t.told[0] - from).toBeLessThanOrEqual(commitTicks + 3);
  });

  it("the keys already staked in the game are not told: the game has the keys hand on and the offer is over", () => {
    const t = table();
    view(t.world, "deal", true);
    t.lay("middle");
    t.run(4 * commitTicks);
    expect(t.told).toEqual([]);
    // and not when the hand is over and the next one's ante is called with the keys still lying there
    view(t.world, "ante", false);
    t.run(4 * commitTicks);
    expect(t.told).toEqual([]);
  });

  it("keys that lie past the line and are nudged awake where they lie are the old stake, not told again", () => {
    const t = table();
    view(t.world, "keys_offer", true);
    t.lay("middle");
    t.run(2 * commitTicks);
    expect(t.told.length).toBe(1);
    view(t.world, "ante", false);
    for (let nudge = 0; nudge < 3; nudge++) {
      t.keys.asleep = false; // a stack pushed past them wakes them; they do not leave the middle
      expect(t.port.pastTheLine(t.world).keys).toBe(false);
      expect(t.port.keysOverLine!(t.world)).toBe(true);
      t.run(2 * commitTicks);
    }
    expect(t.told.length).toBe(1);
  });

  it("back on his side and laid past the line again, they are a new stake", () => {
    const t = table();
    view(t.world, "keys_offer", true);
    t.lay("middle");
    t.run(2 * commitTicks);
    t.lay("home");
    expect(t.port.keysOverLine!(t.world)).toBe(false);
    t.run(5);
    t.lay("middle");
    t.run(2 * commitTicks);
    expect(t.told.length).toBe(2);
  });
});
