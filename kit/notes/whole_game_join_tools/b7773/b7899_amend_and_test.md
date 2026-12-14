# B7899 (6): the first diff amended, the second diff written; (7) the one start as it will be made

Written 2:52:51 PM MT, Dec 14, / free 1,696 MB. By file. No start made yet: no run of the tool, no build, no browser, no test.
One `node --check` of my copy in /dev/shm was made (allowed by B7899 (7), up to three): 1 of 3, exit 0, on the amended copy.

## The first diff, amended by item 3

- File: `b7879_hostcheck_ignore_row.diff` (the same name; its first form is in commit 2a646d8790c617a1d890f5b6f615801679b5eb4e, sha256 4dfbe118...).
- Now: 8,482 bytes (`wc -c`, 1 file), sha256 5b92e4bfd7eeefd7e79459ec84278e85373062649bdbfd8f91d98363c64c5b82.
- 80 lines added, 0 removed, 4 hunks (`grep -c '^+'`, `'^-'`, `'^@@'` on the 1 file, less the 2 header lines). The tool after it: 503 lines, sha256 23e8f532575d833ccac35583b5ecc1a86cecf2eb7cc07c85e372abce98724334 (base 423 lines, sha256 9020625a4f7aac135d436e7c72ab66714317e4dd7497cf600c94062710c0c90d).
- `git apply --check --verbose` in the standing tree at 07307998: "Checking patch tools/hostcheck.mjs...", no fault. Nothing applied; tree status 0.
- What item 3 added (7 lines more than the first form): in `ignoreRow`, `folders` (the rules that end in a slash) and `noSlash` (those of them that do not start with one); the cause `N of M folder rules do not start with a slash: line L, rule` (the first 5 named, joined by "; "), said after the rules not read and before the listed files, joined to the others by ". " as they are; `noSlash` in what the row gives back and in the record's key `ignore`; the header comment (item 4c) and `ignoreRow`'s comment say it, each with kit/05's words.
- The choices 1 to 7 are kept as they were. Spaces at a rule's start are trimmed, as the lead noted; not changed.

## The second diff, by item 4

- File: `b7899_tools_hostignore_test.diff`: a NEW file `tests/tools.hostignore.test.ts`. 10,589 bytes, sha256 f0681f3b046157afa8dcdbe1a022e6a0af4c27b3b3420dc6c510c405aae84963.
- 190 lines added, 0 removed, 1 hunk. `git apply --check --verbose` in the standing tree: "Checking patch tests/tools.hostignore.test.ts...", no fault. NOT applied: `ls tests/tools.hostignore.test.ts` finds no file.
- NOT RUN and NOT CHECKED by tsc or by any tool: typed by hand, read by eye.
- In the manner of tests/tools.hostcredits.test.ts: the same imports, the same `repo`, the same `slow = 300_000` ("a limit, not a wait"), the same `hostcheck(...)` that waits for the command, a scratch folder made before all and removed after all.
- It is a unit file: vite.config.ts takes `tests/**/*.test.ts` into `unit` by itself (line 327). It is not a browser test file, so it goes into no list (rule 7).

What it holds, 4 groups, 15 `it` (the matcher's table is one `it.each` of 20 rows):
1. The row, 9: names the file it reads; none listed (the file of today, 3 files); a listed file; a rule not read; 0 rules (two texts); no ignore file; two causes at once; **the new cause: a folder rule without the slash fails by name** (`/kit/`, `node_modules/`, `references/cache/` gives `2 of 3 folder rules do not start with a slash: line 2, node_modules/; line 3, references/cache/`); **the file of today passes** (0 of its 11 folder rules lacks the slash).
2. The matcher alone: the 20 rows of the paper at fc88ab50, as written.
3. The reader alone, 3: the file of today (15 rules, lines 4 to 18, 13 with the slash, 11 of folders, 15 read); spaces after a rule and Windows line ends; the 9 forms marked not read.
4. The tool whole, 2, each starts one browser: the small site prints the PASS line and the record's `ignore` is `{ file, there: true, rules: 15, unread: [], noSlash: [], listed: 0, matched: [] }`; the same site with `kit/a.md` in it: exit 1, the FAIL line, one failed line in the record.

One thing differs from the paper at fc88ab50, said here: the record's `ignore` and the row now carry `noSlash`; the cases' lines are otherwise as written there.

## (7) The one start, as it will be made, written before it

- The script: `b7899_one_start.sh` beside this paper, sha256 a2eb5daf7a02a952892f26b7337d1ac581fc0c44d560df52d6ead2546e41b81f (`sh -n`: no fault). It refuses a second start (it stops if its log is there).
- Gates it reads itself before the start: MemAvailable at least 3,000 MB; / at least 1,600 MB; 0 vitest runs; 0 chrome; and mine beside: the standing tree's status 0, the tool at 9020625a..., my copy at 23e8f532....
- It copies the amended file over `tools/hostcheck.mjs` of the standing tree, uncommitted; runs the forecast's own command under `timeout -k 3 27` (cut at 27 s); copies the base back at once, whatever the end; then prints the tool's sha256, the tree's status, the count of dist's files, one sha256 over the sha256 of all of dist's files (before and after), the sha256 of the old record in out/ (before and after), / and MemAvailable.
- Least MemAvailable: read every 0.5 s into /dev/shm while the tool runs.
- Command: `TMPDIR=/dev/shm/b7879/tmp timeout -k 3 27 node tools/hostcheck.mjs --skip-build --strict --record /dev/shm/b7879/hostcheck.changed.json > /dev/shm/b7879/hostcheck.changed.log 2>&1`

FORECAST, as in ad53cdec, with what the amendment changes:
- Seconds 18, bound 27. Exit 0. 17 lines printed: 14 PASS, 2 NOTE, the total "Hostcheck: PASS, 14 of 14 lines. Record: /dev/shm/b7879/hostcheck.changed.json".
- The 14th line, unchanged by the amendment: `PASS  nothing listed in .vercelignore is in the site: 15 rules read (13 with a slash at the start, 2 without); 3915 files of the site, none listed`.
- The record's `ignore`: `{ file: ".vercelignore", there: true, rules: 15, unread: [], noSlash: [], listed: 0, matched: [] }`.
- The record's `commit` will read `07307998c+changes`: the tree holds the uncommitted tool while it runs. So this is a reading of the change, not a proof from a clean commit (rule 6).
- / the same before and after (1,696 MB). Least MemAvailable: UNKNOWN before; I forecast above 4,000 MB (6,320 MB now). The old record in out/ untouched. dist untouched. Nothing left in the temporary folder.
- If the run is cut at 27 s or the tool throws: the file is put back all the same, any chrome it left is stopped, and it is mailed as it fell. No retry.
