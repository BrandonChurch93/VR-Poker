// THE BEATS OF THE ROWS THE BODY LAUGHS ON (the lead's B1549 (2), B1556 (1), B1560 (3), (4), B1566 (3), Dec 6, 2026).
//
//   npx tsx src/scenes/men/laughbeats.tool.ts            writes src/scenes/men/laughbeats.json
//   npx tsx src/scenes/men/laughbeats.tool.ts --check    exits 1 where the table is not what the tree's face files give
//
// The puppet steps with the game and cannot wait for a file: what it needs of each row's face file
// (public/faces/<row>.json, the faces' pipeline's) is written here into a table it reads at once. For each row
// of ROWS: the ticks of its beats from the row's first tick (the file's `accents` of kind "beat", at the
// file's own rate, in the clock's 60 a second), the tick its sound ends on (`seconds`), and for a row of kind
// line the tick its last letter ends on (`words`).
// A FACE FILE WITH NO SOUND (`silent`: the pipeline's stand-in, made before the row's sound was) is written
// with `silent: true` and the check passes over it: its beats are nobody's laugh. On a tree that holds the
// sounds every row is read; on a branch that holds the faces of an older join, the table is the one made on the
// tree named in it (`made`), and the check holds the rows whose sound's hash is the same.
// A ROW THAT GOT ITS SOUND IS NOT PASSED OVER (the lead's B4715 (2)(a), Dec 8, 2026: "the table's check exits 1 on
// a row it passes over whose face file has a sound of its own that the table does not hold"). Before this the
// check passed over every row whose file was made from another sound than the table's, and exited 0: when the
// sound's owner shipped D2.r02 (his e237e763) the tree's face file was made from that sound, the table kept the
// row as the silent stand-in, the body laid no laugh under it (src/scenes/men/laughs.ts lays none on a silent
// row), and the check said "2 passed over, 0 wrong" (MEASURED Dec 8, 2026, 11:24 PM MT on the faces' 2235cea2:
// D2.r02 and F1.05; tests/men.laughsaid red on Sal's D2.r02, seeds 1987 and 3). Now such a row is WRONG: the
// table is to be made again on that tree. Still passed over: a row the tree has no file for, a row whose file
// in the tree is silent where the table holds a sound, and a row whose file names no sound.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

/**
 * The rows of the list (B1556 (1): 19) and the three rows of kind line of B1560 (3).
 * D2.r04 (Vince's one breath out through the nose, the cue that ships F1.17) is NOT a row: a breath, not a laugh
 * (the lead's B1549: a row is in at 2 or more voiced pulses; his B4063, Dec 8, 2026, on the sound's owner's measure
 * of the take as it ships: 0.740 s, one level pulse at 165 ms, 0 voiced frames of 61). Under it the body lays no
 * laugh; tests/men.breathrow reads that.
 */
export const ROWS = [
  "F1.01", "F1.02", "F1.03", "F1.04", "F1.05", "F1.31", "F1.32", "F1.33", "F1.34", "F1.35", "D2.106",
  "B2.r01", "D1.r01", "D2.r02", "D1.r03", "G5.r01", "B6.r01", "D1.r02", "C10.r01",
  "D2.10", "D2.38", "D2.78",
] as const;

export interface BeatRow {
  /** The hash of the sound the face file was made from (`made.sound`); null: none. */
  sound: string | null;
  /** True: the file is the pipeline's stand-in for a row with no sound yet. */
  silent: boolean;
  /** "line": the row has words; "sound": it has none. */
  kind: "line" | "sound";
  /** Ticks from the row's first tick. */
  beats: number[];
  /** The tick the sound ends on. */
  end: number;
  /** The tick the last letter ends on; null: the row has no words. */
  letters: number | null;
}
export interface BeatTable { made: string; rows: Record<string, BeatRow> }

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const TABLE = join(ROOT, "src", "scenes", "men", "laughbeats.json");

/** One row read from its face file; null where the tree has no file for it. */
export const readRow = (id: string, root = ROOT): BeatRow | null => {
  const p = join(root, "public", "faces", `${id}.json`);
  if (!existsSync(p)) return null;
  const f = JSON.parse(readFileSync(p, "utf8")) as {
    kind?: string; silent?: boolean; seconds?: number; hz?: number;
    made?: { sound?: string | null };
    accents?: [string, number, ...unknown[]][];
    words?: [number, number, string][];
  };
  const hz = f.hz ?? 60;
  const tick = (frame: number): number => Math.round((frame * 60) / hz);
  const words = f.words ?? [];
  return {
    sound: f.made?.sound ?? null,
    silent: f.silent === true,
    kind: f.kind === "line" ? "line" : "sound",
    beats: (f.accents ?? []).filter((a) => a[0] === "beat").map((a) => tick(a[1])),
    end: Math.round((f.seconds ?? 0) * 60),
    letters: words.length ? tick(words[words.length - 1]![1]) : null,
  };
};

export const readTable = (): BeatTable => JSON.parse(readFileSync(TABLE, "utf8")) as BeatTable;

/** The rows of the table that are not what the tree's face files give. A row whose file in the tree is silent where the table holds a sound, or names no sound, is passed over and named; a row whose file is made from a sound the table does not hold is wrong (B4715 (2)(a)). */
export const checkTable = (table: BeatTable, root = ROOT): { wrong: string[]; passedOver: string[]; held: string[] } => {
  const wrong: string[] = [], passedOver: string[] = [], held: string[] = [];
  for (const id of ROWS) {
    const now = readRow(id, root), was = table.rows[id];
    if (!was) { wrong.push(`${id}: not in the table`); continue; }
    if (!now) { passedOver.push(`${id}: no face file in this tree`); continue; }
    if (now.silent && !was.silent) { passedOver.push(`${id}: this tree's face file has no sound`); continue; }
    if (now.sound !== was.sound && !now.silent && now.sound !== null) { wrong.push(`${id}: this tree's face file is made from a sound the table does not hold (${now.sound} here, ${was.sound} in the table): the table is to be made again`); continue; }
    if (now.sound !== was.sound) { passedOver.push(`${id}: this tree's face file is made from another sound (${now.sound} here, ${was.sound} in the table)`); continue; }
    if (JSON.stringify(now) !== JSON.stringify(was)) wrong.push(`${id}: the table ${JSON.stringify(was)}, the file ${JSON.stringify(now)}`);
    else held.push(id);
  }
  return { wrong, passedOver, held };
};

const main = (): void => {
  const args = process.argv.slice(2);
  if (args.includes("--check")) {
    const r = checkTable(readTable());
    for (const l of r.passedOver) console.log(`passed over: ${l}`);
    for (const l of r.wrong) console.log(`WRONG: ${l}`);
    console.log(`laughbeats: ${r.held.length} rows the same as the tree's face files, ${r.passedOver.length} passed over, ${r.wrong.length} wrong`);
    process.exit(r.wrong.length ? 1 : 0);
  }
  const i = args.indexOf("--made");
  const rows: Record<string, BeatRow> = {};
  for (const id of ROWS) {
    const r = readRow(id);
    if (!r) throw new Error(`no face file for ${id}`);
    rows[id] = r;
  }
  const table: BeatTable = { made: i >= 0 ? args[i + 1]! : "this tree", rows };
  writeFileSync(TABLE, JSON.stringify(table, null, 1).replace(/\[\s+([^\]]*?)\s+\]/g, (_m, a: string) => `[${a.replace(/\s+/g, " ")}]`) + "\n");
  console.log(`wrote ${TABLE}: ${Object.keys(rows).length} rows, ${Object.values(rows).filter((r) => r.silent).length} of them silent`);
};
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
