# The hold-over's scratch build: the read

B6238 (5), B6243 (4). Written 07:28 MT Dec 11. Words, bars and forecast: HOLD_OVER_BUILD.md, pushed before the
build (words' scratch 71e1b013). All below MEASURED unless marked. A read on scratch calls no standing bar MET.

- The build: scratch/hands_unit_twentyfive-holdover, 1d6de93fa998d1a1ab1108e29ea7b116ecdba38b, parent the row's
  ba3bc350. src/hands/system.ts 19 lines in, 1 out; src/hands/state.ts 6 in; tests/hands.tracked-made.test.ts 24
  in, 5 out (the mended print and the second line).
- The control: scratch/hands_unit_twentyfive-holdover-control, 235a603ee8b374fae2f8ca9ae6ade3bf49c6301b, parent
  ba3bc350: the same row's file, no line of src (0 lines of src differ from ad2d9f1e).
- One process at a time; tree back at ad2d9f1e, 0 changed.

## Misses first

1. (HO1) NOT MET in substance, as forecast before the build. Its letter reads met and I do not call it a mend.
   - At white 11 mm and 9.6 degrees the palm READS at 0.4 m/s or over on 7,357 of 7,680 shut ticks still (95.8
     in 100), 7,378 of 7,680 carried, 5,542 of 5,760 with the grown lengths: the noise itself moves the wrist.
   - So the wait is given on about 4 ticks in 100. Drops that begin on a tick read slow: control 3, 1, 2 (still,
     grown, carried), build 0, 0, 0. Drops that begin on a tick read fast: 38, 47, 47 in the control and the same
     38, 47, 47 in the build.
   - Runs with F2: still 10 to 9 of 32; grown 12 to 12 of 24; carried 15 to 15 of 32. Dropped ticks: 73 to 67,
     63 to 62, 93 to 91.
2. A forecast line FELL by a little: I wrote the palm reads slow on 5 to 10 ticks in 100; MEASURED 3.8 to 4.2.
3. (HO7) NOT READ as a count: playthrough prints no count of retries or stuck holds; it passes its own bars
   (no more than 6 retries, no stuck hold) on the build and on the standing tree. The counts: UNKNOWN.
4. At the drift of 11 mm (0.5 s) 2 drops still begin on a slow tick in the build (control 5): an open read that
   lasts 3 ticks or more lets go, as the form says. Runs with F2 4 to 3 of 32; dropped ticks 248 to 163.
5. The print's fault was wider than I said at 7:03: the control prints the let-go's tick truly, and on 325 of
   403 runs the hand lets go BEFORE it is whole open (1 tick before on 186, 2 on 121, 3 on 13, 4 on 4, 5 on 1);
   all 325 were printed "tick 0". No fall was hidden by it (F4: 0 before, 0 now). No bar moved by the mend.
6. No red that was not forecast.

## Bar by bar

- (HO1) see 1. Letter: 0 drops begin on a slow tick at white (still 0, grown 0, carried 0). Substance: NOT MET.
- (HO3) MET on this read: (TM1) to (TM4), (TM7), (TM9) 0 falls, in the build and the control. With no noise
  the let-go is exactly 2 ticks later on 36 of 36 runs that hold (7 hold nothing); at 1 mm white 2 later on 88 of
  88; at 3 mm white 0 later on 34, 1 on 22, 2 on 32 (the palm reads fast on some of those ticks); at white 11 mm
  0 later on 86 of 88. The take's tick differs on 0 of 403 runs. F4: 0.
- (HO4) holds: F1 9 and 9, F3 5 and 5, F5 1 and 1 (control, build). The red tests are the same 11 of 24 in both:
  (TM5), (TM6), (TM8), (TM10), (TM13), (TM14). (TF2), (TF4), (TF5), (TF7) stay red by name.
- (HO5) MET on this read: line ticks seeds 1987, 2, 5, 9, build against ad2d9f1e: the four files byte for byte
  the same (48, 52, 53, 54 lines; 0 started, 0 dropped, 0 moved). Fold rows not measured again (B5791 (5)).
- (HO6) MET on this read: the 12 tracked files, 115 of 115 tests pass on the build, 115 of 115 on ad2d9f1e, no
  limit touched. Their printed lines, times taken off: the only lines that differ are test names vitest lists
  by how long they took; no printed number moved.
- (HO7) see 3.
- (HO8) a headset: UNKNOWN by name.
- (HO9) MET on this read: the tracked toss (a throwaway copy of gestures lines 225 to 303, outside the repo): the
  fan is first held on tick 10, first not held on tick 180, the move cards_past_line on tick 261, in the control
  and in the build alike; 0 ticks not held before 180 in both. The gestures file passes on both.
- tsc exit 0. The row: 24 tests, 13 passed, 11 failed, 403 runs, 51 with falls (control 53).
- Of the 403 run lines, build against control: 122 the same, 270 differ by the let-go's tick alone, 11 otherwise
  (6 at white 11 mm, 4 at the drift of 11 mm, 1 with no noise: the x 1.17 whole fist that takes the card, (TF7),
  holds it 6 ticks on and after the opening where the control holds it 4: the wrong hold lasts 2 ticks longer).

## What it says and does not

- For a hand whose joints are steady from tick to tick (no noise, 1 mm, a slow drift) the build does what its
  words say and costs 2 ticks at the let-go. Those cells had no drop to mend.
- For the reading the row calls white 11 mm, the build mends next to nothing, because the same noise that makes
  the hand read open makes its palm read fast. The bar's speed test and the fault it is to mend are one noise.
- Whether a headset's error is white from tick to tick, drifts, or is smoothed before the page has it: UNKNOWN.
  The row's white reading is the unkindest; the drift's 0.5 s is my own choice. What a tracked hand in a headset
  does stays UNKNOWN.
- By B5712 (2) the build stays on scratch, NOT MET by name, named and offered to no one; no second build
  without the lead's word.
- On paper only, not built: the palm's speed read over several ticks (its way over 3 ticks, not 1) would not be
  moved by white noise as the one-tick speed is; it would let a toss go 1 or 2 ticks late unless the toss's own
  speed stays the test. Not run, no forecast made.

## SET RIGHT, 07:29 MT

The first push of this read (2d10a031) gave its own time as 07:30 (the clock read 07:28) and split the 11 run
lines that differ otherwise as "8 white, 3 drift", a split I had not counted. Counted: 6, 4 and 1, as now written
above. The 1 is a cost of the build not forecast: a hold wrongly taken lasts 2 ticks longer.
