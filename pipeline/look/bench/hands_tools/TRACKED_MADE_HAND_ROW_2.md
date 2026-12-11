# The made tracked hand's row, SECOND BUILD. WORDS, BARS, FORECAST. 06:40 MT Dec 11, before the build (B6218 (2))

One new commit on scratch over 93c5337c, the same one file, no line of src/ changed. The first build's cells, bars
and falls stand as they are: (TM1) to (TM5) are not taken off, moved or loosened, and its 104 runs are run again
with the same draws. Four things are added. What a tracked hand in a headset does stays UNKNOWN by name after it.

## 1. The print's tick, mended
The take is printed as the tick of the closing on which the thing was first held (1 to 6 on the way shut, 6 the
tick the hand is whole shut, 7 and on after it), and the longest stretch of ticks dropped is printed beside the
count. No fall is counted otherwise than before: (F1) is still "not held by 12 ticks after the hand is whole shut".

## 2. Shut in ONE tick
The hand is the whole shut pose on the first tick of the closing. Four lengths, both grips, no noise: 8 runs.
- (TM6): 0 falls.

## 3. Carried while shut
From 30 ticks after the shut the asked wrist goes 0.20 m sideways (room x) in 30 ticks, eased at both ends, stands
30 ticks, and comes back in 30. At 60 ticks a second that is 0.40 m/s in the mean and 0.63 m/s at its most BY SUM
(system.ts will not let a carried fist TAKE over 0.4 m/s, tuning.carryMetresPerSecond). The distance and the
ticks are my choice. The made thing goes with the asked wrist, tick by tick, as a held thing does; it goes with
it also on a tick it is dropped, so a thing that a real table would let fall can be taken again here: the row is
the kinder for it, and that is said beside every carried number.
- (TM7): four lengths, both grips, at (N0), (N1), (N2): 0 falls, 72 runs.
- (TM8), named apart as (TM5) is: at (N3), 32 runs: 0 falls.

## 4. An error that drifts
FORM: each joint's move and turn is no longer drawn anew each tick; each of its six numbers (three of place, three
of the turn's vector) is carried from tick to tick as e(t) = r * e(t-1) + sqrt(1 - r*r) * s * g, g a fresh even
draw, r = exp(-1 / (tau * ticks a second)), begun from a draw of its resting spread s. Its spread at any tick is
the white level's own (the same mean length and mean angle); what changes is that it stays: after tau seconds
a third of it is still there (0.37).
WHERE THE NUMBERS COME FROM: the sizes are the white levels' (1 mm and 1 degree; 3 and 3: my choice; 11 mm and 9.6
degrees: the Quest 2's STATED average errors, as in the first paper). tau = 0.5 s is MY CHOICE: I have no source
for how long a headset's error stays, and it is UNKNOWN. Joint by joint apart, as the white one: a real tracker's
error is likely shared between neighbouring joints, which this does not make; said, not read.
- (TM9): drift alone at 1 mm/1 degree and 3 mm/3 degrees, four lengths, both grips, four seeds, the hand still:
  0 falls, 64 runs.
- (TM10), named apart: drift alone at 11 mm/9.6 degrees, 32 runs: 0 falls.

## Forecast (BY FILE and BY SUM, before the build)
- The first build's 104 runs: the same falls, run for run (14 runs with falls, all in (TM5)).
- The mended print: at no noise the takes on the way shut show on ticks 4 to 6 of the closing, none on 1 to 3.
- (TM6): RED on (L1)(G1), (F1) not taken: shut in one tick the small hand's index end stands 38.2 mm from the
  palm's middle from the first tick, inside the 41.7 mm, and system.ts line 451 refuses the card to it on every
  tick. The other 7 runs hold. (The large hand's fist stands 0.5 mm inside the bar and is a fist: holds.)
- (TM7): holds, 0 of 72: a hold once given is not asked again while the hand is carried.
- (TM8): (G1) red in 10 to 16 of 16; (G2) red in 3 to 10 of 16, more than the still hand's 2, and a dropped
  stretch of 10 ticks or more in at least one (G2) run: a fist dropped while it is carried over 0.4 m/s is not
  given the glass again until it slows.
- (TM9): holds, 0 of 64.
- (TM10): falls in 2 to 10 of 32 runs, fewer than the white's 14; where it falls it stays: a dropped stretch of
  10 ticks or more, or a take never made, in at least one run.
