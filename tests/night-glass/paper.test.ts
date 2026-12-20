import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { playMenNight } from "../../src/scenes/sal/puppet/night";
import { tableSystem } from "../../src/scenes/table";
import { isCard } from "../../src/scenes/table/cards";

it.each([config.seed, 2, 3])("paper night %i starts with the engine's table and sips from a man's own glass", (seed) => {
  const table = createEngine({ config, seed, mode: "capture", preset: "night.first", autoplay: true, systems: [tableSystem()] });
  const props = table.world.things.list.filter(t => !isCard(t));
  let sips = 0;
  const { night } = playMenNight({
    seed,
    each(world) {
      // Only runNight deals here: no physical cards are stepped in the paper night.
      if (world.tick === 1) expect(world.things.list).toEqual(props);
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const actor = world.men[man];
        if (actor.action !== "sip" || actor.actionSince !== world.tick) continue;
        const glass = world.things.list.find(t => t.id === `glass.${man}`);
        expect(glass).toMatchObject({ kind: "glass", owner: man, where: "table", heldBy: null, asleep: true, data: { on: "felt" } });
        expect(glass).toEqual(props.find(t => t.id === `glass.${man}`));
        sips++;
      }
    },
  });
  expect(sips).toBeGreaterThan(0);
  expect(night.events.some(e => e.kind === "reader_cards" && e.when === "after_deal" && e.hands.length > 0)).toBe(true);
});
