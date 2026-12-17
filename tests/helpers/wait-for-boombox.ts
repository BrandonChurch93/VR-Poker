import { expect } from "vitest";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";

/** A debit is not a delivery. Let Sal collect the cash and finish the serve
 * in the running night. A prop under the table or still sliding is not ready
 * for the mouse. This is a bounded fixture, not a change to the shop clock. */
export function waitForBoombox(world: World, step: (ticks: number) => void) {
  const limit = world.tick + 20 * config.clock.tickHz;
  while (world.tick < limit) {
    step(1);
    const delivery = world.shop.bought.find(row => row.item === "boombox");
    if (!delivery) continue;
    const box = world.things.list.find(t => t.kind === "boombox" && t.data?.bought === delivery.uid);
    if (!box?.asleep) continue;
    expect(world.shop.bought.map(row => row.item)).toEqual(["boombox"]);
    expect(world.things.list.filter(t => t.kind === "boombox")).toHaveLength(1);
    return;
  }
  throw new Error(`No delivered, resting boombox by tick ${limit}: ${JSON.stringify(world.shop.bought)}`);
}
