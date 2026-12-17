// A second reading of the rules, kept apart from the game on purpose. The referee is handed the
// night's happenings one at a time and nothing else. It keeps its own count of every seat's money
// and of the middle, works out for itself whose turn it is and what each move may cost, and writes
// down every happening that the rules of kit/02-SUBJECT.md do not allow. It shares no code with
// src/game/game.ts beyond the reading of five cards. Tests and tools/night.mjs run it over every
// night: an empty list of problems is the proof that no illegal move was accepted and that money
// was never made or lost except where the rules say.
import { scoreHand } from "./cards";
import type { Card, GameEvent, RoundName, SeatName } from "./events";
import type { GameNumbers } from "./numbers";

interface RoundBook {
  name: RoundName;
  bet: number;
  level: number;
  raises: number;
  acted: Set<SeatName>;
  closed: boolean;
  in: Record<SeatName, number>;
}

export class Referee {
  readonly problems: string[] = [];
  /** Happenings looked at, and how many of them moved money or were a move at the table. */
  seen = 0;
  actions = 0;
  handsStarted = 0;
  handsFinished = 0;
  /** Things the player tried that were refused, by reason. */
  readonly refused: Record<string, number> = {};
  /** Moves that counted, by seat and kind. */
  readonly moves: Record<string, number> = {};

  private readonly stacks: Record<SeatName, number>;
  private pot = 0;
  private house = 0;
  /** B1379 (2). The stacks the happenings have said were given back at this night's end (player_left, then night_ended). */
  private givenBack = 0;
  private made = 0;
  private readonly startTotal: number;
  private inHand = new Set<SeatName>();
  private anted = new Set<SeatName>();
  private putIn: Record<SeatName, number> = { Donnie: 0, You: 0, Vince: 0, Sal: 0 };
  private round: RoundBook | null = null;
  private turn: SeatName | null = null;
  private allIn = false;
  private keysHand = false;
  private keysOffered = false;
  private handOpen = false;
  private drawOpen = false;
  private drew = new Set<SeatName>();
  private roundsSeen: RoundName[] = [];
  private shown = new Map<SeatName, readonly Card[]>();
  private potEnded: Extract<GameEvent, { kind: "pot_ended" }> | null = null;
  private carried = 0;
  private nightOver = false;
  private lastTick = 0;

  constructor(private readonly n: GameNumbers) {
    this.stacks = { Donnie: n.menStartStacks, You: n.startTotalStacks, Vince: n.menStartStacks, Sal: n.menStartStacks };
    this.startTotal = n.startTotalStacks + 3 * n.menStartStacks;
  }

  /** The referee's own count of a seat's money, in stacks. */
  stacksOf(seat: SeatName): number {
    return this.stacks[seat];
  }
  potStacks(): number {
    return this.pot;
  }
  /** All the money the referee counts, and what it must be. */
  total(): number {
    return this.stacks.Donnie + this.stacks.You + this.stacks.Vince + this.stacks.Sal + this.pot + this.house;
  }
  expectedTotal(): number {
    return this.startTotal + this.made;
  }

  /** B1379 (2). Dollars given back to the player out of what the house took: whole stacks, never more than the house has. */
  private countGivenBack(e: GameEvent, dollars: number): void {
    if (dollars === 0) return;
    const stacks = dollars / this.n.stackValue;
    if (!Number.isInteger(stacks) || stacks < 0 || stacks > this.house) {
      this.wrong(e, `says $${dollars} more was given back; the house holds ${this.house} stacks`);
      return;
    }
    this.stacks.You += stacks;
    this.house -= stacks;
    this.givenBack += stacks;
  }

  private wrong(e: GameEvent, text: string): void {
    this.problems.push(`tick ${e.tick}, hand ${e.hand}, ${e.kind}: ${text}`);
  }

  private move(seat: SeatName, stacks: number): void {
    this.stacks[seat] -= stacks;
    this.pot += stacks;
    this.putIn[seat] += stacks;
  }

  /** Who must act next after the given seat, by the rules, or null when the round is over. */
  private nextToAct(after: SeatName | null): SeatName | null {
    const r = this.round!;
    if (this.inHand.size <= 1) return null;
    const order = this.n.order;
    const start = after === null ? 0 : order.indexOf(after) + 1;
    for (let k = 0; k < order.length; k++) {
      const s = order[(start + k) % order.length];
      if (!this.inHand.has(s)) continue;
      if (s === "You" && this.allIn) continue;
      const owes = r.in[s] < r.level;
      if (r.closed ? owes : owes || !r.acted.has(s)) return s;
    }
    return null;
  }

  see(e: GameEvent): void {
    this.seen++;
    if (e.tick < this.lastTick) this.wrong(e, "a happening is stamped with an earlier tick than the one before it");
    this.lastTick = e.tick;
    if (this.nightOver) this.wrong(e, "something happened after the night ended");
    switch (e.kind) {
      case "night_started":
        break;
      case "hand_started":
        if (this.handOpen) this.wrong(e, "a hand started before the hand before it had finished");
        this.handOpen = true;
        this.handsStarted++;
        this.inHand = new Set();
        this.anted = new Set();
        this.putIn = { Donnie: 0, You: 0, Vince: 0, Sal: 0 };
        this.round = null;
        this.turn = null;
        this.allIn = false;
        this.keysHand = false;
        this.keysOffered = false;
        this.drawOpen = false;
        this.drew = new Set();
        this.roundsSeen = [];
        this.shown = new Map();
        this.potEnded = null;
        this.carried = this.pot;
        if (e.carriedStacks !== this.pot) this.wrong(e, `says ${e.carriedStacks} stacks are carried in the middle; the referee counts ${this.pot}`);
        break;
      case "ante_called":
        if (this.stacks.You <= 0) this.wrong(e, "the ante was called from a player with no money: the keys rule applies");
        if (e.stacks !== this.n.anteStacks) this.wrong(e, "the ante is not game.anteStacks");
        break;
      case "ante_paid": {
        this.actions++;
        if (this.keysOffered) this.wrong(e, "a regular ante was paid after the keys were offered");
        if (this.anted.has(e.seat)) this.wrong(e, `${e.seat} paid the ante twice`);
        const due = e.seat === "You" ? Math.min(this.n.anteStacks, this.stacks.You) : this.n.anteStacks;
        if (e.stacks !== due) this.wrong(e, `${e.seat} paid ${e.stacks} stacks for an ante of ${due}`);
        this.move(e.seat, e.stacks);
        this.anted.add(e.seat);
        this.inHand.add(e.seat);
        if (e.allIn !== (e.seat === "You" && this.stacks.You === 0)) this.wrong(e, "the all-in mark on the ante is wrong");
        break;
      }
      case "out_of_money":
        if (this.stacks.You !== 0) this.wrong(e, "the player was called out of money while he has some");
        break;
      case "keys_offered":
        this.keysOffered = true;
        if (this.stacks.You !== 0) this.wrong(e, "the keys were offered while the player still had money");
        if (e.holdSeconds !== this.n.keysHoldSeconds) this.wrong(e, "the hold is not game.keysHoldSeconds");
        break;
      case "keys_staked":
        this.actions++;
        if (!this.keysOffered) this.wrong(e, "the keys were staked without being asked for: they can only be staked when he is out of money");
        if (this.inHand.has("You")) this.wrong(e, "the player was already in when he staked the keys");
        this.keysHand = true;
        this.inHand.add("You");
        break;
      case "keys_matched": {
        this.actions++;
        if (!this.keysHand) this.wrong(e, "a man matched keys that are not staked");
        const paid = this.putIn[e.man];
        if (paid >= this.n.keysMatchStacks) this.wrong(e, `${e.man} matched the keys twice`);
        if (e.stacks <= 0 || paid + e.stacks !== this.n.keysMatchStacks) {
          this.wrong(e, `${e.man} put ${paid} + ${e.stacks} stacks against the keys instead of ${this.n.keysMatchStacks}`);
        }
        if (e.dollars !== e.stacks * this.n.stackValue) this.wrong(e, "the dollars do not match the stacks moved against the keys");
        this.move(e.man, e.stacks);
        this.inHand.add(e.man);
        break;
      }
      case "keys_kept":
        if (!this.keysOffered) this.wrong(e, "the keys were kept without being asked for");
        if (this.keysHand) this.wrong(e, "the keys were kept after being staked");
        this.handOpen = false;
        break;
      case "man_tops_up": {
        const stacks = e.dollars / this.n.stackValue;
        if (stacks !== this.n.menTopUpStacks) this.wrong(e, "a top-up is not game.menTopUp");
        this.stacks[e.man] += stacks;
        this.made += stacks;
        break;
      }
      case "deal_done":
        if (this.keysOffered && !this.keysHand) this.wrong(e, "the keys were offered but not staked before the deal");
        if (this.keysHand ? this.inHand.size !== 4 : this.anted.size !== 4) this.wrong(e, "cards were dealt before all four were in");
        if (this.keysHand) {
          // All three men can be in from a regular ante without having matched the keys.
          // Count their contributions, not the size of a pot that may include an odd stack.
          for (const man of this.n.menInOrder) {
            if (this.putIn[man] !== this.n.keysMatchStacks) this.wrong(e, `${man} has ${this.putIn[man]} stacks against the keys, expected ${this.n.keysMatchStacks}`);
          }
        }
        // A hand dealt again on the keys hand starts its draw and its rounds afresh.
        this.drew = new Set();
        this.roundsSeen = [];
        this.shown = new Map();
        break;
      case "betting_round_started": {
        const bet = e.round === "before_draw" ? this.n.betStacksBeforeDraw : this.n.betStacksAfterDraw;
        if (e.betStacks !== bet) this.wrong(e, "the size of the bet is not the config's");
        if (this.keysHand) this.wrong(e, "nobody bets on the keys hand");
        if (this.allIn) this.wrong(e, "nobody bets once the player is all in");
        this.roundsSeen.push(e.round);
        this.round = { name: e.round, bet, level: 0, raises: 0, acted: new Set(), closed: false, in: { Donnie: 0, You: 0, Vince: 0, Sal: 0 } };
        this.turn = null;
        break;
      }
      case "betting_round_skipped":
        if (!this.keysHand && !this.allIn) this.wrong(e, "a betting round was skipped with no reason for it");
        this.roundsSeen.push(e.round);
        break;
      case "turn_started": {
        const r = this.round;
        if (!r) {
          this.wrong(e, "a turn started outside a betting round");
          break;
        }
        const due = this.nextToAct(this.turn);
        if (due !== e.seat) this.wrong(e, `it is ${due ?? "nobody"}'s turn by the order ${this.n.order.join(", ")}, not ${e.seat}'s`);
        if (e.toCallStacks !== r.level - r.in[e.seat]) this.wrong(e, `says it costs ${e.toCallStacks} stacks to call; the referee counts ${r.level - r.in[e.seat]}`);
        this.turn = e.seat;
        break;
      }
      case "move": {
        this.actions++;
        this.moves[`${e.seat} ${e.move}`] = (this.moves[`${e.seat} ${e.move}`] ?? 0) + 1;
        const r = this.round;
        if (!r) {
          this.wrong(e, "a move was made outside a betting round");
          break;
        }
        if (this.turn !== e.seat) this.wrong(e, `${e.seat} moved and it is ${this.turn ?? "nobody"}'s turn`);
        if (!this.inHand.has(e.seat)) this.wrong(e, `${e.seat} moved and is not in the hand`);
        const toCall = r.level - r.in[e.seat];
        const lastStacks = e.seat === "You" && e.stacks === this.stacks.You && e.stacks > 0;
        if (e.allIn !== lastStacks) this.wrong(e, "the all-in mark on the move is wrong");
        if (e.seat !== "You" && e.allIn) this.wrong(e, "a man is never all in");
        switch (e.move) {
          case "check":
            if (toCall !== 0) this.wrong(e, "a check with a bet to answer");
            if (e.stacks !== 0) this.wrong(e, "a check that cost money");
            r.acted.add(e.seat);
            break;
          case "fold":
            if (e.stacks !== 0) this.wrong(e, "a fold that cost money");
            if (e.foldedWhenCheckWasFree !== (toCall === 0)) this.wrong(e, "the mark for a fold when a check was free is wrong");
            this.inHand.delete(e.seat);
            break;
          case "call":
            if (toCall <= 0) this.wrong(e, "a call with no bet to answer");
            if (e.stacks !== toCall && !(lastStacks && e.stacks < toCall)) this.wrong(e, `a call of ${e.stacks} stacks when it costs ${toCall}`);
            r.acted.add(e.seat);
            break;
          case "bet":
            if (r.level !== 0 || toCall !== 0) this.wrong(e, "a bet when there is a bet already");
            if (r.closed) this.wrong(e, "a bet after the player went all in");
            if (e.stacks !== r.bet && !(lastStacks && e.stacks < r.bet)) this.wrong(e, `a bet of ${e.stacks} stacks in a round where a bet is ${r.bet}`);
            r.level = r.in[e.seat] + e.stacks;
            r.acted = new Set([e.seat]);
            break;
          case "raise":
            if (toCall <= 0) this.wrong(e, "a raise with no bet to raise");
            if (r.closed) this.wrong(e, "a raise after the player went all in");
            if (r.raises >= this.n.maxRaisesPerRound) this.wrong(e, `a raise past the ${this.n.maxRaisesPerRound} the round allows`);
            if (e.stacks !== toCall + r.bet && !(lastStacks && e.stacks > toCall && e.stacks < toCall + r.bet)) this.wrong(e, `a raise that cost ${e.stacks} stacks, not the call of ${toCall} and one bet of ${r.bet}`);
            r.raises++;
            if (e.lastRaiseAllowed !== (r.raises === this.n.maxRaisesPerRound)) this.wrong(e, "the mark for the last raise the round allows is wrong");
            r.level = r.in[e.seat] + e.stacks;
            r.acted = new Set([e.seat]);
            break;
        }
        if (e.stacks > this.stacks[e.seat]) this.wrong(e, `${e.seat} paid ${e.stacks} stacks and has ${this.stacks[e.seat]}`);
        r.in[e.seat] += e.stacks;
        this.move(e.seat, e.stacks);
        break;
      }
      case "player_all_in": {
        if (this.stacks.You !== 0) this.wrong(e, "the player was called all in with money left");
        this.allIn = true;
        const r = this.round;
        if (r) {
          if (e.amountStacks !== r.in.You) this.wrong(e, "the all-in amount is not what the player has in for the round");
          r.closed = true;
          r.level = r.in.You;
        }
        break;
      }
      case "stacks_returned": {
        this.actions++;
        const r = this.round;
        if (!r || !this.allIn) {
          this.wrong(e, "stacks were returned with no all in to return them for");
          break;
        }
        const over = r.in[e.seat] - r.in.You;
        if (e.stacks !== over || over <= 0) this.wrong(e, `${e.seat} got ${e.stacks} stacks back; beyond the player's amount he had ${over}`);
        r.in[e.seat] -= e.stacks;
        this.putIn[e.seat] -= e.stacks;
        this.stacks[e.seat] += e.stacks;
        this.pot -= e.stacks;
        break;
      }
      case "betting_round_ended": {
        const r = this.round;
        if (!r) {
          this.wrong(e, "a betting round ended that never started");
          break;
        }
        if (this.nextToAct(this.turn) !== null) this.wrong(e, "the betting round ended while a seat still had to act");
        for (const s of this.inHand) if (r.in[s] !== r.level && !(s === "You" && this.allIn)) this.wrong(e, `${s} is still in and has not matched the bet`);
        if (this.allIn) for (const s of this.n.order) if (r.in[s] > r.in.You) this.wrong(e, `${s} has more in for the round than the all-in player and it was not returned`);
        if (e.potStacks !== this.pot) this.wrong(e, `says the pot is ${e.potStacks} stacks; the referee counts ${this.pot}`);
        this.round = null;
        this.turn = null;
        break;
      }
      case "draw_started":
        if (this.round) this.wrong(e, "the draw started inside a betting round");
        if (this.roundsSeen.length !== 1) this.wrong(e, "the draw did not come after the first round of betting");
        this.drawOpen = true;
        break;
      case "draw_turn_started": {
        const due = this.n.order.find((s) => this.inHand.has(s) && !this.drew.has(s));
        if (due !== e.seat) this.wrong(e, `the draw goes in the order of the table: it is ${due ?? "nobody"}'s, not ${e.seat}'s`);
        break;
      }
      case "cards_swapped": {
        this.actions++;
        if (!this.drawOpen) this.wrong(e, "cards were swapped outside the draw");
        if (!this.inHand.has(e.seat)) this.wrong(e, `${e.seat} drew and is not in the hand`);
        if (this.drew.has(e.seat)) this.wrong(e, `${e.seat} drew twice`);
        if (e.count < 0 || e.count > this.n.maxSwap) this.wrong(e, `${e.count} cards swapped; the most is ${this.n.maxSwap}`);
        const due = this.n.order.find((s) => this.inHand.has(s) && !this.drew.has(s));
        if (due !== e.seat) this.wrong(e, `${e.seat} drew out of order`);
        this.drew.add(e.seat);
        break;
      }
      case "showdown_started":
        this.drawOpen = false;
        if (this.round) this.wrong(e, "the showdown started inside a betting round");
        if (this.roundsSeen.length !== 2) this.wrong(e, "the showdown came before both rounds of betting");
        for (const s of this.inHand) if (!this.drew.has(s)) this.wrong(e, `${s} is in the showdown and never had his draw`);
        if (e.seats.length !== this.inHand.size || e.seats.some((s) => !this.inHand.has(s))) this.wrong(e, "the seats called to show are not the seats still in");
        break;
      case "hand_shown":
        this.actions++;
        if (!this.inHand.has(e.seat)) this.wrong(e, `${e.seat} showed and is not in the hand`);
        if (e.cards.length !== 5) this.wrong(e, "a hand shown is not five cards");
        this.shown.set(e.seat, e.cards);
        break;
      case "keys_hand_tied": {
        if (!this.keysHand) this.wrong(e, "a hand was dealt again that is not the keys hand");
        const best = Math.max(...[...this.shown.values()].map(scoreHand));
        const top = [...this.shown.entries()].filter(([, c]) => scoreHand(c) === best).map(([s]) => s);
        if (top.length < 2 || !top.includes("You")) this.wrong(e, "the keys hand was dealt again without the player tying for the best");
        break;
      }
      case "pot_ended": {
        this.actions++;
        if (this.round) this.wrong(e, "the pot ended inside a betting round");
        if (e.potStacks !== this.pot) this.wrong(e, `says the pot is ${e.potStacks} stacks; the referee counts ${this.pot}`);
        const paid = this.n.order.reduce((sum, s) => sum + this.putIn[s], 0);
        if (this.pot !== paid + this.carried) this.wrong(e, "the pot is not what the seats put in and what was carried from the hand before");
        for (const s of this.n.order) if (e.putInStacks[s] !== this.putIn[s]) this.wrong(e, `says ${s} put in ${e.putInStacks[s]} stacks; the referee counts ${this.putIn[s]}`);
        let winners: SeatName[];
        if (e.endedBy === "everyone_folded") {
          if (this.inHand.size !== 1) this.wrong(e, "the pot was given without a showdown while more than one seat was in");
          winners = [...this.inHand];
        } else {
          for (const s of this.inHand) if (!this.shown.has(s)) this.wrong(e, `${s} is in the showdown and did not show`);
          const best = Math.max(...[...this.shown.values()].map(scoreHand));
          winners = this.n.order.filter((s) => this.shown.has(s) && scoreHand(this.shown.get(s)!) === best);
          if (this.keysHand && winners.length > 1 && winners.includes("You")) this.wrong(e, "a dead-even tie with the player on the keys hand must be dealt again");
        }
        if (winners.join() !== [...e.winners].join()) this.wrong(e, `the pot goes to ${winners.join(" and ")}, not to ${e.winners.join(" and ")}`);
        const share = Math.floor(this.pot / winners.length);
        for (const w of winners) if (e.shares[w] !== share) this.wrong(e, `${w}'s share is ${e.shares[w]} stacks, not ${share}`);
        if (e.oddStacksLeft !== this.pot - share * winners.length) this.wrong(e, "the stacks left in the middle are not what could not be shared evenly");
        if ((e.tie === "exact") !== winners.length > 1) this.wrong(e, "the mark for a dead-even tie is wrong");
        this.potEnded = e;
        break;
      }
      case "pot_pushed": {
        this.actions++;
        const p = this.potEnded;
        if (!p) {
          this.wrong(e, "a pot was pushed that was never ended");
          break;
        }
        for (const w of p.winners) {
          this.stacks[w] += p.shares[w]!;
          this.pot -= p.shares[w]!;
        }
        if (this.pot !== p.oddStacksLeft) this.wrong(e, "after the push the middle does not hold exactly the stacks that could not be shared");
        break;
      }
      case "keys_won":
        if (!this.keysHand || this.potEnded?.winners.join() !== "You") this.wrong(e, "the keys were won back on a hand the player did not win alone");
        break;
      case "keys_lost":
        if (!this.keysHand || this.potEnded?.winners.includes("You")) this.wrong(e, "the keys were lost on a hand the player did not lose");
        break;
      case "hand_ended":
        if (!this.potEnded) this.wrong(e, "a hand ended with its pot never given");
        for (const s of this.n.order) if (e.dollarsAfter[s] !== this.stacks[s] * this.n.stackValue) this.wrong(e, `says ${s} has $${e.dollarsAfter[s]}; the referee counts $${this.stacks[s] * this.n.stackValue}`);
        this.handOpen = false;
        this.handsFinished++;
        break;
      case "money_spent":
        this.actions++;
        if (e.stacks > this.stacks.You || e.stacks <= 0) this.wrong(e, "the player spent money he does not have");
        this.stacks.You -= e.stacks;
        if (e.to === "house") this.house += e.stacks;
        else this.stacks[e.to] += e.stacks;
        break;
      case "move_refused":
        this.refused[e.reason] = (this.refused[e.reason] ?? 0) + 1;
        break;
      case "player_left":
        this.countGivenBack(e, e.givenBack ?? 0);
        if (e.dollars !== this.stacks.You * this.n.stackValue) this.wrong(e, "the money the player leaves with is not what the referee counts");
        if (e.midHand) this.inHand.delete("You");
        this.handOpen = false;
        break;
      case "night_ended":
        if (this.handOpen) this.wrong(e, "the night ended with a hand left unfinished");
        // night_ended says all that was given back at the night's end; what player_left said is part of it.
        this.countGivenBack(e, (e.givenBack ?? 0) - this.givenBack * this.n.stackValue);
        if (e.playerDollars !== this.stacks.You * this.n.stackValue) this.wrong(e, "the player's money at the end is not what the referee counts");
        this.nightOver = true;
        break;
      default:
        break;
    }
    if (this.total() !== this.expectedTotal()) this.wrong(e, `money was made or lost: ${this.total()} stacks counted, ${this.expectedTotal()} expected`);
    for (const s of this.n.order) if (this.stacks[s] < 0) this.wrong(e, `${s} has less than no money`);
    if (this.pot < 0) this.wrong(e, "the middle holds less than nothing");
  }
}

/** Runs a whole list of happenings past a fresh referee. */
export const refereeNight = (events: readonly GameEvent[], n: GameNumbers): Referee => {
  const referee = new Referee(n);
  for (const e of events) referee.see(e);
  return referee;
};
