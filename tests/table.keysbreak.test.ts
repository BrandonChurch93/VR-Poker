// B10034. Constructed table states, real game->table dispatch. Matching the last
// hand is recorded as "call" too. Neither the pile nor the sum tells them apart.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs } from "../src/core/world";
import { showsSystem, system } from "../src/scenes/table";
import { registerOwnBreak, type OwnBreakShape } from "../src/scenes/table/handsteps";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";

const game = config.game;
const worth = game.rollValue / game.stackValue;
const amounts = [game.keysMatchStacks - game.anteStacks, game.keysMatchStacks];

function send(stacks: number, keys: boolean, allow: boolean) {
  const world = emptyWorld(config, config.seed);
  const ctx = { config, clock: clockNumbers(config), random: createRandom(config.seed) };
  system.init(world, ctx);
  const things = world.things;
  for (let i = 0; i < 30; i++) {
    world.tick = i;
    system.step(world, stillInputs(i, config), i, ctx);
  }
  // One roll, no loose stacks. No special hand, seed or tick in the predicate.
  const roll = moneyOf(things, "Sal").find(t => t.kind === "roll")!;
  for (const t of moneyOf(things, "Sal")) if (t !== roll) {
    t.where = "away";
    t.owner = null;
    t.data.spot = "gone";
  }
  const rollAt = [...roll.p];
  const common = { tick: world.tick, hand: 1, stacks, dollars: stacks * game.stackValue };
  world.game.happenings = [keys
    ? { ...common, kind: "keys_matched", man: "Sal" }
    : { ...common, kind: "move", seat: "Sal", move: "call", round: "before_draw", lastRaiseAllowed: false,
        allIn: false, raisedWhose: null, foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null }];
  const seen: OwnBreakShape[] = [];
  const off = registerOwnBreak("Sal", "call", shape => {
    seen.push({ ...shape });
    return allow && shape.forKeys === true;
  });
  try {
    // Read the stamp before the no-giver fallback. The following table tick
    // must not pay the early event twice, even when nobody takes the move.
    showsSystem.step(world, stillInputs(world.tick, config), world.tick, ctx);
    const stamp = roll.data.mvOwn;
    const ids = potOf(things).map(t => t.id);
    const paths = [roll, ...potOf(things), ...moneyOf(things, "Sal")].map(t => ({ ...t.data }));
    const sent = world.tick + 1;
    world.tick = sent;
    system.step(world, stillInputs(sent, config), sent, ctx);
    expect(potOf(things).map(t => t.id)).toEqual(ids);
    expect(worthOf(potOf(things))).toBe(stacks);
    expect(worthOf(moneyOf(things, "Sal"))).toBe(worth - stacks);
    expect(seen).toHaveLength(1);
    return { shape: seen[0]!, rollAt, sent, stamp, ids, paths };
  } finally {
    off();
  }
}

describe("Sal breaking a roll for the keys versus an ordinary call", () => {
  for (const stacks of amounts) {
    it(`flags only the keys match for ${stacks} stacks, including when the predicate declines`, () => {
      const keys = send(stacks, true, true);
      const no = send(stacks, true, false);
      const call = send(stacks, false, true);
      const ordinary = { stacks, worth, loose: 0, lying: 0, lyingAt: [], rollAt: call.rollAt };
      expect(call.shape).toStrictEqual(ordinary);
      expect(call.stamp).toBeUndefined();
      expect(keys.shape).toStrictEqual({ ...ordinary, forKeys: true });
      expect(no.shape).toStrictEqual(keys.shape);
      expect(keys.stamp).toBe(keys.sent);
      expect(no.stamp).toBeUndefined();
      expect(no.ids).toEqual(call.ids);
      expect(no.paths).toStrictEqual(call.paths);
    });
  }
});
