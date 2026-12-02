// The gate of Phase 1 (kit/08-BUILD-ORDER.md): the count of every kind of hand over every possible
// five cards against the known table, and the order of two hands down to the last card
// (kit/02-SUBJECT.md, The game, point 7). No test here waits on wall time.
import { describe, expect, it } from "vitest";
import { HAND_KINDS, cardOf, compareHands, isRoyal, kindIndexOfScore, kindOf, nameOf, scoreHand, scoreRanks, shuffledDeck, strengthOf } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { createRandom } from "../src/core/random";

/** "Kh 9s 10d" and so on. */
const hand = (text: string): Card[] =>
  text.split(/\s+/).map((w) => {
    const suit = w.slice(-1) as Card["suit"];
    const r = w.slice(0, -1);
    const rank = r === "A" ? 14 : r === "K" ? 13 : r === "Q" ? 12 : r === "J" ? 11 : Number(r);
    return { rank, suit };
  });

describe("every possible five cards", () => {
  it("rule: the count of every kind of hand over all 2,598,960 hands equals the known table", () => {
    const counts = new Array<number>(9).fill(0);
    let royal = 0;
    let total = 0;
    const rank = (i: number) => (i >> 2) + 2;
    for (let a = 0; a < 48; a++)
      for (let b = a + 1; b < 49; b++)
        for (let c = b + 1; c < 50; c++)
          for (let d = c + 1; d < 51; d++)
            for (let e = d + 1; e < 52; e++) {
              const s = a & 3;
              const flush = (b & 3) === s && (c & 3) === s && (d & 3) === s && (e & 3) === s;
              const score = scoreRanks(rank(a), rank(b), rank(c), rank(d), rank(e), flush);
              counts[kindIndexOfScore(score)]++;
              if (isRoyal(score)) royal++;
              total++;
            }
    expect(total).toBe(2598960);
    expect(Object.fromEntries(HAND_KINDS.map((k, i) => [k, counts[i]]))).toEqual({
      straight_flush: 40,
      four_of_a_kind: 624,
      full_house: 3744,
      flush: 5108,
      straight: 10200,
      three_of_a_kind: 54912,
      two_pair: 123552,
      pair: 1098240,
      high_card: 1302540,
    });
    expect(royal).toBe(4);
  });

  it("the fast count and the card-by-card reading give the same worth", () => {
    const stream = createRandom(7).stream("test");
    for (let n = 0; n < 2000; n++) {
      const five = shuffledDeck(stream).slice(0, 5);
      const s = five[0].suit;
      const flush = five.every((c) => c.suit === s);
      expect(scoreHand(five)).toBe(scoreRanks(five[0].rank, five[1].rank, five[2].rank, five[3].rank, five[4].rank, flush));
      // The order the cards are held in never matters.
      expect(scoreHand([...five].reverse())).toBe(scoreHand(five));
    }
  });
});

describe("rule: the best poker hand takes the pot, with ties broken the usual way down to the last card", () => {
  const ladder = [
    "7c 5d 4h 3s 2c", // the worst hand there is
    "Ac Kd Qh Js 9c", // the best high card
    "2c 2d 3h 4s 5c",
    "Ac Ad Kh Qs Jc",
    "3c 3d 2h 2s 4c",
    "Ac Ad Kh Ks Qc",
    "2c 2d 2h 3s 4c",
    "Ac Ad Ah Ks Qc",
    "Ac 2d 3h 4s 5c", // the ace plays low: the lowest straight
    "2c 3d 4h 5s 6c",
    "10c Jd Qh Ks Ac",
    "7c 5c 4c 3c 2c",
    "Ac Kc Qc Jc 9c",
    "2c 2d 2h 3s 3c",
    "Ac Ad Ah Ks Kc",
    "2c 2d 2h 2s 3c",
    "Ac Ad Ah As Kc",
    "Ac 2c 3c 4c 5c",
    "9d 10d Jd Qd Kd",
    "10s Js Qs Ks As",
  ];
  it("orders the kinds of hand, worst to best", () => {
    for (let i = 1; i < ladder.length; i++) {
      expect(compareHands(hand(ladder[i]), hand(ladder[i - 1])), `${ladder[i]} beats ${ladder[i - 1]}`).toBeGreaterThan(0);
      expect(compareHands(hand(ladder[i - 1]), hand(ladder[i]))).toBeLessThan(0);
    }
  });

  const beats: [string, string, string][] = [
    ["high card: the fifth card decides", "Ac Kd Qh Js 9c", "Ad Kh Qs Jc 8d"],
    ["high card: the second card decides", "Ac Kd 4h 3s 2c", "Ad Qh Js 10c 9d"],
    ["a pair: the bigger pair wins whatever the kickers", "3c 3d 4h 5s 6c", "2c 2d Ah Ks Qc"],
    ["a pair: the first kicker decides", "Kc Kd Ah 3s 2c", "Kh Ks Qc Jd 10c"],
    ["a pair: the last kicker decides", "Kc Kd Ah 8s 4c", "Kh Ks Ac 8d 3c"],
    ["two pair: the top pair decides", "Kc Kd 2h 2s 3c", "Qc Qd Jh Js Ac"],
    ["two pair: the second pair decides", "Kc Kd 5h 5s 2c", "Kh Ks 4c 4d Ac"],
    ["two pair: the kicker decides", "Kc Kd 5h 5s 9c", "Kh Ks 5c 5d 8c"],
    ["three of a kind: the three decides", "4c 4d 4h 2s 3c", "3d 3h 3s Ac Kc"],
    ["three of a kind: the kickers decide when the threes are equal in worth", "4c 4d 4h As 3c", "4c 4d 4h Ks Qc"],
    ["a straight: the top card decides", "6c 7d 8h 9s 10c", "5c 6d 7h 8s 9c"],
    ["a straight: 2-3-4-5-6 beats A-2-3-4-5", "2c 3d 4h 5s 6c", "Ac 2d 3h 4s 5c"],
    ["a flush: the fifth card decides", "Ac Jc 9c 6c 4c", "Ad Jd 9d 6d 3d"],
    ["a full house: the three decides, not the pair", "3c 3d 3h 2s 2c", "2d 2h 2s Ac Ad"],
    ["a full house: the pair decides when the threes are equal in worth", "3c 3d 3h Ks Kc", "3c 3d 3h Qs Qc"],
    ["four of a kind: the four decides", "3c 3d 3h 3s 2c", "2c 2d 2h 2s Ac"],
    ["four of a kind: the kicker decides when the fours are equal in worth", "3c 3d 3h 3s Kc", "3c 3d 3h 3s Qc"],
    ["a straight flush: the top card decides, and the ace-low one is the lowest", "2d 3d 4d 5d 6d", "Ac 2c 3c 4c 5c"],
  ];
  for (const [name, better, worse] of beats)
    it(name, () => {
      expect(compareHands(hand(better), hand(worse))).toBeGreaterThan(0);
      expect(compareHands(hand(worse), hand(better))).toBeLessThan(0);
    });

  it("a dead-even tie is a tie: the suits never break it", () => {
    expect(compareHands(hand("Ac Kd Qh Js 9c"), hand("Ad Kh Qs Jc 9d"))).toBe(0);
    expect(compareHands(hand("Kc Kd 5h 5s 9c"), hand("Kh Ks 5c 5d 9d"))).toBe(0);
    expect(compareHands(hand("Ac Jc 9c 6c 4c"), hand("Ad Jd 9d 6d 4d"))).toBe(0);
    expect(compareHands(hand("Ac 2d 3h 4s 5c"), hand("Ad 2h 3s 4c 5d"))).toBe(0);
  });

  it("rule: the ace plays high, and low only in the straight A-2-3-4-5", () => {
    expect(kindOf(hand("Ac 2d 3h 4s 5c"))).toBe("straight");
    expect(kindOf(hand("10c Jd Qh Ks Ac"))).toBe("straight");
    // No straight goes round the corner.
    expect(kindOf(hand("Qc Kd Ah 2s 3c"))).toBe("high_card");
    expect(kindOf(hand("Kc Ad 2h 3s 4c"))).toBe("high_card");
    expect(kindOf(hand("Jc Qc Kc Ac 2c"))).toBe("flush");
  });

  it("names a hand in words and says whether it is strong or weak", () => {
    expect(nameOf(hand("Kc Kd 5h 8s 9c"))).toBe("pair of kings");
    expect(nameOf(hand("Kc Kd 5h 5s 9c"))).toBe("two pair, kings and fives");
    expect(nameOf(hand("10s Js Qs Ks As"))).toBe("royal flush");
    expect(nameOf(hand("Ac 2d 3h 4s 5c"))).toBe("straight, five high");
    // Strong is two pair or better; weak is less than a pair (How the men play).
    expect(strengthOf(hand("Kc Kd 5h 5s 9c"))).toBe("strong");
    expect(strengthOf(hand("Kc Kd 5h 8s 9c"))).toBe("pair");
    expect(strengthOf(hand("Ac Kd Qh Js 9c"))).toBe("weak");
  });

  it("rule: one deck of 52 cards, every card once", () => {
    const deck = shuffledDeck(createRandom(1987).stream("deal"));
    expect(deck.length).toBe(52);
    expect(new Set(deck.map((c) => `${c.rank}${c.suit}`)).size).toBe(52);
    expect(cardOf(0)).toEqual({ rank: 2, suit: "c" });
    expect(cardOf(51)).toEqual({ rank: 14, suit: "s" });
  });
});
