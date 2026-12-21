// The rules of the game as a program with no picture (kit/02-SUBJECT.md, The game): five-card draw
// for cash, four seats, one deck. The deal, the two rounds of betting, the draw, the showdown, the
// money, all in, the keys and the end of a night.
//
// How it is driven. The game never looks at a clock and never moves by itself. Whoever drives it
// (the night on paper now, the room later) sets `tick`, asks pending() what comes next, and then
// either calls advance() for a step of Sal's or of a man, or hands in what the player did with
// player(). Every happening goes out through the listener, in order, stamped with the tick.
// Every choice of chance comes from the seeded generator: the deck from the stream "deal", each
// man's choices from his own stream "man.<name>".
//
// Money is counted in whole stacks. After every step the game adds up all the money there is and
// throws if a stack was made or lost anywhere but where the rules say (a man topping up).
import { createRandom, type Random } from "../core/random";
import { isVinceMiss, markVinceMiss } from "../core/dart-miss";
import { carryPat } from "../core/pat-contact";
import { kindOfScore, nameOfScore, scoreHand, shuffledDeck, strengthOfScore, tieRanksOfScore, kindIndexOfScore } from "./cards";
import type {
  Card,
  GameEvent,
  HandKind,
  HandStage,
  LastMove,
  ManName,
  MoveKind,
  NightEndReason,
  RoundName,
  SeatName,
  SeatView,
  ShowdownView,
  ThingCause,
  Strength,
  TableView,
  TellName,
  Why,
  MoveRefused,
  PlayerAllIn,
} from "./events";
import { chooseAnswerToAllIn, chooseDraw, chooseMove } from "./men";
import { gameNumbers, phaseOfHand, type GameNumbers } from "./numbers";

/** What the player does, as his hands do it (kit/02-SUBJECT.md, How the player makes a move). */
export type PlayerInput =
  /** Stacks pushed past the line: the ante, a bet, a call, a raise, or all he has. */
  | { readonly do: "push_stacks"; readonly stacks: number }
  /** A knock on the table: a check, or at the draw keeping all five. */
  | { readonly do: "knock" }
  /** Cards laid face down past the line: a fold in a betting round, a swap at the draw. Places 0 to 4 in his hand. */
  | { readonly do: "cards_past_line"; readonly cards: readonly number[] }
  /** Cards laid face up, or the fan turned to the men: the showdown, or showing after everyone folded. */
  | { readonly do: "show" }
  /** The car keys put past the line. */
  | { readonly do: "stake_keys" }
  /** "Leave the table" on the watch. */
  | { readonly do: "leave" }
  /** The faces of his cards held where these men see them for longer than game.cardsSeenSeconds. */
  | { readonly do: "show_cards_to"; readonly men: readonly ManName[] }
  /** A drink poured for a man. */
  | { readonly do: "pour_for"; readonly man: ManName }
  /** Anything else the game only carries in its list (for the buy menu: a name of script/shop_events.json). */
  | {
      readonly do: "thing";
      readonly name: string;
      readonly man: ManName | null;
      /** The tick the thing happened on, where it is given to the game later than that (an event of the shop: the tick of the use). Carried on `thing_done`; the game does not read it. */
      readonly happenedTick?: number;
      readonly answerTo?: ThingCause;
    }
  /** Money that leaves his pile outside a bet: a thing bought from Sal ("house"), or money thrown at a man. */
  | { readonly do: "spend"; readonly stacks: number; readonly to: "house" | ManName; readonly what: string; /** Whole rolls of his handed over as that money: `stacks` is their worth, and none is broken for it. */ readonly rolls?: number };

/** What comes next and whose it is. A dealer's step is Sal's. */
export type StepKind =
  | "start_hand"
  | "ante"
  | "match_keys"
  | "stake_keys"
  | "shuffle"
  | "deal"
  | "finish_deal"
  | "open_round"
  | "turn"
  | "open_draw"
  | "draw"
  | "call_for_cards"
  | "show"
  | "name_pot"
  | "push_pot"
  | "end_hand"
  | "end_night";
export interface Step {
  readonly actor: SeatName;
  readonly what: StepKind;
}

interface Seat {
  name: SeatName;
  isMan: boolean;
  stacks: number;
  inHand: boolean;
  folded: boolean;
  anted: boolean;
  cards: Card[];
  roundIn: number;
  handIn: number;
  swapped: number | null;
  shown: boolean;
  bluffing: boolean;
  looseThisHand: boolean;
  topUps: number;
  plainUntilHand: number;
  tells: TellName[];
}

interface Round {
  name: RoundName;
  bet: number;
  level: number;
  raises: number;
  lastAggressor: SeatName | null;
  acted: Set<SeatName>;
  /** No more bets or raises: the player is all in. */
  closed: boolean;
  playerHasFacedABet: boolean;
}

export interface GameOptions {
  readonly seed: number;
  readonly numbers?: GameNumbers;
  readonly random?: Random;
  /** 1 is the first night on this device. */
  readonly nightNumber?: number;
  readonly lastNightBust?: boolean;
  readonly onEvent?: (event: GameEvent, game: Game) => void;
  /** For tests and presets only: the deck of a hand, top card first, in place of a shuffled one. Asked once a deal. */
  readonly stackedDeck?: (handNumber: number, deal: number) => Card[] | null;
  /**
   * Ruling B180: the tells of a deal are held back at `deal_done` until `showDealTells()` is called. The night
   * sets it and calls that on the tick `deal_done` stood on before B162, when the cards lie. Not set: the tells
   * show with `deal_done`, as ever.
   */
  readonly holdDealTells?: boolean;
}

type Refusal = MoveRefused["reason"];
type DistributiveOmit<T, K extends keyof any> = T extends unknown ? Omit<T, K> : never;
type EventBody = DistributiveOmit<GameEvent, "tick" | "hand">;

const REFUSAL_WORDS: Record<Refusal, string> = {
  out_of_turn: "it is not his turn, so nothing counts and his things go back",
  too_few: "too few stacks for the move: they stay past the line and it is still his turn",
  knock_facing_a_bet: "a knock is a check, and there is a bet to answer: it is still his turn",
  too_many_cards: "more cards than the draw allows: they go back to him and it is still his turn",
  not_now: "that move means nothing at this point of the hand",
  not_out_of_money: "the keys can only be staked when he is out of money: they come back",
  bad_cards: "those are not cards of his hand",
};

export class Game {
  /** Set by the driver before each call. Stamped on every happening. */
  tick = 0;
  readonly seed: number;
  readonly n: GameNumbers;
  readonly random: Random;
  readonly nightNumber: number;
  readonly lastNightBust: boolean;
  /** Everything that has happened, in order. */
  readonly events: GameEvent[] = [];

  private readonly onEvent?: (event: GameEvent, game: Game) => void;
  private readonly stackedDeck?: GameOptions["stackedDeck"];
  private readonly holdDealTells: boolean;
  /** True from a `deal_done` until `showDealTells()`, when the option is set (B180). */
  private dealTellsHeld = false;
  private readonly seats: Record<SeatName, Seat>;
  private readonly order: readonly SeatName[];
  private started = false;
  private nightOver = false;
  private endReason: NightEndReason | null = null;
  private nightEndedSaid = false;
  private handNumber = 0;
  private handsPlayed = 0;
  private stage: HandStage = "none";
  private keysHand = false;
  private deals = 0;
  private pot = 0;
  private house = 0;
  /** B1379 (1). The stacks the shop holds for things paid for and not yet handed over, as last told (shopHolds) and what the house took since. */
  private held = 0;
  /** True once a shop has told what it holds. A game played with no shop gives nothing back. */
  private heldTold = false;
  /** The stacks given back at this night's end. */
  private givenBackStacks = 0;
  private topUpStacksTonight = 0;
  private deck: Card[] = [];
  private round: Round | null = null;
  private turn: SeatName | null = null;
  private turnStartedTick: number | null = null;
  private betOnPlayerFirstTime = false;
  private next: Step | null = null;
  private lastMove: LastMove | null = null;
  private handAggressor: SeatName | null = null;
  private showdown: ShowdownView | null = null;
  private shownList: { seat: SeatName; handKind: HandKind; name: string }[] = [];
  private result: { winners: SeatName[]; shares: Partial<Record<SeatName, number>>; odd: number; uncontested: boolean } | null = null;
  // the player
  private rolls = 0;
  private allIn = false;
  private allInBefore = false;
  private pastLine = 0;
  private unsettledShort = 0;
  private confirmShort: PlayerInput | null = null;
  private hasKeys = true;
  private keysInMiddle = false;
  private seenBy: ManName[] = [];
  private winsInARow = 0;
  private lossesInARow = 0;
  private foldsInARow = 0;
  private potsWon = 0;
  private showedAfterWin = false;
  private version = 0;
  private viewCache: { version: number; view: TableView } | null = null;

  constructor(options: GameOptions) {
    this.seed = options.seed;
    this.n = options.numbers ?? gameNumbers();
    this.random = options.random ?? createRandom(options.seed);
    this.nightNumber = options.nightNumber ?? 1;
    this.lastNightBust = options.lastNightBust ?? false;
    this.onEvent = options.onEvent;
    this.stackedDeck = options.stackedDeck;
    this.holdDealTells = options.holdDealTells ?? false;
    this.order = this.n.order;
    const seat = (name: SeatName): Seat => ({
      name,
      isMan: name !== "You",
      stacks: name === "You" ? this.n.startTotalStacks : this.n.menStartStacks,
      inHand: false,
      folded: false,
      anted: false,
      cards: [],
      roundIn: 0,
      handIn: 0,
      swapped: null,
      shown: false,
      bluffing: false,
      looseThisHand: false,
      topUps: 0,
      plainUntilHand: 0,
      tells: [],
    });
    this.seats = { Donnie: seat("Donnie"), You: seat("You"), Vince: seat("Vince"), Sal: seat("Sal") };
    this.rolls = this.n.startRolls;
  }

  // ---------------------------------------------------------------------------------------------
  // What the driver calls
  // ---------------------------------------------------------------------------------------------

  /** Starts the night: the player has sat down with his money. */
  startNight(): void {
    if (this.started) throw new Error("The night has already started.");
    this.started = true;
    this.emit({ kind: "night_started", seed: this.seed, nightNumber: this.nightNumber, lastNightBust: this.lastNightBust, startDollars: this.n.startDollars });
    this.next = { actor: this.n.dealer, what: "start_hand" };
    this.checkMoney();
  }

  /** What comes next and whose it is. Null before the night starts and after it has ended. */
  pending(): Step | null {
    return this.next;
  }

  get over(): boolean {
    return this.nightEndedSaid;
  }

  /** Does the next step when it is Sal's or a man's. Throws when the next thing is the player's to do. */
  advance(): void {
    const step = this.next;
    if (!step) throw new Error("Nothing is pending: the night has not started or is over.");
    if (step.actor === "You") throw new Error(`The game waits for the player (${step.what}); it never moves for him.`);
    switch (step.what) {
      case "start_hand":
        this.startHand();
        break;
      case "ante":
        this.manAntes(step.actor as ManName);
        break;
      case "match_keys":
        this.manMatchesKeys(step.actor as ManName);
        break;
      case "shuffle":
        this.emit({ kind: "shuffle_started" });
        this.next = { actor: this.n.dealer, what: "deal" };
        break;
      case "deal":
        this.stage = "deal";
        this.emit({ kind: "deal_started" });
        this.next = { actor: this.n.dealer, what: "finish_deal" };
        break;
      case "finish_deal":
        this.finishDeal();
        break;
      case "open_round":
        this.openRound();
        break;
      case "turn":
        this.manMoves(step.actor as ManName);
        break;
      case "open_draw":
        this.openDraw();
        break;
      case "draw":
        this.manDraws(step.actor as ManName);
        break;
      case "call_for_cards":
        this.callForCards();
        break;
      case "show":
        this.seatShows(step.actor);
        break;
      case "name_pot":
        this.namePot();
        break;
      case "push_pot":
        this.pushPot();
        break;
      case "end_hand":
        this.endHand();
        break;
      case "end_night":
        this.sayNightEnded();
        break;
      default:
        throw new Error(`No such step: ${step.what}`);
    }
    this.afterStep();
  }

  /** What the player did. True when it counted; false when it was refused (a move_refused happening says why). */
  player(input: PlayerInput): boolean {
    if (!this.started || this.nightOver) return false;
    const counted = this.playerDoes(input);
    this.afterStep();
    return counted;
  }

  /** The physical share temporarily missing from the felt. A simultaneous
   * named push can still pay in full, but cannot cash that share in. */
  shortInMotion(stacks: number, confirm: PlayerInput | null = null): void {
    this.unsettledShort = Number.isInteger(stacks) && stacks > 0 ? Math.min(this.pastLine, stacks) : 0;
    this.confirmShort = confirm;
  }

  /** The hands withdrew this much of a short offer before it was paid.
   * Not a move or a refund: no money, turn, event or clock changes. */
  withdrawShortOffer(stacks: number): boolean {
    if (this.next?.actor !== "You" || !Number.isInteger(stacks) || stacks <= 0 || stacks > this.pastLine) return false;
    this.pastLine -= stacks;
    this.unsettledShort = Math.min(this.pastLine, this.unsettledShort);
    this.version++; // invalidate the cached public count even on a quiet tick
    return true;
  }

  /**
   * B1379 (1). What the shop holds: the prices taken for things not yet handed over, in stacks (world.shop.held,
   * told by src/game/system.ts before every step). When the night ends, by a leave or any other way, the game
   * gives these stacks back to the player's seat out of the house (giveBackHeld). A number that is no count of
   * stacks is taken as nothing held. Told after the night's end, it moves nothing: the giving back is only inside
   * the leave and inside the night's end, and neither comes twice.
   */
  shopHolds(stacks: number): void {
    this.heldTold = true;
    this.held = Number.isInteger(stacks) && stacks > 0 ? stacks : 0;
  }

  /** The night ends: what the shop holds is the player's again, once. Never more than the house took. */
  private giveBackHeld(): number {
    const back = Math.min(this.held, this.house);
    this.held = 0;
    if (back <= 0) return 0;
    this.seats.You.stacks += back;
    this.house -= back;
    this.givenBackStacks += back;
    return back;
  }

  /** The player kept the keys for the whole of game.keysHoldSeconds: Sal says good night. The driver times it. */
  keysHoldRanOut(): void {
    if (this.stage !== "keys_offer" || this.nightOver) throw new Error("The keys are not on offer.");
    this.emit({ kind: "keys_kept" });
    this.finishNight("kept_keys");
    this.afterStep();
  }

  /** All the money there is, in stacks: every seat, the middle, and what the player spent on things. */
  totalStacks(): number {
    return this.order.reduce((sum, s) => sum + this.seats[s].stacks, 0) + this.pot + this.house;
  }
  /** What the total must be: what everyone sat down with, and what the men have pulled out since. */
  expectedTotalStacks(): number {
    return this.n.startTotalStacks + this.n.menInOrder.length * this.n.menStartStacks + this.topUpStacksTonight;
  }

  // ---------------------------------------------------------------------------------------------
  // The hand, step by step
  // ---------------------------------------------------------------------------------------------

  private startHand(): void {
    this.handNumber++;
    this.keysHand = false;
    this.deals = 0;
    this.resetHand();
    this.showdown = null;
    const you = this.seats.You;
    this.stage = "ante";
    this.emit({ kind: "hand_started", phase: phaseOfHand(this.n, this.handNumber), keysHand: you.stacks === 0, carriedStacks: this.pot });
    if (you.stacks === 0) {
      this.offerKeys();
      return;
    }
    this.emit({ kind: "ante_called", stacks: this.n.anteStacks, dollars: this.dollars(this.n.anteStacks) });
    this.nextAnte();
  }

  /** Clears what belongs to one deal. The pot is left as it is. */
  private resetHand(): void {
    for (const s of this.order) {
      const seat = this.seats[s];
      seat.inHand = false;
      seat.folded = false;
      seat.anted = false;
      seat.cards = [];
      seat.roundIn = 0;
      seat.handIn = 0;
      seat.swapped = null;
      seat.shown = false;
      seat.bluffing = false;
      seat.looseThisHand = false;
    }
    this.round = null;
    this.turn = null;
    this.turnStartedTick = null;
    this.betOnPlayerFirstTime = false;
    this.lastMove = null;
    this.handAggressor = null;
    this.shownList = [];
    this.result = null;
    this.allIn = false;
    this.returnPastLine();
    this.seenBy = [];
    this.showedAfterWin = false;
  }

  /** An ante has come and the player cannot pay it: Sal offers one last hand for the car keys. */
  private offerKeys(): void {
    this.keysHand = true;
    this.stage = "keys_offer";
    this.emit({ kind: "out_of_money" });
    this.emit({ kind: "keys_offered", holdSeconds: this.n.keysHoldSeconds });
    this.next = { actor: "You", what: "stake_keys" };
  }

  private nextAnte(): void {
    // A purchase can turn the ordinary ante into a keys hand partway round the table.
    // An earlier ante counts toward that man's stake, not as his whole match.
    const man = this.n.menInOrder.find((m) =>
      this.keysHand ? this.seats[m].handIn < this.n.keysMatchStacks : !this.seats[m].anted,
    );
    if (man) this.next = { actor: man, what: this.keysHand ? "match_keys" : "ante" };
    else if (!this.keysHand && !this.seats.You.anted) this.next = { actor: "You", what: "ante" };
    else this.next = { actor: this.n.dealer, what: "shuffle" };
  }

  private manAntes(man: ManName): void {
    const seat = this.seats[man];
    this.pay(seat, this.n.anteStacks);
    seat.anted = true;
    seat.inHand = true;
    this.emit({ kind: "ante_paid", seat: man, stacks: this.n.anteStacks, dollars: this.dollars(this.n.anteStacks), allIn: false });
    this.nextAnte();
  }

  private manMatchesKeys(man: ManName): void {
    const seat = this.seats[man];
    const stacks = this.n.keysMatchStacks - seat.handIn;
    this.pay(seat, stacks);
    seat.anted = true;
    seat.inHand = true;
    this.emit({ kind: "keys_matched", man, stacks, dollars: this.dollars(stacks) });
    this.nextAnte();
  }

  /** B180: the dealt cards lie; the tells held back at `deal_done` show now. Does nothing when none are held. */
  showDealTells(): void {
    if (!this.dealTellsHeld) return;
    this.dealTellsHeld = false;
    this.updateTells();
  }

  private finishDeal(): void {
    this.deals++;
    const stacked = this.stackedDeck?.(this.handNumber, this.deals);
    this.deck = stacked ? [...stacked] : shuffledDeck(this.random.stream("deal"));
    const dealt = this.order.filter((s) => this.seats[s].inHand);
    // One card at a time round the table, five times, as a dealer does.
    for (let round = 0; round < 5; round++) for (const s of dealt) this.seats[s].cards.push(this.takeCard());
    // Each man's looseness is drawn once a hand, whether or not it comes to be used, so that one
    // man's draw never shifts another's.
    for (const m of this.n.menInOrder) this.seats[m].looseThisHand = this.random.stream(`man.${m}`).chance(this.n.men[m].looseness);
    this.stage = "before_draw";
    this.emit({ kind: "deal_done", seatsDealt: dealt });
    // B180: a man's face does not answer cards that do not lie yet. The night says when they lie.
    if (this.holdDealTells) this.dealTellsHeld = true;
    this.updateTells();
    this.next = { actor: this.n.dealer, what: "open_round" };
  }

  private takeCard(): Card {
    const card = this.deck.shift();
    if (!card) throw new Error("The deck ran out of cards.");
    return card;
  }

  private openRound(): void {
    const name: RoundName = this.stage === "before_draw" ? "before_draw" : "after_draw";
    const bet = name === "before_draw" ? this.n.betStacksBeforeDraw : this.n.betStacksAfterDraw;
    for (const s of this.order) this.seats[s].roundIn = 0;
    if (this.keysHand || this.allIn) {
      this.emit({ kind: "betting_round_skipped", round: name, why: this.keysHand ? "keys_hand" : "player_all_in" });
      this.afterRound(name);
      return;
    }
    this.round = { name, bet, level: 0, raises: 0, lastAggressor: null, acted: new Set(), closed: false, playerHasFacedABet: false };
    this.emit({ kind: "betting_round_started", round: name, betStacks: bet, betDollars: this.dollars(bet) });
    this.startNextTurn(null);
  }

  /** Finds whose turn is next after the given seat (or from the first seat of the order) and starts it, or ends the round. */
  private startNextTurn(after: SeatName | null): void {
    const round = this.round!;
    const inHand = this.order.filter((s) => this.seats[s].inHand);
    if (inHand.length <= 1) {
      this.endRound();
      return;
    }
    const start = after === null ? 0 : this.order.indexOf(after) + 1;
    for (let k = 0; k < this.order.length; k++) {
      const name = this.order[(start + k) % this.order.length];
      const seat = this.seats[name];
      if (!seat.inHand) continue;
      if (name === "You" && this.allIn) continue;
      const owes = seat.roundIn < round.level;
      if (round.closed ? !owes : !owes && round.acted.has(name)) continue;
      this.startTurn(name);
      return;
    }
    this.endRound();
  }

  private startTurn(name: SeatName): void {
    const round = this.round!;
    const seat = this.seats[name];
    const toCall = round.level - seat.roundIn;
    this.turn = name;
    this.turnStartedTick = this.tick;
    let first = false;
    if (name === "You" && toCall > 0 && !round.playerHasFacedABet) {
      round.playerHasFacedABet = true;
      first = true;
      this.betOnPlayerFirstTime = true;
    }
    this.next = { actor: name, what: "turn" };
    this.emit({
      kind: "turn_started",
      seat: name,
      round: round.name,
      toCallStacks: toCall,
      toCallDollars: this.dollars(toCall),
      mayCheck: toCall === 0,
      mayBet: toCall === 0 && !round.closed,
      mayRaise: toCall > 0 && !round.closed && round.raises < this.n.maxRaisesPerRound,
      raisesLeft: round.closed ? 0 : this.n.maxRaisesPerRound - round.raises,
      playersFirstTurnFacingABet: first,
    });
  }

  private manMoves(man: ManName): void {
    const round = this.round!;
    const seat = this.seats[man];
    const toCall = round.level - seat.roundIn;
    const sawVince = man === "Vince" && this.seenBy.includes("Vince") && this.seats.You.inHand;
    const situation = {
      man,
      numbers: this.n.men[man],
      cards: seat.cards,
      round: round.name,
      toCallStacks: toCall,
      betStacks: round.bet,
      mayBet: toCall === 0 && !round.closed,
      mayRaise: toCall > 0 && !round.closed && round.raises < this.n.maxRaisesPerRound,
      raisesMadeThisRound: round.raises,
      looseThisHand: seat.looseThisHand,
      sawPlayersCards: sawVince ? this.seats.You.cards : null,
    };
    const stream = this.random.stream(`man.${man}`);
    const choice = round.closed ? chooseAnswerToAllIn(situation, stream) : chooseMove(situation, stream);
    // What Vince saw is used once: on his next turn after he saw it, if it made him do something.
    if (sawVince && choice.why.code.startsWith("saw_") && choice.why.code !== "saw_strong_checks") this.seenBy = this.seenBy.filter((m) => m !== "Vince");
    this.applyMove(man, choice.move, choice.why);
  }

  /** Carries out a legal move of the seat whose turn it is. Throws if the move is not legal: a man's rules must never make one. */
  private applyMove(name: SeatName, move: MoveKind, why: Why | null, slidBack = 0): void {
    const round = this.round!;
    const seat = this.seats[name];
    const toCall = round.level - seat.roundIn;
    const mayRaise = toCall > 0 && !round.closed && round.raises < this.n.maxRaisesPerRound;
    let stacks = 0;
    let lastRaiseAllowed = false;
    let raisedWhose: SeatName | null = null;
    let foldedWhenCheckWasFree = false;
    switch (move) {
      case "check":
        if (toCall !== 0) throw new Error(`${name} cannot check: there is a bet to answer.`);
        break;
      case "bet":
        if (toCall !== 0 || round.level !== 0 || round.closed) throw new Error(`${name} cannot bet now.`);
        stacks = round.bet;
        break;
      case "call":
        if (toCall <= 0) throw new Error(`${name} cannot call: there is no bet to answer.`);
        stacks = toCall;
        break;
      case "raise":
        if (!mayRaise) throw new Error(`${name} cannot raise now.`);
        stacks = toCall + round.bet;
        raisedWhose = round.lastAggressor;
        break;
      case "fold":
        foldedWhenCheckWasFree = toCall === 0;
        break;
    }
    if (stacks > 0) {
      this.pay(seat, stacks);
      seat.roundIn += stacks;
    }
    if (move === "bet" || move === "raise") {
      if (move === "raise") {
        round.raises++;
        lastRaiseAllowed = round.raises === this.n.maxRaisesPerRound;
      }
      round.level = seat.roundIn;
      round.lastAggressor = name;
      this.handAggressor = name;
      round.acted = new Set([name]);
      if (strengthOfScore(scoreHand(seat.cards)) === "weak") seat.bluffing = true;
    } else {
      round.acted.add(name);
    }
    if (move === "fold") {
      seat.inHand = false;
      seat.folded = true;
      // kit/02-SUBJECT.md: a man is bluffing "from that move until the hand ends or the draw gives him a pair
      // or better". A man who folds has no hand left: his hand has ended, so his bluff and its tell end here,
      // at his fold (the lead's decision B66, Dec 2, 2026). Do not mend this to last until the pot ends.
      seat.bluffing = false;
    }
    const playerAllIn = name === "You" && stacks > 0 && seat.stacks === 0;
    this.noteMove(name, round.name, move, stacks, { lastRaiseAllowed, allIn: playerAllIn, raisedWhose, foldedWhenCheckWasFree, slidBack, why });
    if (playerAllIn) this.playerIsAllIn(move as "bet" | "call" | "raise");
    this.startNextTurn(name);
  }

  private noteMove(
    name: SeatName,
    round: RoundName,
    move: MoveKind,
    stacks: number,
    extra: { lastRaiseAllowed: boolean; allIn: boolean; raisedWhose: SeatName | null; foldedWhenCheckWasFree: boolean; slidBack: number; why: Why | null },
  ): void {
    this.turn = null;
    this.turnStartedTick = null;
    if (name === "You") {
      this.betOnPlayerFirstTime = false;
      this.returnPastLine();
    }
    this.lastMove = { tick: this.tick, seat: name, move, stacks, why: extra.why };
    this.emit({
      kind: "move",
      seat: name,
      round,
      move,
      stacks,
      dollars: this.dollars(stacks),
      lastRaiseAllowed: extra.lastRaiseAllowed,
      allIn: extra.allIn,
      raisedWhose: extra.raisedWhose,
      foldedWhenCheckWasFree: extra.foldedWhenCheckWasFree,
      stacksSlidBack: extra.slidBack,
      why: extra.why,
    });
    this.updateTells();
  }

  /**
   * The player has no money left and is in the hand (kit/02-SUBJECT.md, All in): no side pot;
   * nobody bets or raises again; what a man put in beyond the player's amount in this round goes
   * back to him; a man who has not yet answered the player's amount calls it or folds.
   */
  private playerIsAllIn(by: PlayerAllIn["by"]): void {
    this.allIn = true;
    const first = !this.allInBefore;
    this.allInBefore = true;
    const round = this.round;
    const amount = round ? this.seats.You.roundIn : 0;
    this.emit({ kind: "player_all_in", by, amountStacks: amount, firstTonight: first });
    if (!round) return;
    round.closed = true;
    round.level = amount;
    for (const s of this.order) {
      const seat = this.seats[s];
      const over = seat.roundIn - amount;
      if (s === "You" || over <= 0) continue;
      seat.roundIn -= over;
      seat.handIn -= over;
      seat.stacks += over;
      this.pot -= over;
      this.emit({ kind: "stacks_returned", seat: s, stacks: over, dollars: this.dollars(over) });
    }
  }

  private endRound(): void {
    const round = this.round!;
    this.turn = null;
    this.turnStartedTick = null;
    this.betOnPlayerFirstTime = false;
    this.returnPastLine();
    const stillIn = this.order.filter((s) => this.seats[s].inHand);
    this.emit({ kind: "betting_round_ended", round: round.name, potStacks: this.pot, potDollars: this.dollars(this.pot), stillIn });
    this.round = null;
    this.afterRound(round.name);
  }

  private afterRound(name: RoundName): void {
    const stillIn = this.order.filter((s) => this.seats[s].inHand);
    if (stillIn.length === 1) {
      this.settle(true);
      return;
    }
    if (name === "before_draw") this.next = { actor: this.n.dealer, what: "open_draw" };
    else this.next = { actor: this.n.dealer, what: "call_for_cards" };
  }

  private openDraw(): void {
    this.stage = "draw";
    this.emit({ kind: "draw_started" });
    this.startNextDraw();
  }

  private startNextDraw(): void {
    const name = this.order.find((s) => this.seats[s].inHand && this.seats[s].swapped === null);
    if (!name) {
      this.turn = null;
      this.turnStartedTick = null;
      this.stage = "after_draw";
      this.next = { actor: this.n.dealer, what: "open_round" };
      return;
    }
    this.turn = name;
    this.turnStartedTick = this.tick;
    this.next = { actor: name, what: "draw" };
    this.emit({ kind: "draw_turn_started", seat: name });
  }

  private manDraws(man: ManName): void {
    const seat = this.seats[man];
    const choice = chooseDraw(man, seat.cards, seat.bluffing);
    if (choice.giveUp.length > this.n.maxSwap) throw new Error(`${man} cannot swap ${choice.giveUp.length} cards.`);
    this.swap(seat, choice.giveUp, choice.why);
  }

  private swap(seat: Seat, giveUp: readonly number[], why: Why | null): void {
    for (const place of giveUp) seat.cards[place] = this.takeCard();
    seat.swapped = giveUp.length;
    // A bluff ends when the draw gives him a pair or better.
    if (seat.bluffing && strengthOfScore(scoreHand(seat.cards)) !== "weak") seat.bluffing = false;
    // What a man saw of the player's cards is worth nothing once the player has changed them.
    if (seat.name === "You" && giveUp.length > 0) this.seenBy = [];
    this.emit({ kind: "cards_swapped", seat: seat.name, count: giveUp.length, why });
    this.updateTells();
    this.startNextDraw();
  }

  private callForCards(): void {
    this.stage = "showdown";
    const seats = this.order.filter((s) => this.seats[s].inHand);
    this.emit({ kind: "showdown_started", seats });
    this.startNextShow();
  }

  private startNextShow(): void {
    const name = this.order.find((s) => this.seats[s].inHand && !this.seats[s].shown);
    if (!name) {
      this.turn = null;
      this.turnStartedTick = null;
      this.next = { actor: this.n.dealer, what: "name_pot" };
      return;
    }
    this.turn = name;
    this.turnStartedTick = this.tick;
    this.next = { actor: name, what: "show" };
  }

  private seatShows(name: SeatName): void {
    const seat = this.seats[name];
    const score = scoreHand(seat.cards);
    seat.shown = true;
    const shown = { seat: name, handKind: kindOfScore(score), name: nameOfScore(score) };
    this.shownList.push(shown);
    this.emit({ kind: "hand_shown", ...shown, cards: [...seat.cards] });
    this.startNextShow();
  }

  /** Sal names the winner of a showdown. On the keys hand a dead-even tie with the player in it is dealt again. */
  private namePot(): void {
    const stillIn = this.order.filter((s) => this.seats[s].inHand);
    const best = Math.max(...stillIn.map((s) => scoreHand(this.seats[s].cards)));
    const winners = stillIn.filter((s) => scoreHand(this.seats[s].cards) === best);
    if (this.keysHand && winners.length > 1 && winners.includes("You")) {
      this.emit({ kind: "keys_hand_tied" });
      for (const s of this.order) {
        const seat = this.seats[s];
        seat.cards = [];
        seat.swapped = null;
        seat.shown = false;
        seat.bluffing = false;
      }
      this.shownList = [];
      this.updateTells();
      this.next = { actor: this.n.dealer, what: "shuffle" };
      return;
    }
    this.settle(false);
  }

  /** Works out who takes the pot and says so. The money moves when Sal pushes the pot. */
  private settle(uncontested: boolean): void {
    const stillIn = this.order.filter((s) => this.seats[s].inHand);
    const scores = new Map(stillIn.map((s) => [s, scoreHand(this.seats[s].cards)] as const));
    const best = Math.max(...scores.values());
    const winners = uncontested ? stillIn : stillIn.filter((s) => scores.get(s) === best);
    const share = Math.floor(this.pot / winners.length);
    const odd = this.pot - share * winners.length;
    const shares: Partial<Record<SeatName, number>> = {};
    for (const w of winners) shares[w] = share;
    // A tie settled by a kicker: the best two hands are of one kind with the same pairs or sets.
    let tie: null | "high_card" | "exact" = null;
    if (!uncontested) {
      if (winners.length > 1) tie = "exact";
      else {
        const others = stillIn.filter((s) => s !== winners[0]).map((s) => scores.get(s)!);
        const second = Math.max(...others);
        const kind = kindIndexOfScore(best);
        if (kindIndexOfScore(second) === kind && kind !== 4 && kind !== 8) {
          const setCards = [0, 2, 4, 3, 5, 0, 5, 4, 5][kind];
          const a = tieRanksOfScore(best), b = tieRanksOfScore(second);
          if (a.slice(0, setCards).every((r, i) => r === b[i])) tie = "high_card";
        }
      }
    }
    const first = winners[0];
    const winnerScore = scores.get(first)!;
    this.stage = "pot";
    this.turn = null;
    this.turnStartedTick = null;
    this.result = { winners, shares, odd, uncontested };
    this.showdown = { endedBy: uncontested ? "everyone_folded" : "showdown", winners, potStacks: this.pot, tie, shown: [...this.shownList] };
    const putIn = Object.fromEntries(this.order.map((s) => [s, this.seats[s].handIn])) as Record<SeatName, number>;
    // The runs the talk asks about. A fold breaks a run of wins; only a showdown lost counts as a loss.
    const you = this.seats.You;
    if (winners.includes("You")) {
      this.winsInARow++;
      this.potsWon++;
      this.lossesInARow = 0;
      this.foldsInARow = 0;
    } else if (you.folded) {
      this.foldsInARow++;
      this.winsInARow = 0;
    } else if (you.inHand) {
      this.lossesInARow++;
      this.winsInARow = 0;
      this.foldsInARow = 0;
    }
    this.emit({
      kind: "pot_ended",
      endedBy: uncontested ? "everyone_folded" : "showdown",
      keysHand: this.keysHand,
      winners,
      potStacks: this.pot,
      potDollars: this.dollars(this.pot),
      shares,
      oddStacksLeft: odd,
      putInStacks: putIn,
      lostAtTheEnd: stillIn.filter((s) => !winners.includes(s)),
      tie,
      lastBetOrRaiseBy: this.handAggressor,
      lastBetOrRaiseCalled: this.handAggressor !== null && !uncontested,
      winnerKind: kindOfScore(winnerScore),
      winnerStrength: strengthOfScore(winnerScore),
      winnerWasBluffing: this.seats[first].bluffing,
    });
    this.next = { actor: this.n.dealer, what: "push_pot" };
  }

  private pushPot(): void {
    const result = this.result!;
    for (const w of result.winners) {
      const share = result.shares[w]!;
      this.seats[w].stacks += share;
      this.pot -= share;
    }
    if (this.pot !== result.odd) throw new Error("The pot did not come out even.");
    this.emit({ kind: "pot_pushed", to: result.winners });
    if (this.keysHand && this.keysInMiddle) {
      this.keysInMiddle = false;
      if (result.winners.length === 1 && result.winners[0] === "You") {
        this.hasKeys = true;
        const won = result.shares.You!;
        this.emit({ kind: "keys_won", stacks: won, dollars: this.dollars(won) });
      } else {
        this.emit({ kind: "keys_lost" });
      }
    }
    this.next = { actor: this.n.dealer, what: "end_hand" };
  }

  private endHand(): void {
    const lostKeys = this.keysHand && !this.hasKeys;
    for (const s of this.order) {
      const seat = this.seats[s];
      seat.cards = [];
      seat.inHand = false;
      seat.bluffing = false;
    }
    this.updateTells();
    this.stage = "none";
    this.handsPlayed++;
    this.allIn = false;
    this.seenBy = [];
    this.emit({ kind: "hand_ended", dollarsAfter: Object.fromEntries(this.order.map((s) => [s, this.dollars(this.seats[s].stacks)])) as Record<SeatName, number> });
    this.keysHand = false;
    if (lostKeys) this.finishNight("lost_keys_hand");
    else this.next = { actor: this.n.dealer, what: "start_hand" };
  }

  private finishNight(reason: NightEndReason): void {
    // B1379 (1): inside every end of the night, before night_ended is said. After a leave nothing is left to give.
    this.giveBackHeld();
    this.nightOver = true;
    this.endReason = reason;
    this.turn = null;
    this.turnStartedTick = null;
    this.round = null;
    if (this.stage !== "none") this.stage = "over";
    this.next = { actor: this.n.dealer, what: "end_night" };
  }

  private sayNightEnded(): void {
    this.stage = "over";
    this.nightEndedSaid = true;
    this.next = null;
    this.emit({
      kind: "night_ended",
      reason: this.endReason!,
      handsPlayed: this.handsPlayed,
      playerDollars: this.dollars(this.seats.You.stacks),
      ...(this.givenBackStacks > 0 ? { givenBack: this.dollars(this.givenBackStacks) } : {}),
    });
  }

  // ---------------------------------------------------------------------------------------------
  // The player
  // ---------------------------------------------------------------------------------------------

  private refuse(input: PlayerInput, reason: Refusal): false {
    this.emit({ kind: "move_refused", tried: input.do, reason, words: REFUSAL_WORDS[reason] });
    return false;
  }

  private playerDoes(input: PlayerInput): boolean {
    const you = this.seats.You;
    switch (input.do) {
      case "leave":
        this.playerLeaves();
        return true;
      case "thing":
        this.emit({
          kind: "thing_done", name: input.name, man: input.man,
          ...(typeof input.happenedTick === "number" ? { happenedTick: input.happenedTick } : {}),
          ...(input.answerTo ? { answerTo: input.answerTo } : {}),
        }, input);
        return true;
      case "pour_for":
        this.seats[input.man].plainUntilHand = this.handNumber + this.n.pourTellHands;
        this.emit({ kind: "drink_poured_for", man: input.man, plainForHands: this.n.pourTellHands });
        this.updateTells();
        return true;
      case "show_cards_to": {
        if (!you.inHand || you.cards.length !== 5) return this.refuse(input, "not_now");
        const men = input.men.filter((m) => this.n.menInOrder.includes(m));
        if (men.length === 0) return this.refuse(input, "not_now");
        for (const m of men) if (!this.seenBy.includes(m)) this.seenBy.push(m);
        this.emit({ kind: "cards_seen", by: men });
        return true;
      }
      case "spend":
        return this.playerSpends(input);
      case "stake_keys":
        if (this.stage !== "keys_offer") return this.refuse(input, you.stacks > 0 ? "not_out_of_money" : "not_now");
        this.keysInMiddle = true;
        this.hasKeys = false;
        you.inHand = true;
        you.anted = true;
        this.emit({ kind: "keys_staked" });
        this.stage = "ante";
        this.nextAnte();
        return true;
      default:
        break;
    }
    // From here: a poker move with stacks, a knock, cards or a show.
    const step = this.next;
    const mine = step?.actor === "You";
    if (this.stage === "ante") {
      if (input.do === "push_stacks" && !you.anted && !this.keysHand) return this.playerAntes(input.stacks);
      return this.refuse(input, "not_now");
    }
    if (this.stage === "pot") {
      // Everyone folded to him: he may turn his cards up anyway, once, before the cards are gathered.
      const r = this.result;
      if (input.do === "show" && r?.uncontested && r.winners[0] === "You" && !this.showedAfterWin) {
        this.showedAfterWin = true;
        const score = scoreHand(you.cards);
        this.emit({ kind: "player_showed_after_win", handKind: kindOfScore(score), lessThanAPair: strengthOfScore(score) === "weak" });
        return true;
      }
      return this.refuse(input, "not_now");
    }
    const hasTurns = this.stage === "before_draw" || this.stage === "after_draw" || this.stage === "draw" || this.stage === "showdown";
    if (!hasTurns || !you.inHand) return this.refuse(input, "not_now");
    if (!mine) return this.refuse(input, this.turn && this.turn !== "You" ? "out_of_turn" : "not_now");
    if (step!.what === "turn") return this.playerTurn(input);
    if (step!.what === "draw") return this.playerDraw(input);
    if (step!.what === "show") {
      if (input.do !== "show") return this.refuse(input, "not_now");
      this.seatShows("You");
      return true;
    }
    return this.refuse(input, "not_now");
  }

  private playerAntes(pushed: number): boolean {
    const you = this.seats.You;
    if (!Number.isInteger(pushed) || pushed <= 0) return this.refuse({ do: "push_stacks", stacks: pushed }, "not_now");
    const total = Math.min(this.pastLine - this.unsettledShort + pushed, you.stacks);
    const ante = Math.min(this.n.anteStacks, you.stacks);
    if (total < ante) {
      return this.tooFew({ do: "push_stacks", stacks: pushed }, total);
    }
    this.returnPastLine();
    this.pay(you, ante);
    you.anted = true;
    you.inHand = true;
    const allIn = you.stacks === 0;
    this.emit({ kind: "ante_paid", seat: "You", stacks: ante, dollars: this.dollars(ante), allIn });
    if (allIn) this.playerIsAllIn("ante");
    this.nextAnte();
    return true;
  }

  private playerTurn(input: PlayerInput): boolean {
    const round = this.round!;
    const you = this.seats.You;
    const toCall = round.level - you.roundIn;
    if (input.do === "knock") {
      if (toCall > 0) return this.refuse(input, "knock_facing_a_bet");
      this.returnPastLine();
      this.applyMove("You", "check", null);
      return true;
    }
    if (input.do === "cards_past_line") {
      this.returnPastLine();
      this.applyMove("You", "fold", null);
      return true;
    }
    if (input.do !== "push_stacks") return this.refuse(input, "not_now");
    const confirmed = input === this.confirmShort && input.stacks === 0 && this.unsettledShort === 0 &&
      this.pastLine > 0 && this.pastLine === you.stacks;
    this.confirmShort = null;
    if (!confirmed && (!Number.isInteger(input.stacks) || input.stacks <= 0)) return this.refuse(input, "not_now");
    // What crossed the line is counted when the move commits; stacks already lying there count too.
    const total = Math.min(this.pastLine - this.unsettledShort + input.stacks, you.stacks);
    const raiseOpen = toCall > 0 && round.raises < this.n.maxRaisesPerRound;
    const most = toCall === 0 ? round.bet : raiseOpen ? toCall + round.bet : toCall;
    if (total >= you.stacks && you.stacks <= most) {
      // He pushed in all he has and the round allows all of it: he is all in, whatever the amount.
      this.playerPushesAllIn(toCall);
      return true;
    }
    if (toCall === 0) {
      if (total < round.bet) return this.tooFew(input, total);
      this.applyMove("You", "bet", null, total - round.bet);
      return true;
    }
    if (total < toCall) return this.tooFew(input, total);
    if (raiseOpen && total >= toCall + round.bet) this.applyMove("You", "raise", null, total - (toCall + round.bet));
    else this.applyMove("You", "call", null, total - toCall);
    return true;
  }

  private tooFew(input: PlayerInput, total: number): false {
    // Do not bank a conflicting shortcut for later or withdraw money in motion.
    if (this.unsettledShort === 0) this.pastLine = total;
    return this.refuse(input, "too_few");
  }

  /** The player pays with his last stacks on his turn: a bet, a call or a raise, of the full size or short of it. */
  private playerPushesAllIn(toCall: number): void {
    const round = this.round!;
    const you = this.seats.You;
    const stacks = you.stacks;
    const move: "bet" | "call" | "raise" = toCall === 0 ? "bet" : stacks > toCall ? "raise" : "call";
    const raisedWhose = move === "raise" ? round.lastAggressor : null;
    this.pay(you, stacks);
    you.roundIn += stacks;
    let lastRaiseAllowed = false;
    if (move === "bet" || move === "raise") {
      if (move === "raise") {
        round.raises++;
        lastRaiseAllowed = round.raises === this.n.maxRaisesPerRound;
      }
      round.lastAggressor = "You";
      this.handAggressor = "You";
      if (strengthOfScore(scoreHand(you.cards)) === "weak") you.bluffing = true;
    }
    round.acted.add("You");
    this.noteMove("You", round.name, move, stacks, { lastRaiseAllowed, allIn: true, raisedWhose, foldedWhenCheckWasFree: false, slidBack: 0, why: null });
    this.playerIsAllIn(move);
    this.startNextTurn("You");
  }

  private playerDraw(input: PlayerInput): boolean {
    const you = this.seats.You;
    if (input.do === "knock") {
      this.swap(you, [], null);
      return true;
    }
    if (input.do !== "cards_past_line") return this.refuse(input, "not_now");
    const cards = input.cards;
    const good = cards.length > 0 && cards.every((c) => Number.isInteger(c) && c >= 0 && c < 5) && new Set(cards).size === cards.length;
    if (!good) return this.refuse(input, "bad_cards");
    if (cards.length > this.n.maxSwap) return this.refuse(input, "too_many_cards");
    this.swap(you, cards, null);
    return true;
  }

  private returnPastLine(): void {
    this.pastLine = 0;
    this.unsettledShort = 0;
  }

  /** Leaving by the watch. In the middle of a hand his cards are folded and what is in the middle stays there. */
  private playerLeaves(): void {
    const you = this.seats.You;
    // A pot he has won and that Sal has not pushed yet is pushed to him first.
    if (this.stage === "pot" && this.next?.what === "push_pot" && this.result?.winners.includes("You")) this.pushPot();
    const midHand = this.stage !== "none" && this.stage !== "keys_offer" && you.inHand && this.result === null;
    if (midHand) {
      you.inHand = false;
      you.folded = true;
      you.bluffing = false;
    }
    this.returnPastLine();
    // B1379 (1): inside the leave, before player_left is said, so that the money he leaves with has it.
    const back = this.giveBackHeld();
    this.emit({ kind: "player_left", dollars: this.dollars(you.stacks), midHand, ...(back > 0 ? { givenBack: this.dollars(back) } : {}) });
    this.updateTells();
    this.finishNight("left");
  }

  private playerSpends(input: Extract<PlayerInput, { do: "spend" }>): boolean {
    const you = this.seats.You;
    if (!Number.isInteger(input.stacks) || input.stacks <= 0 || input.stacks > you.stacks) return this.refuse(input, "not_now");
    // WHOLE ROLLS HANDED OVER (the lead's B8263, Dec 16, 2026: a roll tossed at a man is his): `rolls` of his
    // rolls go as they are, `stacks` is their worth to the stack, no roll is broken for it (no roll_broken) and
    // his loose stacks are as they were. Rolls he has not, or a worth that is not theirs: refused, nothing moves.
    const whole = input.rolls ?? 0;
    if (whole !== 0 && (!Number.isInteger(whole) || whole < 0 || whole > this.rolls || whole * this.n.rollStacks !== input.stacks)) return this.refuse(input, "not_now");
    // A roll is broken first, while the money is still his, so that every happening leaves the count whole.
    if (whole > 0) this.rolls -= whole;
    else this.breakRolls(input.stacks);
    you.stacks -= input.stacks;
    if (input.to === "house") {
      this.house += input.stacks;
      // A price the house takes after the shop last told is held too: its thing cannot have been handed over yet.
      if (this.heldTold) this.held += input.stacks;
    } else this.seats[input.to].stacks += input.stacks;
    this.emit({ kind: "money_spent", to: input.to, stacks: input.stacks, dollars: this.dollars(input.stacks), what: input.what });
    if (you.stacks > 0) return true;
    // Money that runs out by spending is the same as money lost at cards (kit/13-SHOP.md, section 2).
    if (this.stage === "ante" && !you.anted && !this.keysHand) {
      this.offerKeys();
    } else if (you.inHand && !this.allIn && this.result === null && this.stage !== "showdown") {
      const wasMyTurn = this.turn === "You" && this.round !== null;
      this.playerIsAllIn("spending");
      if (this.round) {
        if (wasMyTurn) {
          this.turn = null;
          this.round.acted.add("You");
          this.betOnPlayerFirstTime = false;
          this.startNextTurn("You");
        } else if (this.turn && this.seats[this.turn].roundIn >= this.round.level) {
          // The man whose turn it was has nothing left to answer.
          const was = this.turn;
          this.turn = null;
          this.startNextTurn(was);
        }
      }
    }
    return true;
  }

  // ---------------------------------------------------------------------------------------------
  // Money, tells, the view
  // ---------------------------------------------------------------------------------------------

  private dollars(stacks: number): number {
    return stacks * this.n.stackValue;
  }

  /** Moves stacks from a seat into the middle. A man who cannot cover it tops up first; the player's roll is broken when he needs stacks. */
  private pay(seat: Seat, stacks: number): void {
    if (seat.isMan) {
      while (seat.stacks < stacks) {
        seat.stacks += this.n.menTopUpStacks;
        this.topUpStacksTonight += this.n.menTopUpStacks;
        seat.topUps++;
        this.emit({ kind: "man_tops_up", man: seat.name as ManName, dollars: this.dollars(this.n.menTopUpStacks), firstTonight: seat.topUps === 1 });
      }
    } else {
      if (seat.stacks < stacks) throw new Error("The player cannot pay more than he has.");
      this.breakRolls(stacks);
    }
    seat.stacks -= stacks;
    seat.handIn += stacks;
    this.pot += stacks;
    if (!seat.isMan) this.breakRolls(0);
  }

  /** Sal breaks a roll into stacks when the player needs more loose stacks than he has. */
  private breakRolls(needLoose: number): void {
    const you = this.seats.You;
    // Rolls can never be worth more than his money.
    while (this.rolls > 0 && (this.rolls * this.n.rollStacks > you.stacks || you.stacks - this.rolls * this.n.rollStacks < needLoose)) {
      this.rolls--;
      this.emit({ kind: "roll_broken", rollsLeft: this.rolls, looseStacks: you.stacks - this.rolls * this.n.rollStacks });
    }
  }

  /** Works out which tells should be showing and says what changed (kit/02-SUBJECT.md, What makes each man himself). */
  private updateTells(): void {
    // Held after a deal (B180): nothing shows and nothing stops until the night calls `showDealTells()`.
    if (this.dealTellsHeld) return;
    for (const m of this.n.menInOrder) {
      const seat = this.seats[m];
      const holds = seat.inHand && seat.cards.length === 5;
      const strong = holds && strengthOfScore(scoreHand(seat.cards)) === "strong";
      const want: TellName[] = [];
      if (m === "Sal" && holds && seat.bluffing) want.push("sal_puffs_faster");
      if (m === "Vince" && strong) want.push("vince_toothpick_stops");
      if (m === "Donnie" && strong) want.push("donnie_grins");
      if (m === "Donnie" && holds && seat.bluffing) want.push("donnie_goes_quiet");
      const had = seat.tells;
      seat.tells = want;
      for (const t of had) if (!want.includes(t)) this.emit({ kind: "tell_stops", man: m, tell: t });
      for (const t of want) if (!had.includes(t)) this.emit({ kind: "tell_shows", man: m, tell: t, plain: this.plainLeft(seat) > 0 });
    }
  }

  private plainLeft(seat: Seat): number {
    return Math.max(0, seat.plainUntilHand - this.handNumber + (this.stage === "none" ? 0 : 1));
  }

  private emit(body: EventBody, thing?: Extract<PlayerInput, { do: "thing" }>): void {
    const event = { ...body, tick: this.tick, hand: this.handNumber } as GameEvent;
    if (thing && isVinceMiss(thing)) markVinceMiss(event);
    if (thing?.name === "hands.pat.vince") carryPat(thing, event);
    this.version++;
    this.events.push(event);
    this.onEvent?.(event, this);
  }

  private afterStep(): void {
    this.version++;
    this.checkMoney();
  }

  private checkMoney(): void {
    const total = this.totalStacks();
    const expected = this.expectedTotalStacks();
    if (total !== expected) throw new Error(`Money was made or lost: there are ${total} stacks on the table and there should be ${expected}.`);
    for (const s of this.order) if (this.seats[s].stacks < 0) throw new Error(`${s} has less than no money.`);
    if (this.pot < 0) throw new Error("The pot holds less than nothing.");
  }

  /** The read-only view of the table, true at this moment. */
  view(): TableView {
    if (this.viewCache && this.viewCache.version === this.version) {
      return this.viewCache.view.tick === this.tick ? this.viewCache.view : { ...this.viewCache.view, tick: this.tick };
    }
    const seatView = (name: SeatName): SeatView => {
      const seat = this.seats[name];
      const holds = seat.cards.length === 5;
      const score = holds ? scoreHand(seat.cards) : 0;
      const strength: Strength | null = holds ? strengthOfScore(score) : null;
      return {
        name,
        isMan: seat.isMan,
        dollars: this.dollars(seat.stacks),
        stacks: seat.stacks,
        inHand: seat.inHand,
        folded: seat.folded,
        putInThisRoundStacks: seat.roundIn,
        putInThisHandStacks: seat.handIn,
        cards: [...seat.cards],
        handKind: holds ? kindOfScore(score) : null,
        handName: holds ? nameOfScore(score) : null,
        strength,
        bluffing: seat.bluffing,
        swapped: seat.swapped,
        tellsShowing: [...seat.tells],
        plainTellHandsLeft: seat.isMan ? this.plainLeft(seat) : 0,
        topUpsTonight: seat.topUps,
      };
    };
    const round = this.round;
    const turnSeat = this.turn ? this.seats[this.turn] : null;
    const toCall = round && turnSeat ? Math.max(0, round.level - turnSeat.roundIn) : 0;
    const you = this.seats.You;
    const view: TableView = {
      tick: this.tick,
      seed: this.seed,
      nightNumber: this.nightNumber,
      nightOver: this.nightOver,
      nightEndReason: this.endReason,
      handNumber: this.handNumber,
      phase: phaseOfHand(this.n, Math.max(1, this.handNumber)),
      stage: this.stage,
      round: round ? round.name : null,
      keysHand: this.keysHand,
      potStacks: this.pot,
      potDollars: this.dollars(this.pot),
      turn: this.turn,
      turnStartedTick: this.turnStartedTick,
      toCallStacks: toCall,
      toCallDollars: this.dollars(toCall),
      betStacks: round ? round.bet : 0,
      raisesMadeThisRound: round ? round.raises : 0,
      raisesLeftThisRound: round && !round.closed ? this.n.maxRaisesPerRound - round.raises : 0,
      lastBetOrRaiseBy: round ? round.lastAggressor : null,
      betOnPlayerFirstTime: this.betOnPlayerFirstTime,
      lastMove: this.lastMove,
      showdown: this.showdown,
      seats: { Donnie: seatView("Donnie"), You: seatView("You"), Vince: seatView("Vince"), Sal: seatView("Sal") },
      order: this.order,
      stillIn: this.order.filter((s) => this.seats[s].inHand),
      player: {
        rolls: this.rolls,
        looseStacks: you.stacks - this.rolls * this.n.rollStacks,
        allIn: this.allIn,
        stacksPastTheLine: this.pastLine,
        hasKeys: this.hasKeys,
        showedAfterWin: this.showedAfterWin,
        cardsSeenBy: [...this.seenBy],
        winsInARow: this.winsInARow,
        lossesInARow: this.lossesInARow,
        foldsInARow: this.foldsInARow,
        potsWonTonight: this.potsWon,
      },
      totalDollars: this.dollars(this.totalStacks()),
    };
    this.viewCache = { version: this.version, view };
    return view;
  }
}
