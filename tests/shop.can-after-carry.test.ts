// B11384 / B11389. At the edge of the palm's circle a single tick of
// unintended contact used to move the can by 0.5 mm and a roll by 3 mm.
import { expect, it } from "vitest";
import type { HandSide } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { pickupNight } from "./shop.pickup.helpers";

const places = [
  ["as delivered", null], ["rail right", [0.23, 0.5]],
  ["rail middle", [0, 0.53]], ["rail left", [-0.23, 0.5]],
] as const;

it("takes the hairspray with either hand after each carry without pushing it", { timeout: 240_000 }, () => {
  const { world, mouse, step, button, key, activate, go, point, holder, take, release } =
    pickupNight([[30, "beer"], [330, "hairspray"], [630, "tonic"]]);
  step(1500);
  const cans = world.things.list.filter(t => t.kind === "hairspray" && t.data?.bought !== undefined);
  expect(cans).toHaveLength(1);
  const can = cans[0];
  expect(can).toMatchObject({ where: "table", heldBy: null });

  function aim(lean: boolean) {
    point(can.p, 20, 0.98); step(20);
    if (!lean) return;
    key("lean", true); step(60);
    for (let i = 0; i < 12; i++) { point(can.p, 4); step(6); }
  }
  function pickup(name: string, side: HandSide, lean = false): void {
    const label = name + " / " + side + (lean ? " leaning" : "");
    aim(lean);
    const grip = take(can, label);
    step(30); release(can, 600, 60);
    if (lean) { key("lean", false); step(120); }
    // The far hand may need E. The first attempt must have left the can
    // undisturbed, and the second must actually complete the requested grip.
    if (!grip && !lean) return pickup(name, side, true);
    expect(grip?.hand, label).toBe(side);
  }
  for (const [name, place] of places) {
    if (place) {
      activate(can.p[0] < 0 ? "left" : "right");
      aim(false);
      let grip = take(can, "carry to " + name);
      if (!grip) {
        button("up"); step(60);
        key("lean", true); step(60);
        for (let i = 0; i < 12; i++) { point(can.p, 4); step(6); }
        grip = take(can, "carry to " + name + " leaning");
        expect(grip, name).not.toBeNull();
        step(80); key("lean", false); step(80);
      }
      step(30);
      expect(holder(can), "carrying to " + name).not.toBeNull();
      // The rail can project below the window. A captured drag is allowed
      // to leave it; mouseHands clamps each sample at the canvas edge.
      const target = mouse.screenOf([place[0], TABLE.feltY, place[1]]);
      expect(target, name).not.toBeNull();
      go(target![0], target![1], 60); step(60);
      release(can, 900, 90);
    }
    for (const side of ["right", "left"] as const) {
      expect(can, name).toMatchObject({ where: "table", heldBy: null });
      go(0, -0.2, 20); step(30);
      activate(side); step(30);
      pickup(name, side);
    }
  }
});
