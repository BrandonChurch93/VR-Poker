// THE MEN'S WORDLESS REACTIONS (the lead's B8052 and B8067, Dec 15, 2026).
//
// Script, Part F, F1: "Each sound is recorded a few times and used all night: a laugh under someone else's
// story, a groan at a bad card, a breath before a big bet." Fourteen rows of F1 that ship a voice file and a
// face file were said by nothing: no moment, no cue's sound and no row of the laugh pool names them. Here each
// is keyed to one happening of the game (ROWS, below), and a man makes his sound in a quiet gap after it
// (F1.27 alone under a line: see UNDER A STORY).
//
// WHAT THIS IS NOT. It is not the talk and it does not ask the talk for anything: no `sayLine`, so no voice is
// stopped for it and no line's start moves by a tick (tests/faces.wordless.test.ts plays a night with it and
// without it and reads the same world.talk and the same happenings). It is not the laugh pool
// (src/scenes/sal/puppet/system.ts, REACTIVE_LAUGH_ROWS): it reads none of the pool's memory, names none of
// its rows, and a sound of this file is never in world.talk, so it cannot make a pool laugh's table busy.
//
// HOW A SOUND IS MADE. `hisRow` is called once a tick by each man's own step, with the line the talk has him
// saying. With a line of the talk it gives that line back (and stops a sound of this file he was still making).
// With none it gives back the wordless row he is making, in the shape of a line of the talk with no moment, so
// his step takes it up as it takes any row: his face plays the row's own file (public/faces/F1.xx.json) and
// no caption is made (kit/11: "Wordless sounds get no caption"). The voice is one row of world.sound.events
// from his mouth, under a key of its own.
//
// WHEN: IN A REAL GAP ALONE. A happening that names a row makes a want. The talk's answer to a happening
// begins 11 to 44 ticks after it, or 46 after the end of the line before (MEASURED Dec 15, 2026, night.first
// seed 2, 21 happenings keyed here). So the want waits SETTLE_SECONDS and starts on the first tick, inside its
// window, on which:
//   - no line of the talk has been live for SETTLE_SECONDS, and nothing is due before the sound would end
//     (THE EXACT HOLDS, below);
//   - no other man is making a sound of this file;
//   - the row's voice file is in the shipped list (`hasLineFile`): a row with no file is never said;
//   - the row has not been made its `most` times this night, and the man's last sound of this file began
//     SPACING_SECONDS or more ago.
// A want whose window passes is dropped: a happening the men talk about for longer than its window gets no
// sound of this file. So a pool laugh, which is a line of the talk, is never under one of these at its start,
// and a won pot the winner laughs at holds no groan. A line of his own does not drop what he wants (it stops a
// sound he is making): he may sigh once he has said he folds, inside the window.
//
// THE WINDOWS, BY MEASURE (Dec 15, 2026, 10:59 PM MT: night.first, seeds 1 to 6, the list read, 274 happenings
// keyed here; "quiet by" is ticks from the happening to the first tick the table had been quiet for the settle).
// With every window at 0.5 to 1.5 s only F1.23 (7), F1.25 (2) and F1.29 (10) were ever made: the dealer's call
// of a move (Sal, B1.m01, at 25 of 30 of the player's checks) or the man's own line (Vince's A6.m06 at 47 of
// his 48 folds, his C2.m04 and Donnie's C2.m05 at every drink) fills the first two seconds. Quiet by 180
// ticks: F1.18 17 of 30, F1.19 3 of 3, F1.08 5 of 10, F1.25 7 of 16, F1.22 11 of 48 (21 by 240); the drinks
// at 117, 329, 415 and 791. So those windows are 2.2 s, Vince's sigh 3 s and a drink 6.5 s. NEVER QUIET IN
// TIME, and left so: F1.16 (Sal says the award, A7, as he pushes: 0 of 78 by 150, and his push is 136 ticks
// long) and F1.06 (0 of 43 by 150, 4 by 180: the award and the laughs follow a showdown). These two stay keyed
// and are honestly not heard on those nights.
// F1.24, THE FIRST ALL IN (the lead's B8351, Dec 16, 2026, 2:10 AM MT: "justified windows of silence on the
// same incident"). The first all in of a night is answered at once by Sal's call of the move and by Donnie's
// B5.07 (B5.m03, once a night), then the hand is played out: MEASURED night.first seed 5, all in on 31,695,
// lines live from +12 to +588 with gaps of 60 ticks or less (97 are needed: the settle 51 and the sound 46).
// So the want is kept for the hand it is about, 15 s at most, and goes when that hand's pot ends (`hand`): the
// huh is made in the first quiet of that same hand, never in the next. On seed 5 a made-up player who plays
// straight on gets none (the pot ends on +893 with no gap); the same night with his cards held 300 ticks at
// the show, as a person looks at them, has it on 32,332 (+637, 10.6 s), whole, 46 ticks. Seed 4, a player who
// raises every time: all in on 107,356, heard +644 to +690. Seeds 7, 8 and 11 played straight on: not heard.
//
// THE EXACT HOLDS (the lead's rulings of Dec 16, 2026, 12:00 AM and 12:15 AM MT, B8262; `dueBefore`, below).
// What is already due is read, never run and never guessed: `nextLineTick` (src/talk/system.ts: a line of the
// talk queued, timed or named as coming), `world.game.nextStepTick` (the game's next scheduled step: a man's
// move, a step of the deal) and `world.game.nextNudgeTick` (the next nudge of a slow player). A sound is not
// started where one of them is due before the sound would end, nor on a step the game has a happening on (the
// talk steps after the men: it has not heard it yet), nor where his body is not free (`bodyFree`: a sound that
// covered the tick his idle business came due moved Vince's later business and variants on seed 2 from tick
// 34,228 on). OFFSETS, MEASURED (night.first seed 6): a step due on N shows its happening to the men at
// T = N + 1 and never sooner (84 of 130 on it, the rest 2 to 414 ticks later, put off by a gate); a line starts
// on the tick read or 1 after (526 of 562; the other 36 are first lines of new happenings, read as null the
// tick before). So each is held where it is due on a tick before the sound's end.
// MEASURED Dec 16, 2026, 12:22 AM MT, night.first seeds 1 to 6, sounds / stopped by the man's own line / a
// line of another man started inside: with the guessed holds of before (his own turn, 1 s after a move) 43 /
// 2 / 10; with `nextLineTick` alone added 43 / 2 / 10 (the 12 followed NEW happenings); with all of the above
// in place of the guesses 44 / 1 / 0. Heard: F1.06 3, F1.08 2, F1.18 10, F1.19 3, F1.20 1, F1.22 5, F1.23 7,
// F1.25 1, F1.27 4, F1.29 8. The 1 left: Sal's F1.08 (seed 1, tick 11,937) ran 29 of 67 ticks; the PLAYER
// moved 15 ticks into it and Sal's call of his move (B1.11) took Sal's mouth. A human's move is scheduled
// nowhere. THE COST, a stated miss: 113 holds (once a want and a cause): by a line due 38 (a line did start
// inside the span at 38), on a happening's step 41 (38), by a step due 34 (19: a step with no line about it
// holds 15 for nothing). Vince's sigh at his fold (F1.22) never fits its old 3 s window under these holds (0
// of 48 folds: the next man's step is due inside), so its want is kept 6.5 s and dropped when that hand's pot
// ends: 5 heard.
// F1.26 ON A REAL PATH (night.first seed 4, hand 2: the player wins with ace high, everyone folded, and shows
// at tick 13,085): Donnie's fold line is live to 13,272, then Sal's A7.14, then the script's own answer to a
// shown bluff (B13.m01: Sal, Donnie) to 13,761, then B2.m01 from that same tick. No quiet for 960 ticks: the
// row is keyed and is not heard. A pair shown (seed 6, hand 3) names no row. MEASURED AGAIN for the lead's
// B8351 (Dec 16, 2026): shown 30, 250, 450, 520, 580 and 640 ticks after the pot, the answer is each time
// B13.01 (Sal, 144 ticks) then B13.02 (Donnie, 182) then the next hand's deal; the longest quiet before that
// booked step is 65 ticks and 86 are needed (the settle 51, the sound 35); a show 700 after is refused
// (not_now). B13.m01 is said once a night, so a SECOND shown bluff may be met by quiet. HEARD SO (the lead's
// B8379, MEASURED Dec 16, 2026, 2:40 AM MT, night.first seed 34, a scripted player of legal moves who bets
// where every man in holds less than a pair; tests/faces.wordless.test.ts): he wins three pots so (30,764,
// 49,972, 79,037), keeps the first face down, shows the second on 50,393 (the men's answer follows) and the
// third on 79,458: the table is quiet and Vince scoffs whole, 79,509 to 79,544, the next hand on 79,613. All
// three shown: the second (50,413) falls under a story (D2.80 live, D2.81 inside the settle) and is not
// heard; the scoff comes after the third (79,301 to 79,336). Seeds 1 to 36: one such pot on 10 nights, two on
// seed 20, three on seed 34. The window stays 1.5 s, unstretched: a scoff later than the men's own answer to
// the cards would be about nothing.
//
// CUT SHORT FOR SPEECH NOBODY HAD BOOKED (the lead's B8331, Dec 16, 2026: "distinguish scheduled future lines vs
// surprise input; cut short on speech as necessary"). The holds above keep a sound off everything that IS booked
// when it begins. A human's move is booked nowhere: MEASURED on the lead's play tree, night.first seed 6:
// Donnie's F1.45 began on 71,477 with nothing due before its end on 71,544 (the next line read 71,986, no step,
// no nudge); the player folded on 71,521 and Sal's call of it (B1.13) was booked for 71,532 from that tick on.
// So a sound made in a gap is cut short for such a line, of any man: while it lasts the next line of the talk
// is read (`nextLineTick`, never run), and where one is now due before the sound's end the voice is stopped
// over CUT_FADE_SECONDS so that the fade ends on the tick the line starts; a line that is live with no word
// ahead of it stops the sound on the tick it is seen. The sound's row in the log ends there (`wordlessOf`), and
// his face lets the row go on his next puppet step (MEASURED seed 6: the sound 52 ticks, the row on his face
// 55). A sound nothing interrupts keeps its file's whole length. F1.27 is made under a line and is not cut by
// one. His own line cuts it the same way: MEASURED seed 1, Sal's F1.08 began on 12,456, the player raised on
// 12,472 and Sal's own call of it (B1.11) was booked for 12,483: the sound ends on 12,480.
//
// UNDER A STORY (F1.27, "a long slow breath out": "the kid has started a story"; the lead's B8067 and B8136).
// Its own use is under a live line, so it asks for no quiet gap: UNDER_SECONDS after the first line of a longer
// story Donnie tells has started (script/moments.json: block D2, teller Donnie, the moment's first entry),
// while that line is still live for the sound's whole length, Vince with no line of his own live or coming.
// A story whose moment already holds a cue of this sound is left to its cue: D2.m01 (the weather girl) has
// D2.r01, the same breath by its own longer file (1.7 s), so of the two stories Donnie tells this is D2.m02
// (the Velvet Hammer, first line D2.29, 276 ticks; started on 5 of those 6 nights, Vince idle and with no line
// through it). MEASURED of the recording: 0.86 s, one burst of 0.54 s; shorter than D2.r01's 1.61 s burst.
// UNKNOWN how it sounds. Nothing here is drawn from a seed: all of it is by ticks and by what the world
// holds, the same in a live night and in a take. It does nothing in the modes "probe" and "face", and in a
// world it was told to leave (`leaveWordlessOut`, for a test that reads a night with and without it).
//
// STILL OPEN. The rows of F1 with no voice file are not here and are never said.
import { addSound, type Ctx, type SpokenLine, type World } from "../core/world";
import type { GameEvent, ManName, SeatName } from "../game/events";
import { placeOf } from "../sound/places";
import { LINE, MOMENT } from "../talk/data";
import { cutByHisOwnLine } from "../scenes/sal/puppet/system";
import { hasLineFile, nextLineTick, sirenStartTick, wordlessReadyAtStart } from "../talk/system";

export interface WordlessRow {
  id: string;
  man: ManName;
  /** The script's own words for the sound (script/lines.json, `text`). */
  text: string;
  /** The voice file's length (public/audio/manifest.json; the face file's `seconds` is the same). */
  seconds: number;
  /** The happening it is keyed to, in words. */
  on: string;
  /** How long after the settle (SETTLE_SECONDS past the happening) it may still start, in seconds. */
  withinSeconds: number;
  /** The most times a night. */
  most: number;
  /** Made under a live line of another man's, with no quiet gap asked (F1.27 alone: UNDER A STORY, above). */
  under?: true;
  /** About the hand being played: the want is dropped when that hand's pot ends (Vince's sigh at his fold). */
  hand?: true;
}

/** A man's sounds of this file begin no closer together than this. */
export const SPACING_SECONDS = 30;
/**
 * How long the table has to have been without a line before a sound starts, and how long a want waits after
 * its happening. STATED: over the 44 and 46 ticks MEASURED above (0.85 s is 51 ticks at 60 a second).
 */
export const SETTLE_SECONDS = 0.85;
/** Ticks the voice fades over when a line of the talk takes its place (the sound's own cut fade is 0.06 s). */
export const CUT_FADE_SECONDS = 0.06;
/** How long after a story's first line starts Vince's breath under it may begin (STATED). */
export const UNDER_SECONDS = 1.5;

export const ROWS: readonly WordlessRow[] = [
  { id: "F1.06", man: "Sal", text: "a groan at a bad card", seconds: 0.9, on: "pot_ended at a showdown he showed at and lost", withinSeconds: 2, most: 2 },
  { id: "F1.08", man: "Sal", text: "a long tired sigh", seconds: 1.12, on: "nudge_due, the second nudge or a later one", withinSeconds: 2.2, most: 2 },
  { id: "F1.16", man: "Sal", text: "a grunt as he leans across the table", seconds: 1.07, on: "his own reach: he begins to push the pot to another seat", withinSeconds: 0.5, most: 2 },
  { id: "F1.18", man: "Vince", text: "\"hm\", flat", seconds: 0.77, on: "move: You check, Vince still in the hand", withinSeconds: 2.2, most: 2 },
  { id: "F1.19", man: "Vince", text: "\"hm\", interested", seconds: 0.72, on: "cards_swapped: You draw none or one, Vince still in the hand", withinSeconds: 2.2, most: 2 },
  { id: "F1.20", man: "Vince", text: "\"mm\", agreeing", seconds: 0.86, on: "drink_poured_for Vince", withinSeconds: 6.5, most: 2 },
  { id: "F1.22", man: "Vince", text: "a short sigh", seconds: 0.9, on: "move: Vince folds", withinSeconds: 6.5, most: 2, hand: true },
  { id: "F1.23", man: "Vince", text: "a quiet \"tsk\"", seconds: 0.61, on: "move_refused, not out of turn", withinSeconds: 1, most: 2 },
  { id: "F1.24", man: "Vince", text: "a low \"huh\", surprised", seconds: 0.77, on: "player_all_in, the first of the night", withinSeconds: 15, most: 1, hand: true },
  { id: "F1.25", man: "Vince", text: "clearing his throat, once", seconds: 0.9, on: "move_refused: out of turn (a warning)", withinSeconds: 2.2, most: 1 },
  { id: "F1.26", man: "Vince", text: "a dry scoff", seconds: 0.59, on: "player_showed_after_win with less than a pair", withinSeconds: 1.5, most: 2 },
  { id: "F1.27", man: "Vince", text: "a long slow breath out", seconds: 0.86, on: "the first line of a longer story Donnie tells starts, its moment with no cue of this sound (D2.m02)", withinSeconds: 1, most: 1, under: true },
  { id: "F1.29", man: "Vince", text: "a small grunt as he pushes money in", seconds: 1.01, on: "move: Vince raises", withinSeconds: 0.5, most: 2 },
  { id: "F1.45", man: "Donnie", text: "a happy sigh", seconds: 1.11, on: "drink_poured_for Donnie", withinSeconds: 6.5, most: 2 },
];
const ROW = new Map(ROWS.map((r) => [r.id, r]));
const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

interface Told {
  /** Is this seat dealt into the hand being played and not folded? */
  inHand(seat: SeatName): boolean;
}

/** The row a happening of the game names for `me`, or null. One row at most: the table above is the whole rule. */
export const rowOfHappening = (e: GameEvent, me: ManName, told: Told): string | null => {
  switch (e.kind) {
    case "pot_ended":
      return me === "Sal" && e.endedBy === "showdown" && e.lostAtTheEnd.includes("Sal") && !e.winners.includes("Sal") ? "F1.06" : null;
    case "nudge_due":
      return me === "Sal" && e.which >= 2 ? "F1.08" : null;
    case "move":
      if (me !== "Vince") return null;
      if (e.seat === "You" && e.move === "check" && told.inHand("Vince")) return "F1.18";
      if (e.seat === "Vince" && e.move === "fold") return "F1.22";
      if (e.seat === "Vince" && e.move === "raise") return "F1.29";
      return null;
    case "cards_swapped":
      return me === "Vince" && e.seat === "You" && e.count <= 1 && told.inHand("Vince") ? "F1.19" : null;
    case "drink_poured_for":
      return e.man !== me ? null : me === "Vince" ? "F1.20" : me === "Donnie" ? "F1.45" : null;
    case "move_refused":
      return me !== "Vince" ? null : e.reason === "out_of_turn" ? "F1.25" : "F1.23";
    case "player_all_in":
      return me === "Vince" && e.firstTonight ? "F1.24" : null;
    case "player_showed_after_win":
      return me === "Vince" && e.lessThanAPair ? "F1.26" : null;
    default:
      return null;
  }
};

/**
 * The line of the talk that starts a story F1.27 is made under, for `me`: the first entry of a longer story of
 * Donnie's own telling whose moment holds no cue of that sound. Null for any other line and any other man.
 */
export const storyStartOf = (l: Readonly<SpokenLine>, me: ManName): string | null => {
  if (me !== "Vince" || l.speaker !== "Donnie" || l.what !== "line" || !l.momentId) return null;
  const m = MOMENT.get(l.momentId);
  if (!m || m.block !== "D2" || m.teller !== "Donnie" || m.entries[0]?.id !== l.lineId) return null;
  if (m.entries.some((e) => (LINE.get(e.id) as { sound_id?: string } | undefined)?.sound_id === "F1.27")) return null;
  return "F1.27";
};

interface Live { id: string; startTick: number; endTick: number }
/** What kept a want from starting on a tick the table was quiet on: see THE EXACT HOLDS in the header. */
export type HeldBy = "line" | "step" | "nudge" | "happening";
interface Want { id: string; from: number; until: number; underUntil?: number; held?: HeldBy[]; /** The want about the hand that the story's want took the place of: his again when the breath is made or dropped. */ behind?: Want }
interface Mans { live: Live | null; want: Want | null; lastStart: number | null }
interface Night { men: Record<ManName, Mans>; made: Map<string, number>; out: boolean; log: { id: string; man: ManName; tick: number; endTick: number }[]; nightAt: number; voiceAt: number; held: { id: string; man: ManName; tick: number; by: HeldBy; dueTick: number }[]; cut: { id: string; man: ManName; tick: number; lineTick: number | null }[] }

const nights = new WeakMap<World, Night>();
const fresh = (): Night => ({
  men: { Sal: { live: null, want: null, lastStart: null }, Vince: { live: null, want: null, lastStart: null }, Donnie: { live: null, want: null, lastStart: null } },
  made: new Map(),
  out: false,
  log: [],
  nightAt: -1,
  voiceAt: -Infinity,
  held: [],
  cut: [],
});
const nightOf = (world: World): Night => {
  let n = nights.get(world);
  if (!n) nights.set(world, (n = fresh()));
  return n;
};

/**
 * The review piece review.hand alone (the lead's B8119), whose take says 23 picked rows in place of drawn ones
 * (src/capture/presets.ts, `picks`). Its voice rows are those rows and the game's own laugh alone
 * (tests/engine.reviewhand), so the men make no sound of this file in a world of that preset, live or in a take
 * alike (the lead's B8052: review.hand is not broken). Another preset with picked rows is not here by rule.
 */
export const PICKED_PIECES: readonly string[] = ["review.hand"];

/** For a test that reads one night with these sounds and one without: this world's men make none. */
export const leaveWordlessOut = (world: World, out = true): void => {
  nightOf(world).out = out;
};
/** Every sound of this file the world's night has had: the row, the man, the tick it began on and its end. */
export const wordlessOf = (world: World): readonly { id: string; man: ManName; tick: number; endTick: number }[] => nights.get(world)?.log ?? [];

/**
 * Every hold of a want the world's night has had, once a want and a cause: the first tick the table was quiet
 * for it and it was not started, what held it and the tick that was due on. For the measure of the holds.
 */
export const wordlessHeldOf = (world: World): readonly { id: string; man: ManName; tick: number; by: HeldBy; dueTick: number }[] => nights.get(world)?.held ?? [];

/**
 * Every sound of this file the world's night cut short for a line, of any man's, that nothing had booked when
 * the sound began: the row, the man, the tick it ended on, and the tick the line was read as due on (null where
 * the line was live with no word ahead of it). A sound stopped on the step his own line was already live (the
 * older stop, above) is not here.
 */
export const wordlessCutOf = (world: World): readonly { id: string; man: ManName; tick: number; lineTick: number | null }[] => nights.get(world)?.cut ?? [];

/**
 * THE SOUNDS THE MEN WAIT TO MAKE (the lead's B11507): each man's want as this file holds it now, the row, the man,
 * and the first and last tick it may start on, with the want that waits behind a story's breath after it. Only a
 * row that can still be made tonight (fewer than its `most` made). It reads what a happening of the game or a
 * started line has already put here and nothing of what is to come, and it changes nothing. A want is no promise:
 * it starts in a quiet gap or is dropped when its window has passed.
 */
export const wordlessWantedOf = (world: Readonly<World>): readonly { id: string; man: ManName; from: number; until: number }[] => {
  const night = nights.get(world as World);
  if (!night || night.out) return [];
  const out: { id: string; man: ManName; from: number; until: number }[] = [];
  for (const man of MEN) for (let want = night.men[man].want; want; want = want.behind ?? null) if ((night.made.get(want.id) ?? 0) < ROW.get(want.id)!.most) out.push({ id: want.id, man, from: want.from, until: want.until });
  return out;
};
/** Their rows' ids, each once: what the page's sound is handed, to have a file decoded before its row (src/sound/wants.ts, `soundsWanted`). */
export const wordlessWanted = (world: Readonly<World>): string[] => [...new Set(wordlessWantedOf(world).map((want) => want.id))];

const keyOf = (man: ManName) => `wordless:${man}`;
const ticksOf = (seconds: number, ctx: Ctx) => Math.max(1, Math.round(seconds * ctx.clock.tickHz));
const asLine = (man: ManName, live: Live): SpokenLine => ({ lineId: live.id, speaker: man, what: "sound", startTick: live.startTick, endTick: live.endTick, cutTick: null, momentId: null });

/**
 * What is already due before `end`, the tick a sound started now would end on, or null: a line of the talk
 * that is queued, timed or named as coming (`nextLineTick`: read, never run), the game's next scheduled step
 * (`world.game.nextStepTick`: a man's move or a step of the deal, whose line follows it), the next nudge of a
 * slow player (`world.game.nextNudgeTick`), or a happening of the game on this very step (the talk steps
 * after the men and has not heard it yet). A step due on N shows its happening to the men at T = N + 1 and
 * its line starts on N at the soonest (MEASURED, header), so each of the three is held where it is < `end`.
 */
export const dueBefore = (world: World, end: number): { by: HeldBy; dueTick: number } | null => {
  if (world.game.happenings.length > 0) return { by: "happening", dueTick: world.tick };
  const line = nextLineTick(world);
  if (line !== null && line < end) return { by: "line", dueTick: line };
  const step = world.game.nextStepTick ?? null;
  if (step !== null && step < end) return { by: "step", dueTick: step };
  const nudge = world.game.nextNudgeTick ?? null;
  if (nudge !== null && nudge < end) return { by: "nudge", dueTick: nudge };
  return null;
};

/**
 * His body is free for a sound of `ticks` ticks from T: the sound is his row while it lasts, and his puppet
 * starts no idle business under a row and takes a hand off his mouth for one (src/scenes/sal/puppet/system.ts).
 * So it does not start with a glass, a cigar or a peanut at his mouth, nor where his next idle business would
 * come due before it ends: his actions stay on the ticks they have with no sound of this file.
 */
const bodyFree = (world: World, me: ManName, T: number, ticks: number, ctx: Ctx): boolean => {
  const s = world.men[me];
  if (s.action !== "idle" && T < s.actionUntil && cutByHisOwnLine(s.action, s.variant)) return false;
  const rollsAt = Math.max(s.nextBusinessAt, s.action === "idle" ? T : s.actionUntil);
  // One puppet step more: his body reads the row's end on its own step.
  return rollsAt >= T + ticks + Math.ceil(ctx.clock.tickHz / ctx.clock.puppetStepHz);
};

/**
 * The row `me` is on at tick `T` (the tick his step writes): `talks`, the line the talk has him saying, where
 * there is one; else the wordless sound of this file he is making; else undefined. Called once a tick a man.
 */
export const hisRow = (world: World, me: ManName, T: number, ctx: Ctx, talks: SpokenLine | undefined): SpokenLine | undefined => {
  if (world.mode === "probe" || world.mode === "face") return talks;
  if (PICKED_PIECES.includes(world.preset)) return talks;
  const night = nightOf(world);
  if (night.out) return talks;
  // A new night in the same world: the counts and the spacing are the night's own.
  if (night.nightAt !== T && world.game.happenings.some((e) => e.kind === "night_started")) {
    const again = fresh();
    night.men = again.men;
    night.made = again.made;
    night.nightAt = T;
  }
  // The last tick a line of the talk was live on, as the men see the talk (it steps after them).
  if (talks || world.talk.speaking.some((l) => l.cutTick === null && l.endTick > T) || world.talk.started.some((l) => l.cutTick === null && l.endTick > T)) night.voiceAt = T;
  const mine = night.men[me];
  if (mine.live && T >= mine.live.endTick) mine.live = null;
  // What he wanted and its window has passed (he was talking, or the table was): dropped.
  while (mine.want && T > mine.want.until) mine.want = mine.want.behind ?? null;
  // A want about the hand being played goes with that hand's pot.
  if (mine.want && world.game.happenings.some((e) => e.kind === "pot_ended")) {
    if (mine.want.behind && ROW.get(mine.want.behind.id)?.hand) delete mine.want.behind;
    if (ROW.get(mine.want.id)?.hand) mine.want = mine.want.behind ?? null;
  }
  // A line of the talk takes his mouth: the sound he was making stops for it. What he wants is kept for its window.
  if (talks && mine.live) {
    addSound(world, { id: mine.live.id, kind: "line", action: "stop", key: keyOf(me), gain: 0, fadeTicks: ticksOf(CUT_FADE_SECONDS, ctx) });
    const said = night.log[night.log.length - 1];
    if (said && said.man === me && said.id === mine.live.id) said.endTick = T;
    mine.live = null;
  }

  // ---- what happened this tick: a want, where a row is keyed to it and he wants nothing yet ----
  if (!mine.want && !mine.live) {
    const view = world.game.view;
    const told: Told = { inHand: (seat) => Boolean(view && view.seats[seat]?.inHand && !view.seats[seat]?.folded) };
    for (const e of world.game.happenings) {
      const id = rowOfHappening(e, me, told);
      if (!id) continue;
      const from = T + ticksOf(SETTLE_SECONDS, ctx);
      mine.want = { id, from, until: from + ticksOf(ROW.get(id)!.withinSeconds, ctx) };
      break;
    }
    // His own reach (F1.16): the step before this one began his push of the pot to a seat that is not his.
    const s = world.men[me];
    if (!mine.want && me === "Sal" && s.action === "push the pot" && s.actionSince === T - 1 && !s.args.includes("Sal")) {
      const from = T + ticksOf(SETTLE_SECONDS, ctx);
      mine.want = { id: "F1.16", from, until: from + ticksOf(ROW.get("F1.16")!.withinSeconds, ctx) };
    }
  }
  // The kid has started a story (F1.27): the line the talk started on the step before this one. A want for a gap
  // whose window is over before that line ends can no longer start (the table is not quiet while the line is
  // live), so the story's want takes its place; one that outlives the line (a want about the hand) waits behind
  // it and is his again once the breath is made or its want has passed: MEASURED on the lead's play tree, night.first seed 3, the player
  // went all in on 87,843, Vince's want of F1.24 was open to 88,027, Donnie's D2.29 ran 87,975 to 88,251, and
  // the breath under it was never wanted.
  if (!mine.live && mine.want?.underUntil === undefined) {
    for (const l of world.talk.started) {
      const id = storyStartOf(l, me);
      if (!id) continue;
      // A want that outlives the story's first line (one about the hand: F1.24) waits behind the breath.
      const behind = mine.want && mine.want.until > l.endTick ? mine.want : undefined;
      const from = T + ticksOf(UNDER_SECONDS, ctx);
      mine.want = { id, from, until: from + ticksOf(ROW.get(id)!.withinSeconds, ctx), underUntil: l.endTick, ...(behind ? { behind } : {}) };
      break;
    }
  }
  // Speech nobody had booked when his sound began (CUT SHORT, header): it is stopped so that its fade ends as the line starts.
  if (!talks && mine.live && !ROW.get(mine.live.id)?.under) {
    const live = mine.live;
    const fade = ticksOf(CUT_FADE_SECONDS, ctx);
    const due = nextLineTick(world);
    const heard = (l: Readonly<SpokenLine>) => l.cutTick === null && l.endTick > T && l.startTick >= live.startTick - 1;
    const spoken = world.talk.speaking.some(heard) || world.talk.started.some(heard);
    // His step writes the row of tick T - 1: a stop written there with this fade is silent from `due` on.
    if (spoken || (due !== null && due < live.endTick && T - 1 >= due - fade)) {
      addSound(world, { id: live.id, kind: "line", action: "stop", key: keyOf(me), gain: 0, fadeTicks: spoken || due === null ? fade : Math.max(1, Math.min(fade, due - (T - 1))) });
      const said = night.log[night.log.length - 1];
      if (said && said.man === me && said.id === live.id) said.endTick = T;
      night.cut.push({ id: live.id, man: me, tick: T, lineTick: spoken ? null : due });
      mine.live = null;
    }
  }
  if (talks) return talks;

  // ---- the want starts in a quiet gap, or is dropped when its window has passed ----
  const want = mine.want;
  // M69: start no discretionary reaction in the siren's quiet. A live row
  // keeps playing and a pending one keeps its original expiry above.
  if (want && T >= want.from && sirenStartTick(world) === null) {
    const row = ROW.get(want.id)!;
    const ticks = ticksOf(row.seconds, ctx);
    const end = T + ticks;
    const others = MEN.some((man) => night.men[man].live !== null);
    let quiet: boolean;
    if (row.under) {
      // under the story's line, live for the sound's whole length; no line of his own queued, timed or coming before its end
      quiet =
        (want.underUntil ?? -Infinity) >= end &&
        world.talk.speaking.some((l) => l.cutTick === null && l.endTick === want.underUntil) &&
        (nextLineTick(world, me) ?? Infinity) >= end &&
        !others;
    } else {
      quiet = T - night.voiceAt >= ticksOf(SETTLE_SECONDS, ctx) && !others;
      const due = quiet ? dueBefore(world, end) : null;
      if (due) {
        quiet = false;
        if (!want.held?.includes(due.by)) {
          (want.held ??= []).push(due.by);
          night.held.push({ id: want.id, man: me, tick: T, by: due.by, dueTick: due.dueTick });
        }
      }
    }
    const spaced = mine.lastStart === null || T - mine.lastStart >= ticksOf(SPACING_SECONDS, ctx);
    if (quiet && spaced && bodyFree(world, me, T, ticks, ctx) && (night.made.get(row.id) ?? 0) < row.most && hasLineFile(world, row.id)) {
      mine.want = want.behind ?? null;
      mine.live = { id: row.id, startTick: T, endTick: T + ticks };
      mine.lastStart = T;
      night.made.set(row.id, (night.made.get(row.id) ?? 0) + 1);
      night.log.push({ id: row.id, man: me, tick: T, endTick: T + ticks });
      const source = `${me}.mouth`;
      addSound(world, { id: row.id, kind: "line", source, at: placeOf(source, world, ctx.config), key: keyOf(me),
        // Like talk, stamp a late voice or face once. Loading never moves the gesture or reopens its window.
        silent: !wordlessReadyAtStart(world, row.id) });
    }
  }
  return mine.live ? asLine(me, mine.live) : undefined;
};
