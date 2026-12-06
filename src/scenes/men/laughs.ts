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
