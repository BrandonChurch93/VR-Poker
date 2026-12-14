# B7879 (5): the change to tools/hostcheck.mjs, as a diff, on paper

Written 2:22:17 PM MT, Dec 14. In my own notes, not in tools/. Nothing run: no node, no build, no browser, no test.
The forecast was pushed first: ad53cdec38aec859c86cd31a0df4ad563ea90075, `b7879_hostcheck_ignore_row.forecast.md`.

## MISS of mine, first

The forecast says that with `--skip-build` the tool deletes and builds nothing "(lines 316 to 322 at 07307998)". By `rg -n`: the lines are 323 to 329 (`if (!o["skip-build"])` at 323, `rmSync(dist, ...)` at 325). The reading stands; the line numbers were wrong.

## The diff

- File: `b7879_hostcheck_ignore_row.diff` beside this paper, sha256 4dfbe118cc590e342ed3d881de515efd94dd46f53b9b3a14e9e94c23065ffce3, 7,774 bytes (`wc -c`, 1 file).
- Against `tools/hostcheck.mjs` at 07307998cb2eca1b0b812caa47e09c7a6c1c002a (423 lines, sha256 9020625a4f7aac135d436e7c72ab66714317e4dd7497cf600c94062710c0c90d). After it: 496 lines, sha256 ab099f6c712f9d82fa3315a73b11962ece26894f68e8c7ed8647a991fcfb15d4 (the copy in /dev/shm/b7879/).
- MEASURED: 73 lines added, 0 removed, 4 hunks (`grep -c '^+'`, `'^-'`, `'^@@'` on the 1 diff file, less the 2 header lines). `git apply --check` in the standing tree at 07307998: "Checking patch tools/hostcheck.mjs...", no fault; tree status 0 after. Nothing applied.
- NOT CHECKED: its syntax and its working. Read by eye only. A typing fault of mine would show first in a run.

The 4 hunks:
1. The header comment gains item 4c (4 lines).
2. Before `absolutePaths`: `IGNORE_FILE`, `ignoreRules`, `nameTest`, `ignoredBy`, `ignoreRow` (63 lines). All pure; the first, second, fourth and fifth are exported, as the tool's other rows are.
3. In `run`, after the line "the deploy settings leave the headset permission alone": the file is read and the row is said (5 lines).
4. The record gains the key `ignore` (1 line).

## How it reads the ignore file's rules (`ignoreRules`)

- The file is `.vercelignore` at the top of the repo (`at(".vercelignore")`), also when `--dist DIR` names another folder.
- Each line is trimmed. A blank line and a line that starts with `#` are not rules. Every other line is a rule and keeps its line number.
- Of a rule it keeps: `top` (it starts with a slash), `folder` (it ends with a slash), `parts` (its names between slashes).
- Forms it reads: names joined by slashes, a `*` inside a name. These are the forms of all 15 rules of the file today.
- Forms it does not read: a rule with `!`, `?`, `[`, `]`, a backslash or `**`, or with an empty name, `.` or `..`. Such a rule is marked `read: false` and makes the line FAIL by name. It is never passed over.

## How it matches them against dist/ (`ignoredBy`)

- Each file of the site is taken by its path inside the site, forward slashes, as `walk(dist)` gives it (the same list the size lines use).
- A rule with a slash at its start or in its middle is held to the top of the site. A rule of one name with no slash at the start is tried at every depth.
- A `*` is any run of characters that are not a slash.
- A rule that ends in a slash names a folder only: at least one more name of the path must follow what it matched. A rule that does not end in a slash names a file, or a folder the file lies in.
- A file is "listed" when the first rule that names it is found; the record keeps the file, the rule and the rule's line (the first 50, and the count of all).

By hand on the held folder, by reading, NOT RUN: dist has 10 top names (`find dist -mindepth 1 -maxdepth 1 | wc -l` = 10): assets, audio, baked, faces, index.html, lobby-still.json, lobby-still.png, models, packs, sw.js. The 13 slash rules begin with kit, tests, pipeline, out, deliver, dist, references (2 rules), .tools, .vercel, node_modules, AGENTS.md, FILMING.md: none is among the 10. The 2 rules without a slash: `find dist -name '*.blend*' | wc -l` = 0, files and folders. So 0 of 3,915 listed.

## What it does not read, said in its own comment

- That a file of the site is a copy, under another name, of something an ignored folder holds.
- That the upload itself was made with the ignore file applied (kit/09 line 83; HOUSE-RULES line 90).

## The lines it prints

PASS, one form:
- `PASS  nothing listed in .vercelignore is in the site: 15 rules read (13 with a slash at the start, 2 without); 3915 files of the site, none listed`

FAIL, four causes, joined by ". " when more than one holds (examples made by hand):
- No file: `FAIL  nothing listed in .vercelignore is in the site: there is no .vercelignore at the top of the repo: what must not ship is listed nowhere (kit/05-ARCHITECTURE.md, Hosting and the live address)`
- A file with no rule: `FAIL  ...: .vercelignore holds no rule`
- A rule it does not read: `FAIL  ...: 1 of 16 rules are in a form this check does not read: line 19, !keep.md`
- A listed file: `FAIL  ...: 2 of 3917 files of the site are listed: kit/a.md (line 4, /kit/); models/room.blend (line 17, *.blend)` (the first 5 are named).

The last line of the tool then reads "PASS, 14 of 14 lines" or "FAIL, 1 of 14 lines", and the exit is 0 or 1 as before. The row fails with and without `--strict`, as the two credit rows do.

## If the ignore file is missing

FAIL, with and without `--strict`, in the words above. The record's `ignore.there` is false.
Beside it, MEASURED by reading: the tool's way with a missing `vercel.json` (lines 377 to 389 at 07307998) is the other one: it prints PASS with "there is no vercel.json".

## What I put in the diff that is a choice, NOT RULED (B3676: I choose no value; each is the lead's to keep or strike)

1. A missing ignore file is FAIL (not PASS as for a missing vercel.json).
2. A file with 0 rules is FAIL.
3. A rule in a form not read is FAIL by name (the other way: a package that reads every form; none is added).
4. A rule is held against the site's own paths (not against copies by content).
5. The line's words, and its place as the 14th.
6. FAIL with and without `--strict`.
7. The ignore file is the repo's own, also with `--dist DIR`.
8. No test of the row is in the diff. tests/tools.files.test.ts imports the tool's pure rows; a test of `ignoreRules`, `ignoredBy` and `ignoreRow` would be new rows there or a new file. NOT WRITTEN.

## Standing

No run, no build, no change in tools/, nothing laid. Tip held at 07307998. No bar MET.
