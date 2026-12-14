# B7899 (8): forecast of ONE start of the tests. NOT GRANTED; nothing here is run.

Written 2:57:34 PM MT, Dec 14, / free 1,695 MB, MemAvailable 6,360 MB at 2:54 PM.

## What the one start would be

- Command: `TMPDIR=/dev/shm/b7879/tmp npx vitest run --project unit tests/tools.hostignore.test.ts tests/tools.files.test.ts tests/tools.hostcredits.test.ts --reporter=default --reporter=json --outputFile=/dev/shm/b7879/tests_one_start.json > /dev/shm/b7879/tests_one_start.log 2>&1`
- Which files, 3: the new one; and the 2 that start the tool today (`rg -l 'hostcheck\.mjs' tests` = 2 files).
- Where: a tree at 07307998 with BOTH diffs applied (tools/hostcheck.mjs amended, tests/tools.hostignore.test.ts new). Uncommitted in the standing tree and put back after, as in the one start of 2:53 PM; or a commit on a branch: NOT RULED.
- It starts browsers: 14 runs of the tool, each with one headless Chrome (5 in tools.files, 7 in tools.hostcredits, 2 in the new file, counted by `rg -n` of the calls and by reading), and 2 runs that end at the usage line. Up to 3 files at once.
- Not in it: tsc (`npx tsc --noEmit`, 8.16 s on Dec 12), which alone would read the new file's types; tests/tools.gate.test.ts (it starts no tool; 0.0 s on Dec 12); the three of B446; the unit whole.

## FORECAST

| | Dec 12, MEASURED, inside the unit whole | this start, FORECAST | bound (1.5 x) |
|---|---|---|---|
| tests/tools.files.test.ts | 14.6 s, 22 rows, 22 passed | 15 s, 22 of 22 | |
| tests/tools.hostcredits.test.ts | 9.6 s, 5 rows, 5 passed | 10 s, 5 of 5 | |
| tests/tools.hostignore.test.ts | not there | 5 s, 34 rows (9 + 20 + 3 + 2), 34 of 34 | |
| the start whole, by the clock | never run as these 3 alone: UNKNOWN | 30 s | 45 s |
| rows | | 61, 0 failed | |
| least MemAvailable | not measured | above 3,500 MB (the tool whole on the full folder took 6,324 down to 4,954 MB) | gate 3,000 MB at the start |
| lowest / | / did not move in the one start | 1,690 MB or more | no start under 1,640 MB (B7909 (2)), stop at 1,600 MB |

- What it writes: the json and the log in /dev/shm; the tests' scratch folders under TMPDIR, removed by each file's afterAll; vitest's own small cache under node_modules (root): a few MB at most, not measured for these files.
- If it falls: the likeliest by my reading are a typing fault of mine in the new file (it was never run or type-checked), or one of the points in `b7909_test_read_against_copy.md`. A red is mailed as it fell; nothing mended without a word.
- A green here would show the 15 `it` of the new file and the 27 rows of the two old files on this machine, in software drawing. It would not be the unit whole, and no bar would be MET by it.
