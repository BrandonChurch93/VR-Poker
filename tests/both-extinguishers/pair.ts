// kit/13 §5. Like shop-use-owner/physical.test.ts, the served grips are
// fixtures. After setup only the two index inputs change, never shop state.
import { expect } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { nozzleOf } from "../../src/shop/stream";
import { shopSystem } from "../../src/shop/system";

export function servedPair(reverse = false) {
  const w = emptyWorld(config, 1987, "live", "night.later");
  const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
  const sys = shopSystem({ config });
  sys.init(w, ctx);
  const engine = sys.engine();
  for (let n = 0; n < 2; n++) {
    engine.buyDirect("extinguisher");
    engine.advanceTicks(10 * config.clock.tickHz);
  }
  w.tick = engine.tick;
  engine.syncWorld(w);
  expect(w.shop.bought).toHaveLength(2);
  function grip(side: HandSide, order: number) {
    const id = w.shop.bought[order].uid;
    const t = makeThing(w.things, "extinguisher", [side === "left" ? -.27 : .27, .98, .24],
      { id, owner: "You", where: "hand", data: { bought: id, item: "extinguisher" } });
    t.heldBy = side;
    Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
    w.hands.more[side].thing = { p: t.p, q: t.q };
    const { from, along } = nozzleOf(t)!;
    const target = makeThing(w.things, "die", from.map((v, i) => v + .2 * along[i]) as Vec3,
      { id: "target." + side, where: "air", owner: "You" });
    return { side, id, p: [...t.p], from, target: target.id };
  }
  const horns = { left: grip("left", 0), right: grip("right", 1) };
  if (reverse) w.things.list.reverse();
  function press(pressed: HandSide | "both" | null) {
    const input = stillInputs(w.tick, config);
    for (const side of ["left", "right"] as const)
      input.hands[side].pinch = Number(pressed === "both" || pressed === side);
    sys.step(w, input, w.tick, ctx);
    w.tick++;
  }
  return { w, engine, horns, press };
}
