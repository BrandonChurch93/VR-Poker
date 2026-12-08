import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
it("cost", async () => {
  const man = await joinFromDisk("rough"); seatSal(man, config);
  const world = emptyWorld(config, 42);
  tableSystem.init(world, { config, random: createRandom(config.seed), clock: clockNumbers() } as Ctx);
  const N = 4000;
  for (let r = 0; r < 3; r++) {
    const t0 = performance.now();
    for (let i = 0; i < N; i++) { world.tick = i; man.drawAt(world, i); }
    const t1 = performance.now();
    console.log(`COST round ${r}: ${N} draws of Sal at rest (rough), ${((t1 - t0) / N).toFixed(4)} ms a draw`);
  }
}, 120000);
