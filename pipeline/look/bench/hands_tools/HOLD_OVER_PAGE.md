# A hold-over in time for a hand that comes with joints. ON PAPER, no build. 06:44 MT Dec 11 (B6218 (7))

The lead rules on a build after this page. Nothing here is built, named or offered. BY FILE and BY SUM are not
MEASURED. The row's numbers are from scratch 161ea9d1 (a made hand, not a headset).

## Which of the three places: the first, system.ts line 417 (and its twin at line 402)
- Line 417 lets a held thing go on the tick the hand reads open. There: a hand with joints lets go only when it
  has read open on N ticks running. Line 402 marks a closing on the tick the hand reads closed: there, for a hand
  with joints, only when it has read closed on M ticks running. Both bound to `input.joints !== null`.
- Why not the other two. Lines 337 to 344 and sources/tracked.ts would smooth the pinch and curls themselves: every
  reader of them moves with it (the knock, the pointing hand, the press on the watch, the fingers that are drawn),
  not the hold alone. The measured faults are of the hold; the mend should touch the hold and nothing else.

## The ticks I would choose
- N = 3 ticks open before the let-go; M = 2 ticks closed before a closing counts. 60 ticks a second.
- From the row, BY SUM, white 11 mm and 9.6 degrees: the pinch read open on about 1 or 2 ticks in 240 on three of
  the made hands (0.6 in 100) and on up to 22 in 240 on the uneven one (at most 9 in 100, some of those ticks
  waiting to be taken again). Three such ticks running: under 1 hold in 1,000 for the three, about 1 in 6 at the
  very most for the uneven hand over 240 ticks; two running would leave the uneven hand dropping in most holds.
  A forecast by sum, with the draws taken as apart from tick to tick, which the white noise is and a headset's
  error may not be.
- The open small hand's one-tick take (TF2): two ticks running at 0.7 or over, from a reading that rose there on
  under 1 tick in 100: under 1 in 10,000 a tick BY SUM.

## What it does NOT answer
- (TF5), the drift: a reading that stays between the bars for 17 to 93 ticks is not outwaited by 3. That one is of
  VALUE: a pinch let go at 0.4 is given back only at 0.7. Its answers would be others (a let-go read as the gap
  opening by a distance from where it stood at the take; or other bars for a hand with joints). The bars are
  tuning: none moves without a line to the lead first. Named only.
- (TF4), the small hand's quick pinch: no tick is in it. It is the 41.7 mm, set on the model's hand.
- The late takes of the carried fist (27 and 50 ticks): not read why. UNKNOWN.

## What a player would feel at the let-go
- Every let-go by a tracked hand comes 2 ticks later than today: 33 ms, on top of the tracker's own delay, STATED
  45 ms for a Quest 2 (https://link.springer.com/article/10.3758/s13428-022-02051-8). A thing set down: it leaves
  the fingers 33 ms after they open. A thing tossed: it leaves 33 ms further along the swing, with the hand's
  speed and heading of that later tick. No row reads a tracked toss today: what it does to one is UNKNOWN.
- Every take comes 1 tick later, 17 ms.
- A second form that would spare the plain let-go: let go at once where the reading is far under the bars, wait
  the 3 ticks only near them. Its "far under" is a new number and the small hand's open pinch reads 0.15, not 0:
  I would not choose it before the first form is measured.

## Which of the 12 files it meets
All 12 hand the hands a tick with joints: clearance-and-parity, audio-and-haptics, fuzz, fan-pinch, gestures,
playthrough, hold-source, resilience, player, moves, table, xr-switch. FORECAST, by their names and what I have
read of them, not by a search: player, playthrough, table and hold-source move (they play takes and let-goes
through tracked hands made from the scripted player's own, so each let-go lands 2 ticks later and each take 1;
a thing let go later lies elsewhere); fan-pinch moves by 1 tick on a take and its bars still hold; the other
seven hold. Which of them carry a tick or a place as a number in a bar: not read; it is the first read of a build.
The scripted hands and the controllers give no joints: 0 files BY FILE.

## The bars I would hold it to (each red first on my side where it can be)
- (HO1) the made row, white 11 mm and 9.6 degrees, still and carried: no drop (F2) in 64 runs. Today: drops in 10
  of 32 still and 15 of 32 carried.
- (HO2) the open hand takes nothing (F3) in those 64. Today: 3 runs still, 2 carried.
- (HO3) nothing lost: (TM1) to (TM4), (TM7), (TM9) stay at 0 falls; with no noise the let-go comes exactly 2 ticks
  after today's and the take exactly 1, printed; (F4) still inside its 12 ticks.
- (HO4) (TF4) and (TF5) stay red by name: the build is not said to mend them.
- (HO5) the scripted hands and the controllers byte for byte: line ticks on seeds 1987, 2, 5, 9 the same, the
  wrists' sums of the four nights the same, fold rows no lower, no picture of the film or the rough changed.
- (HO6) the 12 files pass with no limit touched and no test loosened; every number of theirs that moves is named
  with its old and new value before the build is offered.
- (HO7) the tracked night (hands.player with tracked hands): its moved ticks and places are counted and named.
- (HO8) what a tracked hand in a headset does stays UNKNOWN by name; the 3 and the 2 are chosen on a made hand.

## SET RIGHT, 06:49 MT (after the read by file, HOLD_OVER_FILES_READ.md). The lines above stand as written.
- WRONG above: "No row reads a tracked toss today". tests/hands.gestures.test.ts lines 225 to 303 reads one, and
  the plain form above (3 ticks open before every let-go) is FORECAST to turn its bar red. Not run.
- WRONG above in six of twelve: the line of files by name. See the read's table.
- The form now put first: wait the 3 ticks only while the palm goes under carryMetresPerSecond (0.4 m/s); a
  faster hand lets go on the tick as today. The take keeps its one tick. Tracking lost lets go on that tick.
- Bars changed for it: (HO1) is asked of the still cells and of the carried cells' ticks under 0.4 m/s; the
  carried cells' fast ticks are counted and named apart. (HO2) for the take falls away: (TF2) stays red by name.
  Added (HO9): the tracked toss of gestures leaves the hand on the same tick as today, printed.
