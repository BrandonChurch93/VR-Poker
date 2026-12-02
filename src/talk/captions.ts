// Caption timing, as far as kit/11-TALK.md, section 6, sets it without sound.
// A spoken line with no voice file plays silent: its caption shows for the line's length in
// characters divided by talk.silentCharactersPerSecond, and never less than talk.silentMinimumSeconds.
// Wordless sounds and cues get no caption. A line that is cut off loses its caption with it.
// "With a voice file the caption follows the file's own timing data": the checked word times of
// kit/addenda/009, section 4 (public/audio/manifest.json, items[row].timing), where the row passed the check.
import { config, type ShowcaseConfig } from "../core/config";
import { LINE } from "./data";
import { TUNING } from "./tuning";

/** Seconds a row lasts while it has no voice file. */
export const silentSeconds = (lineId: string, c: ShowcaseConfig = config): number => {
  const row = LINE.get(lineId);
  if (!row) throw new Error(`talk: no row ${lineId} in script/lines.json`);
  if (row.kind !== "line") return TUNING.wordlessSeconds;
  return Math.max(c.talk.silentMinimumSeconds, row.spoken.length / c.talk.silentCharactersPerSecond);
};

/** Has this row a caption at all? Only spoken lines do. */
export const hasCaption = (lineId: string): boolean => LINE.get(lineId)?.kind === "line";

/** One word of a voice file: its letters as they stand in the row's spoken words, and its seconds into the file. */
export interface WordTime {
  w: string;
  start: number;
  end: number;
}

// The checked word times of the page, by row. Empty until the page has read the list of sounds
// (useWordTimes): a night with no list, and every test that gives none, shares the parts out by characters.
let wordTimes: ReadonlyMap<string, readonly WordTime[]> = new Map();

/**
 * Reads the checked word times out of the list of sounds as it came off the wire
 * (items[row].timing = { passed, words: [{ w, start, end }] }). Only rows with `passed` true are kept:
 * a row that did not pass, or has no timing, is shared out by characters as before. The older field
 * `words: { start, end }` of the per-file records is not read anywhere. Null or anything unreadable
 * empties the store. Returns how many rows carry timing and how many of them are kept.
 */
export const useWordTimes = (list: unknown): { rows: number; kept: number } => {
  const kept = new Map<string, readonly WordTime[]>();
  let rows = 0;
  const items = typeof list === "object" && list !== null ? (list as { items?: unknown }).items : null;
  if (typeof items === "object" && items !== null) {
    for (const [id, item] of Object.entries(items as Record<string, unknown>)) {
      const timing = typeof item === "object" && item !== null ? (item as { timing?: unknown }).timing : null;
      if (typeof timing !== "object" || timing === null) continue;
      rows++;
      const t = timing as { passed?: unknown; words?: unknown };
      if (t.passed !== true || !Array.isArray(t.words) || !t.words.length) continue;
      const words = t.words as { w?: unknown; start?: unknown; end?: unknown }[];
      if (!words.every((x) => typeof x === "object" && x !== null && typeof x.w === "string" && typeof x.start === "number" && typeof x.end === "number" && Number.isFinite(x.start) && Number.isFinite(x.end))) continue;
      kept.set(id, words.map((x) => ({ w: x.w as string, start: x.start as number, end: x.end as number })));
    }
  }
  wordTimes = kept;
  return { rows, kept: kept.size };
};

/** The checked word times of a row, or null where it has none that passed. */
export const wordTimesOf = (lineId: string): readonly WordTime[] | null => wordTimes.get(lineId) ?? null;

/**
 * Where each timed word stands in the row's spoken words, as character positions, found in order.
 * Null when a word is not found: the row is then shared out by characters.
 */
const placesOfWords = (text: string, words: readonly WordTime[]): number[] | null => {
  const places: number[] = [];
  let at = 0;
  for (const word of words) {
    const i = text.indexOf(word.w, at);
    if (i < 0) return null;
    places.push(i);
    at = i + word.w.length;
  }
  return places;
};

export interface CaptionPart {
  /** Where the part starts and ends in the line's words, as character positions. */
  from: number;
  to: number;
  /** The part's rows on the card: character positions of each row. */
  rows: [number, number][];
  startTick: number;
  endTick: number;
}

/**
 * The parts a line's caption is shown in. A line that fits captions.maxLines rows of
 * captions.charactersPerLine is one part. A longer one is shown in parts, each for its share
 * of the line's time by characters.
 * With checked word times (`times`: the row passed the check of kit/addenda/009, section 4) the parts
 * follow the voice file: each part starts on the tick its first word starts in the file, the first part
 * too, so a line that opens with a wordless sound shows no words before the first word is said. A part
 * ends where the next starts, and the last ends with the line. Where the row has no checked times, or a
 * timed word is not found in the row's words, the shares are by characters as before.
 * A take and live play call this with the same times, so a video's captions and the game's agree.
 * Positions are given, never the words, so no line's text is copied anywhere.
 */
export const captionParts = (lineId: string, startTick: number, endTick: number, c: ShowcaseConfig = config, times: readonly WordTime[] | null = wordTimesOf(lineId)): CaptionPart[] => {
  const row = LINE.get(lineId);
  if (!row || row.kind !== "line") return [];
  const text = row.spoken;
  const width = c.captions.charactersPerLine;
  // Break into rows at spaces. A word longer than a row gets a row of its own.
  const rows: [number, number][] = [];
  let rowStart = 0;
  let lastSpace = -1;
  for (let i = 0; i <= text.length; i++) {
    const end = i === text.length;
    if (!end && text[i] === " ") lastSpace = i;
    if (i - rowStart >= width && lastSpace > rowStart && !end) {
      rows.push([rowStart, lastSpace]);
      rowStart = lastSpace + 1;
      lastSpace = -1;
    }
    if (end && rowStart < text.length) rows.push([rowStart, text.length]);
  }
  // The rows go into parts of captions.maxLines rows. No part is one word alone where the line has more
  // than one row: when the last part would be a single row of a single word, the row before it goes with
  // it (rows 1, 2 | 3 become 1 | 2, 3). The rows themselves and their length stay as they are.
  const groups: [number, number][][] = [];
  for (let r = 0; r < rows.length; r += c.captions.maxLines) groups.push(rows.slice(r, r + c.captions.maxLines));
  const last = groups[groups.length - 1];
  const before = groups[groups.length - 2];
  if (before && before.length > 1 && last.length === 1 && last.length < c.captions.maxLines && !text.slice(last[0][0], last[0][1]).includes(" ")) last.unshift(before.pop()!);
  const parts: CaptionPart[] = groups.map((group) => ({ from: group[0][0], to: group[group.length - 1][1], rows: group, startTick: 0, endTick: 0 }));
  const length = Math.max(1, text.length);
  const span = endTick - startTick;
  const places = times ? placesOfWords(text, times) : null;
  if (times && places && endTick > startTick) {
    // By the words' own times. The first word of a part is the first timed word at or after its start.
    let floor = startTick;
    parts.forEach((p) => {
      const first = places.findIndex((at) => at >= p.from);
      const tick = first < 0 ? endTick : startTick + Math.round(times[first].start * c.clock.tickHz);
      // Never before the part before it, never after the line's end.
      p.startTick = Math.min(endTick, Math.max(floor, tick));
      floor = p.startTick;
    });
    parts.forEach((p, i) => {
      p.endTick = i === parts.length - 1 ? endTick : parts[i + 1].startTick;
    });
    return parts;
  }
  parts.forEach((p, i) => {
    p.startTick = i === 0 ? startTick : startTick + Math.round((p.from / length) * span);
    p.endTick = i === parts.length - 1 ? endTick : startTick + Math.round((parts[i + 1].from / length) * span);
  });
  return parts;
};

/**
 * The tick at which a line being said can be stopped: the end of the word being said
 * (kit/11-TALK.md, section 4, Interruption). Without a voice file the words are spread evenly
 * over the line's time by characters. The caption ends on the same tick.
 */
export const endOfWordTick = (lineId: string, startTick: number, endTick: number, now: number): number => {
  const row = LINE.get(lineId);
  if (!row || row.kind !== "line" || endTick <= startTick) return Math.min(Math.max(now, startTick), endTick);
  const text = row.spoken;
  const at = Math.floor(((now - startTick) / (endTick - startTick)) * text.length);
  let space = text.indexOf(" ", Math.max(0, at));
  if (space < 0) space = text.length;
  return Math.min(endTick, Math.max(now, startTick + Math.ceil((space / text.length) * (endTick - startTick))));
};
