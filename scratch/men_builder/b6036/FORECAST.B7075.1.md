# FORECAST.B7075.1 — the way home's rise for Vince, a scratch trial over 6f4e741c, pushed before the first start

Written 10:05:19 AM MT, Dec 12. Root free 1793M. No start made yet under B7075.

## What is built (scratch, not offered)
Commit f7018a58be2ca9d6548c5baf4c1cb15bb38b03db on scratch/men_builder-b7075-home, parent 6f4e741c. One file, src/scenes/men/reach.ts, 11 lines in, 4 out:
- `risenAsPosed`: the loop that was inside `risenInTopUp` (up to 2 passes of `padsShort`, the arm solved with the hand's turn as posed), unchanged.
- `risenHome(track, step)`: for Vince, on the clip's steps after its last let go, `risenAsPosed`; else null.
- `apply`: the two places that answered null there now ask `risenHome`: the line "shares.abs <= 0 and not paced", and the end of the form with no stack on his move.
No body file, no clip, no head's file, no test changed.

## Three starts, one at a time, stop at the first red, no fourth
| # | start | bound s | forecast s | forecast |
|---|---|---|---|---|
| 1 | type check (`npx tsc --noEmit`) | 120 | 6 to 15 | exit 0, no line. |
| 2 | tests/men.wrists60.test.ts | 520 | 400 (385 to 430) | 6 passed, 0 OVER lines. Vince R longest 57.8 to 58.8 mm on each of the three nights (it was 57.8 on all three). Vince L 58.6, 59.2, 59.1 as before. Donnie's and Sal's lines as the 8:46 AM print on 6f4e741c. |
| 3 | tests/men.padsin.test.ts (the rail count) | 360 | 275 (265 to 295) | 2 passed (it holds no bar). Vince, a pad under the rail's drawn face at any time of the push clip: rough 19 to 0, film 41 (held 1 of 3) to 0 (held 0 of 3). Part gone, ticks under: rough 100 to 0, film 408 to 0. Film, seed 3's ante since 28,648: gone 8 of 20 to 0 of 20. Every other line as the 9:49 AM print on 6f4e741c. |

Reds forecast by name: in start 2, the 60 mm bar on Vince's right wrist, 2 in 10 (a rise that ends between the two steps of his longest step on a way home). None in 1 and 3.
Odds: the film and rough counts all at 0, 7 in 10; a remainder is possible where the arm runs short or a point lies past 600 mm out, where the reach knows no top.
About 690 s in all. Root: a dip to about 1,779 MB, 1,793 after. No start under 1,640 MB; stop at 1,600 MB.

## Stops
- Any red: stop, mailed first with its line and number, not mended. No fourth start.
- A line over 60 mm: said first, stop.
- Worse side: Vince R longest over 58.8 mm; any count under the felt or the rail higher than before; a line of Donnie's or Sal's changed. Stop and mail.
- Better side or neither: printed as a miss, go on.
- A start ended by its bound alone is not repeated; said NOT DONE by name.

## What these starts do not read (said before them)
- The first table's builder's "12 steps under the table's top" is his count; my rail count counts the felt inside the rail and the rail's drawn face. My forecast for his 12 stays 0 of 20, to be read by him.
- tests/scene.vince.body-wholestep.test.ts line 136 reads the draw's `reached.share` as null or a number. The rise answers a number (0) where null stood, in the top up since 6f4e741c and now on the way home. That file is not run on either hash: NOT DONE by name, a red there UNKNOWN.
- The way home's wrist steps one by one; other nights.

## Reads beside the runs (named before them)
git status, df, date; grep, awk and diff of my own prints under /dev/shm against the earlier ones; writing the paper under out/work.
