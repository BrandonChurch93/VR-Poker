// THE TAKE FOR THE NINTH REVIEW FILE (kit/11-TALK.md, section 8): the piece "One hand at the table"
// (script/review_set.json, key "hand") a second time, as it sounds in the room. This file is the whole
// of the preset `review.hand`: the piece's 23 rows, the two decks, the player's moves, and the record
// that goes into the take. The picked rows reach the talk through this preset alone, and in a take alone.
//
// HOW THE HAND IS MADE. It is the second hand of a later night. Both decks are stacked; every move of a
// man is his own, by src/game/men.ts and the seed. Hand 1: Vince holds a full house and wins the pot, so
// that "Vince again." (A7.09, vince_has_won_tonight) is true in hand 2. Nothing is said in hand 1.
// Hand 2: Donnie bluffs a bet with king high; the player raises with a pair of aces; Vince calls with
// jacks and eights; Sal bluffs the last raise with queen high; Donnie, the player and Vince call. Donnie
// takes three, the player two, Vince one, Sal one. Donnie checks, the player knocks, Vince bets, Sal and
// Donnie fold, the player calls, and Vince shows two pair and wins $200.
//
// WHAT THE PIECE ASKS THAT THE GAME CANNOT DEAL (the lead's decision B55, Dec 2, 2026). MEASURED by the
// run of tests/engine.reviewhand.test.ts: four of the 23 rows are said where the talk's own rules would
// not draw them (A6.48, A6.27, A6.43, A6.11). They are named in `picks` below and in the take's record,
// and the test counts them from the talk's own notes. A fifth row, Donnie's fold A6.79, was expected to
// be one of them and is not: the game ends a man's bluff when he folds (src/game/game.ts), so the tell
// no longer holds when the fold is called, and the talk says A6.79 by its own rule.
import type { Card, TableView } from "../game/events";
import type { PlayerInput, Step } from "../game/game";
import type { TalkPicks } from "../talk";

/** The rows of the piece `hand`, in its order (script/review_set.json; the test reads the file and compares). */
export const REVIEW_HAND_ROWS: readonly string[] = [
  "A1.02", "A2.01", "A6.27", "A3.07", "A6.38", "A6.48", "A6.43", "A6.34", "A5.01", "A5.16", "A5.27", "A5.07",
  "A5.20", "A5.33", "A6.11", "A6.22", "A6.66", "A6.79", "A7.01", "A9.16", "A7.09", "A10.18", "A10.41",
];

/** The hand of the night the piece is played in. */
export const REVIEW_HAND_NUMBER = 2;

export const reviewHandPicks: TalkPicks = {
  hand: REVIEW_HAND_NUMBER,
  rows: REVIEW_HAND_ROWS,
  // Sal's raise comes after the player's, so it is the last raise the round allows (game.maxRaisesPerRound
  // is 2) and sets off A6.m05, not A6.m04 where A6.48 is written.
  moved: { "A6.48": "A6.m05" },
  // Donnie folds to one bet after the draw, so he holds less than a pair, so his bet before the draw is a
  // bluff; while he bluffs his tell keeps him to A6.08, A6.23, A6.39, A6.54 and A6.76. His bet, his call
  // and his check are said past it. (His fold, A6.79, needs no leave: the bluff ends with the fold.)
  pastTell: ["A6.27", "A6.43", "A6.11"],
  // Three chances of talk.chances are answered by the piece and not drawn: Sal says a shuffle line
  // (A2.01), Vince calls his moves in words (A6.38, A6.34, A6.22), the loser of the pot speaks (A10.41).
  chances: { shuffleLine: true, vinceSilent: false, sometimes: true },
};

const card = (text: string): Card => {
  const rank = "..23456789TJQKA".indexOf(text[0]);
  return { rank, suit: text[1] as Card["suit"] };
};
const deck = (text: string): Card[] => text.trim().split(/\s+/).map(card);

// A deck is dealt from its first card, one card a seat, in the order Donnie, You, Vince, Sal, five times
// round; the cards of the draw follow, in the order the seats draw. Each line below is one round.
/** Hand 1: Vince holds kings full of fives. Nobody else holds a pair. */
const HAND_1 = deck(`
  Qd 9s Kc Jh
  8c 7d Kd Tc
  6h 5s Kh 7c
  4d 3c 5c 4h
  2s 2d 5d 3h
  Ac 8s 6c Ts 9d 7h 4s 2c 3s Jd 8d 6d
`);
/** Hand 2, the piece. Donnie: king high. You: a pair of aces. Vince: jacks and eights. Sal: queen high. */
const HAND_2 = deck(`
  Kh As Jc Qh
  9c Ad Js Tc
  6d Kc 8h 7s
  4s 7h 8d 5d
  2h 3d 4c 2s
  3c 7d Jd Ts 4h 2c 9h
  5c 6s 8s 9s Td Qc Qs
`);

/** The deck of a hand of this preset, or null for a hand it does not stack. */
export const reviewHandDeck = (handNumber: number, deal: number): Card[] | null => {
  if (deal !== 1) return null;
  const top = handNumber === 1 ? HAND_1 : handNumber === REVIEW_HAND_NUMBER ? HAND_2 : null;
  if (!top) return null;
  const same = (a: Card, b: Card) => a.rank === b.rank && a.suit === b.suit;
  // The cards not named above lie under them, in the order of a new deck. None of them is dealt.
  const rest: Card[] = [];
  for (const suit of ["c", "d", "h", "s"] as const) for (let rank = 2; rank <= 14; rank++) if (!top.some((c) => same(c, { rank, suit }))) rest.push({ rank, suit });
  return [...top, ...rest];
};

/** The player's moves in the piece's hand; in any other hand the made-up player decides (undefined). */
export const reviewHandMoves = (step: Step, view: TableView): PlayerInput | undefined => {
  if (view.handNumber !== REVIEW_HAND_NUMBER) return undefined;
  if (step.what === "turn" && view.round === "before_draw") {
    // Donnie has bet: raise. Sal has raised: call.
    return { do: "push_stacks", stacks: view.raisesMadeThisRound === 0 ? view.toCallStacks + view.betStacks : view.toCallStacks };
  }
  // The aces and the king are kept: "Two for the new guy."
  if (step.what === "draw") return { do: "cards_past_line", cards: [3, 4] };
  if (step.what === "turn" && view.round === "after_draw") return view.toCallStacks > 0 ? { do: "push_stacks", stacks: view.toCallStacks } : { do: "knock" };
  if (step.what === "show") return { do: "show" };
  return undefined;
};

/** The seed of the take, and how it was found. */
export const REVIEW_HAND_SEED = 27;
export const REVIEW_HAND_SEEDS_TRIED = 27;

/** What the take says about itself (WorldTake.review). The first three sentences are for the ninth file's card. */
export const reviewHandRecord = () => ({
  head: [
    "Four of the 23 rows are said where the talk's own rules would not draw them: A6.48 at Sal's raise, and Donnie's A6.27 (his bet), A6.43 (his call) and A6.11 (his check).",
    "The piece cannot be dealt as it is written: Vince calls with two pair only after a raise, so the player raises first and Sal's raise is then the last one the round allows (moment A6.m05, where A6.48 is not written); and Donnie folds after the draw only with less than a pair, so his bet was a bluff, and while he bluffs his tell keeps him to his plain rows.",
    "Every move of a man is his own by the rules of his play and the seed, no word of the script is changed, and each of the four rows is the mover's line for the move he makes; the other 19 rows are said by the talk's own rules.",
  ],
  piece: "hand",
  hand: REVIEW_HAND_NUMBER,
  rows: [...REVIEW_HAND_ROWS],
  saidAtAnotherMoment: { ...reviewHandPicks.moved },
  saidPastATell: [...(reviewHandPicks.pastTell ?? [])],
  chancesAnsweredByThePiece: { ...reviewHandPicks.chances },
  decks: "Both hands are dealt from stacked decks (src/capture/reviewhand.ts). Hand 1 makes Vince a winner tonight; nothing is said in it.",
  seed: REVIEW_HAND_SEED,
  seedsTried: REVIEW_HAND_SEEDS_TRIED,
  seedSearch: "Seeds were tried upward from 1. The first one is kept on which every man makes the piece's moves in hand 2 by his own rules and chances.",
});
