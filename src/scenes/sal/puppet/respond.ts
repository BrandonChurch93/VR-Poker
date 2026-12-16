// WHAT EACH MAN DOES ABOUT EACH HAPPENING OF THE GAME. One row for every kind of GameEvent the game can
// give out (the type makes the table complete: a new kind does not compile until it has a row here).
// The men never guess: an action of the game starts because the game said so, on the tick it said so.
import { config, type ShowcaseConfig } from "../../../core/config";
import type { GameEvent, GameEventKind, ManName, SeatName } from "../../../game/events";
import { answers } from "./actions";

/** One thing a man does about a happening. `must`: an action of the game, it cuts what he is doing. */
export interface Response {
  action?: string;
  args?: (string | number)[];
  must?: boolean;
  look?: string;
  cards?: string;
  tellOn?: string;
  tellOff?: string;
  /**
   * "cards": the action does not start now. It starts on the first puppet step by which his own cards have
   * landed at his place and no action of the game of his is still going (the dealer's deal).
   */
  when?: "cards";
}
export interface Told {
  /** The seats dealt into the hand being played, in the order they are dealt (the view's seats that are in the hand). */
  seatsIn: readonly SeatName[];
}
type Answer<K extends GameEventKind> = (e: Extract<GameEvent, { kind: K }>, me: ManName, told: Told, c: ShowcaseConfig) => Response[];

const dealer = (c: ShowcaseConfig): ManName => c.game.dealer as ManName;
const none = (): Response[] => [];
const lookAt = (target: string): Response[] => [{ look: target }];
const MOVE_ACTION = { check: "knock", bet: "push a bet", call: "call", raise: "raise", fold: "fold" } as const;

export const RESPONSES: { [K in GameEventKind]: Answer<K> } = {
  // ---- the night ----
  night_started: () => lookAt("You"),
  night_ended: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "good night", must: true, look: "You" }] : [{ action: "lean back", look: "You" }]),
  player_left: () => lookAt("You"),
  // ---- ante and deal ----
  hand_started: () => [{ cards: "none" }],
  ante_called: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "call the ante", must: true }] : lookAt(dealer(c))),
  ante_paid: (e, me) => (e.seat === me ? [{ action: "ante", must: true }] : e.seat === "You" ? lookAt("You") : none()),
  nudge_due: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "nudge", look: "You" }] : lookAt("You")),
  shuffle_started: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "shuffle", must: true }] : lookAt("deck")),
  // The deal (rulings B112, B133 and B159). The cards get their names at `deal_done`, so Sal's "deal" plays
  // there and not at `deal_started`. Between the two nothing of his body plays: every man looks at the deck.
  deal_started: () => lookAt("deck"),
  // The dealer deals, alone, the seats dealt in the game's order. A man looks at his cards when he has
  // them (rulings B159 and B161): when his own fifth card has landed, and the dealer not before his deal
  // has ended (`when`: the look is no second action of this step, which would be squeezed into the deal).
  deal_done: (e, me, _t, c) => {
    const look: Response[] = e.seatsDealt.includes(me) ? [{ action: "look at his cards", must: true, cards: "held", when: "cards" }] : none();
    return me === dealer(c) ? [{ action: "deal", args: [...e.seatsDealt], must: true }, ...look] : look;
  },
  roll_broken: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "break a roll", look: "You" }] : none()),
  man_tops_up: (e, me) => (e.man === me ? [{ action: "top up", must: true }] : lookAt(e.man)),
  // ---- tells ----
  tell_shows: (e, me) => (e.man === me ? [{ tellOn: e.tell }] : none()),
  tell_stops: (e, me) => (e.man === me ? [{ tellOff: e.tell }] : none()),
  // ---- betting ----
  betting_round_started: () => none(),
  betting_round_skipped: () => lookAt("You"),
  betting_round_ended: () => lookAt("pot"),
  turn_started: (e, me) => (e.seat === me ? lookAt("cards") : lookAt(e.seat)),
  move: (e, me, _t, c) => {
    if (e.seat === me) return [{ action: MOVE_ACTION[e.move], must: true, ...(e.move === "fold" ? { cards: "none" } : {}) }];
    if (e.move === "fold" && me === dealer(c)) return [{ action: "take a fold", args: [e.seat], must: true }];
    // The player pushed more than the round allows (B5.m01, "he slides the extra back"): the game says it on his move
    // (`stacksSlidBack`), never as `stacks_returned`, and the table sends the extra from the pot to his pile under the
    // dealer's name on that tick. The dealer's hand goes with it, when no action of the game holds him (B8152).
    if (e.seat === "You" && e.stacksSlidBack > 0 && me === dealer(c)) return [{ action: "slide stacks back", args: [e.seat], look: "You" }];
    return lookAt(e.move === "check" || e.move === "fold" ? e.seat : "pot");
  },
  move_refused: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "wave it back", look: "You" }] : lookAt("You")),
  player_all_in: (_e, me) => (me === "Donnie" ? [{ action: "lean in", look: "You" }] : lookAt("You")),
  stacks_returned: (e, me, _t, c) => (e.seat === me ? [{ action: "take stacks back", must: true }] : me === dealer(c) && e.seat === "You" ? [{ action: "slide stacks back", args: [e.seat], must: true }] : none()),
  // ---- the draw ----
  draw_started: (_e, _me, _t, c) => lookAt(dealer(c)),
  draw_turn_started: (e, me) => (e.seat === me ? lookAt("cards") : lookAt(e.seat)),
  cards_swapped: (e, me, _t, c) => {
    if (e.seat === me) return me === dealer(c) ? [{ action: "dealer draws", args: [e.count], must: true }] : [{ action: "ask for cards", args: [e.count], must: true }];
    return me === dealer(c) ? [{ action: "deal the draw", args: [e.seat, e.count], must: true }] : lookAt(e.seat);
  },
  // ---- the showdown and the pot ----
  showdown_started: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "call for the cards", must: true }] : lookAt(dealer(c))),
  hand_shown: (e, me, _t, c) => (e.seat === me ? [{ action: "show his cards", must: true, cards: "shown" }] : me === dealer(c) ? [{ action: "read a hand", args: [e.seat], must: true }] : lookAt(e.seat)),
  // THE POT IS PUSHED WHEN THE GAME PUSHES IT (the lead's B8045, Dec 15, 2026: "dealer pushes to player and
  // others on pot_pushed not pot_ended"). Before, the dealer pushed on pot_ended; the game held its own push
  // while he was busy, so pot_pushed came when his hands were done and the table moved the money with no hand
  // on it. Now pot_ended is the news of who won for every man alike, the dealer too, and on pot_pushed, the tick
  // the table starts the money, the dealer pushes it to whoever won (to himself: he pulls it in, as any winner
  // does). The game's end of the hand waits while he is busy, as it waits on any step of his.
  pot_ended: (e, me) => {
    if (e.winners.includes(me)) return [{ action: "laugh" }];
    return e.lostAtTheEnd.includes(me) ? [{ action: "lean back", look: e.winners[0] ?? "pot" }] : lookAt(e.winners[0] ?? "pot");
  },
  player_showed_after_win: () => lookAt("You"),
  // B931 (2): hand_ended (pot + 120 ticks) is when table/index.ts gathers the cards (gatherCards). Starting
  // "gather the cards" on pot_pushed either finished 10..12 ticks before hand_ended or blocked hand_ended via
  // mayMove(Sal) until actionUntil + 1. Starting it on hand_ended aligns Sal's clip with the table's gather
  // (actionSince = hand_ended + 0..3, step 6 touch at +24..27 ticks, letGo at +60..63, ends at +108..111 before ante_called at +120).
  pot_pushed: (e, me, _t, c) => {
    if (e.to.includes(me)) return [{ action: "pull in the pot", must: true }];
    // The player's share first: of several winners the performance goes to the first, and his share is the one
    // the dealer's hands move (the table stamps a man's own share to that man's pull).
    const to = [...e.to].sort((a, b) => Number(b === "You") - Number(a === "You"));
    return me === dealer(c) ? [{ action: "push the pot", args: to, must: true }] : lookAt(e.to[0] ?? "pot");
  },
  hand_ended: (_e, me, t, c) => (me === dealer(c) ? [{ action: "gather the cards", args: [...t.seatsIn], must: true, cards: "none" }] : [{ cards: "none" }]),
  // ---- the keys ----
  out_of_money: () => lookAt("You"),
  keys_offered: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "offer the keys hand", look: "You" }] : lookAt("You")),
  keys_staked: () => lookAt("pot"),
  keys_matched: (e, me) => (e.man === me ? [{ action: "match the keys", must: true }] : lookAt("pot")),
  keys_hand_tied: () => lookAt("pot"),
  keys_won: () => lookAt("You"),
  keys_lost: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "take the keys", must: true }] : [{ action: "laugh" }]),
  keys_kept: () => lookAt("You"),
  // ---- things the player does ----
  cards_seen: (e, me) => (e.by.includes(me) ? [{ action: "lean in", look: "You" }] : none()),
  drink_poured_for: (e, me) => (e.man === me ? [{ action: "sip" }] : lookAt("You")),
  // A thing done to him that his body has an answer of its own to (actions.ts, ANSWER_EVENTS): he does it when
  // he is free, as any reaction. Any other thing done to him, or to no man: a look, as before.
  thing_done: (e, me) => (e.man === me && answers(me, e.name) ? [{ action: "answer", args: [e.name], look: "You" }] : e.man === me || e.man === null ? lookAt("You") : none()),
  money_spent: (e, me, _t, c) => ((e.to === "house" ? dealer(c) : e.to) === me ? [{ action: "take the money", look: "You" }] : none()),
  // ---- not happenings at the table ----
  line_said: () => none(),
  reader_cards: () => none(),
};

export const EVENT_KINDS = Object.keys(RESPONSES) as GameEventKind[];

export const respond = (e: GameEvent, me: ManName, told: Told, c: ShowcaseConfig = config): Response[] => (RESPONSES[e.kind] as Answer<GameEventKind>)(e as never, me, told, c);
