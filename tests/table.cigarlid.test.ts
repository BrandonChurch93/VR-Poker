// THE PLAYER'S CIGAR OUT OF THE BOX AND THE LIGHTER'S LID (the shop's ask, Dec 15, 2026, 9:38 PM MT; the lead's
// B8063). src/scenes/table/bought.ts (makeMade, stepShopSaid). The shop's slice is written by hand as the shop
// writes it. Asserted by ticks, flags and millimetres. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Vec3 } from "../src/core/world";
import { HAND, SEATS, SIDE_TABLE, grabbable, kindOf, qTurn, system, thingById } from "../src/scenes/table";

const clock = clockNumbers();
const night = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  return { world, things: world.things, step, tick: () => tick };
};

describe("one cigar out of the box (the shop's row)", () => {
  it("a made row from the cigar box makes one cigar that comes to rest on the side table beside the box, on the side nearer the player's seat, clear of the box and of every other thing, where a hand can take it; the shop's cut and lit are on the thing", () => {
    const n = night();
    n.step(5);
    const box = thingById(n.things, "cigar_box")!;
    (n.world.shop as { made?: unknown }).made = [{ id: "made.1", kind: "cigar", count: 1, from: "cigar_box" }];
    n.step(1);
    (n.world.shop as { made?: unknown }).made = [];
    const cigars = n.things.list.filter((t) => t.kind === "cigar" && t.data.made === "made.1");
    expect(cigars.length).toBe(1);
    const cigar = cigars[0]!;
    n.step(180);
    const size = kindOf("cigar").size;
    const lit: Vec3 = qTurn(cigar.q, [0, 0, size[2] / 2]);
    const you = SEATS.You.at;
    const dBox = Math.hypot(box.p[0] - you[0], box.p[2] - you[1]);
    const dCigar = Math.hypot(cigar.p[0] - you[0], cigar.p[2] - you[1]);
    // its outline seen from above, as a box turned by its own yaw
    const ends: Vec3[] = [qTurn(cigar.q, [0, 0, size[2] / 2]), qTurn(cigar.q, [0, 0, -size[2] / 2])];
    const boxSize = kindOf("cigar_box").size;
    const clearOfBox = Math.max(Math.abs(cigar.p[0] - box.p[0]) - boxSize[0] / 2 - Math.max(...ends.map((e) => Math.abs(e[0]))) - size[0] / 2, Math.abs(cigar.p[2] - box.p[2]) - boxSize[2] / 2 - Math.max(...ends.map((e) => Math.abs(e[2]))) - size[0] / 2);
    console.log(`[cigarlid] the cigar ${cigar.id}: at rest ${cigar.asleep}, where "${cigar.where}" on "${String(cigar.data.on)}" at (${cigar.p.map((x) => x.toFixed(3)).join(", ")}); the box at (${box.p[0].toFixed(3)}, ${box.p[2].toFixed(3)}); ${(dCigar * 1000).toFixed(0)} mm from the player's seat (the box ${(dBox * 1000).toFixed(0)}); clear of the box by ${(clearOfBox * 1000).toFixed(1)} mm; its lit end ${ends[0]!.map((x) => (x * 1000).toFixed(0)).join(", ")} mm from its middle`);
    expect(cigar.asleep).toBe(true);
    expect(cigar.where).toBe("table");
    expect(cigar.data.on).toBe("side table");
    expect(cigar.p[0]).toBeGreaterThan(SIDE_TABLE.x0 + size[0] / 2);
    expect(cigar.p[0]).toBeLessThan(SIDE_TABLE.x1 - size[0] / 2);
    expect(cigar.p[2]).toBeGreaterThan(SIDE_TABLE.z0);
    expect(cigar.p[2]).toBeLessThan(SIDE_TABLE.z1);
    expect(Math.abs(cigar.p[1] - size[1] / 2 - SIDE_TABLE.top) * 1000, "it lies on the top").toBeLessThan(1.5);
    expect(dCigar).toBeLessThan(dBox);
    expect(clearOfBox).toBeGreaterThan(0);
    expect(Math.abs(lit[1]) * 1000, "it lies level").toBeLessThan(2);
    // a hand at it is offered it first
    expect(grabbable(n.things, [cigar.p[0], cigar.p[1], cigar.p[2]], HAND.grabRadiusM)[0]?.id).toBe(cigar.id);
    // the same row again makes no second one
    (n.world.shop as { made?: unknown }).made = [{ id: "made.1", kind: "cigar", count: 1, from: "cigar_box" }];
    n.step(1);
    (n.world.shop as { made?: unknown }).made = [];
    expect(n.things.list.filter((t) => t.kind === "cigar" && t.data.made === "made.1").length).toBe(1);
    // the shop's words of it
    expect(cigar.data.cut).toBeUndefined();
    n.world.shop.cigar = { thing: cigar.id, cut: true, lit: false, litTick: null, drawTick: null };
    n.step(1);
    expect(cigar.data.cut).toBe(true);
    expect(cigar.data.lit).toBe(false);
    n.world.shop.cigar = { thing: cigar.id, cut: true, lit: true, litTick: n.tick(), drawTick: null };
    n.step(1);
    expect(cigar.data.lit).toBe(true);
  });
});

describe("the lighter's lid (the shop's lighterLit)", () => {
  it("opens under a scripted flame on the felt, but a named flame requires a hold and an unlit lighter stays shut", () => {
    const n = night();
    n.step(5);
    const lighter = thingById(n.things, "lighter")!;
    n.world.shop.lighterLit = true;
    n.step(2);
    expect(lighter.data.open, "a script lit it on the felt").toBe(true);
    n.world.shop.lighterThing = lighter.id;
    n.step(1);
    expect(lighter.data.open, "a hand let go of this lighter").toBeUndefined();
    n.world.shop.lighterLit = false;
    const o = HAND.gripOffset;
    n.world.hands.right.wrist = { p: [lighter.p[0] - o[0], lighter.p[1] - o[1], lighter.p[2] - o[2]], q: [0, 0, 0, 1] };
    n.world.hands.right.holds = "lighter";
    n.step(3);
    expect(lighter.heldBy).toBe("right");
    expect(lighter.data.open, "in the hand, no flame").toBeUndefined();
    n.world.shop.lighterLit = true;
    n.step(1);
    expect(lighter.data.open).toBe(true);
    n.world.shop.lighterLit = false;
    n.step(1);
    expect(lighter.data.open).toBeUndefined();
  });
});
