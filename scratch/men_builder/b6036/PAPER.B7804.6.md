# PAPER.B7804.6 (men_builder, 10:42 AM MT, Dec 14): B7804 (ix), f7018a58 without the rise, by git and by file, NOT TYPED

Forecast pushed first: FORECAST.B7804.5 (9e5abd22). No start, no checkout, no fetch, nothing typed. Reads were git log, git diff, git grep and git show of objects in my store.

## MISSES FIRST
1. Words read that FORECAST.B7804.5 did not name: "topUps" in the git grep; "B7042", "B7075", "way home", "last let go" in the four tests.
2. The git grep for "rise" over tests printed about 40 lines of the faces' tests that have nothing to do with this (the laugh's rise, a lid's rise). Read and left.
3. After that git grep the tool said it stopped a background process the command left running. I started none by name; pgrep reads 0 (below).
4. C92: PAPER.B7804.4 names src/scenes/men/holds.ts "85" for DONNIE_FAN; that number was typed from the order of a print, not counted.

GUARD: nothing in B7804 differs from my papers beyond its own (b).

## WHAT I TOOK "THE RISE" TO BE (decided, not asked)
The two commits at the top of f7018a58's line: 6f4e741c (B7042 (1): Vince's wrist risen in his top up where a pad point is under the table's top) and f7018a58 itself (B7075 (4): the same rise on the way home after a push's last let go). That is the range 8e8ca908..f7018a58.
NOT COUNTED as "the rise": the earlier raises under it, which stay in: the lift L-b (6e61bdeb: on a way in the wrist is raised where a pad as drawn is under the felt; padsShort, reach.ts 1084 and 1180), W and its spread (d4411557, 91075c36). If the lead means those too, the count below is too small and they are NOT COUNTED here.

## THE LINES THAT WOULD COME OUT, BY COUNT
- MEASURED (git diff --numstat 8e8ca908..f7018a58): src/scenes/men/reach.ts 38 in, 3 out; tests/men.heldpush.test.ts 15 in, 14 out. No other file.
- By step: 6f4e741c is 29 in, 1 out in reach.ts; f7018a58's own commit is 11 in, 4 out. SUM 40 in, 5 out by step; 2 lines of the first are rewritten by the second, so 38 in, 3 out net.
- So without the rise: 38 lines of reach.ts come out and 3 go back as they were. The 38:
  - 2 lines at 796-797: the way begins from the risen wrist (cameWrist.y += padsShort()).
  - the top up's note, RISES, risenInTopUp, risenAsPosed (the two-pass raise and solveArm) and the way home's note and risenHome, at 1125-1160.
  - the 3 lines that go back: 1215 "if (!track) return risenInTopUp(now.name)" to "return null"; 1238 "return risenHome(track, now.step)" to "return null"; 1257 "if (shares.abs <= 0 && !paced) return risenHome(track, step)" to "return null".
- SUM: f7018a58 over 0743e0b4 reads 348 in, 28 out in reach.ts; without the rise 310 in. The outs: between 25 and 28, NOT COUNTED to the line (I did not read which of the 3 lines are the base's own).
- MEASURED (git grep at f7018a58 over src and tests): RISES, risenInTopUp, risenAsPosed, risenHome stand on 9 lines, all in src/scenes/men/reach.ts. No other src file and no test names them. padsShort (1084) and topUps (820) stay: each has other readers (1180; 883, 971, 1330, 1388, 1474).
- de06a74e, my closed checkout, carries the first 29 of these lines (27 letter for letter); it is not touched by this.

## WOULD ITS OWN TESTS READ THE SAME? BY FILE ALONE, NOT RUN
| file at f7018a58 | rows | expects | names the rise | without the rise |
|---|---|---|---|---|
| tests/men.heldpush.test.ts | 1 | 1 | by its window, not by name | the expect: RECKONED the same; the prints: NOT the same |
| tests/table.payhold.test.ts | 1 | 7 | no | the same |
| tests/men.padsin.test.ts | 1 a tier | 1 | no | the expect the same; the prints NOT the same |
| tests/men.padsin.helpers.ts | 0 | 0 | no | a helper: counts would differ |
- tests/men.heldpush.test.ts was pointed at the rise by 6f4e741c (15 in, 14 out): seed 3, ticks 28,600 to 28,700, Vince's top up and the ante cut over it. Its one expect (line 250) is that no wrist of his goes over 60 mm in one tick of the window. The rise moves the wrist; without it the clip's own steps are drawn. RECKONED it stays as it is; NOT RUN. Its PADS and RAIL SUM lines (pad points under the felt, under the rail's drawn face) are exactly what the rise changes: they would NOT print the same.
- Its lines: 0 need come out. If the probe were pointed back at Donnie's seed 2 as before the rise, that is the same diff backwards: 14 in, 15 out, and the expect "a held push of Donnie's in the window" comes back.
- tests/table.payhold.test.ts: "Nothing is drawn" (its line 10); it reads the world's payments. The rise is in the drawer alone (reach.ts apply gives a Reached to the drawing; no tick, stamp or move is written by it). By file: the same.
- tests/men.padsin.test.ts: "counted and printed, no bar"; its one expect (line 100) is that pushes were counted. The same. Its counts "after the last let go" and the top ups' for Vince would differ.

## FORECASTS
R1 STOOD (38 lines, inside 29 to 90; reach.ts alone under src). R2 STOOD (one test is pointed at the rise; table.payhold is not). R3 STOOD (0 lines of tests need come out; 29 lines move if the probe is pointed back).

## PROCESSES AND FILES
git log, diff, grep, show; rg, cut, head on their output; git plumbing and push; df, free, pgrep, date. Written: FORECAST.B7804.5 and this paper under out/work/men/b6036; scratch.index made and removed by the push.

## NOT DONE
No number of the rise or of its absence was run. Which of the 3 lines are the base's own. The earlier raises (the lift, W) NOT COUNTED.

## NEXT, with no mail of its own unless it stops me
The next FOUND, NOT MENDED of my own papers, on paper, forecast first.

## STANDING
Nothing named, offered, laid or joined; no bar MET; a read by file calls nothing MET. f7018a58, 6f4e741c, de06a74e and every scratch hash stay scratch; 47016648 stays the named hash. No way and no road chosen (Road M NOT GRANTED; every part of Road P stays paper); the sheen NOT CHOSEN; U1 and onmove.ts 161, 162 NOT TYPED; T5, T7 and the rail on the held payments NOT MET by name. Headset: UNKNOWN by name; the emulator is not a headset. Film, an eye that leans, Vince's lean back after his raise, the drawn look of the ride and the landing's sound: NOT READ by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read. I sent nothing to any builder, owner, joiner, reader or the clerk.
