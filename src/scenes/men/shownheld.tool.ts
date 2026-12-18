/**
 * A CARD THE GAME HAS SHOWN, STILL IN SAL'S HAND (the lead's B11797 and B11813, Dec 18, 2026). An observer for the
 * measures that count "a card of a man's not turned face up" by `data.faceUp` (tests/join.oneglass.walk.ts and
 * glassnight.tool.ts). It changes nothing in the game, the table or the page: nothing the page loads reads it.
 *
 * WHY. From the game's hand_shown for Sal until his hand lays his five (cards.ts, holdSalShow / stepSalShow: the
 * table marks each with `data.showFrom`, the tick of that hand_shown, and keeps `data.faceUp` false until the lay),
 * his hand turns them to the table (the lead's B8503). Those five are public from the game's own event, so they
 * are not hidden cards; by `faceUp` alone the measures took them for hidden ones (MEASURED Dec 18, 2026: every such
 * tick of night.first seed 2, rough, was 42 to 55 ticks after his hand_shown, in his "show his cards").
 *
 * WHAT IS COUNTED APART, and nothing else. A card is "shown and held" on a tick only if ALL of this is so:
 *   - the game itself has told hand_shown for Sal in the hand being played (read here from the game's happenings;
 *     a hand_started forgets every show), and that event's hand is the hand being played;
 *   - the card is one of the five that event names (rank and suit), it is a card, and its seat is Sal;
 *   - it is in the spot "fan", where "man", in no hand of the player's (heldBy null), on no path;
 *   - its `showFrom` is exactly the tick of that hand_shown;
 *   - Sal plays "show his cards", begun on or after that tick, and the tick is from the action's first tick to
 *     the last tick before the table lays the five (the action's tick of SAL_SHOW.layStep less FAN_WAY_TICKS;
 *     the table reads his action a tick late, so the card is still in his fan on that tick itself).
 * His action alone excuses nothing. Every other card, and these on every other tick, are measured as before; the
 * bars (FACE_AWAY_DEGREES, FACE_BACK_DEGREES in holds.ts) are not touched.
 */
import { clockNumbers, config } from "../../core/config";
import { SUITS } from "../../game/cards";
import { FAN_WAY_TICKS, SAL_SHOW } from "../table/cards";

export interface ShownEvent {
  /** The tick of the world on which the game's hand_shown was read. */
  tick: number;
  hand: number;
  cards: readonly { rank: number; suit: string }[];
}
/** What of a thing is read. */
export interface ShownCard {
  kind: string;
  where: string;
  heldBy: unknown;
  data: Record<string, unknown>;
}
/** What of Sal is read. */
export interface ShownMan {
  action: string;
  actionSince: number;
  actionUntil: number;
}
export interface ShownNumbers {
  ticksPerStep: number;
  layStep: number | null;
  wayTicks: number;
}
export const shownNumbers = (): ShownNumbers => {
  const clock = clockNumbers(config);
  return { ticksPerStep: Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz)), layStep: SAL_SHOW.layStep, wayTicks: FAN_WAY_TICKS };
};

/** The one seat whose shown hand the table keeps in his hand. */
export const SHOWN_HELD_SEAT = "Sal";

// A broken event cannot make a private card public. Validate the set once, not for each seat on every tick.
const wholeHand = (cards: unknown): cards is ShownEvent["cards"] =>
  Array.isArray(cards) && cards.length === 5 &&
  // Array.every skips holes. Visit them too, so a sparse hand cannot pass as a distinct five.
  [...cards].every(c => c && Number.isInteger(c.rank) && c.rank >= 2 && c.rank <= 14 && SUITS.includes(c.suit)) &&
  new Set(cards.map(c => c.rank + c.suit)).size === 5;

/** Why a card is not counted apart, or null when it is (the reasons are for the tests and the printed rows). */
export const notShownHeld = (t: ShownCard, sal: ShownMan, tick: number, shown: ShownEvent | null, hand: number, n: ShownNumbers = shownNumbers()): string | null => {
  if (t.kind !== "card") return "not a card";
  if (t.data.seat !== SHOWN_HELD_SEAT) return "not Sal's";
  if (!shown) return "the game has not shown his hand in this hand";
  if (!Number.isSafeInteger(hand) || hand < 1 || shown.hand !== hand) return "the show is of another hand";
  if (!shown.cards.some((c) => c.rank === t.data.rank && c.suit === t.data.suit)) return "not a card of the hand the game showed";
  if (t.data.spot !== "fan") return "not in his fan";
  if (t.where !== "man") return "not at the man";
  if (t.heldBy !== null) return "in a hand of the player's";
  if (t.data.path) return "on a path";
  if (typeof t.data.showFrom !== "number" || t.data.showFrom !== shown.tick) return "not marked with the tick of that show";
  if (sal.action !== "show his cards") return "he does not play \"show his cards\"";
  if (sal.actionSince < shown.tick) return "his action began before the show";
  if (n.layStep === null) return "no step is named for the lay";
  // The table lays immediately if he missed the first puppet step. An old mark cannot excuse a later action.
  if (!Number.isSafeInteger(sal.actionSince) || sal.actionSince > shown.tick + n.ticksPerStep ||
      !Number.isSafeInteger(sal.actionUntil) || tick >= sal.actionUntil || !Number.isSafeInteger(tick))
    return "not the live action for this show";
  if (tick < sal.actionSince || tick > sal.actionSince + n.layStep * n.ticksPerStep - n.wayTicks) return "not a tick from his action's first to the lay";
  return null;
};

export interface ShownWatch {
  /** Read the game's happenings of the tick just stepped. Call once after each step of the night. */
  read(world: { tick: number; game: { happenings: readonly unknown[] } }): void;
  /** True when the card is counted apart on this tick (all of the rule above). */
  held(t: ShownCard, world: { tick: number; men: { Sal: ShownMan } }): boolean;
  /** The reason it is not, or null. */
  why(t: ShownCard, world: { tick: number; men: { Sal: ShownMan } }): string | null;
  /** The show of the hand being played, or null. */
  shown(): ShownEvent | null;
  /** The hand being played, as the game's last hand_started named it (0 before the first). */
  hand(): number;
}
export const watchShown = (numbers: () => ShownNumbers = shownNumbers): ShownWatch => {
  let shown: ShownEvent | null = null;
  let hand = 0;
  const why = (t: ShownCard, world: { tick: number; men: { Sal: ShownMan } }): string | null => notShownHeld(t, world.men.Sal, world.tick, shown, hand, numbers());
  return {
    read(world) {
      for (const h of world.game.happenings as readonly { kind?: string; seat?: string; hand?: number; cards?: readonly { rank: number; suit: string }[] }[]) {
        if (h.kind === "hand_started") {
          shown = null;
          hand = typeof h.hand === "number" ? h.hand : 0;
        } else if (h.kind === "hand_shown" && h.seat === SHOWN_HELD_SEAT) {
          shown = typeof h.hand === "number" && wholeHand(h.cards)
            ? { tick: world.tick, hand: h.hand, cards: h.cards.map((c) => ({ rank: c.rank, suit: c.suit })) }
            : null;
        }
      }
    },
    held: (t, world) => why(t, world) === null,
    why,
    shown: () => shown,
    hand: () => hand,
  };
};
