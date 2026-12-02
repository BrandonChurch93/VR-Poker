// handsSystem does no work for a hand on a tick in which nothing of it has changed: an empty, free hand
// given exactly what its last whole step was given. Checked here tick for tick against the same run with
// the skip turned off: world.hands (the clay hands, the watch, the reader's memory, all of it) is the same.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { playerHands } from "../src/hands/player-script";

const LONG = 120_000;
const run = (seed: number, skipStill: boolean, played: boolean, ticks: number) => {
  let skips = 0;
  const bench = handsBench({ seed, game: true, real: true, hands: { skipStill, onSkip: () => skips++ } });
  bench.engine.setSource(played ? playerHands(config, bench.table.port, bench.engine.ctx.random) : { name: "still", at: (tick) => stillInputs(tick, config) });
  const hands: string[] = [];
  const things: string[] = [];
  let ended = -1;
  for (let t = 0; t < ticks && ended < 0; t++) {
    const world = bench.tick();
    hands.push(JSON.stringify(world.hands));
    things.push(JSON.stringify(world.things.list.map((thing) => [thing.id, thing.p, thing.heldBy])));
    if (world.game.happenings.some((e) => e.kind === "hand_ended")) ended = world.tick - 1;
  }
  return { hands, things, ended, skips: () => skips };
};

describe("a hand that has not changed is not stepped", () => {
  it("hands at rest: after the first two ticks both hands are skipped on every tick, and world.hands is the same tick for tick", () => {
    const off = run(2, false, false, 1200);
    const on = run(2, true, false, 1200);
    expect(off.skips()).toBe(0);
    expect(on.skips()).toBe(2 * (1200 - 2));
    expect(on.hands).toEqual(off.hands);
    expect(on.things).toEqual(off.things);
  }, LONG);

  it("a whole hand by scripted hands on the real table: the same hands and the same things at every tick with the skip and without", () => {
    const off = run(2, false, true, 60 * 300);
    const on = run(2, true, true, 60 * 300);
    expect(on.ended).toBeGreaterThan(0);
    expect(on.ended).toBe(off.ended);
    expect(on.skips()).toBeGreaterThan(0);
    expect(on.hands).toEqual(off.hands);
    expect(on.things).toEqual(off.things);
  }, LONG);
});
