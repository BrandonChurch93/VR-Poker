// The ids of the script's rows, read from script/lines.json and never typed by hand,
// so the address's `line` and the review menu can refuse an id that does not exist.
import { LINE, LINES } from "./data";

/** Every row id of script/lines.json, in the file's order: spoken lines, wordless sounds and cues. */
export const LINE_IDS: readonly string[] = Object.freeze(LINES.map((row) => row.id));

/** Is this the id of a row of script/lines.json? Exact: no trimming and no change of case. */
export const isLineId = (id: unknown): id is string => typeof id === "string" && LINE.has(id);
