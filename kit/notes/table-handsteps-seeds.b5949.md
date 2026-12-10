# The four moves over 60 mm on seeds 10, 11 and 15 (B5949 (2)): paper before the build

Written Dec 10, 2026, before any line of the mend. Base: the joined tip
3d532969e4cbbdee711ac2e2ff9962a75e84be64. The red row is
`tests/table.handsteps.moreseeds.test.ts`, commit 1269eca0b572226f1bcb45990079d0ae222739be.
Headset: UNKNOWN.

## The cause, by print (MEASURED on 3d532969 with the made-up giver of the row)

| seed | card | move | first | written | touch | step over 60 mm | way left at "written" |
|---|---|---|---|---|---|---|---|
| 10 | card.21 | Donnie discard, 1 of 3 | 5873 | 5876 | 5881 | 62.2 mm, ticks 5877 to 5881 | 310.8 mm |
| 11 | card.19 | Donnie discard, 1 of 3 | 6505 | 6508 | 6513 | 62.2 mm, ticks 6509 to 6513 | 310.8 mm |
| 15 | card.33 | Sal gather, 18 of 27 | 8690 | 8692 | 8702 | 64.1 mm, ticks 8693 to 8702 | 641.2 mm |
| 15 | card.1 | Sal gather, 2 of 27 | 8690 | 8692 | 8702 | 61.4 mm, ticks 8693 to 8702 | 614 mm (10 x 61.4) |

All four are cards that leave a man's fan onto a path (a discard; Sal's gather of cards still in
Donnie's fan). Such a card carries a way from the hand down to where it lies (`wayLeftOf`, cards.ts).
It is drawn in two stretches (`drawnOnMove`, src/scenes/table/onmove.ts lines 141 to 148):

1. From the move's first tick until the man's action is written (`stampMen` waits 0 to 3 ticks for his
   puppet step; a gather waits for him to begin it) the card comes down at the world's own pace:
   19.4 mm a tick on seeds 10 and 11, 24.7 mm a tick on seed 15. The touch is not known in these ticks.
2. From the tick the action is written, what is left of the way goes evenly to nothing at the giver's
   touch. Every step of that stretch is (way left) / (ticks from written to touch).

So the step over 60 mm is every step of the second stretch, and the "5 and 10 ticks left" are its
divisor: 310.8 mm / 5 ticks = 62.2 mm; 641.2 mm / 10 ticks = 64.1 mm; 614 mm / 10 = 61.4 mm. The
ticks spent waiting gave up only 19 to 25 mm each, so too much way was left for the ticks that
remained. In seeds 2, 5 and 9 the same form stays under: seed 2's card.8 is written 3 after first with
5 ticks left and 296.5 mm of way, 59.3 mm a step.

## The mend, in words

While a card with a way from a hand waits for its man's action at a seat with a giver, it gives up
50 mm of its way a tick (`STEPS.goFirstStepM`, the step the code already names as under the 60 mm),
and never less than the world's own share. From the tick the action is written:

- with a hand's steps: what is left then goes evenly to nothing at the touch, as now;
- going alone (no steps): the world's share rides on, made smaller by what the wait already gave up
  (one ratio, fixed at the written tick), so the card does not step back up.

A move whose action is written on its first tick has no wait: it is drawn as now, to the last bit.
One file changes: src/scenes/table/onmove.ts. No line outside src/scenes/table; no test line changed;
no new WeakMap; tests/table.handsteps.test.ts untouched; the 60 mm and the 30 mm stand.

Why 50 mm and not more: seed 9's longest step reads 50.0 mm today, and bar 3 below says no higher.

## By sums, before the build (not yet MEASURED)

- seed 10 card.21 and seed 11 card.19: way at first 310.8 + 3 x 19.4 = 369.0 mm; 3 ticks at 50 mm
  leave 219.0 mm; / 5 ticks = 43.8 mm a step.
- seed 15 card.33: 641.2 + 2 x 24.7 = 690.6 mm; less 100 = 590.6; / 10 = 59.1 mm a step.
- seed 15 card.1: 614 x 28 / 26 = 661 mm; less 100 = 561; / 10 = 56.1 mm a step.
- seed 2 card.8: 296.5 + 3 x about 19 = about 354 mm; less 150; / 5 = about 41 mm (59.3 today).

## The bars

1. 0 moves over 60 mm on seeds 1 to 16 by the 16-seed probe (`zz_late`), run on every build.
2. The row of B5949 (1), tests/table.handsteps.moreseeds.test.ts, passes, 3 of 3, unchanged.
3. Seeds 2, 5 and 9 in tests/table.handsteps.test.ts read no higher than today: longest step
   59.3 mm, 56.7 mm and 50.0 mm; left early 0; over 30 mm at the touch 0.
4. The table's group otherwise as it reads on the tip: 85 files, 1,047 rows; the tip's own red rows
   are tests/table.fansteps and tests/table.loosesteps (seed 2), by name, and no other.
5. tsc exit 0; `new WeakMap` in src/scenes/table stays 4.

Any bar NOT MET is reported as numbers only; no bar is moved.

## Not proven by this mend

- A card whose way is longer than 60 mm x (ticks from first to touch) cannot be drawn in steps of
  60 mm or less and still be within 30 mm of the hold at the touch, whatever the wait gives up; the
  touch is the giver's. Seed 15 card.33 is 0.9 mm under by sums.
- The four moves with the men's own givers; seeds past 16; seed 10's three "pull in the pot" moves
  with the men's own givers (cause UNKNOWN); the headset.
