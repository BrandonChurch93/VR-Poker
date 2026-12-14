# B7912 (4): the one sitting of two starts. Forecast, pushed before the sitting.

Written 3:14:21 PM MT, Dec 14. / free 1,695 MB, MemAvailable 6,340 MB, 0 chrome.

The script: `b7912_one_sitting.sh`, 85 lines, 6,367 bytes, sha256 320c6bedb6d9fa5482cc26a800bb7642d3bd47b1f201d205daa13b6e672b1589. `sh -n` of it: exit 0. It is run once; it refuses a second sitting (its log exists).

What it does, in the lead's order:
- (i) Gates before each start: MemAvailable 3,000 MB or more, / 1,640 MB or more, 0 chrome, 0 test runs. A sampler reads both every half second; under 1,600 MB on / it stops the running start.
- My own gates first: HEAD 07307998, status 0, the tool at 9020625a, both diffs at their sha256 (5b92e4bf, f0681f3b), the new test not in the tree.
- (ii) `git apply --check` of both, then `git apply` of both, uncommitted. The tool must then be 23e8f532 and the new test c0797db7 (the copy the diff was made from), or nothing starts.
- (iii) Start one: `timeout -k 3 30 npx tsc --noEmit` (package.json's `typecheck` is `tsc --noEmit`; the same command as Dec 12). By tsconfig.json `noEmit` is true and nothing there is incremental: it writes no file in the tree. So it is started.
- (iv) Start two, whatever the end of start one: `TMPDIR=/dev/shm/b7879/tmp timeout -k 3 45 npx vitest run --project unit tests/tools.hostignore.test.ts tests/tools.files.test.ts tests/tools.hostcredits.test.ts --reporter=default --reporter=json --outputFile=/dev/shm/b7879/tests_one_start.json`, log to /dev/shm/b7879/tests_one_start.log.
- (v) Put back whatever the ends: the tool copied back from the held copy of 9020625a; the one untracked file tests/tools.hostignore.test.ts removed; then the status, HEAD, dist's count and one sha256, the files left in the temporary folder, chrome.
- What was written outside /dev/shm: three marks, then `find /home /tmp /root /var/tmp` for files changed in each span. It lists what anything on this machine wrote in the span, not the start alone (the chain of pid 26565 and my vite are alive).

Said first: I ran `git apply --check` of both diffs once at 3:12 PM in the standing tree, before the script, to see the paths: exit 0, status still 0. It writes nothing. The script makes the check again.

## FORECAST

| | forecast | bound |
|---|---|---|
| start one, exit | 0 | |
| start one, error lines | 0. The new file was never type-checked: if it falls, it falls here, in tests/tools.hostignore.test.ts | |
| start one, seconds | 9 (8.16 on Dec 12) | 30 |
| start one, least MemAvailable | above 4,500 MB (never measured for it) | gate 3,000 at the start |
| start two, exit | 0 | |
| start two, rows | 61 = 22 + 5 + 34, 61 passed, 0 failed | |
| start two, seconds | 30 | 45, cut there |
| start two, least MemAvailable | above 3,500 MB | gate 3,000 at the start |
| / | 1,690 MB or more at every read; 1,695 after | no start under 1,640; stop under 1,600 |
| written outside /dev/shm | npm's own log files under ~/.npm (npx, twice); vitest's cache under node_modules/.vite; .git/index if `git status` refreshes it; the tool and the new test (put in, put back). Under 5 MB in all, not measured before | |
| after the putting back | tool 9020625a; status prints nothing; HEAD 07307998; dist 3,915 files, digest 4fbe4b64 as at BEGIN; 0 files in /dev/shm/b7879/tmp; 0 chrome; 0 test runs | |

Not forecast because not known: which row falls first if one does. A green is a reading with two uncommitted files in the tree: not a proof from a clean commit, no bar MET by it.
