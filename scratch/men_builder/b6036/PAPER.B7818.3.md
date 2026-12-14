PAPER.B7818.3 (men_builder, 11:36 AM MT, Dec 14): the second print, B7818 (2). MEASURED by ONE start on de06a74e, rough, on the workspace's own engine in a test process: no browser, no emulator, no headset. Headset: UNKNOWN. A read on scratch calls nothing MET. Nothing is mended from the print.

GUARD: nothing in B7818 differs from my papers.

## The start
11:33:35 to 11:34:33 AM MT, 57.865 s wall, exit 0, 1 of 1 green, not cut (bound 120 s). Root before 1,678 MB, lowest 1,664, after 1,678. Memory before 6,798 MB, lowest 6,221, after 6,805. The copy tests/zz_men.b7818.test.ts was made, started once, removed; git status 0 lines, references/approved 0 lines, pgrep 0. Pictures 15 OK of 15 before it. The print: /dev/shm/men_builder-b6106/b7272/print.b7818.txt, 285,242 bytes, 1,611 lines, sha256 def5e2daaba272f2..., in memory only, not pushed. Words: blob 8e35017a, pushed with FORECAST.B7818.2 (b69e69b9). Sums: sum.b7818.py, sum2.b7818.py, sum3.b7818.py beside the print.

## Misses first
- C98, a correction of my mails of 11:09 to 11:23 AM: the ticks I gave for happenings were the happening's OWN tick, one under the world's count (Vince's move "5171" is the world's count 5172). This paper gives the world's count. No count of counts changes.
- C99, a correction of PAPER.B7813.7: "the table takes Sal's row up from the state each tick" does not hold on every look. On 3 of Sal's 12 looks (3rd, 6th, 10th) his five cards lie in the row for his whole look of 80 counts and go to his hand at count 117. FOUND, NOT MENDED. Why those three: NOT READ.
- "What mayMove answers" is NOT ASKED: the gate writes when asked (said in FORECAST.B7818.2 before the start). The print gives the state it reads. Of the talk's part it sees the lines being said, not the talk's queue, and not a line's level.
- A giver's memory of seed 1987 bending a later seed: no FT line came, so nothing rests on it.
- Every forecast of FORECAST.B7818.2 STOOD (below). R5 of .1b FELL in part before the start (said there).

## (a) From which count s.cards reads held
- On 36 looks of 36 (12 each of Donnie, Vince, Sal, seed 1987) s.cards reads "held" on the look's count 0, and on every count from there to his first move. No count reads anything else.
- Where the table has his five cards meanwhile ("row" on the table, then "fan" at the man):
  - Donnie: look of 100 counts (88 on 4). In the row for the whole look on 12 of 12; to the fan at count 123 to 126 (217 once). His first move at count 192 to 395.
  - Vince: look of 80 counts. In the row for the whole look on 12 of 12; to the fan at count 402 to 670. His first move at count 537 to 908.
  - Sal: look of 80 counts. To the fan at count 37 on 9 looks; at count 117, after the look, on 3.
- So the state says held from the first count; the table's cards follow 23 to 590 counts after the look has ENDED for Vince and Donnie.

## (b) The rider's counts: node, nearest pad point, pads' middle (left hand; to the nearest of his five cards, mm)
| man | count | node | NEAREST PAD POINT | pads' middle |
| Donnie | 0 | 329.8 | 240.5 | 271.9 |
| Donnie | 16 | 318.1 | 245.6 | 272.4 |
| Donnie | 32 | 323.6 | 258.2 | 285.3 |
| Donnie | 48 | 324.8 | 259.4 | 286.4 |
| Donnie | 64 | 325.9 | 260.6 | 287.5 |
| Donnie | 99 | 332.2 | 242.8 | 273.9 |
| Vince | 0 | 297.3 | 205.0 | 278.4 |
| Vince | 16 | 316.6 | 249.2 | 337.6 |
| Vince | 32 | 318.3 | 253.6 | 342.0 |
| Vince | 48 | 317.0 | 254.0 | 342.3 |
| Vince | 64 | 296.6 | 209.4 | 289.8 |
| Vince | 79 | 292.8 | 200.3 | 274.8 |
Pad points: Donnie 243, Vince 229, by the bone names _3_L. The node lies 65.7 mm (Donnie) and 75.4 mm (Vince) from the pads' middle on every count. The node's numbers equal the first print's. By the hold as ruled (the nearest pad point): the hand is 200 to 261 mm from the nearest card on every count read; the cards are not in it.

## (c) The 8 late moves and the 13 first antes
The gate by file (src/game/system.ts 81-100; src/talk/engine.ts 1536-1545) holds a man: while his own action is busy; while Sal is inside an action the game ordered; and by the talk while he speaks, while a call of the game is queued or said, or (first turn of a hand) while an exchange begun at the shuffle goes on.
- The 8 late moves (world's counts): Vince 5172 (219), 10516 (296), 22867 (219), 28532 (286), 46042 (298); Donnie 6908 (360), 28854 (322), 46470 (283).
- On 8 of 8 the move came ON THE COUNT AFTER a line ended, and the line was ANOTHER man's: Sal's on 7 (B1.06, E2.05, B1.15, B1.01, A4.03, B1.07, A4.03), Donnie's on 1 (A6.79, before Vince's 22867). His own body was busy on 0 counts of the 8. Sal was inside an ordered action on some counts of 3 (52, 52, 56 counts, "take a fold" at 22648). Donnie spoke himself on some counts of 2 (148, 104), not on the last.
- Counts with nothing held: 0 on each of Vince's five; 45, 24, 29 on Donnie's three. On all 8 the wait was the line.
- Over all 85 turns: a line was being said on some count of 63; Sal inside an ordered action on some count of 19; the mover's own body busy on 6 (all Sal's). 27 of 85 moves came on the count after the last held count. No turn had over 210 counts with nothing held.
- The 13 first antes: on 13 of 13 Donnie's ante came on the count after a line of Sal's ended (A1.01 on 6, A1.02 on 5, A1.06 once, E2.01 on the first hand), and Sal was inside an ordered action for the first 24 counts ("call the ante" on the one I read by eye). The 59, 82, 103, 105, 194 counts are the length of Sal's call, not the gap's 30.
- Whether each of those lines is a "call of the game" in the talk's sense: NOT PRINTED (the world's list of lines carries no level).

## (d) A push of five
NOT MET. Read: seed 1987 to count 68,460 and, after it, 150,000 counts: seed 1988 to 68,460, seed 1989 to 68,460, seed 1990 to 13,080. A second, third and fourth night started in the one process with no throw. The three men's pushes over the four: 332, by stacks of 1: 205, of 2: 96, of 3: 4, of 4: 22, of 6: 5, of 5: 0. So move.ride through a push of five is NOT READ. On the 227 stacks of seed 1987's pushes mvRide reads "undefined" on 227; move.ride reads "undefined" on the 186 with a move and is not there on the 41 with none. Whether the rules can give a man a push of five at all: NOT READ.

## Forecasts of FORECAST.B7818.2
Seconds 55 to 110: 57.9, STOOD. Root lowest 1,655 or more: 1,664, STOOD. Memory lowest 5,500 or more: 6,221, STOOD. Print 0.2 to 2 MB: 0.29, STOOD. Reds none: STOOD. D: 342 happenings of 342 on the first print's counts, STOOD. (a) STOOD. (b) STOOD (200 to 261 mm; 66 and 75 mm). (c) STOOD (8 of 8; 13 of 13). (d) STOOD.
