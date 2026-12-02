// How each man plays (kit/02-SUBJECT.md, How the men play; numbers in the config key game.men).
// Every choice comes from the seeded stream handed in. Nothing here reads a clock.
//
// What the kit states, kept word for word:
//   - looseness is the share of a man's hands below a pair with which he calls a bet before the
//     draw. It is drawn once a hand (looseThisHand) and holds for that hand.
//   - bluff is the chance that he bets or raises with less than a pair, each time he holds less
//     than a pair and a bet or a raise is open to him. Facing a bet with less than a pair, the bluff
//     is drawn first and the call second.
//   - The draw: three cards to a pair, two to three of a kind, one to two pair, none to a straight
//     or better; with less than a pair each man does it his own way.
//   - Vince uses what he sees of the player's cards (kit/11-TALK.md, B7.m04).
//
// What the kit leaves to the build ("the rest of a man's choices are set by the build inside the same
// row, and logged"). THE BUILD'S CHOICES, each one a why-code below, no new number in any of them:
//   - strong_bets: with two pair or better and no bet in front of him, a man bets.
//   - strong_raises: with three of a kind or better he raises whenever a raise is open. With two
//     pair he raises only a bet nobody has raised yet, and calls after that (two_pair_calls).
//   - pair_bets: with exactly one pair and no bet in front of him, he bets on the hands in which he
//     is loose (the same once-a-hand draw as his looseness), and checks on the others (pair_checks).
//     So Donnie bets most of his pairs, Sal more than half and Vince few: Vince only bets when he has it.
//   - pair_calls: with one pair he calls a bet. After the draw, when it costs him more than one bet
//     at once (a bet and a raise have both come before his turn), he calls only on a loose hand
//     (pair_calls_two) and folds on the others (pair_folds_two).
//   - weak_folds_late: after the draw, with less than a pair and no bluff drawn, he folds to a bet.
import { kindIndexOfScore, scoreHand, strengthOfScore } from "./cards";
import type { Card, ManName, MoveKind, RoundName, Why } from "./events";
import type { ManNumbers } from "./numbers";
import type { Stream } from "../core/random";

export interface ManSituation {
  readonly man: ManName;
  readonly numbers: ManNumbers;
  readonly cards: readonly Card[];
  readonly round: RoundName;
  /** What it costs him to stay in. 0 when no bet is in front of him. */
  readonly toCallStacks: number;
  /** The size of one bet in this round. */
  readonly betStacks: number;
  /** A bet is open to him: no bet in front of him and betting is not closed. */
  readonly mayBet: boolean;
  /** A raise is open to him: a bet in front of him, raises left in the round, betting not closed. */
  readonly mayRaise: boolean;
  readonly raisesMadeThisRound: number;
  /** Drawn once a hand from his looseness. */
  readonly looseThisHand: boolean;
  /** The player's cards, when this man has seen them in this hand and they have not changed since. Vince only. */
  readonly sawPlayersCards: readonly Card[] | null;
}

export interface ManChoice {
  readonly move: MoveKind;
  readonly why: Why;
}

const why = (code: string, words: string): Why => ({ code, words });

/** Every why-code a man's move can carry, with its plain words. Listed so that the talk can rely on the codes. */
export const MOVE_WHYS = {
  saw_strong: "he saw the player's cards, they are strong and beat his own, so he folds",
  saw_strong_checks: "he saw the player's cards, they are strong and beat his own; with no bet to answer he checks",
  saw_weak: "he saw the player's cards, they are weak and his own beat them, so he puts money in",
  bluff_bets: "he holds less than a pair and bets anyway: his bluff came up",
  bluff_raises: "he holds less than a pair and raises anyway: his bluff came up",
  weak_checks: "he holds less than a pair and no bluff came up, so he checks",
  weak_calls: "he holds less than a pair and stays in: this is one of his loose hands",
  weak_folds: "he holds less than a pair and this is not one of his loose hands, so he folds",
  weak_folds_late: "after the draw he still holds less than a pair and no bluff came up, so he folds",
  pair_bets: "he holds one pair and bets it: this is one of his loose hands",
  pair_checks: "he holds one pair and checks: this is not one of his loose hands",
  pair_calls: "he holds one pair and calls",
  pair_calls_two: "he holds one pair and calls a bet and a raise at once: this is one of his loose hands",
  pair_folds_two: "he holds one pair, and a bet and a raise at once are too much for it",
  strong_bets: "he holds a strong hand and bets it",
  strong_raises: "he holds a strong hand and raises",
  strong_calls: "he holds a strong hand and calls: no raise is open to him",
  two_pair_calls: "he holds two pair and calls: the bet has been raised already",
  must_call: "the player is all in, so he can only call or fold; he calls",
} as const;
export type MoveWhyCode = keyof typeof MOVE_WHYS;
const because = (code: MoveWhyCode): Why => why(code, MOVE_WHYS[code]);

/** What a man does on his turn in a betting round. */
export const chooseMove = (s: ManSituation, stream: Stream): ManChoice => {
  const score = scoreHand(s.cards);
  const strength = strengthOfScore(score);
  const facingBet = s.toCallStacks > 0;

  // Vince uses what he sees (kit/02-SUBJECT.md, What the player can do; kit/11-TALK.md, B7.m04).
  if (s.sawPlayersCards) {
    const theirs = scoreHand(s.sawPlayersCards);
    const theirStrength = strengthOfScore(theirs);
    if (theirStrength === "strong" && theirs > score) return facingBet ? { move: "fold", why: because("saw_strong") } : { move: "check", why: because("saw_strong_checks") };
    if (theirStrength === "weak" && score > theirs) {
      if (facingBet && s.mayRaise) return { move: "raise", why: because("saw_weak") };
      if (!facingBet && s.mayBet) return { move: "bet", why: because("saw_weak") };
    }
  }

  if (!facingBet) {
    if (!s.mayBet) return { move: "check", why: because(strength === "weak" ? "weak_checks" : "pair_checks") };
    if (strength === "weak") return stream.chance(s.numbers.bluff) ? { move: "bet", why: because("bluff_bets") } : { move: "check", why: because("weak_checks") };
    if (strength === "pair") return s.looseThisHand ? { move: "bet", why: because("pair_bets") } : { move: "check", why: because("pair_checks") };
    return { move: "bet", why: because("strong_bets") };
  }

  if (strength === "weak") {
    // The bluff is drawn first and the call second.
    if (s.mayRaise && stream.chance(s.numbers.bluff)) return { move: "raise", why: because("bluff_raises") };
    if (s.round === "before_draw") return s.looseThisHand ? { move: "call", why: because("weak_calls") } : { move: "fold", why: because("weak_folds") };
    return { move: "fold", why: because("weak_folds_late") };
  }
  if (strength === "pair") {
    if (s.round === "after_draw" && s.toCallStacks > s.betStacks) return s.looseThisHand ? { move: "call", why: because("pair_calls_two") } : { move: "fold", why: because("pair_folds_two") };
    return { move: "call", why: because("pair_calls") };
  }
  const threeOrBetter = kindIndexOfScore(score) >= 3;
  if (s.mayRaise && (threeOrBetter || s.raisesMadeThisRound === 0)) return { move: "raise", why: because("strong_raises") };
  if (!threeOrBetter && s.raisesMadeThisRound > 0) return { move: "call", why: because("two_pair_calls") };
  return { move: "call", why: because("strong_calls") };
};

/** What a man who can only call or fold does once the player is all in: the same choice with no raise open. */
export const chooseAnswerToAllIn = (s: ManSituation, stream: Stream): ManChoice => {
  const c = chooseMove({ ...s, mayBet: false, mayRaise: false }, stream);
  if (c.move === "call" || c.move === "fold") return c;
  return { move: "call", why: because("must_call") };
};

// ---- the draw ----

export interface DrawChoice {
  /** Which of his five cards he gives up, as places 0 to 4 in his hand. */
  readonly giveUp: readonly number[];
  readonly why: Why;
}

const places = (cards: readonly Card[]) => cards.map((_, i) => i);
/** The places of his cards from the highest rank to the lowest. */
const highToLow = (cards: readonly Card[]) => places(cards).sort((a, b) => cards[b].rank - cards[a].rank || a - b);

/** Holding four cards of one suit: the place of the fifth card, or -1. */
export const oddCardOfFourFlush = (cards: readonly Card[]): number => {
  for (let i = 0; i < 5; i++) {
    const rest = cards.filter((_, j) => j !== i);
    if (rest.every((c) => c.suit === rest[0].suit) && cards[i].suit !== rest[0].suit) return i;
  }
  return -1;
};

/** Holding exactly three cards of one suit: the places of the other two, or null. */
export const oddCardsOfThreeFlush = (cards: readonly Card[]): number[] | null => {
  for (const suit of ["c", "d", "h", "s"] as const) {
    const others = places(cards).filter((i) => cards[i].suit !== suit);
    if (others.length === 2) return others;
  }
  return null;
};

/**
 * Holding four in a row that can be finished at either end (2-3-4-5 up to 10-J-Q-K; A-2-3-4 and
 * J-Q-K-A can be finished at one end only): the place of the fifth card, or -1.
 */
export const oddCardOfOpenStraight = (cards: readonly Card[]): number => {
  for (let i = 0; i < 5; i++) {
    const r = cards.filter((_, j) => j !== i).map((c) => c.rank).sort((a, b) => a - b);
    if (r[1] === r[0] + 1 && r[2] === r[0] + 2 && r[3] === r[0] + 3 && r[3] <= 13) return i;
  }
  return -1;
};

/**
 * Holding four toward any straight (four different ranks that one more card could make five in a
 * row, the ace high or low): the place of the fifth card, or -1. Where more than one set of four
 * would do, the open-ended one is kept, and after that the set that gives up the lowest card.
 */
export const oddCardOfAnyStraight = (cards: readonly Card[]): number => {
  const open = oddCardOfOpenStraight(cards);
  if (open >= 0) return open;
  const fits = (ranks: number[]) => {
    const r = [...ranks].sort((a, b) => a - b);
    return new Set(r).size === 4 && r[3] - r[0] <= 4;
  };
  for (const i of highToLow(cards).reverse()) {
    const rest = cards.filter((_, j) => j !== i).map((c) => c.rank);
    if (fits(rest) || fits(rest.map((x) => (x === 14 ? 1 : x)))) return i;
  }
  return -1;
};

const DRAW_WHYS = {
  made_hand: "he keeps all five: a straight or better needs nothing",
  three_of_a_kind: "he keeps his three of a kind and takes two",
  two_pair: "he keeps his two pair and takes one",
  pair: "he keeps his pair and takes three",
  bluff_one_card: "he holds less than a pair and is bluffing, so he takes one card to look like two pair",
  four_flush: "he holds four cards of one suit and takes one for the flush",
  open_straight: "he holds four in a row, open at both ends, and takes one for the straight",
  any_straight: "he holds four toward a straight and takes one: he chases",
  three_flush: "he holds three cards of one suit and takes two: he chases",
  two_highest: "he holds less than a pair, keeps his two highest cards and takes three",
} as const;
export type DrawWhyCode = keyof typeof DRAW_WHYS;
const drawBecause = (giveUp: number[], code: DrawWhyCode): DrawChoice => ({ giveUp: giveUp.sort((a, b) => a - b), why: why(code, DRAW_WHYS[code]) });

/** Which cards a man gives up at the draw (kit/02-SUBJECT.md, How the men play, The draw). */
export const chooseDraw = (man: ManName, cards: readonly Card[], bluffing: boolean): DrawChoice => {
  const kind = kindIndexOfScore(scoreHand(cards));
  const count = (rank: number) => cards.filter((c) => c.rank === rank).length;
  if (kind >= 4) return drawBecause([], "made_hand");
  if (kind === 3) return drawBecause(places(cards).filter((i) => count(cards[i].rank) !== 3), "three_of_a_kind");
  if (kind === 2) return drawBecause(places(cards).filter((i) => count(cards[i].rank) !== 2), "two_pair");
  if (kind === 1) return drawBecause(places(cards).filter((i) => count(cards[i].rank) !== 2), "pair");
  const lowestThree = () => highToLow(cards).slice(2);
  if (man === "Sal") {
    if (bluffing) return drawBecause(highToLow(cards).slice(4), "bluff_one_card");
    return drawBecause(lowestThree(), "two_highest");
  }
  const flush = oddCardOfFourFlush(cards);
  if (flush >= 0) return drawBecause([flush], "four_flush");
  if (man === "Vince") {
    const open = oddCardOfOpenStraight(cards);
    if (open >= 0) return drawBecause([open], "open_straight");
    return drawBecause(lowestThree(), "two_highest");
  }
  const open = oddCardOfOpenStraight(cards);
  if (open >= 0) return drawBecause([open], "open_straight");
  const any = oddCardOfAnyStraight(cards);
  if (any >= 0) return drawBecause([any], "any_straight");
  const three = oddCardsOfThreeFlush(cards);
  if (three) return drawBecause(three, "three_flush");
  return drawBecause(lowestThree(), "two_highest");
};
