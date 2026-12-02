// What the game knows about every sound before a file is loaded: the planner's list
// (sound/sounds.json, read only) and the music of the config. Nothing here is a number of the build's.
import soundsRaw from "../../sound/sounds.json";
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
 * How many pieces a sound has, and in what order they run from the softest to the hardest.
 * With no list of shipped files it is the planner's own count, in the order the pieces were cut.
 * `bookFromManifest` (src/sound/manifest.ts) gives the count and the order of the files that ship.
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
      r = row ? Array.from({ length: row.pieces }, (_, i) => i) : [];
      plain.set(id, r);
    }
    return r;
  },
};
