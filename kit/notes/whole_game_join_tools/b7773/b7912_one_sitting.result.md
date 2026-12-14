# B7912 (4): the one sitting of two starts, as it ended

Written 3:17:06 PM MT, Dec 14. MEASURED unless marked. One sitting, made once, from `b7912_one_sitting.sh` (sha256 320c6bed...), pushed before it in commit 02e429857ea56f7994c390e29d183c5ff5120094. No retry.

Files beside this one: `b7912_one_sitting.log` (the script's own lines), `b7912_one_sitting.tests.print.txt` (the tests' print whole, colour codes taken out), `b7912_one_sitting.tests.json` (vitest's json), `b7912_one_sitting.wrote.txt` (the 63 file names of the three spans). The type check's print is 0 lines and is not kept as a file.

## The sitting

- BEGIN 3:15:08 PM: / 1,695 MB, MemAvailable 6,381 MB, HEAD 07307998cb2eca1b0b812caa47e09c7a6c1c002a, status 0, tool 9020625a..., dist 3,915 files, digest 4fbe4b64..., 0 files in the temporary folder, 0 chrome, 0 test runs.
- PUT IN 3:15:09 PM: `git apply --check` of both, then `git apply` of both, exit 0. Tool 23e8f532575d833ccac35583b5ecc1a86cecf2eb7cc07c85e372abce98724334; new test c0797db73abdb60beef0737052f1d48a5e542f83c3e934700952a79597b1f957, 10,330 bytes. Status: ` M tools/hostcheck.mjs`, `?? tests/tools.hostignore.test.ts`.

## Start one: the type check

- `timeout -k 3 30 npx tsc --noEmit`, 3:15:09 to 3:15:20 PM.
- Exit 0. 10.124 s. Error lines: 0 (the print is empty).
- Least MemAvailable 4,898 MB of 20 samples (6,336 at its start). / 1,695 MB at every sample.

## Start two: the 3 test files

- The forecast's command, 3:15:20 to 3:15:46 PM. Exit 0. 26.135 s by the script's clock; vitest's own line: "Duration 25.04s". Not cut.
- Rows: 61, passed 61, failed 0, none skipped (`node -e` over the json, 1 file: total 61, passed 61, failed 0, pending 0, todo 0, 3 files, success true).

| file | rows | passed | failed | seconds |
|---|---|---|---|---|
| tests/tools.hostignore.test.ts (new) | 34 | 34 | 0 | 4.5 |
| tests/tools.hostcredits.test.ts | 5 | 5 | 0 | 19.4 |
| tests/tools.files.test.ts | 22 | 22 | 0 | 23.0 (print: 24.6) |

- The two cases of the tool whole in the new file: 2.2 s and 2.3 s, both passed.
- Least MemAvailable 5,323 MB of 50 samples (6,339 at its start). / 1,695 MB at every sample.

## The putting back (v)

- PUT BACK 3:15:46 PM: tool 9020625a4f7aac135d436e7c72ab66714317e4dd7497cf600c94062710c0c90d; tests/tools.hostignore.test.ts not in the tree (the one removal); status prints nothing (0 lines); HEAD 07307998cb2eca1b0b812caa47e09c7a6c1c002a; dist 3,915 files, digest 4fbe4b64a10119ff89df1facead9f9ae06821797f66e55225989329e09115ffa, the same as at BEGIN; 0 files in /dev/shm/b7879/tmp; 0 chrome; 0 test runs; / 1,695 MB; MemAvailable 6,333 MB. END 3:15:48 PM.
- Read again by hand at 3:16 PM (1 command): the same.

## What was written outside /dev/shm

By `find /home /tmp /root /var/tmp` between the script's marks. It lists what anything on this machine wrote in the span.

- In start one, 1 file: npm's log `~/.npm/_logs/2026-12-14T22_15_10_079Z-debug-0.log`.
- In start two, 61 files:
  - npm's log, 1,223 bytes.
  - `node_modules/.vite/vitest/da39.../results.json`, 77,092 bytes (vitest's cache; ignored).
  - `out/work/copies/tools-test-picture-5898.png`, 3,422 bytes, in the standing tree (ignored by `out/work/`). tests/tools.files.test.ts leaves one such file each run: 25 are there now, 85,550 bytes (`ls out/work/copies | grep -c tools-test-picture`, 1 folder). An old test's doing, not the change's. Not removed by me: no removal of it is granted.
  - `~/.config/google-chrome-for-testing/Crash Reports/...`, 40 bytes; `~/.cache/dconf/user`, 2 bytes.
  - 56 files in `/tmp/.external_execution_events/`, 27,272 bytes. Whose they are: UNKNOWN; not named by any file of the repo.
- In the putting back, 1 file: tools/hostcheck.mjs itself.
- In all about 110 KB; / read 1,695 MB before and after.

## Each forecast

| forecast | measured | |
|---|---|---|
| start one exit 0 | 0 | stood |
| start one 0 error lines | 0 | stood |
| start one 9 s, bound 30 | 10.124 s | FELL by 1.1 s; inside the bound |
| start one least memory above 4,500 MB | 4,898 MB | stood |
| start two exit 0 | 0 | stood |
| start two 61 rows = 22 + 5 + 34, 0 failed | 61 = 22 + 5 + 34, 0 failed | stood |
| start two 30 s, bound 45 | 26.135 s | FELL by 3.9 s, under; inside the bound |
| tools.files 15 s | 23.0 s | FELL |
| tools.hostcredits 10 s | 19.4 s | FELL |
| the new file 5 s | 4.5 s | FELL by 0.5 s |
| start two least memory above 3,500 MB | 5,323 MB | stood |
| / 1,690 MB or more, 1,695 after | 1,695 at every read | stood |
| written: npm's logs, vitest's cache, the tool; under 5 MB | so, about 110 KB | stood |
| written: .git/index | not in the list | FELL |
| not forecast | the test picture in out/work/copies, Chrome's crash-report file, dconf, the 56 files in /tmp | a miss of mine |
| after the putting back: all seven | all seven as forecast | stood |

The cause of the two old files' longer seconds than on Dec 12: UNKNOWN (three files with browsers side by side here; the whole unit set then).

## What this is and is not

- A reading with one changed file and one untracked file in the tree: not a proof from a clean commit. No bar MET by it.
- It shows: the new file passes the type check; its 34 rows and the old files' 27 rows pass with the amended tool, on this machine, software drawing, one time.
- It does not show: the 20 things of `b7909_test_read_against_copy.md`; the unit whole; the three of B446; the host's own reading of the ignore file.
