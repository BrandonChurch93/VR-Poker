# The free places (B6383, 6) and what the take does at a place not clear for the named hand (B6383, 7)

The hands' builder, Dec 11, 2026, 12:02 PM MT. Read-only. No src line changed, no take played, no sum read again.
Forecast first: FREE_PLACES_FORECAST.md (c570e84a). Print: `fromover_prints/free.ad2d9f1e.txt`, 77 lines, 2.6 s,
standing tree ad2d9f1e, seed 1987, night.later. Tool: `fromover_strips/free.print.ts`, run as pushed.

ONE SEED IS ONE SEED (the lead's B6399, 6): the free places here are of night.later on seed 1987 with nothing
bought before. With an earlier order lying at place 1 the sums are UNKNOWN.

## Misses first

- My forecast H3 named "24" places sampled besides the four that lap: that was by head. By tool the 36 samples
  stand on 23 places: the 4 that lap and 19 others. The 19 are free in 19 of 19.
- "Free" here is the table's `firstClear` on one place, as the night lies two seconds after the order came to
  rest, with the order's own things taken out of the list. One seed, one state of the table: nothing bought
  before. In play a later place is taken only when the earlier ones are NOT free, which is when another thing
  lies there; my sums of 11:15 were made with no such thing there. So the sums at the free places 2 and on are
  of a table on which the table itself would choose place 1. With an earlier order lying at place 1: UNKNOWN.
- The darts' calls are of the worst of three darts; the take asks one (PLACE_1_SUMS_AGAINST_TEN_SEEDS.md). The
  dice calls are read at the outline's middle, not at the die's own step.
- My 11:26 mail said glass.You moved before the hold in "4 of 10" at the flare, right hand. By the same print
  it moved over 0.1 mm in 3 of 10 (seeds 1987, 4, 9) and 0.02 mm in one more (seed 1). At the quarters 4 of 10.

## (6) MEASURED against the forecast

| | forecast | MEASURED |
|---|---|---|
| H1 free places | 35 to 60 of 71 | 41 of 71 |
| H2 the table's own choice over the list is place 1 | 5 of 5 orders | 5 of 5; first thing 0, 0, 20, about 12, 0 mm off |
| H3 the four samples that lap a thing are NOT free | 4 of 4 | 4 of 4 |
| H3 the other sampled places free | 20 or more of 24 | 19 of 19 (19 others, not 24) |
| H4 bottle rocket: free places clear for the right hand | 0 | 0 of 4 |
| H5 free places clear for neither hand | 10 or more | 16 |
| H6 places with no line in the print of 11:15 | 0 | 0 |

| order | places | free | free and clear in 9 of 9: right | left | neither hand |
|---|---|---|---|---|---|
| flare | 11 | 5 (1 to 5) | 4 | 2, 3, 5 | 1 |
| quarters | 17 | 10 (1 to 8, 13, 17) | 2, 6, 8, 13 | 5, 8 | 1, 3, 4, 7, 17 |
| darts | 15 | 9 (1 to 8, 12) | 5, 6, 7 | none (the worst dart) | 1, 2, 3, 4, 8, 12 |
| dice | 20 | 13 (1 to 13) | 1, 2, 5, 6, 9, 12, 13 | 4, 5, 10, 13 | 3, 7, 8, 11 |
| bottle rocket | 8 | 4 (1 to 4) | none | 1, 2, 3, 4 | none |
| all | 71 | 41 | 15 | 13 | 16 (either hand: 25) |

Of the 41 free places 5 hold a call between 0 and 9 draws for one hand: quarters 1 and 4 (left, 6 of 9), dice
10 (right, 6 of 9), dice 11 (left, 3 of 9), bottle rocket 2 (right, 3 of 9). They count as not clear above.

### Place 5 of the bottle rocket

NOT free by the table's own test. It is the one place of 8 where the sums call the right hand clear in 9 of 9,
and it is where my sample's thing lay on the player's stacks. So in this night the bottle rocket has no free
place that the sum calls clear for the right hand: places 1, 3 and 4 read 0 of 9 draws, place 2 reads 3 of 9
(the one sample there, seed 1987, went from over: least 14.28 mm, held on tick 52, nothing moved). The left
hand reads clear at all 4 free places.

## (7) What the scripted take does where the first free place is not clear for the named hand

BY FILE (the trial 1708c54c, src/hands/sources/scripted.ts 189 to 206): the take draws its numbers, makes the
from-over take, reads its two legs (the reach and the way down) against what stands, and if the least is under
14 mm it puts the stream of numbers back as it was and plays the take as the standing tree does: the level way,
the reach raised over what stands by today's rule. The named hand is kept. Nothing is said to the game or to the
player: no field in `world.hands.more`, no line in a log. It does not wait, change hand or refuse.

BY RECORD (the two prints of 11:00, no run): at place 1, the first free place in 5 of 5 orders, the trial kept
today's way in 61 of 100 starts, and in 61 of 61 the trial's whole printed line is the standing tree's line,
number for number. So there the trial is today's way and nothing else. What today's way does in those 61:

| order, hand | starts | held | asked thing moved before the hold | glass.You moved | whiskey bottle moved | least under 0 mm |
|---|---|---|---|---|---|---|
| bottle rocket, right | 10 | 7 | 10 (41.90 to 160.02 mm) | 1 | 1 | 9 |
| dice, left | 10 | 10 | 10 (17.22 to 31.94 mm) | 0 | 0 | 0 |
| darts, right | 10 | 9 | 8 (3.56 to 57.84 mm) | 1 | 1 | 10 |
| quarters, right | 10 | 10 | 7 (5.44 to 27.63 mm) | 4 | 10 | 10 |
| quarters, left | 1 | 1 | 1 (15.30 mm) | 0 | 0 | 0 |
| flare, right | 10 | 8 | 7 (3.65 to 61.77 mm) | 3 | 10 | 10 |
| flare, left | 10 | 9 | 10 (27.56 to 78.05 mm) | 0 | 0 | 10 |
| all | 61 | 54 | 53 | 9 | 22 | 49 |

(moved: over 0.1 mm before the hold. The count of 22 for the whiskey bottle is of this print; it was not in my
earlier mails by this count.)

In words: where the named hand's way is not clear the trial changes nothing and says nothing. At place 1 that is
the right hand for four of the five orders and both hands for the flare. The trial takes from over for the hand
that reads clear (39 of 100 starts) and leaves the other as it stands.

What could be done there, on paper only, none built, none asked for: (a) leave it (the trial as it is); (b) say
it: a field the game could read, so a start that will push things is known before it plays; (c) another way in
for the right hand past the whiskey bottle and glass.You, which is a second trial and is not opened; (d) the
change of hand, CLOSED on paper by the lead (B6375). The line of 14 mm stays.

## Set right at 12:18 PM MT by the asked dart alone (ASKED_DART_READ.md)

The darts' row above is of the worst of three darts. For the dart the take asks: right 5, 6, 7; left 1, 4;
neither 2, 3, 8, 12. Totals over the 41 free places: right 15, left 15, either hand 27, neither 14.
