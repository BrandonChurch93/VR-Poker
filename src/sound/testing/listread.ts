// THE LIST READ IN NODE (the manager's M100, points 2 and 4; the lead's ruling of Dec 2, 2026).
//
// The page reads the sound's list before a night in a capture (src/main.ts, `start`: `await
// sound.prepareList()`, then `loadWordTimes()`), so every line that has a voice file lasts its file's
// length. A night made in Node by `startNight` with no list read gives every line its silent length:
// it is another night, with other ticks. `readTheList()` does in Node what the page does, with the list
// read from `public/` on disk in place of the page's fetch.
//
// THE ONE FUNCTION FOR THE BUILD. Every tool and test that makes a night or a take in Node and wants the
// page's night calls it once, before `startNight`:
//
//   import { readTheList } from "../src/sound/testing/listread";
//   const read = await readTheList();          // throws when the list is not read
//   console.log(read.said);                    // "THE LIST READ: 76 of 657 lines ..."
//
// It leaves `globalThis.fetch` as it found it. It cannot be undone in the same process: the page's
// sound (`sound` of src/sound/index.ts) keeps the list once read, as on the page. A tool that wants
// Node's old night (silent lengths) does not call it and says so with `silentLengths()`.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { wordTimesList } from "../../capture/wordtimes";
import { useWordTimes } from "../../talk/captions";
import { LINE } from "../../talk/data";
import { sound } from "../index";
import { MANIFEST_URL } from "../loader";

/** The two ways a night's lines are timed, in the words every number of a night carries (M100, point 4). */
export const LIST_READ = "the list read";
export const SILENT_LENGTHS = "silent lengths";
export type LinesTimed = typeof LIST_READ | typeof SILENT_LENGTHS;

export interface ListRead {
  /** "the list read" or "silent lengths". */
  timed: LinesTimed;
  /** Items of the sound's list (0 with silent lengths). */
  items: number;
  /** Lines of the script. */
  lines: number;
  /** Lines that last their voice file's length: the sound gives them seconds from the list. */
  linesTimed: number;
  /** Lines the sound gives word times for, and how many of them the captions kept (the checked ones). */
  wordRows: number;
  wordKept: number;
  /** True when the word times were handed to the captions, as the page does. */
  wordTimes: boolean;
  /** One printed line that says all of it. */
  said: string;
}

export interface ReadOptions {
  /** The repo's root; left out: found from this file's own place. */
  root?: string;
  /** False: the list alone, the word times not handed to the captions. Only for measuring what they move. */
  wordTimes?: boolean;
}

const here = dirname(fileURLToPath(import.meta.url));
const rootOfRepo = resolve(here, "../../..");

/** How many lines last a voice file's length now, by the page's sound. */
export const countTimed = (): { lines: number; linesTimed: number } => {
  let lines = 0;
  let linesTimed = 0;
  for (const id of LINE.keys()) {
    lines++;
    if (sound.lineSeconds(id) !== undefined) linesTimed++;
  }
  return { lines, linesTimed };
};

/** What a tool that reads no list says of its night. Throws when the list was read in this process after all. */
export const silentLengths = (): ListRead => {
  const { lines, linesTimed } = countTimed();
  if (linesTimed) throw new Error(`The night was asked with ${SILENT_LENGTHS}, but the sound's list is already read in this process: ${linesTimed} of ${lines} lines last their files' lengths.`);
  return { timed: SILENT_LENGTHS, items: 0, lines, linesTimed: 0, wordRows: 0, wordKept: 0, wordTimes: false, said: `SILENT LENGTHS: no list is read, 0 of ${lines} lines are timed from the list; every line lasts its silent length (Node's old night, not the page's).` };
};

/**
 * Reads the sound's list from `public/` on disk and hands the word times to the captions, as the page
 * does before a night in a capture. Throws when the list is not read or times no line.
 */
export const readTheList = async (options: ReadOptions = {}): Promise<ListRead> => {
  const root = options.root ?? rootOfRepo;
  const g = globalThis as { fetch?: unknown };
  const had = Object.getOwnPropertyDescriptor(g, "fetch");
  const real = g.fetch as ((...args: unknown[]) => unknown) | undefined;
  let asked = 0;
  // The stand-in answers the list's own address from disk and hands every other address to the real fetch.
  const standIn = async (url: unknown, ...rest: unknown[]) => {
    if (String(url) !== MANIFEST_URL) {
      if (!real) throw new Error(`No fetch in this Node for ${String(url)}.`);
      return real(url, ...rest);
    }
    asked++;
    const bytes = readFileSync(join(root, "public", MANIFEST_URL));
    return { ok: true, status: 200, headers: { get: (name: string) => (name.toLowerCase() === "content-type" ? "application/json" : null) }, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
  };
  let list: Awaited<ReturnType<typeof sound.prepareList>>;
  Object.defineProperty(g, "fetch", { value: standIn, writable: true, configurable: true, enumerable: had?.enumerable ?? true });
  try {
    list = await sound.prepareList();
  } finally {
    // As it was found: the same property, or none.
    if (had) Object.defineProperty(g, "fetch", had);
    else delete g.fetch;
  }
  if (!list) throw new Error(`The sound's list was not read from ${join(root, "public", MANIFEST_URL)}${asked ? "" : " (the sound asked for no list: it had failed to read one earlier in this process)"}. A night made now would have ${SILENT_LENGTHS}.`);
  const wordTimes = options.wordTimes !== false;
  const kept = wordTimes ? useWordTimes(wordTimesList(LINE.keys(), (lineId) => sound.lineTiming(lineId))) : { rows: 0, kept: 0 };
  const { lines, linesTimed } = countTimed();
  if (!linesTimed) throw new Error(`The sound's list was read (${Object.keys(list.items).length} items) but it times no line of ${lines}. A night made now would have ${SILENT_LENGTHS}.`);
  const items = Object.keys(list.items).length;
  return {
    timed: LIST_READ,
    items,
    lines,
    linesTimed,
    wordRows: kept.rows,
    wordKept: kept.kept,
    wordTimes,
    said: `THE LIST READ (${items} items, from public/${MANIFEST_URL} on disk): ${linesTimed} of ${lines} lines last their voice files' lengths, as on the page in a capture; ${wordTimes ? `word times of ${kept.rows} lines handed to the captions, ${kept.kept} kept` : "the word times NOT handed to the captions"}.`,
  };
};
