// The words the buyer's loop sends for the one remake of a sound take (kit/12-SOUND.md, section 4): the row's own
// prompt and one sentence on what the check missed. Pure: no file is read and no call is made here.
// `sound/sounds.json` is not edited; the remake's words are written in the row's record only.
import { DESCRIPTION_CHECK, descriptionRemakeWords } from "./described.mjs";
import { NAMED_APART } from "./pieces.mjs";

/** The sentence added when a `perf` take failed `separate pieces`. */
export const SEPARATE_SENTENCE = "Each one is separate: after each, complete silence for a full second before the next.";
/** The sentence added when a take failed `one sound, no hole`, for every row but the eight of NAMED_APART. */
export const ONE_SOUND_SENTENCE = "One single continuous sound from start to finish, with no pause in it.";
/**
 * The manager's call M48 (Dec 2, 2026, 10:04 AM MT), word for word: for the eight rows whose own words name sounds
 * apart in time (NAMED_APART: M44 and M47), "the remake of a take that failed "one sound, no hole" does not get the
 * buyer's sentence. It gets this one in its place, after the row's own words, the same for all eight". "Nothing else
 * of the remake changes, and no word of the row in sound/sounds.json changes (M44)."
 */
export const NAMED_APART_SENTENCE = "Every sound named here is heard, each closely after the one before, with no long silence between them.";

/** The remake's words for a row and the check its take failed; null where the row's own words are sent again. */
export const remakeWords = (row, failed) => {
  if (/separate pieces/.test(failed)) return `${row.prompt} ${SEPARATE_SENTENCE}`;
  if (/one sound, no hole/.test(failed)) return `${row.prompt} ${NAMED_APART[row.id] ? NAMED_APART_SENTENCE : ONE_SOUND_SENTENCE}`;
  if (failed.includes(DESCRIPTION_CHECK)) return descriptionRemakeWords(row);
  return null;
};
