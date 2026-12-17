import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Thing, type Vec3 } from "../src/core/world";
import { tablePort } from "../src/hands/table-port";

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
