// WHERE A THING MADE OUT OF A BOUGHT THING THAT STAYS IS MADE (a print out of the camera, one cracker off the
// string; src/scenes/table/bought.ts, `makeMade`). A row made on the shop's builder's measure (his mail of Dec 9,
// 2026, 10:09 AM MT, on the joined tip 4c7230e3, a whole night of night.later: each print the camera makes is made
// with its outline 20.8 mm inside the outline of glass.You, 7 of 7 prints) and read again here by another road.
// The bar is the table's own REST_CLEAR_M (3 mm), not yet ruled by the lead.
//
// THE READ. The table alone on the set table (system.init), the shop's slice written by hand as in
// tests/table.made. The bought thing is laid at rest at each place of its served list in the place's turn
// (src/scenes/table/serve-places.json through servePlacesOf). A place is read only where the bought thing stays
// where it was laid on the set table (it moves less than 1 mm in 30 ticks). NOT EVERY PLACE READ IS ONE THE
// SERVE TAKES ON THE SET TABLE (MEASURED, firstClear asked for each place alone): the camera's first and fourth,
// (0.21, 0.13) and (0.21, 0.15), and the string's first and sixth, (0.21, 0.15) and (0.22, 0.16), are; the rest
// are the list's places for a felt the things of T's key have left (serve-list.ts, C and D), and on the set table
// the keys, the ashtray, the bottle or a die stand in the way to them. They are read all the same: a bought
// thing lies wherever the player's hand sets it down. Seven uses, 91 ticks apart, one thing made a use. Each made thing's outline from above (footprintOf) is read against the
// outline of every thing on the table no hand holds that is not the bought thing and not made out of it
// (gapBetween), on the tick it is made and again 240 ticks after the last use.
//
// MEASURED on 26d2d379 before the mend: the camera at (0.21, 0.13) and at (0.21, 0.15): 7 of 7 prints made and
// at rest 0.00 mm from glass.You (the print's far edge at z 0.309, the glass's outline from z 0.289: 20 mm in);
// at (-0.31, 0.17) turned 75: 7 of 7 made 0.00 mm from the ashtray and at rest 0.00 mm from stack.You.0 or the
// ashtray; at (0.32, 0.17) turned 105: 20.70 mm from dice.1, clear. The string at (-0.33, 0.16) and
// (0.34, 0.16): the first cracker made 10.12 and 9.09 mm clear, then two of seven at rest 0.00 mm from the
// ashtray and from the whiskey bottle, pushed there by the crackers made on the same spot after them. At the two
// places the serve takes on the set table the string's crackers were clear before the mend too (18.24 and
// 8.24 mm the least): what the serve itself brings about on the set table is the camera's prints in the glass.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing } from "../src/core/world";
import { TABLE, footprintOf, gapBetween, kindOf, makeThing, system } from "../src/scenes/table";
import { servePlacesOf } from "../src/scenes/table/bought";
import { qAxis } from "../src/scenes/table/kinds";
import { REST_CLEAR_M } from "../src/scenes/table/layout";

const clock = clockNumbers();
const USES = 7;
type Read = { said: string; stays: boolean; made: number; nearMade: number; nearRest: number; least: number; leastAt: string; farthest: number };

const read = (item: string, madeKind: string, place: { at: readonly number[]; yaw: number }): Read => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; world.shop.made = []; } };
  step(3);
  const from = makeThing(world.things, item, [place.at[0]!, TABLE.feltY + kindOf(item).size[1] / 2, place.at[1]!], { id: "bought.1", owner: "You", q: qAxis([0, 1, 0], place.yaw), data: { bought: "bought.1", item } });
  step(30);
  const said = `${item} at (${place.at[0]}, ${place.at[1]}) turned ${((place.yaw * 180) / Math.PI).toFixed(0)}`;
  const out: Read = { said, stays: Math.hypot(from.p[0] - place.at[0]!, from.p[2] - place.at[1]!) < 0.001, made: 0, nearMade: 0, nearRest: 0, least: Infinity, leastAt: "none", farthest: 0 };
  if (!out.stays) return out;
  const nearest = (t: Thing): { gap: number; id: string } => {
    let best = { gap: Infinity, id: "none" };
    const mine = footprintOf(t);
    for (const g of world.things.list) {
      if (!g || g === t || g === from || g.where !== "table" || g.heldBy !== null || g.data?.from === from.id) continue;
      const gap = gapBetween(mine, footprintOf(g));
      if (gap < best.gap) best = { gap, id: g.id };
    }
    return best;
  };
  const note = (t: Thing, when: string): boolean => {
    const near = nearest(t);
    if (near.gap < out.least) { out.least = near.gap; out.leastAt = `${t.id} ${when}, from ${near.id}`; }
    return near.gap < REST_CLEAR_M - 1e-9;
  };
  const made: Thing[] = [];
  for (let n = 1; n <= USES; n++) {
    world.shop.made = [{ id: `made.${n}`, kind: madeKind, count: 1, from: "bought.1" }];
    step(1);
    const t = world.things.list.find((g) => g && g.id === `made.${n}`);
    if (t) {
      made.push(t);
      out.farthest = Math.max(out.farthest, gapBetween(footprintOf(t), footprintOf(from)));
      if (note(t, "when made")) out.nearMade++;
    }
    step(90);
  }
  step(240);
  out.made = made.length;
  for (const t of made) if (note(t, "at rest")) out.nearRest++;
  return out;
};

describe("where a thing made out of a bought thing that stays is made", () => {
  for (const [item, madeKind] of [["camera", "print"], ["firecrackers", "firecracker"]] as const) {
    it(`${item}: at each place of its served list where it stays, no ${madeKind} of ${USES} is made or comes to rest nearer than 3 mm to a thing it was not made out of`, () => {
      const reads = servePlacesOf(item).map((place) => read(item, madeKind, place));
      const stay = reads.filter((r) => r.stays);
      console.log(`MEASURED the table alone, the set table, ${item}: ${reads.length} places of its list, the ${item} stays where laid at ${stay.length}:\n  ${reads.map((r) => (r.stays ? `${r.said}: ${r.made} made; nearer than ${REST_CLEAR_M * 1000} mm to another thing when made ${r.nearMade}, at rest ${r.nearRest}; the least ${(r.least * 1000).toFixed(2)} mm (${r.leastAt}); made at the most ${(r.farthest * 1000).toFixed(1)} mm from the ${item}'s outline` : `${r.said}: the ${item} does not stay where laid on the set table, not read`)).join("\n  ")}`);
      expect(stay.length, "places read").toBeGreaterThan(0);
      for (const r of stay) {
        expect(r.made, `${r.said}: things made`).toBe(USES);
        expect(r.nearMade, `${r.said}: made nearer than 3 mm to another thing (the least ${(r.least * 1000).toFixed(2)} mm, ${r.leastAt})`).toBe(0);
        expect(r.nearRest, `${r.said}: at rest nearer than 3 mm to another thing (the least ${(r.least * 1000).toFixed(2)} mm, ${r.leastAt})`).toBe(0);
      }
    });
  }
});
