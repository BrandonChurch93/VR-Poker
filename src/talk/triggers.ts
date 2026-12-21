// THE TRIGGER TABLE (kit/11-TALK.md, section 4): one row for each moment of script/moments.json.
// A row says which happenings set the moment off (`on`), the test in plain words (`words`) and the
// same test as code (`when`). The engine runs this table, and src/talk/list.ts prints it for a
// person to read, so the two cannot differ. Rows are asked in the order they stand here.
// No line's words appear here: a row names moments and line ids only.
import type { ShowcaseConfig } from "../core/config";
import { MOMENT, MOMENTS, SHOP_EVENTS, type Entry } from "./data";
import type { Happening, HandKind, Man, Seat, TableView } from "./facts";
import { MEASURES, SIREN_MOMENT } from "./tuning";
import startingRules from "./starting-rules.json";

export type ChanceName = "shuffleLine" | "vinceSilent" | "sometimes";

/** What a row may read when it is asked. */
export interface Ctx {
  h: Happening;
  view: TableView;
  game: ShowcaseConfig["game"];
  firstNight: boolean;
  nightNumber: number;
  lastNightBust: boolean;
  hand: number;
  phase: "early" | "middle" | "late";
  round: "none" | "before_draw" | "after_draw";
  inHand: boolean;
  /** The night's counters (wins in a row, sips, and so on) and a little scratch space for the rows. */
  n: Record<string, number>;
  /** Has this line been said tonight, or is it chosen and waiting? */
  said(lineId: string): boolean;
  /** How many times this moment has been set off tonight. */
  times(momentId: string): number;
  /** Has a line of this moment started tonight? */
  started(momentId: string): boolean;
  heardBefore(momentId: string): boolean;
  /** A draw of the seeded generator with the chance of that name in talk.chances. */
  chance(name: ChanceName): boolean;
  /** An even draw of the seeded generator. */
  coin(): boolean;
  armed(name: string): boolean;
  disarm(name: string): void;
  arm(name: string, untilHand?: number): void;
  /** The line this man is saying right now, if any. */
  saying(man: Man): { level: number } | null;
  /** The story that is being told or is paused. */
  story: { teller: Man; paused: boolean; pausedHand: number; moment: string; started: boolean } | null;
  shown: Partial<Record<Seat, HandKind>>;
  lastBetBy: Seat | null;
  callers: readonly Seat[];
  talkStartedThisHand: boolean;
  shuffleLineThisHand: boolean;
  storyGapPassed: boolean;
  lastFillerMan: Man | null;
}

/** How a moment is played this time. Left empty, it is played as the data says. */
export interface Fire {
  /** For a `who` moment: the man whose line it is. */
  who?: Man;
  /** Only these entries may be chosen. */
  only?(e: Entry): boolean;
  /** Block E3: one or two of the lines, never all. */
  some?: boolean;
  /** The man does the act without a word. */
  silent?: boolean;
  /** Past the last written line nothing at all is given, not even the act. */
  noAct?: boolean;
  /** May this answering entry follow? */
  follow?(e: Entry): boolean;
  as?: "exchange" | "story" | "filler";
  /** Not dropped as stale before this hand is over. */
  keepUntilHand?: number;
  /** One of the rows that answer with a pool is drawn: "first" wins outright, then a story, then an exchange. */
  pool?: "first" | "story" | "exchange";
  /** Goes ahead of other waiting moments of its level. */
  ahead?: boolean;
  /**
   * An exchange on a buy (the lead's ruling B369): once it has started, its lines not yet said are dropped for the
   * night when a line of an answer that goes ahead, set off after it, starts in front of them, by the rule
   * kit/11-TALK.md, section 4, has for an exchange that is cut. A remark overtaken by what the player did is not
   * said afterwards.
   */
  givesWay?: boolean;
  /** An answer to a thing used or done with the hands (`use.*`, `hands.*`): the words on a buy give way to it. */
  overtakes?: boolean;
  /** The thing of the menu the event is of: `hairspray` for `buy.hairspray` and for `use.hairspray.fire.sal`. None for `buy.card`, `buy.short`, `buy.again`. */
  thing?: string;
  /** The event of script/shop_events.json that set the moment off. */
  event?: string;
  /** Done once the moment has been put in the queue. */
  then?(c: Ctx): void;
  /**
   * Asked on the tick the moment's first line would begin (the lead's ruling B1421, 4): false, and the moment is
   * dropped unsaid. A row's own test is asked when the thing happens; this one is asked when the words begin.
   */
  startIf?(view: TableView): boolean;
  /**
   * Asked of each line of the moment on the tick it would begin (the lead's ruling B1454, 5): false, and that line is
   * passed over unsaid; the moment goes on from its next line, and is dropped whole when none is left and none was
   * said. `keysIn`: the player's keys are past the line.
   */
  lineIf?(lineId: string, at: { keysIn: boolean }): boolean;
}

export interface TriggerRow {
  moment: string;
  /** The happenings that ask this row: the talk's own names, the events of script/shop_events.json, or the engine's own (talk.*). */
  on: string[];
  /** The test, in plain words. */
  words: string;
  /** The starting rule of kit/11-TALK.md, section 4, where the kit gives one. */
  rule?: string;
  /** For a moment set off by where the player's head, hands or things are: the measure, a starting number. */
  measure?: string;
  when?(c: Ctx): boolean | Fire;
}

const RULES = startingRules as Record<string, string>;
const row = (moment: string, on: string[], words: string, when?: TriggerRow["when"], measure?: string): TriggerRow => ({
  moment,
  on,
  words,
  ...(RULES[moment] ? { rule: RULES[moment] } : {}),
  ...(measure ? { measure } : {}),
  ...(when ? { when } : {}),
});

// ---- small helpers, each a plain question about the happening -------------------------------
const isMan = (s: Seat | undefined | null): s is Man => s === "Sal" || s === "Vince" || s === "Donnie";
const you = (c: Ctx) => c.h.who === "You";
const firstHandEver = (c: Ctx) => c.firstNight && c.hand === 1 && !c.h.keysHand;
const small = (c: Ctx) => (c.h.pot ?? 0) < c.game.smallPotUnder;
const won = (c: Ctx) => (c.h.winners ?? []).includes("You");
const oneWinner = (c: Ctx): Seat | null => ((c.h.winners ?? []).length === 1 && !c.h.tie ? (c.h.winners as Seat[])[0] : null);
const bluffing = (c: Ctx, seat: Seat) => c.view.bluffing(seat);
const winnerBluffing = (c: Ctx, w: Seat) => c.h.winnerBluffing ?? bluffing(c, w);

/** Block A6, the tells: the lines Donnie keeps to while bluffing, and the big lines Sal says only while bluffing. */
/**
 * The manager's calls M8 and M9 (kit/addenda/003-nudges-between-the-men.md): the two nudges between
 * the men. Every other call of level 1 is said every time (never back to back) even while its line
 * is locked out. These two are not: while the nudge's line is locked out the nudge is left out and
 * nothing is said in its place. The line the man is saying is not stopped: he says that entry to
 * its last word and then moves. They are told apart by these ids alone.
 */
export const NUDGES_BETWEEN_MEN: ReadonlySet<string> = new Set(["A4.m01", "A4.m02"]);
export const DONNIE_PLAIN = ["A6.08", "A6.23", "A6.39", "A6.54", "A6.76"];
export const SAL_BIG = ["A6.15", "A6.16", "A6.48"];
const tells = (c: Ctx) => (e: Entry) =>
  (e.speaker !== "Donnie" || !bluffing(c, "Donnie") || DONNIE_PLAIN.includes(e.id)) && (e.speaker !== "Sal" || !SAL_BIG.includes(e.id) || bluffing(c, "Sal"));

/** B7.m04 is said in place of Vince's own call of his move, while its line for what he saw is still unsaid. */
// An opening bet can also have reason saw_weak. It is still a bet, not a raise.
const vinceUsesWhatHeSaw = (c: Ctx) => c.h.who === "Vince" && (
  (c.h.saw === "strong" && c.h.move === "fold" && !c.said("B7.16")) ||
  (c.h.saw === "weak" && c.h.move === "raise" && !c.said("B7.17"))
);
const manMove = (c: Ctx, move: string) => isMan(c.h.who) && c.h.move === move && !vinceUsesWhatHeSaw(c);
const donnieLimitWhileBluffing = (c: Ctx) => c.h.who === "Donnie" && bluffing(c, "Donnie");
/** A man's call of his own move. Vince often only knocks or pushes the money (block A6). */
const call = (c: Ctx, canBeSilent: boolean): Fire => {
  const who = c.h.who as Man;
  if (who === "Vince" && canBeSilent && c.chance("vinceSilent")) return { who, silent: true };
  return { who, only: tells(c) };
};

const KIND_OF_HAND: HandKind[] = ["nothing", "pair", "two_pair", "three_of_a_kind", "straight", "flush", "full_house", "four_of_a_kind", "straight_flush"];
const calledWithNothing = (c: Ctx) => c.h.handKind === "nothing" && !!c.h.who && c.lastBetBy === c.h.who && c.callers.length > 0;

/** The man who lost most in the pot (kit/11-TALK.md, section 3, `who`): a man who did not win, by what he put in. */
const biggestLoser = (c: Ctx): Man | null => {
  let best: Man | null = null;
  for (const m of c.game.order as Seat[]) {
    if (!isMan(m) || (c.h.winners ?? []).includes(m)) continue;
    const put = c.h.putIn?.[m] ?? 0;
    if (put > 0 && (!best || put > (c.h.putIn?.[best] ?? 0))) best = m;
  }
  return best;
};
const salComplains = (c: Ctx) => (c.h.losers ?? []).includes("Sal") && !c.n.dealtClosed;
const allAnswersSaid = (c: Ctx) => c.said("A13.04") && c.said("A13.06") && c.said("A13.08");
const salBluffBet = (c: Ctx) => c.h.who === "Sal" && (c.h.move === "bet" || c.h.move === "raise") && bluffing(c, "Sal");
const leanMan = (c: Ctx): Man | null => c.h.man ?? (c.h.kind.endsWith(".vince") ? "Vince" : c.h.kind.endsWith(".donnie") ? "Donnie" : null);
const storyTeller = (c: Ctx) => (c.story && c.story.started ? c.story.teller : null);
const unsaid = (c: Ctx, momentId: string) => (MOMENT.get(momentId)?.entries ?? []).some((e) => !c.said(e.id));

const TRY = ["talk.try.shuffle", "talk.try.turn"];
const AMOUNT = (momentId: string) => Number(/\$(\d+)/.exec(MOMENT.get(momentId)?.when ?? "")?.[1] ?? -1);

// ---- parts A to E -----------------------------------------------------------------------------
/** The lines of B12.m01 that make sense only while the keys are still his to put in (B1454, 5): the lead-in, the offer, the answer to it. */
const B12_BEFORE_THE_STAKE: ReadonlySet<string> = new Set(["B12.04", "B12.05", "B12.06"]);

const TABLE: TriggerRow[] = [
  // The night starts.
  row("E1.m01", ["night.start"], "It is the first night on this device", (c) => c.firstNight),
  row("E3.m01", ["night.start"], "It is a later night, and the last one did not end with the player out of money. One or two of the three lines, drawn by the seeded generator", (c) => !c.firstNight && !c.lastNightBust && { some: true }),
  row("B12.m06", ["night.start"], "It is a later night, and the last one ended with the player out of money", (c) => !c.firstNight && c.lastNightBust),

  // A hand starts: the ante.
  row("E1.m02", ["hand.start"], "The first hand of the first night. Its last line, E1.23, is the ante call of that hand", firstHandEver),
  row("E2.m01", ["hand.start"], "The first hand of the first night, after the house rules", firstHandEver),
  row("A1.m01", ["hand.start"], "Every hand but the first hand of the first night and the hand played for the keys", (c) => !firstHandEver(c) && !c.h.keysHand),
  row("A1.m02", ["talk.ante_nudge"], "The first time of game.anteNudgeSeconds has passed since the turn to pay the ante came to the player, and he has not paid", (c) => c.h.count === 1),
  row("A1.m03", ["talk.ante_nudge"], "The second time of game.anteNudgeSeconds has passed since then, and the player has still not paid", (c) => c.h.count === 2),

  // The shuffle.
  row("A2.m01", ["shuffle.start"], "A draw of the seeded generator with talk.chances.shuffleLine. Not on the hand where line G5.15 is said in its place", (c) => !c.shuffleLineThisHand && c.chance("shuffleLine")),
  row("D3.m03", ["shuffle.start"], "A story of Donnie's has been paused since the hand before. It goes ahead of the story", (c) => !!c.story && c.story.started && c.story.teller === "Donnie" && c.story.paused && c.story.pausedHand < c.hand && { ahead: true, keepUntilHand: c.hand }),

  // The player's turn: Sal's prompt, and the first-night teaching lines said in its place.
  row("A3.m01", ["turn.start"], "It is the player's turn and it costs nothing to call. Not the first such turn of a first night, when E2.02 is said in its place", (c) => you(c) && c.h.toCall === 0 && !(c.firstNight && !c.said("E2.02"))),
  row("E2.m02", ["turn.start"], "First night: the player's first turn with no bet. Said in place of A3.m01", (c) => you(c) && c.h.toCall === 0 && c.firstNight && !c.said("E2.02")),
  ...MOMENTS.filter((m) => m.block === "A3" && m.id !== "A3.m01").map((m) =>
    row(m.id, ["turn.start"], `It is the player's turn and it costs $${AMOUNT(m.id)} to call${m.id === "A3.m02" ? ". Not the first such turn before the draw on a first night, when E2.03 is said in its place" : ""}`, (c) => {
      if (!you(c) || c.h.toCall !== AMOUNT(m.id)) return false;
      return !(m.id === "A3.m02" && c.firstNight && c.round === "before_draw" && !c.said("E2.03"));
    }),
  ),
  row("E2.m03", ["turn.start"], "First night: the first time it costs one stack to call before the draw. Said in place of A3.m02", (c) => you(c) && c.h.toCall === c.game.stackValue * c.game.betStacksBeforeDraw && c.firstNight && c.round === "before_draw" && !c.said("E2.03")),

  // A man who is slow because he is talking (block A4).
  row("A4.m01", ["talk.turn_waits"], "The game wants Donnie to move and he is saying a line of level 3 or 4. Left out while line A4.03 was last said less than talk.lockoutSeconds ago (the manager's calls M8 and M9, kit/addenda/003): nothing is said in its place, no silence stands for it, Donnie's line is not stopped, and he moves when that entry has ended; the exchange or story he is in is not dropped", (c) => c.h.man === "Donnie"),
  row("A4.m02", ["talk.turn_waits"], "The game wants Sal to move and he is saying a line of level 3 or 4. Sal's answer A4.09 follows once a night. Left out, with no answer, while line A4.07 was last said less than talk.lockoutSeconds ago (the manager's calls M8 and M9, kit/addenda/003): nothing is said in its place, no silence stands for it, Sal's line is not stopped, and he moves when that entry has ended; the exchange or story he is in is not dropped", (c) => c.h.man === "Sal"),
  row("A4.m03", ["talk.reply"], "Line A4.07 has just been chosen"),

  // The draw.
  row("A5.m01", ["draw.start", "draw.turn"], "The draw starts (A5.01), or the draw comes round to the player (A5.05). Not the player's first draw of a first night, when E2.04 is said in place of A5.05", (c) => c.h.kind === "draw.start" || (you(c) && !(c.firstNight && !c.said("E2.04")))),
  row("E2.m04", ["draw.turn"], "First night: the player's first draw. Said in place of A5.05", (c) => you(c) && c.firstNight && !c.said("E2.04")),
  row("A5.m02", ["draw.swap"], "Vince has swapped, or stands pat", (c) => c.h.who === "Vince"),
  row("A5.m03", ["draw.swap"], "Donnie has swapped, or stands pat", (c) => c.h.who === "Donnie"),
  row("A5.m04", ["draw.swap"], "Sal has swapped, or stands pat", (c) => c.h.who === "Sal"),
  row("A5.m05", ["draw.swap"], "The player has swapped, or stands pat", you),
  row("A5.m06", ["draw.too_many"], "The player slides over more cards than game.maxSwap"),
  row("A5.m07", ["round.start"], "The betting round after the draw starts. Not the first time on a first night with the player still in, when E2.05 is said in its place", (c) => c.h.round === "after_draw" && !(c.firstNight && c.h.playerIn !== false && !c.said("E2.05"))),
  row("E2.m05", ["round.start"], "First night: the first betting round after a draw with the player still in the hand. Said in place of A5.m07", (c) => c.h.round === "after_draw" && c.firstNight && c.h.playerIn !== false && !c.said("E2.05")),

  // The men's moves (block A6). The line is the mover's.
  row("A6.m01", ["move"], "A man checks", (c) => manMove(c, "check") && call(c, true)),
  row("A6.m02", ["move"], "A man bets", (c) => manMove(c, "bet") && call(c, true)),
  row("A6.m03", ["move"], "A man calls", (c) => manMove(c, "call") && call(c, true)),
  row("A6.m04", ["move"], "A man raises, and it is not the last raise the round allows; or Donnie makes the last raise while he is bluffing (he says A6.54)", (c) => manMove(c, "raise") && (!c.h.lastRaise || donnieLimitWhileBluffing(c)) && call(c, true)),
  row("A6.m05", ["move"], "A man makes the last raise the round allows (game.maxRaisesPerRound)", (c) => manMove(c, "raise") && !!c.h.lastRaise && !donnieLimitWhileBluffing(c) && call(c, true)),
  row("A6.m06", ["move"], "A man folds", (c) => manMove(c, "fold") && call(c, false)),
  row("B7.m04", ["move"], "Vince folds or raises because of the player's cards he saw this hand. Said in place of his own call of the move", (c) => vinceUsesWhatHeSaw(c)),
  row("E8.m03", ["move"], "Late in the night Sal bets or raises while bluffing. An even draw of the seeded generator gives this moment or leaves the hand to E8.m01; once one of the two has been said tonight, the other is the one", (c) => {
    if (c.phase !== "late" || !salBluffBet(c)) return false;
    const loud = !c.started("E8.m03");
    const whisper = !c.started("E8.m01");
    if (loud && (!whisper || c.coin())) return { keepUntilHand: c.hand, as: "exchange" };
    if (whisper) c.arm("sal_bluffed", c.hand);
    return false;
  }),

  // The player's moves (blocks B1, B4, B5, B10).
  row("B1.m01", ["move"], "The player knocks (checks)", (c) => you(c) && c.h.move === "check"),
  row("B1.m02", ["move"], "The player bets", (c) => you(c) && c.h.move === "bet"),
  row("B1.m03", ["move"], "The player calls", (c) => you(c) && c.h.move === "call"),
  row("B1.m04", ["move"], "The player raises", (c) => you(c) && c.h.move === "raise"),
  row("B1.m05", ["move"], "The player folds", (c) => you(c) && c.h.move === "fold"),
  row("B5.m01", ["move"], "The player pushed in more than the bet", (c) => you(c) && !!c.h.overBet),
  row("B5.m02", ["move"], "The player's raise is the last one the round allows", (c) => you(c) && c.h.move === "raise" && !!c.h.lastRaise),
  row("B5.m03", ["move", "player.all_in"], "The player goes all in by betting, calling, raising, paying the ante or spending in the hand",
    (c) => c.h.kind === "player.all_in" || (you(c) && !!c.h.allIn)),
  row("B5.m04", ["move"], "The player raises a bet or a raise that Sal made", (c) => you(c) && c.h.move === "raise" && c.h.raised === "Sal"),
  row("B4.m03", ["move"], "The player folds when he could have knocked for free", (c) => you(c) && c.h.move === "fold" && !!c.h.freeFold),
  row("B4.m01", ["move"], "The player's fold is his fifth in a row (game.triggers.foldsInARow)", (c) => you(c) && c.h.move === "fold" && c.n.foldsInARow === c.game.triggers.foldsInARow[0]),
  row("B4.m02", ["move"], "The player's fold is his eighth in a row (game.triggers.foldsInARow)", (c) => you(c) && c.h.move === "fold" && c.n.foldsInARow === c.game.triggers.foldsInARow[1]),
  row("B10.m01", ["move.out_of_turn"], "The player moves before it is his turn"),
  row("B6.m01", ["talk.turn_nudge"], "The first time of game.turnNudgeSeconds has passed in the player's turn and he has not moved", (c) => c.h.count === 1),
  row("B6.m02", ["talk.turn_nudge"], "The second time of game.turnNudgeSeconds has passed", (c) => c.h.count === 2),
  row("B6.m03", ["talk.turn_nudge"], "The third time of game.turnNudgeSeconds has passed", (c) => c.h.count === 3),

  // The showdown.
  row("A7.m01", ["showdown.start"], "Sal calls for the cards"),
  ...KIND_OF_HAND.map((kind, i) => row(`A8.m0${i + 1}`, ["hand.shown"], `The player shows his cards and they make this hand (${kind.replace(/_/g, " ")})`, (c) => you(c) && c.h.handKind === kind)),
  ...KIND_OF_HAND.slice(0, 8).map((kind, i) =>
    row(`A9.m0${i + 1}`, ["hand.shown"], `A man shows his cards and they make this hand (${i === 7 ? "four of a kind or better" : kind.replace(/_/g, " ")}). The line is his.${i === 0 ? " Not when A11.m03 is said in its place" : ""}`, (c) => {
      if (!isMan(c.h.who)) return false;
      const fits = i === 7 ? c.h.handKind === "four_of_a_kind" || c.h.handKind === "straight_flush" : c.h.handKind === kind;
      if (!fits) return false;
      if (i === 0 && c.h.who !== "Vince" && calledWithNothing(c) && unsaidBy(c, "A11.m03", c.h.who)) return false;
      return { who: c.h.who };
    }),
  ),
  row("A11.m03", ["hand.shown"], "Sal or Donnie made the last bet or raise, was called, and shows less than a pair. Said in place of his A9 line", (c) => isMan(c.h.who) && c.h.who !== "Vince" && calledWithNothing(c) && unsaidBy(c, "A11.m03", c.h.who) && { who: c.h.who }),
  row("B13.m02", ["hand.shown"], "The player made the last bet or raise, was called, and shows less than a pair", (c) => you(c) && calledWithNothing(c)),
  row("B13.m01", ["player.shows"], "Everyone folded to the player and he turns up less than a pair", (c) => c.h.handKind === "nothing"),

  // The pot ends. Sal names the winner; the men take it well or badly; the player's wins and losses are noticed.
  row("A7.m07", ["pot.end"], "The pot ends at the showdown on a close call (a tie on the high card, or a split pot). Said in place of Sal's call of the winner", (c) => !!c.h.tie),
  row("A7.m02", ["pot.end"], "Donnie alone wins the pot", (c) => oneWinner(c) === "Donnie"),
  row("A7.m03", ["pot.end"], "Vince alone wins the pot", (c) => oneWinner(c) === "Vince"),
  row("A7.m04", ["pot.end"], "The player alone wins the pot at the showdown", (c) => oneWinner(c) === "You" && c.h.by !== "fold"),
  row("A7.m06", ["pot.end"], "Everybody folded to the player", (c) => oneWinner(c) === "You" && c.h.by === "fold"),
  row("A11.m01", ["pot.end"], "Sal or Donnie wins because everybody folded, while he is bluffing, on a draw with talk.chances.sometimes. Said in place of his A10 line (and of Sal's A7 line)", (c) => {
    const w = oneWinner(c);
    c.n.showedBluff = 0;
    c.n.vinceKeeps = 0;
    if (!isMan(w) || w === "Vince" || c.h.by !== "fold" || !winnerBluffing(c, w) || !unsaidBy(c, "A11.m01", w) || !c.chance("sometimes")) return false;
    c.n.showedBluff = 1;
    return { who: w };
  }),
  row("A11.m02", ["pot.end"], "Vince wins because everybody folded, for the first time tonight. Said in place of his A10 line", (c) => {
    if (oneWinner(c) !== "Vince" || c.h.by !== "fold" || !!c.n.vinceWonNoCallHand || c.said("A11.05")) return false;
    c.n.vinceKeeps = 1;
    return true;
  }),
  row("A7.m05", ["pot.end"], "Sal alone wins the pot, and an even draw of the seeded generator gives his A7 line and not his A10 line", (c) => {
    if (oneWinner(c) !== "Sal") return false;
    c.n.salSaysA7 = !c.n.showedBluff && c.coin() ? 1 : 0;
    return c.n.salSaysA7 === 1;
  }),
  row("A10.m01", ["pot.end"], "A man alone wins a pot under game.smallPotUnder. The line is his. Not when A11.m01 or A11.m02 is said in its place, and not Sal's when he says his A7 line", (c) => winnerLine(c, true)),
  row("A10.m02", ["pot.end"], "A man alone wins a pot of game.smallPotUnder or more. The line is his. The same exceptions as A10.m01", (c) => winnerLine(c, false)),
  row("A10.m03", ["talk.reply"], "Line A10.22 has just been chosen"),
  row("A13.m03", ["pot.end"], "Sal was in to the end and lost, and each of the three answers of A13.m02 has been said tonight. Once a night; after it the joke is closed", (c) => salComplains(c) && allAnswersSaid(c) && !c.said("A13.08a")),
  row("A13.m01", ["pot.end"], "Sal was in to the end and lost, and the joke is not closed. Said in place of his A10 line", (c) => salComplains(c) && !allAnswersSaid(c)),
  row("A13.m02", ["talk.reply"], "Line A13.01 has just been chosen"),
  row("A10.m04", ["pot.end"], "A man lost a pot under game.smallPotUnder. The line is the biggest loser's, on a draw with talk.chances.sometimes. Not Sal's on a pot where he says A13.m01 or A13.m03", (c) => loserLine(c, true)),
  row("A10.m05", ["pot.end"], "A man lost a pot of game.smallPotUnder or more. The same rule as A10.m04", (c) => loserLine(c, false)),
  row("B2.m01", ["pot.end"], "The player wins a pot for the first time tonight", (c) => won(c) && c.n.playerWins === 1),
  row("B2.m04", ["pot.end"], "The player's win is his third in a row (game.triggers.winsInARow). Said in place of B2.m02 or B2.m03", (c) => won(c) && c.n.playerWins > 1 && c.n.winsInARow === c.game.triggers.winsInARow),
  row("B2.m02", ["pot.end"], "The player wins a pot under game.smallPotUnder. Not his first win of the night and not his third in a row", (c) => won(c) && c.n.playerWins > 1 && c.n.winsInARow !== c.game.triggers.winsInARow && small(c)),
  row("B2.m03", ["pot.end"], "The player wins a pot of game.smallPotUnder or more. Not his first win of the night and not his third in a row", (c) => won(c) && c.n.playerWins > 1 && c.n.winsInARow !== c.game.triggers.winsInARow && !small(c)),
  row("B3.m03", ["pot.end"], "The pot is the third in a row the player did not win (game.triggers.lossesInARow). Said in place of B3.m01 or B3.m02", (c) => !won(c) && c.n.lossesInARow === c.game.triggers.lossesInARow),
  row("B3.m01", ["pot.end"], "The player loses at the showdown a pot under game.smallPotUnder, and it is not his third loss in a row", (c) => lostShowdown(c) && small(c)),
  row("B3.m02", ["pot.end"], "The player loses at the showdown a pot of game.smallPotUnder or more, and it is not his third loss in a row", (c) => lostShowdown(c) && !small(c)),
  row("D3.m04", ["pot.pushed"], "The hand is over and a story is paused. It now waits for the next shuffle", (c) => !!c.story && c.story.started && c.story.paused),

  // More cash, the keys, leaving.
  row("A12.m01", ["top_up"], "A man pulls out more money. The line is his", (c) => isMan(c.h.who) && { who: c.h.who }),
  row("A12.m02", ["talk.reply"], "Line A12.09 has just been chosen. On the chance the data gives it"),
  // B1421 (4): "That's it? You're tapped?" is wrong by its own words with money in his hand: the moment is not begun
  // when the player's dollars are over 0 on the tick its first line would begin (the keys kept and a price given back).
  // B1427 (2): it belongs to the hand itself (kit/11-TALK.md, section 4): it goes ahead of the waiting moments of its
  // level (the words on buys), so that Sal's offer for the keys (B12.05) is said while the keys can still be put in.
  // It cuts no line that is being said.
  // B1454 (5): Sal does not offer what is already staked (kit/02-SUBJECT.md line 95). Once the keys are past the line,
  // B12.04 ("That's it? You're tapped?", the lead-in), B12.05 (the offer) and B12.06 (Donnie's answer to the offer) are
  // not begun; a line being said is not cut; the moment goes on from B12.07 ("What's he drive?") and B12.08.
  row("B12.m01", ["player.broke"], "The player cannot pay the ante. It goes ahead of the other waiting moments of its level. Not begun when his dollars are over 0 at its first tick. Once his keys are past the line it goes on from B12.07", () => ({
    ahead: true,
    startIf: (v) => !((v.playerDollars?.() ?? 0) > 0),
    lineIf: (lineId, at) => !(at.keysIn && B12_BEFORE_THE_STAKE.has(lineId)),
  })),
  row("B12.m02", ["keys.in"], "The player puts the keys past the line"),
  row("B12.m03", ["keys.won"], "The player wins the hand played for the keys"),
  row("B12.m04", ["keys.lost"], "The player loses the hand played for the keys"),
  // The offer and the answer have the same precedence. Let Donnie finish his
  // answer, then Sal closes the night before any waiting remarks on purchases.
  row("B12.m05", ["talk.keys_hold", "keys.kept"], "game.keysHoldSeconds have passed since Sal offered the hand for the keys, and the keys are not in. Once a night, ahead of waiting purchase remarks", (c) => c.times("B12.m05") === 0 && { ahead: true }),
  row("E9.m01", ["player.leaves"], "The player leaves with more money on the table than game.startMoney", (c) => (c.h.money ?? 0) > c.game.startMoney),
  row("E9.m02", ["player.leaves"], "The player leaves, from the help on his wrist"),

  // The player's cards are showing; he peeks; hands off the money (blocks B7 to B11).
  row("B7.m01", ["cards.seen"], "Only Vince saw the player's cards", (c) => seenBy(c, "Vince")),
  row("B7.m02", ["cards.seen"], "Only Donnie saw the player's cards", (c) => seenBy(c, "Donnie")),
  row("B7.m03", ["cards.seen"], "Sal saw the player's cards, or two men or more did", (c) => (c.h.seenBy ?? []).length > 0 && !seenBy(c, "Vince") && !seenBy(c, "Donnie")),
  row("B8.m01", ["lean.cards", "hands.grab.cards.vince"], "The player leans toward Vince's cards, or takes hold of them", (c) => leanMan(c) === "Vince", MEASURES.leanTowardCards),
  row("B8.m02", ["lean.cards", "hands.grab.cards.donnie"], "The player leans toward Donnie's cards, or takes hold of them", (c) => leanMan(c) === "Donnie", MEASURES.leanTowardCards),
  row("B8.m03", ["lean.cards", "hands.grab.cards.vince", "hands.grab.cards.donnie"], "The first and the second time tonight the player leans toward a neighbour's cards. It follows the neighbour's line", (c) => !!leanMan(c) && c.n.leans <= 2, MEASURES.leanTowardCards),
  row("B9.m01", ["money.take.pot"], "The player takes money out of the pot: the first, second and third time tonight"),
  row("B9.m02", ["hands.grab.money.vince"], "The player takes hold of money in Vince's pile"),
  row("B9.m03", ["hands.grab.money.sal"], "The player takes hold of money in Sal's pile"),
  row("B9.m04", ["hands.grab.money.donnie"], "The player takes hold of money in Donnie's pile"),
  row("B11.m01", ["ranking_card.pickup"], "The player picks up the hand-ranking card"),
  row("B11.m02", ["watch.help"], "The player opens the help on his wrist"),

  // Fooling around (part C).
  row("C1.m01", ["sip"], "The player's first sip of whiskey tonight", (c) => c.n.sips === 1),
  row("C1.m02", ["sip"], "The sip is the fourth within a minute (game.triggers.sipsInAMinute)", (c) => c.n.sipsInAMinute === c.game.triggers.sipsInAMinute),
  row("C1.m03", ["drink.bottle"], "The player drinks straight from the bottle"),
  row("C2.m01", ["pour.own"], "The player pours his own"),
  row("C2.m02", ["pour.overfill"], "The player overfills a glass"),
  row("C2.m03", ["pour.for"], "The player pours for Sal", (c) => c.h.man === "Sal"),
  row("C2.m04", ["pour.for"], "The player pours for Vince", (c) => c.h.man === "Vince"),
  row("C2.m05", ["pour.for"], "The player pours for Donnie", (c) => c.h.man === "Donnie"),
  row("C3.m01", ["glass.up"], "The player holds his glass up toward Vince", (c) => c.h.man === "Vince", MEASURES.glassToward),
  row("C3.m02", ["glass.up"], "The player holds his glass up over the middle of the table", (c) => !c.h.man, MEASURES.glassMiddle),
  row("C4.m01", ["beer.take"], "The player takes a beer from the case"),
  row("C4.m02", ["beer.struggle"], "The player struggles with the cap", undefined, MEASURES.capStruggle),
  row("C4.m03", ["beer.pop"], "The cap pops"),
  row("C5.m01", ["glass.over"], "The player's own glass is knocked over", you),
  row("C5.m02", ["glass.over"], "Sal's glass is knocked over", (c) => c.h.who === "Sal"),
  row("C5.m03", ["glass.over"], "Vince's glass is knocked over", (c) => c.h.who === "Vince"),
  row("C5.m04", ["glass.over"], "Donnie's glass is knocked over", (c) => c.h.who === "Donnie"),
  row("C6.m01", ["peanut.eat"], "The player eats a peanut"),
  row("C6.m02", ["hands.peanut.sal"], "A peanut the player threw hits Sal"),
  row("C6.m03", ["hands.peanut.vince"], "A peanut the player threw hits Vince: the first, second and third time tonight"),
  row("C6.m04", ["hands.peanut.donnie"], "A peanut the player threw hits Donnie"),
  row("C6.m05", ["peanut.in_glass"], "A peanut lands in Sal's glass"),
  row("C7.m01", ["dice.roll"], "The player rolls the dice"),
  row("C7.m02", ["dice.seven"], "The dice show a seven"),
  row("C7.m03", ["dice.off_table"], "A die leaves the table"),
  row("C8.m01", ["lamp.out"], "The lamp goes out for the first time tonight", (c) => c.n.lampOuts === 1),
  row("C8.m02", ["lamp.on"], "The light comes back after the lamp went out for the first time", (c) => c.n.lampOuts === 1),
  row("C8.m03", ["lamp.out"], "The lamp goes out for the second time tonight", (c) => c.n.lampOuts === 2),
  row("C9.m01", ["lighter.flick"], "The player flicks the lighter", undefined, MEASURES.lighterFlick),
  row("C9.m02", ["use.lighter.flame.sal"], "The player holds the lighter's flame out to Sal's cigar", undefined, MEASURES.lighterToward),
  row("C9.m03", ["use.lighter.flame.vince"], "The player holds the lighter's flame toward Vince", undefined, MEASURES.lighterToward),
  row("C10.m01", ["hands.cash.sal"], "Money the player threw reaches Sal"),
  row("C10.m02", ["hands.cash.vince"], "Money the player threw reaches Vince"),
  row("C10.m03", ["hands.cards.sal", "hands.cards.vince", "hands.cards.donnie"], "Cards the player threw hit a man, and the throw is not a fold"),
  row("C10.m04", ["cards.floor"], "A card of the player's lands on the floor"),
  row("C11.m01", ["talk.stare"], "The player has stared at Sal for game.stareSeconds: the first and the second time tonight", (c) => c.h.man === "Sal"),
  row("C11.m02", ["talk.stare"], "The player has stared at Vince for game.stareSeconds: the first and the second time tonight", (c) => c.h.man === "Vince"),
  row("C11.m03", ["talk.stare"], "The player has stared at Donnie for game.stareSeconds: the first time tonight", (c) => c.h.man === "Donnie"),
  row("C11.m04", ["talk.stare.hand"], "The player has stared at Donnie for game.stareDuringHandSeconds during a hand, with Donnie still in it", (c) => c.h.man === "Donnie" && c.inHand && c.view.stillIn("Donnie")),
  row("C12.m01", ["lean.back"], "The player leans back from the table", undefined, MEASURES.leanBack),
  row("C12.m02", ["look.pink_light"], "The player looks at the pink light behind the beads", undefined, MEASURES.pinkLight),
  row("C14.m01", ["hands.head.sal"], "The player's hand pats or rubs Sal's bald head", undefined, MEASURES.touchHead),
  row("C14.m02", ["hands.jacket.vince"], "The player's hand closes on Vince's jacket or rests on it", undefined, MEASURES.touchJacket),
  row("C15.m01", ["cigar.light"], "The player lights a cigar"),

  // Among themselves (part D). One exchange or story a hand, tried at the shuffle and at the player's turn.
  row("E8.m04", ["talk.try.shuffle"], "Late in the night, at the shuffle after a hand that Vince won without a call. It goes before any exchange or story", (c) => c.phase === "late" && c.n.vinceWonNoCallHand === c.hand - 1 && !c.started("E8.m04") && { pool: "first", as: "exchange" }),
  row("E4.m01", ["talk.try.shuffle"], "The first shuffle in the middle phase at which the table is calm and nothing has started in this hand. It goes before any exchange or story", (c) => c.phase === "middle" && !c.started("E4.m01") && { pool: "first", as: "exchange" }),
  row("E4.m02", ["talk.try.shuffle"], "A shuffle in the late phase at which the table is calm and nothing has started in this hand: one entry a hand, E4.07 on one and E4.08 with E4.09 on a later one", (c) => c.phase === "late" && (!c.said("E4.07") || !c.said("E4.08")) && { pool: "first", as: "exchange", noAct: true }),
  ...MOMENTS.filter((m) => m.block === "D2").map((m) =>
    row(m.id, TRY, "Tried in place of an exchange once the gap of talk.storyEveryHands has passed since the last story started (or since the night started). Not told twice in a night. Stories heard on an earlier night are drawn last", (c) => c.storyGapPassed && !c.started(m.id) && !c.story && { pool: "story", as: "story" }),
  ),
  // D1.m15 is said, not drawn (kit/addenda/014, the manager's call M69): it has left the draw of block D1.
  row(SIREN_MOMENT, ["talk.siren"], "A siren starts to pass outside in the middle of the night, and the exchange has not been said tonight. Said, not drawn: it is that hand's one exchange. Its first line lands its own wait after the siren's fall (TUNING.sirenFallSeconds). Not started when the siren's sound ends, it is dropped and stays unsaid for the night's next siren", (c) => c.phase === "middle" && !c.started(SIREN_MOMENT) && { as: "exchange" }),
  ...MOMENTS.filter((m) => m.block === "D1" && m.id !== SIREN_MOMENT).map((m) =>
    row(m.id, TRY, "Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last", (c) => !c.started(m.id) && !c.story && { pool: "exchange", as: "exchange" }),
  ),
  row("D3.m01", ["talk.story.resume"], "A paused story goes on at a calm table. The teller says his line the first time tonight"),
  row("D3.m02", ["talk.story.resume"], "A paused story of Donnie's goes on, on a draw with talk.chances.sometimes, once a night. Said in place of D3.01"),
  row("D3.m05", ["talk.look_away"], "During a story the teller has been out of the player's view for game.stareSeconds. The teller is Sal or Donnie. It goes ahead of the story's next entry", (c) => c.h.man !== "Vince" && !!c.h.man && storyTeller(c) === c.h.man && { who: c.h.man, ahead: true }),
  row("D3.m06", ["talk.calm"], "The last entry of a story of Donnie's has been said: at the next calm table, in the same hand or the next", (c) => c.armed("donnie_story_done") && !c.started("D3.m06") && { then: (x) => x.disarm("donnie_story_done") }),
  row("D4.m01", ["talk.calm"], "A line that names Lou or the last guy has been said: at the next calm table, in the same hand or the next", (c) => c.armed("lou") && !c.started("D4.m01") && { then: (x) => x.disarm("lou") }),
  row("D5.m01", ["talk.quiet"], "No line has been said for talk.fillerAfterSeconds and the table is calm. Not from the man who said the last filler line. The answers D5.05a and D5.08a follow on a draw with talk.chances.sometimes", (c) => unsaid(c, "D5.m01") && { as: "filler", noAct: true, only: (e) => e.speaker !== c.lastFillerMan, follow: () => c.chance("sometimes") }),

  // The shape of the night (part E).
  row("E5.m01", ["bottle.pickup"], "The player picks up the whiskey bottle after he overfilled a glass or knocked one over earlier tonight", (c) => !!c.n.spilledAt && c.h.tick >= c.n.spilledAt && !c.started("E5.m01")),
  row("E5.m02", ["lamp.reach"], "The player's hand comes near the lamp's chain after he put the lamp out earlier tonight", (c) => c.n.lampOuts >= 1 && !c.started("E5.m02"), MEASURES.chainReach),
  row("E5.m03", ["talk.calm"], "Vince laughed earlier tonight (line C6.21 was said): at a calm table in a later hand", (c) => !!c.n.vinceLaughedHand && c.hand > c.n.vinceLaughedHand && !c.started("E5.m03") && { as: "exchange" }),
  row("E8.m01", ["talk.calm"], "Late in the night Sal has bet or raised while bluffing: at the next calm table in that hand, in a hand where E8.m03 is not said", (c) => c.phase === "late" && c.inHand && c.armed("sal_bluffed") && !c.started("E8.m01") && { as: "exchange", then: (x) => x.disarm("sal_bluffed") }),
  row("E8.m02", ["talk.calm"], "Late in the night Vince holds a strong hand and is still in: at the next calm table in that hand", (c) => c.phase === "late" && c.inHand && !c.started("E8.m02") && c.view.strength("Vince") === "strong" && c.view.stillIn("Vince") && { as: "exchange" }),
];

function unsaidBy(c: Ctx, momentId: string, man: Man): boolean {
  return (MOMENT.get(momentId)?.entries ?? []).some((e) => e.speaker === man && !c.said(e.id));
}
function seenBy(c: Ctx, man: Man): boolean {
  const by = c.h.seenBy ?? [];
  return by.length === 1 && by[0] === man;
}
function lostShowdown(c: Ctx): boolean {
  return !won(c) && (c.h.losers ?? []).includes("You") && c.h.by !== "fold" && c.n.lossesInARow !== c.game.triggers.lossesInARow;
}
function winnerLine(c: Ctx, wantSmall: boolean): boolean | Fire {
  const w = oneWinner(c);
  if (!isMan(w) || small(c) !== wantSmall) return false;
  if (c.n.showedBluff === 1) return false; // A11.m01 is said in its place
  if (w === "Vince" && c.n.vinceKeeps === 1) return false; // A11.m02 is said in its place
  if (w === "Sal" && c.n.salSaysA7 === 1) return false;
  return { who: w };
}
function loserLine(c: Ctx, wantSmall: boolean): boolean | Fire {
  if (small(c) !== wantSmall) return false;
  const who = biggestLoser(c);
  if (!who) return false;
  if (who === "Sal" && salComplains(c)) return false;
  return c.chance("sometimes") && { who };
}

// ---- parts G and H: each moment is set off by the event, or the events, that name it ----------
const shopRows = (): TriggerRow[] => {
  const older = new Set(TABLE.map((r) => r.moment));
  const events = new Map<string, string[]>();
  for (const e of SHOP_EVENTS) if (e.moment && !older.has(e.moment)) events.set(e.moment, [...(events.get(e.moment) ?? []), e.event]);
  return [...events].map(([moment, on]) => {
    const whens = SHOP_EVENTS.filter((e) => on.includes(e.event)).map((e) => e.when);
    const words = [...new Set(whens)].join("; or: ");
    // Addendum 001 §6: tonic can grow Sal's hair while another voice has
    // the floor. Drop only the unsaid remark, never a reply already begun.
    if (moment === "G4.m03" || moment === "G5.m01")
      return row(moment, on, words, () => ({ startIf: (view) => view.salBald() }));
    if (moment === "G3.m03")
      // Line G3.04 answers line G3.01 and is never said before it (addendum 001, section 4).
      return row(moment, on, `${words}. On a night when line G3.01 has not been said he catches it without a word`, (c) => (c.said("G3.01") ? true : { silent: true }));
    if (moment === "G3.m04") return row(moment, on, words, (c) => !c.h.vinceDartMiss);
    return row(moment, on, words);
  });
};

// ---- an answer to a use goes ahead, and the words on a buy give way (the lead's ruling B369, Dec 4, 2026) ----
/** The player used a thing or did a thing with his hands: an event `use.*` or `hands.*` of script/shop_events.json. */
export const answersAUse = (kind: string): boolean => kind.startsWith("use.") || kind.startsWith("hands.");
/** The player bought a thing, or took up the card: an event `buy.*` of script/shop_events.json. */
export const isABuy = (kind: string): boolean => kind.startsWith("buy.");
/** A man has had enough: an event `temper.*` of script/shop_events.json, raised by the event before it. */
export const isATemper = (kind: string): boolean => kind.startsWith("temper.");
/** The press of Buy with too little money: it answers a press, as an answer to a use does. */
export const BUY_SHORT = "buy.short";
/** The events `buy.*` that name no thing of the menu. */
const BUYS_OF_NO_THING: readonly string[] = ["buy.card", BUY_SHORT, "buy.again"];
/** The thing of the menu an event is of: `hairspray` for `buy.hairspray` and `use.hairspray.fire.sal`; null where it names none. */
export const thingOf = (kind: string): string | null =>
  (kind.startsWith("use.") || (isABuy(kind) && !BUYS_OF_NO_THING.includes(kind))) ? (kind.split(".")[1] ?? null) : null;
/** How a moment set off by an event of the shop stands among the waiting moments (the lead's rulings B369 and B394). */
export const shopsOrderOf = (kind: string): Fire | null => {
  const thing = thingOf(kind);
  const named = { event: kind, ...(thing ? { thing } : {}) };
  if (answersAUse(kind)) return { ahead: true, overtakes: true, ...named };
  if (kind === BUY_SHORT || isATemper(kind)) return { ahead: true, ...named };
  if (isABuy(kind)) return { givesWay: true, ...named };
  return null;
};
/**
 * The answer to a use goes ahead of the other waiting moments of its level, so it starts as the line being said
 * ends and not after every older remark. The words on a buy give way to it: what is unsaid of a remark that has
 * started is dropped, and a remark that has not started is dropped only when the use is of the very thing bought.
 * The answer to a press of Buy with too little money, and the answer of a man who has had enough, go ahead too and
 * drop nothing; the second is set off after the answer to the event that raised it and keeps that order. All go by
 * the happening that set the row off, so a row that a happening of the table also sets off (a lean toward a man's
 * cards) is played for that happening exactly as before. No line that is being said is stopped by this, and a line
 * of level 1 still goes first: that is the engine's order, and it is not changed.
 */
const inTheShopsOrder = (r: TriggerRow): TriggerRow => {
  const uses = r.on.filter(answersAUse).length;
  const others = r.on.filter((k) => k === BUY_SHORT || isATemper(k)).length;
  const buys = r.on.filter((k) => isABuy(k) && k !== BUY_SHORT);
  if (!uses && !others && !buys.length) return r;
  const said = uses
    ? `. Set off by ${uses === r.on.length ? "this" : "a thing used or done with the hands"}, it goes ahead of the other waiting moments of its level`
    : others
      ? `. It is said before the other moments of its level that are waiting${r.on.some(isATemper) ? ", after the answer to what raised it" : ""}, and drops nothing`
      : `${(MOMENT.get(r.moment)?.entries.length ?? 0) > 1 ? ". What is not yet said of it when an answer to a use starts ahead of it is dropped for the night" : ""}${buys.some((k) => thingOf(k)) ? ". If the thing is used before these words have started, they are not said that night" : ""}`;
  const when: TriggerRow["when"] = (c) => {
    const fired = r.when ? r.when(c) : true;
    if (!fired) return fired;
    const how = shopsOrderOf(c.h.kind);
    return how ? { ...(fired === true ? {} : fired), ...how } : fired;
  };
  return { ...r, words: `${r.words}${said}`, when };
};

export const ROWS: readonly TriggerRow[] = [...TABLE, ...shopRows()].map(inTheShopsOrder);

export const ROWS_BY_KIND: ReadonlyMap<string, TriggerRow[]> = (() => {
  const map = new Map<string, TriggerRow[]>();
  for (const r of ROWS) for (const kind of r.on) map.set(kind, [...(map.get(kind) ?? []), r]);
  return map;
})();

/** Block D3: the line each teller says the first time he goes back to a story. */
export const RESUME_LINE: Record<Man, string> = { Donnie: "D3.01", Sal: "D3.04", Vince: "D3.07" };
/** The lines that name Lou or the last guy (starting rule of D4.m01). */
export const LOU_LINES: readonly string[] = ["D1.19", "D1.20", "B9.05", "B9.06", "C14.03", "C14.04", "E1.20", "E1.21"];

/** The engine's own happenings, in plain words, for the trigger list. */
export const OWN_KINDS: Record<string, string> = {
  "talk.ante_nudge": "the game's nudge_due for the ante (ante.nudge): game.anteNudgeSeconds after the turn to pay came to the player, while the ante is unpaid. Told nothing of the game's nudges, the engine's own timer, counted from the end of the ante call",
  "talk.turn_nudge": "the game's nudge_due (turn.nudge): game.turnNudgeSeconds into a betting, draw or show wait still open after the player's moves. Without game nudges, the talk times betting turns itself",
  "talk.keys_hold": "the engine's own timer: game.keysHoldSeconds after Sal's offer, while the keys are not in",
  "talk.stare": "the engine's own timer: game.stareSeconds after the player started to stare at the man",
  "talk.stare.hand": "the engine's own timer: game.stareDuringHandSeconds after the player started to stare at Donnie",
  "talk.look_away": "the engine's own timer: game.stareSeconds after the teller left the player's view",
  "talk.turn_waits": "the game asks whether a man may move, and he is saying a line of level 3 or 4",
  "talk.calm": "the table is calm and nothing is waiting",
  "talk.try.shuffle": "the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done",
  "talk.try.turn": "the table is calm during a turn of the player's",
  "talk.quiet": "the table is calm and no line has been said for talk.fillerAfterSeconds",
  "talk.siren": "a siren that was due starts to pass: the table is calm and no exchange or story has started in this hand",
  "talk.reply": "a line of another moment that this moment answers has been chosen",
  "talk.story.resume": "a paused story goes on",
};
