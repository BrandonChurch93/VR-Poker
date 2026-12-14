# B7918 (4): the second sitting of two starts, the amended test. Forecast, pushed before the sitting.

Written 3:31:58 PM MT, Dec 14. / free 1,695 MB, MemAvailable 6,323 MB, 0 chrome, standing tree status 0 at 07307998, 0 files in the temporary folder.

The script: `b7918_one_sitting.sh`, 85 lines, 6,391 bytes, sha256 d00ffeb8bf815a989a682da80608fbbca24e3e9415ec37484c80f9004c909b7e. `sh -n` of it: exit 0. It is `b7912_one_sitting.sh` with 24 lines changed (`diff`, 2 files): the test's diff is `b7912_tools_hostignore_test.diff` (71ea739b...), the test it must make is b35fb102..., and the log, the marks and the json have new names (sitting2, mark2, tests_second) so that nothing of the first sitting is written over. The gates, the two commands, the cuts (30 s and 45 s) and the putting back are the same lines.

## FORECAST

| | forecast | cut |
|---|---|---|
| put in | apply --check and apply exit 0; tool 23e8f532; new test b35fb102, 12,942 bytes | |
| type check, exit | 0 | |
| type check, error lines | 0. If it falls: a type in the new table of the REFUSES case | |
| type check, seconds | 10 (10.124 at 3:15 PM) | 30 |
| type check, least MemAvailable | above 4,500 MB (4,898 at 3:15 PM) | |
| tests, exit | 0 | |
| tests, rows | 64 = 22 + 5 + 37, 64 passed, 0 failed | |
| tests, seconds | 26 (26.135 at 3:15 PM); the new file 7 s | 45 |
| tests, least MemAvailable | above 4,500 MB (5,323 at 3:15 PM) | |
| / | 1,690 MB or more at every read | no start under 1,640; stop under 1,600 |
| written outside /dev/shm | npm's log twice; vitest's cache; one more test picture in out/work/copies (the 26th); Chrome's small file; dconf; small files in /tmp/.external_execution_events (their count not forecast); the tool put back. Under 1 MB | |
| after the putting back | tool 9020625a; the new test out of the tree; status prints nothing; HEAD 07307998; dist 3,915 files, digest 4fbe4b64; 0 files in /dev/shm/b7879/tmp; 0 chrome; 0 test runs | |

If it falls, the likeliest by my read: the 2 failed lines with --strict. A green is a reading with one changed and one untracked file in the tree: not a proof from a clean commit, no bar MET by it.
