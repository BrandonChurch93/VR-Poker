// SCRATCH. How many won stacks stand in Sal's place over whole nights: first tick at each count, the most, where.
import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { SALS_PLACE as B } from "../src/scenes/sal/built/moneyway";
describe("wonscan", () => {
  for (const seed of (process.env.SEEDS ?? "2,1987,3,9").split(",").map(Number)) {
    it(`seed ${seed}`, () => {
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const first = new Map<number, number>();
      const ticksAt = new Map<number, number>();
      let most = 0, mostTick = -1, mostWhere = "", ownMost = 0;
      while (!world.game.over) {
        n.engine.step(1);
        let won = 0, own = 0;
        const at: string[] = [];
        for (const t of world.things.list as any[]) {
          if (t.where !== "table" || t.kind !== "stack") continue;
          if (!(t.p[0] >= B.x0 && t.p[0] <= B.x1 && t.p[2] >= B.z0 && t.p[2] <= B.z1)) continue;
          if (typeof t.id === "string" && t.id.startsWith("stack.Sal.")) own++;
          else { won++; at.push(`${t.id} (${t.p[0].toFixed(3)}, ${t.p[1].toFixed(3)}, ${t.p[2].toFixed(3)})`); }
        }
        ticksAt.set(won, (ticksAt.get(won) ?? 0) + 1);
        if (!first.has(won)) first.set(won, world.tick);
        if (won > most) { most = won; mostTick = world.tick; mostWhere = at.slice(0, 14).join("; "); }
        ownMost = Math.max(ownMost, own);
      }
      const rows = [...ticksAt.keys()].sort((a, b) => a - b).map((c) => `${c}: first tick ${first.get(c)}, ${ticksAt.get(c)} ticks`);
      console.log(`WONSCAN seed ${seed}: night of ${world.tick} ticks | won stacks standing in his place, by count: ${rows.join(" | ")} | most ${most} at tick ${mostTick}; his own at most ${ownMost} | where at most: ${mostWhere}`);
    }, 900000);
  }
});
