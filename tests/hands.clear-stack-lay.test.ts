import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Vec3 } from "../src/core/world";
import { tablePort } from "../src/hands/table-port";
import { LINE, TABLE, REST_CLEAR_M, kindOf, makeThing, qLying } from "../src/scenes/table";

const height = TABLE.feltY + kindOf("stack").size[1] / 2;
const at: Vec3 = [0, height + 0.002, 0.30];
const clear = tablePort.clearStackLay!;
const held = () => {
  const world = emptyWorld(config, 2);
  const t = makeThing(world.things, "stack", [-0.21, 0.83, 0.34], { owner: "You", where: "hand" });
  t.heldBy = "left";
  world.hands.left.holds = t.id;
  return { world, t };
};

describe("a low mouse put-down on bare felt", () => {
  it("agrees with the physical release at several turns and never edits the held pose or neighbours", () => {
    const { world, t } = held();
    makeThing(world.things, "glass", [0.16, TABLE.feltY + 0.0425, 0.3]);
    const before = structuredClone(world.things);
    for (const yaw of [0, 0.76, Math.PI / 2, -2.89]) {
      const turn = qLying(yaw);
      expect(clear(world, t.id, at, turn)).toBe(true);
      expect(tablePort.restOf!(world, t.id, at, [0, 0, 0], turn)).toEqual([at[0], height, at[2]]);
    }
    expect(world.things).toEqual(before);
  });

  it("uses the planned turn and the whole outline, including the clearance beside a die", () => {
    const { world, t } = held();
    const edge = (kindOf("stack").size[0] + kindOf("die").size[0]) / 2;
    const die = makeThing(world.things, "die", [edge + REST_CLEAR_M / 2, TABLE.feltY + 0.008, at[2]]);
    expect(clear(world, t.id, at, qLying(0))).toBe(false);
    expect(clear(world, t.id, at, qLying(Math.PI / 2))).toBe(true);
    die.p[0] = edge - 0.001;
    expect(clear(world, t.id, at, qLying(0))).toBe(false);
  });

  it("measures the true gap to an upright disc beside a turned corner, never through the margin", () => {
    const { world, t } = held();
    const mid: Vec3 = [0.172742640285, height + 0.002, 0.248854829481];
    const yaw = 3.062356363743;
    const turn = qLying(yaw);
    const glass = makeThing(world.things, "glass", [0.238, TABLE.feltY + 0.0425, 0.328]);
    // At this turn the circle is 3.452 mm away; the polygon around it is 2.813 mm away.
    expect(clear(world, t.id, mid, turn)).toBe(true);
    expect(tablePort.restOf!(world, t.id, mid, [0, 0, 0], turn)).toEqual([mid[0], height, mid[2]]);
    glass.data.tip = true;
    expect(clear(world, t.id, mid, turn)).toBe(false);
    glass.data.tip = false;
    glass.p[2] -= 0.001;
    expect(clear(world, t.id, mid, turn)).toBe(false);
    const edge = (kindOf("stack").size[0] + kindOf("glass").size[0]) / 2;
    glass.p = [edge + REST_CLEAR_M - 0.00001, glass.p[1], at[2]];
    expect(clear(world, t.id, at, qLying(0))).toBe(false);
  });

  it.each(["stack", "roll", "card", "glass", "whiskey_bottle"])("keeps the forecast above a %s even if it is not ours", kind => {
    const { world, t } = held();
    makeThing(world.things, kind, [0.055, TABLE.feltY + kindOf(kind).size[1] / 2, 0.32], { owner: "Vince" });
    expect(clear(world, t.id, at, qLying(0))).toBe(false);
  });

  it("does not guess near a wager or the rail, on a drop, or for an unknown pose", () => {
    const { world, t } = held();
    for (const p of [[0, height, LINE.radius + 0.01], [0, height, TABLE.feltRadius - 0.01],
      [0, height, -0.3], [0, height + 0.1, 0.3], [NaN, height, 0.3]] as Vec3[]) {
      expect(clear(world, t.id, p, qLying(0))).toBe(false);
    }
    expect(clear(world, t.id, at, [0, 0, 0, 0])).toBe(false);
    expect(clear(world, "absent", at, qLying(0))).toBe(false);
    t.owner = "Sal";
    expect(clear(world, t.id, at, qLying(0))).toBe(false);
    t.owner = "You";
    t.kind = "roll";
    expect(clear(world, t.id, at, qLying(0))).toBe(false);
  });

  it("does not skip a moving neighbour or a shape it cannot read", () => {
    const { world, t } = held();
    const die = makeThing(world.things, "die", [0.2, TABLE.feltY + 0.008, 0.3]);
    die.asleep = false;
    expect(clear(world, t.id, at, qLying(0))).toBe(false);
    die.asleep = true;
    die.kind = "unknown";
    expect(clear(world, t.id, at, qLying(0))).toBe(false);
  });
});
