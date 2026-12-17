import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type Vec3 } from "../src/core/world";
import { tablePort } from "../src/hands/table-port";
import { exposedPrint } from "../src/hands/print-pile";
import { qAxis } from "../src/hands/math";
import type { ThingShape } from "../src/hands/port";

// B9786: night.later, seed 1987, eight snaps, tick 2850, just before closing.
const pinch: Vec3 = [0.2095927, 0.74076787, 0.28174987];
const fixture = () => {
  const world = emptyWorld(config, 1987, "live");
  world.hands.right.wrist.p = [0.2378128, 0.7703446, 0.3722698];
  const pile = Array.from({ length: 6 }, (_, i): Thing => ({
    id: "made." + (i + 3), kind: "print", owner: "You", where: "table", heldBy: null, asleep: true,
    p: [0.210, 0.74025 + i * 0.0005, 0.2555], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], data: {},
  }));
  world.things.list.push(...pile);
  const picks = (at = pinch) => tablePort.near(world, at, 0.2, "right").map(s => s.id);
  return { world, pile, picks };
};

describe("camera prints at a controller pinch", () => {
  it("reaches the exposed sixth print, not made.4 through four sheets", () => {
    const { world, picks } = fixture();
    const before = structuredClone(world.things);
    expect(picks()[0]).toBe("made.8");
    expect(picks().sort()).toEqual(["made.3", "made.4", "made.5", "made.6", "made.7", "made.8"]);
    expect(world.things).toEqual(before);
  });
  it("does not cross a gap or a moving print", () => {
    const { pile, picks } = fixture();
    pile[5].p[1] += 0.001;
    expect(picks()[0]).toBe("made.7");
    pile[4].asleep = false;
    expect(picks()[0]).toBe("made.6");
  });
  it("leaves an exposed lower edge, a low hand and a separate print alone", () => {
    const { world, pile, picks } = fixture();
    world.hands.right.wrist.p[1] = 0.73;
    expect(picks()[0]).toBe("made.4");
    world.hands.right.wrist.p[1] = 0.77;
    expect(picks([0.21, 0.739, 0.2555])[0]).toBe("made.3");
    for (const p of pile.slice(2)) p.p[2] -= 0.04;
    expect(picks()[0]).toBe("made.4");
    for (const p of pile.slice(2)) p.p[2] -= 0.12;
    expect(picks()[0]).toBe("made.4");
  });
});

describe("staggered print support is not a distance search", () => {
  const stair = () => {
    const { world, pile } = fixture();
    const [low, mid, high] = pile.slice(0, 3).map(t => tablePort.shape(world, t.id)!);
    mid.p[2] += 0.030;
    high.p[2] += 0.014;
    const from: Vec3 = [0.210, 0.78, 0.2235];
    const pick = (shapes: ThingShape[] = [high, low, mid], ray: Vec3 = [0, -1, 0]) =>
      exposedPrint(low, shapes, from, ray, () => true);
    return { low, mid, high, from, pick };
  };
  it("follows geometry with reversed list, reversed face and rotated middle", () => {
    const { low, mid, high, pick } = stair();
    expect(pick()).toBe(high);
    high.q = qAxis([1, 0, 0], Math.PI);
    mid.q = qAxis([0, 1, 0], Math.PI / 2);
    expect(pick([mid, low, high])).toBe(high);
    expect(pick([low, high, mid], [0, 1, 0])).toBe(low);
  });
  it("does not use an air gap, tilted, held or missing sheet as a bridge", () => {
    const { low, mid, high, pick } = stair();
    mid.p[1] += 0.0001;
    expect(pick()).toBe(low);
    mid.p[1] -= 0.0001;
    mid.q = qAxis([1, 0, 0], 0.1);
    expect(pick()).toBe(low);
    mid.q = [0, 0, 0, 1];
    mid.where = "hand";
    expect(pick()).toBe(low);
    expect(pick([low, high])).toBe(low);
  });
  it("cannot jump to a neighbouring pile, even at matching elevations", () => {
    const { low, mid, high, pick } = stair();
    mid.p[0] += 0.089;
    const other = { ...low, id: "other", p: [mid.p[0], low.p[1], mid.p[2]] as Vec3 };
    expect(pick([high, mid, other, low])).toBe(low);
    mid.p[0] = low.p[0] + 0.088; // just an edge, no shared area
    expect(pick()).toBe(low);
    mid.p[0] -= 0.0001; // 0.1 mm of actual overlap
    expect(pick()).toBe(high);
  });
  it("distinguishes either side of a 0.1 mm edge sliver", () => {
    const { low, high, from, pick } = stair();
    from[2] = high.p[2] - high.flatHalf![1] - 0.0001;
    expect(pick()).toBe(low);
    from[2] += 0.0002;
    expect(pick()).toBe(high);
  });
});
