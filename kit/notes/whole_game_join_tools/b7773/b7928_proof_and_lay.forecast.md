# B7928 (5): the ONE proof from the clean commit, and what a lay of the row would change of record

Paper only. Clock read 3:49:00 PM MT, Dec 14, in its own step. Nothing was started for this paper: no node
run of the tool, no test, no tsc, no browser, no build, no fetch, no checkout, no removal. What was read:
files, `rg`, `git show` of one local object to /dev/shm, `git diff --stat`, `ls-remote`, /proc.

NOT GRANTED until ruled. A lay is NOT RULED. I choose none of the forms below.

The commit: `34accaf9fc990d993be7462b531d5cc82bd8ae4f`, parent `07307998cb2eca1b0b812caa47e09c7a6c1c002a`,
on `agent/whole-game-local-not-offered-4`. MEASURED (`git diff --stat 07307998… 34accaf9…`, 2 files):
`tests/tools.hostignore.test.ts` +242, `tools/hostcheck.mjs` +97, 339 insertions, 0 removals.

## A. The ONE proof

### A1. Steps (in the standing tree `/home/user/workspace/VR-Poker`, the only tree with dist and node_modules)

1. Gates, each read and printed, a stop if one fails: / free at least 1,640 MB (now 1,694); MemAvailable at
   least 3,000 MB (now 6,340); 0 chrome; 0 test runs; HEAD `07307998…`; `git status --short` 0 lines;
   tool sha256 `9020625a…`; `tests/tools.hostignore.test.ts` absent; dist 3,915 files, digest `4fbe4b64…`;
   no `/tmp/n27_insert`, no `/tmp/n27_prio` (see A5).
2. `git checkout -q --detach 34accaf9fc990d993be7462b531d5cc82bd8ae4f`. The objects are local (the commit
   was made here): no fetch. It changes 2 files of the work tree and no other; dist, out and node_modules
   are ignored and are not touched.
3. Read: HEAD `34accaf9…`, status 0 lines, tool sha256 `e4c308b2…`, test file sha256 `71d2ba74…`.
4. The run, one start, no retry:
   `TMPDIR=/dev/shm/b7928p/tmp node tools/hostcheck.mjs --skip-build --strict --record /dev/shm/b7928p/hostcheck.34accaf9.json > /dev/shm/b7928p/hostcheck.34accaf9.log 2>&1`
   `node` direct, not `npm run`: no npm log. It opens Chrome once (the headset permission line and the
   record's browser text): ONE browser start.
5. Beside the record, a side file `hostcheck.34accaf9.json.record.json` written by the script from
   `git rev-parse HEAD` and `git status --porcelain | wc -l`: see A4, first point.
6. `git checkout -q --detach 07307998cb2eca1b0b812caa47e09c7a6c1c002a`.
7. Proved back, each read and printed: HEAD `07307998…`; `git status --short` 0 lines; tool sha256
   `9020625a…`; `tests/tools.hostignore.test.ts` absent; dist 3,915 files, digest `4fbe4b64a10119ff…`;
   `out/work/hostcheck/hostcheck.json` sha256 `c946149d7a34ecd6…` as before; 0 chrome; 0 files left under
   the TMPDIR; chain pid 26565 alive; vite pid 1382 alive.
8. Rule 6's second commit, the proofs: where is NOT RULED. See A4, last point.

### A2. What it writes, and where

- Work tree: 2 files changed at step 2, the same 2 changed back at step 6. Net 0.
- `.git`: `HEAD`, `index` (rewritten, not grown), `logs/HEAD` (2 lines, about 400 bytes: these stay).
- /dev/shm/b7928p: the record (FORECAST about 12.6 KB; the 2:53 PM start's was 12,621 bytes), the log, the
  side file, the script's own log. Chrome's profile under the TMPDIR: its size was not measured by me in
  the 2:53 PM start: UNKNOWN. /dev/shm has 3,553 MB.
- Outside /dev/shm, as the three sittings and the 2:53 PM start MEASURED and as B7918 (2) leaves lying:
  Chrome's 40-byte settings file, dconf, the transient names in `/tmp/.external_execution_events` (whose:
  UNKNOWN), `/tmp/.execution_flusher.log`. No test runs, so no vitest cache and no test picture.
- NOT written, with `--record`: `out/work/hostcheck/hostcheck.json` (the Dec 12, 6:34 AM record of
  `07307998c`, 13 lines) stays as it is. Without `--record` the tool would write over it.
- `dist.stamp.json`: not written (no build). It keeps saying commit `07307998cb2e`.

### A3. Seconds and MB

- The run: MEASURED once, 2:53 PM, the same tool text uncommitted, the same dist: 21.763 s, exit 0, 14 of 14
  lines, least MemAvailable 4,954 MB. FORECAST 18 to 30 s; MemAvailable not under 4,500 MB.
- Each checkout of 2 files in a tree of 21,433 tracked files: never timed by me here. UNKNOWN; FORECAST
  under 5 s each.
- The reads of steps 1, 3, 7 (the dist digest reads 283 MB twice): FORECAST under 30 s together.
- Whole: FORECAST under 90 s. My seconds forecasts fell often today inside cuts: this one is not a bar.
- / : net 0 MB. During: about 20 KB (the 2 files' growth). No start under 1,640 MB.

### A4. What the proof would say, and what it would NOT

- The tool's record names 9 characters, not the full commit: `commit()` is `git rev-parse --short HEAD`
  (tools/lib/paths.mjs line 36); `+changes` is added when `git status --porcelain` is not empty (line 37,
  tools/lib/cli.mjs line 176). FORECAST: `"commit": "34accaf9f"`, no `+changes` (the 2:53 PM record said
  `07307998c+changes`, the diff being uncommitted then). Rule 6 asks for the FULL commit: hence the side
  file of step 5. Whether a side file of mine is taken for that is yours to rule.
- `"cleanBuild": false`. With `--skip-build` the line "a clean build" is not said: 14 lines, where the same
  tool with a build says 15 (the tool at 07307998: 13 and 14). The gate's own reader refuses such a record:
  tools/lib/gate2.mjs line 119, "the record is not of a clean build"; tools/measure.mjs line 125 the same.
  So this proof is a proof of the row over the held dist, NOT a hostcheck of record for any gate.
- The dist read was built from `07307998…` (its stamp says so), not from `34accaf9…`. MEASURED by file: the
  2 files of the diff are not imported by tools/build.mjs (its 8 import lines, 7 to 14, name neither; its
  one mention of hostcheck is a printed sentence, line 97). That a build from `34accaf9…` gives the same
  3,915 files and the same digest: FORECAST, UNKNOWN until built.
- The other form, with a build (no `--skip-build`): `cleanBuild: true`, 15 lines. Cost: the tool deletes
  dist and builds again (MEASURED Dec 12, /dev/shm/b6986/build.log, at 07307998: 32.3 s; 283.06 MB),
  writes `dist.stamp.json` with commit 34accaf9 and `out/work/build/build.json`; after the move back the
  standing dist would no longer be the one built from 07307998 (branch `agent/page-built-07307998c`,
  `0e46adbc9eb7…`) unless built a second time there and its digest read again. Whether two builds give the
  same digest: UNKNOWN to me. B7812 grants no build; B5998/B6001 stand. I do not ask for this form.
- Where rule 6's second commit goes: Form 1, on `agent/whole-game` under
  `kit/notes/whole_game_join_tools/b7773/` beside the three sittings' results (a "Notes only:" commit);
  Form 2, a child of `34accaf9…` on `agent/whole-game-local-not-offered-4` (by plumbing, as the first; the
  branch's tip then moves). NOT RULED.
- Headset: UNKNOWN. The row reads names in a folder; an emulator is not a headset.

### A5. Who else lives in that tree while HEAD is moved

- Chain pid 26565 (`sh /tmp/n27_c.sh`, mine, cwd the standing tree): MEASURED by its file (24 lines) and
  /proc: it sits in `while [ ! -f /tmp/n27_stop ]; do hook; prio; sleep 3; done`. It acts only if a file
  `/tmp/n27_insert` or `/tmp/n27_prio` appears; its `step` would then run `git checkout -q -- .` on a dirty
  tree and move HEAD. Only I write those files; none is there now (the `/tmp/n27_insert.keep*` names are
  not read by it). I write none. If one appeared during the proof the run would be void: step 1 and
  step 7 read for it.
- vite pid 1382 (port 4802, mine, cwd the standing tree): it watches the tree. The 2 files are under
  `tools/` and `tests/`, not in the page's modules by my reading. The three sittings changed the same 2
  files under it; I read nothing of vite then. Whether it does anything on the change: UNKNOWN. Whether
  anyone reads port 4802 now: UNKNOWN to me; I do not.
- HEAD of the standing tree is not `07307998…` for the length of steps 2 to 6 (FORECAST under 40 s). A
  reading of record started by anyone in that tree in that time would be of the wrong hash. Nobody but me
  starts one there, by what I know.

### A6. What needs a grant, by name (B7812)

Two checkouts (steps 2 and 6); one run of the tool; one browser start inside it; the second commit and its
push. No build, no test, no tsc, no fetch, no removal, no force, no second branch.

## B. What a lay of the row would then change of record

### B1. The group of the new test

MEASURED by file, vite.config.ts: project `unit`, line 326 to 329: include `tests/**/*.test.ts`,
`pipeline/**/*.test.mjs`; exclude `BROWSER_TESTS` (list from line 118) and `NIGHT_TESTS` (list from line
247). `rg -n "tools\.hostignore" vite.config.ts`, 1 file: 0 lines. So `tests/tools.hostignore.test.ts`
falls in `unit`, with no edit of vite.config.ts. It is not a browser test file by the lists (rule 7 asks
nothing of it), yet 2 of its 18 `it` (3 of its 38 rows) start the tool, and the tool starts Chrome (test file lines 213, 231).

- The unit whole grows by 1 file and 38 rows. Last unit whole I hold, Dec 12, at 07307998
  (`node -e` over /dev/shm/b6986/unit_whole.json, 1 file): 728 files, 6,329 rows (6,277 passed, 25 failed,
  27 pending). After a lay, FORECAST: 729 files, 6,367 rows.
- Its seconds: MEASURED in sitting 3 (`b7928_one_sitting.tests.json`, 1 file): 6,431 ms for the 38 rows;
  beside it tools.files 16,419 ms (22 rows), tools.hostcredits 12,523 ms (5 rows).
- The count 33 against 36 is not changed by the row. The 38 rows are new rows, green in three sittings on
  one machine, uncommitted then; never read from the commit; never read by the third reader.

### B2. What runs the tool today, and what the row's FAIL would do there

`rg -l hostcheck` over the tree less node_modules, dist, out, kit/notes, *.lock: 20 files. Those that RUN it:

| Where | How it runs it | What a FAIL of the row does |
| --- | --- | --- |
| package.json line 41, `hostcheck` | `node tools/hostcheck.mjs` | exit 1 (was 0) |
| tools/gate.mjs line 267, phase 2 | with a build; `--strict` if `public/audio/manifest.json` is there; removes the old record first | line e. red: gate2.mjs line 117 "the command's exit was 1", line 127 "failed: nothing listed in .vercelignore is in the site" → the gate of phase 2 red |
| tools/gate.mjs line 345, phase 7 | `--strict`, with a build; removes the old record first | the same → the gate of phase 7 red |
| tools/measure.mjs line 112 to 127, `site` | does not run it; reads its record | `pass` false → FAIL of "The shipped site" |
| tests/tools.files.test.ts lines 162 to 221 | `--skip-build --dist <temp>` | see below |
| tests/tools.hostcredits.test.ts lines 53, 84 | `--skip-build --dist <temp>` | see below |
| tests/tools.hostignore.test.ts (new) lines 213, 231 | `--skip-build --dist <temp>` | its own 38 rows |

- The two old tests: the row reads the REPO's `.vercelignore` (tool line 483, `at(IGNORE_FILE)`), not one
  beside the `--dist` folder, and holds it against the temp folder's names. So from a lay on, a rule added
  to the repo's `.vercelignore` that names a file those tests put in their temp folders turns THEIR rows
  red, in `unit`. Today: MEASURED green with the changed tool in three sittings (61 of 61, 64 of 64, 65 of
  65). A tie that was not there before; said, not mended.
- No test pins the tool's count of lines: `rg` for `lines.length`, `toHaveLength(1N)`, `of 1N lines` in
  tests/tools.files, tools.hostcredits, tools.gate (3 files): 0 lines. tests/tools.gate.test.ts runs no
  tool (made-up records through `hostcheckLine`): not touched.
- NOT run by anything else: `vercel.json` has `buildCommand` `npm run build`: the host does not run
  hostcheck, so a failing row stops no deploy by itself. `.github/workflows`: none (`ls`, 0 names).
  `npm run gate -- --phase 8` (kit/09 line 85): tools/gate.mjs has phases 0, 1, 2, 7 only (lines 373 to
  376); 8 says "this phase's gate is added … when the phase is reached": no hostcheck there today.
- tools/lib/gate2.mjs line 106, `SITE_SOURCES`, already names `tools/hostcheck.mjs`: unchanged.

### B3. What the row says today

MEASURED, 2:53 PM start (/dev/shm/b7879/hostcheck.changed.json, 1 file), today's `.vercelignore` (18
lines) and the held dist: `{"file":".vercelignore","there":true,"rules":15,"unread":[],"noSlash":[],
"listed":0,"matched":[]}`: PASS, 0 of 3,915 files listed. So on the day of a lay no gate, script or test
above turns red by the row. The record gains the key `ignore`; the lines go 13 → 14 with `--skip-build`,
14 → 15 with a build.

### B4. Words of record that a lay leaves behind (read, not touched; none is mine)

- FILMING.md lines 305 and 312: "`14/14`" (the old tool with a build): would be 15 of 15.
- README.md line 18, kit/05 line 134, kit/07 line 39: name what hostcheck checks; none names the ignore row.
- tools/HANDOVER.md line 706: "`--strict --skip-build`: 0.2 min".
- kit/09 line 82 stands as written (B7879 (4)); the row is the tool reaching it. kit/09 line 83 (the deploy
  check, "built with the ignore file applied") is NOT this row: the row builds nothing with the ignore
  file applied. UNKNOWN stays on how the host itself reads the file (B7912 (7)).
- The diff changes none of these. The tool's own header gains item 4c (lines 28 to 33 of the new file).

### B5. What a lay does to the line

- The tip would move off `07307998…`. Every reading of record is of that hash: the third reader's 189
  turns, dist digest `4fbe4b64…`, `agent/page-built-07307998c`, and B7773's "a second fall … on this
  hash". What they are worth on a child hash that changes no file of the page: NOT RULED; yours.
- B7018: nothing is laid without the third reader's whole read and your word. B7221's plan of record
  (72216020, then de06a74e, then ff16c96a) does not name this row: where it stands in that order: NOT RULED.
- Where the line of the tip differs from mine: none found.
