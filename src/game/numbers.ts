// The numbers of the game, read from config/showcase.json, key game (kit/02-SUBJECT.md, The game).
// Nothing in src/game/ types one of these numbers in: they are read here and passed on.
// Money is counted in whole stacks everywhere inside the game; dollars are stacks times stackValue.
import { config, clockNumbers, type ShowcaseConfig } from "../core/config";
import type { ManName, NightPhase, SeatName } from "./events";

export interface ManNumbers {
  /** The share of his hands below a pair with which he calls a bet before the draw. */
  readonly looseness: number;
  /** The chance that he bets or raises with less than a pair, each time one is open to him. */
  readonly bluff: number;
  readonly tell: string;
}

export interface GameNumbers {
  readonly stackValue: number;
  readonly rollValue: number;
  /** How many stacks one roll breaks into. */
  readonly rollStacks: number;
  readonly startDollars: number;
  readonly startRolls: number;
  readonly startStacks: number;
  /** The player's starting money in stacks, the roll counted in. */
  readonly startTotalStacks: number;
  readonly anteStacks: number;
  readonly betStacksBeforeDraw: number;
  readonly betStacksAfterDraw: number;
  readonly maxRaisesPerRound: number;
  readonly maxSwap: number;
  readonly order: readonly SeatName[];
  readonly menInOrder: readonly ManName[];
  readonly dealer: SeatName;
  readonly commitSeconds: number;
  readonly anteNudgeSeconds: readonly number[];
  readonly turnNudgeSeconds: readonly number[];
  readonly keysHoldSeconds: number;
  readonly keysMatchStacks: number;
  readonly phases: { readonly earlyHands: readonly number[]; readonly middleHands: readonly number[]; readonly lateFromHand: number };
  readonly smallPotUnderDollars: number;
  readonly men: Readonly<Record<ManName, ManNumbers>>;
  readonly menStartStacks: number;
  readonly menTopUpStacks: number;
  readonly pourTellHands: number;
  readonly tickHz: number;
}

const whole = (value: number, name: string): number => {
  if (!Number.isInteger(value) || value < 0) throw new Error(`config game: ${name} must be a whole number, not ${value}`);
  return value;
};

/** Reads and checks the numbers. Throws in plain words when the config breaks a rule the game stands on. */
export const gameNumbers = (c: ShowcaseConfig = config): GameNumbers => {
  const g = c.game;
  const stackValue = whole(g.stackValue, "stackValue");
  if (stackValue <= 0) throw new Error("config game: stackValue must be above 0");
  const stacksOf = (dollars: number, name: string) => {
    if (dollars % stackValue !== 0) throw new Error(`config game: ${name} (${dollars}) is not a whole number of stacks of ${stackValue}`);
    return dollars / stackValue;
  };
  const rollStacks = stacksOf(g.rollValue, "rollValue");
  const startTotalStacks = whole(g.startRolls, "startRolls") * rollStacks + whole(g.startStacks, "startStacks");
  if (startTotalStacks * stackValue !== g.startMoney)
    throw new Error(`config game: startMoney ${g.startMoney} is not startRolls and startStacks added up (${startTotalStacks * stackValue})`);
  const order = g.order as SeatName[];
  if (order.length !== 4 || !order.includes("You") || !order.includes(g.dealer as SeatName)) throw new Error("config game: order must hold four seats, the player and the dealer among them");
  const menInOrder = order.filter((s) => s !== "You") as ManName[];
  for (const m of menInOrder) if (!(m in g.men)) throw new Error(`config game: men has no entry for ${m}`);
  return {
    stackValue,
    rollValue: g.rollValue,
    rollStacks,
    startDollars: g.startMoney,
    startRolls: g.startRolls,
    startStacks: g.startStacks,
    startTotalStacks,
    anteStacks: whole(g.anteStacks, "anteStacks"),
    betStacksBeforeDraw: whole(g.betStacksBeforeDraw, "betStacksBeforeDraw"),
    betStacksAfterDraw: whole(g.betStacksAfterDraw, "betStacksAfterDraw"),
    maxRaisesPerRound: whole(g.maxRaisesPerRound, "maxRaisesPerRound"),
    maxSwap: whole(g.maxSwap, "maxSwap"),
    order,
    menInOrder,
    dealer: g.dealer as SeatName,
    commitSeconds: g.commitSeconds,
    anteNudgeSeconds: g.anteNudgeSeconds,
    turnNudgeSeconds: g.turnNudgeSeconds,
    keysHoldSeconds: g.keysHoldSeconds,
    keysMatchStacks: whole(g.keysMatchStacks, "keysMatchStacks"),
    phases: g.phases,
    smallPotUnderDollars: g.smallPotUnder,
    men: g.men as Record<ManName, ManNumbers>,
    menStartStacks: stacksOf(g.menStartMoney, "menStartMoney"),
    menTopUpStacks: stacksOf(g.menTopUp, "menTopUp"),
    pourTellHands: whole(g.pourTellHands, "pourTellHands"),
    tickHz: clockNumbers(c).tickHz,
  };
};

/** Early, middle or late, from the hand number (config key game.phases). */
export const phaseOfHand = (n: GameNumbers, handNumber: number): NightPhase =>
  handNumber >= n.phases.lateFromHand ? "late" : handNumber >= n.phases.middleHands[0] ? "middle" : "early";

/** Whole ticks for a number of seconds, never fewer than one tick for a wait above nothing. */
export const ticksOf = (n: GameNumbers, seconds: number): number => (seconds <= 0 ? 0 : Math.max(1, Math.round(seconds * n.tickHz)));
