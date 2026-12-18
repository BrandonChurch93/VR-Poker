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
const JOIN_OR_PREP = new Set([
  "and", "but", "because", "when", "where", "that",
  "with", "at", "on", "for", "of", "to", "in",
]);
const FORBIDDEN_END = new Set([...JOIN_OR_PREP, "a", "an", "the"]);
const cleanWord = (w: string): string =>
  w.replace(/^["'\u2018\u201c(]+|["'\u2019\u201d).?!,;:\u2014-]+$/g, "").toLowerCase();
const punctRankOf = (w: string): number =>
  /[.?!]["'\u2019\u201d)]*$/.test(w) ? 3 : /[,;:\u2014]["'\u2019\u201d)]*$/.test(w) ? 2 : 0;
const endsWithForbidden = (text: string, start: number, end: number): boolean => {
  const sp = text.lastIndexOf(" ", end - 1);
  const word = text.slice(sp >= start ? sp + 1 : start, end);
  if (punctRankOf(word) > 0) return false;
  return FORBIDDEN_END.has(cleanWord(word));
};
const startsWithJoinOrPrep = (text: string, start: number, to: number): boolean => {
  const sp = text.indexOf(" ", start);
  const word = text.slice(start, sp >= 0 && sp < to ? sp : to);
  return JOIN_OR_PREP.has(cleanWord(word));
};

/** Breaks a slice `text.slice(from, to)` into `[start, end]` row spans fitting both `width` chars and `MAX_ROW_CAPS` rendered width (B401 1e, B1601 3). */
const wrapSpan = (text: string, from: number, to: number, width: number): [number, number][] => {
  if (rowFits(text, from, to, width)) return [[from, to]];

  // If the slice fits cleanly in 2 rows, choose the best 2-row split under B1601 (3):
  // 1) never end row 1 on a listed word (joining word, preposition, or a/an/the) if any valid split avoids it;
  // 2) prefer ending at . ? ! , — where one lies inside the bound, else before a joining word or preposition;
  // 3) within the same tier, balance row widths and avoid 1-word rows.
  let bestSplit = -1;
  let bestForbidden = 2;
  let bestTier = -1;
  let bestScore = Infinity;
  for (let i = from + 1; i < to - 1; i++) {
    if (text[i] !== " ") continue;
    if (!rowFits(text, from, i, width) || !rowFits(text, i + 1, to, width)) continue;
    const w1 = measureText(text.slice(from, i), 100) / 100;
    const w2 = measureText(text.slice(i + 1, to), 100) / 100;
    if (w1 <= 0 || w2 <= 0) continue;
    const forbidden = endsWithForbidden(text, from, i) ? 1 : 0;
    const spPrev = text.lastIndexOf(" ", i - 1);
    const lastLeftWord = text.slice(spPrev >= from ? spPrev + 1 : from, i);
    const pRank = punctRankOf(lastLeftWord);
    const beforeJoin = !forbidden && startsWithJoinOrPrep(text, i + 1, to) ? 1 : 0;
    const tier = pRank > 0 ? pRank : beforeJoin; // 3 = .?!, 2 = ,—;:, 1 = before join/prep, 0 = other
    const leftWords = text.slice(from, i).split(" ");
    const rightWords = text.slice(i + 1, to).split(" ");
    let score = Math.abs(w1 - w2) * 2;
    if (leftWords.length < 2 || rightWords.length < 2) score += 24;
    if (lastLeftWord.length <= 2 && /^[A-Za-z]+$/.test(lastLeftWord)) score += 14;
    if (
      forbidden < bestForbidden ||
      (forbidden === bestForbidden && (tier > bestTier || (tier === bestTier && score < bestScore)))
    ) {
      bestForbidden = forbidden;
      bestTier = tier;
      bestScore = score;
      bestSplit = i;
    }
  }
  if (bestSplit >= 0) {
    return [
      [from, bestSplit],
      [bestSplit + 1, to],
    ];
  }

  // >2 rows: greedy wrap with B1601 (3) pullback so rows don't end on a forbidden word when avoidable.
  const rows: [number, number][] = [];
  let rowStart = from;
  let lastSpace = -1;
  for (let i = from; i <= to; i++) {
    const end = i === to;
    if (!rowFits(text, rowStart, i, width) && lastSpace > rowStart) {
      let cut = lastSpace;
      if (endsWithForbidden(text, rowStart, cut)) {
        let probe = text.lastIndexOf(" ", cut - 1);
        while (probe > rowStart) {
          if (!endsWithForbidden(text, rowStart, probe)) {
            cut = probe;
            break;
          }
          probe = text.lastIndexOf(" ", probe - 1);
        }
      }
      rows.push([rowStart, cut]);
      rowStart = cut + 1;
      lastSpace = -1;
      i = rowStart - 1;
      continue;
    }
    if (!end && text[i] === " ") lastSpace = i;
    if (end && rowStart < to) rows.push([rowStart, to]);
  }
  return rows;
};

/**
 * Splits a spoken line into groups of at most `maxLines` rows of `width` characters (B1601 3).
 * Ends each part at . ? ! , — where one lies inside the size's bound; else before a joining word
 * or preposition; never after a listed word (joining word, preposition, or a/an/the) when a valid
 * break fits inside the bound.
 */
const hasForbiddenRow = (text: string, rows: [number, number][]): boolean => {
  for (let i = 0; i < rows.length - 1; i++) {
    if (endsWithForbidden(text, rows[i][0], rows[i][1])) return true;
  }
  return false;
};

const splitAtClauses = (text: string, width: number, maxLines: number): [number, number][][] => {
  const all = wrapSpan(text, 0, text.length, width);
  if (all.length <= maxLines && !hasForbiddenRow(text, all)) return [all];

  const wordEnds: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === " ") wordEnds.push(i);
  }
  wordEnds.push(text.length);

  const groups: [number, number][][] = [];
  let start = 0;

  while (start < text.length) {
    const restRows = wrapSpan(text, start, text.length, width);
    if (restRows.length <= maxLines && !hasForbiddenRow(text, restRows)) {
      groups.push(restRows);
      break;
    }

    const cuts = wordEnds.filter((pos) => pos > start && pos < text.length);
    let maxIdx = 0;
    for (let k = cuts.length - 1; k >= 0; k--) {
      if (wrapSpan(text, start, cuts[k], width).length <= maxLines) {
        maxIdx = k;
        break;
      }
    }

    let upperIdx = maxIdx;
    if (upperIdx === cuts.length - 1 && upperIdx > 0) upperIdx--;

    const minPlatesLeft = (pos: number) => Math.ceil(wrapSpan(text, pos + 1, text.length, width).length / maxLines);
    const bestRemaining = minPlatesLeft(cuts[upperIdx]);

    // Rank every valid cut in [0..upperIdx]:
    // 1) avoid ending on a forbidden word (or producing a forbidden row end);
    // 2) keep the minimal remaining plate count when a clean break achieves it (never inflate 2 plates to 3);
    // 3) prefer . ? ! (rank 3), then , — ; : (rank 2), then before a joining word/preposition (rank 1), else clean word (rank 0);
    // 4) within the same rank, prefer latest cut with fewest remaining plates.
    let chosenIdx = upperIdx;
    let bestAllowed = -1; // 1 = no forbidden part/row end, 0 = fallback
    let bestMinimal = -1; // 1 = remPlates <= bestRemaining, 0 = extra plate
    let bestRank = -1;
    let bestPlates = Infinity;
    for (let k = upperIdx; k >= 0; k--) {
      if (cuts.length - k < 1) continue;
      const pos = cuts[k];
      const partRows = wrapSpan(text, start, pos, width);
      if (partRows.length > maxLines) continue;
      const partBad = endsWithForbidden(text, start, pos);
      const rowBad = partRows.some(([a, b]) => endsWithForbidden(text, a, b));
      const allowed = !partBad && !rowBad ? 1 : 0;
      const remPlates = minPlatesLeft(pos);
      const minimal = remPlates <= bestRemaining ? 1 : 0;
      const wordStart = k === 0 ? start : cuts[k - 1] + 1;
      const word = text.slice(wordStart, pos);
      const pRank = punctRankOf(word);
      const rank = pRank > 0 ? pRank : (!partBad && startsWithJoinOrPrep(text, pos + 1, text.length) ? 1 : 0);
      if (
        allowed > bestAllowed ||
        (allowed === bestAllowed &&
          (minimal > bestMinimal ||
            (minimal === bestMinimal &&
              (rank > bestRank ||
                (rank === bestRank && remPlates < bestPlates)))))
      ) {
        bestAllowed = allowed;
        bestMinimal = minimal;
        bestRank = rank;
        bestPlates = remPlates;
        chosenIdx = k;
        if (bestAllowed === 1 && bestMinimal === 1 && bestRank === 3) break;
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

/** A time of a voice file in ticks from the line's start, held to a millionth of a tick so a time that falls on a tick is that tick. */
const wordTick = (seconds: number, hz: number): number => Math.round(seconds * hz * 1e6) / 1e6;

/**
 * The tick at which a line being said can be stopped: the end of the word being said
 * (kit/11-TALK.md, section 4, Interruption). The caption ends on the same tick.
 * `times`: the checked word times of a line that is being said with its voice file (wordTimesOf). With them
 * the word is the file's own:
 *   - a word is being said on `now` when it has begun before `now` and has not ended by it; the stop is then
 *     the first tick on which it has ended;
 *   - where that tick would fall after the next word has begun (the two words touch in the file and the end is
 *     between two ticks), the stop is the tick before it, so that no part of the next word is said: at most
 *     one tick of the word's own end is given up, and the stop is never before `now`;
 *   - between two words, before the first and after the last, the stop is `now` itself.
 * Without them (no list of sounds read, no checked times for the row, a line said silent with its caption)
 * the words are spread evenly over the line's time by characters, as before the times were read.
 */
export const endOfWordTick = (lineId: string, startTick: number, endTick: number, now: number, times: readonly WordTime[] | null = null, c: ShowcaseConfig = config): number => {
  const row = LINE.get(lineId);
  if (!row || row.kind !== "line" || endTick <= startTick) return Math.min(Math.max(now, startTick), endTick);
  if (times) {
    const hz = c.clock.tickHz;
    const at = now - startTick;
    for (let i = 0; i < times.length; i++) {
      if (at <= wordTick(times[i].start, hz)) break;
      const ends = wordTick(times[i].end, hz);
      if (at >= ends) continue;
      const next = i + 1 < times.length ? wordTick(times[i + 1].start, hz) : Infinity;
      const stop = Math.ceil(ends) > next ? Math.floor(ends) : Math.ceil(ends);
      return Math.min(endTick, Math.max(now, startTick + stop));
    }
    return Math.min(endTick, Math.max(now, startTick));
  }
  const text = row.spoken;
  const at = Math.floor(((now - startTick) / (endTick - startTick)) * text.length);
  let space = text.indexOf(" ", Math.max(0, at));
  if (space < 0) space = text.length;
  return Math.min(endTick, Math.max(now, startTick + Math.ceil((space / text.length) * (endTick - startTick))));
};
