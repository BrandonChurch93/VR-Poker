// THE PLAYER'S OWN FAN, A TRIAL (the lead's B1235, 2, Dec 5, 2026): "H5 opens five cards 74.4 degrees, ours 45.8
// (FAN.step 0.2 rad ...). Try 0.33 rad a card for the player's fan, the men's fans untouched". Read here in Node, no
// picture: the turn between the first card's long edge and the last's in the player's hand and in each man's, on a
// night dealt as the game deals it. Whether each corner index shows and whether the thumb covers one is the hands'
// unit's reading on the drawn pictures, not this file's.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Pose, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import { FAN, FAN_ID, HAND, SEAT_NAMES, TABLE, cardOfThing, cardsAt, dealHands, deckCards, eyesOf, faceOf, fanCardPose, fanStepOf, holdPoseOf, pickUpRow, system } from "../src/scenes/table";

const clock = clockNumbers();
const MEN = SEAT_NAMES.filter((s) => s !== "You");
const deg = (r: number) => (r * 180) / Math.PI;
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const turn = (q: Pose["q"], v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
/** The angle between two cards' long edges, degrees. A card's own z is its lower edge's way. */
const between = (a: Pose["q"], b: Pose["q"]) => deg(Math.acos(Math.max(-1, Math.min(1, dot(turn(a, [0, 0, 1]), turn(b, [0, 0, 1]))))));
const handsOf = (deck: readonly Card[]): Record<SeatName, Card[]> =>
  Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => deck[n * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  return { world, step: (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); } } };
};

describe("the player's own fan opens wider than a man's (B1235, 2: a trial)", () => {
  it("the numbers: a man's step is 0.2 rad and the player's 0.33; four steps are 45.8 and 75.6 degrees, H5's five cards 74.4", () => {
    expect(FAN.step).toBe(0.2);
    expect(FAN.playerStep).toBe(0.33);
    expect(fanStepOf("You")).toBe(0.33);
    for (const man of MEN) expect(fanStepOf(man)).toBe(0.2);
    expect(deg(4 * FAN.step)).toBeCloseTo(45.84, 2);
    expect(deg(4 * FAN.playerStep)).toBeCloseTo(75.63, 2);
    expect(Math.abs(deg(4 * FAN.playerStep) - 74.4)).toBeLessThan(1.5);
  });

  it("dealt and picked up: the player's five cards open 75.6 degrees in his hand, each next card 18.9 degrees on, every face to his eyes and none to a man's; each man's five open 45.8 degrees as before", () => {
    const n = night();
    const things = n.world.things;
    const end = dealHands(things, handsOf(deckCards(things).reverse().map(cardOfThing)), SEAT_NAMES, 0, clock, 1 / clock.tickHz);
    n.step(end + 2);
    const o = HAND.gripOffset;
    const grip: Vec3 = [0, TABLE.feltY + 0.22, 0.42];
    n.world.hands.left.wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q: [0, 0, 0, 1] };
    n.world.hands.left.holds = FAN_ID;
    n.step(2);
    const fan = cardsAt(things, "fan", "You");
    expect(fan.length).toBe(5);
    expect(between(fan[0]!.q, fan[4]!.q)).toBeCloseTo(deg(4 * 0.33), 3);
    for (let i = 1; i < 5; i++) expect(between(fan[i - 1]!.q, fan[i]!.q)).toBeCloseTo(deg(0.33), 3);
    for (const t of fan) {
      expect(t.heldBy).toBe("left");
      const to = eyesOf("You");
      const d: Vec3 = [to[0] - t.p[0], to[1] - t.p[1], to[2] - t.p[2]];
      const l = Math.hypot(d[0], d[1], d[2]);
      expect(dot(faceOf(t), [d[0] / l, d[1] / l, d[2] / l])).toBeGreaterThan(0.5);
      for (const man of MEN) {
        const e = eyesOf(man);
        expect(dot(faceOf(t), [e[0] - t.p[0], e[1] - t.p[1], e[2] - t.p[2]])).toBeLessThan(0);
      }
    }
    // No two of the player's cards share a place: each next card's middle is at least 20 mm from the one before.
    for (let i = 1; i < 5; i++) expect(Math.hypot(fan[i]!.p[0] - fan[i - 1]!.p[0], fan[i]!.p[1] - fan[i - 1]!.p[1], fan[i]!.p[2] - fan[i - 1]!.p[2])).toBeGreaterThan(0.02);
    for (const man of MEN) {
      const his = pickUpRow(things, man, holdPoseOf(man));
      expect(his.length).toBe(5);
      expect(between(his[0]!.q, his[4]!.q)).toBeCloseTo(deg(4 * 0.2), 3);
      // and card for card where the fan's own function puts a man's card, to the last figure
      const hold = holdPoseOf(man);
      his.forEach((t, i) => expect(t.q).toEqual(fanCardPose(hold, i, 5).q));
    }
  });
});
