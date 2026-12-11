# Can a scripted from-over take share the plain take's ticks and draw no more numbers? THE READ, 08:08 MT Dec 11
BY FILE at ad2d9f1e, with sums of mine. BY FILE is not MEASURED. No build, no run, nothing mended.
Forecast: SHARED_TICKS_FORECAST.md (04b475ec), pushed before this read.

## What the file says
- scripted.ts line 178: reach() draws three numbers on every call (the ticks, the lift, the bow); what is handed
  in (`more`) is laid over them after the draw. Forecast 1 HELD.
- Lines 462 to 476, take(): with `from` it makes reach to the place over, reach down, and after the settle a
  reach back up with the thing: three reaches where the plain take makes one. 6 more numbers. Forecast 2 HELD.
  Each reach is 17 ticks at the least (0.28 s, line 178), so today's from-over take is 34 ticks or more longer.
- Lines 730 to 737 (the let-go) show the form of a leg made with no draw: a phase written out with its own ticks.
  So a split of the ONE reach into a leg to the place over and a leg down, their ticks summing to the reach's, is
  possible by file with no draw and no tick moved. The reach back up cannot be had so. Forecast 3 HELD by file.
- Line 195 reads phases[1] alone: after a split the leg down would not be read ahead. Forecast 5 HELD. No other
  line counts a take's phases by number (lines 746, 751, 777, 842, 844 read the first or the length).
- src/hands/player-script.ts line 144: the keys are taken, put at [0, 0.1] and the hand rests; the take's end
  pose and tick would be the same. Forecast 6 HELD by file.

## The cost, BY SUM (the roll: 94 mm over the grasp; the hand's way d from where it is to the grasp NOT read)
The ease is the quintic (line 153): the top speed is 1.875 times the mean.
| d | the reach's ticks | the way grows | the leg down's share | the leg down, mean / top |
|---|---|---|---|---|
| 0.2 m | 17 | x 1.57 | 5 ticks | 1.11 / 2.08 m/s |
| 0.3 m | 17 to 25 | x 1.36 | 4 to 6 ticks | 0.98 to 1.44 / 1.84 to 2.70 m/s |
| 0.4 m | 22 to 34 | x 1.26 | 4 to 6 ticks | 0.89 to 1.38 / 1.67 to 2.58 m/s |
Today's from-over on the glass comes down 125 mm in 17 ticks: 0.44 mean, 0.83 m/s top.
- So in shared ticks the hand comes down on the roll 2 to 3 times as fast as it comes down on the glass today.
  My forecast 4 said the top speed rises to 1.2 to 1.6 times: the WAY grows x 1.26 to x 1.57 (in the band for d
  of 0.2 m and more; d not read), but the leg down against today's from-over is 2.0 to 3.3 times: I did not
  forecast that comparison, and it is the one that matters.
- A second form: the leg down takes the ticks of the hold before the grab (line 472; 0.05 to 0.2 s, 3 to 12
  ticks, a number already drawn). The reach to the place over then keeps its ticks; the leg down is 0.47 to 1.88
  mean, 0.88 to 3.52 m/s top; the hold before the grab is gone. No test names holdBeforeGrab (0 files of tests).
- Rows that bind a scripted hand's speed: forecast 1 to 3. Found by a search of the names in tests/hands.*: 1,
  tests/hands.bet line 234 (the HOLDING wrist's step inside the reach's speed), and it reads the hand after the
  take, not the take's reach. For the empty hand's reach: 0 found. Forecast 4's second half FELL (0, by a search
  of names; a row that reads speed under another word is not excluded).
- system.ts line 659: an empty hand that meets the felt going down at 0.3 m/s or more is a knock. A leg down
  ends eased to 0 at the grasp, and the grasp is over the felt; whether a fingertip of the roll's or the keys'
  grasp reaches the felt before the leg's end: NOT read. If it does, a shared-tick leg down is a knock.

## What it comes to
- Shared ticks with no draw: possible by file, at the price of a leg down of 3 to 12 ticks where today's
  from-over gives 17 or more. That is a stab by the numbers above; how it looks: not judged here.
- The other road, a from-over take for the roll and the keys with its own reaches (6 numbers, 34 ticks or more):
  moves every line after it on every night that takes them (B1105). Line ticks, seeds 1987, 2, 5, 9, would all
  move.
- So the widening of the scripted rule to the roll and the keys is not free either way. The function alone
  ((W1) with each source's own test and height) still changes 0 rows by my forecast.
- UNKNOWN: d on the nights; the knock question above; what the shop's stand-in did about either.

## ADDED 08:10 MT: the knock, BY SUM (the lines above stand)
- system.ts lines 393 to 398 and 659: a knock is read when the empty hand's lowest point is at or under the felt
  (less the tip's round) on this tick, was over it on the tick before, and the wrist carried that point down at
  0.3 m/s or more in the one tick.
- A leg straight down of 94 mm on the quintic ease drops in its LAST tick: 19.7 mm in a leg of 3 ticks (1.18
  m/s), 9.7 mm of 4 (0.58), 5.4 mm of 5 (0.33), 3.3 mm of 6 (0.20), 2.2 mm of 7 (0.13), 0.5 mm of 12 (0.03).
  Today's from-over on the glass, 125 mm in 17 ticks: 0.23 mm, 0.014 m/s.
- So a leg down of 5 ticks or fewer reads as a knock IF a fingertip of the grasp stands at the felt at the leg's
  end; of 6 ticks or more it does not. The shared-tick split gives the leg 4 to 7 ticks by my table; the
  hold-before-grab form gives it 3 to 12.
- Whether a fingertip of the roll's or the keys' grasp stands at the felt (the keys lie low): still NOT read.
  A strike that lands on a thing is not the player's check (line 662) but is still set down as a knock.
