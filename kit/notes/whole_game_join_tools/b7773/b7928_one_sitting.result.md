# B7928 (3) and (4): the third sitting as it ended, and the one commit

Written 3:45:30 PM MT, Dec 14. MEASURED unless marked. One sitting, made once, from `b7928_one_sitting.sh` (sha256 a4c1a63a...), pushed before it in commit 0e1d8669c9174357fed35ab47cea1c528723c80a. No retry.

Files beside this one: `b7928_one_sitting.log`, `.tests.print.txt` (the print whole, colour codes out), `.tests.json`, `.wrote.txt` (66 file names). The type check's print is 0 lines.

## The sitting

- BEGIN 3:43:07 PM: / 1,694 MB, MemAvailable 6,356 MB, HEAD 07307998cb2eca1b0b812caa47e09c7a6c1c002a, status 0, tool 9020625a..., dist 3,915 files, digest 4fbe4b64..., 0 files in the temporary folder, 0 chrome, 0 test runs.
- PUT IN 3:43:08 PM: `git apply --check` of both (527e20ee, 60632bf7), then `git apply`, exit 0. Tool e4c308b274fe7882e10eb4d8298c4d8d0a97a3a618d14f9078d4c913b3b85378; new test 71d2ba7488ce45fc6242b8e555c28268ed4ea18c799028bdcc638f633d193b25, 14,418 bytes. Gates held at both starts.
- Type check, 3:43:09 to 3:43:13 PM: exit 0, 4.839 s, 0 error lines. Least MemAvailable 4,831 MB of 9 samples. / 1,694 MB.
- Tests, 3:43:14 to 3:43:33 PM: exit 0, 18.992 s by the script's clock (vitest: "Duration 18.13s"), not cut. Rows 65, passed 65, failed 0, none skipped (`node -e` over the json, 1 file).

| file | rows | passed | failed | seconds |
|---|---|---|---|---|
| tests/tools.hostignore.test.ts | 38 | 38 | 0 | 6.4 |
| tests/tools.hostcredits.test.ts | 5 | 5 | 0 | 12.5 |
| tests/tools.files.test.ts | 22 | 22 | 0 | 16.4 |

- The new row (a rule that holds a control character) passed. The three runs of the tool in the new file: 2.2, 2.0, 2.2 s, passed; the passing one now asks the record's lines for the row by name.
- Least MemAvailable 5,373 MB of 36 samples. / 1,694 MB at every sample.
- PUT BACK 3:43:33 PM: tool 9020625a4f7aac135d436e7c72ab66714317e4dd7497cf600c94062710c0c90d; tests/tools.hostignore.test.ts not in the tree (the one removal); status prints nothing; HEAD 07307998cb2eca1b0b812caa47e09c7a6c1c002a; dist 3,915 files, digest 4fbe4b64a10119ff89df1facead9f9ae06821797f66e55225989329e09115ffa unchanged; 0 files in /dev/shm/b7879/tmp; 0 chrome; 0 test runs. END 3:43:35 PM. Read again by hand (1 command): the same.
- Written outside /dev/shm: in the type check 2 files (npm's log; /tmp/.execution_flusher.log, whose: UNKNOWN); in the tests 63 (npm's log 1,215 bytes; vitest's results.json 77,104 bytes; out/work/copies/tools-test-picture-20041.png 3,422 bytes, the 27th; Chrome's settings.dat 40 bytes; dconf 2 bytes; 58 names in /tmp/.external_execution_events); in the putting back the tool itself.

## Each forecast of the sitting

| forecast | measured | |
|---|---|---|
| put in: exit 0, tool e4c308b2, test 71d2ba74, 14,418 bytes | so | stood |
| type check exit 0, 0 error lines | so | stood |
| type check 9 s | 4.839 s | FELL by 4.2 s, under |
| type check least memory above 4,500 MB | 4,831 MB | stood |
| tests exit 0; 65 = 22 + 5 + 38, 0 failed | so | stood |
| tests 27 s | 18.992 s | FELL by 8.0 s, under |
| the new file 8 s | 6.4 s | FELL by 1.6 s, under |
| tests least memory above 4,500 MB | 5,373 MB | stood |
| / 1,690 MB or more | 1,694 | stood |
| written: the same kinds, the 27th picture, under 1 MB | so; one name not forecast: /tmp/.execution_flusher.log | stood but for that name |
| after the putting back: all eight | all eight | stood |

Cause of the shorter seconds this time: UNKNOWN.

## The one commit (B7928 (4))

The conditions held: both ends 0; 65 of 65, 0 failed; the putting back whole. So the commit was made, 3:44 PM, by the way pushed before in `b7928_one_sitting.forecast.md`, no working tree touched.

- Commit **34accaf9fc990d993be7462b531d5cc82bd8ae4f**, parent 07307998cb2eca1b0b812caa47e09c7a6c1c002a, tree 06b86f54d9b061ca073035a72d76413df395767f. Author and committer Brandon Church. The trailer counted once, the last line.
- `git diff-tree -r --numstat` against the parent, 2 lines: 242 0 tests/tools.hostignore.test.ts; 97 0 tools/hostcheck.mjs. Nothing under references/approved (0 lines).
- `git show <commit>:<path> | sha256sum`: tools/hostcheck.mjs e4c308b274fe7882e10eb4d8298c4d8d0a97a3a618d14f9078d4c913b3b85378, 520 lines; tests/tools.hostignore.test.ts 71d2ba7488ce45fc6242b8e555c28268ed4ea18c799028bdcc638f633d193b25, 242 lines.
- Before it: standing tree status 0, HEAD 07307998, approved status prints nothing, 15 OK of 15, / 1,694 MB.
- Pushed once, no force: `agent/whole-game-local-not-offered-4` = 34accaf9fc990d993be7462b531d5cc82bd8ae4f on the remote, a new branch. `-3`, `agent/whole-game-upper` and `agent/whole-game-upper-unread-2` all still 07307998.
- After it: standing tree status 0, HEAD 07307998; / 1,694 MB.
- Cost: 6 loose objects, 48,290 bytes (`find .git/objects -newer` the sitting's last mark, 1 folder); 0.43 s to make. Forecast "under 40 KB": FELL by about 8 KB. Forecast 6 objects, under 10 s, / unchanged: stood.
- It is not offered, not laid, not joined, not a proof. The tool was not run from it.

## Asked in B7928 (2): can a control character reach the record's file raw?

By file, not run. The record is written by `writeJson` (tools/lib/cli.mjs, line 187): `JSON.stringify(data, null, 2)`.
- A code under 32 in `ignore.unread` or `ignore.noSlash`: no. JSON.stringify writes it as an escape (\r, \t, \u00XX). STATED of the language, not run here.
- Code 127: yes. JSON.stringify does not escape it; it is written as the one raw byte, which JSON allows and `JSON.parse` reads back. STATED of the language, not run here.
- The record's `lines[].detail` holds the printed form (from `ruleShown`), so no control character at all.
