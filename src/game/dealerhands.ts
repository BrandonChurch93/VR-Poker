// WHOSE THE DEALER'S HANDS ARE (the lead's B9287 and B9290 (b), Dec 16, 2026).
//
// BEFORE. The game waited for the dealer's own steps while his body was in an action of the game's or in his take
// of money owed (`busyUntil`, src/game/system.ts mayMove). A man's exchange in the draw is that man's step: it
// did not wait, the table dealt his new cards on the game's tick (src/scenes/table/index.ts matchHand, stamped
// the dealer's "deal"), and the dealer's order "deal the draw" waited in his queue behind the take. MEASURED by
// the talk's builder on lead/gameplay 638c02e656ca (night.later, seed 2, autoplay, capture, five things bought):
// card.14 dealt on tick 3356 inside his "take the money" since 3288, left its place on 3376 with no hand's steps.
// And nothing of the game's waited for a thing he slides over the felt: an order of the game's cut the slide.
//
// NOW one reader says whose his hands are, and the game asks it before a step that needs them:
//   "take":  his action is the take of money owed and it has not ended (300 ticks at most, ../scenes/sal/built/fine.ts);
//   "serve": the shop's one serve is in its slide (world.shop.serve.phase "sliding": the thing is on the felt in
//            his hand; shop.slideAcrossSeconds). The reach under his side is not his hands' hold: the shop holds
//            the reach itself and begins no slide in front of a dated step (src/shop/buying.ts, the shop's).
//   "swap":  the player's own new cards wait at the table for his hands (world.things.waitingSwap, below).
//   "clear": from touching a bought item until his arm is home. Before that the deal wins and the shop retries.
// A step that needs his hands: every step of the dealer's (the deal, the shuffle, the pot, his own bet and
// exchange) and a man's exchange in the draw. Nothing else waits here: a man's ante, bet, call or fold, and
// every move of the player's (never held by the game), an order waiting in the shop's line, a price asked.
//
// THE PLAYER'S OWN EXCHANGE is his step and is never held: the game takes it on his tick. Inside a take or a
// slide the table lets the cards he gave up go at once and keeps his new cards in the deck
// (src/scenes/table/index.ts, `world.things.waitingSwap`) until the dealer's "deal the draw" for him begins;
// while they wait, and while that deal of his goes, his hands are the swap's, so no step that needs them is
// stepped in between. MEASURED before (the same night, the shop's pay-first joined): the player's three cards
// of tick 3434 dealt inside the take since 3272, his "deal the draw" begun on 3572.
//
// BOUNDED. A take ends on its own tick and the game steps before the men in a tick (SYSTEM_ORDER), so the step
// held goes on the tick the take ends, before he can begin another; a slide ends when the thing lies. And past
// DEALER_HANDS_WAIT_MOST_TICKS at one step the game goes on as it did before (counted: `let`).
import type { World } from "../core/world";
import { clearingAt } from "../core/dealerwork";
import type { ManName, SeatName } from "./events";
import type { StepKind } from "./game";

/** The dealer's action for money owed to his hand (src/scenes/table/handsteps.ts TAKE_ACTIONS; tests/game.dealerhands.test.ts holds the two together). */
export const DEALER_TAKE_ACTION = "take the money";
/** The most ticks one step of the game's waits for his hands: two takes' length. Past it the step goes on. */
export const DEALER_HANDS_WAIT_MOST_TICKS = 600;

/** Test toggle: with `enabled` false nothing waits for his hands (the game and the table go as they did before), so a test can play the same night both ways. */
export const dealerHandsWaitForTest = { enabled: true };

export interface DealerHandsHeld {
  by: "take" | "serve" | "swap" | "clear";
  /** The tick the take or the slide began. */
  since: number;
}

/** His hands in money or in a thing bought, by what the men and the shop wrote last: the take, the slide, or null. Reads only. */
export const dealerHandsBusy = (world: World, dealer: ManName, tick: number): DealerHandsHeld | null => {
  const his = world.men?.[dealer];
  if (his && his.action === DEALER_TAKE_ACTION && tick < his.actionUntil) return { by: "take", since: his.actionSince };
  const serve = world.shop?.serve ?? null;
  if (serve && serve.phase === "sliding") return { by: "serve", since: serve.since };
  const clear = world.shop?.takeOff;
  if (clear && clearingAt(clear, tick)) return { by: "clear", since: clear.since };
  return null;
};

/** Whose the dealer's hands are on this tick: the take's, the slide's, the player's waiting exchange's, or null when they are the game's. Reads only. */
export const dealerHandsHeld = (world: World, dealer: ManName, tick: number): DealerHandsHeld | null => {
  const busy = dealerHandsBusy(world, dealer, tick);
  if (busy) return busy;
  // The game orders the next displayed tick. If that is the exact
  // touch, the shop can no longer call it off when it steps after us.
  const clear = world.shop?.takeOff;
  if (clear && clearingAt(clear, tick + 1)) return { by: "clear", since: clear.since };
  const swap = world.things?.waitingSwap ?? null;
  return swap ? { by: "swap", since: swap.since } : null;
};

/** Whether a step of the game's is done with the dealer's hands: `who` is whom the night asks about (the dealer for a dealer's step, else the actor). */
export const needsDealerHands = (who: SeatName, what: StepKind | null, dealer: ManName): boolean => who === dealer || what === "draw";

/** What the wait for his hands held, for a reader: ticks by what held them, by the seat whose step waited, the longest wait of one step, and the steps let go at the limit. */
export interface DealerHandsWaits {
  take: number;
  serve: number;
  swap: number;
  clear: number;
  bySeat: Partial<Record<SeatName, number>>;
  longest: number;
  let: number;
}
