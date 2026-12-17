// B10014 / B10034. Sal's own break of his roll for the keys' match: his own predicate under the table's real
// game -> table dispatch, with the ordinary call of the same stacks beside it. Constructed table states (the lead's
// tests/table.keysbreak.test.ts has the table's side; this has what Sal's registration says to it).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../src/core/world";
import { registerSalOwnRoll, salOwnCallTakes, salOwnKeysFiveTakes, salOwnKeysFourTakes } from "../src/scenes/sal/built/ownroll";
import { showsSystem, system } from "../src/scenes/table";
import { registerOwnBreak, type OwnBreakShape } from "../src/scenes/table/handsteps";
import { pileSpots } from "../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";

const game = config.game;
const worth = game.rollValue / game.stackValue;
const four = game.keysMatchStacks - game.anteStacks;
const five = game.keysMatchStacks;

type Who = "sal" | "nobody" | "none";

/** One roll of his and no loose stacks; the game says a keys' match or an ordinary call of `stacks`; `who` is registered for his "call". */
function send(stacks: number, keys: boolean, who: Who, after: number) {
  const world = emptyWorld(config, config.seed);
  const ctx = { config, clock: clockNumbers(config), random: createRandom(config.seed) };
  system.init(world, ctx);
  const things = world.things;
  for (let i = 0; i < 30; i++) {
    world.tick = i;
    system.step(world, stillInputs(i, config), i, ctx);
  }
  const roll = moneyOf(things, "Sal").find((t) => t.kind === "roll")!;
  for (const t of moneyOf(things, "Sal")) if (t !== roll) {
    t.where = "away";
    t.owner = null;
    t.data.spot = "gone";
  }
  const common = { tick: world.tick, hand: 1, stacks, dollars: stacks * game.stackValue };
  world.game.happenings = [keys
    ? { ...common, kind: "keys_matched", man: "Sal" }
    : { ...common, kind: "move", seat: "Sal", move: "call", round: "before_draw", lastRaiseAllowed: false,
        allIn: false, raisedWhose: null, foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null }];
  const seen: OwnBreakShape[] = [];
  const off = who === "sal" ? registerSalOwnRoll() : who === "nobody" ? registerOwnBreak("Sal", "call", (shape) => {
    seen.push({ ...shape });
    return false;
  }) : () => undefined;
  try {
    showsSystem.step(world, stillInputs(world.tick, config), world.tick, ctx);
    const stamp = roll.data.mvOwn;
    const sent = world.tick + 1;
    world.tick = sent;
    system.step(world, stillInputs(sent, config), sent, ctx);
    const paths = [roll, ...potOf(things), ...moneyOf(things, "Sal")].map((t) => ({ id: t.id, ...t.data }));
    const kinds = [...potOf(things), ...moneyOf(things, "Sal")].map((t) => `${t.id}:${String(t.data.mvKind)}`);
    // The table's own steps after it, nobody holding: where every piece of his and of the pot is drawn to lie
    // (the table lays by its dice; the same places say the same dice were read).
    world.game.happenings = [];
    for (let i = 1; i <= after; i++) {
      world.tick = sent + i;
      system.step(world, stillInputs(sent + i, config), sent + i, ctx);
    }
    const lies = [...potOf(things), ...moneyOf(things, "Sal")].map((t) => ({ id: t.id, where: t.where, p: [...t.p], q: [...t.q] }));
    return { sent, stamp, paths, kinds, lies, pot: worthOf(potOf(things)), his: worthOf(moneyOf(things, "Sal")), seen };
  } finally {
    off();
  }
}

describe("Sal's own break for the keys: what his registration says", () => {
  const rollAt: Vec3 = [-0.155, 0.767, -0.34];
  const sp = pileSpots("Sal");
  const on = (i: number, up: number, dx = 0): Vec3 => [sp[i]!.at[0] + dx, 0.743 + up * 0.006, sp[i]!.at[1]];

  it("takes the four only with the table's word that it is the keys' match", () => {
    const shape: OwnBreakShape = { stacks: four, worth, loose: 0, lying: 0, lyingAt: [], rollAt };
    expect(salOwnKeysFourTakes(shape)).toBe(false);
    expect(salOwnCallTakes(shape)).toBe(false);
    expect(salOwnKeysFourTakes({ ...shape, forKeys: true })).toBe(true);
    expect(salOwnCallTakes({ ...shape, forKeys: true })).toBe(true);
    // Not his match of four: one of his lying, or one loose on a way.
    expect(salOwnCallTakes({ ...shape, forKeys: true, lying: 1, loose: 1, lyingAt: [on(0, 0)] })).toBe(false);
    expect(salOwnCallTakes({ ...shape, forKeys: true, loose: 1 })).toBe(false);
  });

  it("takes the five only with the table's word, his four lying two on each of his first two piles", () => {
    const lyingAt = [on(0, 0), on(1, 0), on(0, 1), on(1, 1)];
    const shape: OwnBreakShape = { stacks: five, worth, loose: 4, lying: 4, lyingAt, rollAt };
    expect(salOwnKeysFiveTakes(shape)).toBe(false);
    expect(salOwnCallTakes(shape)).toBe(false);
    expect(salOwnKeysFiveTakes({ ...shape, forKeys: true })).toBe(true);
    expect(salOwnCallTakes({ ...shape, forKeys: true })).toBe(true);
    // Not as said: three on one pile, one of them off its pile's place, one of his not lying, a third pile.
    expect(salOwnCallTakes({ ...shape, forKeys: true, lyingAt: [on(0, 0), on(0, 1), on(0, 2), on(1, 0)] })).toBe(false);
    expect(salOwnCallTakes({ ...shape, forKeys: true, lyingAt: [on(0, 0), on(1, 0), on(0, 1), on(1, 1, 0.02)] })).toBe(false);
    expect(salOwnCallTakes({ ...shape, forKeys: true, loose: 5 })).toBe(false);
    if (sp[2]) expect(salOwnCallTakes({ ...shape, forKeys: true, lyingAt: [on(0, 0), on(1, 0), on(0, 1), on(2, 0)] })).toBe(false);
  });

  it("under the table's dispatch: the keys' match of four is stamped his own break, with his change out of it", () => {
    const keys = send(four, true, "sal", 0);
    expect(keys.stamp).toBe(keys.sent);
    expect(keys.pot).toBe(four);
    expect(keys.his).toBe(worth - four);
    expect(keys.kinds.some((k) => k.endsWith(":change_out"))).toBe(true);
  });

  for (const stacks of [four, five]) {
    it(`the ordinary call of ${stacks} with his registration: no stamp, the paths and the places of nobody's`, () => {
      const his = send(stacks, false, "sal", 90);
      const nobody = send(stacks, false, "nobody", 90);
      const none = send(stacks, false, "none", 90);
      expect(nobody.seen).toHaveLength(1);
      expect(nobody.seen[0]!.forKeys).toBeUndefined();
      expect(his.stamp).toBeUndefined();
      expect(his.paths.every((d) => (d as { mvOwn?: unknown }).mvOwn === undefined)).toBe(true);
      expect(his.kinds.some((k) => k.endsWith(":change_out") || k.endsWith(":roll_in"))).toBe(false);
      expect(his.paths).toStrictEqual(nobody.paths);
      expect(his.paths).toStrictEqual(none.paths);
      expect(his.lies).toStrictEqual(nobody.lies);
      expect(his.lies).toStrictEqual(none.lies);
      expect(his.pot).toBe(stacks);
      expect(his.his).toBe(worth - stacks);
    });
  }
});
