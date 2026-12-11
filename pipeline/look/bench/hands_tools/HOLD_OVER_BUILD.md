# The hold-over: one scratch build, its words, bars and forecast (pushed before the build is made or read)

B6238 (5), the lead to the hands' builder, 7:00 AM MT Dec 11; the form set right at 06:49 MT in HOLD_OVER_PAGE.md.
Written 07:20 MT. Named to no one. Scripted hands and controllers alone are what the game plays today; what a
tracked hand in a headset does stays UNKNOWN (B5363, B6143 (4)).

## The build (one commit on a new scratch branch, parent the row's ba3bc350 so the made row reads it)

- src/hands/system.ts, at the let-go (line 417). For a hand given by its joints (`input.joints` not null) whose
  source names no hold (`input.holds === undefined`) and which holds a thing:
  - it lets go by reading open only when it has read open on 3 ticks running, WHILE the palm goes under
    carryMetresPerSecond (0.4 m/s, the hands' own number; no new number but the 3);
  - on a tick the palm goes at 0.4 m/s or faster, or has been moved more than the teleport's step, it lets go on
    that tick as today;
  - a tick not read open sets the count back; so does a take, a let-go and tracking lost.
- THE PALM'S SPEED here is whole (x, y and z), not the flat x, z speed of line 412: a toss upward is a fast hand
  too. Line 412's own `carried` is not changed.
- src/hands/state.ts: one field of HandMore, absent unless a jointed hand that holds has read open (as byStroke
  and curlFrom are absent): a scripted hand's and a controller's state has no new key.
- Tracking lost (lines 305 to 318) lets go on that tick: not changed. The take (lines 402, 422): not changed.
- tests/hands.tracked-made.test.ts (the row's file, on scratch only):
  - B6243 (4): the let-go's print mended: the tick is printed truly where the let-go falls on the way open (it
    printed "tick 0"). No bar moves by it: F4's limit stays 12 ticks after open.
  - a second print line beside each run, `[tracked-made+]`: the drops that BEGIN on a tick the palm read slow and
    on a tick it read fast, counted apart, and the share of shut ticks read fast. The first line of each run stays
    as it was but for the mended tick, so the 403 runs are compared line by line.
- Nothing in audio-and-haptics. No other file. vite.config.ts not touched (the row is no browser test).

## Bars (my own; a read on scratch calls no standing bar MET, B6087)

- (HO1) the made row at white 11 mm and 9.6 degrees: no drop (F2) begins on a tick the palm reads slow, in the
  still cells and in the carried cells. Drops that begin on a fast tick are counted and named apart, not called met.
- (HO3) (TM1) to (TM4), (TM7), (TM9) stay 0 falls; with no noise a still hand's let-go comes exactly 2 ticks
  later than today; the take on the same tick as today; F4 inside 12 ticks.
- (HO4) (TF2), (TF4), (TF5) stay red by name (the build does not touch the take).
- (HO5) scripted hands and controllers the same: line ticks seeds 1987, 2, 5, 9 the same as on ad2d9f1e. The fold
  rows are not measured again (B5791 (5)); by the line ticks they are argued the same, not MEASURED.
- (HO6) the 12 tracked files (player, table, moves, playthrough, fan-pinch, gestures, xr-switch,
  audio-and-haptics, fuzz, hold-source, clearance-and-parity, resilience) pass with no limit touched; every
  number of theirs that moves is named.
- (HO7) playthrough's tracked night: its retries and stuck holds counted beside today's.
- (HO8) a headset: UNKNOWN by name.
- (HO9) the tracked toss of tests/hands.gestures.test.ts lines 225 to 303 leaves the hand on the same tick as
  today, printed (the bar cards_past_line passes).
- B5712 (2): if any bar is NOT MET the build stays on scratch and I report; no second build without the lead's word.

## Forecast

- (HO1) NOT MET IN SUBSTANCE at white, and I say so before I build. BY SUM: the row's white noise draws the wrist
  joint anew each tick, 11 mm on the mean. From tick to tick the palm then READS about 0.9 m/s on the mean and
  under 0.4 m/s on about 5 to 10 ticks in 100. So the wait is given on few ticks; nearly every open read lets go
  on its tick as today. Forecast:
  - still, the first four lengths (TM5), runs with F2: 8 to 10 of 32 (today 10);
  - still, the grown lengths (TM14): 10 to 12 of 12 pinch runs as today (today 12 of 24 with F2 among 17 red);
  - carried (TM8): 13 to 15 of 32 (today 15);
  - drops that begin on a slow tick: 0 (the bar's letter is met); drops that begin on a fast tick: nearly all.
  The letter of (HO1) will read met while the hand still drops: I name that now so it is not read as a mend.
- At a drift (TM10; the error stays 0.5 s): the palm reads slow (about 0.17 m/s on the mean), so the wait is
  given; but a drifted open read lasts many ticks, more than 3. Forecast: 4 runs with F2 today, 2 to 4 after.
- (HO3) holds: 0 falls; no noise, the let-go 2 ticks later (printed tick -2 becomes 0, or as the mended print
  shows); F4 inside 12.
- (HO4) holds: the three stay red. (TM13)'s x 1.17 fist still takes the card (the take is not touched).
- (HO5) holds: line ticks the same, 4 of 4.
- (HO6) 12 of 12 pass; at risk, by the read of files: xr-switch (a let-go read 5 and 6 ticks on) and moves (the
  move comes commitTicks after the let-go the world shows; both move together). Forecast 0 red, 1 at the most.
- (HO7) retries and stuck holds the same as today.
- (HO9) holds: the toss opens at 1.08 m/s on its last tick; on the tick, as today.
- tsc exit 0. Of the 403 run lines: the 106 or so with no noise or small noise move by the let-go's tick alone;
  at white 11 mm fewer than 1 in 5 move otherwise.
- What I do not know: how many of the white open reads fall on a slow tick; whether the mended print shows
  let-goes before the hand is whole open in the old runs (I expect it on most no-noise runs).
