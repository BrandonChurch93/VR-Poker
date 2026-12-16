// THE MEN'S WORDLESS REACTIONS (the lead's B8052 and B8067, Dec 15, 2026).
//
// Script, Part F, F1: "Each sound is recorded a few times and used all night: a laugh under someone else's
// story, a groan at a bad card, a breath before a big bet." Thirteen rows of F1 that ship a voice file and a
// face file were said by nothing: no moment, no cue's sound and no row of the laugh pool names them. Here each
// is keyed to one happening of the game (ROWS, below), and a man makes his sound in a quiet gap after it.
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
// A want whose window passes is dropped: a happening the men talk about gets no sound of this file. So a
// pool laugh, which is a line of the talk, is never under one of these at its start, and a won pot the winner
// laughs at holds no groan. Nothing here is drawn from a seed: all of it is by ticks and by what the world
// holds, the same in a live night and in a take. It does nothing in the modes "probe" and "face", and in a
// world it was told to leave (`leaveWordlessOut`, for a test that reads a night with and without it).
//
// STILL OPEN. F1.27 (Vince, "a long slow breath out": the kid has started a story) is in no row here: its own
// use is under a live line of a story, and it is left for that (the lead's B8067). The rows of F1 with no
// voice file are not here and are never said.
import { addSound, type Ctx, type SpokenLine, type World } from "../core/world";
import type { GameEvent, ManName, SeatName } from "../game/events";
import { placeOf } from "../sound/places";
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

export const ROWS: readonly WordlessRow[] = [
  { id: "F1.06", man: "Sal", text: "a groan at a bad card", seconds: 0.9, on: "pot_ended at a showdown he showed at and lost", withinSeconds: 2, most: 2 },
  { id: "F1.08", man: "Sal", text: "a long tired sigh", seconds: 1.12, on: "nudge_due, the second nudge or a later one", withinSeconds: 1, most: 2 },
  { id: "F1.16", man: "Sal", text: "a grunt as he leans across the table", seconds: 1.07, on: "his own reach: he begins to push the pot to another seat", withinSeconds: 0.5, most: 2 },
  { id: "F1.18", man: "Vince", text: "\"hm\", flat", seconds: 0.77, on: "move: You check, Vince still in the hand", withinSeconds: 1, most: 2 },
  { id: "F1.19", man: "Vince", text: "\"hm\", interested", seconds: 0.72, on: "cards_swapped: You draw none or one, Vince still in the hand", withinSeconds: 1, most: 2 },
  { id: "F1.20", man: "Vince", text: "\"mm\", agreeing", seconds: 0.86, on: "drink_poured_for Vince", withinSeconds: 1.5, most: 2 },
  { id: "F1.22", man: "Vince", text: "a short sigh", seconds: 0.9, on: "move: Vince folds", withinSeconds: 1, most: 2 },
  { id: "F1.23", man: "Vince", text: "a quiet \"tsk\"", seconds: 0.61, on: "move_refused, not out of turn", withinSeconds: 1, most: 2 },
  { id: "F1.24", man: "Vince", text: "a low \"huh\", surprised", seconds: 0.77, on: "player_all_in, the first of the night", withinSeconds: 1, most: 1 },
  { id: "F1.25", man: "Vince", text: "clearing his throat, once", seconds: 0.9, on: "move_refused: out of turn (a warning)", withinSeconds: 1, most: 1 },
  { id: "F1.26", man: "Vince", text: "a dry scoff", seconds: 0.59, on: "player_showed_after_win with less than a pair", withinSeconds: 1.5, most: 2 },
  { id: "F1.29", man: "Vince", text: "a small grunt as he pushes money in", seconds: 1.01, on: "move: Vince raises", withinSeconds: 0.5, most: 2 },
  { id: "F1.45", man: "Donnie", text: "a happy sigh", seconds: 1.11, on: "drink_poured_for Donnie", withinSeconds: 1.5, most: 2 },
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

interface Live { id: string; startTick: number; endTick: number }
interface Want { id: string; from: number; until: number }
interface Mans { live: Live | null; want: Want | null; lastStart: number | null }
interface Night { men: Record<ManName, Mans>; made: Map<string, number>; out: boolean; log: { id: string; man: ManName; tick: number; endTick: number }[]; nightAt: number; voiceAt: number }

const nights = new WeakMap<World, Night>();
const fresh = (): Night => ({
  men: { Sal: { live: null, want: null, lastStart: null }, Vince: { live: null, want: null, lastStart: null }, Donnie: { live: null, want: null, lastStart: null } },
  made: new Map(),
  out: false,
  log: [],
  nightAt: -1,
  voiceAt: -Infinity,
});
const nightOf = (world: World): Night => {
  let n = nights.get(world);
  if (!n) nights.set(world, (n = fresh()));
  return n;
};

/**
 * The review pieces: the presets whose take says picked rows in place of drawn ones (src/capture/presets.ts,
 * `picks`; tests/faces.wordless holds this list against the presets). A piece's voice rows are its picked rows
 * and the game's own laugh alone (tests/engine.reviewhand), so the men make no sound of this file in a world of
 * such a preset, live or in a take alike (the lead's B8052: review.hand is not broken; B8067: an isolated piece).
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
  // A line of the talk takes his mouth: the sound he was making stops for it, and what he wanted to make is dropped.
  if (talks) {
    if (mine.live) {
      addSound(world, { id: mine.live.id, kind: "line", action: "stop", key: keyOf(me), gain: 0, fadeTicks: ticksOf(CUT_FADE_SECONDS, ctx) });
      const said = night.log[night.log.length - 1];
      if (said && said.man === me && said.id === mine.live.id) said.endTick = T;
      mine.live = null;
    }
    mine.want = null;
    return talks;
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

  // ---- the want starts in a quiet gap, or is dropped when its window has passed ----
  const want = mine.want;
  if (want && T > want.until) mine.want = null;
  else if (want && T >= want.from) {
    const row = ROW.get(want.id)!;
    const ticks = ticksOf(row.seconds, ctx);
    const quiet =
      T - night.voiceAt >= ticksOf(SETTLE_SECONDS, ctx) &&
      !world.talk.coming.some((l) => l.cutTick === null && l.startTick <= T + ticks) &&
      !MEN.some((man) => night.men[man].live !== null);
    const spaced = mine.lastStart === null || T - mine.lastStart >= ticksOf(SPACING_SECONDS, ctx);
    if (quiet && spaced && (night.made.get(row.id) ?? 0) < row.most && hasLineFile(world, row.id)) {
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
