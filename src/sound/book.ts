// What the game knows about every sound before a file is loaded: the planner's list
// (sound/sounds.json, read only) and the music of the config. Nothing here is a number of the build's.
import soundsRaw from "../../sound/sounds.json";
import rankedRaw from "./ranked.json";
import { config, type ShowcaseConfig } from "../core/config";
import { bedIdsFrom } from "./levels";

export type SoundKind = "loop" | "one" | "perf";
export interface SoundRow {
  id: string;
  group: string;
  /** 1 beds, 2 key events, 3 secondary sounds: the order of buying, and of loading. */
  order: number;
  kind: SoundKind;
  seconds: number;
  /** How many pieces the list itself promises: `keep` pieces of a perf, both takes of a two-take one. */
  pieces: number;
  loop: boolean;
}

const rows = (soundsRaw as { sounds: { id: string; group: string; order: number; kind: string; seconds: number; takes: number; keep: number; loop: boolean }[] }).sounds;

/** Every row of sound/sounds.json by id. */
export const SOUND: ReadonlyMap<string, SoundRow> = new Map(
  rows.map((r) => [
    r.id,
    {
      id: r.id,
      group: r.group,
      order: r.order,
      kind: r.kind as SoundKind,
      seconds: r.seconds,
      // kit/12-SOUND.md, section 4: a perf is cut into at least `keep` pieces; a one with two takes keeps both.
      pieces: r.kind === "perf" ? Math.max(1, r.keep) : r.kind === "one" ? Math.max(1, r.takes) : 1,
      loop: r.kind === "loop",
    },
  ]),
);

/** The ids of the beds: the one rule of src/sound/levels.ts (`isBedRow`) over the planner's list. */
export const BED_IDS: ReadonlySet<string> = bedIdsFrom(rows);

/** The radio's pieces and Donnie's tape, by id (config.music). */
export const musicIds = (c: ShowcaseConfig = config): string[] => [...c.music.radio.map((p) => p.id), c.music.tape.id];
export const musicSeconds = (id: string, c: ShowcaseConfig = config): number | undefined =>
  [...c.music.radio, c.music.tape].find((p) => p.id === id)?.seconds;

/**
 * THE TOOL-WRITTEN FILE (src/sound/ranked.json, `npm run sound:ranked`): read here and nowhere else.
 * It is in the code, so it is there from the first tick, in every mode, before any fetch.
 */
const written = rankedRaw as unknown as { orders: Record<string, number[]>; spans: Record<string, ([number, number, number] | null)[]> };

/**
 * How many pieces a sound has, and in what order they run from the softest to the hardest.
 *
 * `plannedBook` is the one book of the game, on the page and in the takes alike (the manager's call
 * M52, step 1). For a sound that ships it gives the order written in src/sound/ranked.json: the
 * pieces that ship, soft to hard by the shipped list's own `peakDb`. The file is in the code, so the
 * order is the same from tick 0 and no fetch can change a draw; nothing swaps the book after the
 * page's fetch (`useBook` of src/sound/log.ts is for tests). For a sound that does not ship yet it is
 * the planner's own count, in the order the pieces are cut.
 * `bookFromManifest` (src/sound/manifest.ts) reads the same order straight from a list of shipped
 * files; tests/livesound.ranked.test.ts holds the two to each other for every row of several pieces.
 */
export interface Book {
  /** The pieces of a sound from soft to hard, as piece numbers from 0. Empty: the id is not on the list. */
  ranked(id: string): readonly number[];
}

const plain = new Map<string, readonly number[]>();
export const plannedBook: Book = {
  ranked(id) {
    let r = plain.get(id);
    if (!r) {
      const row = SOUND.get(id);
      const order = Object.prototype.hasOwnProperty.call(written.orders, id) ? written.orders[id] : undefined;
      r = order ? Object.freeze([...order]) : row ? Array.from({ length: row.pieces }, (_, i) => i) : [];
      plain.set(id, r);
    }
    return r;
  },
};

/** Where a piece sounds inside its own file, in seconds from the top of the file. */
export interface SoundingSpan {
  /** The first sound. */
  start: number;
  /** The last sound: from here to `seconds` the file is silence (40 dB or more under its loudest peak). */
  end: number;
  /** The length of the whole file. */
  seconds: number;
}

/**
 * THE SOUNDING SPAN OF A SHIPPED SOUND (the manager's call M69, kit/addenda/014, section 3.5: "The
 * quiet ends when the siren's sound ends, by the file's own numbers"). No number is written by hand:
 * the span is the shipped list's own record of the piece, copied into src/sound/ranked.json by
 * `npm run sound:ranked` and held to the list by tests/livesound.ranked.test.ts. A new take moves it
 * with the next run of the tool.
 *
 * `piece` is the piece number from 0, as a row of the log has it in `take` (left out: piece 0, which
 * is the whole sound where it has one piece, as `street.siren_pass` has). Null: the id is not a
 * shipped sound, it is a loop, a line or a piece of music, or it has no such piece.
 *
 * A sound starts on the tick its row is written (`sounding`, src/sound/log.ts), at rate 1 unless the
 * row says otherwise. So a row written on tick T sounds from T + start * tickHz to T + end * tickHz.
 * It is the same in every mode and before the page has fetched anything.
 */
export const soundingSpanOf = (id: string, piece = 0): SoundingSpan | null => {
  const spans = Object.prototype.hasOwnProperty.call(written.spans, id) ? written.spans[id] : undefined;
  const s = spans && Number.isInteger(piece) ? spans[piece] : undefined;
  return s ? { start: s[0], end: s[1], seconds: s[2] } : null;
};
