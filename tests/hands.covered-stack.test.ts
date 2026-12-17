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
    expect(picks([0, 0.765, 0.04])[0]).toBe(low.id);
    world.hands.left.wrist.p[1] = 0.74;
    expect(picks()[0]).toBe(low.id);
    world.hands.left.wrist.p[1] = 0.81;
    top.p[0] = 0.018;
    expect(picks()[0]).toBe(low.id);
    top.p[0] = 0;
    top.p[1] += 0.002;
    expect(picks()[0]).toBe(low.id);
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
