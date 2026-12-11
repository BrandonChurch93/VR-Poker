# The elbow's circle before 560 mm at the lead's 24 places: a sum on balls (B6582 (4))

Written 4:55 PM MT, Dec 11. BY FILE and BY RECORD, a sum of mine on balls. Nothing ran in the game for it,
nothing was posed, no src line, no build, no draw, no place moved. A sum on balls is a sum on balls and no more
(B6545 (1)): none of it is a word on the sleeve until a cloth read stands beside it; along the line the balls
do not stand for the cloth (B6555 (1)). Scripted hands alone; a tracked hand is UNKNOWN.

## What it is

`sleeve_line/circle_places.py` is the 4:19 PM sum (`circle_by_file.py`: place 1, right hand, two things)
carried to the 24 places of B6582 (44 place-and-hand units) and to the 19 standing things of the forecast's
list. For the part of the take's first reach with the wrist under 560 mm from the shoulder it tries every whole
degree of the elbow's circle that the file's two rules allow, on every way the file allows (each whole number
of ticks; the arc at its least, most and most raised; the bow at its two ends and none), and says how far the
six balls stand from each thing.

Taken, not read: the hand is at its rest when the take begins; the way runs to the grasp's wrist of the
forecast's model (where `fromOver` gives a place over the thing the game's first reach ends higher: NOT
RECKONED); the left hand is the right hand's mirror (by file: `sideX`).

## Misses

1. The sum does not say WHERE on the circle the elbow stands (that follows from the hand's own turn, not
   reckoned). It is a bracket over every allowed place, not a forecast of one place.
2. Five thing-words are OPEN, not OUT: the balls stand out of glass.You by less than the 16.17 mm gate somewhere
   between 500 and 560 mm, right hand: dice 8 (+12.14 mm), quarters 6 (+15.06), quarters 2 (+15.47), dice 9
   (+15.98), darts 7 (+16.00).
3. No cloth read stands beside this sum for the part before 560 mm. The read of today has no wrist distance by
   tick on its print, so on which side of 560 mm the cloth's first tick in a thing falls is NOT READ. What the
   print does give (by `first_in.py`): the first tick with the cloth in a thing is before the hold in every
   start where it is in one: glass.You 12 to 26 ticks before the hold (140 starts), the ashtray 7 to 21 (120),
   dice.0 7 to 18 (110), his roll 11 to 22 (50), dice.1 8 to 18 (30), the bottle 8 to 17 (10). The hold comes
   after the first reach, the reach down and a pause whose lengths the print does not give; these numbers are
   not set against the sum.
4. Ticks with no place on the circle inside both rules: 49 of 73,284 ticks under 560 mm; nothing is said of them.

## The numbers (BY SUM)

- 44 units; ticks walked: 57,737 with the wrist under 500 mm, 15,547 from 500 to 560 mm, 90,980 at or past
  560 mm. No way comes back under 560 mm after passing it (0 ticks). The wrist is last under 560 mm 9 to 28
  ticks before the reach ends.
- Thing-words (44 units by 19 things): OUT 831, IN AT SOME 0, OPEN 5. On no tick, at no allowed place of the
  circle, on no way, are the balls in any thing before 560 mm.
- The five OPEN words are in (2) above; under 500 mm the balls stand out of glass.You by 66.60 mm or more in
  those five. The nearest OUT words: glass.You at dice 2 right +16.93 mm, quarters 8 right +17.72, dice 10
  right +17.77, dice 5 right +18.04, quarters 13 right +19.39, dice 12 right +19.64.
- THE CHECK ON THE PORT (`circle_check.txt`): run at place 1 of the five orders, right hand, it gives the
  4:19 PM sum's own numbers for glass.You: the same count of ways and ticks and the same least distances under
  500 mm and from 500 to 560 mm in all five (68.31 and 11.98; 68.28 and 15.24; 67.59 and 9.00; 65.34 and
  15.21; 65.49 and 10.44 mm). A check of the carrying, not of the sum.

## What follows, and does not

By the sum, the things the cloth read found the cloth in at these places are entered at or past 560 mm, where
the forearm runs to the elbow by the seat: before 560 mm the balls stand out of every thing at every place
the circle allows. That is a sum on balls. The cloth read does not confirm or deny it for the part before
560 mm (NOT READ, (3) above).

## Files

`sleeve_line/circle_places.py`, `circle_places.txt` (one line a unit); `circle_sets.py` (the counts above);
`circle_check.txt`, `places.check.json` (the check on the port); `first_in.py`.

## Added at 4:57 PM MT: a bracket on miss 3, by file, by sum and by print (`sleeve_line/bracket.py`, `.txt`)

Not a read. It sets the print's ticks before the hold against the sum's ticks before the reach ends.

- BY FILE (`src/hands/sources/scripted.ts`): the take is a look (0.1 to 0.2 s), one reach, a pause of
  `holdBeforeGrabSeconds` (0.05 to 0.2 s: 3 to 12 ticks), then the phase that closes and holds; a phase's
  `holds` is set on its first tick (line 760). So the reach ends 4 ticks or more before the hold. That the take
  has one reach and none from over is BY RECORD at place 1 (from over in 0 of 110 takes) and, for the other
  places, BY FILE alone (`fromOver` asks the thing's kind and the grip, not its place).
- BY SUM the wrist is last under 560 mm L ticks before the reach ends, L from Lmin to Lmax for the unit; its
  first tick at or past 560 mm is then Lmin + 3 ticks or more before the hold.
- So a start whose first tick with the cloth in a thing is X ticks before the hold (BY PRINT) with
  X <= Lmin + 3 has that tick at or after the wrist passed 560 mm: PAST. Otherwise NOT DECIDED: the file gives
  no firm most for the ticks from the reach's end to the hold as the tool sees it.
- Of 460 thing-starts with the cloth in a thing: PAST 246, NOT DECIDED 214. By thing: dice.1 30 and 0; dice.0
  107 and 3; the ashtray 78 and 42; his roll 13 and 37; the bottle 7 and 3; glass.You 11 and 129.
- For glass.You, the thing of the NOT MET list's (a), the bracket decides 11 of 140 starts. The line in the
  tool's print (the wrist's distance at the first tick inside) would decide all; it waits on the lead's word.
