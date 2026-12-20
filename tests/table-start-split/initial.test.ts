// B14307: a preset may set a player's opening pile without replacing the
// engine's config. The mouse must not have phantom bills to take at the keys.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import type { World } from "../../src/core/world";
import type { GameNumbers } from "../../src/game/numbers";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";

const shipped = config.game;
const split = (b: GameNumbers, startStacks: number, startRolls: number): GameNumbers => {
  const startTotalStacks = startStacks + b.rollStacks * startRolls;
  return { ...b, startStacks, startRolls, startTotalStacks, startDollars: startTotalStacks * b.stackValue };
};

function checkStart(w: World, stacks: number, rolls: number) {
  expect(w.tick).toBe(0);
  expect(potOf(w.things)).toHaveLength(0);
  for (const seat of ["You", "Sal", "Vince", "Donnie"] as const) {
    const pile = moneyOf(w.things, seat);
    const counts = ["stack", "roll"].map(kind => pile.filter(t => t.kind === kind).length);
    expect(counts, seat).toEqual(seat === "You" ? [stacks, rolls] : [shipped.startStacks, shipped.startRolls]);
    expect(worthOf(pile), seat).toBe(w.game.view!.seats[seat].stacks);
    expect(pile.every(t => t.where === "table" && t.heldBy === null)).toBe(true);
  }
}

it.each([
  [0, 0], [1, 0], [0, 1], [5, 3], [20, 0],
])("preset: %i loose stacks and %i rolls, one resolution for both the table and the game", (stacks, rolls) => {
  const made: GameNumbers[] = [];
  const set = makeSystems({ playerByHands: true, numbers: base => {
    const chosen = split(base, stacks, rolls);
    made.push(chosen);
    return chosen;
  } });
  expect(made).toHaveLength(0);
  const engine = createEngine({ seed: 3, systems: set.systems });
  checkStart(engine.world, stacks, rolls);
  expect(set.game.night()!.game.n).toBe(made[0]);
  engine.step(2);
  expect(made).toHaveLength(1);
});

it("the original zero-cash override leaves the keys but no player cash through the offer", () => {
  const { systems } = makeSystems({
    playerByHands: true, numbers: b => ({ ...b, startStacks: 0, startRolls: 0, startTotalStacks: 0 }),
  });
  const engine = createEngine({ systems, seed: 3 });
  const w = engine.world;
  for (let i = 0; i < 120 * config.clock.tickHz && w.game.pending?.what !== "stake_keys"; i++) engine.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "stake_keys" });
  expect(w.game.view!.seats.You.dollars).toBe(0);
  expect(w.things.list.some(t => t.kind === "keys" && t.where === "table")).toBe(true);
  expect(w.things.list.filter(t => t.owner === "You" && (t.kind === "stack" || t.kind === "roll")).map(t => t.id)).toEqual([]);
});

const custom = (startStacks: number) => ({
  ...config, game: { ...shipped, startStacks, startRolls: 0, startMoney: startStacks * shipped.stackValue },
});

it("without a numbers hook the actual night.first preset uses the engine's split, including the standard pile", () => {
  for (const c of [config, custom(4)]) {
    const { engine } = startNight({ preset: "night.first", seed: 3, mode: "capture", config: c });
    checkStart(engine.world, c.game.startStacks, c.game.startRolls);
  }
});

it("reinitializing resolves fresh numbers against each engine's own unmodified config", () => {
  const bases: number[] = [];
  const { systems } = makeSystems({ config: custom(8), numbers: base => {
    bases.push(base.startStacks);
    return split(base, base.startStacks - bases.length, 0);
  } });
  const shared = custom(4);
  for (const [c, expected] of [[shared, 3], [shared, 2], [custom(3), 0]] as const) {
    const snapshot = structuredClone(c.game);
    const engine = createEngine({ seed: 3, systems, config: c });
    checkStart(engine.world, expected, 0);
    expect(engine.ctx.config).toBe(c);
    expect(c.game).toEqual(snapshot);
  }
  expect(bases).toEqual([4, 4, 3]);
});
