// TWO DIFFERENT BUYS ON T'S TABLE (the lead's B4150 (3), Dec 8, 2026). An order bought first lies on the
// first place of its list (src/scenes/table/serve-places.json). Counted here: the ordered pairs of orders
// whose second finds no felt place by the whole search (`landingFor`) with the first's outline standing on
// that first place, on T's table as `setPictureT` sets it and no night played. The orders are the ones that
// have a felt place alone (17 today: every order but the boombox, which goes by the floor); a pair of one
// order with itself is counted too (17 x 17 = 289).
//
// MEASURED before any rule for it (the lists as the whole search orders them, the search's own place first;
// tools/table-scratch/rocket-flare/pairs.txt): 125 of 289. On 5d2f75be, with the flare's and the rocket's
// first places moved for each other: 119 of 289. The bar is 0. The row prints the count and every pair left
// out.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { BOUGHT, landingFor, orderKind, roomAt, serveCarry, servePlacesOf, serveSide, serveStart, setPictureT, shapeAt } from "../src/scenes/table";

describe("two buys on T's table: the second finds a felt place with the first on its first place (B4150 (3))", () => {
  it("of the ordered pairs of the orders that have a felt place alone, none leaves the second without a felt place by the search", { timeout: 60_000 }, () => {
    const world = emptyWorld(config, config.seed);
    setPictureT(world.things);
    const onT = world.things.list;
    const items = Object.keys(BOUGHT).filter((item) => orderKind(item) && servePlacesOf(item).length > 0);
    const out: string[] = [];
    let pairs = 0;
    for (const x of items) {
      const xk = orderKind(x)!;
      const first = servePlacesOf(x)[0];
      const standing = [shapeAt(xk, first.at[0], first.at[1], first.yaw)];
      const none: string[] = [];
      for (const y of items) {
        pairs++;
        const yk = orderKind(y)!;
        if (landingFor(onT, yk, serveCarry(yk), standing).on !== "felt") none.push(y);
      }
      if (none.length) out.push(`  after the ${x} at (${first.at[0]}, ${first.at[1]}) turned ${Math.round((first.yaw * 180) / Math.PI)}: ${none.length} find no felt place [${none.join(", ")}]`);
    }
    const left = out.reduce((n, row) => n + Number(/: (\d+) find/.exec(row)![1]), 0);
    console.log(`  PAIRS LEFT OUT on T's table: ${left} of ${pairs} ordered pairs of ${items.length} orders\n${out.join("\n")}`);
    expect(pairs).toBe(items.length * items.length);
    expect(left, "ordered pairs whose second finds no felt place").toBe(0);
  });
});

// A FLOOR UNDER THE FIRST PLACE, in the trial (the lead's B4272, Dec 8, 2026: "the floor is 8 mm for now";
// B4302 (3): "The floor stays 8 mm and is put on the gap to the things, in the trial alone: a row first, seen
// red on the trial's list (the darts 2.01 mm from the ashtray)"). The room is the search's own (`roomAt` on
// T's table as `setPictureT` sets it: the least of the outline's gap to the felt's edge, to everything that
// stands or lies there and of what it sweeps coming down). The fourth number of a row of the file is NOT
// this: it is the room on an empty table. An order none of whose places has the floor keeps its roomiest.
const FLOOR_M = 0.008;
describe("the first place of an order has room on T's table (B4272, B4302 (3))", () => {
  it("every order's first place has 8 mm of room on T's table by the search's own measure, or no place of its list has", () => {
    const world = emptyWorld(config, config.seed);
    setPictureT(world.things);
    const onT = world.things.list;
    const items = Object.keys(BOUGHT).filter((item) => orderKind(item) && servePlacesOf(item).length > 0);
    const out: string[] = [];
    const under: string[] = [];
    for (const item of items) {
      const kind = orderKind(item)!;
      const rooms = servePlacesOf(item).map((p) => roomAt(onT, kind, p.at, p.yaw, serveStart(kind, serveSide(p.at[0]))));
      const first = servePlacesOf(item)[0];
      const most = Math.max(...rooms);
      const held = rooms[0] >= FLOOR_M - 1e-9 || most < FLOOR_M - 1e-9;
      out.push(`  ${item}: first place (${first.at[0]}, ${first.at[1]}) turned ${Math.round((first.yaw * 180) / Math.PI)}: ${(rooms[0] * 1000).toFixed(2)} mm of room on T's table; the most of its ${rooms.length} places ${(most * 1000).toFixed(2)} mm${held ? "" : "  UNDER THE FLOOR"}`);
      if (!held) under.push(`${item} ${(rooms[0] * 1000).toFixed(2)} mm`);
    }
    console.log(`  ROOM OF THE FIRST PLACES on T's table, floor ${FLOOR_M * 1000} mm: ${under.length} of ${items.length} under it\n${out.join("\n")}`);
    expect(items.length).toBeGreaterThanOrEqual(17);
    expect(under, "orders whose first place has less than the floor where a place of their list has it").toEqual([]);
  });
});
