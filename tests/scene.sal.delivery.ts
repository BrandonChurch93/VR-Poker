// B9600 (the lead, Dec 16, 2026): THE WITNESS OF A DELIVERY, for the stages that name a bought thing for Sal's
// take-off (tests/scene.sal.takeoff-slide, takeoff-onehold, takeoff-fingers, head-takeoff, head-takeoff-calledoff).
//
// Those stages stepped a count of ticks (600) and then looked for the bought thing on the table. The count is
// not the night's: MEASURED on b19ad7397 (night.later seed 1987, the clippers bought on tick 30) the order is not
// served before tick 570, the thing leaves his hand on 771, the shop writes it bought on 850 and it lies asleep
// on the table on 851. The witness steps the night until the WORLD has the delivery: a thing with `data.bought`,
// on the table and asleep. That tick is the first on which a take-off of it can be named, and it is the tick
// these stages name it from; none of them picks a later one.
import type { Thing, World } from "../src/core/world";

export interface Delivery {
  /** The bought thing, as the world has it on the tick of the witness. */
  thing: Thing;
  /** The first tick on which it lay asleep on the table. */
  tick: number;
  /** The tick the shop wrote it bought (`world.shop.bought`), or -1 where the shop has no such row. */
  boughtAt: number;
  /** How many ticks the witness stepped. */
  stepped: number;
}

/** The bought thing that lies asleep on the table on this tick, if one does. */
export const deliveredNow = (world: Readonly<World>): Thing | undefined =>
  world.things.list.find(
    (t) =>
      typeof t.data?.bought === "string" &&
      t.where === "table" &&
      t.asleep === true,
  );

/** The latest tick a stage waits for its delivery; past it the witness gives null and the stage has a miss. */
export const DELIVERED_BY_TICK = 3000;

/**
 * Steps the night, one tick at a time, until the world has a bought thing asleep on the table, and no further.
 * Null where none lies there by `byTick`.
 */
export const stepToDelivery = (
  world: Readonly<World>,
  step: () => void,
  byTick = DELIVERED_BY_TICK,
): Delivery | null => {
  let stepped = 0;
  let thing = deliveredNow(world);
  while (!thing && world.tick < byTick) {
    step();
    stepped++;
    thing = deliveredNow(world);
  }
  if (!thing) return null;
  const row = world.shop.bought.find((b) => b.uid === thing!.id);
  return { thing, tick: world.tick, boughtAt: row ? row.tick : -1, stepped };
};
