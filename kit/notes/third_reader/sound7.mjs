// sound7.mjs AT: the follow-up to recut.mjs that the lead's B8041, 2(a) asks: the seven sounds of the hands on the men
// that recut.mjs left made, not played, set built where this tree's own tool reads a line of code that plays each.
// (a) stands as proof.mjs measured it, where git reads the row's files unchanged since that commit; (b) is read here
// by src/sound/testing/played.mjs. standInHash is never touched; every other line is written back byte for byte.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import {
  playedTable,
  gameRows,
  readTree,
  readPapers,
  readPlan,
} from "../../../src/sound/testing/played.mjs";
const at = process.argv[2];
if (!/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M MT$/.test(at ?? ""))
  throw new Error(
    "give the time read from the clock, as: Dec 15, 2026, 12:40 AM MT",
  );
const IDS = [
  "hit.slap",
  "hit.pat",
  "hit.head_pat",
  "hit.body",
  "hair.ruffle",
  "catch.palm",
  "peanut.land",
].map((s) => "sound." + s);
const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const head = git("rev-parse", "HEAD");
const game = new Map(
  playedTable(gameRows(), readTree(), readPapers(), readPlan()).rows.map(
    (r) => ["sound." + r.id, r],
  ),
);
const by =
  "whole_read_third_reader on the lead's rulings B8034 and B8041, 2(a), by kit/notes/third_reader/sound7.mjs: proof (a) as proof.mjs measured it, the files read unchanged since; proof (b) from src/sound/testing/played.mjs on this tree";
const lines = readFileSync("parts/PARTS.json", "utf8").split("\n");
let n = 0;
for (const [i, line] of lines.entries()) {
  if (!line.startsWith('  {"id":')) continue;
  const comma = line.endsWith(",") ? "," : "";
  const body = line.slice(2, line.length - comma.length);
  const row = JSON.parse(body);
  if (!IDS.includes(row.id)) continue;
  if (JSON.stringify(row) !== body)
    throw new Error(`row ${row.id} is not in the register's own form`);
  const last = row.history[row.history.length - 1];
  const a = /\(a\) The file is real: (.*?)\. \(b\) /.exec(last.note)?.[1];
  if (row.state !== "stand-in" || !row.files.length || !a)
    throw new Error(`row ${row.id} is not as recut.mjs left it`);
  const g = game.get(row.id);
  if (!g || !g.plays.length) {
    console.log(
      `${row.id}\tleft a stand-in: this tree's tool reads no line that plays it`,
    );
    continue;
  }
  for (const f of row.files)
    if (!existsSync(f) || git("ls-files", "--", f) !== f)
      throw new Error(`${f} is not a tracked file here`);
  if (git("diff", "--name-only", last.commit, head, "--", ...row.files) !== "")
    throw new Error(`${row.id}: a file changed since ${last.commit}`);
  const reading = `a line of code plays it: ${g.plays.map((p) => `${p.file}:${p.line} (${p.how})`).join("; ")}, as npm run sound:played reads the code`;
  row.state = "built";
  row.history.push({
    state: "built",
    at,
    by,
    commit: head,
    note: `Built by two proofs, both by script. (a) The file is real: ${a} (measured at ${last.commit.slice(0, 10)}; git reads each of the files unchanged from there to this commit). (b) The page reaches it: ${reading}. READ in code, not heard and not seen in a night.`,
  });
  lines[i] = "  " + JSON.stringify(row) + comma;
  n++;
  console.log(
    `${row.id}\tbuilt\t${g.plays.map((p) => `${p.file}:${p.line}`).join(", ")}`,
  );
}
writeFileSync("parts/PARTS.json", lines.join("\n"));
console.log(`${n} of ${IDS.length} rows set built`);
