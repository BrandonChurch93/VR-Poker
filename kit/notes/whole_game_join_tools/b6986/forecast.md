# B6986 (2): forecast and bounds BEFORE the first start (clock read 6:28:45 AM MT, Dec 12; root free 1,758 MB; /dev/shm free 3,851 MB)

Z133 = 07307998cb2eca1b0b812caa47e09c7a6c1c002a: a merge of my own, parents 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 and the engine's owner's a5da067f6ffddb0e0ae8cff9c52a38772e6d29ad,
tree 8a30ecca03149c1a5d13f8ce0495049f1109502e (a5da067f6's own tree), 1 file against 0743e0b4 (src/main.ts +2 -0), the trailer once and last, approved 0 lines and 15 OK.
Pushed to agent/whole-game-local-not-offered-3 (fast-forward 0743e0b4e..07307998c, no force). NOT on the unread line. Not laid, not joined.
Records check without a start (MEASURED): `bash /tmp/reccheck.sh 07307998…`: named 15, differ 0.

The script: kit/notes/whole_game_join_tools/b6986/seq31.sh. One start at a time in the standing tree /home/user/workspace/VR-Poker, checked out at Z133.
The tip's standing dist (3,913 files, 277 MB) is moved to /dev/shm for the run and put back at the end without a build. Logs in /dev/shm/b6986.
No start under 1,640 MB of root; a start is killed at 1,600 MB. 10 s before each browser. A start that ends by its bound alone stops the list.

| # | start | command | forecast s | bound s | forecast taken from | outcome forecast |
| - | - | - | - | - | - | - |
| 1 | tsc | `npx tsc --noEmit` | 15 | 60 | Z132's chain (about 8 s) | exit 0 |
| 2 | the three, 1 | `npx vitest run --project unit tests/table.dealjoin.test.ts` | 85 | 128 | 80.66, 83.28 s | 5 of 5 |
| 3 | the three, 2 | `… tests/shop.economy-stress.test.ts` | 90 | 135 | 87.34, 83.75 s | 12 of 12 |
| 4 | the three, 3 | `… tests/hands.playthrough.test.ts` | 75 | 113 | 70.93, 69.78 s | 6 of 6 |
| 5 | build | `npm run build` | 27 | 60 | 25.3 s on the tip (7:17 PM Dec 11) | exit 0 |
| 6 | hostcheck | `node tools/hostcheck.mjs --skip-build --strict` | 17 | 60 | 17 s on an earlier hash | UNKNOWN on my paper; the owner STATES the first load at 4 files, 4.74 MB of 25 |
| 7 | reload file whole | `npx vitest run --project browser tests/page.b3635-reload.test.ts` | 560 | 840 | 607, 519, 572, 503 s on 3d532969 | exit 1: the film row red by name; the rough row, B4478, B4561 red or green by turns; B4837 green |
| 8 | context-loss file whole | `npx vitest run --project browser tests/page.contextlost.test.ts` | 450 | 675 | 443, 450 s on earlier hashes | 3 rows; Part 1 UNKNOWN (the owner STATES it red on 0743e0b4 and green on a5da067f6 on his machine) |
| 9 | made files | `sh /tmp/made_h.sh` | 494 | 741 | 494 s on Z132 | no tracked file moves but the date line of audio/records/PHASE5-GATE.md |

Sum of forecasts 1,813 s and 40 s of waits before the browsers: about 31 minutes, 9 starts. Sum of bounds 2,812 s.
Start 9 is one script; inside it siplooks runs beside the other commands, as on every link before (2 processes at most).
NOT in this list: tests/engine.headset.test.ts (ruled to the owner by the lead, B6986), the nights, the unit whole, the browser whole.

# B7018 (1): forecast and bounds BEFORE the first start (clock read 7:20:58 AM MT, Dec 12; root free 1,747 MB; /dev/shm free 3,573 MB)

Z133 = 07307998cb2eca1b0b812caa47e09c7a6c1c002a, on the unread line since 7:09 AM, NOT LAID. The script: kit/notes/whole_game_join_tools/b6986/seq32.sh.
Three starts, one at a time, the cheapest first, in the standing tree checked out at Z133, with Z133's own dist of 6:34 AM (stamp 07307998, changes "") put in place of the tip's; no build; both put back at the end.
No start under 1,640 MB of root; a start is killed at 1,600 MB. 10 s before the draws and before the browser. A start that ends by its bound alone stops the list.

| # | start | command | forecast s | bound s | forecast taken from | outcome forecast |
| - | - | - | - | - | - | - |
| 1 | the placer alone | `npx vitest run --project nights tests/ui.placer-budget.test.ts` | 13 | 60 | 12.88, 11.29 s on 0743e0b4 | 2 rows; seed 2 red by turns on my list (1 red in 10 readings on 0743e0b4), seed 1987 green |
| 2 | the draws on rough | `VRPOKER_AGENT=whole_game_joiner node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough` | 61 | 120 | 61 s on 0743e0b4 | exit 1; the print with the bytes of 0743e0b4's (F1 to F3 stand: table 25 of 20, Sal's head 5 of 4, Donnie's head 5 of 4) |
| 3 | the headset file alone | `npx vitest run --project browser tests/engine.headset.test.ts` | 395 | 600 | 393.6 s on 0743e0b4 (mine), 383.46 s earlier | 8 rows; rows A and B red by turns on my list; the owner STATES 8 of 8 on this tree |

Sum of forecasts 469 s and 20 s of waits: about 8 minutes. Sum of bounds 780 s.

# B7018 (2): the nights on Z133, forecast and bounds BEFORE the first start (clock read 7:31:09 AM MT, Dec 12; root free 1,751 MB; /dev/shm free 3,573 MB)

Z133 = 07307998cb2eca1b0b812caa47e09c7a6c1c002a, on the unread line, NOT LAID. The script: kit/notes/whole_game_join_tools/b6986/seq33.sh.
Five starts, one at a time, the cheapest first, in the standing tree checked out at Z133 with Z133's own dist of 6:34 AM in place; no build; the tip and its dist put back at the end.
No start under 1,640 MB of root; a start is killed at 1,600 MB. A start that does not exit 0, or ends by its bound alone, stops the list. Bounds are 1.5 times the forecast (the placer's 60 s).

| # | start | command | files, rows | forecast s | bound s | forecast taken from (0743e0b4, my machine) | outcome forecast |
| - | - | - | - | - | - | - | - |
| 1 | the placer | `npx vitest run --project nights tests/ui.placer-budget` | 1, 2 | 13 | 60 | 12.88, 11.29, 14.12 s | 2 of 2; seed 2 red by turns on my list |
| 2 | shop, table, world | `… --project nights tests/shop. tests/table. tests/world.` | 7, 121 | 234 | 351 | 233.69 s | 121 of 121 |
| 3 | the men | `… --project nights tests/men.` | 4, 13 | 628 | 942 | 628.14 s | 13 of 13 |
| 4 | the scenes | `… --project nights tests/scene.` | 9, 63 | 931 | 1,397 | 930.95 s | 63 of 63 |
| 5 | faces, hands, join | `… --project nights tests/faces. tests/hands. tests/join.` | 9, 16 | 2,080 | 3,120 | 2,079.76 s | 16 of 16 |

Sum: 30 files, 215 rows, forecast 3,886 s (about 65 minutes), end about 8:37 AM MT. Sum of bounds 5,870 s.
A correction to the paper above (B7018 (1), row 1): "1 red in 10 readings" was written without a count; the number of readings of the placer on 0743e0b4 is UNKNOWN as written there; the one red (2.613 ms, 3:02 PM Dec 10) is on my paper.

# B7018 (2), the list goes on (clock read 7:32:17 AM MT, Dec 12; root free 1,751 MB)
Start 1 (the placer) by seq33.sh, MEASURED: 7:31:51 to 7:32:03 AM, 12.09 s, exit 1: seed 2 RED, least 4.311 ms against 2.0 (on my list, red by turns); seed 1987 green, 1.003 ms. Log: seq33.07307998.log.txt.
seq33.sh stopped the list on that exit (a miss of mine: a red on the list is no stop). Starts 2 to 5 are begun by seq34.sh: seq33.sh without the placer's line; the same commands, forecasts and bounds as in the table above
(234 s bound 351; 628 s bound 942; 931 s bound 1,397; 2,080 s bound 3,120; sum 3,873 s, about 65 minutes, end about 8:38 AM MT). In seq34.sh a start that does not exit 0 stops the list: no row of these 29 files was red on 0743e0b4, so a red there is off the list.

## B7030 (1): ONE reading of the placer alone on Z133 07307998 (written 8:13:32 AM MT Dec 12, before the start; root 1,728 MB free)
- Script: seq35.sh (sha256 aa36bd199cbe39e3d635b00f5dfdf7b74189d429138fab37f821ed20dbab1f31). Begun only after seq34.sh has ended and the tip is back, with 0 chrome and 0 vitest, root at or over 1,640 MB (killed at 1,600).
- It moves the tip's dist out, checks out Z133, puts Z133's dist in, then waits 125 s with nothing of mine running and no push of mine, then ONE start: `npx vitest run --project nights tests/ui.placer-budget` (1 file, 2 rows).
- Forecast of the start: 13 s (MEASURED before on Z133: 14.12 s at 7:21 AM, 12.09 s at 7:31 AM). Bound 60 s, as pushed before for this start in seq33.sh.
- Forecast of the whole script: about 150 s (125 s wait, 13 s start, about 12 s of moves and checkouts).
- It calls nothing MET either way (B7030 (2)). Green: it stands beside the red of start 1 as two readings of one check. Red: stop and mail at once. Then the tip and its dist go back.

## B7046 (1): ONE start of the unit whole on Z133 07307998 (written 9:15:25 AM MT Dec 12, before the start; root 1,742 MB free)
- Script: seq36.sh (sha256 9f11ea8fea42befc284f31ca9ddcb0f7f8eccb70e83ce2967f5dd5adf4e3b9b3). Gates before it: head = the tip 0743e0b4, status 0, 0 chrome, 0 vitest, root at or over 1,640 MB. It moves the tip's dist to /dev/shm, checks out Z133, puts Z133's dist (stamp 07307998, changes "") in place; no build. At the end the tip and its dist go back.
- The ONE start: `npx vitest run --project unit --no-file-parallelism --maxWorkers=1 --reporter=default --reporter=json --outputFile=/dev/shm/b6986/unit_whole.json` (the command of my unit whole on 0743e0b4, B6001 (3)(b); log and JSON to /dev/shm, not to root).
- Forecast of time: 14,850 s (MEASURED on 0743e0b4, my machine: 14,847.55 s; Z133 differs from it by 1 file, src/main.ts +2 −0, by `git diff --stat`, 1 command). Bound: 22,275 s (1.5 times). Begun about 9:17 AM, forecast end about 1:25 PM MT.
- Forecast of root's low: about 1,668 MB. (MEASURED on 0743e0b4: 1,210 MB before the whole, least read 1,136 MB near its end, 1,193 MB after: a fall of 74 MB; then the log and JSON, about 6 MB, were on root; now they are not.) 1,668 is over 1,640: the start is made. The script reads root each 2 s and kills the start under 1,600 MB; it writes root and the count of files printed into its log each 600 s.
- Forecast of the rows: 728 files, 6,329 rows; 25 failed = the 24 named unit rows of the list (red_rows.0743e0b4.print.txt) and tests/tools.media's clip row, which is not among the 33: it fell on my machine on 0743e0b4 on its disk ask ("Only 1.2 GB of disk is free; work.freeDiskGb asks for 5"), and root here is 1.7 GB. Any other red is off the list and is mailed at once.
- Beside it, of mine: watch reads (a grep of the log, df, one ls-remote, each about 200 s) and a notes push each 20 minutes at most. Nothing else.
