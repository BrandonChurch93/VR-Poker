// The made-up player of a night on paper (kit/08-BUILD-ORDER.md, Phase 1). He stands in for the
// person in the headset: his moves come from the seeded stream "player", so the same seed gives the
// same player. He plays plain poker, fumbles now and then, is slow now and then, and gets up after
// a number of hands. Every chance and length he uses is in src/game/gaps.ts (madeUpPlayer), the one
// marked place for numbers the config does not hold. He is not a rule of the game: the game takes
// his moves as it would take anyone's and refuses the wrong ones.
import type { Random, Stream } from "../core/random";
import type { Card, HandStage, ManName, TableView } from "./events";
import type { PlayerInput, Step } from "./game";
import { madeUpPlayer } from "./gaps";
import { oddCardOfFourFlush } from "./men";
import type { GameNumbers } from "./numbers";

/** What the player will do about a step that is his, and how long he takes over it. */
export interface PlayerPlan {
  /** Seconds from the moment the step came up (or from his last wrong try) to the try. */
  readonly waitSeconds: number;
  /** "keep_keys" is no move at all: he holds the keys until the hold runs out. */
  readonly input: PlayerInput | "keep_keys";
  /** Why, in plain words, for the transcript. */
  readonly why: string;
  /**
   * Which rule or chance decided it, for the reader of the night on paper: "rule" for a fixed rule of
   * his play, or the name of the chance in madeUpPlayer (src/game/gaps.ts) that was drawn.
   */
  readonly decidedBy?: string;
}

/** The player of a night. The night asks; it never looks inside. */
export interface NightPlayer {
  /** Asked when a step that is the player's comes up, and again after each try that was refused. */
  plan(step: Step, view: TableView, refusedTries: number): PlayerPlan;
  /** Asked once before each step of a man's or the dealer's: something the player does meanwhile, or null. */
  meanwhile(step: Step, view: TableView): PlayerInput | null;
  /** Asked between hands: true and he gets up from the table. */
  leavesNow(view: TableView): boolean;
}

/** A thing the player does at a set point of a set hand, on top of his play: for the buy menu's happenings and for tests. */
export interface ScriptedThing {
  readonly hand: number;
  /** The first moment the hand is at this point. */
  readonly at: HandStage;
  readonly input: PlayerInput;
}

const range = (r: Stream, pair: readonly [number, number]) => r.range(pair[0], pair[1]);

/** Which of his five cards he gives up at the draw: the places, 0 to 4. */
export const playerDraw = (cards: readonly Card[], maxSwap: number): number[] => {
  const count = new Map<number, number>();
  for (const c of cards) count.set(c.rank, (count.get(c.rank) ?? 0) + 1);
  const grouped = cards.some((c) => count.get(c.rank)! > 1);
  // Cards that are part of a pair or better stay; the rest go, up to the most the draw allows, lowest first.
  if (grouped) {
    return cards
      .map((c, i) => ({ c, i }))
      .filter((x) => count.get(x.c.rank) === 1)
      .sort((a, b) => a.c.rank - b.c.rank)
      .slice(0, maxSwap)
      .map((x) => x.i)
      .sort((a, b) => a - b);
  }
  const flushOdd = oddCardOfFourFlush(cards);
  if (flushOdd >= 0) return [flushOdd];
  // Nothing at all: he keeps his highest cards.
  return cards
    .map((c, i) => ({ c, i }))
    .sort((a, b) => a.c.rank - b.c.rank)
    .slice(0, maxSwap)
    .map((x) => x.i)
    .sort((a, b) => a - b);
};

const MADE = new Set(["straight", "flush", "full_house", "four_of_a_kind", "straight_flush"]);

/** The seeded made-up player. */
export const madeUpNightPlayer = (random: Random, n: GameNumbers): NightPlayer => {
  const r = random.stream("player");
  const m = madeUpPlayer;
  const leavesAfter = m.leavesAfterHands[0] + r.int(m.leavesAfterHands[1] - m.leavesAfterHands[0] + 1);
  let handOfPlans = 0;
  let showsCardsThisHand = false;
  let poursThisHand = false;
  let showsAfterWinThisHand = false;
  const newHand = (hand: number) => {
    if (hand === handOfPlans) return;
    handOfPlans = hand;
    showsCardsThisHand = r.chance(m.showsCardsChance);
    poursThisHand = r.chance(m.poursChance);
    showsAfterWinThisHand = r.chance(m.showsAfterWinChance);
  };
  const moveWait = () => (r.chance(m.slowMoveChance) ? range(r, m.slowMove) : range(r, m.move)) + n.commitSeconds;

  // ---- the reasons, for the reader of the night on paper. None of them draws from a stream. ----
  const RULE = "rule";
  /** What he holds, in words, for the start of a reason. */
  const holding = (view: TableView): string => {
    const name = view.seats.You.handName;
    if (!name) return "he holds no cards";
    return `he holds ${/^(pair|full house|flush|straight|royal)/.test(name) ? "a " : ""}${name}`;
  };
  const byRule = "a fixed rule of the made-up player's play";
  const byChance = (key: keyof typeof madeUpPlayer, cameUp: boolean): string =>
    `the chance madeUpPlayer.${key} (${String(m[key])}) ${cameUp ? "came up" : "did not come up"}`;

  type Choice = { input: PlayerInput; why: string; decidedBy: string };
  const push = (stacks: number): PlayerInput => ({ do: "push_stacks", stacks });
  const KNOCK: PlayerInput = { do: "knock" };
  const FOLD: PlayerInput = { do: "cards_past_line", cards: [] };

  const turn = (view: TableView): Choice => {
    const you = view.seats.You;
    const toCall = view.toCallStacks;
    const bet = view.betStacks;
    const strength = you.strength ?? "weak";
    const afterDraw = view.round === "after_draw";
    const has = holding(view);
    if (toCall === 0) {
      if (strength === "strong") return { input: push(bet), why: `${has}, two pair or better, and bets it: ${byRule}`, decidedBy: RULE };
      if (strength === "pair") {
        const bets = r.chance(m.betsPairChance);
        return bets
          ? { input: push(bet), why: `${has} and bets it: ${byChance("betsPairChance", true)}`, decidedBy: "betsPairChance" }
          : { input: KNOCK, why: `${has} and checks it: ${byChance("betsPairChance", false)}`, decidedBy: "betsPairChance" };
      }
      const bluffs = r.chance(m.bluffChance);
      return bluffs
        ? { input: push(bet), why: `${has}, less than a pair, and bets anyway, a bluff: ${byChance("bluffChance", true)}`, decidedBy: "bluffChance" }
        : { input: KNOCK, why: `${has}, less than a pair, and checks: ${byChance("bluffChance", false)}`, decidedBy: "bluffChance" };
    }
    if (strength === "strong") {
      return view.raisesLeftThisRound > 0
        ? { input: push(toCall + bet), why: `${has}, two pair or better, and raises: ${byRule}`, decidedBy: RULE }
        : { input: push(toCall), why: `${has}, two pair or better, and calls because no raise is left in the round: ${byRule}`, decidedBy: RULE };
    }
    if (strength === "pair") return { input: push(toCall), why: `${has} and calls with it: ${byRule}`, decidedBy: RULE };
    if (afterDraw) {
      if (view.raisesLeftThisRound <= 0) return { input: FOLD, why: `${has}, less than a pair after the draw, and folds; no raise is left for a bluff: ${byRule}`, decidedBy: RULE };
      const bluffs = r.chance(m.bluffChance);
      return bluffs
        ? { input: push(toCall + bet), why: `${has}, less than a pair, and raises anyway, a bluff: ${byChance("bluffChance", true)}`, decidedBy: "bluffChance" }
        : { input: FOLD, why: `${has}, less than a pair after the draw, and folds: ${byChance("bluffChance", false)}`, decidedBy: "bluffChance" };
    }
    const calls = r.chance(m.callWeakChance);
    return calls
      ? { input: push(toCall), why: `${has}, less than a pair, and calls to see the draw: ${byChance("callWeakChance", true)}`, decidedBy: "callWeakChance" }
      : { input: FOLD, why: `${has}, less than a pair, and folds before the draw: ${byChance("callWeakChance", false)}`, decidedBy: "callWeakChance" };
  };

  /** Why he gives up the cards playerDraw chose: the same three rules, in words. */
  const drawReason = (view: TableView, give: readonly number[]): string => {
    const cards = view.seats.You.cards;
    const has = holding(view);
    const count = new Map<number, number>();
    for (const c of cards) count.set(c.rank, (count.get(c.rank) ?? 0) + 1);
    const cardWord = (k: number) => `${k} ${k === 1 ? "card" : "cards"}`;
    if (cards.some((c) => count.get(c.rank)! > 1)) {
      return give.length === 0
        ? `${has}; every card is part of it, so he keeps all five: ${byRule}`
        : `${has}; he keeps the cards that are part of it and gives up ${cardWord(give.length)} that ${give.length === 1 ? "is" : "are"} not: ${byRule}`;
    }
    if (oddCardOfFourFlush(cards) >= 0) return `${has}, with four cards of one suit; he gives up the odd one for the flush: ${byRule}`;
    return `${has}, less than a pair; he keeps his highest cards and gives up the ${cardWord(give.length)} the draw allows, his lowest: ${byRule}`;
  };

  return {
    plan(step, view, refusedTries) {
      newHand(view.handNumber);
      const you = view.seats.You;
      if (step.what === "ante") {
        const wait = (r.chance(m.slowAnteChance) ? range(r, m.slowAnte) : range(r, m.ante)) + n.commitSeconds;
        return { waitSeconds: wait, input: { do: "push_stacks", stacks: n.anteStacks }, why: "the ante" };
      }
      if (step.what === "stake_keys") {
        if (refusedTries === 0 && !r.chance(m.stakesKeysChance)) return { waitSeconds: n.keysHoldSeconds, input: "keep_keys", why: "he keeps the keys" };
        return { waitSeconds: range(r, m.keys) + n.commitSeconds, input: { do: "stake_keys" }, why: "he puts the car keys past the line" };
      }
      if (step.what === "show") return { waitSeconds: range(r, m.show), input: { do: "show" }, why: "he lays his cards face up" };
      // A wrong try first, now and then. After a refusal he gets it right.
      const fumbles = refusedTries === 0 && r.chance(m.fumbleChance);
      const wait = refusedTries === 0 ? moveWait() : range(r, m.afterFumble) + n.commitSeconds;
      const fumbled = `${holding(view)}; this is a wrong try, ${byChance("fumbleChance", true)}`;
      if (step.what === "draw") {
        if (fumbles) return { waitSeconds: wait, input: { do: "cards_past_line", cards: [0, 1, 2, 3].slice(0, n.maxSwap + 1) }, why: `${fumbled}: he slides over more cards than the draw allows`, decidedBy: "fumbleChance" };
        if (you.handKind && MADE.has(you.handKind)) return { waitSeconds: wait, input: { do: "knock" }, why: `${holding(view)}, a made hand, and keeps all five: ${byRule}`, decidedBy: RULE };
        const give = playerDraw(you.cards, n.maxSwap);
        if (give.length === 0) return { waitSeconds: wait, input: { do: "knock" }, why: drawReason(view, give), decidedBy: RULE };
        return { waitSeconds: wait, input: { do: "cards_past_line", cards: give }, why: drawReason(view, give), decidedBy: RULE };
      }
      // A turn in a betting round.
      if (fumbles && view.toCallStacks > 0) {
        return view.toCallStacks >= 2 && r.chance(m.fumbleTooFewShare)
          ? { waitSeconds: wait, input: { do: "push_stacks", stacks: 1 }, why: `${fumbled}: too few stacks for the bet in front of him`, decidedBy: "fumbleChance" }
          : { waitSeconds: wait, input: { do: "knock" }, why: `${fumbled}: a knock with a bet in front of him`, decidedBy: "fumbleChance" };
      }
      const t = turn(view);
      // A push after too few stacks adds to what already lies past the line.
      if (t.input.do === "push_stacks" && view.player.stacksPastTheLine > 0) {
        return { waitSeconds: wait, input: { do: "push_stacks", stacks: Math.max(1, t.input.stacks - view.player.stacksPastTheLine) }, why: t.why, decidedBy: t.decidedBy };
      }
      return { waitSeconds: wait, input: t.input, why: t.why, decidedBy: t.decidedBy };
    },
    meanwhile(step, view) {
      newHand(view.handNumber);
      const you = view.seats.You;
      if (view.stage === "pot" && showsAfterWinThisHand && view.showdown?.endedBy === "everyone_folded" && view.showdown.winners[0] === "You") {
        showsAfterWinThisHand = false;
        return { do: "show" };
      }
      if (!you.inHand || you.cards.length !== 5) return null;
      if (view.stage !== "before_draw" && view.stage !== "after_draw") return null;
      if (showsCardsThisHand && step.what === "turn" && step.actor === "Vince") {
        showsCardsThisHand = false;
        return { do: "show_cards_to", men: ["Vince"] };
      }
      if (poursThisHand && step.what === "turn") {
        poursThisHand = false;
        return { do: "pour_for", man: r.pick<ManName>(n.menInOrder) };
      }
      if (step.what === "turn" && r.chance(m.outOfTurnChance)) return r.chance(m.outOfTurnPushShare) ? { do: "push_stacks", stacks: view.betStacks } : { do: "knock" };
      return null;
    },
    leavesNow(view) {
      return view.handNumber >= leavesAfter;
    },
  };
};
