# B7928 (3): the third sitting of two starts, both diffs amended. Forecast, pushed before the sitting. And the commit of B7928 (4), its way.

Written 3:42:35 PM MT, Dec 14. / free 1,695 MB, MemAvailable 6,354 MB, 0 chrome, standing tree status 0 at 07307998, 0 files in the temporary folder.

The script: `b7928_one_sitting.sh`, 85 lines, 6,389 bytes, sha256 a4c1a63ae3c76f7981a1a8189a98043b8e6907f16f5d2fa03dfe522a437bdff6. `sh -n` of it: exit 0. It is `b7918_one_sitting.sh` with 26 lines changed (`diff`, 2 files): the two diffs are `b7918_hostcheck_ignore_row.diff` (527e20ee...) and `b7918_tools_hostignore_test.diff` (60632bf7...); the tool it must make is e4c308b2..., the test 71d2ba74...; the log, the marks and the json have new names (sitting3, mark3, tests_third). The gates, the two commands, the cuts (30 s and 45 s) and the putting back are the same lines.

## FORECAST of the sitting

| | forecast | cut |
|---|---|---|
| put in | apply --check and apply exit 0; tool e4c308b2; new test 71d2ba74, 14,418 bytes | |
| type check | exit 0; 9 s; 0 error lines | 30 s |
| type check, least MemAvailable | above 4,500 MB | |
| tests | exit 0; 27 s; 65 rows = 22 + 5 + 38, 65 passed, 0 failed | 45 s |
| the new file | 8 s | |
| tests, least MemAvailable | above 4,500 MB | |
| / | 1,690 MB or more at every read | no start under 1,640; stop under 1,600 |
| written outside /dev/shm | the same kinds as twice before; the 27th test picture in out/work/copies; under 1 MB | |
| after the putting back | tool 9020625a; the new test out of the tree; status prints nothing; HEAD 07307998; dist 3,915 files, digest 4fbe4b64; 0 files in /dev/shm/b7879/tmp; 0 chrome; 0 test runs | |

If it falls, the likeliest: the new case's detail, by an escape of mine in `ruleShown`. (The lead's own sum on a copy gave the four detail lines letter for letter: STATED by him.)

## The commit of B7928 (4), ONLY IF both ends are 0, the rows are 65 of 65 with 0 failed, and the putting back proves whole

No working tree touched. In the standing tree's repository, with an index of its own in /dev/shm:
1. df; standing tree status 0, HEAD 07307998; approved status prints nothing, 15 OK.
2. `GIT_INDEX_FILE=/dev/shm/b7928/index git read-tree 07307998cb2eca1b0b812caa47e09c7a6c1c002a`.
3. `git hash-object -w` of /dev/shm/b7912/hostcheck.changed.v3.mjs (must be e4c308b2 by sha256, 520 lines) and of /dev/shm/b7912/tools.hostignore.test.v3.ts (must be 71d2ba74, 242 lines); `git update-index --add --cacheinfo 100644,<blob>,<path>` for tools/hostcheck.mjs and tests/tools.hostignore.test.ts.
4. `git write-tree`; `git commit-tree <tree> -p 07307998...` with two `-m`, the second the one trailer line.
5. Before the push, by reading: `git diff-tree -r --numstat 07307998 <new>` is 2 lines (97 0 tools/hostcheck.mjs, 242 0 tests/tools.hostignore.test.ts); `git show <new>:<path> | sha256sum` gives e4c308b2 and 71d2ba74; the parent is 07307998; the author is Brandon Church; the trailer is counted once; the standing tree's status is 0 and its HEAD 07307998.
6. `git push origin <new>:refs/heads/agent/whole-game-local-not-offered-4`, once, no force.

Forecast: 6 loose objects, under 40 KB on /; under 10 s; / unchanged to the MB. No start of node, test or browser. Not offered, not laid, not a proof.
