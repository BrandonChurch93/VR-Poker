// lips_measured_by_key_of_the_tree_as_it_lies.mts (second builder): a PRINT, read-only. Run from the root of a tree of the join:
//   cd TREE && npx tsx .../second_builder/lips_measured_by_key_of_the_tree_as_it_lies.mts OUT.json [Donnie] [--dir FOLDER]
// (--dir is the tree's tool's own: the men's files are then read from FOLDER and not from public/assets/men/; nothing is laid in the tree.)
// It calls the tree's own measureLips (src/scenes/men/holds.tool.ts, not changed) for the man and both sets, as the row
// "lips.measured.json is what is read from his head and body files now" of tests/scene.men.holds.test.ts does, and says BY KEY
// which of the record's keys (src/scenes/men/lips.measured.json) read another value now, with both values. It writes no file
// of the tree, judges nothing, mends nothing. The record's key "head" is the head file's sha256.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const out = process.argv[2]; const who = process.argv[3] ?? "Donnie";
const tool = await import(pathToFileURL(resolve(process.cwd(), "src/scenes/men/holds.tool.ts")).href);
const sha = (f: string): string => createHash("sha256").update(readFileSync(f)).digest("hex");
const onDisk = JSON.parse(readFileSync(tool.LIPS_FILE, "utf8"));
const rows = JSON.parse(readFileSync(tool.glassFileOf(who), "utf8")).performances;
const leaves = (o: unknown, p: string, into: Record<string, string>): void => {
  if (o !== null && typeof o === "object" && !Array.isArray(o)) for (const [k, v] of Object.entries(o as object)) leaves(v, p ? `${p}.${k}` : k, into);
  else into[p] = JSON.stringify(o);
};
const doc: Record<string, unknown> = { tool: "pipeline/heads/donnie/tripo/second_builder/lips_measured_by_key_of_the_tree_as_it_lies.mts", tree: process.cwd(), who, sets: {} };
for (const set of ["rough", "film"]) {
  const now = JSON.parse(JSON.stringify(await tool.measureLips(who, set, rows)));
  const a: Record<string, string> = {}; const b: Record<string, string> = {}; leaves(onDisk[who][set], "", a); leaves(now, "", b);
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
  const differ = keys.filter((k) => a[k] !== b[k]).map((k) => ({ key: k, record: a[k] ?? null, now: b[k] ?? null }));
  const file: string = tool.menFile(who, "head", set);
  (doc.sets as Record<string, unknown>)[set] = { headFileLaid: file, headFileLaidSha256: sha(file), leavesInAll: keys.length, leavesThatDiffer: differ.length, leavesThatDifferOtherThanHead: differ.filter((d) => d.key !== "head").length, differing: differ };
  console.log(`${who} ${set}: head file laid ${sha(file).slice(0, 8)}; leaves ${keys.length}; that differ from the record ${differ.length}; other than head ${differ.filter((d) => d.key !== "head").length}: ${JSON.stringify(differ).slice(0, 900)}`);
}
if (out) writeFileSync(out, JSON.stringify(doc, null, 1));
