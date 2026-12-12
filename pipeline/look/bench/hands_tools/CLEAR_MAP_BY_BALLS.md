# The map of CLEAR places by a sum on balls, and the shop's 41 places (B6615 (3), (4))

Written 5:35 PM MT, Dec 11, by the hands' builder. BY SUM ON BALLS, with BY FILE and BY RECORD inputs. NOT A CLOTH
READ. Nothing ran in the game, nothing was posed, no lift, no src line, no build, no draw, no place moved,
nothing offered or laid, no place named. The forecast was pushed first (scratch c1161ad4,
`CLEAR_MAP_FORECAST.md`). Tree ad2d9f1e, 0 changed. Scripted hands alone; a tracked hand is UNKNOWN.
A sum on balls is a sum on balls and no more (B6545 (1)): no word on the sleeve until a cloth read stands beside
it. Across the line the balls stood for the cloth to 3 mm; along it they do not (B6555 (1)).

CLEAR here means: the six balls on the forearm's line (40 to 240 mm from the wrist, 46 to 54 mm round) stand
14 mm or more out of glass.You, the ashtray and his roll, at the grasp, with today's elbow rule. "His roll" is
the roll of the player's money at [-0.172, 0.292] (layout.ts 212), as in the 5:08 PM paper. Vince's roll
([-0.275, 0.008], layout.ts 292) is not one of the three; it is in the column "every standing thing (19)".

## Misses first

1. NOT A CLOTH READ. The cuff's hem by the wrist, the cloth past 294 mm along, the hand, the fingers and the
   thing in the hand are not in the sum. At 95 of the 1,072 grid points a standing thing's outline covers the
   point itself: they are marked in the csv (`stands`) and the map's letter there says nothing on the hand.
2. THE 41 PLACES: the right hand is CLEAR of the three at 0 of 41. The left hand at 35 of 41; of the three and
   the two standing dice at 17. For both hands: 0 of 41.
3. THE GRASP ONLY. The way in before the grasp and the hold after it are not in the map.
4. THE WRIST IS TAKEN, NOT READ, away from place 1. The wrist's offset from the thing is by record at place 1,
   right hand (41 starts); it is carried unread to every grid point
   and to the left hand as a mirror. No record and no cloth read has a grasp with the wrist within 560 mm.
5. WITHIN 560 MM the elbow's place on its circle follows the hand's own turn, which the sum does not reckon;
   it tries every whole degree the file's two rules allow. Found: at every point within 560 mm every allowed
   place is CLEAR, so the word does not hang on the turn there. That is still a sum.
6. WHETHER THE HAND TAKES A THING THERE IS NOT READ. Over the grid the wrist is 403.7 to 1,079.2 mm from the
   shoulder (the dice kind); at 75 points a hand it is over 931 mm, the most at the 41 places.
7. THE THING TAKEN lies at the point. For dice and darts the order's middle is 12 and 20 mm from it along the
   place's turn; the order's other things are not in the sum. Whether the game's firstClear would call a point
   clear is not in the map.
8. THE LAYOUT AS FILED: the 19 standing things where layout.ts has them; flat things left out; nothing that
   moves in a game is reckoned.
9. F2 was worded against the earlier print; it was checked against the model that made that print (0.0000 mm at
   82 of 82), not against the print's text.

## The forecast against the sum

F1 MET (82 of 82 past 560 mm). F2 MET as in miss 9. F3 MET (right 0, left 35; with the dice right 0, left 17).
F4 MET (the least z within 560 mm is 0.32 m; 0 points at 0.28 m or less). F5 MET (0 of 81 points in the box,
every kind). F6 MET (81 of 81, every kind). F7 MET (408 to 410 against 628 to 631). None fell.
Found, not forecast: no point within 560 mm is NOT CLEAR or BY THE HAND'S TURN, for either hand, any kind.

## How

`sleeve_line/clear_map.py` (the forecast's model for the wrist, balls and things; `elbowFor` as ported in
`circle_places.py`): at 560 mm and over the forearm runs toward the seat's elbow, then `held`; under 500 mm the
circle; 500 to 560 mm the fade. The grid: x -0.50 to 0.50 m, z 0.00 to 0.50 m, 20 mm steps, inside the felt
(0.517 m): 1,072 points, 5 kinds, 2 hands, 10,720 units, one line each in `clear_map.csv`. The kinds differ only
by the wrist's height (52.7 to 61.7 mm over the top): against the dice kind's map the darts and the quarters
differ at 0 points, the bottle rocket at 9 (right) and 7 (left), the flare at 8 and 7.
The 41 places: read by `git show` from notes/shop_wire_builder 9c73fed7, section 180 (nothing changed there);
each row's x, z (to 0.01 m), turn and side are the list's own in 41 of 41 (`fc.py`); the sum uses the list's
own numbers (serve-places.json) and the thing taken at its step.

## The sums, whole (`clear_map_sums.txt`)

```
CHECK: this sum against the forecast's model at the shop's 41 places, both hands, every one of the 19 things: 82 units past 560 mm, the most apart 0.0000 mm
THE 41 PLACES, right hand: past 560 mm 41 of 41; CLEAR of the three 0; CLEAR of the two standing dice 41; of the three and the dice 0; of every standing thing (19) 0; the wrist 693.3 to 930.8 mm from the shoulder
THE 41 PLACES, left hand: past 560 mm 41 of 41; CLEAR of the three 35; CLEAR of the two standing dice 23; of the three and the dice 17; of every standing thing (19) 17; the wrist 741.7 to 923.2 mm from the shoulder
THE 41 PLACES: CLEAR of the three for both hands at 0; for the right hand alone 0; for the left alone 35; for neither 6
THE GRID: x -0.50 to 0.50 m, z 0.00 to 0.50 m, 20 mm steps, inside the felt (0.517 m): 1072 points; a standing thing's outline covers the point at 95 (ashtray#1[-0.152, 0.182], glass.You, keys#1[-0.39, 0.2], roll#1[-0.172, 0.292], roll#3[-0.275, 0.008], roll#4[0.462, -0.012], whiskey_bottle#1[0.328, 0.199])
GRID bottle_rocket, right hand: 1072 points; the wrist past 560 mm at 874, within at 198 (of them 500 to 560 mm 95), no allowed place on the circle 0; PAST: CLEAR of the three 409, NOT CLEAR 465; CLEAR of the dice 842; of the three and the dice 397; WITHIN: of the three CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 198; EVERY STANDING THING (19): PAST CLEAR 317, WITHIN CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0
GRID bottle_rocket, left hand: 1072 points; the wrist past 560 mm at 874, within at 198 (of them 500 to 560 mm 95), no allowed place on the circle 0; PAST: CLEAR of the three 628, NOT CLEAR 246; CLEAR of the dice 766; of the three and the dice 520; WITHIN: of the three CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 198; EVERY STANDING THING (19): PAST CLEAR 461, WITHIN CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0
GRID dice, right hand: 1072 points; the wrist past 560 mm at 879, within at 193 (of them 500 to 560 mm 96), no allowed place on the circle 0; PAST: CLEAR of the three 410, NOT CLEAR 469; CLEAR of the dice 839; of the three and the dice 394; WITHIN: of the three CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 193; EVERY STANDING THING (19): PAST CLEAR 315, WITHIN CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0
GRID dice, left hand: 1072 points; the wrist past 560 mm at 879, within at 193 (of them 500 to 560 mm 96), no allowed place on the circle 0; PAST: CLEAR of the three 631, NOT CLEAR 248; CLEAR of the dice 757; of the three and the dice 509; WITHIN: of the three CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 193; EVERY STANDING THING (19): PAST CLEAR 436, WITHIN CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0
GRID darts, right hand: 1072 points; the wrist past 560 mm at 879, within at 193 (of them 500 to 560 mm 96), no allowed place on the circle 0; PAST: CLEAR of the three 410, NOT CLEAR 469; CLEAR of the dice 839; of the three and the dice 394; WITHIN: of the three CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 193; EVERY STANDING THING (19): PAST CLEAR 315, WITHIN CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0
GRID darts, left hand: 1072 points; the wrist past 560 mm at 879, within at 193 (of them 500 to 560 mm 96), no allowed place on the circle 0; PAST: CLEAR of the three 631, NOT CLEAR 248; CLEAR of the dice 757; of the three and the dice 509; WITHIN: of the three CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 193; EVERY STANDING THING (19): PAST CLEAR 436, WITHIN CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0
GRID quarters, right hand: 1072 points; the wrist past 560 mm at 879, within at 193 (of them 500 to 560 mm 96), no allowed place on the circle 0; PAST: CLEAR of the three 410, NOT CLEAR 469; CLEAR of the dice 840; of the three and the dice 394; WITHIN: of the three CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 193; EVERY STANDING THING (19): PAST CLEAR 315, WITHIN CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0
GRID quarters, left hand: 1072 points; the wrist past 560 mm at 879, within at 193 (of them 500 to 560 mm 96), no allowed place on the circle 0; PAST: CLEAR of the three 631, NOT CLEAR 248; CLEAR of the dice 757; of the three and the dice 509; WITHIN: of the three CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 193; EVERY STANDING THING (19): PAST CLEAR 437, WITHIN CLEAR 193, NOT CLEAR 0, BY THE HAND'S TURN 0
GRID flare, right hand: 1072 points; the wrist past 560 mm at 874, within at 198 (of them 500 to 560 mm 98), no allowed place on the circle 0; PAST: CLEAR of the three 408, NOT CLEAR 466; CLEAR of the dice 842; of the three and the dice 396; WITHIN: of the three CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 198; EVERY STANDING THING (19): PAST CLEAR 316, WITHIN CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0
GRID flare, left hand: 1072 points; the wrist past 560 mm at 874, within at 198 (of them 500 to 560 mm 98), no allowed place on the circle 0; PAST: CLEAR of the three 628, NOT CLEAR 246; CLEAR of the dice 763; of the three and the dice 517; WITHIN: of the three CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0; of the dice CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0; of the three and the dice CLEAR 198; EVERY STANDING THING (19): PAST CLEAR 456, WITHIN CLEAR 198, NOT CLEAR 0, BY THE HAND'S TURN 0
F4: the least z of a point with the wrist within 560 mm: 0.32 m; points with z 0.28 or less within 560 mm: 0
F5/F6: the box x 0.14 to 0.30, z 0.00 to 0.16 (81 points), right hand, CLEAR of the three by kind: bottle_rocket 0, dice 0, darts 0, quarters 0, flare 0
F5/F6: the box x 0.14 to 0.30, z 0.00 to 0.16 (81 points), left hand, CLEAR of the three by kind: bottle_rocket 81, dice 81, darts 81, quarters 81, flare 81
F7: CLEAR points past 560 mm, right against left, by kind: bottle_rocket 409 against 628, dice 410 against 631, darts 410 against 631, quarters 410 against 631, flare 408 against 628
KINDS, right hand: points whose word for the three is not the dice kind's: bottle_rocket 9, darts 0, quarters 0, flare 8
KINDS, left hand: points whose word for the three is not the dice kind's: bottle_rocket 7, darts 0, quarters 0, flare 7
BOTH HANDS bottle_rocket: CLEAR of the three for both hands, both past 560 mm: 174 points; for both hands, past or within (every allowed place): 444; and of the dice too: 393; and no standing thing's outline over the point: 371; CLEAR of every standing thing (19) for both hands and no outline over the point: 351
BOTH HANDS dice: CLEAR of the three for both hands, both past 560 mm: 176 points; for both hands, past or within (every allowed place): 443; and of the dice too: 387; and no standing thing's outline over the point: 366; CLEAR of every standing thing (19) for both hands and no outline over the point: 351
BOTH HANDS darts: CLEAR of the three for both hands, both past 560 mm: 176 points; for both hands, past or within (every allowed place): 443; and of the dice too: 387; and no standing thing's outline over the point: 366; CLEAR of every standing thing (19) for both hands and no outline over the point: 351
BOTH HANDS quarters: CLEAR of the three for both hands, both past 560 mm: 176 points; for both hands, past or within (every allowed place): 443; and of the dice too: 387; and no standing thing's outline over the point: 366; CLEAR of every standing thing (19) for both hands and no outline over the point: 351
BOTH HANDS flare: CLEAR of the three for both hands, both past 560 mm: 174 points; for both hands, past or within (every allowed place): 444; and of the dice too: 392; and no standing thing's outline over the point: 370; CLEAR of every standing thing (19) for both hands and no outline over the point: 351
```

## (3) The maps of the dice kind (all 30 maps are in `clear_map_maps.txt`)

```
THE MAPS, BY SUM ON BALLS, not a cloth read. Rows: z 0.00 m (the table's middle) at the top to 0.50 m (toward the player) at the bottom; columns: x -0.50 m (his left) to 0.50 m (his right); 20 mm a letter.
C CLEAR by 14 mm, the wrist past 560 mm; . NOT CLEAR, past 560 mm; c CLEAR at every allowed place of the circle, the wrist within 560 mm; : NOT CLEAR at any, within; ? BY THE HAND'S TURN, within; ! no allowed place on the circle; blank: off the felt.

MAP dice, right hand: glass.You, the ashtray and his roll
z 0.00  ....................CCCCCCC................CCCCCCCC
z 0.02  ....................CCCCCCC................CCCCCCCC
z 0.04  ....................CCCCCCC................CCCCCCCC
z 0.06  ....................CCCCCCC................CCCCCCCC
z 0.08  ....................CCCCCCC................CCCCCCCC
z 0.10  ....................CCCCCCCC..............CCCCCCCCC
z 0.12  ....................CCCCCCCC..............CCCCCCCCC
z 0.14   ..................CCCCCCCCC..............CCCCCCCC
z 0.16   .................CCCCCCCCCCC.............CCCCCCCC
z 0.18   ................CCCCCCCCCCCC.............CCCCCCCC
z 0.20    ...............CCCCCCCCCCCC.............CCCCCCC
z 0.22    ...............CCCCCCCCCCCCC............CCCCCCC
z 0.24     .............CCCCCCCCCCCCCC...........CCCCCCC
z 0.26     ............CCCCCCCCCCCCCCCC.........CCCCCCCC
z 0.28      ..........CCCCCCCCCCCCCCCCCC.......CCCCCCCC
z 0.30      ........CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.32       .....CCCCCCCCCCCCCCCCCCCCcccccccccccCCCCC
z 0.34        CCCCCCCCCCCCCCCCCCCCccccccccccccccccccc
z 0.36         CCCCCCCCCCCCCCCCccccccccccccccccccccc
z 0.38          CCCCCCCCCCCCCcccccccccccccccccccccc
z 0.40           CCCCCCCCCCCcccccccccccccccccccccc
z 0.42            CCCCCCCCccccccccccccccccccccccc
z 0.44              CCCCCcccccccccccccccccccccc
z 0.46                CCccccccccccccccccccccc
z 0.48                  ccccccccccccccccccc
z 0.50                     ccccccccccccc

MAP dice, right hand: the two standing dice
z 0.00  CCCCCCCCCCCCCCCCCCCCCCC..........CCCCCCCCCCCCCCCCCC
z 0.02  CCCCCCCCCCCCCCCCCCCCCCC..........CCCCCCCCCCCCCCCCCC
z 0.04  CCCCCCCCCCCCCCCCCCCCCCCC........CCCCCCCCCCCCCCCCCCC
z 0.06  CCCCCCCCCCCCCCCCCCCCCCCC........CCCCCCCCCCCCCCCCCCC
z 0.08  CCCCCCCCCCCCCCCCCCCCCCCCC....CCCCCCCCCCCCCCCCCCCCCC
z 0.10  CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.12  CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.14   CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.16   CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.18   CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.20    CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.22    CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.24     CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.26     CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.28      CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.30      CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.32       CCCCCCCCCCCCCCCCCCCCCCCCCcccccccccccCCCCC
z 0.34        CCCCCCCCCCCCCCCCCCCCccccccccccccccccccc
z 0.36         CCCCCCCCCCCCCCCCccccccccccccccccccccc
z 0.38          CCCCCCCCCCCCCcccccccccccccccccccccc
z 0.40           CCCCCCCCCCCcccccccccccccccccccccc
z 0.42            CCCCCCCCccccccccccccccccccccccc
z 0.44              CCCCCcccccccccccccccccccccc
z 0.46                CCccccccccccccccccccccc
z 0.48                  ccccccccccccccccccc
z 0.50                     ccccccccccccc

MAP dice, right hand: every standing thing (19)
z 0.00  ....................CCC............................
z 0.02  ....................CCC............................
z 0.04  ....................CCCC...........................
z 0.06  ....................CCCC...........................
z 0.08  ....................CCCCC..........................
z 0.10  ....................CCCCCCCC.......................
z 0.12  ....................CCCCCCCC......................C
z 0.14   ..................CCCCCCCCC......................
z 0.16   .................CCCCCCCCCCC.....................
z 0.18   ................CCCCCCCCCCCC.............C......C
z 0.20    ...............CCCCCCCCCCCC.............CCCCCCC
z 0.22    ...............CCCCCCCCCCCCC............CCCCCCC
z 0.24     .............CCCCCCCCCCCCCC...........CCCCCCC
z 0.26     ............CCCCCCCCCCCCCCCC.........CCCCCCCC
z 0.28      ..........CCCCCCCCCCCCCCCCCC.......CCCCCCCC
z 0.30      ........CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.32       .....CCCCCCCCCCCCCCCCCCCCcccccccccccCCCCC
z 0.34        CCCCCCCCCCCCCCCCCCCCccccccccccccccccccc
z 0.36         CCCCCCCCCCCCCCCCccccccccccccccccccccc
z 0.38          CCCCCCCCCCCCCcccccccccccccccccccccc
z 0.40           CCCCCCCCCCCcccccccccccccccccccccc
z 0.42            CCCCCCCCccccccccccccccccccccccc
z 0.44              CCCCCcccccccccccccccccccccc
z 0.46                CCccccccccccccccccccccc
z 0.48                  ccccccccccccccccccc
z 0.50                     ccccccccccccc

MAP dice, left hand: glass.You, the ashtray and his roll
z 0.00  CCCCCCCCCCCCC................CCCCCCCCCCCCCCCCCCCCCC
z 0.02  CCCCCCCCCCCCC................CCCCCCCCCCCCCCCCCCCCCC
z 0.04  CCCCCCCCCCCCC...............CCCCCCCCCCCCCCCCCCCCCCC
z 0.06  CCCCCCCCCCCCC...............CCCCCCCCCCCCCCCCCCCCCCC
z 0.08  CCCCCCCCCCCCC...............CCCCCCCCCCCCCCCCCCCCCCC
z 0.10  CCCCCCCCCCCCCC.............CCCCCCCCCCCCCCCCCCCCCCCC
z 0.12  CCCCCCCCCCCCCC.............CCCCCCCCCCCCCCCCCCCCCCCC
z 0.14   CCCCCCCCCCCCC............CCCCCCCCCCCCCCCCCCCCCCCC
z 0.16   CCCCCCCCCCCCC...........CCCCCCCCCCCCCCCCCCCCCCCCC
z 0.18   CCCCCCCCCCCCC...........CCCCCCCCCCCCCC...........
z 0.20    CCCCCCCCCCCC..........CCCCCCCCCCCCCC...........
z 0.22    CCCCCCCCCCCCC.........CCCCCCCCCCCCCC...........
z 0.24     CCCCCCCCCCCCCC......CCCCCCCCCCCCCCC..........
z 0.26     CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC..........
z 0.28      CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC.........
z 0.30      CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC........
z 0.32       CCCCCcccccccccccCCCCCCCCCCCCCCCCCC.......
z 0.34        cccccccccccccccccccCCCCCCCCCCCCCCC.....
z 0.36         cccccccccccccccccccccCCCCCCCCCCCCC...
z 0.38          ccccccccccccccccccccccCCCCCCCCCCCC.
z 0.40           ccccccccccccccccccccccCCCCCCCCCCC
z 0.42            cccccccccccccccccccccccCCCCCCCC
z 0.44              ccccccccccccccccccccccCCCCC
z 0.46                cccccccccccccccccccccCC
z 0.48                  ccccccccccccccccccc
z 0.50                     ccccccccccccc

MAP dice, left hand: the two standing dice
z 0.00  CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC.........CCCCCCCCCC
z 0.02  CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC..........CCCCCCCCCC
z 0.04  CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC...................C
z 0.06  CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC....................
z 0.08  CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC...................
z 0.10  CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC..................
z 0.12  CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC..........
z 0.14   CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC.........
z 0.16   CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC........C
z 0.18   CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.20    CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.22    CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.24     CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.26     CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.28      CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.30      CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.32       CCCCCcccccccccccCCCCCCCCCCCCCCCCCCCCCCCCC
z 0.34        cccccccccccccccccccCCCCCCCCCCCCCCCCCCCC
z 0.36         cccccccccccccccccccccCCCCCCCCCCCCCCCC
z 0.38          ccccccccccccccccccccccCCCCCCCCCCCCC
z 0.40           ccccccccccccccccccccccCCCCCCCCCCC
z 0.42            cccccccccccccccccccccccCCCCCCCC
z 0.44              ccccccccccccccccccccccCCCCC
z 0.46                cccccccccccccccccccccCC
z 0.48                  ccccccccccccccccccc
z 0.50                     ccccccccccccc

MAP dice, left hand: every standing thing (19)
z 0.00  C..........CC................CCC.........CCCCCCCCCC
z 0.02  C..........CC................CC..........CCCCCCCCCC
z 0.04  C..........CC...............CCC....................
z 0.06  C..........CC...............CCC....................
z 0.08  C..........CC...............CCCC...................
z 0.10  CC.........CCC.............CCCCCC..................
z 0.12  CC........CCCC.............CCCCCCCCCCCCCC..........
z 0.14   CCC....CCCCCC............CCCCCCCCCCCCCCC.........
z 0.16   CCCCCCCCCCCCC...........CCCCCCCCCCCCCCCC.........
z 0.18   CCCCCCCCCCCCC...........CCCCCCCCCCCCCC...........
z 0.20    CCCCCCCCCCCC..........CCCCCCCCCCCCCC...........
z 0.22    CCCCCCCCCCCCC.........CCCCCCCCCCCCCC...........
z 0.24     CCCCCCCCCCCCCC......CCCCCCCCCCCCCCC..........
z 0.26     CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC..........
z 0.28      CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC.........
z 0.30      CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC........
z 0.32       CCCCCcccccccccccCCCCCCCCCCCCCCCCCC.......
z 0.34        cccccccccccccccccccCCCCCCCCCCCCCCC.....
z 0.36         cccccccccccccccccccccCCCCCCCCCCCCC...
z 0.38          ccccccccccccccccccccccCCCCCCCCCCCC.
z 0.40           ccccccccccccccccccccccCCCCCCCCCCC
z 0.42            cccccccccccccccccccccccCCCCCCCC
z 0.44              ccccccccccccccccccccccCCCCC
z 0.46                cccccccccccccccccccccCC
z 0.48                  ccccccccccccccccccc
z 0.50                     ccccccccccccc
```

## (3) Row by row, the points CLEAR for both hands (`both_rows.py`, from the csv alone)

```
BOTH HANDS bottle_rocket, from the csv: CLEAR of the three 444 points; CLEAR of every standing thing (19) with no outline over the point 351
BOTH HANDS dice, from the csv: CLEAR of the three 443 points; CLEAR of every standing thing (19) with no outline over the point 351
BOTH HANDS darts, from the csv: CLEAR of the three 443 points; CLEAR of every standing thing (19) with no outline over the point 351
BOTH HANDS quarters, from the csv: CLEAR of the three 443 points; CLEAR of every standing thing (19) with no outline over the point 351
BOTH HANDS flare, from the csv: CLEAR of the three 444 points; CLEAR of every standing thing (19) with no outline over the point 351

ROWS, the dice kind, x (m) of the points CLEAR by 14 mm of glass.You, the ashtray and his roll for BOTH hands (w: some of the row within 560 mm for a hand):
z 0.00: the three: 0.36 to 0.50 | every standing thing (19), no outline over the point: none
z 0.02: the three: 0.36 to 0.50 | every standing thing (19), no outline over the point: none
z 0.04: the three: 0.36 to 0.50 | every standing thing (19), no outline over the point: none
z 0.06: the three: 0.36 to 0.50 | every standing thing (19), no outline over the point: none
z 0.08: the three: 0.36 to 0.50 | every standing thing (19), no outline over the point: none
z 0.10: the three: 0.04, 0.34 to 0.50 | every standing thing (19), no outline over the point: 0.04
z 0.12: the three: 0.04, 0.34 to 0.50 | every standing thing (19), no outline over the point: 0.04
z 0.14: the three: 0.02 to 0.04, 0.34 to 0.48 | every standing thing (19), no outline over the point: 0.02 to 0.04
z 0.16: the three: 0.00 to 0.06, 0.34 to 0.48 | every standing thing (19), no outline over the point: 0.00 to 0.06
z 0.18: the three: 0.00 to 0.06 | every standing thing (19), no outline over the point: 0.00 to 0.06
z 0.20: the three: -0.02 to 0.06 | every standing thing (19), no outline over the point: -0.02 to 0.06
z 0.22: the three: -0.02 to 0.08 | every standing thing (19), no outline over the point: -0.02 to 0.08
z 0.24: the three: -0.18, -0.04 to 0.08 | every standing thing (19), no outline over the point: -0.04 to 0.08
z 0.26: the three: -0.20 to 0.10 | every standing thing (19), no outline over the point: -0.20 to 0.10
z 0.28: the three: -0.22 to 0.12 | every standing thing (19), no outline over the point: -0.22 to -0.20, -0.14 to 0.12
z 0.30: the three: -0.26 to 0.26 | every standing thing (19), no outline over the point: -0.26 to -0.20, -0.14 to 0.20
z 0.32: the three: -0.30 to 0.26 | every standing thing (19), no outline over the point: -0.30 to 0.18
z 0.34: the three: -0.38 to 0.28 | every standing thing (19), no outline over the point: -0.38 to 0.20, 0.28
z 0.36: the three: -0.36 to 0.30 | every standing thing (19), no outline over the point: -0.36 to 0.20, 0.28 to 0.30
z 0.38: the three: -0.34 to 0.32 | every standing thing (19), no outline over the point: -0.34 to 0.32
z 0.40: the three: -0.32 to 0.32 | every standing thing (19), no outline over the point: -0.32 to 0.32
z 0.42: the three: -0.30 to 0.30 | every standing thing (19), no outline over the point: -0.30 to 0.30
z 0.44: the three: -0.26 to 0.26 | every standing thing (19), no outline over the point: -0.26 to 0.26
z 0.46: the three: -0.22 to 0.22 | every standing thing (19), no outline over the point: -0.22 to 0.22
z 0.48: the three: -0.18 to 0.18 | every standing thing (19), no outline over the point: -0.18 to 0.18
z 0.50: the three: -0.12 to 0.12 | every standing thing (19), no outline over the point: -0.12 to 0.12

RIGHT HAND, the dice kind, NOT CLEAR of the three at 469 points: the nearest thing there: {'roll#3': 11, 'ashtray#1': 172, 'die#1': 5, 'glass.You': 161, 'whiskey_bottle#1': 34, 'roll#1': 86}
LEFT HAND, the dice kind, NOT CLEAR of the three at 248 points: the nearest thing there: {'ashtray#1': 50, 'roll#1': 112, 'glass.You': 73, 'whiskey_bottle#1': 13}
THE WRIST from the shoulder over the grid, the dice kind: 403.7 to 1079.2 mm; points with the wrist over 931 mm (the most at the 41 places): right 75, left 75
```

## (4) The shop's 41 places, each hand: BY SUM ON BALLS, not a cloth read

Beside it, by cloth (MEASURED 4:26 to 4:48 PM, `PLACES_READ.md`): at the 20 of these places read for the right
hand the cloth was inside a thing at 20 of 20; the sum's word there is NOT CLEAR at 20 of 20.

| thing | place | x, z (m); turn | hand | the wrist from the shoulder, mm | within 560 mm | CLEAR by 14 mm of glass.You, the ashtray and his roll (BY SUM ON BALLS, not a cloth read) | the least way, mm: glass.You / the ashtray / his roll | the two standing dice | the least way to a die, mm | every standing thing (19) | the least way, mm, and to what |
|---|---|---|---|---|---|---|---|---|---|---|---|
| bottle_rocket | 1 | 0.18, 0.15; 90 | right | 702.5 | no | NOT CLEAR | -48.9 / +267.9 / +315.9 | CLEAR | +112.1 | NOT CLEAR | -48.9 glass.You |
| bottle_rocket | 1 | 0.18, 0.15; 90 | left | 788.2 | no | CLEAR | +79.2 / +132.3 / +127.3 | CLEAR | +51.4 | CLEAR | +51.4 die#1 |
| bottle_rocket | 2 | 0.2, 0.14; 105 | right | 711.7 | no | NOT CLEAR | -48.9 / +281.8 / +332.9 | CLEAR | +114.4 | NOT CLEAR | -48.9 glass.You |
| bottle_rocket | 2 | 0.2, 0.14; 105 | left | 805.4 | no | CLEAR | +72.2 / +126.8 / +116.2 | CLEAR | +42.3 | CLEAR | +42.3 die#1 |
| bottle_rocket | 3 | 0.17, 0.15; 90 | right | 702.8 | no | NOT CLEAR | -48.9 / +259.8 / +307.6 | CLEAR | +107.6 | NOT CLEAR | -48.9 glass.You |
| bottle_rocket | 3 | 0.17, 0.15; 90 | left | 783.9 | no | CLEAR | +85.8 / +127.0 / +126.1 | CLEAR | +52.6 | CLEAR | +52.6 die#1 |
| bottle_rocket | 4 | 0.17, 0.13; 90 | right | 721.6 | no | NOT CLEAR | -48.9 / +254.9 / +308.6 | CLEAR | +91.5 | NOT CLEAR | -48.9 glass.You |
| bottle_rocket | 4 | 0.17, 0.13; 90 | left | 801.1 | no | CLEAR | +94.0 / +120.4 / +119.0 | CLEAR | +36.2 | CLEAR | +36.2 die#1 |
| dice | 1 | 0.18, 0.09; 120 | right | 752.1 | no | NOT CLEAR | -53.0 / +262.2 / +322.6 | CLEAR | +76.0 | NOT CLEAR | -53.0 glass.You |
| dice | 1 | 0.18, 0.09; 120 | left | 835.8 | no | CLEAR | +97.5 / +103.0 / +100.0 | NOT CLEAR | +7.7 | NOT CLEAR | +7.7 die#1 |
| dice | 2 | 0.17, 0.09; 90 | right | 751.0 | no | NOT CLEAR | -53.0 / +249.0 / +309.8 | CLEAR | +67.7 | NOT CLEAR | -53.0 glass.You |
| dice | 2 | 0.17, 0.09; 90 | left | 827.8 | no | CLEAR | +104.1 / +102.9 / +103.9 | NOT CLEAR | +9.7 | NOT CLEAR | +9.7 die#1 |
| dice | 3 | -0.17, 0.05; 90 | right | 862.7 | no | NOT CLEAR | +135.0 / -21.5 / +60.7 | CLEAR | +107.6 | NOT CLEAR | -21.5 ashtray#1 |
| dice | 3 | -0.17, 0.05; 90 | left | 788.8 | no | NOT CLEAR | +368.5 / -21.2 / -25.6 | CLEAR | +245.7 | NOT CLEAR | -25.6 roll#1 |
| dice | 4 | 0.25, 0.1; 30 | right | 747.6 | no | NOT CLEAR | -47.9 / +307.8 / +364.8 | CLEAR | +114.5 | NOT CLEAR | -47.9 glass.You |
| dice | 4 | 0.25, 0.1; 30 | left | 854.6 | no | CLEAR | +75.2 / +91.7 / +91.0 | NOT CLEAR | +13.3 | NOT CLEAR | +13.3 die#2 |
| dice | 5 | 0.17, 0.01; 90 | right | 826.8 | no | NOT CLEAR | -54.1 / +246.4 / +313.8 | CLEAR | +32.5 | NOT CLEAR | -54.1 glass.You |
| dice | 5 | 0.17, 0.01; 90 | left | 897.9 | no | CLEAR | +137.6 / +65.1 / +81.4 | NOT CLEAR | -6.5 | NOT CLEAR | -6.5 die#1 |
| dice | 6 | -0.17, -0.01; 0 | right | 930.8 | no | NOT CLEAR | +144.5 / -13.9 / +88.3 | CLEAR | +71.0 | NOT CLEAR | -13.9 ashtray#1 |
| dice | 6 | -0.17, -0.01; 0 | left | 857.1 | no | NOT CLEAR | +381.6 / -21.5 / -16.2 | CLEAR | +255.2 | NOT CLEAR | -21.5 ashtray#1 |
| dice | 7 | -0.22, 0.1; 75 | right | 842.3 | no | NOT CLEAR | +139.8 / -21.9 / +14.6 | CLEAR | +136.9 | NOT CLEAR | -21.9 ashtray#1 |
| dice | 7 | -0.22, 0.1; 75 | left | 741.7 | no | NOT CLEAR | +407.6 / +8.3 / +8.2 | CLEAR | +298.9 | NOT CLEAR | +8.2 roll#1 |
| dice | 8 | 0.22, 0.08; 30 | right | 765.6 | no | NOT CLEAR | -53.0 / +280.5 / +342.2 | CLEAR | +83.1 | NOT CLEAR | -53.0 glass.You |
| dice | 8 | 0.22, 0.08; 30 | left | 858.1 | no | CLEAR | +95.9 / +93.2 / +90.6 | NOT CLEAR | +3.6 | NOT CLEAR | +3.6 die#1 |
| dice | 9 | 0.19, 0.04; 90 | right | 797.8 | no | NOT CLEAR | -53.2 / +262.3 / +328.5 | CLEAR | +54.0 | NOT CLEAR | -53.2 glass.You |
| dice | 9 | 0.19, 0.04; 90 | left | 879.3 | no | CLEAR | +122.4 / +77.9 / +84.9 | NOT CLEAR | -6.9 | NOT CLEAR | -6.9 die#1 |
| dice | 10 | 0.19, -0.01; 90 | right | 845.5 | no | NOT CLEAR | -54.1 / +263.4 / +329.5 | CLEAR | +48.3 | NOT CLEAR | -54.1 glass.You |
| dice | 10 | 0.19, -0.01; 90 | left | 923.2 | no | CLEAR | +144.3 / +50.8 / +83.9 | NOT CLEAR | -6.7 | NOT CLEAR | -6.7 die#1 |
| dice | 11 | 0.29, 0.09; 105 | right | 755.9 | no | NOT CLEAR | -15.8 / +351.9 / +405.6 | CLEAR | +151.0 | NOT CLEAR | -46.4 whiskey_bottle#1 |
| dice | 11 | 0.29, 0.09; 105 | left | 884.1 | no | CLEAR | +74.4 / +47.5 / +93.8 | NOT CLEAR | +8.4 | NOT CLEAR | +8.4 die#2 |
| dice | 12 | 0.14, 0.08; 90 | right | 762.0 | no | NOT CLEAR | -53.0 / +222.4 / +286.5 | CLEAR | +44.8 | NOT CLEAR | -53.0 glass.You |
| dice | 12 | 0.14, 0.08; 90 | left | 825.0 | no | CLEAR | +127.7 / +85.5 / +89.6 | NOT CLEAR | +10.8 | NOT CLEAR | +10.8 die#1 |
| dice | 13 | 0.14, 0.03; 90 | right | 809.3 | no | NOT CLEAR | -53.2 / +219.9 / +291.9 | CLEAR | +15.8 | NOT CLEAR | -53.2 glass.You |
| dice | 13 | 0.14, 0.03; 90 | left | 869.2 | no | CLEAR | +142.8 / +65.0 / +77.0 | NOT CLEAR | -3.4 | NOT CLEAR | -3.4 die#1 |
| darts | 1 | 0.22, 0.15; 0 | right | 705.4 | no | NOT CLEAR | -48.9 / +283.4 / +332.4 | CLEAR | +119.7 | NOT CLEAR | -48.9 glass.You |
| darts | 1 | 0.22, 0.15; 0 | left | 799.7 | no | CLEAR | +67.2 / +131.4 / +121.1 | CLEAR | +46.3 | CLEAR | +46.3 die#1 |
| darts | 2 | 0.19, 0.14; 0 | right | 715.3 | no | NOT CLEAR | -48.9 / +256.4 / +307.8 | CLEAR | +96.8 | NOT CLEAR | -48.9 glass.You |
| darts | 2 | 0.19, 0.14; 0 | left | 795.2 | no | CLEAR | +89.8 / +122.3 / +122.4 | CLEAR | +40.1 | CLEAR | +40.1 die#1 |
| darts | 3 | 0.25, 0.15; 165 | right | 703.6 | no | NOT CLEAR | -34.4 / +340.9 / +389.0 | CLEAR | +163.6 | NOT CLEAR | -34.4 glass.You |
| darts | 3 | 0.25, 0.15; 165 | left | 828.6 | no | CLEAR | +32.0 / +103.3 / +96.9 | CLEAR | +51.5 | CLEAR | +32.0 glass.You |
| darts | 4 | 0.24, 0.15; 0 | right | 705.6 | no | NOT CLEAR | -48.9 / +299.7 / +349.0 | CLEAR | +130.6 | NOT CLEAR | -48.9 glass.You |
| darts | 4 | 0.24, 0.15; 0 | left | 808.8 | no | CLEAR | +56.1 / +130.3 / +113.9 | CLEAR | +47.5 | CLEAR | +47.5 die#1 |
| darts | 5 | 0.17, 0.05; 0 | right | 801.1 | no | NOT CLEAR | -53.2 / +228.3 / +299.4 | CLEAR | +25.1 | NOT CLEAR | -53.2 glass.You |
| darts | 5 | 0.17, 0.05; 0 | left | 865.8 | no | CLEAR | +134.0 / +74.0 / +84.7 | NOT CLEAR | -6.7 | NOT CLEAR | -6.7 die#1 |
| darts | 6 | 0.16, 0.05; 0 | right | 801.7 | no | NOT CLEAR | -53.2 / +219.8 / +291.8 | CLEAR | +18.8 | NOT CLEAR | -53.2 glass.You |
| darts | 6 | 0.16, 0.05; 0 | left | 862.2 | no | CLEAR | +141.4 / +67.6 / +78.2 | NOT CLEAR | -3.8 | NOT CLEAR | -3.8 die#1 |
| darts | 7 | 0.16, 0.06; 165 | right | 785.6 | no | NOT CLEAR | -53.2 / +253.5 / +320.4 | CLEAR | +51.6 | NOT CLEAR | -53.2 glass.You |
| darts | 7 | 0.16, 0.06; 165 | left | 863.6 | no | CLEAR | +118.6 / +86.0 / +88.5 | NOT CLEAR | -7.4 | NOT CLEAR | -7.4 die#1 |
| darts | 8 | -0.18, 0.04; 0 | right | 893.8 | no | NOT CLEAR | +138.4 / -22.7 / +63.3 | CLEAR | +96.0 | NOT CLEAR | -22.7 ashtray#1 |
| darts | 8 | -0.18, 0.04; 0 | left | 809.2 | no | NOT CLEAR | +390.9 / -18.2 / -8.0 | CLEAR | +269.3 | NOT CLEAR | -18.2 ashtray#1 |
| darts | 12 | 0.22, 0.14; 120 | right | 699.1 | no | NOT CLEAR | -48.9 / +309.6 / +357.1 | CLEAR | +141.6 | NOT CLEAR | -48.9 glass.You |
| darts | 12 | 0.22, 0.14; 120 | left | 807.5 | no | CLEAR | +46.9 / +132.7 / +113.8 | CLEAR | +54.5 | CLEAR | +46.9 glass.You |
| quarters | 1 | 0.25, 0.12; 0 | right | 734.7 | no | NOT CLEAR | -46.7 / +318.4 / +372.7 | CLEAR | +129.7 | NOT CLEAR | -46.7 glass.You |
| quarters | 1 | 0.25, 0.12; 0 | left | 847.6 | no | CLEAR | +63.6 / +94.5 / +92.5 | CLEAR | +23.9 | CLEAR | +23.9 die#2 |
| quarters | 2 | 0.18, 0.1; 0 | right | 752.3 | no | NOT CLEAR | -53.0 / +257.2 / +317.8 | CLEAR | +72.4 | NOT CLEAR | -53.0 glass.You |
| quarters | 2 | 0.18, 0.1; 0 | left | 833.4 | no | CLEAR | +100.4 / +102.6 / +101.1 | NOT CLEAR | +8.1 | NOT CLEAR | +8.1 die#1 |
| quarters | 3 | 0.26, 0.12; 0 | right | 735.4 | no | NOT CLEAR | -39.3 / +326.7 / +380.6 | CLEAR | +136.5 | NOT CLEAR | -39.3 glass.You |
| quarters | 3 | 0.26, 0.12; 0 | left | 852.4 | no | CLEAR | +61.0 / +86.7 / +90.5 | CLEAR | +24.0 | CLEAR | +24.0 die#2 |
| quarters | 4 | 0.26, 0.11; 0 | right | 744.7 | no | NOT CLEAR | -39.0 / +325.3 / +380.8 | CLEAR | +131.1 | NOT CLEAR | -39.0 glass.You |
| quarters | 4 | 0.26, 0.11; 0 | left | 860.6 | no | CLEAR | +68.3 / +80.1 / +88.8 | CLEAR | +17.0 | CLEAR | +17.0 die#2 |
| quarters | 5 | 0.26, 0.1; 0 | right | 754.2 | no | NOT CLEAR | -38.1 / +324.1 / +381.2 | CLEAR | +126.1 | NOT CLEAR | -38.1 glass.You |
| quarters | 5 | 0.26, 0.1; 0 | left | 868.9 | no | CLEAR | +75.0 / +73.7 / +87.8 | NOT CLEAR | +10.6 | NOT CLEAR | +10.6 die#2 |
| quarters | 6 | 0.17, 0.09; 0 | right | 762.0 | no | NOT CLEAR | -53.0 / +247.6 / +310.5 | CLEAR | +59.9 | NOT CLEAR | -53.0 glass.You |
| quarters | 6 | 0.17, 0.09; 0 | left | 838.0 | no | CLEAR | +109.4 / +96.7 / +98.6 | NOT CLEAR | +2.6 | NOT CLEAR | +2.6 die#1 |
| quarters | 7 | -0.18, 0.07; 0 | right | 859.4 | no | NOT CLEAR | +135.9 / -20.7 / +53.5 | CLEAR | +113.6 | NOT CLEAR | -20.7 ashtray#1 |
| quarters | 7 | -0.18, 0.07; 0 | left | 780.6 | no | NOT CLEAR | +375.6 / -20.3 / -19.3 | CLEAR | +255.3 | NOT CLEAR | -20.3 ashtray#1 |
| quarters | 8 | 0.17, 0.01; 0 | right | 838.0 | no | NOT CLEAR | -54.1 / +247.1 / +314.4 | CLEAR | +32.8 | NOT CLEAR | -54.1 glass.You |
| quarters | 8 | 0.17, 0.01; 0 | left | 908.3 | no | CLEAR | +142.7 / +60.3 / +81.2 | NOT CLEAR | -5.7 | NOT CLEAR | -5.7 die#1 |
| quarters | 13 | 0.19, 0.11; 0 | right | 742.7 | no | NOT CLEAR | -53.0 / +267.0 / +325.4 | CLEAR | +85.1 | NOT CLEAR | -53.0 glass.You |
| quarters | 13 | 0.19, 0.11; 0 | left | 829.0 | no | CLEAR | +91.4 / +108.4 / +103.4 | CLEAR | +14.9 | CLEAR | +14.9 die#1 |
| quarters | 17 | -0.17, 0.07; 0 | right | 855.4 | no | NOT CLEAR | +135.6 / -20.7 / +57.0 | CLEAR | +111.6 | NOT CLEAR | -20.7 ashtray#1 |
| quarters | 17 | -0.17, 0.07; 0 | left | 780.9 | no | NOT CLEAR | +368.5 / -20.4 / -26.2 | CLEAR | +246.9 | NOT CLEAR | -26.2 roll#1 |
| flare | 1 | 0.25, 0.16; 90 | right | 694.9 | no | NOT CLEAR | -48.9 / +327.0 / +373.7 | CLEAR | +156.7 | NOT CLEAR | -48.9 glass.You |
| flare | 1 | 0.25, 0.16; 90 | left | 812.7 | no | CLEAR | +35.8 / +125.5 / +107.2 | CLEAR | +59.9 | CLEAR | +35.8 glass.You |
| flare | 2 | 0.2, 0.16; 105 | right | 693.3 | no | NOT CLEAR | -48.9 / +286.7 / +332.4 | CLEAR | +129.5 | NOT CLEAR | -48.9 glass.You |
| flare | 2 | 0.2, 0.16; 105 | left | 788.9 | no | CLEAR | +62.6 / +138.9 / +127.5 | CLEAR | +58.1 | CLEAR | +58.1 die#1 |
| flare | 3 | 0.18, 0.15; 90 | right | 702.9 | no | NOT CLEAR | -48.9 / +267.8 / +315.9 | CLEAR | +111.8 | NOT CLEAR | -48.9 glass.You |
| flare | 3 | 0.18, 0.15; 90 | left | 788.5 | no | CLEAR | +79.2 / +132.1 / +127.2 | CLEAR | +50.8 | CLEAR | +50.8 die#1 |
| flare | 4 | 0.17, 0.07; 90 | right | 778.8 | no | NOT CLEAR | -53.2 / +246.6 / +312.6 | CLEAR | +51.0 | NOT CLEAR | -53.2 glass.You |
| flare | 4 | 0.17, 0.07; 90 | left | 853.5 | no | CLEAR | +119.5 / +88.4 / +91.6 | NOT CLEAR | +0.7 | NOT CLEAR | +0.7 die#1 |
| flare | 5 | 0.17, 0.15; 90 | right | 703.2 | no | NOT CLEAR | -48.9 / +259.6 / +307.6 | CLEAR | +107.2 | NOT CLEAR | -48.9 glass.You |
| flare | 5 | 0.17, 0.15; 90 | left | 784.3 | no | CLEAR | +85.8 / +126.8 / +126.0 | CLEAR | +52.0 | CLEAR | +52.0 die#1 |

## Files

`CLEAR_MAP_FORECAST.md`; `sleeve_line/clear_map.py`, `clear_map_sums.txt`, `clear_map.csv`, `clear_map_maps.txt`,
`clear_map_41.md`, `both_rows.py`, `both_rows.txt`, `shop41.py`, `fc.py`, `v20.py`.
