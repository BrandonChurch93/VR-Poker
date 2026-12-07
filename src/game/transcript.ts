// A night in words (kit/08-BUILD-ORDER.md, Phase 1): every hand, who bet what and why a man did it.
// It is written from the night's list of happenings and nothing else, so it shows exactly what the
// list holds. It holds no date and no machine's name: the same list gives the same text, byte for byte.
// The words here are plain reporting words of the program's own. The men's spoken lines are never
// typed in here: a line is printed only when the hook (the talk) answered with it.
import { cardsText } from "./cards";
import type { GameEvent, HandKind, NightEndReason, RoundName, SeatName, TellName } from "./events";
import type { GameNumbers } from "./numbers";

const KIND_WORDS: Record<HandKind, string> = {
  high_card: "high card",
  pair: "one pair",
  two_pair: "two pair",
  three_of_a_kind: "three of a kind",
  straight: "a straight",
  flush: "a flush",
  full_house: "a full house",
  four_of_a_kind: "four of a kind",
  straight_flush: "a straight flush",
};
const TELL_WORDS: Record<TellName, string> = {
  sal_puffs_faster: "Sal puffs faster on his cigar",
  vince_toothpick_stops: "Vince's toothpick stops moving",
  donnie_grins: "Donnie grins",
  donnie_goes_quiet: "Donnie goes quiet",
};
const END_WORDS: Record<NightEndReason, string> = {
  lost_keys_hand: "the player lost the hand for his car keys",
  kept_keys: "the player ran out of money and kept his keys",
  left: "the player left the table",
};
const ROUND_WORDS: Record<RoundName, string> = { before_draw: "the betting before the draw", after_draw: "the betting after the draw" };

const who = (seat: SeatName) => (seat === "You" ? "The player" : seat);
const list = (seats: readonly SeatName[]) => seats.map((s) => (s === "You" ? "the player" : s)).join(", ");
const money = (dollars: number) => `$${dollars}`;
const stacksWord = (stacks: number) => `${stacks} ${stacks === 1 ? "stack" : "stacks"}`;

/** The time of a tick from the night's start, as minutes:seconds.hundredths, with the tick itself. */
const stamp = (tick: number, tickHz: number): string => {
  const hundredths = Math.round((tick * 100) / tickHz);
  const minutes = Math.floor(hundredths / 6000);
  const rest = hundredths - minutes * 6000;
  const secs = Math.floor(rest / 100);
  const frac = rest - secs * 100;
  return `[${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(frac).padStart(2, "0")} tick ${String(tick).padStart(6, " ")}]`;
};

/** One happening in words. */
export const happeningInWords = (e: GameEvent, n: GameNumbers): string => {
  switch (e.kind) {
    case "night_started":
      return `The night starts. The player sits down with ${money(e.startDollars)}. Night ${e.nightNumber}${e.lastNightBust ? ", after a night that ended bust" : ""}. Seed ${e.seed}.`;
    case "night_ended":
      return `The night is over: ${END_WORDS[e.reason]}. ${e.handsPlayed} hands were started. The player has ${money(e.playerDollars)}${e.givenBack ? `, ${money(e.givenBack)} of it given back for what was paid for and not handed over` : ""}.`;
    case "player_left":
      return `The player leaves the table${e.midHand ? " in the middle of the hand: his cards are folded and the pot stays in the middle" : ""}, with ${money(e.dollars)}${e.givenBack ? `, ${money(e.givenBack)} of it given back for what was paid for and not handed over` : ""}.`;
    case "hand_started":
      return e.keysHand ? `The hand for the keys.` : `The hand starts (${e.phase} in the night)${e.carriedStacks ? `; ${stacksWord(e.carriedStacks)} carried over from a split pot lie in the middle` : ""}.`;
    case "ante_called":
      return `Sal calls for the ante: ${stacksWord(e.stacks)} (${money(e.dollars)}) each.`;
    case "ante_paid":
      return `${who(e.seat)} antes ${money(e.dollars)}${e.allIn ? " and it is all he has: he is all in" : ""}.`;
    case "nudge_due":
      return `The player has taken ${e.seconds} seconds over ${e.about === "ante" ? "his ante" : e.about === "turn" ? "his turn" : e.about === "draw" ? "his draw" : "showing his cards"}: nudge ${e.which} is due. The game does not move for him.`;
    case "shuffle_started":
      return `Sal shuffles.`;
    case "deal_started":
      return `Sal deals, one card at a time.`;
    case "deal_done":
      return `The deal is done: five cards each to ${list(e.seatsDealt)}.`;
    case "roll_broken":
      return `Sal breaks a roll of the player's into stacks (${e.rollsLeft} ${e.rollsLeft === 1 ? "roll" : "rolls"} left, ${stacksWord(e.looseStacks)} loose).`;
    case "man_tops_up":
      return `${e.man} is short and pulls ${money(e.dollars)} more out of his pocket${e.firstTonight ? " (his first time tonight)" : ""}.`;
    case "tell_shows":
      return `Tell: ${TELL_WORDS[e.tell]}${e.plain ? ", plainly (the player poured for him)" : ""}.`;
    case "tell_stops":
      return `Tell over: ${TELL_WORDS[e.tell]} no longer.`;
    case "betting_round_started":
      return `${ROUND_WORDS[e.round][0].toUpperCase()}${ROUND_WORDS[e.round].slice(1)} starts. A bet is ${stacksWord(e.betStacks)} (${money(e.betDollars)}).`;
    case "betting_round_skipped":
      return `No ${ROUND_WORDS[e.round].slice(4)}: ${e.why === "keys_hand" ? "there is no betting in the hand for the keys" : "the player is all in and there are no more bets"}.`;
    case "betting_round_ended":
      return `${ROUND_WORDS[e.round][0].toUpperCase()}${ROUND_WORDS[e.round].slice(1)} is over. The pot is ${money(e.potDollars)}. Still in: ${list(e.stillIn)}.`;
    case "turn_started":
      return `${who(e.seat)}'s turn${e.toCallStacks ? `: ${money(e.toCallDollars)} to call` : ": nothing to call"}${e.playersFirstTurnFacingABet ? " (the bet is on the player for the first time this round)" : ""}.`;
    case "move": {
      const amount = e.stacks ? ` ${money(e.dollars)}` : "";
      const verb = e.move === "check" ? "checks" : e.move === "bet" ? "bets" : e.move === "call" ? "calls" : e.move === "raise" ? "raises, putting in" : "folds";
      const extras = [
        e.allIn ? "he is all in" : "",
        e.move === "raise" && e.raisedWhose ? `over ${e.raisedWhose === "You" ? "the player" : e.raisedWhose}${e.lastRaiseAllowed ? "; that was the last raise the round allows" : ""}` : "",
        e.foldedWhenCheckWasFree ? "he folded when a check was free" : "",
        e.stacksSlidBack ? `${stacksWord(e.stacksSlidBack)} beyond what the round allows are slid back to him` : "",
      ].filter(Boolean);
      const why = e.why ?? e.readerWhy;
      return `${who(e.seat)} ${verb}${amount}${extras.length ? ` (${extras.join("; ")})` : ""}.${why ? ` Why: ${why.words}.` : ""}`;
    }
    case "move_refused":
      return `Not counted: the player tried ${e.tried}; ${e.words}.${e.readerWhy ? ` Why: ${e.readerWhy.words}.` : ""}`;
    case "player_all_in":
      return `The player is all in (${e.by}) for ${stacksWord(e.amountStacks)}${e.firstTonight ? ", his first time tonight" : ""}. No more bets in this hand.`;
    case "stacks_returned":
      return `${who(e.seat)} takes back ${money(e.dollars)}: what he had put in beyond the player's amount.`;
    case "draw_started":
      return `The draw. Each may give up as many as ${n.maxSwap} cards; Sal draws last.`;
    case "draw_turn_started":
      return `${who(e.seat)}'s draw.`;
    case "cards_swapped":
    {
      const why = e.why ?? e.readerWhy;
      return `${who(e.seat)} ${e.count === 0 ? "keeps all five" : `swaps ${e.count} ${e.count === 1 ? "card" : "cards"}`}.${why ? ` Why: ${why.words}.` : ""}`;
    }
    case "reader_cards":
      return `For the reader, the cards${e.when === "after_draw" ? " after the draw" : ""}: ${e.hands.map((h) => `${h.seat === "You" ? "the player" : h.seat} ${cardsText(h.cards)} (${h.name})`).join("; ")}.`;
    case "showdown_started":
      return `The showdown between ${list(e.seats)}.`;
    case "hand_shown":
      return `${who(e.seat)} shows ${cardsText(e.cards)}: ${e.name}.`;
    case "pot_ended": {
      const how = e.endedBy === "everyone_folded" ? "everyone else folded, and he does not have to show" : `the best hand, ${KIND_WORDS[e.winnerKind]}`;
      const tie = e.tie === "exact" ? ` The hands are dead even: the pot is split${e.oddStacksLeft ? ` and ${stacksWord(e.oddStacksLeft)} that would not split stay in the middle for the next hand` : ""}.` : e.tie === "high_card" ? " The hands were the same kind; the side cards decided it." : "";
      const shares = e.winners.map((w) => `${w === "You" ? "the player" : w} ${money((e.shares[w] ?? 0) * n.stackValue)}`).join(", ");
      return `The pot of ${money(e.potDollars)} goes to ${list(e.winners)} (${how}).${tie} Shares: ${shares}.${e.winnerWasBluffing ? " The winner was bluffing." : ""}`;
    }
    case "player_showed_after_win":
      return `The player shows his cards though he did not have to: ${KIND_WORDS[e.handKind]}${e.lessThanAPair ? ", less than a pair" : ""}.`;
    case "pot_pushed":
      return `Sal pushes the pot to ${list(e.to)}.`;
    case "hand_ended":
      return `The hand is over. Money: ${(Object.keys(e.dollarsAfter) as SeatName[]).map((s) => `${s === "You" ? "the player" : s} ${money(e.dollarsAfter[s])}`).join(", ")}.`;
    case "out_of_money":
      return `The player is out of money.`;
    case "keys_offered":
      return `Sal offers one more hand for the car keys. The player has ${e.holdSeconds} seconds to put them past the line.`;
    case "keys_staked":
      return `The player puts his car keys past the line.`;
    case "keys_matched":
      return `${e.man} puts ${money(e.dollars)} in against the keys.`;
    case "keys_hand_tied":
      return `The hand for the keys is tied for best: it is dealt again.`;
    case "keys_won":
      return `The player wins the hand for the keys: he keeps them and takes ${money(e.dollars)}. The night goes on.`;
    case "keys_lost":
      return `The player loses the hand for the keys.`;
    case "keys_kept":
      return `The player keeps his keys for the whole of the hold. Sal says good night.`;
    case "cards_seen":
      return `The player holds his cards where ${e.by.join(" and ")} can see them.`;
    case "drink_poured_for":
      return `The player pours a drink for ${e.man}: his tell shows plainly for the rest of this hand and the next ${e.plainForHands} hands.`;
    case "thing_done":
      return `The player does a thing the game only carries: ${e.name}${e.man ? ` (${e.man})` : ""}.`;
    case "money_spent":
      return `The player spends ${money(e.dollars)} (${e.what}); it goes to ${e.to === "house" ? "the house" : e.to}.`;
    case "line_said":
      return `${e.line.speaker} says: "${e.line.words}" [line ${e.line.lineId}${e.line.momentId ? `, moment ${e.line.momentId}` : ""}] Why: ${e.line.why}.`;
    default:
      return JSON.stringify(e);
  }
};

export interface TranscriptOptions {
  /** The title on the first line. */
  readonly title?: string;
  /** What the referee found; printed at the end. */
  readonly refereeProblems?: readonly string[];
  /** A line about the talk: whether it was joined. */
  readonly talkNote?: string;
  /**
   * The talk's own notes of the night (a line passed over, a moment not said, a story that waits), printed in tick
   * order as lines of their own kind (the lead's B1966, point 2). Left out, nothing of them is printed and the
   * printout is what it was without them, byte for byte.
   */
  readonly talkNotes?: readonly NoteOfTheTalk[];
}

/** One note the talk kept: the tick, the moment, the line where the note is about one line, and the note in plain words. */
export interface NoteOfTheTalk {
  readonly tick: number;
  readonly moment: string;
  readonly lineId?: string;
  readonly note: string;
}

/** The words every printed note of the talk starts with, after its time. */
export const TALK_NOTE_STARTS = "The talk notes: ";

const noteInWords = (note: NoteOfTheTalk): string => {
  const about = [note.moment ? `moment ${note.moment}` : "", note.lineId ? `line ${note.lineId}` : ""].filter(Boolean).join(", ");
  return `${TALK_NOTE_STARTS}${note.note}${about ? ` [${about}]` : ""}`;
};

/** The whole night in words. */
export const nightInWords = (events: readonly GameEvent[], n: GameNumbers, options: TranscriptOptions = {}): string => {
  const out: string[] = [];
  const start = events.find((e) => e.kind === "night_started");
  out.push(options.title ?? "A night on paper");
  out.push("=".repeat((options.title ?? "A night on paper").length));
  out.push(`Seed ${start && start.kind === "night_started" ? start.seed : "unknown"}. Five-card draw, four seats in the order ${n.order.join(", ")}; ${n.dealer} deals every hand.`);
  out.push(`Each line: the time from the start of the night [minutes:seconds tick], then what happened. ${n.tickHz} ticks are one second.`);
  out.push(`The player is a made-up one whose moves come from the seed. A "Why" after a man's move is the rule of his play that decided it; after the player's, what he holds and the rule or chance of the made-up player that decided it. Lines that start "For the reader" show the cards; no one at the table is told them.`);
  if (options.talkNote) out.push(options.talkNote);
  // The talk's notes, only when they are asked for: in tick order, each after the happenings of its own tick.
  const notes = options.talkNotes ? options.talkNotes.map((note, i) => ({ note, i })).sort((a, b) => a.note.tick - b.note.tick || a.i - b.i) : null;
  if (notes) out.push(`Lines that start "The talk notes" are notes the talk kept of what it did not say, passed over or held back. They are no happenings.`);
  let nextNote = 0;
  const printNotesBefore = (tick: number) => {
    if (!notes) return;
    for (; nextNote < notes.length && notes[nextNote].note.tick < tick; nextNote++) out.push(`${stamp(notes[nextNote].note.tick, n.tickHz)} ${noteInWords(notes[nextNote].note)}`);
  };
  let hand = -1;
  let hands = 0;
  let moves = 0;
  let refused = 0;
  let lines = 0;
  for (const e of events) {
    printNotesBefore(e.tick);
    if (e.kind === "hand_started" && e.hand !== hand) {
      hand = e.hand;
      hands++;
      out.push("");
      out.push(`---- Hand ${e.hand}${e.keysHand ? " (the hand for the keys)" : ""} ----`);
    } else if (e.kind === "night_started" || (e.kind === "night_ended" && hand !== -2)) {
      out.push("");
      if (e.kind === "night_ended") hand = -2;
    }
    if (e.kind === "move") moves++;
    if (e.kind === "move_refused") refused++;
    if (e.kind === "line_said") lines++;
    out.push(`${stamp(e.tick, n.tickHz)} ${happeningInWords(e, n)}`);
  }
  printNotesBefore(Number.POSITIVE_INFINITY);
  out.push("");
  // The lines of cards for the reader are no happenings at the table, so they are counted apart.
  const forReader = events.filter((e) => e.kind === "reader_cards").length;
  out.push(
    `In all: ${events.length - forReader} happenings, ${hands} hands, ${moves} moves, ${refused} tries not counted, ${lines} lines said` +
      (forReader > 0 ? `; and ${forReader} lines of cards for the reader, which are no happenings.` : "."),
  );
  if (notes) out.push(`The talk kept ${notes.length} ${notes.length === 1 ? "note" : "notes"}, printed above in tick order; they are no happenings and are not counted as such.`);
  if (options.refereeProblems) {
    out.push(
      options.refereeProblems.length === 0
        ? "The referee (src/game/referee.ts) followed every happening of this night and found nothing against the rules; the money added up after every happening."
        : `The referee (src/game/referee.ts) found ${options.refereeProblems.length} things against the rules:\n${options.refereeProblems.map((p) => `  - ${p}`).join("\n")}`,
    );
  }
  return out.join("\n") + "\n";
};
