// B9759: seeded controller replay, just before the left grip at 11018.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { tablePort } from "../src/hands/table-port";

const pinch: Vec3 = [-0.004233, 0.770176, 0.058202];
const stack = (id: string, p: Vec3, owner: string | null): Thing => ({
  id, kind: "stack", p, owner, where: "table", heldBy: null, asleep: true,
  v: [0, 0, 0], w: [0, 0, 0], q: [0, 0, 0, 1], data: { spot: owner ? "pile" : "pot" },
});
const replay = () => {
  const world = emptyWorld(config, 3199234265, "live");
  const low = stack("stack.You.11", [0, 0.767, 0.04], null);
  const top = stack("stack.You.8", [0.000005, 0.773, 0.039905], "You");
  world.things.list.push(low, top);
  world.hands.left.wrist.p = [0, 0.81, 0.13];
  const picks = (point = pinch) => tablePort.near(world, point, 0.2, "left").map(s => s.id);
  return { world, low, top, picks };
};

describe("a grip from above a stacked pile", () => {
  it("does not offer a surrendered roll by name or by reach (B10191)", () => {
    const { world, top, picks } = replay();
    top.kind = "roll";
    expect(tablePort.playersLying?.(world, top.id)).toBe(true);
    expect(picks()).toContain(top.id);
    top.data.spot = "gone";
    expect(tablePort.playersLying?.(world, top.id)).toBe(false);
    expect(picks()).not.toContain(top.id);
  });

  // B10187: first closing points from the seed-7 award, before and
  // after the dealer's hand leaves. No hit id is supplied by the source.
  const closes: [number, "left" | "right", Vec3, Vec3, Vec3, Vec3][] = [
    [9545, "left", [-0.323826, 0.758176, 0.304050], [-0.334504, 0.787752, 0.398264],
      [-0.327465, 0.755, 0.284253], [-0.338408, 0.761, 0.279771]],
    [9546, "left", [-0.323826, 0.766671, 0.304050], [-0.334504, 0.796247, 0.398264],
      [-0.327465, 0.755, 0.284253], [-0.338408, 0.761, 0.279771]],
    [9633, "right", [-0.317605, 0.806176, 0.298061], [-0.236420, 0.835752, 0.347043],
      [-0.328581, 0.803, 0.283276], [-0.341192, 0.809, 0.279871]],
    [9626, "left", [-0.325937, 0.806176, 0.302178], [-0.336355, 0.835752, 0.396421],
      [-0.325982, 0.803, 0.284191], [-0.340708, 0.809, 0.277803]],
  ];
  it.each(closes)("takes the exposed stack in the skewed pile at tick %i", (tick, hand, point, wrist, under, over) => {
    const world = emptyWorld(config, 7, "live");
    const low = stack("low", under, "You"), top = stack("top", over, "You");
    world.tick = tick;
    world.hands[hand].wrist.p = wrist;
    world.things.list.push(low, top);
    expect(dist(point, low.p)).toBeLessThan(dist(point, top.p));
    expect(tablePort.near(world, point, 0.2, hand).map(s => s.id)).toEqual([top.id, low.id]);
  });
  it("touches #8 before the concealed pot #11 even though #11's centre is 0.037 mm nearer", () => {
    const { world, low, top, picks } = replay();
    expect(dist(pinch, low.p)).toBeLessThan(dist(pinch, top.p));
    const before = structuredClone(world.things);
    expect(picks()).toEqual([top.id, low.id]);
    expect(world.things).toEqual(before);
  });
  it("is geometry, not a preference for the player's money", () => {
    const { low, top, picks } = replay();
    low.owner = "You"; low.data.spot = "pile";
    top.owner = null; top.data.spot = "pot";
    expect(picks()).toEqual([top.id, low.id]);
    top.owner = "You"; top.data.spot = "pile";
    expect(picks()).toEqual([top.id, low.id]);
  });
  it("leaves side, underside and separate reaches in their own order", () => {
    const { world, low, top, picks } = replay();
    expect(picks([0, 0.767, 0.092])[0]).toBe(low.id);
    // B10419: genuinely under the whole pile (the lower's underside is 764 mm up, the point 763), the wrist over it.
    expect(picks([0, 0.763, 0.04])[0]).toBe(low.id);
    // Coming from under: the wrist (740) under both tops.
    world.hands.left.wrist.p[1] = 0.74;
    expect(picks()[0]).toBe(low.id);
    expect(picks([0, 0.765, 0.04])[0]).toBe(low.id);
    world.hands.left.wrist.p[1] = 0.81;
    top.p[1] += 0.002;
    expect(picks()[0]).toBe(low.id);
  });
  // B10380, B10393: the upper lying on the lower 18 mm off is what the fingers come down on wherever the pinch
  // is over the upper's own outline; past that outline the pinch is on the lower. The edge is the port's own
  // word of the stack's half length, no number of this test.
  it("takes the upper lying 18 mm off when the pinch lands on its outline, and the lower past the upper's edge", () => {
    const { world, low, top, picks } = replay();
    top.p[0] = 0.018;
    expect(picks()).toEqual([top.id, low.id]);
    const half = tablePort.shape(world, top.id)!.flatHalf![0];
    top.p[0] = pinch[0] + half - 0.001;
    expect(picks()[0], "the pinch 1 mm inside the upper's edge").toBe(top.id);
    top.p[0] = pinch[0] + half + 0.001;
    expect(Math.abs(top.p[0] - low.p[0]), "the upper still rests on the lower").toBeLessThan(2 * half);
    expect(picks()[0], "the pinch 1 mm outside the upper's edge").toBe(low.id);
  });
  // B10419, the old 765/810 row with its bounds: the lower spans 764 to 770 mm up and the upper 770 to 776; the
  // point at 765 is INSIDE the lower's body, 1 mm over the pile's underside and 11 mm under its top; the wrist is
  // at 810, over both; the upper's outline (67 by 31.5 mm about (0.005, 39.905)) holds the point (0, 40). A hand
  // from above sunk into the pile takes the top over its pinch. It was a negative (the lower) to this ruling.
  it("takes the top over a pinch sunk into the pile from above (the 765/810 row)", () => {
    const { world, low, top, picks } = replay();
    expect(world.hands.left.wrist.p[1]).toBe(0.81);
    expect(low.p[1] - 0.003).toBeCloseTo(0.764, 9);
    expect(top.p[1] + 0.003).toBeCloseTo(0.776, 9);
    expect(picks([0, 0.765, 0.04])).toEqual([top.id, low.id]);
    expect(picks([0, 0.7641, 0.04])[0], "0.1 mm over the pile's underside").toBe(top.id);
    expect(picks([0, 0.7639, 0.04])[0], "0.1 mm under it").toBe(low.id);
  });
  it("does not promote a moving stack or a man's money", () => {
    const { low, top, picks } = replay();
    top.asleep = false;
    expect(picks()[0]).toBe(low.id);
    top.asleep = true;
    top.owner = "Vince";
    expect(picks()[0]).toBe(low.id);
  });
});
