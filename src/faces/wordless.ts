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
// WHEN: IN A REAL GAP ALONE. A happening that names a row makes a want. The talk cannot be asked what it will
// say next (world.talk.coming held no line ahead of its start on any of 397 lines: MEASURED Dec 15, 2026,
// night.first seed 2, the list read), and its answer to a happening begins 11 to 44 ticks after it, or 46
// after the end of the line before (the same night, 21 happenings keyed here). So the want waits SETTLE_SECONDS
// and starts on the first tick, inside its window, on which:
//   - no line of the talk has been live for SETTLE_SECONDS, and none is live or named as coming;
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
// long), F1.06 (0 of 43 by 150, 4 by 180: the award and the laughs follow a showdown) and F1.24 (0 of 3 by
// 500). These three stay keyed and are honestly not heard on those nights.
//
// THE HOLDS, AND THE OVERLAPS LEFT (MEASURED Dec 15, 2026, 11:47 PM MT, the same six nights; a stated miss).
// A man's sound is not started on his own turn to act, nor within MOVE_LINE_SECONDS of a man's move he has
// said no line about (his own line would stop it: before this hold 6 of 56 sounds were stopped, some after 2
// to 10 ticks), nor where his body is not free (`bodyFree`: a sound that covered the tick his idle business
// came due moved Vince's later business and variants on seed 2 from tick 34,228 on). With the holds: 43
// sounds, 10 of 14 rows heard (F1.06 3, F1.08 4, F1.18 6, F1.19 2, F1.20 1, F1.22 7, F1.23 6, F1.25 2,
// F1.27 4, F1.29 8); F1.45 0 of 2 drinks. STILL: 2 were stopped by the man's own line (Sal's F1.08, by
// B1.m04 and D1.m07, lines to the waiting player the game's state does not foretell), and a line of ANOTHER
// man started inside 10 (F1.22 6, F1.18 2, F1.29 1, F1.25 1): the next man's call of his move 19 to 46 ticks
// in (7), or the dealer's call of the draw 2 ticks in (3). Only the talk knows what it says next; nothing of
// src/talk is read or changed here.
// F1.26 ON A REAL PATH (night.first seed 4, hand 2: the player wins with ace high, everyone folded, and shows
// at tick 13,085): Donnie's fold line is live to 13,272, then Sal's A7.14, then the script's own answer to a
// shown bluff (B13.m01: Sal, Donnie) to 13,761, then B2.m01 from that same tick. No quiet for 960 ticks: the
// row is keyed and is not heard. A pair shown (seed 6, hand 3) names no row.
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
import { hasLineFile } from "../talk/system";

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
/** How long after a man's move a line of his about it is still waited for (STATED; the lags are MEASURED in the header). */
export const MOVE_LINE_SECONDS = 1;
/** How long after a story's first line starts Vince's breath under it may begin (STATED). */
export const UNDER_SECONDS = 1.5;

export const ROWS: readonly WordlessRow[] = [
  { id: "F1.06", man: "Sal", text: "a groan at a bad card", seconds: 0.9, on: "pot_ended at a showdown he showed at and lost", withinSeconds: 2, most: 2 },
  { id: "F1.08", man: "Sal", text: "a long tired sigh", seconds: 1.12, on: "nudge_due, the second nudge or a later one", withinSeconds: 2.2, most: 2 },
  { id: "F1.16", man: "Sal", text: "a grunt as he leans across the table", seconds: 1.07, on: "his own reach: he begins to push the pot to another seat", withinSeconds: 0.5, most: 2 },
  { id: "F1.18", man: "Vince", text: "\"hm\", flat", seconds: 0.77, on: "move: You check, Vince still in the hand", withinSeconds: 2.2, most: 2 },
  { id: "F1.19", man: "Vince", text: "\"hm\", interested", seconds: 0.72, on: "cards_swapped: You draw none or one, Vince still in the hand", withinSeconds: 2.2, most: 2 },
  { id: "F1.20", man: "Vince", text: "\"mm\", agreeing", seconds: 0.86, on: "drink_poured_for Vince", withinSeconds: 6.5, most: 2 },
  { id: "F1.22", man: "Vince", text: "a short sigh", seconds: 0.9, on: "move: Vince folds", withinSeconds: 3, most: 2 },
  { id: "F1.23", man: "Vince", text: "a quiet \"tsk\"", seconds: 0.61, on: "move_refused, not out of turn", withinSeconds: 1, most: 2 },
  { id: "F1.24", man: "Vince", text: "a low \"huh\", surprised", seconds: 0.77, on: "player_all_in, the first of the night", withinSeconds: 2.2, most: 1 },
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
interface Want { id: string; from: number; until: number; underUntil?: number }
interface Mans { live: Live | null; want: Want | null; lastStart: number | null }
interface Night { men: Record<ManName, Mans>; made: Map<string, number>; out: boolean; log: { id: string; man: ManName; tick: number; endTick: number }[]; nightAt: number; voiceAt: number; movedAt: Record<ManName, number>; spokeAt: Record<ManName, number> }

const nights = new WeakMap<World, Night>();
const fresh = (): Night => ({
  men: { Sal: { live: null, want: null, lastStart: null }, Vince: { live: null, want: null, lastStart: null }, Donnie: { live: null, want: null, lastStart: null } },
  made: new Map(),
  out: false,
  log: [],
  nightAt: -1,
  voiceAt: -Infinity,
  movedAt: { Sal: -Infinity, Vince: -Infinity, Donnie: -Infinity },
  spokeAt: { Sal: -Infinity, Vince: -Infinity, Donnie: -Infinity },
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

const keyOf = (man: ManName) => `wordless:${man}`;
const ticksOf = (seconds: number, ctx: Ctx) => Math.max(1, Math.round(seconds * ctx.clock.tickHz));
const asLine = (man: ManName, live: Live): SpokenLine => ({ lineId: live.id, speaker: man, what: "sound", startTick: live.startTick, endTick: live.endTick, cutTick: null, momentId: null });

/**
 * A line about a move is on its way, by the game's own state: it is `me`'s own turn to act (he moves and says
 * so, and his line would stop his sound), or a man has moved inside MOVE_LINE_SECONDS and has started no line
 * since. The talk cannot be asked; another man's turn does not hold a sound (see THE OVERLAPS LEFT, above).
 */
const moveLineComing = (world: World, night: Night, me: ManName, T: number, ctx: Ctx): boolean => {
  if (world.game.view?.turn === me) return true;
  return MEN.some((man) => night.movedAt[man] > night.spokeAt[man] && T - night.movedAt[man] < ticksOf(MOVE_LINE_SECONDS, ctx));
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
  // Each man's last move of the game and the last line of the talk he started, for `moveLineComing` below.
  for (const e of world.game.happenings) if (e.kind === "move" && e.seat !== "You") night.movedAt[e.seat as ManName] = T;
  for (const l of world.talk.started) if (l.what === "line" && night.spokeAt[l.speaker] < T) night.spokeAt[l.speaker] = T;
  if (talks) night.spokeAt[me] = T;
  const mine = night.men[me];
  if (mine.live && T >= mine.live.endTick) mine.live = null;
  // What he wanted and its window has passed (he was talking, or the table was): dropped.
  if (mine.want && T > mine.want.until) mine.want = null;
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
    // The kid has started a story (F1.27): the line the talk started on the step before this one.
    if (!mine.want) {
      for (const l of world.talk.started) {
        const id = storyStartOf(l, me);
        if (!id) continue;
        const from = T + ticksOf(UNDER_SECONDS, ctx);
        mine.want = { id, from, until: from + ticksOf(ROW.get(id)!.withinSeconds, ctx), underUntil: l.endTick };
        break;
      }
    }
  }
  if (talks) return talks;

  // ---- the want starts in a quiet gap, or is dropped when its window has passed ----
  const want = mine.want;
  if (want && T >= want.from) {
    const row = ROW.get(want.id)!;
    const ticks = ticksOf(row.seconds, ctx);
    const quiet = row.under
      ? // under the story's line, live for the sound's whole length; no line of his own on its way
        (want.underUntil ?? -Infinity) >= T + ticks &&
        world.talk.speaking.some((l) => l.cutTick === null && l.endTick === want.underUntil) &&
        !world.talk.coming.some((l) => l.cutTick === null && l.speaker === me && l.startTick <= T + ticks) &&
        !MEN.some((man) => night.men[man].live !== null)
      : T - night.voiceAt >= ticksOf(SETTLE_SECONDS, ctx) &&
        !world.talk.coming.some((l) => l.cutTick === null && l.startTick <= T + ticks) &&
        !moveLineComing(world, night, me, T, ctx) &&
        !MEN.some((man) => night.men[man].live !== null);
    const spaced = mine.lastStart === null || T - mine.lastStart >= ticksOf(SPACING_SECONDS, ctx);
    if (quiet && spaced && bodyFree(world, me, T, ticks, ctx) && (night.made.get(row.id) ?? 0) < row.most && hasLineFile(world, row.id)) {
      mine.want = null;
      mine.live = { id: row.id, startTick: T, endTick: T + ticks };
      mine.lastStart = T;
      night.made.set(row.id, (night.made.get(row.id) ?? 0) + 1);
      night.log.push({ id: row.id, man: me, tick: T, endTick: T + ticks });
      const source = `${me}.mouth`;
      addSound(world, { id: row.id, kind: "line", source, at: placeOf(source, world, ctx.config), key: keyOf(me) });
    }
  }
  return mine.live ? asLine(me, mine.live) : undefined;
};
