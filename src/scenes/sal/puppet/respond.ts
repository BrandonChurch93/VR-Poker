// WHAT EACH MAN DOES ABOUT EACH HAPPENING OF THE GAME. One row for every kind of GameEvent the game can
// give out (the type makes the table complete: a new kind does not compile until it has a row here).
// The men never guess: an action of the game starts because the game said so, on the tick it said so.
import { config, type ShowcaseConfig } from "../../../core/config";
import type { GameEvent, GameEventKind, ManName, SeatName } from "../../../game/events";
import { LOSS_ARG } from "../../donnie/loss";
import { ANSWER_WAITS, FINE_ANSWER, answers, TURN_TO_MAN, TURN_TO_PLAYER } from "./actions";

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

/**
 * THE MOST STACKS OF ONE RETURN UNDER THE DEALER'S HAND AT ONCE (built/back.ts, `BACK.most`: each stack his hand
 * has lies 6 mm under the one before, and the hold at the touch of the fifth is the table's 30 mm). What the game
 * can send back to one seat (game.ts, `playerIsAllIn`: a man's round less the player's): the bet after the draw
 * with every raise, config.game.betStacksAfterDraw x (1 + maxRaisesPerRound) = 6 stacks, when the player is in
 * for none of that round (all in by spending); 5 when he is in for one.
 */
export const BACK_MOST = 5;
/** The stacks of each carry of a return of `stacks`, in order: `BACK_MOST` at a time, the rest last; every stack is in one. */
export const backCarries = (stacks: number): number[] => {
  const n = Number.isFinite(stacks) && stacks >= 1 ? Math.floor(stacks) : 1;
  const out: number[] = [];
  for (let left = n; left > 0; left -= BACK_MOST) out.push(Math.min(BACK_MOST, left));
  return out;
};

const dealer = (c: ShowcaseConfig): ManName => c.game.dealer as ManName;
const none = (): Response[] => [];
const lookAt = (target: string): Response[] => [{ look: target }];
const MOVE_ACTION = { check: "knock", bet: "push a bet", call: "call", raise: "raise", fold: "fold" } as const;

/**
 * THE BODY'S ANSWER WHERE THE FILE HOLDS NONE (the lead's B8047, Dec 15, 2026: "actual behaviour and answers on
 * Vince and Donnie as well as the dealer"). Vince's and Donnie's body files hold no performance for a thing done
 * to them (their 62 rows `<man>.answer.*` are stand-ins and stay so), and until now they only turned their eyes
 * to the player. They now do one of two moves their files do hold: a thing that hits, burns, sprays, cuts or is
 * thrown makes the man lean back from it (his "lean back"); a thing that is a touch, a grab, a picture, the
 * tonic or his temper rising makes him turn his body to the player (his "lean in", which plays his look at the
 * player). Both are reactions: they begin only when he is free and cut nothing. By the event's name alone.
 * The event's name goes with the move (`args`): his built body lays his hand's own answer on the base move by
 * it (src/scenes/men/handanswer.ts; B8089): a cover of the face, a hand to the hair, a guard of his own thing, a
 * catch and give, a duck (a thing thrown: he ducks forward under it, so its base is the turn, not the lean back).
 */
const RECOILS: readonly string[] = [
  "use.darts.hit", "use.ball.hit", "use.ball.head", "use.quarters.hit", "use.hairspray.spray", "use.hairspray.fire", "use.firecrackers.single",
  "use.extinguisher.blast", "use.lighter.flame", "use.clippers.", "hands.slap", "hands.fist", "hands.cutter", "hands.drink",
];
export const bodyAnswerOf = (event: string): "lean back" | "lean in" => (RECOILS.some((stem) => event.startsWith(stem)) ? "lean back" : "lean in");
/**
 * VINCE HAS NOT MOVED (the lead's B8183, Dec 15, 2026; the script's directions of G4.09 "sooty, he has not
 * moved", G4.23 "frosted white, he has not moved", H1.02 and H1.11 "he has not moved", and of G4.17 after the
 * string of firecrackers). For these his reaction starts nothing and turns no look: his body stays in what it
 * was doing, the marks are drawn on him (src/scenes/men/marks.ts) and his line is said with his face.
 */
export const VINCE_STILL: readonly string[] = ["use.hairspray.fire.vince", "use.extinguisher.blast.vince", "hands.slap.vince", "hands.drink.vince"];
export const standsStill = (me: string, event: string, man: string | null): boolean =>
  me === "Vince" && (man === null ? STARTLES.includes(event) : man === me && VINCE_STILL.includes(event));
/**
 * THINGS DONE TO A MAN THAT HIS LINE'S OWN ACT ANSWERS (the lead's B8182 and B8203, Dec 15, 2026). Vince's and
 * Donnie's peanut (C6.10, C6.11) is played from the real peanut an instant after it lands, the dart thrown at
 * Vince (G3.05) is caught "without looking", and a fist at Vince or Donnie (H1.05 and after) is met by a palm or
 * a duck laid on the event's clock (B8216): all by the lead's line play. The names are whole event names. A base move begun here too would
 * be a second one over it, and a look turned here would turn him to the player: his reaction starts nothing and
 * turns no look.
 */
export const LINE_ANSWERS: readonly string[] = ["hands.peanut.vince", "hands.peanut.donnie", "use.darts.hit.vince", "hands.fist.vince", "hands.fist.donnie"];
/**
 * BANGS DONE TO NO MAN THAT DONNIE'S OWN DIP ANSWERS (the lead's B8216: his dip below the table's edge at the
 * string, G4.16, and at the rocket is laid on the event's clock by the lead's line play). The base start back is
 * not begun for him there; the ball of fire still makes him start back.
 */
export const DONNIE_DIPS: readonly string[] = ["use.firecrackers.string", "use.bottle_rocket.launch"];
export const lineAnswers = (event: string): boolean => LINE_ANSWERS.includes(event);
/** The bangs and the ball of fire that are done to no man: every man at the table starts back from them. */
export const STARTLES: readonly string[] = ["use.firecrackers.string", "use.bottle_rocket.launch", "use.hairspray.fire"];

export const RESPONSES: { [K in GameEventKind]: Answer<K> } = {
  // ---- the night ----
  night_started: () => lookAt("You"),
  night_ended: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "good night", must: true, look: "You" }] : [{ action: "lean back", look: "You" }]),
  player_left: () => lookAt("You"),
  // ---- ante and deal ----
  hand_started: () => [{ cards: "none" }],
  // The hand's number goes with it: the dealer's three ways of calling come in turn by it (actions.ts, `byArgs`).
  ante_called: (e, me, _t, c) => (me === dealer(c) ? [{ action: "call the ante", args: [e.hand], must: true }] : lookAt(dealer(c))),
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
  // The dealer's body turns with his eyes (actions.ts, TURN_TO_PLAYER, TURN_TO_MAN; only in his rest): to the
  // player at each turn of his, to a man when the bet is his to open. Any other turn: a look, as before.
  turn_started: (e, me, _t, c) => {
    if (e.seat === me) return lookAt("cards");
    if (me !== dealer(c)) return lookAt(e.seat);
    if (e.seat === "You") return [{ action: TURN_TO_PLAYER, args: [e.seat, e.hand, e.round], look: e.seat }];
    return e.toCallStacks === 0 ? [{ action: TURN_TO_MAN, args: [e.seat, e.hand, e.round], look: e.seat }] : lookAt(e.seat);
  },
  move: (e, me, _t, c) => {
    if (e.seat === me) return [{ action: MOVE_ACTION[e.move], must: true, ...(e.move === "fold" ? { cards: "none" } : {}) }];
    if (e.move === "fold" && me === dealer(c)) return [{ action: "take a fold", args: [e.seat], must: true }];
    // The player pushed more than the round allows (B5.m01, "he slides the extra back"): the game says it on his move
    // (`stacksSlidBack`), never as `stacks_returned`, and the table sends the extra from the pot to his pile under the
    // dealer's name on that tick. The dealer's hand goes with it, when no action of the game holds him (B8152).
    // The second arg names it the extra (not the pot's return of `stacks_returned`): the table writes the args on
    // the things' stamps, and his hand's plan for it reads them there (built/slideback.ts; the lead's B8305).
    if (e.seat === "You" && e.stacksSlidBack > 0 && me === dealer(c)) return [{ action: "slide stacks back", args: [e.seat, "extra"], look: "You" }];
    return lookAt(e.move === "check" || e.move === "fold" ? e.seat : "pot");
  },
  move_refused: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "wave it back", look: "You" }] : lookAt("You")),
  player_all_in: (_e, me) => (me === "Donnie" ? [{ action: "lean in", look: "You" }] : lookAt("You")),
  // The dealer's args carry how many stacks come back (the event's count): his one hand takes them all, and his
  // action is that much longer (system.ts, `backMoreTicks`). No more than `BACK_MOST` under his hand at once: a
  // larger return is carries one after the other, the first of `BACK_MOST`, none of it left out (`backCarries`).
  // Another man's own take has no args, as it was.
  stacks_returned: (e, me, _t, c) =>
    me === dealer(c) && e.seat !== me
      ? backCarries(e.stacks).map((n) => ({ action: "slide stacks back", args: [e.seat, n], must: true }))
      : e.seat === me
        ? me === dealer(c)
          ? backCarries(e.stacks).map((n) => ({ action: "take stacks back", args: [n], must: true }))
          : [{ action: "take stacks back", must: true }]
        : none(),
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
  pot_ended: (e, me, _t, c) => {
    if (e.winners.includes(me)) return [{ action: "laugh" }];
    if (me === "Donnie" && me !== dealer(c) && e.endedBy === "showdown" && e.lostAtTheEnd.includes(me))
      return [{ action: "lean back", args: [LOSS_ARG], look: e.winners[0] ?? "pot" }];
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
  // There is no hand_ended between a tied keys showdown and the redeal.
  // Collect just the cards, not the stakes, before the next shuffle.
  keys_hand_tied: (_e, me, t, c) => (me === dealer(c) ? [{ action: "gather the cards", args: [...t.seatsIn], must: true, cards: "none" }] : [{ look: "pot", cards: "none" }]),
  keys_won: () => lookAt("You"),
  keys_lost: (_e, me, _t, c) => (me === dealer(c) ? [{ action: "take the keys", must: true }] : [{ action: "laugh" }]),
  keys_kept: () => lookAt("You"),
  // ---- things the player does ----
  cards_seen: (e, me) => (e.by.includes(me) ? [{ action: "lean in", look: "You" }] : none()),
  drink_poured_for: (e, me) => (e.man === me ? [{ action: "sip" }] : lookAt("You")),
  // A thing done to him that his body has an answer of its own to (actions.ts, ANSWER_EVENTS): he does it when
  // he is free, as any reaction. Any other thing done to him, or to no man: a look, as before.
  // A man whose file holds no answer of its own (Vince, Donnie; and Sal's that wait) moves his body all the
  // same, with what his file holds (BODY_ANSWER below; the lead's B8047, Dec 15, 2026). A bang at the table that
  // is done to no man makes all three start.
  thing_done: (e, me) => {
    if (standsStill(me, e.name, e.man)) return none();
    if (me === "Donnie" && e.man === null && DONNIE_DIPS.includes(e.name)) return none();
    // Sal takes actual money through the table's transfer, never with a second empty-handed move.
    if (me === "Sal" && e.man === me && e.name === FINE_ANSWER) return lookAt("You");
    if (e.man === me && answers(me, e.name)) return [{ action: "answer", args: [e.name], look: "You" }];
    if (e.man === me && lineAnswers(e.name)) return none();
    if (e.man === me) return ANSWER_WAITS[e.name] ? lookAt("You") : [{ action: bodyAnswerOf(e.name), args: [e.name], look: "You" }];
    if (e.man === null) return STARTLES.includes(e.name) ? [{ action: "lean back", look: "You" }] : lookAt("You");
    return none();
  },
  // Sal's take is not begun here (B8259, B8272): ./system.ts begins it, after what he is doing, for the oldest row
  // of world.things.owed that has a stack lying free. He looks. The other two take as before.
  money_spent: (e, me, _t, c) => ((e.to === "house" ? dealer(c) : e.to) === me ? [me === "Sal" ? { look: "You" } : { action: "take the money", look: "You" }] : none()),
  // ---- not happenings at the table ----
  line_said: () => none(),
  reader_cards: () => none(),
};

export const EVENT_KINDS = Object.keys(RESPONSES) as GameEventKind[];

export const respond = (e: GameEvent, me: ManName, told: Told, c: ShowcaseConfig = config): Response[] => (RESPONSES[e.kind] as Answer<GameEventKind>)(e as never, me, told, c);
