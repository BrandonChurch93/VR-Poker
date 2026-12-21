// What the talk needs to be told (kit/11-TALK.md, section 3): the happenings of a night, and a few
// facts it may ask for at any tick. This is the talk's own small interface. The game's contract,
// src/game/events.ts, is turned into it by the thin adapter in src/talk/adapter.ts.
// Every time is a tick of the game's clock (clock.tickHz in the config). Nothing here reads a wall clock.

export type Man = "Sal" | "Vince" | "Donnie";
export type Seat = Man | "You";
export const MEN: readonly Man[] = ["Sal", "Vince", "Donnie"];

export type HandKind =
  | "nothing"
  | "pair"
  | "two_pair"
  | "three_of_a_kind"
  | "straight"
  | "flush"
  | "full_house"
  | "four_of_a_kind"
  | "straight_flush";

/** kit/02-SUBJECT.md, How the men play: strong is two pair or better, weak is less than a pair. */
export type Strength = "strong" | "pair" | "weak";
export type MoveKind = "check" | "bet" | "call" | "raise" | "fold";

/** The happenings of the poker and of the room that the talk's own names cover. */
export const TABLE_KINDS = [
  "night.start", // nightNumber (1 is the first night on this device), lastNightBust
  "night.end",
  "hand.start", // hand (1 is the first of the night). The ante is now due from the player
  "ante.paid", // the player paid
  "ante.man", // who: a man paid his ante (told where hand.start said menFirst)
  "ante.nudge", // count: the game's own wait on the player's ante came due (told where hand.start said nudgesTold)
  "shuffle.start", // Sal starts to shuffle
  "deal.done",
  "round.start", // round: "before_draw" or "after_draw"; playerIn
  "turn.start", // who; toCall in dollars (0: no bet yet); firstFacingBet for the player
  "turn.nudge", // waitingFor, count: the game is still waiting on the player's bet, draw or show
  "move", // who, move, and the flags below
  "player.all_in", // first all-in tonight by ante or spending; wagers are covered by move
  "move.out_of_turn", // the player moved before his turn
  "draw.start",
  "draw.turn", // who
  "draw.swap", // who, count (0 to 3)
  "draw.too_many", // the player slid over more than game.maxSwap
  "showdown.start", // Sal calls for the cards
  "hand.shown", // who, hand
  "pot.end", // winners, pot, by, putIn, losers, tie, lastBetBy, called, calledBy
  "pot.pushed", // the pot has been pushed to the winner: the showdown is over
  "player.shows", // after everybody folded to him the player turns his cards up: hand
  "top_up", // who: a man pulls out more money
  "player.broke", // the player cannot pay the ante
  "keys.offer", // Sal has offered the last hand for the keys; the hold starts
  "keys.kept", // the game's own word that the hold is over and the keys were kept (the talk also times it itself)
  "keys.in", // the player put the keys past the line
  "keys.won",
  "keys.lost",
  "player.leaves", // money: dollars he has on the table
  "cards.seen", // seenBy: the men whose eyes the faces of the player's cards were turned to for more than game.cardsSeenSeconds
  "lean.cards", // man (Vince or Donnie): the player leans toward that neighbour's cards
  "money.take.pot", // the player takes money out of the pot
  "ranking_card.pickup",
  "watch.help",
  "sip", // the player sips his whiskey
  "drink.bottle", // straight from the bottle
  "pour.own",
  "pour.overfill",
  "pour.for", // man
  "glass.up", // man (toward that man), or no man: held up over the middle of the table
  "beer.take",
  "beer.struggle",
  "beer.pop",
  "glass.over", // who: whose glass went over
  "peanut.eat",
  "peanut.in_glass", // a peanut lands in Sal's glass
  "dice.roll",
  "dice.seven",
  "dice.off_table",
  "lamp.out",
  "lamp.on",
  "lamp.reach", // the player's hand comes near the chain
  "bottle.pickup", // the player picks up the whiskey bottle
  "lighter.flick",
  "cards.floor", // a card of the player's lands on the floor
  "stare.start", // man: the player starts to stare at him
  "stare.end", // man
  "lean.back",
  "look.pink_light",
  "look.pink_light.end",
  "cigar.light",
  "teller.out_of_view", // man: the player has turned so that this man is out of his view
  "teller.in_view", // man
  "siren.pass", // a siren outside (sound street.siren_pass) is due: the talk starts it at the first calm table (kit/addenda/014)
] as const;
export type TableKind = (typeof TABLE_KINDS)[number];

/** Every other happening is an event of script/shop_events.json, under the file's own name. */
export type ShopKind = `${"buy" | "use" | "hands" | "temper"}.${string}`;

export interface Happening {
  tick: number;
  /**
   * The tick the thing happened on, where the talk hears of it later than that: an event of the shop reaches the
   * talk through the game, on the tick after the use, and the game's `thing_done` carries the use's tick. The
   * wait before a moment's first line is counted from it (the lead's rulings B421, point 2, and B429, point 2),
   * and `Said.setOffTick` names it. Left out, the thing happened on `tick`.
   */
  happenedTick?: number;
  /** Only inside the talk: preserve the cause but do not plan a return for a bounce. */
  vinceDartMiss?: true;
  answerTo?: { readonly event: string; readonly tick: number };
  kind: TableKind | ShopKind;
  who?: Seat;
  man?: Man;
  nightNumber?: number;
  lastNightBust?: boolean;
  hand?: number;
  /** hand.start: this is the one hand played for the keys. No ante is called. */
  keysHand?: boolean;
  /** hand.start: the game waits on the player's ante only when every man has paid his own; each is told as ante.man. */
  menFirst?: boolean;
  /**
   * hand.start: the game reports each reminder as ante.nudge or turn.nudge after trying the
   * player's moves for that tick. The talk then arms no timer of its own for these waits.
   */
  nudgesTold?: boolean;
  waitingFor?: "turn" | "draw" | "show";
  round?: "before_draw" | "after_draw";
  /** round.start after the draw: the player is still in the hand. */
  playerIn?: boolean;
  /** Dollars it costs to call. */
  toCall?: number;
  /** turn.start of the player: his first turn facing a bet in this betting round. */
  firstFacingBet?: boolean;
  move?: MoveKind;
  /** move: this raise is the last one the round allows (game.maxRaisesPerRound). */
  lastRaise?: boolean;
  /** move: it leaves the player all in. */
  allIn?: boolean;
  /** move: whose bet or raise this raise raised. */
  raised?: Seat;
  /** move: a fold when he could have knocked for free. */
  freeFold?: boolean;
  /** move: the player pushed in more than the bet. */
  overBet?: boolean;
  /** move of Vince's after he saw the player's cards: why he made it. */
  saw?: "strong" | "weak";
  count?: number;
  handKind?: HandKind;
  winners?: Seat[];
  /** pot.end: the pot in dollars. */
  pot?: number;
  by?: "showdown" | "fold";
  /** pot.end: dollars each seat put in. */
  putIn?: Partial<Record<Seat, number>>;
  /** pot.end: the seats that were in to the end and lost. */
  losers?: Seat[];
  tie?: "high_card" | "exact" | null;
  /** pot.end: who made the last bet or raise, and whether it was called, and by whom. */
  lastBetBy?: Seat | null;
  called?: boolean;
  calledBy?: Seat[];
  /** pot.end: the one winner was bluffing when the others folded. Left out, the table's facts are asked. */
  winnerBluffing?: boolean;
  /** cards.seen: the men who saw the player's cards. */
  seenBy?: Man[];
  /** player.leaves: dollars on the table. */
  money?: number;
}

/** The facts the talk reads from the table. All are read-only and may be asked at any tick. */
export interface TableView {
  /** Strong, pair or weak, for a man's cards or the player's; null when he holds none. */
  strength(seat: Seat): Strength | null;
  /** He bet or raised with less than a pair and has not made a pair since (kit/02, How the men play). */
  bluffing(seat: Seat): boolean;
  /** The kind of his five cards right now; null when he holds none. */
  handKind(seat: Seat): HandKind | null;
  stillIn(seat: Seat): boolean;
  /** Sal is bald on top: the tonic has not grown his new hair tonight. */
  salBald(): boolean;
  /** Donnie's mustache is whole. */
  donnieMustacheWhole(): boolean;
  /** The player's dollars on the table right now (B1421, 4); null or left out where the table is not known. */
  playerDollars?(): number | null;
}

/** A table with nothing known: nobody holds cards. The hair facts are true until Phase 6 (addendum 001, section 3). */
export const blankView: TableView = {
  strength: () => null,
  bluffing: () => false,
  handKind: () => null,
  stillIn: () => true,
  salBald: () => true,
  donnieMustacheWhole: () => true,
};

/** What is kept between nights on one device (kit/11-TALK.md, section 5). */
export interface TalkMemory {
  nightsPlayed: number;
  lastNightBust: boolean;
  /** Ids of the stories and exchanges heard on an earlier night. */
  heard: string[];
}
export const firstNightMemory = (): TalkMemory => ({ nightsPlayed: 0, lastNightBust: false, heard: [] });

/** Reads a saved memory. Missing or broken storage is a first night and never stops a visitor. */
export const readMemory = (saved: string | null | undefined): TalkMemory => {
  try {
    const v = JSON.parse(saved ?? "") as Partial<TalkMemory> & { version?: number };
    if (v.version !== 1 || !Number.isInteger(v.nightsPlayed) || (v.nightsPlayed as number) < 0) return firstNightMemory();
    if (typeof v.lastNightBust !== "boolean" || !Array.isArray(v.heard) || v.heard.some((id) => typeof id !== "string")) return firstNightMemory();
    return { nightsPlayed: v.nightsPlayed as number, lastNightBust: v.lastNightBust, heard: [...v.heard] };
  } catch {
    return firstNightMemory();
  }
};
export const writeMemory = (m: TalkMemory): string => JSON.stringify({ version: 1, ...m });

/** One thing the talk answers with. A line, a wordless sound or a cue starts at `tick`. */
export interface Said {
  /** "act": the man does the act of the line without a word. "stop": a line being said is cut off. */
  what: "line" | "sound" | "cue" | "act" | "stop";
  /** The row of script/lines.json. For "act", the row whose act is done, or null for a look alone. */
  lineId: string | null;
  speaker: Man;
  /** The tick it starts on (for "stop": the tick the line and its caption end on). */
  tick: number;
  /** The tick it ends on if nothing stops it. */
  endTick: number;
  moment: string;
  level: number;
  /** Why, in plain words. */
  reason: string;
  /** The happening or the engine's own start that caused it. Lines of one cause share the number. */
  cause: number;
  /** The tick on which it was set off: the tick the thing happened on (Happening.happenedTick where told, else the tick the talk was told). It may have waited since, for its turn or for a calm table. */
  setOffTick: number;
  /** How it lands: "starts it", "cuts in", "under the line", or a wait. */
  lands: string;
  /** What the man does with it (the row's act and Detail), for the picture. */
  act: string;
  /** True on a line asked for by the address or the review menu: it is outside the game's own rules and changes no memory. */
  asked?: boolean;
  /** True on a line called while its sound was not loaded: it is said silent with its caption, for its silent length. */
  notLoaded?: boolean;
  /**
   * On an entry of a story only (the lead's B1966, point 3, and B2047, point 5): the names of the story's conditions
   * that were not true on the tick this entry began, read once more apart from the reading that let it begin.
   * Left out when all are true. The checker (check.ts) names every entry that carries it.
   */
  needsUntrue?: string[];
  /**
   * On a "stop" only, and only where the line is cut at the end of the word being said (the engine's cut for a
   * line of a higher level): true. Left out on every other row, so every other row is written as before. The sound
   * reads it to end a voice that runs behind the night at the word's end in its own file. Kept in no saved state.
   */
  atWord?: true;
}
