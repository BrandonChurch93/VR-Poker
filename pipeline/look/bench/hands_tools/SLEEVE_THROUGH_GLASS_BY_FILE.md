# The place in the code of the sleeve through glass.You on the take at place 1: by file. 1:35 PM MT Dec 11

The hands' builder. Named as NEXT in my 1:33 PM mail to the lead. BY FILE alone on tree ad2d9f1e: no run, no src
line changed, no build, no draw. Every path below was checked to be there before it was written. BY FILE is not
MEASURED: what these lines did on the 50 starts is not read here.

## Misses first
1. Which of the lines below was reached on each of the 50 starts is NOT READ: that needs a run. I say what the
   lines count and what they do not, not what they did.
2. The table's files (src/scenes/table/) were read, not touched. I am not their builder: where I say what they do
   I name the line, and the table's builder was asked nothing.
3. Nothing here is a mend, a way or an offer.

## (1) The script's take: what it counts on the way
- src/hands/sources/scripted.ts 189 to 197, the step "take": 193 builds the take's phases; 195 gives the second
  phase alone (the reach toward the grip) to overWhatStands. The phases after it are not given to it.
- 701 to 721, overWhatStands: it reads the WAY ahead tick by tick, not the end alone (706 to 715), by solidClear.
  718: where the least is 14 mm or more (KEEP_OFF_M 0.01, line 583, and REST_OVER_MORE_M 0.004, line 700) the
  way is kept. 719: else the arc is raised by the first of 10, 20, 30, 45, 60, 80 mm (line 698) that gives 14 mm.
  720: where none of the six does, `return ph;`: the way is kept as it was, and nothing is said.
- 710 to 712: the raise is multiplied by the sine of the way's share: it is nothing at the way's two ends. A
  thing that stands by the way's end is not cleared by any raise. (That a raise does not clear the glass at place
  1 is my reading of these lines, not a number.)
- 592 to 610, solidClear: the hand's balls alone (the wrist 26 mm, the palm 12, finger ends 9.5, knuckles 11.5,
  the left watch's two; src/hands/skeleton.ts 47 to 57). No ball, line or point stands for the forearm or the
  sleeve. So where the way reads 14 mm clear, the sleeve behind the wrist is not in that sum.
- 666, takenOff, and 612, keptOff, turn the END pose where the hand's balls are not 11 mm clear there (620 to
  622); they use the same solidClear.
Set beside GLASS_COUNT_READ.md: the dice's 10 starts (the sum never under 14.94 mm, the cloth inside the glass on
134 to 143 ticks) are what solidClear's list alone allows: a way that reads clear with the sleeve through the
glass. The 30 starts with the sum at 0 or under are what line 720 allows. Whether line 720 was reached on them is
NOT READ. BY RECORD the named hand reads not clear in 61 of 100 starts at place 1.

## (2) What solid of the hand the world's own step has
- src/hands/system.ts 210 to 232, handColliderOffsets: the same balls as solidClear, and the held thing's.
  keepOut (33) pushes the WRIST out of the felt, the table's edge, the port's solids and the rail (its arguments,
  lines 33 to 40; called at 601). The port's solids are each man's head and body and the room's walls
  (src/hands/table-port.ts 396 to 407). The things that stand on the table are not among them.
- The things are moved by the table's own step: src/scenes/table/index.ts 402 calls pushWith for a hand that
  holds nothing, with the hand's point of the tick before and of this tick; 261: that point is gripPointOf of
  the wrist; src/scenes/table/queries.ts 75 to 78 and 26: the wrist and (0, -0.02, -0.08) in the hand's frame,
  80 mm ahead of the wrist and 20 mm under it.
- queries.ts 787 to 812, pushWith: the hand is ONE circle of 45 mm at that point (HAND.pushRadiusM, line 30;
  src/scenes/table/things.ts 1954, HAND_FLAT radiusM 0.045, belowM 0.025). 802: a thing is passed over if its
  top is more than 25 mm under the point or its bottom more than 25 mm over it. 805 to 807: it is pushed if its
  middle is within 45 mm and its own radius of the point, and the point moves toward it.
So BY FILE the two can differ, both ways:
- The wrist's ball is no part of the table's push: the push's circle sits 80 mm ahead of it. A wrist ball within
  the glass's outline need not move the glass.
- The push's circle (45 mm) is wider than the script's ball at a finger's end (9.5 mm): the glass (39.0 mm
  round, BY RECORD) is pushed when the point comes within 84 mm of its middle and moves toward it. A glass can
  move while solidClear's sum reads 10 mm or more.
That this is what happened on the 9 starts where the glass moved, and on the 30 where it stood, is NOT READ: the
point's distance to the glass on those ticks was not printed.
- The sleeve, the forearm and the elbow: queries.ts and index.ts of the table have 0 lines with the words
  sleeve, forearm, elbow or cuff (by search); src/hands/system.ts has one, line 125, a comment that says the port
  has no solid for a MAN's forearm or hand. The cloth is drawn from the wrist's pose (src/hands/built.ts 131) and
  is read by no step of the world that I found.
