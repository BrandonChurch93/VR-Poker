// THE BODY'S LAUGH BY THE ROW'S BEATS (the lead's B1533 (3), B1549 (2), B1556 (1), B1560 (3), (4), B1566 (3),
// Dec 6, 2026).
//
// The body's laugh was one run of its clip whatever the row: begun where a reaction picked the row or a line's
// act named it, never begun on a row the script itself plays (D2.106 and the cue rows), and over after one
// run (112 ticks) under a sound of 8.9 s. Here the row's own beats say when:
//
//   a row with two beats or more   the laugh begins on the puppet step before its first beat (4 ticks or
//                                  fewer before it), runs of the clip follow one another while a beat is
//                                  still to come, and it ends on the first step 5 ticks or more after its
//                                  last beat, and never after the row's last letter (a row with words) or
//                                  its sound's end;
//   a row with one beat            it begins 12 ticks or fewer before that beat, early enough that 24 ticks
//                                  of it lie inside the sound, and ends with the sound.
//
// The beats are the face files' (src/scenes/men/laughbeats.json, made by laughbeats.tool.ts). A row whose face
// file has no sound is not in this: it keeps the one run it had. An action of the game is never cut for a
// laugh, and a laugh the game cuts begins again only while a beat is still 8 ticks or more ahead.
//
// Everything here is a function of the row, the ticks since its first tick, and whether he is laughing: no
// state is kept, so a night made again from a saved world laughs on the same ticks.
import table from "./laughbeats.json";
import type { BeatRow } from "./laughbeats.tool";

/** Ticks before the first beat the laugh may begin on (one puppet step at 15 a second). */
export const LEAD_TICKS = 4;
/** Ticks after the last beat the laugh ends at the soonest. */
export const TAIL_TICKS = 5;
/** A run is not begun with fewer ticks than this to the last beat. */
export const LEAST_AHEAD_TICKS = 8;
/** A laugh on a row with one beat is never shorter than this (B1533 (3)). */
export const LEAST_ONE_TICKS = 24;
/** A laugh on a row with one beat begins no sooner than this before the beat (B1533 (3)). */
export const WITHIN_TICKS = 12;

export interface LaughSpan {
  /** True: the row has one beat. */
  one: boolean;
  /** Ticks from the row's first tick: no laugh begins before this. */
  startAt: number;
  /** The last beat. */
  lastBeat: number;
  /** The laugh is over on the first puppet step at or after this. */
  stopAt: number;
}

const ROWS = (table as unknown as { rows: Record<string, BeatRow> }).rows;

/** The span of one row of the table (for the test: any row can be handed in). */
export const spanOf = (row: Readonly<BeatRow>): LaughSpan | null => {
  if (row.silent || row.beats.length === 0) return null;
  const limit = row.letters !== null ? Math.min(row.letters, row.end) : row.end;
  const first = row.beats[0]!, last = row.beats[row.beats.length - 1]!;
  if (row.beats.length === 1) {
    // Early enough for 24 ticks inside the sound with a step's slack (the first step at or after startAt is
    // up to 3 ticks later), and no sooner than 12 ticks before the beat.
    const startAt = Math.max(first - WITHIN_TICKS, Math.min(first - 3, limit - LEAST_ONE_TICKS - 5));
    return { one: true, startAt, lastBeat: last, stopAt: limit };
  }
  // The last tick he laughs on is at most 2 past stopAt (the step's grid): never past the limit.
  return { one: false, startAt: first - LEAD_TICKS, lastBeat: last, stopAt: Math.min(last + TAIL_TICKS, limit - 2) };
};

/** The span of the row a man is saying; null: the row's laugh is not led by beats. */
export const laughSpanOf = (lineId: string | null | undefined): LaughSpan | null => {
  if (!lineId) return null;
  const row = ROWS[lineId];
  return row ? spanOf(row) : null;
};

/**
 * What the puppet does on a step `t` ticks after the row's first tick: "start" a run of the laugh, "stop" it
 * (his rest), or nothing. `laughing`: his action is the laugh and has not run out. The caller asks only where
 * no action of the game holds him.
 */
export const laughStepOf = (span: Readonly<LaughSpan>, t: number, laughing: boolean): "start" | "stop" | null => {
  if (t >= span.stopAt) return laughing ? "stop" : null;
  if (laughing || t < span.startAt) return null;
  if (span.one) return span.stopAt - t >= LEAST_ONE_TICKS ? "start" : null;
  return span.lastBeat - t >= LEAST_AHEAD_TICKS ? "start" : null;
};

/** True where a laugh begun now would come before the row's beats: the start is left to `laughStepOf`. */
export const laughWaits = (lineId: string, t: number): boolean => {
  const span = laughSpanOf(lineId);
  return span !== null && t < span.startAt;
};

// THE LAUGH LAID OVER AN ACTION, AND THE LAUGH'S END (the lead's B1581 (2) and (3), Dec 6, 2026).
//
// (2) "The laugh becomes an overlay: the spine, the shoulders and the head take the laugh's beats while the
//     hands and arms keep the action they are in (the shuffle, the deal)." Where a row of the table sounds and
//     his action is not the laugh (an action of the game holds him, or anything else does), the laugh's clip is
//     laid over what he does from the same step the action "laugh" would have begun on, at its whole size.
// (3) "The overlay eases out to the row's last sounding tick, its size falling evenly to 0 there." After the
//     step the laugh stops on (the first at or after `stopAt`) the size falls evenly: on a row that is a sound
//     to the row's `end`; on a row with words over EASE_LINE_TICKS and never past its last letter (a STATED
//     choice of the men's builder: the lead's line names the sound rows; 40 ticks is what the face's smile
//     eases over, B1580).
//
// While his action IS the laugh nothing is laid over it: the clip itself is drawn. Like the rest of this file
// it is a function of the row, its first tick and the tick: nothing is kept.

/** Ticks the overlay of a row with words falls to nothing over, after the step the laugh stops on. */
export const EASE_LINE_TICKS = 40;

export interface LaughOver {
  /** Puppet steps since the step the laugh begins on: the clip's step is this, by the clip's steps. */
  step: number;
  /** 1: the laugh whole. Under 1: its end, falling evenly to 0. */
  size: number;
}

/** What the overlay reads of a man's slice. */
export interface LaughSlice {
  lineId: string | null;
  lineSince: number;
  /** The tick the line he is saying ends on (the talk's own; with the list read it is the row's, in a night walked with other lengths it is not). */
  lineUntil?: number;
  action: string;
  actionUntil: number;
}

/**
 * The ticks of a row's overlay, for a row begun on `lineSince`: the step it begins on, the step it stops on, the
 * tick its size is 0 on. Null: the row's laugh is not led by beats. `lineUntil`, where given: the tick the line
 * as it is said ends on. With the list read that is the row's own end and nothing moves; in a night walked
 * with other lengths (the tests' silent lengths) the line ends sooner than the row, and the size is 0 on the
 * line's last tick, not a step after it (MEASURED before this: Sal's head 0.33 rad in one step, seed 1987 tick
 * 51752, D2.38, over the 0.30 of tests/scene.sal.b707-sip-look.test.ts). A line CUT part way is not known
 * ahead and has no tick in his slice after it: the laugh laid over is then taken off in one step (STATED).
 */
export const laughOverTicks = (lineId: string | null | undefined, lineSince: number, k: number, lineUntil?: number): { from: number; stop: number; end: number } | null => {
  if (!lineId) return null;
  const row = ROWS[lineId];
  const span = row ? spanOf(row) : null;
  if (!row || !span) return null;
  const step = (t: number): number => Math.ceil(t / k) * k;
  const from = step(lineSince + span.startAt);
  let stop = Math.max(from, step(lineSince + span.stopAt));
  const rows = lineSince + (row.letters !== null ? Math.min(row.letters, row.end) : row.end);
  const limit = lineUntil !== undefined && Number.isFinite(lineUntil) && lineUntil > lineSince ? Math.min(rows, lineUntil) : rows;
  const end = row.letters !== null ? Math.min(stop + EASE_LINE_TICKS, limit) : limit;
  // The line ends on the laugh's last beat or before it: the fall is laid before that end, over the line rows' 40 ticks.
  if (end < stop + k) stop = Math.max(from, Math.floor((end - EASE_LINE_TICKS) / k) * k);
  return { from, stop, end: Math.max(stop, end) };
};

/**
 * True where a laugh begun on `actionSince` is the laugh of the row `lineId` begun on `lineSince`, led by its
 * beats: begun on a step from the one the row's laugh begins on to before the one it stops on. Each man's
 * `actFor` (built/played.ts) names the row's own performance for such a laugh (the lead's B2298 (4), Dec 7,
 * 2026: "a row that has a performance of its own plays it ... begun on the row's first beat"): a laugh led by
 * beats begins on the row's first beat, 16 ticks after the line on D2.10, where the rule of an action begun
 * within two puppet steps of the line named none and the puppet's general laugh played.
 */
export const laughOnBeats = (lineId: string | null | undefined, lineSince: number, actionSince: number, k: number): boolean => {
  if (!Number.isFinite(lineSince) || !Number.isFinite(actionSince) || !Number.isFinite(k) || k <= 0) return false;
  const t = laughOverTicks(lineId, lineSince, k);
  return t !== null && actionSince >= t.from && actionSince < t.stop;
};

/**
 * The laugh laid over what he does on `tick`; null: none (no row of the table sounds, the tick is outside its
 * laugh, or his action is the laugh itself). The size is read on the puppet's step the tick lies in, as the
 * body is drawn in steps.
 */
export const laughOverOf = (s: Readonly<LaughSlice>, tick: number, k: number): LaughOver | null => {
  const at = laughOverTicks(s.lineId, s.lineSince, k, s.lineUntil);
  if (!at) return null;
  if (s.action === "laugh" && tick < s.actionUntil) return null;
  const T = Math.floor(tick / k) * k;
  if (T < at.from || T >= at.end) return null;
  const size = T < at.stop ? 1 : 1 - (T - at.stop) / (at.end - at.stop);
  return size > 0 ? { step: (T - at.from) / k, size } : null;
};

/** True on a tick the body laughs at its whole size: his action is the laugh, or the laugh is laid over his action whole. (What a reader of "the body's laugh" counts; the falling end is not counted.) */
export const laughWholeAt = (s: Readonly<LaughSlice>, tick: number, k: number): boolean =>
  (s.action === "laugh" && tick < s.actionUntil) || laughOverOf(s, tick, k)?.size === 1;

// WHAT A DRAWER LAYS OVER THE ACTION HE IS IN (src/scenes/men/laughover.ts lays it on the bones; kept here, where no
// three.js is loaded, so that a man's system can sum his drawn head with it: src/scenes/men/headsum.ts).
/** What a drawer reads of a man's slice for the overlay. */
export interface OverBefore {
  action: string;
  variant: number;
  since: number;
  line?: string | null;
  lineSince?: number;
}
export interface OverSlice extends LaughSlice {
  before: OverBefore | null;
}

export interface LaidOver {
  name: string;
  step: number;
  size: number;
  /** True: past the clip's last step its last step is held (the laugh he was in goes on and ends); else the clip goes round. */
  held?: boolean;
}

/**
 * What a drawer lays on a tick; null: nothing. The clip and its step go on from the laugh he was in where the
 * action before this one was this row's laugh (the laugh's end, B1581 (3); a laugh the game's action cut); where
 * it was not (an action of the game held him from before the row's first beat, B1581 (2)) the clip is picked by
 * the row's first tick and its steps are counted from the step the laugh would have begun on.
 */
export const laidOverOf = (s: Readonly<OverSlice>, tick: number, k: number, clipOf: (variant: number, was: Readonly<OverBefore> | null) => string | null): LaidOver | null => {
  const over = laughOverOf(s, tick, k);
  if (!over) return null;
  // The laugh he was in under this line: begun on the row's own beat, or sooner by the game's own reaction to
  // the line (MEASURED seed 1987 tick 51684, D2.38 begun 51680: taken for another clip before this, Sal's head
  // went 0.39 rad in one step at the laugh's end).
  const was = s.before && s.before.action === "laugh" && s.before.since >= s.lineSince ? s.before : null;
  // `clipOf` is given the laugh he was in: the drawer answers the clip that laugh played (a line's own act where
  // the laugh began with its line: MEASURED the same night, Sal under D2.38 plays `sal.act.D2.38.1`; with the
  // puppet's laugh clip laid in its place his head went 0.3897 rad in the step the game cut the laugh).
  const name = clipOf(was ? was.variant : Math.floor(s.lineSince / k), was);
  if (name === null) return null;
  return was ? { name, step: Math.floor((Math.floor(tick / k) * k - was.since) / k), size: over.size, held: true } : { name, step: over.step, size: over.size };
};
