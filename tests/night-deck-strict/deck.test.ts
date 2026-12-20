import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { freshDeck } from "../../src/game/cards";
import { readTheList } from "../../src/sound/testing/listread";
import { deckWatch } from "./deck";

const cards = freshDeck().map(data => ({ kind: "card", data }));

it("allows an empty prelude and counts every tick from introduction, regardless of ordering", () => {
  const deck = deckWatch();
  deck.observe(0, []);
  deck.observe(1, [...cards, { kind: "chip" }]);
  deck.observe(2, [...cards].reverse());
  expect(deck.finish(2)).toEqual({ first: 1, end: 2, counted: 2 });
});

it("rejects even a single empty tick after the deck appears", () => {
  const deck = deckWatch();
  deck.observe(0, cards);
  expect(() => deck.observe(1, [])).toThrow("tick 1: 0 cards");
});

it("rejects partial introduction and duplicates even at exactly 52", () => {
  expect(() => deckWatch().observe(0, cards.slice(1))).toThrow("51 cards");
  expect(() => deckWatch().observe(0, [...cards.slice(1), cards[1]])).toThrow("duplicate");
});

it.each([
  { rank: 1, suit: "s" }, { rank: 15, suit: "c" }, { rank: 2.5, suit: "c" },
  { rank: "2", suit: "c" }, { rank: 2, suit: "x" }, { rank: 2, suit: "cd" },
  { rank: 2, suit: "" }, { rank: undefined, suit: undefined },
])("rejects a unique bogus replacement in 52: %o", data => {
  const deck = deckWatch();
  deck.observe(0, cards);
  expect(() => deck.observe(1, [...cards.slice(1), { kind: "card", data }])).toThrow("illegal card");
});

it("cannot certify a missing deck, an unobserved tick or an unchecked ending", () => {
  const deck = deckWatch();
  deck.observe(0, []);
  expect(() => deck.finish(0)).toThrow("never introduced");
  deck.observe(1, cards);
  expect(() => deck.observe(3, cards)).toThrow("tick 3 after 1");
  expect(() => deck.finish(2)).toThrow("incomplete coverage");
});

// Deliberately bounded: the six complete nights are exercised by proof.ts.
it("checks the real list-timed opening through tick 180", async () => {
  await readTheList();
  const { engine } = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: true });
  const w = engine.world;
  const deck = deckWatch();
  deck.observe(w.tick, w.things.list);
  for (let i = 0; i < 180; i++) {
    engine.step(1);
    deck.observe(w.tick, w.things.list);
  }
  expect(deck.finish(180).counted).toBeGreaterThanOrEqual(180);
});
