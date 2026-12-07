// The lead's B2594 (2) and (4): the two page rows of tests/world.sal.bodymask.test.ts (the Lab row of B1515 (3) and
// the row of B1913 (2) / B1915 (3)) as they stood before B2568 (2), with the whole game drawn, under the same
// asserts and the same limits (one body each: tests/world.sal.bodymask.helpers.ts). The light rows there draw Sal
// (and, for the Lab row, room.walls and room.beads) only; a group that later comes to stand inside one of a row's
// boxes moves these rows' means and not those. This file belongs in the nights' list of vite.config.ts
// (NIGHT_TESTS): it opens pages and draws the whole game, one file at a time.
import { describe, it } from "vitest";
import { GRADE_ROW, LAB_ROW, gradeRow, labRowAtRest } from "./world.sal.bodymask.helpers";

describe("B1515 (3) Sal rough body in-shader skin mask, the whole game drawn", () => {
  it(`${LAB_ROW} (every group drawn)`, () => labRowAtRest(null), 120_000);
  it(`${GRADE_ROW} (every group drawn)`, () => gradeRow(null), 120_000);
});
