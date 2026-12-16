/**
 * THE CARD THAT IS DEALT IS THE TOP CARD OF THE DECK (the lead's B8583, Dec 16, 2026: "finish compacting the
 * in-hand stack without changing the identity of the card being dealt, face down, first/last and decreasing
 * count. Evidence to show the thickness advancing as the top card leaves ... The spare 32 cannot be
 * duplicated").
 *
 * The game names the cards; in the squared deck a named card lay wherever its number put it, and it waited and
 * rode the dealer's hand at that height (MEASURED Dec 16, 2026 on 60f96dceacf8, hand.deal of seed 1987 with his
 * built hand's steps: 19 cards in a pile 14.7 mm high, the spare 32 on the felt with the 20 gaps).
 *
 * What is read here, on the table alone (no man, no drawing):
 *   1. twenty named cards from anywhere in the deck: the same card goes to the same seat and slot, in the same
 *      order; the first dealt is the highest, each next one card lower, none between; the spare 32 are one pile
 *      on the felt in the order they lay in; the 52 heights taken before are the 52 taken after; every card
 *      lies face down as it lay, in the deck's place;
 *   2. tick by tick while they wait: the cards not gone yet are one pile with no gap, one card lower with each
 *      card that leaves, and the highest of them is the next to go; the spare cards do not move; each card
 *      comes to rest in its own place of its seat's row;
 *   3. a draw: three cards dealt one after the other from a deck of 32 are the three highest, the first the
 *      highest, over 29 with no gap;
 *   4. a card that does not lie at rest in the deck's place is left where it is and nothing else is moved;
 *   5. a deal off the top, as the table's other tests deal, moves no card of the deck at all.
 * SEEN FAILING: see the commit that brought this file.
 */
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { Thing, ThingsSlice } from "../src/core/world";
import { emptyWorld } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import {
  SEAT_NAMES, TABLE, bringBackStrays, cardId, cardIdOf, cardOfThing, cardsOf, dealCard, dealHands, deckCards, halfOf, makeDeck, placeOf, rowPlace, spotOf, stepFreeThings,
  stepPaths, takeFromTop, thingById,
} from "../src/scenes/table";

const clock = clockNumbers();
const deckAt = placeOf("deck").at;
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
/** A card's thickness, metres, and the place of a card from the felt in whole cards (0 lies on the felt). */
const thickOf = (things: ThingsSlice): number => 2 * halfOf(cardsOf(things)[0]!);
const placeUp = (t: Thing, thick: number): number => (t.p[1] - TABLE.feltY) / thick - 0.5;
/** Twenty cards from all over the deck, none twice: every 7th number from `first` (7 and 52 share no divisor). */
const scattered = (first: number): number[] => Array.from({ length: 20 }, (_, k) => (first + 7 * k) % 52);
/** The game's hands of twenty cards in the order dealt: slot by slot, round the seats. */
const handsFrom = (things: ThingsSlice, dealt: readonly number[]): Partial<Record<SeatName, Card[]>> =>
  Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => cardOfThing(thingById(things, cardId(dealt[n * SEAT_NAMES.length + s]!))!))]));
const lieOf = (things: ThingsSlice) => cardsOf(things).map((t) => [t.id, t.p[0], t.p[2], [...t.q], t.where, t.data.faceUp, t.heldBy]);
const heightsOf = (things: ThingsSlice): number[] => cardsOf(things).map((t) => t.p[1]).sort((a, b) => a - b);

describe("the card that is dealt is the top card of the deck", () => {
  for (const first of [3, 26, 50]) {
    it(`twenty named cards from anywhere in the deck (from card ${first}): the same cards to the same seats, the first dealt the highest, one pile over the spare 32`, () => {
      const things = table();
      const thick = thickOf(things);
      const dealt = scattered(first);
      expect(new Set(dealt).size).toBe(20);
      const order = dealt.map((index) => thingById(things, cardId(index))!);
      // As they lay: wherever their numbers put them, with spare cards between them (the arrangement is a real one).
      const lay = order.map((t) => placeUp(t, thick));
      expect(Math.max(...lay) - Math.min(...lay)).toBeGreaterThan(30);
      expect(lay[0]).not.toBeCloseTo(51, 6);
      const spareBefore = deckCards(things).filter((t) => !dealt.includes(Number(t.data.index))).map((t) => t.id);
      const heightsBefore = heightsOf(things);
      const lieBefore = JSON.stringify(lieOf(things));
      const hands = handsFrom(things, dealt);
      dealHands(things, hands, SEAT_NAMES, 0, clock, undefined, undefined, "Sal");
      // The same card to the same seat and slot, in the same order.
      order.forEach((t, n) => {
        const seat = SEAT_NAMES[n % SEAT_NAMES.length]!;
        expect([t.id, t.data.seat, t.data.slot, spotOf(t), t.owner, t.data.mvNth, t.data.mvOf]).toEqual([cardId(dealt[n]!), seat, Math.floor(n / SEAT_NAMES.length), "row", seat, n, 20]);
        expect(cardOfThing(t)).toEqual(hands[seat]![Math.floor(n / SEAT_NAMES.length)]);
      });
      // The first dealt is the highest, each next one card lower: one pile of twenty, six millimetres.
      order.forEach((t, n) => {
        expect(placeUp(t, thick)).toBeCloseTo(51 - n, 6);
        expect(Number(t.data.mvFy)).toBeCloseTo(t.p[1], 12);
      });
      expect((order[0]!.p[1] - order[19]!.p[1] + thick) * 1000).toBeCloseTo(20 * thick * 1000, 6);
      // The spare 32: one pile on the felt, in the order they lay in, still the deck's.
      const spare = deckCards(things);
      expect(spare.map((t) => t.id)).toEqual(spareBefore);
      expect(spare.length).toBe(32);
      [...spare].sort((a, b) => a.p[1] - b.p[1]).forEach((t, n) => {
        expect(placeUp(t, thick)).toBeCloseTo(n, 6);
        expect(t.id).toBe(spareBefore[n]);
      });
      // No card is made and none is in two places: the 52 heights that were taken are the 52 that are taken.
      expect(cardsOf(things).length).toBe(52);
      expect(new Set(cardsOf(things).map((t) => t.id)).size).toBe(52);
      const heightsAfter = heightsOf(things);
      heightsAfter.forEach((y, n) => expect(y).toBeCloseTo(heightsBefore[n]!, 12));
      // Face down, turned as it lay, in the deck's place, in no hand: every card. On the table: every card but
      // the first dealt, which waits for nothing and is in the air at once (as on 60f96dceacf8, dealCard's own rule).
      expect(order[0]!.where).toBe("air");
      expect(order.slice(1).every((t) => t.where === "table")).toBe(true);
      expect(JSON.stringify(lieOf(things).map((l) => (l[0] === order[0]!.id ? [...l.slice(0, 4), "table", ...l.slice(5)] : l)))).toBe(lieBefore);
      expect(cardsOf(things).every((t) => t.data.faceUp === false && t.p[0] === deckAt[0] && t.p[2] === deckAt[1])).toBe(true);
    });
  }

  it("tick by tick: the cards that wait are one pile, one card lower with each card that leaves, the highest is the next to go, and each comes to rest in its own place", () => {
    const things = table();
    const thick = thickOf(things);
    const dealt = scattered(11);
    const order = dealt.map((index) => thingById(things, cardId(index))!);
    const hands = handsFrom(things, dealt);
    const end = dealHands(things, hands, SEAT_NAMES, 0, clock, undefined, undefined, "Sal");
    const spare = deckCards(things).map((t) => [t.id, [...t.p]] as const);
    const seen: number[] = [];
    for (let tick = 0; tick <= end + 2; tick++) {
      tickOf(things, tick);
      // Not gone yet: its way has not begun.
      const wait = order.filter((t) => tick <= Number(t.data.pathT0));
      wait.forEach((t) => expect([t.p[0], t.p[2], t.data.faceUp]).toEqual([deckAt[0], deckAt[1], false]));
      if (wait.length) {
        const byHeight = [...wait].sort((a, b) => a.p[1] - b.p[1]);
        byHeight.slice(1).forEach((t, k) => expect((t.p[1] - byHeight[k]!.p[1]) / thick).toBeCloseTo(1, 6));
        const pileMm = (byHeight[byHeight.length - 1]!.p[1] - byHeight[0]!.p[1] + thick) * 1000;
        expect(pileMm).toBeCloseTo(wait.length * thick * 1000, 6);
        // The highest is the next to go, and it lies on the spare cards and the cards that go after it.
        expect(byHeight[byHeight.length - 1]).toBe(wait[0]);
        expect(placeUp(byHeight[0]!, thick)).toBeCloseTo(32, 6);
      }
      if (seen[seen.length - 1] !== wait.length) seen.push(wait.length);
      for (const [id, p] of spare) expect(thingById(things, id)!.p).toEqual(p);
    }
    // One card fewer each time, from twenty to none.
    expect(seen).toEqual(Array.from({ length: 21 }, (_, k) => 20 - k));
    for (const seat of SEAT_NAMES) hands[seat]!.forEach((card, slot) => {
      const t = thingById(things, cardIdOf(card))!;
      const to = rowPlace(seat, slot);
      expect(Math.hypot(t.p[0] - to[0], t.p[2] - to[1])).toBeLessThan(1e-9);
      expect(t.data.faceUp).toBe(false);
    });
    expect(deckCards(things).length).toBe(32);
  });

  it("a draw: three cards dealt one after the other are the three highest of the deck, the first the highest, over 29 with no gap", () => {
    const things = table();
    const thick = thickOf(things);
    const dealt = scattered(5);
    const end = dealHands(things, handsFrom(things, dealt), SEAT_NAMES, 0, clock, undefined, undefined, "Sal");
    for (let tick = 0; tick <= end + 2; tick++) tickOf(things, tick);
    const deck = [...deckCards(things)].sort((a, b) => a.p[1] - b.p[1]);
    expect(deck.length).toBe(32);
    deck.forEach((t, n) => expect(placeUp(t, thick)).toBeCloseTo(n, 6));
    // Three from the middle and the bottom of the 32, the game's order.
    const three = [deck[10]!, deck[0]!, deck[23]!];
    const rest = deck.filter((t) => !three.includes(t)).map((t) => t.id);
    const tick = end + 3;
    three.forEach((t, n) => dealCard(things, cardOfThing(t), "Vince", n, tick, clock, (n + 2) * 6, undefined, true, { seat: "Sal", kind: "deal", nth: n, of: 3 }));
    three.forEach((t, n) => {
      expect(placeUp(t, thick)).toBeCloseTo(31 - n, 6);
      expect([t.data.seat, t.data.slot, spotOf(t), t.data.faceUp]).toEqual(["Vince", n, "row", false]);
    });
    const left = [...deckCards(things)].sort((a, b) => a.p[1] - b.p[1]);
    expect(left.map((t) => t.id)).toEqual(rest);
    left.forEach((t, n) => expect(placeUp(t, thick)).toBeCloseTo(n, 6));
  });

  it("a card that does not lie at rest in the deck's place is left where it is, and no other card is moved for it", () => {
    for (const how of ["aside", "on a way", "in a hand", "in the air"] as const) {
      const things = table();
      const t = thingById(things, cardId(20))!;
      if (how === "aside") t.p = [t.p[0] + 0.1, t.p[1], t.p[2]];
      if (how === "on a way") t.data.path = true;
      if (how === "in a hand") t.heldBy = "right";
      if (how === "in the air") t.where = "air";
      const before = JSON.stringify(cardsOf(things).map((c) => [c.id, c.p, c.q, c.data.slot]));
      takeFromTop(things, t);
      expect(JSON.stringify(cardsOf(things).map((c) => [c.id, c.p, c.q, c.data.slot])), how).toBe(before);
    }
    // And one that lies in the deck goes over the cards that lie there, not over one that is away.
    const things = table();
    const thick = thickOf(things);
    const away = thingById(things, cardId(40))!;
    away.p = [away.p[0] + 0.1, away.p[1], away.p[2]];
    const awayWas = [...away.p];
    const t = thingById(things, cardId(20))!;
    takeFromTop(things, t);
    expect(away.p).toEqual(awayWas);
    expect(placeUp(t, thick)).toBeCloseTo(51, 6);
    expect(placeUp(thingById(things, cardId(41))!, thick)).toBeCloseTo(39, 6);
    expect(placeUp(thingById(things, cardId(21))!, thick)).toBeCloseTo(20, 6);
    expect(placeUp(thingById(things, cardId(19))!, thick)).toBeCloseTo(19, 6);
  });

  it("a deal off the top moves no card of the deck", () => {
    const things = table();
    const top = deckCards(things).reverse();
    const before = JSON.stringify(cardsOf(things).map((c) => [c.id, c.p]));
    const hands = Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => cardOfThing(top[n * SEAT_NAMES.length + s]!))]));
    dealHands(things, hands, SEAT_NAMES, 0, clock, undefined, undefined, "Sal");
    expect(JSON.stringify(cardsOf(things).map((c) => [c.id, c.p]))).toBe(before);
  });
});
