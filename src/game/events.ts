// The contract between the game and everything that listens to it (the talk first, later the picture
// and the sound). It holds two things:
//   1. GameEvent: the typed list of what can happen in a night. Each happening carries its tick.
//   2. TableView: a read-only view of the table that can be asked at any tick.
// Owner: src/game/. The rule for this file: names are added and never renamed or removed.
// Nothing here is a number of the kit: numbers come from config/showcase.json, key game.
//
// Words used here mean what kit/02-SUBJECT.md says:
//   strong   two pair or better
//   weak     less than a pair
//   bluffing a man bet or raised with less than a pair, from that move until the hand ends or the
//            draw gives him a pair or better
// Money is given both ways on every happening: in stacks (the unit of the game) and in dollars.

/** The four seats, in the words of the config key game.order. */
export type SeatName = "Donnie" | "You" | "Vince" | "Sal";
export type ManName = "Donnie" | "Vince" | "Sal";

/** One playing card. rank 2 to 14 (11 jack, 12 queen, 13 king, 14 ace); suit c, d, h or s. */
export interface Card {
  readonly rank: number;
  readonly suit: "c" | "d" | "h" | "s";
}

/** The nine kinds of poker hand, worst to best. high_card is what the talk calls "nothing". */
export type HandKind =
  | "high_card"
  | "pair"
  | "two_pair"
  | "three_of_a_kind"
  | "straight"
  | "flush"
  | "full_house"
  | "four_of_a_kind"
  | "straight_flush";

/** strong: two pair or better. pair: exactly one pair. weak: less than a pair. */
export type Strength = "strong" | "pair" | "weak";

export type RoundName = "before_draw" | "after_draw";

/** Where a hand is. "none" is between hands. */
export type HandStage = "none" | "ante" | "keys_offer" | "deal" | "before_draw" | "draw" | "after_draw" | "showdown" | "pot" | "over";

/** Early, middle or late in the night, from the hand number and the config key game.phases. */
export type NightPhase = "early" | "middle" | "late";

export type MoveKind = "check" | "bet" | "call" | "raise" | "fold";

/** The tells of kit/02-SUBJECT.md, What makes each man himself. */
export type TellName = "sal_puffs_faster" | "vince_toothpick_stops" | "donnie_grins" | "donnie_goes_quiet";

/** How a night ends (kit/02-SUBJECT.md, States, point 4). */
export type NightEndReason = "lost_keys_hand" | "kept_keys" | "left";

/** Why a man made a move: a short code for programs and the same thing in plain words for people. */
export interface Why {
  readonly code: string;
  readonly words: string;
}

/** Every happening carries these. hand is the hand number, 0 before the first hand. */
interface Base {
  readonly tick: number;
  readonly hand: number;
}

// ---- the night ----

export interface NightStarted extends Base {
  readonly kind: "night_started";
  readonly seed: number;
  /** 1 is the first night on this device. Given to the night by whoever starts it. */
  readonly nightNumber: number;
  readonly lastNightBust: boolean;
  readonly startDollars: number;
}

export interface NightEnded extends Base {
  readonly kind: "night_ended";
  readonly reason: NightEndReason;
  readonly handsPlayed: number;
  readonly playerDollars: number;
  /**
   * B1379 (2). The dollars given back to the player at this night's end, all of them: the prices the shop held for
   * things not yet handed over (Game.shopHolds). `playerDollars` has them in it. On a leave it is the amount
   * `player_left` said. Left out where nothing was given back.
   */
  readonly givenBack?: number;
}

export interface PlayerLeft extends Base {
  readonly kind: "player_left";
  readonly dollars: number;
  /** True when he left in the middle of a hand: his cards were folded and the pot stays in the middle. */
  readonly midHand: boolean;
  /**
   * B1379 (2). The dollars given back to him inside the leave, before this was said: the prices the shop held for
   * things not yet handed over (Game.shopHolds). `dollars` has them in it. Left out where nothing was given back.
   */
  readonly givenBack?: number;
}

// ---- a hand: ante and deal ----

export interface HandStarted extends Base {
  readonly kind: "hand_started";
  readonly phase: NightPhase;
  /** True for the one last hand played for the car keys. */
  readonly keysHand: boolean;
  /** Stacks left in the middle from a split pot of the hand before. */
  readonly carriedStacks: number;
}

/** Sal calls for the ante. From here the ante is due from the player. */
export interface AnteCalled extends Base {
  readonly kind: "ante_called";
  readonly stacks: number;
  readonly dollars: number;
}

export interface AntePaid extends Base {
  readonly kind: "ante_paid";
  readonly seat: SeatName;
  readonly stacks: number;
  readonly dollars: number;
  /** True when the ante was the player's last money: he is all in from the start. */
  readonly allIn: boolean;
}

/** A wait of the game has come due: the player has not paid the ante, or has not moved on his turn. */
export interface NudgeDue extends Base {
  readonly kind: "nudge_due";
  readonly about: "ante" | "turn" | "draw" | "show";
  /** 1 for the first nudge time of the config list, 2 for the second and so on. */
  readonly which: number;
  readonly seconds: number;
}

export interface ShuffleStarted extends Base {
  readonly kind: "shuffle_started";
}
export interface DealStarted extends Base {
  readonly kind: "deal_started";
}
export interface DealDone extends Base {
  readonly kind: "deal_done";
  readonly seatsDealt: readonly SeatName[];
}

/** Sal breaks one of the player's rolls into stacks because the player needs them. */
export interface RollBroken extends Base {
  readonly kind: "roll_broken";
  readonly rollsLeft: number;
  readonly looseStacks: number;
}

/** A man pulls out more money because he cannot cover what he is about to pay. */
export interface ManTopsUp extends Base {
  readonly kind: "man_tops_up";
  readonly man: ManName;
  readonly dollars: number;
  /** True the first time tonight for this man (he has a line for it then). */
  readonly firstTonight: boolean;
}

// ---- tells ----

export interface TellShows extends Base {
  readonly kind: "tell_shows";
  readonly man: ManName;
  readonly tell: TellName;
  /** True while the player's poured drink makes this man show his tell more plainly. */
  readonly plain: boolean;
}
export interface TellStops extends Base {
  readonly kind: "tell_stops";
  readonly man: ManName;
  readonly tell: TellName;
}

// ---- betting ----

export interface BettingRoundStarted extends Base {
  readonly kind: "betting_round_started";
  readonly round: RoundName;
  readonly betStacks: number;
  readonly betDollars: number;
}

/** A betting round that is not played: the player is all in, or it is the keys hand. */
export interface BettingRoundSkipped extends Base {
  readonly kind: "betting_round_skipped";
  readonly round: RoundName;
  readonly why: "player_all_in" | "keys_hand";
}

export interface BettingRoundEnded extends Base {
  readonly kind: "betting_round_ended";
  readonly round: RoundName;
  readonly potStacks: number;
  readonly potDollars: number;
  readonly stillIn: readonly SeatName[];
}

export interface TurnStarted extends Base {
  readonly kind: "turn_started";
  readonly seat: SeatName;
  readonly round: RoundName;
  /** What it costs this seat to stay in. 0 means there is no bet in front of him. */
  readonly toCallStacks: number;
  readonly toCallDollars: number;
  readonly mayCheck: boolean;
  readonly mayBet: boolean;
  readonly mayRaise: boolean;
  readonly raisesLeft: number;
  /** True only for the player: this is his first turn facing a bet in this betting round. */
  readonly playersFirstTurnFacingABet: boolean;
}

export interface MoveMade extends Base {
  readonly kind: "move";
  readonly seat: SeatName;
  readonly round: RoundName;
  readonly move: MoveKind;
  /** What this move put in the pot. 0 for a check or a fold. */
  readonly stacks: number;
  readonly dollars: number;
  /** A raise that is the last one the round allows (config key game.maxRaisesPerRound). */
  readonly lastRaiseAllowed: boolean;
  /** The move left the player all in. Never true for a man. */
  readonly allIn: boolean;
  /** For a raise: whose bet or raise it raised. Null otherwise. */
  readonly raisedWhose: SeatName | null;
  /** A fold made when a check was free. */
  readonly foldedWhenCheckWasFree: boolean;
  /** Stacks the player pushed beyond what the round allows; they were slid back to him. */
  readonly stacksSlidBack: number;
  /** Why a man did it. Null for the player. Codes are listed in src/game/men.ts. */
  readonly why: Why | null;
  /**
   * FOR THE READER OF THE NIGHT ON PAPER ONLY. Why the made-up player did it: what he held and which
   * rule or chance of madeUpPlayer (src/game/gaps.ts) decided it. The night adds it to its own list
   * after the hook has been told, so the hook never sees it; nothing in the game or the talk may
   * react to it. Never set for a man, and never set outside a night on paper.
   */
  readonly readerWhy?: Why;
}

/** Something the player tried that does not count. His things go back, or stay as the reason says. */
export interface MoveRefused extends Base {
  readonly kind: "move_refused";
  readonly tried: string;
  /**
   * out_of_turn: it is not his turn; the things go back.
   * too_few: fewer stacks than the move costs; they stay past the line and the turn is not over.
   * knock_facing_a_bet: a knock is a check, and there is a bet to answer.
   * too_many_cards: more cards slid over than config key game.maxSwap; the cards go back.
   * not_now: the move has no meaning at this point of the hand.
   * not_out_of_money: the keys were put past the line while he still has money; they come back.
   */
  readonly reason: "out_of_turn" | "too_few" | "knock_facing_a_bet" | "too_many_cards" | "not_now" | "not_out_of_money" | "bad_cards";
  readonly words: string;
  /** FOR THE READER OF THE NIGHT ON PAPER ONLY, as on a move: why the made-up player tried it. The hook never sees it. */
  readonly readerWhy?: Why;
}

/** The player is all in. amountStacks is what he has in for this betting round (the ante round is 0). */
export interface PlayerAllIn extends Base {
  readonly kind: "player_all_in";
  readonly by: "ante" | "bet" | "call" | "raise" | "spending";
  readonly amountStacks: number;
  readonly firstTonight: boolean;
}

/** What a man put in beyond the player's all-in amount in that round comes back to him. */
export interface StacksReturned extends Base {
  readonly kind: "stacks_returned";
  readonly seat: SeatName;
  readonly stacks: number;
  readonly dollars: number;
}

// ---- the draw ----

export interface DrawStarted extends Base {
  readonly kind: "draw_started";
}
export interface DrawTurnStarted extends Base {
  readonly kind: "draw_turn_started";
  readonly seat: SeatName;
}
export interface CardsSwapped extends Base {
  readonly kind: "cards_swapped";
  readonly seat: SeatName;
  /** 0 means he keeps all five. */
  readonly count: number;
  readonly why: Why | null;
  /** FOR THE READER OF THE NIGHT ON PAPER ONLY, as on a move: why the made-up player gave up these cards. The hook never sees it. */
  readonly readerWhy?: Why;
}

// ---- the showdown and the pot ----

/** Sal calls for the cards. For the talk the showdown runs from here to pot_pushed. */
export interface ShowdownStarted extends Base {
  readonly kind: "showdown_started";
  readonly seats: readonly SeatName[];
}

export interface HandShown extends Base {
  readonly kind: "hand_shown";
  readonly seat: SeatName;
  readonly handKind: HandKind;
  /** The hand in words, such as "pair of kings". */
  readonly name: string;
  readonly cards: readonly Card[];
}

export interface PotEnded extends Base {
  readonly kind: "pot_ended";
  readonly endedBy: "showdown" | "everyone_folded";
  readonly keysHand: boolean;
  readonly winners: readonly SeatName[];
  readonly potStacks: number;
  readonly potDollars: number;
  /** What each winner takes, in stacks. */
  readonly shares: Readonly<Partial<Record<SeatName, number>>>;
  /** Stacks that could not be shared evenly and stay in the middle for the next hand. */
  readonly oddStacksLeft: number;
  /** What each seat put in this hand, in stacks, the ante included. */
  readonly putInStacks: Readonly<Record<SeatName, number>>;
  /** Seats that were in to the end and lost. */
  readonly lostAtTheEnd: readonly SeatName[];
  /** high_card: the two best hands were of one kind and the win was settled by a kicker. exact: a split. */
  readonly tie: null | "high_card" | "exact";
  /** Who made the last bet or raise of the hand, and whether anybody called it. */
  readonly lastBetOrRaiseBy: SeatName | null;
  readonly lastBetOrRaiseCalled: boolean;
  /** The kind of each winner's five cards, and whether he was bluffing when the pot ended. */
  readonly winnerKind: HandKind;
  readonly winnerStrength: Strength;
  readonly winnerWasBluffing: boolean;
}

/** After everyone folded to him, the player turned his cards up anyway. */
export interface PlayerShowedAfterWin extends Base {
  readonly kind: "player_showed_after_win";
  readonly handKind: HandKind;
  readonly lessThanAPair: boolean;
}

/** Sal has pushed the pot to the winner. This ends the showdown for the talk. */
export interface PotPushed extends Base {
  readonly kind: "pot_pushed";
  readonly to: readonly SeatName[];
}

export interface HandEnded extends Base {
  readonly kind: "hand_ended";
  readonly dollarsAfter: Readonly<Record<SeatName, number>>;
}

// ---- the keys ----

/** An ante came and the player cannot pay it. */
export interface OutOfMoney extends Base {
  readonly kind: "out_of_money";
}
/** Sal offers one last hand for the car keys. The hold of config key game.keysHoldSeconds starts here. */
export interface KeysOffered extends Base {
  readonly kind: "keys_offered";
  readonly holdSeconds: number;
}
export interface KeysStaked extends Base {
  readonly kind: "keys_staked";
}
/** Only the stacks moved now against the keys. Any ante already in the pot stays there and counts once. */
export interface KeysMatched extends Base {
  readonly kind: "keys_matched";
  readonly man: ManName;
  readonly stacks: number;
  readonly dollars: number;
}
/** The player's hand tied for the best on the keys hand: it is dealt again, stacks and keys still in the middle. */
export interface KeysHandTied extends Base {
  readonly kind: "keys_hand_tied";
}
export interface KeysWon extends Base {
  readonly kind: "keys_won";
  readonly stacks: number;
  readonly dollars: number;
}
export interface KeysLost extends Base {
  readonly kind: "keys_lost";
}
/** The player kept the keys for the whole hold: Sal says good night. */
export interface KeysKept extends Base {
  readonly kind: "keys_kept";
}

// ---- things the player does that are not poker moves ----

/** The faces of the player's cards were turned to a man's eyes for longer than config key game.cardsSeenSeconds. */
export interface CardsSeen extends Base {
  readonly kind: "cards_seen";
  readonly by: readonly ManName[];
}

/** The player poured a drink for a man: his tell shows more plainly for the next hands. */
export interface DrinkPouredFor extends Base {
  readonly kind: "drink_poured_for";
  readonly man: ManName;
  readonly plainForHands: number;
}

/**
 * Anything else the player does with his hands and head that the game itself does not act on.
 * For the buy menu and for hands on the men, name is exactly the name in script/shop_events.json.
 */
export interface ThingDone extends Base {
  readonly kind: "thing_done";
  readonly name: string;
  readonly man: ManName | null;
  /** A delayed answer belongs to the use, not necessarily to the last thing done to this man. */
  readonly answerTo?: ThingCause;
  /** The tick the thing happened on, where the game was given it later than that (see PlayerInput, `thing`). Left out where it is this event's own tick. */
  readonly happenedTick?: number;
}

export interface ThingCause {
  readonly event: string;
  readonly tick: number;
}

/** Money that leaves the player's pile outside a hand: a thing bought from Sal, or money thrown at a man. */
export interface MoneySpent extends Base {
  readonly kind: "money_spent";
  readonly to: "house" | ManName;
  readonly stacks: number;
  readonly dollars: number;
  readonly what: string;
}

// ---- lines ----

/** A line the hook answered with. Kept in the night's list so the transcript prints it in its place. */
export interface LineSaid extends Base {
  readonly kind: "line_said";
  readonly line: HookLine;
}

// ---- for the reader of the night on paper only ----

/** One seat's five cards, with their kind and their name in words, as the reader of the paper night is shown them. */
export interface ReaderHand {
  readonly seat: SeatName;
  readonly cards: readonly Card[];
  readonly handKind: HandKind;
  /** The hand in words, such as "pair of kings". */
  readonly name: string;
}

/**
 * FOR THE READER OF THE NIGHT ON PAPER ONLY: the cards the seats hold, so that a reader can check a
 * man's "Why" and what is said about the cards. after_deal: all the seats dealt in, in seat order,
 * once the deal is done. after_draw: the seats still in, once the draw is over.
 * It is not a happening at the table. The game never gives it out; the night (src/game/night.ts)
 * puts it in its own list. The hook is never told it, the referee never sees it, no seeded stream is
 * drawn from to make it, and nothing in the game or the talk may react to it. A night's list with
 * these taken out is the night as it was before they were added.
 */
export interface ReaderCards extends Base {
  readonly kind: "reader_cards";
  readonly when: "after_deal" | "after_draw";
  readonly hands: readonly ReaderHand[];
}

export type GameEvent =
  | NightStarted
  | NightEnded
  | PlayerLeft
  | HandStarted
  | AnteCalled
  | AntePaid
  | NudgeDue
  | ShuffleStarted
  | DealStarted
  | DealDone
  | RollBroken
  | ManTopsUp
  | TellShows
  | TellStops
  | BettingRoundStarted
  | BettingRoundSkipped
  | BettingRoundEnded
  | TurnStarted
  | MoveMade
  | MoveRefused
  | PlayerAllIn
  | StacksReturned
  | DrawStarted
  | DrawTurnStarted
  | CardsSwapped
  | ShowdownStarted
  | HandShown
  | PotEnded
  | PlayerShowedAfterWin
  | PotPushed
  | HandEnded
  | OutOfMoney
  | KeysOffered
  | KeysStaked
  | KeysMatched
  | KeysHandTied
  | KeysWon
  | KeysLost
  | KeysKept
  | CardsSeen
  | DrinkPouredFor
  | ThingDone
  | MoneySpent
  | LineSaid
  | ReaderCards;

export type GameEventKind = GameEvent["kind"];

// ---- the read-only view of the table ----

export interface SeatView {
  readonly name: SeatName;
  readonly isMan: boolean;
  /** Money on the table in front of this seat. Money in the pot is not counted here. */
  readonly dollars: number;
  readonly stacks: number;
  /** Dealt into the hand that is being played and not folded. */
  readonly inHand: boolean;
  readonly folded: boolean;
  /** What he has put in the pot in the betting round being played, and in the whole hand. */
  readonly putInThisRoundStacks: number;
  readonly putInThisHandStacks: number;
  /** His five cards, or an empty list when he holds none. The view tells the truth about every seat. */
  readonly cards: readonly Card[];
  /** The kind and strength of his five cards right now. Null when he holds none. */
  readonly handKind: HandKind | null;
  readonly handName: string | null;
  readonly strength: Strength | null;
  /** True from a bet or raise made with less than a pair until the hand ends or the draw gives a pair or better. */
  readonly bluffing: boolean;
  /** How many cards he swapped at the draw of this hand. Null before his draw. */
  readonly swapped: number | null;
  /** The tells that are showing on him right now. Always empty for the player. */
  readonly tellsShowing: readonly TellName[];
  /** Hands left in which his tell shows more plainly, after the player poured for him. */
  readonly plainTellHandsLeft: number;
  /** How many times he has topped up tonight. Always 0 for the player. */
  readonly topUpsTonight: number;
}

export interface PlayerView {
  readonly rolls: number;
  readonly looseStacks: number;
  readonly allIn: boolean;
  /** Stacks lying past the line that are too few for a move. They are still his. */
  readonly stacksPastTheLine: number;
  readonly hasKeys: boolean;
  /** The voluntary reveal after everyone else folded, not a showdown. Resets on the next deal. */
  readonly showedAfterWin: boolean;
  /** The men who have seen the faces of his cards in this hand. */
  readonly cardsSeenBy: readonly ManName[];
  readonly winsInARow: number;
  readonly lossesInARow: number;
  readonly foldsInARow: number;
  readonly potsWonTonight: number;
}

export interface LastMove {
  readonly tick: number;
  readonly seat: SeatName;
  readonly move: MoveKind;
  readonly stacks: number;
  readonly why: Why | null;
}

export interface ShowdownView {
  readonly endedBy: "showdown" | "everyone_folded";
  readonly winners: readonly SeatName[];
  readonly potStacks: number;
  readonly tie: null | "high_card" | "exact";
  readonly shown: readonly { readonly seat: SeatName; readonly handKind: HandKind; readonly name: string }[];
}

export interface TableView {
  readonly tick: number;
  readonly seed: number;
  readonly nightNumber: number;
  readonly nightOver: boolean;
  readonly nightEndReason: NightEndReason | null;
  /** The hand number, 1 for the first hand of the night, 0 before it. */
  readonly handNumber: number;
  readonly phase: NightPhase;
  readonly stage: HandStage;
  /** The betting round being played, or null outside a betting round. */
  readonly round: RoundName | null;
  readonly keysHand: boolean;
  /** Everything in the middle, the stacks carried from a split pot included. */
  readonly potStacks: number;
  readonly potDollars: number;
  /** Whose turn it is, in a betting round or at the draw. Null when it is nobody's. */
  readonly turn: SeatName | null;
  readonly turnStartedTick: number | null;
  /** What it costs the seat whose turn it is to stay in. 0 with no bet in front of him. */
  readonly toCallStacks: number;
  readonly toCallDollars: number;
  readonly betStacks: number;
  readonly raisesMadeThisRound: number;
  readonly raisesLeftThisRound: number;
  /** Who made the last bet or raise in this betting round. Null when nobody has bet. */
  readonly lastBetOrRaiseBy: SeatName | null;
  /** The bet is on the player for the first time: from the start of his first turn facing a bet in a round until he has moved. */
  readonly betOnPlayerFirstTime: boolean;
  readonly lastMove: LastMove | null;
  /** The result of the hand's showdown, from pot_ended until the next hand starts. Null before. */
  readonly showdown: ShowdownView | null;
  readonly seats: Readonly<Record<SeatName, SeatView>>;
  readonly order: readonly SeatName[];
  readonly stillIn: readonly SeatName[];
  readonly player: PlayerView;
  /** All the money there is: every seat, the middle, and what the player has spent. For the money check. */
  readonly totalDollars: number;
}

// ---- the hook ----

/** One line to print in the night's transcript. The words come from the script's data, never from code. */
export interface HookLine {
  readonly speaker: string;
  readonly lineId: string;
  readonly words: string;
  /** Why it was said, in plain words. */
  readonly why: string;
  readonly momentId?: string;
  /** The tick the line starts on. Left out, it is the tick of the call. */
  readonly startTick?: number;
}

/**
 * The plain hook a night takes. The night calls tell() with each happening right after it happened,
 * and the hook may answer with lines to print. The other three are optional:
 *   step     called once on every tick after that tick's happenings, for lines that come due with
 *            no new happening (nudges, fillers, stories)
 *   mayMove  asked before a man moves and before Sal does a dealer's step (the ante call, the
 *            shuffle, the deal, the call for the cards, the push of the pot); answer false while that
 *            man is saying a line and the night asks again on the next tick
 *   payoutHeld  a due end of hand waited this tick for the dealer's physical payout
 * A bare function is taken as tell().
 */
export interface NightHookObject {
  tell(happening: GameEvent, view: TableView): readonly HookLine[] | void;
  step?(tick: number, view: TableView): readonly HookLine[] | void;
  mayMove?(seat: SeatName, tick: number, view: TableView): boolean;
  payoutHeld?(tick: number): void;
}
export type NightHook = NightHookObject | NightHookObject["tell"];
