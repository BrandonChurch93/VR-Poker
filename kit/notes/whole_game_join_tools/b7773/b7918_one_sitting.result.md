# B7918 (4): the second sitting of two starts, the amended test, as it ended

Written 3:33:56 PM MT, Dec 14. MEASURED unless marked. One sitting, made once, from `b7918_one_sitting.sh` (sha256 d00ffeb8...), pushed before it in commit 8d4c73a51931c420c5e2cf692a82fad2193946a6. No retry.

Files beside this one: `b7918_one_sitting.log`, `b7918_one_sitting.tests.print.txt` (the print whole, colour codes taken out), `b7918_one_sitting.tests.json`, `b7918_one_sitting.wrote.txt` (the 66 file names of the three spans). The type check's print is 0 lines.

## The sitting

- BEGIN 3:32:25 PM: / 1,695 MB, MemAvailable 6,326 MB, HEAD 07307998cb2eca1b0b812caa47e09c7a6c1c002a, status 0, tool 9020625a..., dist 3,915 files, digest 4fbe4b64..., 0 files in the temporary folder, 0 chrome, 0 test runs.
- PUT IN 3:32:27 PM: `git apply --check` of both (5b92e4bf, 71ea739b), then `git apply` of both, exit 0. Tool 23e8f532575d833ccac35583b5ecc1a86cecf2eb7cc07c85e372abce98724334; new test b35fb102d11fd1fc894c2580224caf50cd8e35b17da80714d7da3e3b27208075, 12,942 bytes. Gates held at both starts.

## Start one: the type check

- `timeout -k 3 30 npx tsc --noEmit`, 3:32:27 to 3:32:35 PM. Exit 0. 8.631 s. Error lines: 0.
- Least MemAvailable 4,883 MB of 15 samples. / 1,695 MB at every sample.

## Start two: the 3 test files

- 3:32:35 to 3:33:03 PM. Exit 0. 27.776 s by the script's clock; vitest's line: "Duration 26.07s". Not cut.
- Rows: 64, passed 64, failed 0, none skipped (`node -e` over the json, 1 file).

| file | rows | passed | failed | seconds |
|---|---|---|---|---|
| tests/tools.hostignore.test.ts (amended) | 37 | 37 | 0 | 11.1 |
| tests/tools.hostcredits.test.ts | 5 | 5 | 0 | 17.0 |
| tests/tools.files.test.ts | 22 | 22 | 0 | 19.3 (print: 24.7) |

- The new rows: three causes at once, passed; the first 5 and the first 50, passed; REFUSES plain, passed, 4.7 s; REFUSES with --strict, passed, 2.2 s (so: 2 failed lines with --strict, 1 plain, as read). The passing case of the tool whole: passed, 4.2 s.
- Least MemAvailable 5,507 MB of 51 samples. / 1,694 MB at the lowest sample, 1,695 MB after.

## The putting back (v)

- PUT BACK 3:33:03 PM: tool 9020625a4f7aac135d436e7c72ab66714317e4dd7497cf600c94062710c0c90d; tests/tools.hostignore.test.ts not in the tree (the one removal); status prints nothing; HEAD 07307998cb2eca1b0b812caa47e09c7a6c1c002a; dist 3,915 files, digest 4fbe4b64a10119ff89df1facead9f9ae06821797f66e55225989329e09115ffa, the same as at BEGIN; 0 files in /dev/shm/b7879/tmp; 0 chrome; 0 test runs. END 3:33:06 PM.
- Read again by hand after (1 command): the same; / 1,695 MB.

## What was written outside /dev/shm

- In start one, 2 files: npm's log; 1 file in /tmp/.external_execution_events.
- In start two, 63 files: npm's log (1,217 bytes); vitest's cache results.json (77,092 bytes); `out/work/copies/tools-test-picture-13103.png` (3,422 bytes; 26 such are there now); Chrome's `Crash Reports/settings.dat` (40 bytes); dconf (2 bytes); 58 names in /tmp/.external_execution_events, gone when I read their sizes a minute later. Whose: UNKNOWN.
- In the putting back, 1 file: tools/hostcheck.mjs itself.
- Nothing removed by me but the one granted file.

## Each forecast

| forecast | measured | |
|---|---|---|
| put in: exit 0, tool 23e8f532, test b35fb102, 12,942 bytes | so | stood |
| type check exit 0, 0 error lines | 0, 0 | stood |
| type check 10 s | 8.631 s | FELL by 1.4 s, under; inside the cut |
| type check least memory above 4,500 MB | 4,883 MB | stood |
| tests exit 0; 64 = 22 + 5 + 37, 0 failed | so | stood |
| tests 26 s | 27.776 s | FELL by 1.8 s; inside the cut |
| the new file 7 s | 11.1 s | FELL by 4.1 s |
| tests least memory above 4,500 MB | 5,507 MB | stood |
| / 1,690 MB or more | 1,694 at the lowest | stood |
| written: the kinds named, under 1 MB | the kinds named, about 82 KB that stayed | stood |
| after the putting back: all eight | all eight | stood |
| the likeliest fall: 2 failed lines with --strict | it held | |

The new file's seconds: its three runs of the tool took 4.2, 4.7 and 2.2 s here against 2.2 and 2.3 s at 3:15 PM. Cause UNKNOWN (three files with browsers side by side).

## What this is and is not

- A reading with one changed and one untracked file in the tree, one time, software drawing: not a proof from a clean commit. No bar MET by it.
- It shows: the amended test passes the type check; its 37 rows and the old files' 27 pass with the amended tool (5b92e4bf).
- It does not show: B7918 5's item 12 (the control character) and item 16, which are not in these diffs yet; the unit whole; the three of B446; the host's own reading.
