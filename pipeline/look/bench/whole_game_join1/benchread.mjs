#!/usr/bin/env node
// Which folders under pipeline/look/bench/ a test, a tool or a source reads (the lead's ruling B908, item 3a,
// Dec 5, 2026): the join's worktree checks out nothing else of the proofs, so the disk holds the whole test.
// Nothing leaves the repo: only what one worktree has on disk changes.
//   node pipeline/look/bench/whole_game_join1/benchread.mjs            writes the list, changes nothing else
//   node pipeline/look/bench/whole_game_join1/benchread.mjs --apply    writes the list and sets this worktree's
//                                                                      sparse checkout to it
//   node pipeline/look/bench/whole_game_join1/benchread.mjs --keep a,b names more folders to keep (said in the list)
// Run from the repository's root, on the commit whose tree is to be checked out.
// Method: every file git tracks under tests/, tools/, src/, parts/, config/, script/ and pipeline/ outside
// pipeline/look/bench/, with package.json and vite.config.ts, is read for a folder's name after "look/bench/" or
// after "bench" as a path's part ("bench", "name"). A folder so named is kept, and its own code files
// (.mjs .js .ts .py .sh) are read the same way, until no new folder is named. Records and notes (.json .md) of a
// kept folder are not read: they say where a picture came from and open nothing.
// What it cannot see: a folder's name put together at run time. A test that then finds no file names the folder,
// and --keep takes it in.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const root = process.cwd();
const argv = process.argv.slice(2);
const flag = (k) => (argv.indexOf(`--${k}`) >= 0 ? argv[argv.indexOf(`--${k}`) + 1] ?? "" : "");
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
const BENCH = "pipeline/look/bench/";
const tracked = git("ls-files", "-z").split("\0").filter(Boolean);
// The tree's own list of the folders, not the disk's: a folder that is not checked out is still a folder.
const folders = new Set(git("ls-tree", "-d", "--name-only", "HEAD", BENCH).split("\n").filter(Boolean).map((p) => p.slice(BENCH.length)));
const code = /\.(mjs|cjs|js|ts|tsx|py|sh)$/;
const outside = tracked.filter((f) => !f.startsWith(BENCH) && (/^(tests|tools|src|parts|config|script|pipeline)\//.test(f) || f === "package.json" || f === "vite.config.ts") && !/\.(png|jpg|jpeg|glb|ogg|mp3|wav|mp4|bin|ktx2|webp|exr|hdr|blend)$/i.test(f));
const text = (f) => { try { return git("show", `HEAD:${f}`); } catch { return ""; } };
const namesIn = (s) => {
  const out = new Set();
  for (const m of s.matchAll(/look\/bench\/([A-Za-z0-9_.-]+)/g)) out.add(m[1]);
  for (const m of s.matchAll(/["'`]bench["'`]\s*,\s*["'`]([A-Za-z0-9_.-]+)["'`]/g)) out.add(m[1]);
  return [...out].filter((n) => folders.has(n));
};
const why = new Map();
const take = (name, by) => { if (!why.has(name)) { why.set(name, by); return true; } return false; };
for (const f of outside) for (const n of namesIn(text(f))) take(n, f);
for (const n of flag("keep").split(",").map((s) => s.trim()).filter(Boolean)) {
  if (!folders.has(n)) { console.error(`--keep ${n}: no such folder under ${BENCH}`); process.exit(2); }
  take(n, "named by hand with --keep");
}
let grew = true;
while (grew) {
  grew = false;
  for (const name of [...why.keys()]) {
    for (const f of tracked.filter((t) => t.startsWith(`${BENCH}${name}/`) && code.test(t))) for (const n of namesIn(text(f))) if (take(n, f)) grew = true;
  }
}
const kept = [...why.keys()].sort();
const listFile = join(root, BENCH, "whole_game_join1", "bench-read.list");
const lines = [
  `# The folders under ${BENCH} that a test, a tool or a source reads, written by benchread.mjs (B908, 3a).`,
  `# ${kept.length} of ${folders.size} folders; each with the first file that names it. Do not edit by hand.`,
  ...kept.map((n) => `${n}\t${why.get(n)}`),
];
writeFileSync(listFile, lines.join("\n") + "\n");
console.log(`${kept.length} of ${folders.size} folders under ${BENCH} are read; the list is ${BENCH}whole_game_join1/bench-read.list`);
if (argv.includes("--apply")) {
  // The files that lie in the bench folder itself stay; every folder goes but the ones on the list.
  const patterns = ["/*", `!/${BENCH}*/`, ...kept.map((n) => `/${BENCH}${n}/`)];
  execFileSync("git", ["sparse-checkout", "set", "--no-cone", ...patterns], { cwd: root, stdio: "inherit" });
  console.log(`this worktree's checkout is set: ${folders.size - kept.length} folders of proofs are not on its disk.`);
}
