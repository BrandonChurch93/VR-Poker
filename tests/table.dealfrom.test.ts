// A dealt card's start (Decision B100): from the node of Sal's hand at the step his body's record names, or,
// where there is no record, from the deck's place as before. Ticks are stepped; nothing waits.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { ThingsSlice, Vec3 } from "../src/core/world";
import { emptyWorld } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import {
  DEAL_GAP_SECONDS, SEAT_NAMES, TABLE, bringBackStrays, cardIdOf, cardOfThing, cardsOf, dealHands, deckCards, halfOf, leavesOf, makeDeck, placeOf, rowPlace, spotOf,
  stepFreeThings, stepPaths, thingById, type CardLeave, type DealRecordRow,
} from "../src/scenes/table";

const clock = clockNumbers();
const ticksPerStep = clock.tickHz / clock.puppetStepHz;
const deckAt = placeOf("deck").at;
/** A made-up hand point: 0.25 m above the felt, a little to Sal's right. Not his body's: the record is not on main yet. */
const HAND: Vec3 = [0.12, TABLE.feltY + 0.25, -0.5];

const table = (): ThingsSlice => {
  const things = emptyWorld(config, config.seed).things;
  makeDeck(things);
  return things;
};
const tickOf = (things: ThingsSlice, tick: number) => {
  things.happened = [];
  stepPaths(things, tick);
  stepFreeThings(things, clock);
  bringBackStrays(things, tick, clock);
};
/** Five cards a seat off the top of the deck, as the tests of the table deal them. */
const handsOf = (things: ThingsSlice, seats: readonly SeatName[]): Partial<Record<SeatName, Card[]>> => {
  const top = deckCards(things).reverse();
  return Object.fromEntries(seats.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => cardOfThing(top[n * seats.length + s]))]));
};
/** The seat of every dealt card in the order dealt: slot by slot, round the seats. */
const seatsDealt = (seats: readonly SeatName[]): SeatName[] => [0, 1, 2, 3, 4].flatMap(() => [...seats]);
/** A record as Sal's body's builder wrote it to the engine's owner: one row a card, a step on the 1/15 s grid. */
const record = (seats: readonly SeatName[], firstStep = 3, everyStep = 2): DealRecordRow[] =>
  seatsDealt(seats).map((to, card) => ({ card, step: firstStep + card * everyStep, seconds: (firstStep + card * everyStep) / clock.puppetStepHz, node: "sal_hold_R", to }));
const whereAll = (things: ThingsSlice) => JSON.stringify(cardsOf(things).map((t) => [t.id, t.p, t.q, t.where, spotOf(t), t.data.seat, t.data.slot, t.data.faceUp]));

describe("a dealt card's start", () => {
  it("with no record: every card starts at the deck's place, one gap after the last, and no new field is written", () => {
    const gap = Math.round(DEAL_GAP_SECONDS * clock.tickHz);
    const plain = table();
    const nulls = table();
    const hands = handsOf(plain, SEAT_NAMES);
    const end = dealHands(plain, hands, SEAT_NAMES, 0, clock);
    const endNulls = dealHands(nulls, handsOf(nulls, SEAT_NAMES), SEAT_NAMES, 0, clock, DEAL_GAP_SECONDS, seatsDealt(SEAT_NAMES).map(() => null));
    expect(endNulls).toBe(end);
    const order = seatsDealt(SEAT_NAMES).map((seat, n) => thingById(plain, cardIdOf(hands[seat]![Math.floor(n / SEAT_NAMES.length)]))!);
    order.forEach((t, n) => {
      expect(Number(t.data.pathT0)).toBe(n * gap);
      expect([Number(t.data.fromX), Number(t.data.fromZ)]).toEqual([deckAt[0], deckAt[1]]);
      expect("waitX" in t.data).toBe(false);
    });
    for (let tick = 0; tick <= end + 2; tick++) {
      tickOf(plain, tick);
      tickOf(nulls, tick);
      // Until its own tick a card has not left the deck's place.
      order.forEach((t, n) => {
        if (tick <= n * gap) expect([t.p[0], t.p[2]]).toEqual([deckAt[0], deckAt[1]]);
      });
      if (tick % 10 === 0 || tick > end) expect(whereAll(nulls)).toBe(whereAll(plain));
    }
    for (const seat of SEAT_NAMES) hands[seat]!.forEach((card, slot) => {
      const t = thingById(plain, cardIdOf(card))!;
      const to = rowPlace(seat, slot);
      expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1])).toBeLessThan(1e-9);
    });
  });

  it("with a record: each card waits in the deck, leaves the hand's point at its step, and lies where the game put it", () => {
    const things = table();
    const plain = table();
    const hands = handsOf(things, SEAT_NAMES);
    const rows = record(SEAT_NAMES);
    const asked: [string, number][] = [];
    const leaves = leavesOf(rows, seatsDealt(SEAT_NAMES), (node, step) => (asked.push([node, step]), HAND), ticksPerStep);
    expect(leaves.length).toBe(20);
    expect(leaves.every((l): l is CardLeave => l !== null)).toBe(true);
    expect(asked.every(([node]) => node === "sal_hold_R")).toBe(true);
    leaves.forEach((l, n) => expect(l!.afterTicks).toBe(rows[n].step * ticksPerStep));
    const start = 100; // the deal's own tick
    const end = dealHands(things, hands, SEAT_NAMES, start, clock, DEAL_GAP_SECONDS, leaves);
    const plainEnd = dealHands(plain, handsOf(plain, SEAT_NAMES), SEAT_NAMES, start, clock);
    const order = seatsDealt(SEAT_NAMES).map((seat, n) => thingById(things, cardIdOf(hands[seat]![Math.floor(n / SEAT_NAMES.length)]))!);
    let lowest = Infinity;
    for (let tick = start; tick <= Math.max(end, plainEnd) + 2; tick++) {
      tickOf(things, tick);
      tickOf(plain, tick);
      order.forEach((t, n) => {
        const t0 = start + leaves[n]!.afterTicks;
        if (tick <= t0) {
          // Not yet left: it still lies in the deck.
          expect([t.p[0], t.p[2]]).toEqual([deckAt[0], deckAt[1]]);
        } else if (tick === t0 + 1) {
          // One tick after it leaves it is one tick's way from the hand's point, and far from the deck.
          const fly = Number(t.data.pathFly);
          const far = Math.hypot(Number(t.data.landX) - HAND[0], Number(t.data.landZ) - HAND[2]);
          expect(Math.hypot(t.p[0] - HAND[0], t.p[2] - HAND[2])).toBeLessThanOrEqual(far / fly + 1e-9);
          expect(Math.abs(t.p[1] - HAND[1])).toBeLessThan(0.05);
          expect(t.where).toBe("air");
        }
        lowest = Math.min(lowest, t.p[1] - halfOf(t) - TABLE.feltY);
      });
    }
    // No card went under the felt on its way.
    expect(lowest).toBeGreaterThanOrEqual(-1e-9);
    // The game's order stands: the same card lies at the same seat and slot as with no record.
    for (const seat of SEAT_NAMES) hands[seat]!.forEach((card, slot) => {
      const t = thingById(things, cardIdOf(card))!;
      const p = thingById(plain, cardIdOf(card))!;
      const to = rowPlace(seat, slot);
      expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1])).toBeLessThan(1e-9);
      expect([t.data.seat, t.data.slot, spotOf(t), t.where]).toEqual([p.data.seat, p.data.slot, spotOf(p), p.where]);
      expect(Math.abs(t.p[1] - p.p[1])).toBeLessThan(1e-9);
    });
  });

  it("a record for four seats with three seats in: the game's order stands, and a card with no row starts at the deck", () => {
    const seats = SEAT_NAMES.filter((s) => s !== "Donnie");
    const things = table();
    const hands = handsOf(things, seats);
    // The rows name all four seats. The rows for Donnie are not used.
    const rows = record(SEAT_NAMES);
    const leaves = leavesOf(rows, seatsDealt(seats), () => HAND, ticksPerStep);
    expect(leaves.length).toBe(15);
    seatsDealt(seats).forEach((seat, n) => {
      const kth = Math.floor(n / seats.length);
      const row = rows.filter((r) => r.to === seat)[kth];
      expect(leaves[n]!.afterTicks).toBe(row.step * ticksPerStep);
    });
    // A record that names only Sal: every other seat's cards have no row, and start at the deck as before.
    const onlySal = leavesOf(rows.filter((r) => r.to === "Sal"), seatsDealt(seats), () => HAND, ticksPerStep);
    const gap = Math.round(DEAL_GAP_SECONDS * clock.tickHz);
    dealHands(things, hands, seats, 0, clock, DEAL_GAP_SECONDS, onlySal);
    seatsDealt(seats).forEach((seat, n) => {
      const t = thingById(things, cardIdOf(hands[seat]![Math.floor(n / seats.length)]))!;
      if (seat === "Sal") {
        expect(onlySal[n]).not.toBeNull();
        expect([Number(t.data.fromX), Number(t.data.fromY), Number(t.data.fromZ)]).toEqual(HAND);
      } else {
        expect(onlySal[n]).toBeNull();
        expect(Number(t.data.pathT0)).toBe(n * gap);
        expect([Number(t.data.fromX), Number(t.data.fromZ)]).toEqual([deckAt[0], deckAt[1]]);
      }
    });
    // A node the men's scene cannot place gives no leave.
    expect(leavesOf(rows, seatsDealt(seats), () => null, ticksPerStep).every((l) => l === null)).toBe(true);
  });
});
