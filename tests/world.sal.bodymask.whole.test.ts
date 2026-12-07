// The lead's B2594 (2): the Lab row of tests/world.sal.bodymask.test.ts (B1515 (3)) as it stood before B2568 (2),
// with the whole game drawn, under the same asserts and the same limit (one body: tests/world.sal.bodymask.helpers.ts).
// The light row there draws Sal, room.walls and room.beads only; a group that later comes to stand inside one of
// the five boxes moves this row's means and not that one's. This file belongs in the nights' list of
// vite.config.ts (NIGHT_TESTS): it opens a page and draws the whole game, one file at a time.
import { describe, it } from "vitest";
import { LAB_ROW, labRowAtRest } from "./world.sal.bodymask.helpers";

describe("B1515 (3) Sal rough body in-shader skin mask, the whole game drawn", () => {
  it(`${LAB_ROW} (every group drawn)`, () => labRowAtRest(null), 120_000);
});
