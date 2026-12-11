# The made tracked hand's row, the THIRD build: the read. 07:03 MT Dec 11
Build: scratch/hands_unit_twentyfive-trackedmade at ba3bc350b58c27d5569c170dc9874e161d80c254, over 161ea9d1.
One file (tests/hands.tracked-made.test.ts, 53 lines in, 4 out), no line of src changed. Words, bars and forecast:
TRACKED_MADE_HAND_ROW_3.md, pushed before it at 5c93cba6. Run once, one process. A made hand is not a headset: what a
tracked hand in a headset does stays UNKNOWN by name.

## MEASURED
- 24 tests: 13 passed, 11 failed. 403 runs, 53 with falls. tsc --noEmit exit 0.
- The first two builds' 312 runs: the same lines, byte for byte (t_tracked_made_3.txt lines 1 to 312 against
  t_tracked_made_2.txt). 35 with falls, as before.
- (TM11) grown lengths, no noise, shut over 6 ticks: 0 falls of 6. Pinch read at the shut 0.94 / 0.91 / 0.87 at
  x 1.17 / x 1.24 / x 1.33; the fist's last three fingers 0.90 on all three.
- (TM12) grown lengths, white 1 mm and 3 mm: 0 falls of 48. Latest take: tick 7 of the closing (1 after the shut).
  At 3 mm the pinch's own read at x 1.33 dips to 0.65 to 0.72 while shut (the hold stays: it lets go under 0.4).
- (TM13) a whole fist at the card, shut in one tick, no noise: RED, 1 of 7. x 1.17 TAKES THE CARD: held 241 of 241
  ticks from the shut, first on tick 1, and 4 ticks on the way open. Its index end 44.2 mm from the palm's middle
  (the source's line is 41.7 mm), its pinch read 0.73 (the take asks 0.7).
  The others take none: model 34.6 mm / 0.83; x 0.88 29.5 / 0.91; x 1.12 41.2 / 0.76; thumb x 0.90 fingers x 1.10
  36.2 / 1.00; x 1.24 48.7 / 0.69; x 1.33 54.7 / 0.64.
  So x 1.12 is refused by 0.5 mm of index end, and x 1.24 by 0.01 of pinch read.
- (TM14) grown lengths at white 11 mm and 9.6 degrees: RED, 17 of 24. Pinch 12 of 12 (dropped 1 to 12 of 240 ticks,
  longest stretch 4). Fist 5 of 12, all taken late (13, 15, 23, 58, 99 ticks after the shut), none dropped.
- (TM15) grown lengths shut in one tick, no noise: 0 falls of 6.

## Forecast against the read
- 312 runs the same: HELD.
- (TM11) 0 of 6, pinch 0.85 or over, fist 0.90: HELD.
- (TM12) 0 to 3 of 48: HELD (0).
- (TM13) RED at x 1.17, none at L0 to L3, x 1.24 not called, x 1.33 none; index end 43 to 46 / 46 to 50 / 50 to 56:
  HELD (44.2 / 48.7 / 54.7; pinch read 0.69 at x 1.24 as forecast, 0.64 at x 1.33 inside 0.60 to 0.68).
- (TM14) falls in 8 to 16 of 24: FELL, 17. "The pinch more than the fist": held (12 against 5).
- (TM15) 0 or 1 of 6: HELD (0).

## A fault of my own print, found in this read
"let go tick 0" in every line of the three builds is not the tick: a let-go on the way open (before the hand is
whole open) is printed as tick 0. MEASURED on one run: the x 1.17 fist held the card 4 ticks of the 6 on the way
open and its line says "let go tick 0". No fall is hidden by it (BY FILE: the fall F4 reads only never and late).
Not mended: the word was for the build as worded.

## Found fault by name
- (TF7), MEASURED now on a made hand: a whole fist of a hand with every bone x 1.17 takes the card out of the fan
  (against B650 (3)). The band BY THESE SEVEN POINTS: over x 1.12 (index end 41.2) and under x 1.24 (pinch 0.69).
  Where in that band it starts and ends: not read. With noise: not read. Nothing is mended.

## UNKNOWN
- What a tracked hand in a headset does. Whether a headset gives a grown hand's joints at its own size.
- The fist at the card with noise or drift, or shut over more than one tick: not run.
