import { gamePresets } from "../src/capture/presets";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

// Run the same purchase in every take-off test. With the voiced list loaded
// Sal can still be reaching at tick 600. Even after the receipt his hand
// can still be coming back. As in buying.ts (handNotHome), let him finish
// that action before giving the same arm an independent take-off.
export const deliveredClippers = () => {
  const preset = "night.later";
  const night = startNight({ preset, seed: 1987 });
  const { world, ctx } = night.engine;
  const hands = scriptedHands(config, tablePort, ctx.random, []);
  night.setSource({
    name: "scripted",
    at(tick, w) {
      const inputs = hands.at(tick, w);
      if (tick === night.startTick + 30) inputs.presses.push("shop.buy:clippers");
      return inputs;
    },
  });
  // A missing, wrong, stalled or never-released order must fail the fixture.
  const limit = gamePresets[preset]!.seconds * config.clock.tickHz;
  for (let i = 0; i < limit; i++) {
    night.engine.step(1);
    const thing = world.things.list.find(
      (t) => t.kind === "clippers" && t.data?.bought === "bought.1",
    );
    if (
      thing?.where === "table" && thing.heldBy === null && thing.data?.path !== true &&
      !world.shop.serve && world.men.Sal.action !== "serve"
    )
      return { night, world, thing };
  }
  throw new Error(`Clippers not delivered or Sal still serving at tick ${world.tick} (night.later, seed 1987)`);
};
