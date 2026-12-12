# RUN.B7087.2 — tests/scene.vince.body-wholestep.test.ts on f7018a58 (one start, read only), and (2), (3) on paper

Written 10:30:57 AM MT, Dec 12. Root free 1793M. Forecast: FORECAST.B7087.1 at 1445303f, pushed 10:25 AM before the start.
Checkout f7018a58be2ca9d6548c5baf4c1cb15bb38b03db, tree clean before and after; no file changed, no throwaway copy made.
MEASURED by me from my own print unless marked STATED. Nothing is called MET.

## Misses, first
- None on the worse side. The forecast said "9 passed"; the print says "6 passed | 3 expected fail (9)": the three talk rows are marked it.fails of record and failed as marked, as the forecast's own text said.
- Read, with no forecast: the talk rows count 3, 5 and 9 ticks on this hash; the file's header says 8, 5 and 11 (measured on another hash). Not looked into; not the rise's row.

## (1) The start
`NO_COLOR=1 timeout 600 npx vitest run tests/scene.vince.body-wholestep.test.ts`. 10:25:39 to 10:30:06 AM. 264.53 s (forecast 250, 150 to 420). Exit 0. Root 1,793 MB before, lowest 1,779, 1,793 after.
| night | row 1, holds off their step | row 2, the reach's share | row 3, the talk's (it.fails) |
|---|---|---|---|
| seed 2 | green: left 0, right 0 of 53,619 off-step ticks | green: changes on 249 whole-step ticks, 0 off-step; right hold over 0.01 mm with it 0 | failed as marked, 3 ticks |
| seed 1987 | green: 0, 0 of 91,732 | green: 514 whole-step, 0 off-step; 0 | failed as marked, 5 ticks |
| seed 3 | green: 0, 0 of 76,361 | green: 494 whole-step, 0 off-step; 0 | failed as marked, 9 ticks |
At line 136: the rise answers the number 0 where null stood, and every such change falls on a whole-step tick. The file's header gives 232, 462 and 439 whole-step changes on cf3cf59d; here 249, 514 and 494. How many of the more are the rise's and how many the scratch line's under it: NOT READ (the file was not run on 8e8ca908).

## (2) The wrist's steps on film on a way home: by file, no read of mine gives them without a new test file
- tests/men.wrists60.test.ts draws rough files only (lines 50, 94, 97).
- tests/men.heldpush.test.ts (the probe) draws the men from rough files (lines 95, 103); only the rail is read on both tiers.
- tests/men.reach.test.ts has film rows, but its wrist's longest step is taken while a stack of his is live on the move (tests/men.reach.helpers.ts 341 to 343 stand in that branch), not on the way home after the stacks land.
- tests/men.padsin.test.ts draws film on the way home and counts pads, not wrist steps.
No start made. Proposed, not granted, either or both, each a throwaway copy under tests/ removed at once:
- a. The probe on film: a copy of tests/men.heldpush.test.ts with the men's files and tier film, seed 3, ticks 28,700 to 28,760 (the ante's let go 28,716 and its 20 ticks home). Prints the wrist's steps one by one and its height. About 30 to 60 s, bound 120 s. Forecast: no step over 60 mm; the steps' longest under 58 mm, 7 in 10.
- b. tests/men.wrists60.test.ts with the three "rough" changed to "film": three nights, every tick, both wrists. About 400 to 480 s, bound 600 s. Forecast: Vince R longest 57 to 59 mm, under 60 mm 8 in 10; whether the film body may read otherwise than the rough on a hand not the reach's is UNKNOWN, so a red from under the rise is possible, 2 in 10.

## (3) What I would offer as one hash, and what stays NOT READ in it
I would offer one commit holding src/scenes/men/reach.ts alone as it stands on f7018a58: Vince's rise in his top up (with the way after it begun from the risen wrist) and the same rise on a push clip's steps after its last let go, together 40 lines in and 5 out against 8e8ca908. tests/men.heldpush.test.ts would go back to its words on 8e8ca908 first, since on f7018a58 it still carries the scratch probe's row. That commit rests on the scratch line under it (the gate 8e8ca908, the corner, the lift, the held payment's form), none of which is offered; whether the rise can stand without that line, on 47016648 or on the joined line, is NOT READ. NOT READ in it by name: the wrist's steps on film in the top up (by me) and on any way home; how many mm the wrist rises on a way home; a push cut in over a risen step (no night of the three holds one); the first table's builder's two counts on f7018a58; tests/men.reach, tests/men.reach-aftertopup and tests/men.rowswhole on f7018a58 (they were read on 6f4e741c); tests/scene.donnie.body-wholestep and every other file of the tree on it; the rest of the hand beside the pads and the forearm against the edge; which pad point rules the 14.3 mm; other nights and seeds; the five counts on it; what is seen from a seat. Donnie has no rise: his top ups and ways home stand as they were. Headset: UNKNOWN by name; the emulator is not a headset.

Print: /dev/shm/men_builder-b6106/b7087/wholestep.home.txt (not committed).
