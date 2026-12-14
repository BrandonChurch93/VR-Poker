# B7942 (3): Road 1, the publisher's commands in order with the print each must give; the two tools' prints

Paper only. Clock read 4:10:32 PM MT, Dec 14, in its own step. / free 1,694 MB. By git alone, nothing
written, no checkout, no fetch, no build, no start. The reads were named first (commit
d3c16830ff166fcb4c008b313e134a0ef689bc10).

## First: my machine does NOT hold the page commit

MEASURED, `git cat-file -t` in both of my repos (the standing one and the notes one), 3 objects each, 6
calls: commit 0e46adbc9eb78e2746c169167e8841f935b98548, tree 3f997f32480ed3b90fbda013f294da0c7b8dbdc6, blob
e79034dca3b349e9b048468989a4d88262f05a56 (index.html): each "could not get object info". Its store stood
in /dev/shm and was removed after the push (`b7812_page_branch.07307998.md` line 7). So no number below is
read by git today. Each is from that paper (MEASURED 11:04 AM today, by GitHub's API as text and by the
folder `dist`), and is here a FORECAST of the publisher's print. A fetch would settle it: not granted.

## The publisher's commands, in order

| # | Command | Must print |
| --- | --- | --- |
| 1 | `git fetch origin agent/page-built-07307998c` then `git rev-parse FETCH_HEAD` | `0e46adbc9eb78e2746c169167e8841f935b98548` |
| 2 | `git rev-parse 'FETCH_HEAD^{tree}'` | `3f997f32480ed3b90fbda013f294da0c7b8dbdc6` |
| 3 | `git cat-file -p FETCH_HEAD \| grep -c '^parent'` | `0` |
| 4 | `git ls-tree -r FETCH_HEAD \| wc -l` | `3915` |
| 5 | `git ls-tree -r -l FETCH_HEAD \| awk '{s+=$4} END {print s}'` | `283058692` (283.06 MB) |
| 6 | `git rev-parse FETCH_HEAD:index.html` | `e79034dca3b349e9b048468989a4d88262f05a56` |
| 7 | `git show FETCH_HEAD:index.html \| sha256sum` | `20930ce12761110fbe392fa4b29fc5f854871fb874e33cc7de5814bb7e5066c8` |
| 8 | `git show FETCH_HEAD:index.html \| wc -c` | `5969` |

- Rows 1, 2, 4, 5, 6: from the paper's lines 5 and 12 to 16 (API). Row 3: line 13. Row 7: the sha256 of
  `dist/index.html` on my machine (paper `b7801_vii_cost_of_a_page_folder.07307998.md` line 10); that blob
  e79034dc… is the same bytes: the paper's line 16 (`git hash-object dist/index.html` gave the same id).
  Row 8: `wc -c dist/index.html`, read 4:02 PM today.
- Any other print: the folder is not the one read; stop.

## tools/signedout.mjs at 07307998 (141 lines; `git show 07307998…:tools/signedout.mjs`)

- Prints, always (lines 117 to 133): `Signed-out check, <when>, <browser>`; `  asked:  <url>`; `  landed:
  <url> (HTTP <status>)`; `  waited: <s> s, until <sign>`; `  served: <what>`; `  still:  <file>`.
- PASS, exit 0 (line 134): `  served: the game's page`, then `  the game is the top page: …` or `inside a
  frame: …` (line 123), `  the game says: ready` (124), `  xr-spatial-tracking where the game is: <allowed
  or not>; navigator.xr present: <true or false>; canvas …` (125).
- Exit 2: `  served: a wall or an error, not the game` or `a page with no game canvas found` (line 106),
  with `  title:` and `  text:` (127, 128). Exit 3: the game's page served, `the game says:` not `ready`.
  Exit 1: `The check could not run: …` (136), or no address (lines 33, 37).
- Exit 0 does NOT ask that the permission is allowed: line 134 reads the game's state alone. Line 125 must
  be read by eye.

## tools/hostcheck.mjs at 07307998 (423 lines)

- Each line (tools/lib/cli.mjs line 199): `PASS  <name>: <detail>` or `FAIL  <name>: <detail>`.
- Then one `NOTE  the headset permission xr-spatial-tracking at the live address: <result>` (line 397).
  Without `--live`: "not asked in this run (give --live)…". With `--live --url`: the feature as read, with
  `(<url>; served: the game's page)`; or `UNKNOWN (the game was not served to this browser)` with `served:
  not the game (a wall, a bot check or an error)` (line 305); or `UNKNOWN (<error>)` (line 307). Never a
  failure.
- Last line (419): PASS: `Hostcheck: PASS, N of N lines. Record: <file>`, exit 0 (as held, Dec 12, with
  `--skip-build --strict`: `Hostcheck: PASS, 13 of 13 lines. Record: out/work/hostcheck/hostcheck.json`).
  FAIL: `Hostcheck: FAIL, k of N lines. Record: <file>`, exit 1. A wrong flag: the usage, exit 2
  (cli.mjs lines 79 to 82). Any other error: `Hostcheck failed: …`, exit 1 (line 84).
- It reads the folder `dist` of the tree it runs in, or `--dist DIR` with `--skip-build`; the publisher's
  folder from the branch is read with `--skip-build --dist <dir>`. The record then goes to
  `out/work/hostcheck/hostcheck.other.json`.
