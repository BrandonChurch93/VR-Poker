/**
 * THE PLACE THE HAND IS TOLD AND THE PLACE THE LET-GO TAKES ARE ONE PLACE (the lead's B2061, Dec 6, 2026: "At
 * x = -0.4, by a man's money: a stack let go at (-0.4, 0.08) lies there, 0.0 mm off. Let go at (-0.4, 0.07),
 * the hand holding it right over the place, freePlace names that place and the let-go takes it to (-0.2440,
 * 0.0730), 156.0 mm away. A 10 mm move of the pointer moves the rest by 156 mm." "Yours: one function gives
 * both answers. Row first, failing: for the stack and the keys, at every place of a 10 mm grid over the felt
 * the hand can reach, the place freePlace names and the place the let-go takes lie within 1.0 mm. Then the
 * mend in its own commit. By B1951 (4) the let-go's answer is the right one by a man's money: freePlaceNear
 * takes the same keep-out."). The finding is the hands' builder's, MEASURED by him on 2a4e5d44.
 *
 * WHAT IS HELD: a stack of the player's and the keys, each in his right hand after the deal (the stroke of
 * tests/table.namedplace but for its last tick). For every place of a 10 mm grid on the felt (every place
 * within the felt's radius: more than the hand can reach, none left out): the place freePlaceNear names for
 * it (the question the hand asks), and the place the let-go takes when that place is named to it (letGoPlace,
 * what releaseTo asks), lie within 1.0 mm. Where freePlaceNear names none, the let-go takes none.
 * The grid is read in bands of x so that no row runs near the 30 s a test has.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type ThingsSlice, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import * as table from "../src/scenes/table";
import { HAND, SEAT_NAMES, TABLE, cardOfThing, dealHands, deckCards, freePlaceNear, halfOf, system, thingById } from "../src/scenes/table";

const clock = clockNumbers();
const SEED = 2;
const GRID_M = 0.01;
const WITHIN_M = 0.001;
const STROKE = { ticks: 5, stepM: 2.0 / 60, overM: 0.03 };
const said = (p: readonly [number, number] | null) => (p ? `(${p[0].toFixed(4)}, ${p[1].toFixed(4)})` : "none");

/** What the let-go takes for a named place (queries.ts, letGoPlace). */
const taken = (things: ThingsSlice, id: string, at: readonly [number, number]): [number, number] | null => {
  const own = (table as unknown as { letGoPlace?: typeof freePlaceNear }).letGoPlace;
  expect(own, "the table has the let-go's own call").toBeDefined();
  return own!(things, id, at);
};

const setUp = (seed: number) => {
  const world: World = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
  };
  step(5);
  const deck = deckCards(world.things).reverse().map(cardOfThing);
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((k) => deck[k * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
  step(dealHands(world.things, hands, SEAT_NAMES, 0, clock, 1 / clock.tickHz) + 2);
  return { world, things: world.things, step };
};
const WHAT = ["a stack", "the keys"] as const;
/** The thing in his right hand, brought before him and stroked toward the middle but for the last tick. */
const inHand = (what: (typeof WHAT)[number]) => {
  const n = setUp(SEED);
  const id = what === "the keys" ? "keys" : n.things.list.find((g) => g.kind === "stack" && g.owner === "You" && g.where === "table")!.id;
  const t = thingById(n.things, id)!;
  const y = TABLE.feltY + STROKE.overM + halfOf(t);
  const o = HAND.gripOffset;
  const gripAt = (at: Vec3) => {
    n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] as Quat };
  };
  const at = (k: number): Vec3 => [0, y, 0.3 - (0.02 + k * STROKE.stepM)];
  gripAt(at(0));
  n.world.hands.right.holds = id;
  n.step(12);
  expect(t.heldBy, `${what} is in his right hand`).toBe("right");
  for (let k = 1; k < STROKE.ticks; k++) { gripAt(at(k)); n.step(); }
  return { things: n.things, id };
};

/** The grid's x in bands, each a row of its own. */
const BANDS: [number, number][] = [[-52, -27], [-26, -14], [-13, -1], [0, 13], [14, 26], [27, 52]];

describe("the place the hand is told and the place the let-go takes are one place (queries.ts; the lead's B2061)", () => {
  for (const what of WHAT) for (const [x0, x1] of BANDS) it(`${what}, seed ${SEED}, the grid's x from ${x0 * 10} to ${x1 * 10} mm: at every place of a 10 mm grid on the felt the place freePlaceNear names and the place the let-go takes for it lie within 1.0 mm`, () => {
    const { things, id } = inHand(what);
    const apart: { said: string; mm: number }[] = [];
    let places = 0;
    let none = 0;
    for (let ix = x0; ix <= x1; ix++) for (let iz = -52; iz <= 52; iz++) {
      const p: [number, number] = [ix * GRID_M, iz * GRID_M];
      if (Math.hypot(p[0], p[1]) > TABLE.feltRadius) continue;
      places++;
      const told = freePlaceNear(things, id, p);
      const takes = told ? taken(things, id, told) : taken(things, id, p);
      if (!told) none++;
      const mm = told && takes ? Math.hypot(told[0] - takes[0], told[1] - takes[1]) * 1000 : told || takes ? Infinity : 0;
      if (!(mm <= WITHIN_M * 1000)) apart.push({ said: `asked ${said(p)}: told ${said(told)}, the let-go takes ${said(takes)}, ${mm.toFixed(1)} mm apart`, mm });
    }
    apart.sort((a, b) => b.mm - a.mm);
    console.log(`MEASURED ${what}, seed ${SEED}, x ${x0 * 10} to ${x1 * 10} mm: ${places} places of the grid on the felt; told none at ${none}; told one place and taken to another over 1.0 mm away at ${apart.length}${apart.length ? `; the farthest: ${apart[0]!.said}` : ""}`);
    expect(places, "places of the grid read (the count counts)").toBeGreaterThan(100);
    expect(apart.map((a) => a.said), "places where the hand is told one place and the let-go takes another").toEqual([]);
  });
});
