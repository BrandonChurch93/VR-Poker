// Caption timing, as far as kit/11-TALK.md, section 6, sets it without sound.
// A spoken line with no voice file plays silent: its caption shows for the line's length in
// characters divided by talk.silentCharactersPerSecond, and never less than talk.silentMinimumSeconds.
// Wordless sounds and cues get no caption. A line that is cut off loses its caption with it.
// "With a voice file the caption follows the file's own timing data": the checked word times of
// kit/addenda/009, section 4 (public/audio/manifest.json, items[row].timing), where the row passed the check.
import { config, type ShowcaseConfig } from "../core/config";
import { measureText } from "../ui/lettering/lettering";
import { LINE } from "./data";
import { TUNING } from "./tuning";

/** Single consistent maximum row width in capital-letter heights (matches CAPTION_MAX_ROW_CAPS in src/ui/cards.ts, B401 1e). */
const MAX_ROW_CAPS = 14.5;
const rowFits = (text: string, a: number, b: number, maxChars: number): boolean =>
  b - a <= maxChars && measureText(text.slice(a, b), 100) / 100 <= MAX_ROW_CAPS;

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
/** Breaks a slice `text.slice(from, to)` into `[start, end]` row spans fitting both `width` chars and `MAX_ROW_CAPS` rendered width (B401 1e). */
const wrapSpan = (text: string, from: number, to: number, width: number): [number, number][] => {
  const rows: [number, number][] = [];
  let rowStart = from;
  let lastSpace = -1;
  for (let i = from; i <= to; i++) {
    const end = i === to;
    if (!rowFits(text, rowStart, i, width) && lastSpace > rowStart) {
      rows.push([rowStart, lastSpace]);
      rowStart = lastSpace + 1;
      lastSpace = -1;
    }
    if (!end && text[i] === " ") lastSpace = i;
    if (end && rowStart < to) rows.push([rowStart, to]);
  }
  if (rows.length !== 2) return rows;
  // Balance a two-row slice so the shorter row is as close to the longer as words allow,
  // avoiding a lone short dangling word at the end of row 1 or a 1-word orphan on row 2.
  let bestSplit = rows[0][1];
  let bestScore = Infinity;
  for (let i = from + 1; i < to - 1; i++) {
    if (text[i] !== " ") continue;
    if (!rowFits(text, from, i, width) || !rowFits(text, i + 1, to, width)) continue;
    const w1 = measureText(text.slice(from, i), 100) / 100;
    const w2 = measureText(text.slice(i + 1, to), 100) / 100;
    if (w1 <= 0 || w2 <= 0) continue;
    const left = text.slice(from, i);
    const right = text.slice(i + 1, to);
    const leftWords = left.split(" ");
    const rightWords = right.split(" ");
    const lastLeftWord = leftWords[leftWords.length - 1];
    let score = Math.abs(w1 - w2) * 2;
    // Avoid a 1-word row when a multi-word split exists.
    if (leftWords.length < 2 || rightWords.length < 2) score += 24;
    // Avoid a lone dangling pronoun/article like "I", "a", "to" at the end of line 1.
    if (lastLeftWord.length <= 2 && /^[A-Za-z]+$/.test(lastLeftWord)) score += 14;
    // Small preference for breaking cleanly after punctuation (— , . ? ! ; :).
    if (/[.,?!;:\u2014]["'\u2019\u201d)]*$/.test(lastLeftWord)) score -= 5;
    if (score < bestScore) {
      bestScore = score;
      bestSplit = i;
    }
  }
  return [
    [from, bestSplit],
    [bestSplit + 1, to],
  ];
};

/**
 * Splits a spoken line into groups of at most `maxLines` rows of `width` characters.
 * When a line needs more than one plate, breaks between plates at a clause boundary (sentence end
 * `.?!` first, then `—` / `;` / `:` / `,`) so each plate reads as a complete phrase with no
 * mid-sentence cuts and no continuation dots. Never leaves a 1-word orphan plate when avoidable.
 */
const splitAtClauses = (text: string, width: number, maxLines: number): [number, number][][] => {
  const all = wrapSpan(text, 0, text.length, width);
  if (all.length <= maxLines) return [all];

  // Collect word boundary end positions in `text` (indices of spaces, plus text.length).
  const wordEnds: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === " ") wordEnds.push(i);
  }
  wordEnds.push(text.length);

  const groups: [number, number][][] = [];
  let start = 0;

  while (start < text.length) {
    const restRows = wrapSpan(text, start, text.length, width);
    if (restRows.length <= maxLines) {
      groups.push(restRows);
      break;
    }

    // Candidate cut positions (space indices strictly after `start` and before `text.length`).
    const cuts = wordEnds.filter((pos) => pos > start && pos < text.length);
    // Find the farthest cut whose slice fits in `maxLines` rows.
    let maxIdx = 0;
    for (let k = cuts.length - 1; k >= 0; k--) {
      if (wrapSpan(text, start, cuts[k], width).length <= maxLines) {
        maxIdx = k;
        break;
      }
    }

    // Avoid leaving a 1-word orphan in the remaining text when a 2+-word split fits.
    let upperIdx = maxIdx;
    if (upperIdx === cuts.length - 1 && upperIdx > 0) upperIdx--;

    const minPlatesLeft = (pos: number) => Math.ceil(wrapSpan(text, pos + 1, text.length, width).length / maxLines);
    const bestRemaining = minPlatesLeft(cuts[upperIdx]);

    // B1473 (4): A page does not end inside a phrase when a full stop, comma, or dash lies within its
    // last five words. Prefer the latest sentence boundary (. ? !), then clause boundary (— ; : ,)
    // within [1..upperIdx]; allow adding a plate when the boundary lies within the last 5 words.
    let chosenIdx = upperIdx;
    let bestRank = 0; // 2 = sentence end (. ? !), 1 = clause end (— ; : ,)
    for (let k = upperIdx; k >= 1; k--) {
      if (cuts.length - k < 1) continue; // need >= 2 words remaining
      const pos = cuts[k];
      const withinLast5 = upperIdx - k < 5;
      if (!withinLast5 && minPlatesLeft(pos) > bestRemaining) continue;
      const wordStart = k === 0 ? start : cuts[k - 1] + 1;
      const word = text.slice(wordStart, pos);
      const rank = /[.!?]["'\u2019\u201d)]*$/.test(word) ? 2 : /[;,:\u2014]["'\u2019\u201d)]*$/.test(word) ? 1 : 0;
      if (rank > bestRank) {
        bestRank = rank;
        chosenIdx = k;
        if (bestRank === 2) break;
      }
    }

    const cutPos = cuts[chosenIdx];
    groups.push(wrapSpan(text, start, cutPos, width));
    start = cutPos + 1;
  }

  return groups;
};

export const captionParts = (lineId: string, startTick: number, endTick: number, c: ShowcaseConfig = config, times: readonly WordTime[] | null = wordTimesOf(lineId)): CaptionPart[] => {
  const row = LINE.get(lineId);
  if (!row || row.kind !== "line") return [];
  const text = row.spoken;
  const width = c.captions.charactersPerLine;
  const groups = splitAtClauses(text, width, c.captions.maxLines);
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
