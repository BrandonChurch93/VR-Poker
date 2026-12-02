// Caption timing, as far as kit/11-TALK.md, section 6, sets it without sound.
// A spoken line with no voice file plays silent: its caption shows for the line's length in
// characters divided by talk.silentCharactersPerSecond, and never less than talk.silentMinimumSeconds.
// Wordless sounds and cues get no caption. A line that is cut off loses its caption with it.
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
 * of the line's time by characters (with a voice file, the file's timing data sets the shares instead:
 * NOT BUILT, by the lead's word of Dec 2, 2026 it waits for the checked timing of kit/addenda/009, section 4,
 * in the shipped manifest; nothing here may read the service's own letter times).
 * Positions are given, never the words, so no line's text is copied anywhere.
 */
export const captionParts = (lineId: string, startTick: number, endTick: number, c: ShowcaseConfig = config): CaptionPart[] => {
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
