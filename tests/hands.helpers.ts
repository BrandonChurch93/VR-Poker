// Shared set-up for the hands' tests.
import type { World } from "../src/core/world";
import { setPictureT } from "../src/scenes/table/setup";

/**
 * Picture T on a table set once. The table's own system sets the table when the engine is made, and setPictureT sets
 * one more on top of what is there: called straight after createEngine it leaves 274 things under 201 names, two of
 * each placed thing in one place, which push each other apart as soon as a hand comes by (MEASURED Dec 4, 2026,
 * ruling B357). The list is emptied first, as the table's own init does, so there is one of each.
 */
export const setPictureTOnce = (world: World): void => {
  world.things.list = [];
  world.things.made = {};
  setPictureT(world.things);
};
