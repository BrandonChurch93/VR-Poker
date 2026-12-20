import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { playMenNight } from "../../src/scenes/sal/puppet/night";
import { tableSystem } from "../../src/scenes/table";

it.each([config.seed, 2, 3])("paper night %i starts with the engine's table and sips from a man's own glass", (seed) => {
  const table = createEngine({ config, seed, mode: "capture", preset: "night.first", autoplay: true, systems: [tableSystem()] });
  const glasses = table.world.things.list.filter(t => t.kind === "glass");
  let sips = 0, breaks = 0;
  const { night } = playMenNight({
    seed,
    each(world) {
      if (world.tick === 1) expect(world.things.list).toEqual(glasses);
      // An inert roll made Sal stand and reach beyond his game action, into his next fold.
      const sal = world.men.Sal;
      if (sal.action === "break a roll" && sal.actionSince === world.tick) {
        expect(world.things.list.some(t => t.kind === "roll" || t.kind === "stack")).toBe(false);
        expect(sal.actionUntil).toBe(sal.busyUntil);
        breaks++;
      }
      for (const man of ["Sal", "Vince", "Donnie"] as const) {
        const actor = world.men[man];
        if (actor.action !== "sip" || actor.actionSince !== world.tick) continue;
        const glass = world.things.list.find(t => t.id === `glass.${man}`);
        expect(glass).toMatchObject({ kind: "glass", owner: man, where: "table", heldBy: null, asleep: true, data: { on: "felt" } });
        expect(glass).toEqual(glasses.find(t => t.id === `glass.${man}`));
        sips++;
      }
    },
  });
  expect(sips).toBeGreaterThan(0);
  expect(breaks).toBeGreaterThan(0);
  expect(night.events.some(e => e.kind === "reader_cards" && e.when === "after_deal" && e.hands.length > 0)).toBe(true);
});
