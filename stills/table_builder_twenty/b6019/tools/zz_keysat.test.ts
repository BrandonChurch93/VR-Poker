// PROBE (B6019 (3)), not a row: what lies within ZZ_WITHIN of the keys' outline at the new rule's usual answer on one tick.
import { describe, it } from "vitest";
import type { Thing } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { REST_CLEAR_M } from "../src/scenes/table/layout";
import { takenPoint } from "../src/scenes/table/keysend";
import { freePlaceNear } from "../src/scenes/table/queries";
const DEALER = config.game.dealer as ManName;
const SEED = Number(process.env.ZZ_SEED ?? 14), TICKS = (process.env.ZZ_TICKS ?? "6000").split(",").map(Number), WITHIN = Number(process.env.ZZ_WITHIN ?? 0.04);
const mm = (x: number) => (x * 1000).toFixed(1);
describe("ZZ keys at", () => {
  it(`seed ${SEED}`, async () => {
    await readTheList();
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = n.engine.world;
    const last = Math.max(...TICKS);
    for (let i = 0; i < 400_000 && !world.game.over && world.tick < last; i++) {
      n.engine.step(1);
      if (!TICKS.includes(world.tick)) continue;
      const list = world.things.list as Thing[];
      const k = list.find((t) => t && t.kind === "keys")!;
      const owner = k.owner; k.owner = null;
      const to = freePlaceNear(world.things, k.id, takenPoint(DEALER), REST_CLEAR_M);
      k.owner = owner;
      const own = footprintOf({ ...k, p: [-0.083, k.p[1], -0.4595] } as Thing);
      const by: string[] = [];
      for (const t of list) {
        if (!t || t === k || t.where !== "table") continue;
        const g = gapBetween(own, footprintOf(t));
        if (g < WITHIN) by.push(`${t.id} (${t.kind}, owner ${String(t.owner)}, held ${String(t.heldBy)}, on a way ${t.data.path === true}, spot ${String(t.data.spot ?? "")}) at (${mm(t.p[0])}, ${mm(t.p[2])}) ${mm(g)} mm`);
      }
      console.log(`ZZT seed ${SEED} tick ${world.tick}: the search answers ${to ? `(${mm(to[0])}, ${mm(to[1])})` : "none"}; within ${mm(WITHIN)} mm of the keys' outline at (-83.0, -459.5): ${by.join("; ") || "nothing"}`);
    }
  }, 120000);
});
