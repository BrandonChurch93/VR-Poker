/**
 * THE HOUSE CARD PUSHED TO ITS LEFT STOPS AT THE ASHTRAY (the lead's B1829 (2b), Dec 6, 2026: "a row first for
 * the push that stops at the ashtray, then its mend").
 *
 * Since the card lies at (0.010, 0.29) (B1768, 4; neither its place nor the ashtray moves, B1795, 2) its left
 * corner is 7.0 mm from the ashtray's outline. A hand that pushes it to the left: the card shoved stops at what
 * lies beside it (B1342, 3) and pushes nothing (B357). The hand here comes from the card's right at 0.2, 0.5 and
 * 2 m/s and stops 0.15 m from where it started, 0.2 m short of the ashtray, so that the hand itself meets
 * nothing but the card.
 * What is read: the card goes to the left and stops; its outline is never nearer the ashtray's than
 * REST_CLEAR_M; it lies flat at its own height; the ashtray and every other thing is where it was to 1e-9 m.
 * MEASURED on dcb78e7a, the same at the three speeds: the card goes 3.19 mm and lies 4.34 mm from the ashtray.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Vec3, type World } from "../src/core/world";
import { HAND, REST_CLEAR_M, footprintOf, gapBetween, halfOf, placeOf, system, thingById, tipped } from "../src/scenes/table";

const clock = clockNumbers();
const setHand = (world: World, side: HandSide, grip: Vec3) => {
  const o = HAND.gripOffset;
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
  world.hands[side].holds = null;
};
const mm = (m: number) => (m * 1000).toFixed(2);

describe("the house card pushed to its left stops at the ashtray (the lead's B1829, 2b)", () => {
  for (const speed of [0.2, 0.5, 2])
    it(`pushed to the left at ${speed} m/s it stops short of the ashtray and moves nothing`, () => {
      const world = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      system.init(world, ctx);
      let tick = 0;
      const step = (ticks = 1) => {
        for (let i = 0; i < ticks; i++, tick++) {
          world.tick = tick;
          system.step(world, stillInputs(tick, config), tick, ctx);
        }
      };
      const card = thingById(world.things, "house_card")!;
      const ashtray = thingById(world.things, "ashtray")!;
      const home = placeOf("house_card").at;
      expect(Math.hypot(card.p[0] - home[0], card.p[2] - home[1]), "the card starts at its place").toBeLessThan(1e-9);
      const gap = () => gapBetween(footprintOf(card), footprintOf(ashtray));
      const gapAtStart = gap();
      const was = new Map(world.things.list.filter((g) => g !== card).map((g) => [g.id, [...g.p]]));
      const y0 = card.p[1];
      const y = card.p[1] + halfOf(card) + 0.005;
      let x = card.p[0] + 0.2;
      setHand(world, "left", [1.5, 1.2, 1.5]);
      setHand(world, "right", [x, y, card.p[2]]);
      step(1);
      let least = gapAtStart;
      const ticks = Math.round((0.15 / speed) * clock.tickHz);
      for (let k = 0; k < ticks; k++) {
        x -= speed / clock.tickHz;
        setHand(world, "right", [x, y, card.p[2]]);
        step(1);
        least = Math.min(least, gap());
      }
      setHand(world, "right", [1.5, 1.2, 1.5]);
      for (let k = 0; k < 120; k++) {
        step(1);
        least = Math.min(least, gap());
      }
      const went = home[0] - card.p[0];
      console.log(`[cardstop] ${speed} m/s: the card went ${mm(went)} mm to the left, ${mm(Math.abs(card.p[2] - home[1]))} mm along z; from the ashtray's outline ${mm(gapAtStart)} mm at the start, ${mm(least)} mm at the least, ${mm(gap())} mm at the end`);
      // it was pushed, and it stopped short of the ashtray
      expect(went, "how far the card went to the left, metres").toBeGreaterThan(0.001);
      expect(went, "how far the card went to the left, metres").toBeLessThan(gapAtStart);
      expect(least, "the least gap from the card's outline to the ashtray's, metres").toBeGreaterThanOrEqual(REST_CLEAR_M - 1e-9);
      // it lies flat at its own height, at rest
      expect(Math.abs(card.p[1] - y0), "the card's height changed, metres").toBeLessThan(1e-9);
      expect(tipped(card), "the card tipped").toBe(false);
      expect(Math.hypot(card.v[0], card.v[1], card.v[2]), "the card's speed at the end, m/s").toBeLessThan(1e-9);
      // it pushed nothing (B357)
      const moved = world.things.list.filter((g) => g !== card && Math.hypot(g.p[0] - was.get(g.id)![0]!, g.p[1] - was.get(g.id)![1]!, g.p[2] - was.get(g.id)![2]!) > 1e-9).map((g) => g.id);
      expect(moved, "things that moved beside the card").toEqual([]);
    });
});
