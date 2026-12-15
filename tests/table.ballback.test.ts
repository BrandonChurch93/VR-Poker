// A BOUGHT THING THE SHOP GIVES BACK COMES BACK INTO THE WORLD (the shop's builder's ask of Dec 15, 2026, 1:17 and
// 1:55 PM MT; src/scenes/table/bought.ts, `stepBought`). The word: `world.shop.back`, a list of
// `{ id, p, v }`, absent on every tick but one, read as `world.shop.usedUp` is. What the table does with it: a
// named thing that is bought and away is in the air at `p` with the speed `v`, no spin, awake, in no hand, the
// player's, and goes on by the things' own step from that tick. A row whose thing is not away, or whose place
// or speed is no three finite numbers, is not read. The shop's slice is written here by hand, as in
// tests/table.usedup.test.ts; the shop's own half is his tests/shop.ballback.test.ts.
// The rows read ticks only (kit/05-ARCHITECTURE.md).
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3 } from "../src/core/world";
import { TABLE, kindOf, makeThing, system } from "../src/scenes/table";

const clock = clockNumbers();
type Word = { usedUp?: readonly string[]; back?: readonly unknown[] };

/** A night at the table whose shop is written by hand. What is written in `usedUp` and `back` lasts one tick. */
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
      delete (world.shop as Word).back;
    }
  };
  /** A bought thing lying on the felt. */
  const bought = (id: string, kind: string, x: number, z: number): Thing => {
    const t = makeThing(world.things, kind, [x, TABLE.feltY + kindOf(kind).size[1] / 2, z], { id, owner: "You", data: { bought: id, item: kind } });
    step(10);
    return t;
  };
  /** The shop takes it: named in `usedUp`, away after that step. */
  const taken = (t: Thing) => {
    (world.shop as Word).usedUp = [t.id];
    step(1);
    expect(t.where, `${t.id} named in usedUp`).toBe("away");
  };
  return { world, step, bought, taken };
};

const P: Vec3 = [0.3, TABLE.feltY + 0.3, 0.05];
const V: Vec3 = [-1.2, 0.6, 0.4];

describe("a bought thing the shop gives back (world.shop.back)", () => {
  it("a ball that is away, named with a place and a speed, is in the air there on that step, going that way, with no spin, awake, in no hand, the player's; it flies on and comes to lie on the table", () => {
    const n = night();
    n.step(3);
    const ball = n.bought("bought.3", "ball", 0.1, 0.1);
    n.taken(ball);
    n.step(40);
    expect(ball.where, "away while no word names it").toBe("away");
    ball.owner = null;
    (n.world.shop as Word).back = [{ id: "bought.3", p: P, v: V }];
    n.step(1);
    const h = 1 / clock.tickHz;
    expect(ball.where).toBe("air");
    expect(ball.heldBy).toBe(null);
    expect(ball.owner).toBe("You");
    expect(ball.asleep === true, "awake").toBe(false);
    expect(ball.w).toEqual([0, 0, 0]);
    // One step of the things' own on from the place named: along the table as the speed says, to a millimetre.
    expect(Math.abs(ball.p[0] - (P[0] + V[0] * h)) * 1000).toBeLessThan(1);
    expect(Math.abs(ball.p[2] - (P[2] + V[2] * h)) * 1000).toBeLessThan(1);
    // Up as the speed says less the tick's fall (MEASURED 2.04 mm under the straight line).
    expect((P[1] + V[1] * h - ball.p[1]) * 1000).toBeGreaterThan(0);
    expect((P[1] + V[1] * h - ball.p[1]) * 1000).toBeLessThan(3);
    expect(ball.v[0]).toBeLessThan(0);
    expect(ball.v[2]).toBeGreaterThan(0);
    // The list is not the caller's: the row's own numbers are not the thing's.
    expect(ball.p).not.toBe(P);
    expect(ball.v).not.toBe(V);
    // The word is absent again: it flies on by the things' step and is never away again.
    let landed = -1;
    for (let i = 0; i < 600 && landed < 0; i++) {
      n.step(1);
      expect(ball.where).not.toBe("away");
      if (ball.where !== "air") landed = i;
    }
    expect(landed, "the ticks to its landing").toBeGreaterThan(5);
    expect(Number.isFinite(ball.p[0]) && Number.isFinite(ball.p[1]) && Number.isFinite(ball.p[2])).toBe(true);
  });

  it("a row is not read when its thing is not away, is not bought, is unknown, or its place or speed is no three finite numbers; a word that is no list changes nothing", () => {
    const n = night();
    n.step(3);
    const lying = n.bought("bought.1", "ball", 0.1, 0.1);
    const gone = n.bought("bought.2", "ball", -0.1, 0.1);
    // A die of the table's own: not bought.
    const die = makeThing(n.world.things, "die", [0, TABLE.feltY + kindOf("die").size[1] / 2, 0.2], { id: "dice.own", owner: "You", data: {} });
    n.step(10);
    n.taken(gone);
    die.where = "away";
    const lyingAt = [...lying.p];
    for (const word of [
      [{ id: "bought.1", p: P, v: V }],
      [{ id: "bought.2", p: [0.3, Number.NaN, 0], v: V }],
      [{ id: "bought.2", p: P, v: [0, Number.POSITIVE_INFINITY, 0] }],
      [{ id: "bought.2", p: [0.3, 0.9], v: V }],
      [{ id: "bought.2", p: P }],
      [{ id: die.id, p: P, v: V }],
      [{ id: "bought.99", p: P, v: V }],
      [null, 7, "bought.2"],
      "bought.2",
    ] as unknown[]) {
      (n.world.shop as Word).back = word as readonly unknown[];
      n.step(1);
      expect(gone.where, JSON.stringify(word)).toBe("away");
      expect(die.where, JSON.stringify(word)).toBe("away");
      expect(lying.where, JSON.stringify(word)).toBe("table");
      expect(lying.p, JSON.stringify(word)).toEqual(lyingAt);
    }
    // And the row that is good is read on the tick after those.
    (n.world.shop as Word).back = [{ id: "bought.2", p: P, v: V }];
    n.step(1);
    expect(gone.where).toBe("air");
  });
});
