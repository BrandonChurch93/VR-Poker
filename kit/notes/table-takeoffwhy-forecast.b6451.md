# Three reads, forecast before each (B6451 (4), B6436 (4), B6353 (2))

Written Dec 11, 2026, before any of the three is run. Read only: no line of the code or of a test is changed; each
probe is a copy in tests/ that is not committed and is taken out after. One at a time. Headset: UNKNOWN.

## (a) Why the keys are on the dice at the lift at the dice's new first place (B6451 (4))

Probe: a copy of tests/table.takeoff.test.ts with one row added that runs the row's own `run` with no ask, prints
each tick from the let-go to the lift and after for (dice, keys) and (quarters, keys), and the row's words for all
68 pairs. Run on 30d66377 (E over) and on e6404835, the added row alone.
Forecast (what I think, not measured):
1. On e6404835 at the lift (since + 60) the keys over the dice are already on a way. On 30d66377 they are in the air
   on no way, and the first tick with a way is 2 to 4 ticks after the lift.
2. On 30d66377 at the lift the keys' outline against the dice's reads 0 mm or less (they overlap); on e6404835 the
   keys are no longer over the dice at the lift: 20 mm or more apart.
3. The cause is the place, not the keys: at (170, 10) the let-go finds the keys a fall or a rest on the dice that
   it does not find at (180, 90). Which thing or line makes that so I cannot name beforehand.
4. Past the dice: the quarters at (170, 10) read the same as the dice (on it at the lift YES, a way after the
   lift true). Of 68 pairs: 2 red, at the most 4. The other three things (glass, roll, house card) over the dice
   and the quarters: as on e6404835.
5. Time: under 30 s each run.

## (b) Which kept table sends the camera by the floor today (B6436 (4))

Probe: the floor-ask probe of this morning (stills 9a3f3f3c, b6421/tools) with one print added: for each of the 60
kept tables where orderChoice sends the camera by the floor, the seed, the tick, and for each of the camera's 4 rows
the thing nearest its outline with the gap in mm. On e6404835.
Forecast: 1 table; a night of seeds 1 to 10 at one of the two latest of the six ticks; every one of the 4 rows
short by a card or a stack of chips, not by a thing of T's key. Time under 30 s.

## (c) Whether 0.11 MB comes again (B6353 (2))

tests/table.steady-alloc.test.ts alone, as it stands, once on fe0d7e9c and once on e6404835.
Forecast: green on both; blockersOf's own frame 0.03 to 0.08 MB on both (the 0.11 was the sampling's spread).
If it reads 0.10 or more on fe0d7e9c again, I say so and read no further. Time about 30 s each.
