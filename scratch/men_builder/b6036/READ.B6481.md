# READ.B6481: the reads of B6466 (2)(3) and B6481 (3), as mailed

The men's builder, Dec 11, 2026, 2:30 PM MT (first pushed 2:29 PM with "2:31 PM" written by guess; mended here). Every line MEASURED unless it says RECKONED, STATED or UNKNOWN. Emulator's
unit rows in Node. Headset: UNKNOWN by name. Read only: nothing built; no row, pin, mark, bar, tick, seed, clock or
title changed; tests/men.joinread not changed and not run with the reach (NOT READ by name); F6 stays NOT MET on
4c45e1e9 (the row in the tree 7 failed, 1 passed of 8); nothing is called MET by any line here. Each throwaway copy
under tests/ was removed at once and git status read 0 lines after. One process at a time. Disk: 1,861 MB before
each start from V2-TURN on; lowest sampled 1,859 (M-TURN); floor 1,800.

Seeds in this order everywhere: 3, 2, 1987, 1, 5, 7, 1988.

## The runs

| run | tree | copy | began to ended (MT) | s | tests |
| --- | --- | --- | --- | --- | --- |
| V-TURN | 4c45e1e9 | tests/zz_b6466_v.test.ts | 1:24:41 to 1:30:04 PM | 323 | 7 of 7 |
| V-ROAD | feff06f0 | tests/zz_b6466_v.test.ts | 1:30:10 to 1:35:47 PM | 337 | 7 of 7 |
| V2-TURN | 4c45e1e9 | tests/zz_b6466_v2.test.ts | 1:36:38 to 1:42:05 PM | 327 | 7 of 7 |
| D2-TURN | 4c45e1e9 | tests/zz_b6466_d2.test.ts | 1:42:10 to 1:58:14 PM | 964 | 7 of 7 |
| V2-ROAD | feff06f0 | tests/zz_b6466_v2.test.ts | 1:58:19 to 2:04:03 PM | 344 | 7 of 7 |
| M-TURN | 4c45e1e9 | tests/zz_b6481_m.test.ts | 2:06:06 to 2:28:02 PM | 1,316 | 8 of 8 |

The chain was killed at 1:32 PM so that D-TURN (Donnie with no reach) never began.

## V-TURN and V-ROAD: the 32.58 mm was my read's own fault

At each of the seven ticks (23560, 32268, 63168, 78200, 82920, 54764, 58408) 32.575941 mm again (x -32.455657,
y 2.546178, z 1.157241; q 0.054273055 rad): the body drawn on step N, the sum laying step N-2, on all 41 ticks about
each; in the middle of an ante, raise or call, a hump and not a spike. CAUSE: the body of my read was joined by
joinVince and seatVince alone, with no reachVince, so it had no reach; his sum lays the reach's later step
(src/scenes/men/headsum.ts line 495, `lateDrawn`). V-ROAD's 294 lines are V-TURN's byte for byte.

## V2-TURN and V2-ROAD: Vince seated as tests/men.reach.helpers `seatMen` seats him

At the seven ticks 0.014496 mm, q 0; at the most on the 41 ticks about each 0.015742 mm; the pose off on 0 of 287.
V2-ROAD's 294 lines are V2-TURN's byte for byte: with his reach the trial has no part on the seven ticks.

## D2-TURN: Donnie's bare sum against his seated body, seven whole nights, 661,323 ticks

p at the most 0.018666, 0.014021, 0.020505, 0.018666, 0.015071, 0.015071, 0.019853 mm; 0 ticks over 5 mm; q at the
most 0.000333145 rad; the pose the sum lays 0 off on 661,323. His body drawn on another step than his book's on 56,
52, 684, 132, 0, 144, 52 ticks. Night lengths 101,814; 71,492; 122,309; 101,286; 97,596; 73,166; 93,660.

## M-TURN: R2 (b) again, his sum against his body WITH his reach

- The ticks where the world asked differs: 101, 67, 118, 70, 98, 51, 84 = 589. R1's and R2 (a)'s lines as they read.
- On the 589: p at the most 0.015141, 0.015742, 0.015742, 0.015742, 0.015742, 0.015742, 0.015742 mm; q at the most
  0.000060377, 0.000060377, 0.000060223, 0.000060377, 0.000060223, 0.000060223, 0.000061808 rad; the pose the sum
  lays is not his drawn pose on 0 of the 589.
- On the rest (101,713; 71,425; 122,191; 101,216; 97,498; 73,115; 93,576 = 660,734 ticks): p at the most 0.016224,
  0.017196, 0.017196, 0.017196, 0.017196, 0.017990, 0.017196 mm; mean 0.005278, 0.005210, 0.005251, 0.005278,
  0.005271, 0.005175, 0.005266 mm; q at the most 0.000074753, 0.000061985, 0.000073476, 0.000075975, 0.000062240,
  0.000064885, 0.000073476 rad. The POSE on the rest is NOT READ by this run.
- His body drawn on another step than his book's on 1,384; 908; 828; 2,720; 612; 380; 2,432 ticks.
- The join's read made by his body on 0, 92, 0, 112, 376, 124, 420 ticks.
- R2 (b)'s own p and q (the body with no reach) stay held NOT READ. That its 0.0615 rad on seed 3 was the missing
  reach is RECKONED.

## B6493 (2): the body drawn on another step than his book's

By a rule that is named: src/scenes/men/reach.ts lines 32 to 43, "A TOUCH THAT COMES LATER (the lead's ruling B890
(3), rule (a), Dec 5, 2026)", and a push come into from a top up (lines 100 to 108). The sum's copy of the count:
src/scenes/men/latestep.ts, `lateOnTop` (75 to 84), `lateAfterTopUp` (90 to 97), `lateDrawn` (136 to 154).
Why Donnie's seed 1987 has 684: UNKNOWN. RECKONED only: about ten late pushes against one or two on the other
nights. The read that would say it is NOT RUN.

## My misses in these reads

The 32.58 mm was my read's own fault; forecast (2) of WORDS.B6466 wrong on three counts (first tick of the action;
the same clip; a spike); small shell commands beside V-ROAD and beside M-TURN; D2-TURN's length (964 s against 10 to
13 minutes); M-TURN's length (1,316 s against 1,180 to 1,300); the 2:06 PM mail a minute past 2:05.
