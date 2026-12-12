# FORECAST.B7162.1 — the top up's rise carried onto 0743e0b4, one scratch commit and seven starts (B7162 (3), (4)); with the end of B7142 (1)

Written 12:56:07 PM MT, Dec 12, before any start of (3). Root free 1793M; floor 1,640 MB, stop at 1,600 MB; root is read before each start. One process of the tree at a time.

## B7142 (1), ended (MEASURED): thirteen of thirteen on beff21c1, exit 0
- tests/men.headdrawn.test.ts: 12:33:19 to 12:48:06 PM, 885.25 s (bound 1,001), 11 passed, 3 expected fail (14). Root 1,793 / 1,779 / 1,793 MB.
- tests/men.joinread.test.ts: 12:48:11 to 12:55:07 PM, 414.20 s (bound 1,062), 3 passed (3). Root 1,793 / 1,779 / 1,793 MB.
- Misses: joinread here is 3 tests in 414 s where my seconds (about 1,002) and my older prints (8 tests) were another line's file, not read by me before the forecast; headdrawn 885 s for about 941.
- Correction line (RUN.B7142.2 and FORECAST.B7142.1 stand as pushed): the "about 3,100 s" for the thirteen reads 2,412 s as run (5.09, 10.76, 25.77, 48.05, 60.83, 71.40, 70.71, 136.58, 155.61, 246.17, 262.30, 885.25, 414.20), so "about 78 minutes" for all the reads again is about 67 minutes on this base.

## B7162 (2), by file (MEASURED on copies under /dev/shm, read beside the running headdrawn by the lead's "meanwhile")
df55e7ef's eight pieces sit at 47016648's lines 74, 195, 488, 530, 574, 592, 906, 1,036; the rise's five at 651, 810, 843, 865, 880. No piece of the rise touches a line it changed (nearest 19 lines apart). By meaning the top up's three pieces do not meet it (its form acts only in a clip with a track, after the last let go of a move that takes a stack, while the reach's share is over 0); the way home's two pieces meet it on the step where its carried wrist ends and the share falls to 0: NOT READ, and those two stay out.

## The commit (B7162 (3))
Branch scratch/men_builder-b7162-top, cut from 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, named to no one. The change is in the work tree, not yet committed: src/scenes/men/reach.ts alone, 29 lines in and 1 out (MEASURED, git diff --shortstat): the wrist a push comes in from after a top up (2 lines), the definitions RISES, risenInTopUp, risenAsPosed with their note (26 lines), and "if (!track) return risenInTopUp(now.name)" (1 for 1). No risenHome, neither of its two calls. "A scratch trial" is out of both comments. My decision: the type check runs on the work tree before the commit, as under B7104, so the one commit is the checked file; a red type check means no commit and a mail.

## Starts, one at a time, in this order; stop at the first red and mail
| # | start | my seconds | bound s | forecast | red by name |
|---|---|---|---|---|---|
| 0 | type check, npx tsc --noEmit | 5 | 120 | exit 0, no line: 9 in 10 | a name of the rise that 0743e0b4's file has otherwise |
| 1 | the top up's probe, film, seed 3, ticks 28,600 to 28,700 | 27 | 60 | exit 0, 1 passed, no OVER: 8 in 10; risen mark on the top up's steps 1 to 3: 8 in 10; pad points under the rail's drawn face 0 of 33 ticks on both rails: 8 in 10 | a wrist step over 60 mm on a risen step |
| 2 | the same probe, film, seed 1987, ticks 68,290 to 68,350, pads read 68,300 to 68,340 | 58 | 118 | exit 0, no OVER: 6 in 10; under the rail's drawn face 0 on the top up's ticks 68,312 to 68,335, both rails: 7 in 10; under the felt inside the rail 0 on those ticks: 7 in 10; in the idle 68,305 to 68,311 points still under, as found (nothing rises in an idle): 7 in 10 | a wrist step over 60 mm on the top up's step 1 or 2: by the first table's builder's STATED depths (0.6, 11.5, 20.2, 17.3 mm) the rise would be about 1.6, 12.5, 21.2, 18.3 mm, and my sum puts step 1 near 56 mm |
| 3 | tests/men.reachlook.test.ts | 15 | 76 | all passed: 8 in 10 | a red from under: never run by me on 0743e0b4 itself |
| 4 | tests/men.reach.test.ts | 342 | 402 | all passed: 6 in 10 | a row reading his wrist on a top up or on the push after it; a red from under |
| 5 | tests/men.wrists60.test.ts | 404 | 464 | all passed, no OVER: 6 in 10 | a wrist step over 60 mm on a risen step of a top up in the nights of seeds 2, 1987 or 3 (1987's is the deep one) |
| 6 | tests/men.moneyhand.test.ts | 487 | 547 | all passed: 6 in 10 | a row reading the hand at his money on a top up's risen steps; a red from under |
Worse side for the probes, which stops me there: an OVER line; a tick of the top up with pad points under the rail's drawn face. Points under in the idle before the top up are forecast and are not a stop.
The probes are throwaway copies tests/zz_men_b7162_top3.test.ts and tests/zz_men_b7162_top1987.test.ts of my scratch row as on f7018a58 (film body and head), each removed at once, git status then reading the one changed file before the commit and 0 lines after it.
Cost about 1,340 s of starts (22 minutes). Root: 0 MB kept; the checkout of 0743e0b4 read 1,793 MB before and after; a dip of about 14 MB in a run. A start that ends by its bound alone may go once more at 1.5 times the bound (B6937 (6)); said if so.

## Reads beside a running start, named before it
My own prints under /dev/shm/men_builder-b6106 and my own papers under out/work/men, for B7162 (4) and (5); the clock and root. No git read beside a run.
