# Can a scripted from-over take share the plain take's ticks and draw no more numbers? FORECAST, 08:06 MT Dec 11
A read BY FILE of src/hands/sources/scripted.ts and the tests at ad2d9f1e. No build, no run. Pushed before the read.
What I have seen already while finding the lines: line 178 (reach) and lines 462 to 476 (take).

1. reach() draws three numbers on every call, whatever is handed in over them: forecast HELD.
2. A from-over take today is three reaches where a plain take is one, so 6 more numbers and more ticks: HELD.
3. A split of the ONE reach into two legs (to the place over, then down) built without reach(), its ticks summing
   to the one reach's, as the let-go's legs are built (lines 730 to 737): forecast possible by file, with no draw.
   The lift out after the take (the third reach of today's from-over) cannot be had so: forecast it must be left
   out or folded into the settle's 12 mm.
4. The cost: the same ticks for a longer way. Forecast the hand's top speed on the roll's take rises to 1.2 to
   1.6 times, and 1 to 3 standing rows of my group bind a scripted hand's speed or its step in a tick.
5. The read ahead (line 195) reads the take's phases[1] alone: after a split it reads the leg to the place over
   and not the leg down. Forecast HELD.
6. What a made-up player's script does with the roll and the keys after the take (a carry held at the grasp's
   height): forecast unchanged by a split, since the end pose and the tick are the same.
