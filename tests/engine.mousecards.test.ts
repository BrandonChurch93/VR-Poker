// Taking the cards by mouse (src/hands/sources/mouse.ts): a press on ANY card of the player's row lying on
// the felt takes the row as one fan, not only a press near the one point the hand closes on (the port's fan
// shape, a 6 cm circle in front of the middle card; MEASURED Dec 2, 2026 in the live page: a press on an
// outer card did nothing). The real table, the real cards as the table deals them, mouse events only, each
// pushed with its tick. The tracked and the controller hands do not come through here: they take the fan by
// the port's shape as before (tests/table.hands.test.ts, tests/hands.moves.test.ts).
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { add, rot } from "../src/hands/math";
import { ROW_RIM_M, mouseHands } from "../src/hands/sources/mouse";
import { FAN_ID, SEAT_NAMES, cardOfThing, cardsAt, dealHands, deckCards, kindOf } from "../src/scenes/table";

const HALF_WIDE = kindOf("card").size[0] / 2;
const HALF_LONG = kindOf("card").size[2] / 2;
const OUTSIDE_M = 0.03;

/** A table with five cards dealt to every seat and at rest, and the mouse hands seated at it. */
const seated = () => {
  const bench = handsBench({ seed: 2, real: true });
  const world = bench.world;
  world.ui.screen = "seated";
  const mouse = mouseHands(config, bench.table.port);
  bench.engine.setSource(mouse);
  bench.tick();
  const clock = bench.engine.ctx.clock;
  const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, deckCards(world.things).reverse().slice(s * 5, s * 5 + 5).map(cardOfThing)])) as Parameters<typeof dealHands>[1];
  const landed = dealHands(world.things, hands, SEAT_NAMES, world.tick, clock, 1 / clock.tickHz);
  for (let i = 0; i < landed + 30; i++) bench.tick();
  const row = cardsAt(world.things, "row", "You");
  /** Points at a place of the room, presses, and says what the hands hold after five seconds. */
  const pressAt = (at: Vec3): (string | null)[] => {
    const s = mouse.screenOf(at)!;
    mouse.push(world.tick, { type: "move", x: s[0], y: s[1] });
    for (let i = 0; i < 20; i++) bench.tick();
    mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < 300; i++) bench.tick();
    return [world.hands.left.holds, world.hands.right.holds];
  };
  return { bench, world, row, pressAt, port: bench.table.port };
};
/** A point of a card: so far along its width and its length from its middle, metres. */
const onCard = (card: { p: Vec3; q: [number, number, number, number] }, wide: number, long: number): Vec3 => add(card.p, rot(card.q, [wide, 0, long]));

describe("taking the cards by mouse", () => {
  it("the row is five cards at rest, 36 cm wide, and the fan's own point lies in front of the middle card's near edge", () => {
    const { row, port, world } = seated();
    expect(row.length).toBe(5);
    expect(row[4].p[0] - row[0].p[0] + 2 * HALF_WIDE).toBeGreaterThan(0.34);
    const fan = port.shape(world, FAN_ID)!;
    expect(fan.where).toBe("table");
    expect(port.shape(world, row[0].id)!.halfLength).toBe(HALF_LONG);
    // further from the first card's middle than the old 6 cm circle reached
    expect(Math.hypot(fan.p[0] - row[0].p[0], fan.p[2] - row[0].p[2])).toBeGreaterThan(0.06 + HALF_WIDE);
  });

  for (let n = 0; n < 5; n++) {
    it(`a press on card ${n + 1} of the five takes the fan: on its middle, and near a far corner of it`, () => {
      for (const [wide, long] of [[0, 0], [(n < 2 ? -1 : 1) * (HALF_WIDE - 0.004), -(HALF_LONG - 0.004)]] as const) {
        const t = seated();
        expect(t.pressAt(onCard(t.row[n], wide, long)), `card ${n + 1} at ${wide}, ${long}`).toContain(FAN_ID);
        // all five are in the hand as one fan, none left lying
        expect(cardsAt(t.world.things, "row", "You").length).toBe(0);
        expect(cardsAt(t.world.things, "fan", "You").length).toBe(5);
      }
    });
  }

  it("a press on the point the hand closes on takes it as before", () => {
    const t = seated();
    expect(t.pressAt(t.port.shape(t.world, FAN_ID)!.p)).toContain(FAN_ID);
  });

  it(`a press ${OUTSIDE_M * 100} cm outside the row does not take it: beside either end card, beyond the far edge and in front of the near edge of each card`, () => {
    expect(ROW_RIM_M).toBeLessThan(OUTSIDE_M);
    // The player's row lies square to the room (yaw 0): its width along the room's x, its far edge towards -z.
    const square = seated().row.every((card) => Math.abs(Math.abs(rot(card.q, [0, 0, 1])[2]) - 1) < 1e-6);
    expect(square).toBe(true);
    type Place = [string, (row: ReturnType<typeof seated>["row"]) => Vec3];
    const byX = (row: ReturnType<typeof seated>["row"]) => [...row].sort((a, b) => a.p[0] - b.p[0]);
    const off = (card: { p: Vec3 }, x: number, z: number): Vec3 => [card.p[0] + x, card.p[1], card.p[2] + z];
    const places: Place[] = [
      ["left of the leftmost card", (row) => off(byX(row)[0], -(HALF_WIDE + OUTSIDE_M), 0)],
      ["right of the rightmost card", (row) => off(byX(row)[4], HALF_WIDE + OUTSIDE_M, 0)],
      ...[0, 1, 2, 3, 4].flatMap((n): Place[] => [
        [`beyond the far edge of card ${n + 1}`, (row) => off(byX(row)[n], 0, -(HALF_LONG + OUTSIDE_M))],
        [`in front of the near edge of card ${n + 1}`, (row) => off(byX(row)[n], 0, HALF_LONG + OUTSIDE_M)],
      ]),
    ];
    for (const [name, place] of places) {
      const t = seated();
      // not the fan and none of his cards (what else lies there may be taken: the house card lies beyond card 4)
      const held = t.pressAt(place(t.row));
      expect(held, name).not.toContain(FAN_ID);
      expect(held.filter((id) => id !== null && t.row.some((card) => card.id === id)), name).toEqual([]);
      expect(cardsAt(t.world.things, "row", "You").length, name).toBe(5);
    }
  });
});
