/**
 * WHERE THE PLAYER'S GLASS IS SET DOWN, ASKED WITH NO MARGIN (the lead's B1865 (4), Dec 6, 2026: "The
 * player's glass, a bar with no margin: a free asked place is taken within 10 mm; a taken place is answered by a
 * place no farther than the nearest free place (an oracle on a 5 mm grid) plus 20 mm. Row failing first (today
 * up to 272.0 mm off).").
 *
 * What is read here, on each of four seeds: the table is set up and the hand dealt, the player's glass is
 * taken in the right hand, and the call is asked with three arguments at each place of a grid before him
 * (40 mm apart, x -0.44 to 0.44, z 0.04 to 0.44, 40 mm inside the felt's edge) and at six places named in the
 * table's report of 3:40 PM MT.
 *   THE ORACLE, which knows nothing of the call's search: a place is free when the glass standing there may
 *   stay by the let-go's own rule of the rest (letgo.ts, liesFree: the whole of it on the felt and
 *   LANDING.clearM clear of every thing, the pot's disc and the card places). It is read at the asked place
 *   itself and on a 5 mm grid over the felt; the nearest free place of the grid is the oracle's.
 *   That the oracle's free is the let-go's: the glass let go with no speed 5 mm over each oracle's place
 *   (played ahead, ahead.ts) comes to rest within 10 mm of it.
 *
 * The lead's B1908 (4), Dec 6, 2026: "which free binds: the let-go's own rule (10 mm from every thing, the pot's
 * disc and the five card places, B1658 (1)). One meaning of free, not two. So the bar of B1865 (4) is MET as
 * read ... commit the row as it passes, after you have seen it fail on a made break in a scratch". The row
 * passed when it was written (it was not seen failing on the tree): the answer 272.0 mm from its ask has the
 * oracle's nearest free place 274.6 mm off. THE MADE BREAK, MEASURED on a scratch of 0e6898a1: with a taken ask
 * answered by the glass's home whatever lies nearer (queries.ts, the last line of freePlaceNear turned about)
 * the four "taken place" rows fail, 187 of 187 taken asks farther than the oracle's place and 20 mm.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import { HAND, LANDING, SEAT_NAMES, TABLE, blockersOf, cardOfThing, dealHands, deckCards, footprintOf, freePlaceNear, gapBetween, groundAt, halfOf, liesFree, qLying, restOfLetGo, system, thingById, yawOf } from "../src/scenes/table";

const clock = clockNumbers();
const SEEDS = [1987, 2, 5, 9];
/** A free asked place is taken within this, metres. */
const TAKEN_M = 0.01;
/** A taken place is answered no farther than the oracle's nearest free place and this, metres. */
const OVER_M = 0.02;
/** The oracle's grid, metres. */
const ORACLE_M = 0.005;
const mm = (m: number) => (m * 1000).toFixed(1);
const ASKED: [number, number][] = [[-0.09, 0.34], [0.238, 0.328], [0.01, 0.29], [0.1, 0.3], [-0.2, 0.3], [0, 0.4]];
for (let ix = -11; ix <= 11; ix++) for (let iz = 1; iz <= 11; iz++) if (Math.hypot(ix * 0.04, iz * 0.04) <= TABLE.feltRadius - 0.04) ASKED.push([ix * 0.04, iz * 0.04]);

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
  const glass = thingById(world.things, "glass.You")!;
  const o = HAND.gripOffset;
  const grip: Vec3 = [0.1, TABLE.feltY + 0.25, 0.3];
  world.hands.right.wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] as Quat };
  world.hands.right.holds = glass.id;
  step(12);
  return { world, things: world.things, tick: () => tick, glass };
};
/** The reading of one seed: for each asked place, the answer, whether the asked place is free, and the oracle's nearest free place. */
const read = (seed: number) => {
  const n = setUp(seed);
  expect(n.glass.heldBy, "the glass is in his right hand").toBe("right");
  const q = qLying(yawOf(n.glass.q));
  const standing = (x: number, z: number): Thing => ({ ...n.glass, p: [x, TABLE.feltY + halfOf({ ...n.glass, q, data: { ...n.glass.data, tip: false } }), z], q, heldBy: null, where: "table", data: { ...n.glass.data, tip: false } });
  // liesFree's reading with what the glass must stay clear of made once for the whole grid (liesFree makes it
  // anew at each place: 33,000 places); held against liesFree itself at every asked place and every oracle's place below.
  const blockers = blockersOf(n.things.list, false, new Set([n.glass.id]));
  const clear = LANDING.clearM - 1e-6;
  const freeAt = (x: number, z: number): boolean => {
    if (groundAt(x, z).name !== "felt") return false;
    const poly = footprintOf(standing(x, z));
    let r = 0;
    for (const p of poly) {
      if (Math.hypot(p[0], p[1]) > TABLE.feltRadius + 1e-6) return false;
      r = Math.max(r, Math.hypot(p[0] - x, p[1] - z));
    }
    for (const b of blockers) if (Math.hypot(x - b.c[0], z - b.c[1]) - r - b.r < clear && gapBetween(poly, b.poly) < clear) return false;
    return true;
  };
  const freeByTheLetGo = (x: number, z: number): boolean => liesFree(n.things.list, standing(x, z));
  const grid: [number, number][] = [];
  const m = Math.ceil(TABLE.feltRadius / ORACLE_M);
  for (let ix = -m; ix <= m; ix++) for (let iz = -m; iz <= m; iz++) if (Math.hypot(ix, iz) * ORACLE_M <= TABLE.feltRadius && freeAt(ix * ORACLE_M, iz * ORACLE_M)) grid.push([ix * ORACLE_M, iz * ORACLE_M]);
  const rows = ASKED.map((asked) => {
    const answer = freePlaceNear(n.things, n.glass.id, asked);
    const free = freeAt(asked[0], asked[1]);
    let oracle: [number, number] | null = free ? asked : null;
    let least = free ? 0 : Infinity;
    if (!free) for (const g of grid) {
      const d = Math.hypot(g[0] - asked[0], g[1] - asked[1]);
      if (d < least) { least = d; oracle = g; }
    }
    expect(freeByTheLetGo(asked[0], asked[1]), `the oracle's reading is liesFree's at the asked place (${asked[0]}, ${asked[1]})`).toBe(free);
    if (oracle) expect(freeByTheLetGo(oracle[0], oracle[1]), `the oracle's place (${oracle[0]}, ${oracle[1]}) is free by liesFree`).toBe(true);
    return { asked, answer, free, oracle, least, far: answer ? Math.hypot(answer[0] - asked[0], answer[1] - asked[1]) : Infinity };
  });
  return { n, rows, gridFree: grid.length };
};
const READ = new Map<number, ReturnType<typeof read>>();
/** One reading a seed, made by the first row that asks for it. */
const readingOf = (seed: number) => READ.get(seed) ?? (READ.set(seed, read(seed)), READ.get(seed)!);
const said = (p: readonly [number, number] | null) => (p ? `(${p[0].toFixed(4)}, ${p[1].toFixed(4)})` : "none");

describe("the player's glass asked with no margin (the lead's B1865, 4)", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}: a free asked place is taken within 10 mm`, () => {
      const r = readingOf(seed);
      const free = r.rows.filter((x) => x.free);
      const bad = free.filter((x) => !(x.far <= TAKEN_M));
      const worst = free.reduce((a, x) => (x.far > a.far ? x : a), free[0]!);
      console.log(`MEASURED seed ${seed}, the glass in the hand, no margin: ${r.rows.length} places asked, ${free.length} of them free by the oracle; of those ${bad.length} answered farther than 10 mm; the worst ${mm(worst.far)} mm: asked ${said(worst.asked)} answered ${said(worst.answer)}`);
      expect(free.length, "free places asked").toBeGreaterThan(10);
      expect(bad.map((x) => `asked ${said(x.asked)} answered ${said(x.answer)}, ${mm(x.far)} mm off`), "free asked places answered farther than 10 mm").toEqual([]);
    });
    it(`seed ${seed}: a taken place is answered no farther than the oracle's nearest free place (5 mm grid) and 20 mm`, () => {
      const r = readingOf(seed);
      const taken = r.rows.filter((x) => !x.free);
      const bad = taken.filter((x) => !(x.far <= x.least + OVER_M));
      const over = (x: (typeof taken)[number]) => x.far - x.least;
      const worst = taken.reduce((a, x) => (over(x) > over(a) ? x : a), taken[0]!);
      const farthest = taken.reduce((a, x) => (x.far > a.far ? x : a), taken[0]!);
      const fars = taken.map((x) => x.far).sort((a, b) => a - b);
      const offFelt = r.rows.filter((x) => groundAt(x.asked[0], x.asked[1]).name !== "felt" || Math.hypot(x.asked[0], x.asked[1]) > TABLE.feltRadius).length;
      console.log(
        `MEASURED seed ${seed}: ${taken.length} taken places asked (the oracle's grid holds ${r.gridFree} free places); ${bad.length} answered farther than the oracle's place and 20 mm; ` +
          `the worst: asked ${said(worst.asked)} answered ${said(worst.answer)} ${mm(worst.far)} mm off, the oracle's ${said(worst.oracle)} ${mm(worst.least)} mm off, ${mm(over(worst))} mm over; ` +
          `the farthest answer ${mm(farthest.far)} mm: asked ${said(farthest.asked)} answered ${said(farthest.answer)}, the oracle's ${said(farthest.oracle)} ${mm(farthest.least)} mm off; ` +
          `from ask to answer over the ${taken.length}: the middle ${mm(fars[Math.floor(fars.length / 2)]!)} mm, the 90th in 100 ${mm(fars[Math.ceil(fars.length * 0.9) - 1]!)} mm, the worst ${mm(fars[fars.length - 1]!)} mm; ${offFelt} of the ${r.rows.length} asks lie over the rail or off the felt`,
      );
      expect(taken.length, "taken places asked").toBeGreaterThan(10);
      expect(bad.map((x) => `asked ${said(x.asked)} answered ${said(x.answer)} ${mm(x.far)} mm off; the oracle's ${said(x.oracle)} ${mm(x.least)} mm off`), "taken places answered farther than the oracle's nearest free place and 20 mm").toEqual([]);
    });
    it(`seed ${seed}: the oracle's free is the let-go's: let go with no speed 5 mm over each oracle's place the glass comes to rest within 10 mm of it`, () => {
      const r = readingOf(seed);
      const seen = new Set<string>();
      let worst = 0;
      let count = 0;
      const bad: string[] = [];
      for (const x of r.rows) {
        if (!x.oracle || seen.has(said(x.oracle))) continue;
        seen.add(said(x.oracle));
        const from: Vec3 = [x.oracle[0], TABLE.feltY + 0.005 + halfOf(r.n.glass), x.oracle[1]];
        const rest = restOfLetGo(r.n.things, r.n.glass.id, from, [0, 0, 0], r.n.tick())!;
        const off = Math.hypot(rest.at[0] - x.oracle[0], rest.at[2] - x.oracle[1]);
        count++;
        worst = Math.max(worst, off);
        if (!(off <= TAKEN_M)) bad.push(`${said(x.oracle)} rests ${mm(off)} mm off at (${rest.at[0].toFixed(4)}, ${rest.at[2].toFixed(4)})`);
      }
      console.log(`MEASURED seed ${seed}: ${count} oracle's places let go over; ${bad.length} rest farther than 10 mm; the worst ${mm(worst)} mm`);
      expect(bad, "oracle's places the let-go does not leave the glass at").toEqual([]);
    });
  }
});
