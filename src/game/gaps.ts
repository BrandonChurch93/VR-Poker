// ============================================================================================
// THE ONE PLACE FOR NUMBERS THE CONFIG DOES NOT HOLD.
// config/showcase.json, key game, holds every number of the rules. It holds none for how long a
// thing takes at the table when nothing is drawn (the men's hands are not animated yet), and none
// for how the made-up player of a night on paper behaves. A night on paper needs both to put a tick
// on every happening. They are kept here and nowhere else, each named as a gap in the report to the
// lead. None of them is a rule of the poker: changing any of them changes when things happen in a
// night on paper and what the made-up player tries, never what is legal or who wins a hand.
// They are the rules builder's stand-ins (Dec 1, 2026), to be replaced by the real lengths of the
// men's actions once those exist, or moved into the config by the lead.
// ============================================================================================

/** Seconds a step of the table takes in a night on paper. A pair is a range drawn from the seeded stream "pace". */
export const paceSeconds = {
  /** From the night's start, and from the end of a hand, to Sal's call for the ante. */
  beforeAnteCall: 2,
  /** Each man's ante after the call. */
  manAnte: 0.5,
  /** From the last ante to the start of the shuffle. */
  beforeShuffle: 1,
  shuffle: 4,
  /** Twenty cards, one at a time. */
  deal: 5,
  /** From the deal, or from the end of the draw, to the first turn of the betting round. */
  beforeBetting: 1.5,
  /** A man thinking before his move. */
  manMove: [1, 3.5] as const,
  /** From the end of the first betting round to the first man's draw. */
  beforeDraw: 1.5,
  /** A man picking his cards at the draw, and Sal dealing him new ones. */
  manDraw: [2, 3.5] as const,
  /** From the end of the betting to Sal's call for the cards. */
  beforeShowdown: 1.5,
  /** A man turning his cards up and naming his hand. */
  manShows: 2,
  /** From the last hand shown to the pot being named. */
  readingTheHands: 1.5,
  /** Sal pushing the pot to the winner. */
  potPush: 2.5,
  /** Sal gathering the cards after the pot is pushed. */
  gatherCards: 2,
  /** A man putting his stacks in against the keys. */
  manMatchesKeys: 1.5,
  /** From the night's last happening to the night's end (the good nights, the lamp going down). */
  goodNight: 4,
} as const;

/** How the made-up player of a night on paper behaves. Chances are drawn from the seeded stream "player". */
export const madeUpPlayer = {
  /** Seconds he takes to push his ante. Now and then he is slow enough to be nudged. */
  ante: [1, 4] as const,
  slowAnteChance: 0.08,
  slowAnte: [7, 17] as const,
  /** Seconds he takes over a move, the wait of the config key game.commitSeconds included on top. */
  move: [1.5, 6] as const,
  slowMoveChance: 0.07,
  slowMove: [13, 28] as const,
  /** Seconds he takes to lay his cards down at the showdown. */
  show: [1, 3] as const,
  /** With less than a pair: how often he bets or raises anyway, and how often he calls a bet before the draw. */
  bluffChance: 0.15,
  callWeakChance: 0.5,
  /** How often one of his moves is a wrong one first: too few stacks, a knock facing a bet, too many cards. */
  fumbleChance: 0.06,
  /** How often he tries something while it is another man's turn. */
  outOfTurnChance: 0.03,
  /** How often, in a hand, he holds his cards where Vince can see them, and how often he pours for a man. */
  showsCardsChance: 0.06,
  poursChance: 0.05,
  /** How often he turns up his cards after everyone has folded to him. */
  showsAfterWinChance: 0.3,
  /** He gets up after this many hands if he is still in the game: a number in this range, drawn once a night. */
  leavesAfterHands: [16, 26] as const,
  /** Out of money: how often he puts the keys in. Otherwise he keeps them and the hold runs out. */
  stakesKeysChance: 0.8,
  /** Seconds between a wrong try of his and the next try. */
  afterFumble: [1.5, 4] as const,
  /** With a pair and nobody betting: how often he bets it. */
  betsPairChance: 0.5,
  /** Seconds he takes to put the keys past the line. */
  keys: [3, 9] as const,
  /** A wrong try facing a bet of two stacks or more: how often it is too few stacks; otherwise it is a knock. */
  fumbleTooFewShare: 0.5,
  /** Something tried out of turn: how often it is a push of stacks; otherwise it is a knock. */
  outOfTurnPushShare: 0.5,
} as const;
