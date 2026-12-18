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
import { realTablePort } from "../src/hands/table-port";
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

describe("a bought thing a man takes and keeps (world.shop.taken; the shop's ask of Dec 15, 2026, 10:38 PM MT, the lead's B8161)", () => {
  it("named in `taken` for one tick, a camera in the right hand is let go and away, and so is a can that lies on the felt; a glass in the left hand not named stays; `back` brings the camera back into the air", () => {
    const n = night();
    n.step(3);
    const camera = n.held("bought.1", "camera", "right", 0.15);
    const glass = n.held("bought.2", "glass", "left", -0.2);
    const can = makeThing(n.world.things, "tonic", [0.05, TABLE.feltY + kindOf("tonic").size[1] / 2, 0.2], { id: "bought.3", owner: "You", data: { bought: "bought.3", item: "tonic" } });
    n.step(5);
    (n.world.shop as { taken?: readonly string[] }).taken = ["bought.1", "bought.3", "no such thing"];
    n.step(1);
    delete (n.world.shop as { taken?: readonly string[] }).taken;
    expect([camera.where, camera.heldBy], "the camera").toEqual(["away", null]);
    expect(can.where, "the can").toBe("away");
    expect([glass.where, glass.heldBy], "the glass").toEqual(["hand", "left"]);
    n.step(30);
    expect(camera.where).toBe("away");
    // The word that is no list changes nothing.
    (n.world.shop as unknown as { taken: unknown }).taken = "bought.2";
    n.step(1);
    delete (n.world.shop as { taken?: unknown }).taken;
    expect([glass.where, glass.heldBy]).toEqual(["hand", "left"]);
    // The return is the ball's road: `back`, for one tick.
    (n.world.shop as { back?: unknown }).back = [{ id: "bought.1", p: [-0.5, 1.0, 0.2], v: [1.2, 1, 0.3] }];
    n.step(1);
    delete (n.world.shop as { back?: unknown }).back;
    expect(camera.where, "the camera given back").not.toBe("away");
    expect(camera.heldBy).toBe(null);
    n.step(240);
    expect(camera.where === "table" || camera.where === "floor", `the camera lies (${camera.where})`).toBe(true);
  });
  it("a loose quarter made out of the roll (data.made, no data.bought) named in `usedUp` by itself is set away where it lies on the felt; one of the same roll in a hand named so stays in the hand; one not named stays where it lies (the shop's ask, Dec 15, 2026, 11:57 PM MT)", () => {
    const n = night();
    n.step(3);
    const y = TABLE.feltY + kindOf("quarter").size[1] / 2;
    const q = (id: string, x: number): Thing => makeThing(n.world.things, "quarter", [x, y, 0.3], { id, owner: "You", data: { made: "made.1", from: "bought.1" } });
    const lies = q("made.1.0", 0.1), other = q("made.1.1", 0.16), inHand = q("made.1.2", 0.22);
    n.step(10);
    inHand.heldBy = "right";
    inHand.where = "hand";
    n.world.hands.right.holds = inHand.id;
    n.step(2);
    (n.world.shop as Word).usedUp = ["made.1.0", "made.1.2"];
    const port = realTablePort();
    expect(port.shape(n.world, inHand.id)?.id, "the current hold survives a stale request").toBe(inHand.id);
    expect(port.shape(n.world, lies.id), "the loose one is already claimed").toBeNull();
    expect(port.all(n.world).filter(t => t.kind === "quarter").map(t => t.id), "mouse").toEqual([other.id]);
    for (const side of ["left", "right"] as const) {
      expect(port.near(n.world, lies.p, 0.2, side).filter(t => t.kind === "quarter").map(t => t.id), side).toEqual([other.id]);
    }
    n.step(1);
    expect(lies.where, "the named quarter on the felt").toBe("away");
    expect([inHand.where, inHand.heldBy], "the named quarter in the hand").toEqual(["hand", "right"]);
    expect(other.where, "the quarter not named").toBe("table");
    n.step(30);
    expect(lies.where).toBe("away");
    expect(other.where).toBe("table");
  });
});
