# B7879 (5): forecast of ONE run of the changed hostcheck over the held folder of Dec 12

Written 2:21:07 PM MT, Dec 14, / free 1,696 MB, MemAvailable 6,339 MB. Pushed before the diff's paper and before any run.
No run is granted and none is made. Nothing here was run: no node, no build, no browser, no test. The changed file
is a copy in /dev/shm/b7879/ (memory, not root), made by text edits; its syntax is read by eye only, NOT CHECKED by a run.

## What the one run would be

- Command: `TMPDIR=/dev/shm/b7879/tmp node tools/hostcheck.mjs --skip-build --strict --record /dev/shm/b7879/hostcheck.changed.json > /dev/shm/b7879/hostcheck.changed.log 2>&1`
- Where: a tree at 07307998cb2eca1b0b812caa47e09c7a6c1c002a whose `tools/hostcheck.mjs` is the changed file and whose `dist/` is the folder of Dec 12 (3,915 files).
- What it needs that is NOT GRANTED today: (a) one browser start (hostcheck opens the site in one headless Chrome in every run; there is no switch to leave it out); (b) the changed file in a tree's `tools/`; (c) if the record is to name a clean commit (rule 6), a commit that holds the change, on a branch NOT RULED.

## Cost, FORECAST

| | Dec 12, the 13-line tool, MEASURED | the changed tool, FORECAST | bound (1.5 x) |
|---|---|---|---|
| seconds | 18.21 (seq31.log line 9, exit 0) | 18 | 27 |
| root | 1,756 MB before and at the next start | no change with `--record` and `TMPDIR` in /dev/shm | stop under 1,600 MB |
| memory | not measured by me: UNKNOWN | UNKNOWN for the tool whole; the new row adds under 1 MB | none set |

- What the row adds, by reading the diff: 1 file read (.vercelignore, 480 bytes); at most 3,915 files x 15 rules = 58,725 trials of one or two short patterns; a list of at most 50 kept matches. FORECAST under 0.5 s.
- Memory of the tool as it stands, by reading: the text of 1,943 text files of the site (19,670,873 bytes, `find dist -type f` by the 10 endings of TEXT_FILE, `-printf %s`, summed) is held at once for the credits; the 52 files asked for (64.83 MB, Dec 12) are served one at a time; one headless Chrome with software drawing.

## What it writes and where

- The record: `/dev/shm/b7879/hostcheck.changed.json`, FORECAST 12.4 KB (12,248 bytes on Dec 12 plus the new key `ignore`).
- Without `--record` it would overwrite `out/work/hostcheck/hostcheck.json` in root, the record of Dec 12 at 07307998 (12,248 bytes, 13 lines, pass true): that is why `--record` is in the command.
- The print: 17 lines to `/dev/shm/b7879/hostcheck.changed.log`.
- Chrome's own temporary profile under `TMPDIR`, removed when the browser closes (STATED of the browser library; not measured by me).
- Nothing in `dist/`: with `--skip-build` the tool deletes and builds nothing (lines 316 to 322 at 07307998, by reading).

## What I expect it to print

- The 13 PASS lines of Dec 12 again, the same words; the seconds inside two of them ("0.8 s", "8.9 s") may differ by tenths.
- One new line, the 14th, after "the deploy settings leave the headset permission alone":
  `PASS  nothing listed in .vercelignore is in the site: 15 rules read (13 with a slash at the start, 2 without); 3915 files of the site, none listed`
- The 2 NOTE lines as on Dec 12.
- `Hostcheck: PASS, 14 of 14 lines. Record: /dev/shm/b7879/hostcheck.changed.json`, exit 0.
- If the new line prints FAIL, or the tool throws: a red, mailed at once; nothing mended by me.

## A smaller reading, named only

The new row alone, with no browser: one node command that imports the changed file and calls `walk(dist)` and `ignoreRow(...)`. By reading tools/lib/cli.mjs lines 62 to 72, an import does not start the tool's run. FORECAST under 2 s, writes nothing but its print. It is not hostcheck's "14 of 14". NOT GRANTED either.

## What else the change touches, by reading, NOT RUN

- tests/tools.files.test.ts and tests/tools.hostcredits.test.ts run the tool on small folders (`--dist`): the new row reads the repo's own .vercelignore against them; no file of those folders is named by a rule, so one more PASS line. `rg -n 'of \d+ lines'` in those 2 files and tests/tools.gate.test.ts: 0 lines count the tool's lines. Whether they stay green: NOT RUN, UNKNOWN.
- tools/lib/gate2.mjs `hostcheckLine` (lines 113 to 134) reads `pass`, `cleanBuild`, `commit` and each line's `pass`; the count of lines goes into its words only.
- No test of the new row is in the diff. None is written.
