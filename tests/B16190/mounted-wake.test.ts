import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { KINDS, TABLE, makeThing, mouthPointOf, qAxis } from "../../src/scenes/table";
import { rocketBottle } from "../../src/scenes/table/rocket-bottle";
import { wakeUnsupported } from "../../src/scenes/table/things";

it("keeps a settled stick asleep only while its neck supports it on the late pass", () => {
  const { things } = emptyWorld(config, 19);
  const bottle = makeThing(things, "whiskey_bottle",
    [0.12, TABLE.feltY + KINDS.whiskey_bottle.size[1] / 2, 0.18],
    { owner: "You", data: { fill: 0, sealed: false, on: "felt" } });
  const motor = makeThing(things, "bottle_rocket", mouthPointOf(bottle), {
    id: "bought.1", owner: "You", q: qAxis([0, 0, 1], Math.PI / 2),
    data: { bought: "bought.1", item: "bottle_rocket", on: "bottle",
      rocketBottle: bottle.id, rocketX: bottle.p[0], rocketZ: bottle.p[2] },
  });
  // The free pass sees a guided stick outside the solver. The final pass
  // sees it back on the table, alongside an ordinary unsupported sleeper.
  const loose = makeThing(things, "die", [-0.2, TABLE.feltY + KINDS.die.size[1] / 2, 0.18]);
  motor.where = "man";
  wakeUnsupported(things);
  motor.where = "table";
  loose.p[1] += 0.1;
  expect(loose.asleep).toBe(true);
  expect(rocketBottle(things, motor)).toBe(bottle);
  wakeUnsupported(things, true, rocketBottle);
  expect(motor.asleep).toBe(true);
  expect(loose.asleep).toBe(false);

  // Keep the same order and marker but remove the actual support.
  bottle.p[0] += 0.1;
  expect(rocketBottle(things, motor)).toBeNull();
  wakeUnsupported(things, true, rocketBottle);
  expect(motor.asleep).toBe(false);
});
