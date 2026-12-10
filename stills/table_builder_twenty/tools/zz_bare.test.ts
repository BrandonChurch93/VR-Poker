import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
it("bare", { timeout: 900_000 }, async () => {
  await readTheList();
  for (const seed of [8, 5, 3]) {
    const t0 = performance.now();
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world;
    let n = 0;
    for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); n += world.game.happenings.length; }
    console.log(`BARE seed ${seed}: ${world.tick} ticks stepped and nothing read in ${((performance.now() - t0) / 1000).toFixed(2)} s (${n} happenings)`);
  }
});
