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

  const turn = (view: TableView): { input: PlayerInput; why: string } => {
    const you = view.seats.You;
    const toCall = view.toCallStacks;
    const bet = view.betStacks;
    const strength = you.strength ?? "weak";
    const afterDraw = view.round === "after_draw";
    if (toCall === 0) {
      if (strength === "strong") return { input: { do: "push_stacks", stacks: bet }, why: "he holds two pair or better and bets it" };
      if (strength === "pair") {
        return r.chance(m.betsPairChance) ? { input: { do: "push_stacks", stacks: bet }, why: "he holds a pair and bets it" } : { input: { do: "knock" }, why: "he holds a pair and checks it" };
      }
      return r.chance(m.bluffChance) ? { input: { do: "push_stacks", stacks: bet }, why: "he holds less than a pair and bets anyway: a bluff" } : { input: { do: "knock" }, why: "he holds less than a pair and checks" };
    }
    if (strength === "strong") {
      return view.raisesLeftThisRound > 0
        ? { input: { do: "push_stacks", stacks: toCall + bet }, why: "he holds two pair or better and raises" }
        : { input: { do: "push_stacks", stacks: toCall }, why: "he holds two pair or better and calls: no raise is left" };
    }
    if (strength === "pair") return { input: { do: "push_stacks", stacks: toCall }, why: "he holds a pair and calls" };
    if (afterDraw) {
      return view.raisesLeftThisRound > 0 && r.chance(m.bluffChance)
        ? { input: { do: "push_stacks", stacks: toCall + bet }, why: "he holds less than a pair and raises anyway: a bluff" }
        : { input: { do: "cards_past_line", cards: [] }, why: "he holds less than a pair after the draw and folds" };
    }
    return r.chance(m.callWeakChance) ? { input: { do: "push_stacks", stacks: toCall }, why: "he holds less than a pair and calls to see the draw" } : { input: { do: "cards_past_line", cards: [] }, why: "he holds less than a pair and folds" };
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
      if (step.what === "draw") {
        if (fumbles) return { waitSeconds: wait, input: { do: "cards_past_line", cards: [0, 1, 2, 3].slice(0, n.maxSwap + 1) }, why: "a wrong try: more cards than the draw allows" };
        if (you.handKind && MADE.has(you.handKind)) return { waitSeconds: wait, input: { do: "knock" }, why: "his five cards are a made hand: he keeps them all" };
        const give = playerDraw(you.cards, n.maxSwap);
        if (give.length === 0) return { waitSeconds: wait, input: { do: "knock" }, why: "he keeps all five" };
        return { waitSeconds: wait, input: { do: "cards_past_line", cards: give }, why: `he gives up ${give.length} and keeps the rest` };
      }
      // A turn in a betting round.
      if (fumbles && view.toCallStacks > 0) {
        return view.toCallStacks >= 2 && r.chance(0.5)
          ? { waitSeconds: wait, input: { do: "push_stacks", stacks: 1 }, why: "a wrong try: too few stacks" }
          : { waitSeconds: wait, input: { do: "knock" }, why: "a wrong try: a knock facing a bet" };
      }
      const t = turn(view);
      // A push after too few stacks adds to what already lies past the line.
      if (t.input.do === "push_stacks" && view.player.stacksPastTheLine > 0) {
        return { waitSeconds: wait, input: { do: "push_stacks", stacks: Math.max(1, t.input.stacks - view.player.stacksPastTheLine) }, why: t.why };
      }
      return { waitSeconds: wait, input: t.input, why: t.why };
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
      if (step.what === "turn" && r.chance(m.outOfTurnChance)) return r.chance(0.5) ? { do: "push_stacks", stacks: view.betStacks } : { do: "knock" };
      return null;
    },
    leavesNow(view) {
      return view.handNumber >= leavesAfter;
    },
  };
};
