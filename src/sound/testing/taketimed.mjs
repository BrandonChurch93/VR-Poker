// HOW A TAKE'S LINES WERE TIMED, read off the take file's own head (the manager's call M100: every number
// of a night or a take says how its lines were timed: the list read, or silent lengths).
//   - A take made by a tool of this folder (npm run sound:nightguard -- --take-only) says it itself:
//     `linesTimed`, `linesTimedFromList`, `lines`.
//   - A take made by `npm run take` is made by the page in a capture, where the page reads the sound's list
//     before the night (src/main.ts): the list read. The take file holds no word on it, so here that is
//     STATED, not read from the file.
// Only the file's first bytes are read: a take is large, and the words stand before its rows.
import { closeSync, openSync, readSync } from "node:fs";

export const LIST_READ = "the list read";
export const SILENT_LENGTHS = "silent lengths";

/** { linesTimed, fromTheTake, linesTimedFromList, lines, said } for a take file or a parsed take. */
export const takeTimed = (take) => {
  let head = take;
  if (typeof take === "string") {
    const fd = openSync(take, "r");
    const bytes = Buffer.alloc(4096);
    const n = readSync(fd, bytes, 0, 4096, 0);
    closeSync(fd);
    const text = bytes.subarray(0, n).toString("utf8");
    const word = /"linesTimed":"([^"]+)"/.exec(text);
    const from = /"linesTimedFromList":(\d+)/.exec(text);
    const lines = /"lines":(\d+)/.exec(text);
    head = word ? { linesTimed: word[1], linesTimedFromList: from ? Number(from[1]) : null, lines: lines ? Number(lines[1]) : null } : {};
  }
  if (head && typeof head.linesTimed === "string") {
    const counts = head.linesTimedFromList == null ? "" : `; ${head.linesTimedFromList} of ${head.lines} lines timed from the list`;
    return { linesTimed: head.linesTimed, fromTheTake: true, linesTimedFromList: head.linesTimedFromList ?? null, lines: head.lines ?? null, said: `THE TAKE'S LINES: ${head.linesTimed.toUpperCase()} (the take says so${counts}).` };
  }
  return { linesTimed: LIST_READ, fromTheTake: false, linesTimedFromList: null, lines: null, said: `THE TAKE'S LINES: ${LIST_READ.toUpperCase()}, STATED and not read from the take: the take holds no word on it, and a take of npm run take is made by the page in a capture, where the page reads the sound's list (src/main.ts).` };
};
