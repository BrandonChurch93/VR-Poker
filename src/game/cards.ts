// Cards and poker hands (kit/02-SUBJECT.md, The game, point 7). One deck of 52 cards.
// The best hand wins: straight flush, four of a kind, full house, flush, straight, three of a kind,
// two pair, a pair, high card, with ties broken the usual way down to the last card. The ace plays
// high, and low only in the straight A-2-3-4-5.
import type { Card, HandKind, Strength } from "./events";
import type { Stream } from "../core/random";

export const SUITS = ["c", "d", "h", "s"] as const;
export const HAND_KINDS: readonly HandKind[] = [
  "high_card",
  "pair",
  "two_pair",
  "three_of_a_kind",
  "straight",
  "flush",
  "full_house",
  "four_of_a_kind",
  "straight_flush",
];

/** Card number 0 to 51: rank 2 to 14 and suit 0 to 3. */
export const cardOf = (index: number): Card => ({ rank: (index >> 2) + 2, suit: SUITS[index & 3] });
export const indexOf = (card: Card): number => (card.rank - 2) * 4 + SUITS.indexOf(card.suit);

/** A fresh deck in a fixed order. */
export const freshDeck = (): Card[] => Array.from({ length: 52 }, (_, i) => cardOf(i));

/** A shuffled deck. Every swap comes from the seeded stream, so the same stream state gives the same deck. */
export const shuffledDeck = (stream: Stream): Card[] => {
  const deck = freshDeck();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = stream.int(i + 1);
    const t = deck[i];
    deck[i] = deck[j];
    deck[j] = t;
  }
  return deck;
};

const BASE = 15;
const KIND_UNIT = BASE ** 5;

/**
 * The worth of five cards as one whole number: a bigger number is a better hand and equal numbers
 * are a dead-even tie. The kind is the number divided by 15 to the fifth; under it are the five
 * ranks that break a tie, most important first. Takes ranks 2 to 14 and whether all suits match.
 */
export const scoreRanks = (r0: number, r1: number, r2: number, r3: number, r4: number, flush: boolean): number => {
  // Sort the five ranks, high to low, with a fixed network of compares.
  let a = r0, b = r1, c = r2, d = r3, e = r4, t = 0;
  if (a < b) { t = a; a = b; b = t; }
  if (d < e) { t = d; d = e; e = t; }
  if (c < e) { t = c; c = e; e = t; }
  if (c < d) { t = c; c = d; d = t; }
  if (b < e) { t = b; b = e; e = t; }
  if (a < d) { t = a; a = d; d = t; }
  if (a < c) { t = a; a = c; c = t; }
  if (b < d) { t = b; b = d; d = t; }
  if (b < c) { t = b; b = c; c = t; }
  const pack = (kind: number, v: number, w: number, x: number, y: number, z: number) =>
    kind * KIND_UNIT + v * BASE ** 4 + w * BASE ** 3 + x * BASE ** 2 + y * BASE + z;
  const ab = a === b, bc = b === c, cd = c === d, de = d === e;
  if (!ab && !bc && !cd && !de) {
    let high = 0;
    if (a - e === 4) high = a;
    else if (a === 14 && b === 5) high = 5; // A-2-3-4-5: the ace plays low and the five is the top card
    if (high) return high === 5 && a === 14 ? pack(flush ? 8 : 4, 5, 4, 3, 2, 1) : pack(flush ? 8 : 4, a, b, c, d, e);
    return pack(flush ? 5 : 0, a, b, c, d, e);
  }
  // Four of a kind
  if (ab && bc && cd) return pack(7, a, a, a, a, e);
  if (bc && cd && de) return pack(7, b, b, b, b, a);
  // Full house
  if (ab && bc && de) return pack(6, a, a, a, d, d);
  if (ab && cd && de) return pack(6, c, c, c, a, a);
  // Three of a kind
  if (ab && bc) return pack(3, a, a, a, d, e);
  if (bc && cd) return pack(3, b, b, b, a, e);
  if (cd && de) return pack(3, c, c, c, a, b);
  // Two pair
  if (ab && cd) return pack(2, a, a, c, c, e);
  if (ab && de) return pack(2, a, a, d, d, c);
  if (bc && de) return pack(2, b, b, d, d, a);
  // One pair
  if (ab) return pack(1, a, a, c, d, e);
  if (bc) return pack(1, b, b, a, d, e);
  if (cd) return pack(1, c, c, a, b, e);
  return pack(1, d, d, a, b, c);
};

/** The worth of five cards. Throws when it is not given exactly five. */
export const scoreHand = (cards: readonly Card[]): number => {
  if (cards.length !== 5) throw new Error(`A poker hand is five cards, not ${cards.length}.`);
  const s = cards[0].suit;
  const flush = cards[1].suit === s && cards[2].suit === s && cards[3].suit === s && cards[4].suit === s;
  return scoreRanks(cards[0].rank, cards[1].rank, cards[2].rank, cards[3].rank, cards[4].rank, flush);
};

/** Above 0 when the first hand wins, below 0 when the second wins, 0 for a dead-even tie. */
export const compareHands = (first: readonly Card[], second: readonly Card[]): number => scoreHand(first) - scoreHand(second);

export const kindIndexOfScore = (score: number): number => Math.floor(score / KIND_UNIT);
export const kindOfScore = (score: number): HandKind => HAND_KINDS[kindIndexOfScore(score)];
export const kindOf = (cards: readonly Card[]): HandKind => kindOfScore(scoreHand(cards));

/** The five tie-breaking ranks of a score, most important first. */
export const tieRanksOfScore = (score: number): number[] => {
  let rest = score % KIND_UNIT;
  const out: number[] = [];
  for (let p = 4; p >= 0; p--) {
    const unit = BASE ** p;
    out.push(Math.floor(rest / unit));
    rest %= unit;
  }
  return out;
};

/** A royal flush is the straight flush with the ace on top. It is counted among the straight flushes. */
export const isRoyal = (score: number): boolean => kindIndexOfScore(score) === 8 && tieRanksOfScore(score)[0] === 14;

/** Strong is two pair or better; weak is less than a pair (kit/02-SUBJECT.md, How the men play). */
export const strengthOfScore = (score: number): Strength => {
  const k = kindIndexOfScore(score);
  return k >= 2 ? "strong" : k === 1 ? "pair" : "weak";
};
export const strengthOf = (cards: readonly Card[]): Strength => strengthOfScore(scoreHand(cards));

const RANK_WORD = ["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "jack", "queen", "king", "ace"];
const RANK_PLURAL = ["", "", "twos", "threes", "fours", "fives", "sixes", "sevens", "eights", "nines", "tens", "jacks", "queens", "kings", "aces"];
const RANK_LETTER = ["", "", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
const SUIT_SIGN: Record<Card["suit"], string> = { c: "♣", d: "♦", h: "♥", s: "♠" };

export const rankWord = (rank: number) => RANK_WORD[rank];
export const cardText = (card: Card) => `${RANK_LETTER[card.rank]}${SUIT_SIGN[card.suit]}`;
/** Cards as text, highest first, for a transcript. */
export const cardsText = (cards: readonly Card[]) =>
  [...cards].sort((x, y) => y.rank - x.rank || SUITS.indexOf(x.suit) - SUITS.indexOf(y.suit)).map(cardText).join(" ");

/** The name of a hand in words, as it shows under the player's fan: "pair of kings". */
export const nameOfScore = (score: number): string => {
  const r = tieRanksOfScore(score);
  switch (kindIndexOfScore(score)) {
    case 8:
      return r[0] === 14 ? "royal flush" : `straight flush, ${RANK_WORD[r[0]]} high`;
    case 7:
      return `four ${RANK_PLURAL[r[0]]}`;
    case 6:
      return `full house, ${RANK_PLURAL[r[0]]} over ${RANK_PLURAL[r[3]]}`;
    case 5:
      return `flush, ${RANK_WORD[r[0]]} high`;
    case 4:
      return `straight, ${RANK_WORD[r[0]]} high`;
    case 3:
      return `three ${RANK_PLURAL[r[0]]}`;
    case 2:
      return `two pair, ${RANK_PLURAL[r[0]]} and ${RANK_PLURAL[r[2]]}`;
    case 1:
      return `pair of ${RANK_PLURAL[r[0]]}`;
    default:
      return `${RANK_WORD[r[0]]} high`;
  }
};
export const nameOf = (cards: readonly Card[]): string => nameOfScore(scoreHand(cards));
