// A thing the shop says is USED UP leaves the hand that holds it (the lead's B4033 (4); the shop's one line
// of Dec 8, 2026, 3:08 PM MT). The word: `world.shop.usedUp`, a list of thing ids, absent or empty on every
// tick but one: the step on which the shop first says `world.shop.rocket` and names the rocket's order in
// `world.shop.gone`. What the table does with it (src/scenes/table/bought.ts, `stepBought`): a thing whose
// id is in `usedUp` is treated as one a `made` row came out of: let go from the hand and set away.
//
// STATED by the shop before this (his tests/shop.rocketseam.test.ts, night.later seed 1987): a launched
// rocket held in the right hand stayed in it on 180 of 180 flight ticks, because a thing in a hand is never
// taken out of it by `gone` alone. The shop's slice is written here by hand, as in tests/table.made.test.ts;
// the word is on no branch of the shop's yet.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing } from "../src/core/world";
import { TABLE, kindOf, makeThing, system } from "../src/scenes/table";

const clock = clockNumbers();
type Word = { usedUp?: readonly string[] };

/** A night at the table whose shop is written by hand. What is written in `gone` and `usedUp` lasts one tick. */
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      world.shop.gone = [];
      world.shop.made = [];
      delete (world.shop as Word).usedUp;
    }
  };
  /** A bought thing as the things' step leaves one a hand holds: over the table, in that hand. */
  const held = (id: string, kind: string, hand: "left" | "right", x: number): Thing => {
    const t = makeThing(world.things, kind, [x, TABLE.feltY + kindOf(kind).size[1] / 2, 0.1], { id, owner: "You", data: { bought: id, item: kind } });
    step(10);
    t.heldBy = hand;
    t.where = "hand";
    t.p = [x, TABLE.feltY + 0.25, 0.35];
    return t;
  };
  return { world, step, held };
};

describe("a thing the shop says is used up (world.shop.usedUp)", () => {
  it("a rocket in the right hand named in `gone` and in `usedUp` on one tick is let go and away after that step; a glass in the left hand named in `gone` alone stays in the hand", () => {
    const n = night();
    n.step(3);
    const rocket = n.held("bought.1", "bottle_rocket", "right", 0.15);
    const glass = n.held("bought.2", "glass", "left", -0.2);
    n.world.shop.gone = ["bought.1", "bought.2"];
    (n.world.shop as Word).usedUp = ["bought.1"];
    n.step(1);
    expect(glass.where, "the glass").toBe("hand");
    expect(glass.heldBy, "the glass").toBe("left");
    expect(rocket.where, "the rocket").toBe("away");
    expect(rocket.heldBy, "the rocket").toBe(null);
    // It stays away on the ticks after, when the word is absent again.
    n.step(30);
    expect(rocket.where).toBe("away");
    expect(rocket.heldBy).toBe(null);
  });

  it("the word alone takes nothing: a rocket in the hand named in `usedUp` and not in `gone` stays in the hand; a word that is no list, or names no thing of the world, changes nothing", () => {
    const n = night();
    n.step(3);
    const rocket = n.held("bought.1", "bottle_rocket", "right", 0.15);
    (n.world.shop as Word).usedUp = ["bought.1"];
    n.step(1);
    expect(rocket.where).toBe("hand");
    expect(rocket.heldBy).toBe("right");
    (n.world.shop as unknown as { usedUp: unknown }).usedUp = "bought.1";
    n.world.shop.gone = ["bought.1"];
    n.step(1);
    expect(rocket.where).toBe("hand");
    expect(rocket.heldBy).toBe("right");
    (n.world.shop as Word).usedUp = ["bought.7"];
    n.world.shop.gone = ["bought.1"];
    n.step(1);
    expect(rocket.where).toBe("hand");
    expect(rocket.heldBy).toBe("right");
  });
});
