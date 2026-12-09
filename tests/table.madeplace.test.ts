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
//
// TWO MORE ROWS (the lead's B5187 (10), Dec 9, 2026). His bar: a thing made out of a bought thing comes to rest
// on the felt and no nearer than the table's own 3 mm to any standing thing, wherever a clear place lies on the
// grid; where none lies, the place as before, each such case counted in the print. The second row plays a
// print made while a thing lies at the place the search would find. The third: the camera set down by the
// player's hand, where the print would be made on the player's card places, in the pot's disc or past the line
// though a place clear of those lies on the grid.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing } from "../src/core/world";
import { TABLE, footprintOf, gapBetween, kindOf, makeThing, system } from "../src/scenes/table";
import { orderKind, servePlacesOf, serveSide, serveStart } from "../src/scenes/table/bought";
import { firstClear, shapeAt } from "../src/scenes/table/landing";
import { qAxis } from "../src/scenes/table/kinds";
import { LINE, REST_CLEAR_M, ROWS, rowPlace } from "../src/scenes/table/layout";

const clock = clockNumbers();
const USES = 7;
type Read = { said: string; served: boolean; stays: boolean; made: number; nearMade: number; nearRest: number; least: number; leastAt: string; farthest: number; firstAt: readonly [number, number]; fixedGap: number; fixedAt: string; pastLine: number };

const read = (item: string, madeKind: string, place: { at: readonly number[]; yaw: number }, also: readonly (readonly [string, number, number])[] = []): Read => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; world.shop.made = []; } };
  step(3);
  // Whether the serve takes this place on the table as it lies now (firstClear asked for this place alone).
  const order = orderKind(item)!;
  const served = firstClear(world.things.list, order, [{ at: [place.at[0]!, place.at[1]!], yaw: place.yaw, room: Infinity }], (at) => serveStart(order, serveSide(at[0]))).landing !== null;
  const from = makeThing(world.things, item, [place.at[0]!, TABLE.feltY + kindOf(item).size[1] / 2, place.at[1]!], { id: "bought.1", owner: "You", q: qAxis([0, 1, 0], place.yaw), data: { bought: "bought.1", item } });
  also.forEach(([kind, x, z], n) => makeThing(world.things, kind, [x, TABLE.feltY + kindOf(kind).size[1] / 2, z], { id: `also.${n}`, owner: "Donnie" }));
  step(30);
  const said = `${item} at (${place.at[0]}, ${place.at[1]}) turned ${((place.yaw * 180) / Math.PI).toFixed(0)}`;
  const out: Read = { said, served, stays: Math.hypot(from.p[0] - place.at[0]!, from.p[2] - place.at[1]!) < 0.001, made: 0, nearMade: 0, nearRest: 0, least: Infinity, leastAt: "none", farthest: 0, firstAt: [NaN, NaN], fixedGap: Infinity, fixedAt: "none", pastLine: 0 };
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
      if (n === 1) out.firstAt = [t.p[0], t.p[2]];
      // The places kept clear whether anything lies in them or not, by this file's own reckoning: the player's
      // five card places (a card's outline at each place of his row), the pot's disc, and the line.
      const mine = footprintOf(t);
      for (let slot = 0; slot < 5; slot++) {
        const at = rowPlace("You", slot);
        const gap = gapBetween(mine, shapeAt(kindOf("card"), at[0], at[1], ROWS.You.yaw));
        if (gap < out.fixedGap) { out.fixedGap = gap; out.fixedAt = `the player's card place ${slot}`; }
      }
      const disc = Math.min(...mine.map((c) => Math.hypot(c[0], c[1]))) - LINE.potDiscRadius;
      if (disc < out.fixedGap) { out.fixedGap = disc; out.fixedAt = "the pot's disc"; }
      if (Math.hypot(t.p[0], t.p[2]) < LINE.radius) out.pastLine++;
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
    it(`${item}: at each place of its served list that the serve takes on the set table, no ${madeKind} of ${USES} is made or comes to rest nearer than 3 mm to a thing it was not made out of`, () => {
      const reads = servePlacesOf(item).map((place) => read(item, madeKind, place));
      const stay = reads.filter((r) => r.stays);
      const served = stay.filter((r) => r.served);
      // Where no clear place lies on the grid the thing takes the place as before (the lead's B5187, 10): counted.
      const asBefore = stay.reduce((sum, r) => sum + r.nearMade, 0);
      console.log(`MEASURED the table alone, the set table, ${item}: ${reads.length} places of its list, the ${item} stays where laid at ${stay.length}, the serve takes ${served.length} of them there; made at the place as before for want of a clear one: ${asBefore} of ${stay.length * USES}, ${served.reduce((sum, r) => sum + r.nearMade, 0)} of them at a place the serve takes:\n  ${reads.map((r) => (r.stays ? `${r.said}${r.served ? ", TAKEN by the serve" : ", not taken by the serve on the set table"}: ${r.made} made; nearer than ${REST_CLEAR_M * 1000} mm to another thing when made ${r.nearMade}, at rest ${r.nearRest}; the least ${(r.least * 1000).toFixed(2)} mm (${r.leastAt}); made at the most ${(r.farthest * 1000).toFixed(1)} mm from the ${item}'s outline` : `${r.said}: the ${item} does not stay where laid on the set table, not read`)).join("\n  ")}`);
      expect(served.length, "places the serve takes").toBeGreaterThan(0);
      for (const r of stay) expect(r.made, `${r.said}: things made`).toBe(USES);
      for (const r of served) {
        expect(r.nearMade, `${r.said}: made nearer than 3 mm to another thing (the least ${(r.least * 1000).toFixed(2)} mm, ${r.leastAt})`).toBe(0);
        expect(r.nearRest, `${r.said}: at rest nearer than 3 mm to another thing (the least ${(r.least * 1000).toFixed(2)} mm, ${r.leastAt})`).toBe(0);
      }
    });
  }

  it("the camera at its first place with a thing lying where the print would be made: a die under the first place found, a man's stack along the only clear strip; the print is made and rests 3 mm or more from every thing", () => {
    // MEASURED on the set table (a 5 mm grid, both turns of the print): beside the camera at (0.21, 0.13) a print
    // lies clear of the things and the fixed places in one strip only, x 0.150, z 0.2555 to 0.315, between the
    // house card (6.00 mm) and the player's glass (8.19 mm). The search's first place there is (0.150, 0.2555).
    const camera = servePlacesOf("camera")[0]!;
    const bare = read("camera", "print", camera);
    expect(bare.nearMade + bare.nearRest, "nothing more on the table").toBe(0);
    expect(bare.firstAt[0]).toBeCloseTo(0.15, 6);
    expect(bare.firstAt[1]).toBeCloseTo(0.2555, 6);
    const lines = [`nothing more: the first print made at (${bare.firstAt[0].toFixed(4)}, ${bare.firstAt[1].toFixed(4)}), the least ${(bare.least * 1000).toFixed(2)} mm (${bare.leastAt})`];
    let asBefore = 0;
    for (const [what, kind, x, z] of [["a die at the strip's near end", "die", 0.15, 0.213], ["a stack of Donnie's along the strip", "stack", 0.15, 0.2855]] as const) {
      const r = read("camera", "print", camera, [[kind, x, z]]);
      asBefore += r.nearMade;
      lines.push(`${what}, (${x}, ${z}): ${r.made} made, the first at (${r.firstAt[0].toFixed(4)}, ${r.firstAt[1].toFixed(4)}), ${(Math.hypot(r.firstAt[0], r.firstAt[1]) * 1000).toFixed(0)} mm from the table's middle; nearer than 3 mm to a thing when made ${r.nearMade}, at rest ${r.nearRest}; the least ${(r.least * 1000).toFixed(2)} mm (${r.leastAt}); past the line ${r.pastLine} of ${USES}; from ${r.fixedAt} ${(r.fixedGap * 1000).toFixed(1)} mm`);
      expect(r.stays, `${what}: the camera stays`).toBe(true);
      expect(r.made, `${what}: prints made`).toBe(USES);
      expect(Math.hypot(r.firstAt[0] - bare.firstAt[0], r.firstAt[1] - bare.firstAt[1]), `${what}: the print is made somewhere else`).toBeGreaterThan(0.005);
      expect(r.nearMade, `${what}: made nearer than 3 mm to another thing (${r.leastAt})`).toBe(0);
      expect(r.nearRest, `${what}: at rest nearer than 3 mm to another thing (${r.leastAt})`).toBe(0);
    }
    console.log(`MEASURED the table alone, the set table, the camera at (${camera.at[0]}, ${camera.at[1]}); made at the place as before for want of a clear one: ${asBefore}:\n  ${lines.join("\n  ")}`);
  });

  it("the camera set down by the player's hand before his cards: no print is made on his card places, in the pot's disc or past the line where a place clear of those lies on the grid", () => {
    // Forty-nine places on the player's side, x -0.3 to 0.3 by 0.1, z 0.18 to 0.36 by 0.03; read where the
    // camera stays where it was set down (48). MEASURED before the mend (the search read the things alone): a
    // print within 3 mm of a card place of his or of the pot's disc, or past the line, at 41 of the 48; at
    // (0, 0.24), (0, 0.3) and (-0.1, 0.21) on his card places, 0.0 mm. After: at 11 of the 48, where no place
    // clear of those lies on the grid; at the three named, 70.0, 70.0 and 11.3 mm clear.
    const HELD: readonly (readonly [number, number])[] = [[0, 0.24], [0, 0.3], [-0.1, 0.21]];
    let places = 0, kept = 0, inThing = 0;
    for (let i = -3; i <= 3; i++) for (let k = 0; k <= 6; k++) {
      const r = read("camera", "print", { at: [i * 0.1, 0.18 + k * 0.03], yaw: 0 });
      if (!r.stays) continue;
      places++;
      if (r.fixedGap < REST_CLEAR_M - 1e-9 || r.pastLine > 0) kept++;
      if (r.nearMade + r.nearRest > 0) inThing++;
    }
    const lines: string[] = [];
    for (const [x, z] of HELD) {
      const r = read("camera", "print", { at: [x, z], yaw: 0 });
      lines.push(`${r.said}: the first print at (${r.firstAt[0].toFixed(4)}, ${r.firstAt[1].toFixed(4)}); from ${r.fixedAt} ${(r.fixedGap * 1000).toFixed(1)} mm; past the line ${r.pastLine} of ${USES}; the least to a thing ${(r.least * 1000).toFixed(2)} mm (${r.leastAt})`);
    }
    console.log(`MEASURED the table alone, the set table, the camera set down at ${places} places on the player's side: the prints within 3 mm of a card place of his or of the pot's disc, or past the line, at ${kept}; nearer than 3 mm to a thing at ${inThing}\n  ${lines.join("\n  ")}`);
    for (const [x, z] of HELD) {
      const r = read("camera", "print", { at: [x, z], yaw: 0 });
      expect(r.stays, r.said).toBe(true);
      expect(r.made, r.said).toBe(USES);
      expect(r.fixedGap, `${r.said}: from ${r.fixedAt}`).toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
      expect(r.pastLine, `${r.said}: past the line`).toBe(0);
      expect(r.nearMade + r.nearRest, `${r.said}: nearer than 3 mm to a thing (${r.leastAt})`).toBe(0);
    }
    expect(inThing, "places where a print is nearer than 3 mm to a thing").toBe(0);
  });

  it("the camera in the player's hand, which is how a real player shoots (the shop's builder's reading of src/shop/hears.ts, Dec 9, 2026): every print of 7 comes to rest on the felt, 3 mm or more from every thing", () => {
    // The camera written as held, as tests/table.made writes a held thing (heldBy, where "hand", its place), at
    // six places of the hand. MEASURED on the line 26d2d379, where the print is made 126 mm from the camera's
    // middle toward the player and falls: over the player's glass 7 of 7 at rest with the outline in glass.You;
    // over the ashtray 7 of 7 on the player's stack; before the player's eye 7 of 7 on the floor. No bar is made
    // here for how far from the camera a print first shows (MEASURED with the search: 125 to 196 mm from its
    // middle), nor for a print at rest on a card place of the player's (before the eye: 7 of 7); both printed.
    const eye = config.seat.eyeHeightM - TABLE.feltY;
    const HANDS: readonly (readonly [string, number, number, number])[] = [["right of the pot", 0.21, 0.25, 0.25], ["over the player's glass", 0.238, 0.25, 0.328], ["over the pot", 0, 0.25, 0], ["over the player's cards", 0, 0.2, 0.42], ["over the ashtray", -0.31, 0.2, 0.17], ["before the player's eye", 0.1, eye - 0.05, 0.6]];
    const lines: string[] = [];
    for (const [name, x, up, z] of HANDS) {
      const world = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      system.init(world, ctx);
      let tick = 0;
      const camera = (): Thing | undefined => world.things.list.find((g) => g && g.id === "bought.1");
      // The hand keeps it: written again after every step, as the things' step leaves a thing a hand holds.
      const keep = (): void => { const c = camera(); if (c) { c.heldBy = "right"; c.where = "hand"; c.p = [x, TABLE.feltY + up, z]; } };
      const step = (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); world.shop.gone = []; world.shop.made = []; keep(); } };
      step(3);
      makeThing(world.things, "camera", [0.21, TABLE.feltY + kindOf("camera").size[1] / 2, 0.13], { id: "bought.1", owner: "You", data: { bought: "bought.1", item: "camera" } });
      keep();
      step(10);
      let farMade = 0;
      const made: Thing[] = [];
      for (let n = 1; n <= USES; n++) {
        world.shop.made = [{ id: `made.${n}`, kind: "print", count: 1, from: "bought.1" }];
        step(1);
        const t = world.things.list.find((g) => g && g.id === `made.${n}`);
        if (t) {
          made.push(t);
          farMade = Math.max(farMade, Math.hypot(t.p[0] - x, t.p[2] - z));
        }
        step(90);
      }
      step(240);
      let offFelt = 0, near = 0, least = Infinity, leastAt = "none", onCards = 0;
      for (const t of made) {
        const mine = footprintOf(t);
        if (t.where !== "table" || Math.abs(t.p[1] - kindOf("print").size[1] / 2 - TABLE.feltY) > 0.02 || mine.some((c) => Math.hypot(c[0], c[1]) > TABLE.feltRadius)) offFelt++;
        for (const g of world.things.list) {
          if (!g || g === t || g.id === "bought.1" || g.where !== "table" || g.heldBy !== null || g.data?.from === "bought.1") continue;
          const gap = gapBetween(mine, footprintOf(g));
          if (gap < least) { least = gap; leastAt = g.id; }
          if (gap < REST_CLEAR_M - 1e-9) near++;
        }
        for (let slot = 0; slot < 5; slot++) {
          const at = rowPlace("You", slot);
          if (gapBetween(mine, shapeAt(kindOf("card"), at[0], at[1], ROWS.You.yaw)) < REST_CLEAR_M - 1e-9) { onCards++; break; }
        }
      }
      lines.push(`${name}, the camera at (${x}, ${z}) ${Math.round(up * 1000)} mm over the felt: ${made.length} made, the farthest ${(farMade * 1000).toFixed(0)} mm from the camera's middle seen from above; at rest not on the felt ${offFelt}, pairs nearer than 3 mm to a thing ${near} (the least ${(least * 1000).toFixed(2)} mm, ${leastAt}), on a card place of the player's ${onCards}`);
      expect(made.length, `${name}: prints made`).toBe(USES);
      expect(offFelt, `${name}: prints at rest not on the felt`).toBe(0);
      expect(near, `${name}: pairs of a print and a thing nearer than 3 mm at rest (the least ${(least * 1000).toFixed(2)} mm, ${leastAt})`).toBe(0);
    }
    console.log(`MEASURED the table alone, the set table, the camera held:\n  ${lines.join("\n  ")}`);
  });
});
