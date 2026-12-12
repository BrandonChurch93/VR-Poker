# B6717 (4): the word `inHand` on scratch. Forecast, pushed before any run.

Dec 11, 2026. The first table's builder. Scratch only: branch agent/blender-table-trial-inhand0743, begun on
the joined line 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 with nothing else on it. Not named, not offered,
not laid. Headset: UNKNOWN. Every forecast is a guess.

## What is built

1. `inHand?: true` in `HandSteps` (src/scenes/table/handsteps.ts): the thing begins IN the hold. From the
   touch to the let go it is at `holdAt(tick)` itself; where it lay before (`move.from`) is not carried
   into the hold.
2. The reader's one line (handsteps.ts 284, `inHold`): with `inHand` the thing sits at the hold, nothing
   off it. Lines 300, 303 and 315 read that one line; none of them is changed.
3. One new row file, tests/table.inhand.test.ts, under a made-up giver. No scene is built in it.

No other line. Known and left as it is, by file: before the touch the reader still says the thing stands
where it lay (line 299); the drawer hides a top-up's stack there today (onmove.ts 157 and 184), and a thing
of another kind would be drawn there. A cut before the touch still goes alone from where it lay (303).

## The new row, in words (written first, run red on the old code, then the code)

A made-up giver answers a top-up of Vince's: the touch 24 ticks after the move's first tick, the let go
64 ticks after it, a hold that begins 243 mm from where the world made the stack and goes on whole steps
of 4 ticks, 49.9 mm a step at the most, with `inHand`.
- a. the reader takes the answer;
- b. on every tick from the touch to the let go the stack is AT the hold (0 mm off it, under 1e-9 m);
- c. after the let go it goes from the hold's place to its landing place, its first step 50 mm or less,
  and lands on the tick `landingTickOf` says;
- d. from the touch to the tick after the landing no step is over 60 mm;
- e. the same giver without `inHand`: the stack rides as far off the hold as it lay at the touch (the old
  reading, kept).

## Forecast

1. On the old code (the row alone, no code): RED at b, the stack 243 mm off the hold on the touch tick.
   a and e green.
2. On the new code: the row green, a to e.
3. My reader's files, one at a time, on the new code: each reads as on 0743e0b4, since no giver in them
   says `inHand`:
   - tests/table.handsteps.test.ts: as on the line.
   - tests/table.touchtick.test.ts: as on the line.
   - tests/table.touchlate.test.ts: as on the line.
   - tests/table.turnshort.test.ts: as on the line.
   - tests/table.twonights.test.ts: as on the line.
   "As on the line" is not "green": what each reads on 0743e0b4 on this machine today is not known to me
   before the run. A file red on the new code is run once on 0743e0b4 itself to tell whose the red is, and
   mailed red first.
4. Typecheck: 0 errors on the row's commit and on the code's commit.
5. Run times: UNKNOWN; no limit is lengthened. Each run starts only with / at 1,640 MB or more free and is
   stopped under 1,600.

## Not run, by name

The men's and Sal's files that read the reader (tests/men.reach, tests/scene.sal.handsteps,
tests/scene.sal.b720-hand-rule, tests/scene.sal.b931-gather): theirs. The whole suite. The browser rows.
