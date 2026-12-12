# The cloth read at six points of the map (B6638 (3)), and the count for the shop (B6638 (4))

Written 5:59 PM MT, Dec 11, by the hands' builder. The forecast and the tool's copy were pushed before each
run (scratch 910a5bf0, then the addendum d0dd4c5a, `POINTS_READ_FORECAST.md`). Tree ad2d9f1e, 0 changed. No src
line; no place moved or named in any file of the game; nothing to the shop or the table. A read on scratch
calls no bar MET or NOT MET.

## Misses first

1. A FAULT OF MY OWN COPY MADE THE FIRST RUN VOID. The copy gave each point `room: 0`; `firstClear` begins its
   gap at the place's room (landing.ts 1039) and so passed every point over at once: 120 of 120 counted out,
   nothing read (print kept: `pointscloth.ad2d9f1e.room0.txt`). I had written by file that the room is not
   used; that was wrong, read from the comment and not from the lines. Found by file after the run, named in
   an addendum pushed before a second run with one value changed (room 1 m). Two runs where one was ordered.
2. THE CLOTH WAS READ AT ONE POINT OF SIX. Second run (MEASURED: exit 0, error stream 0 bytes, 62 s, 120
   starts, 3,086 poses): point 4 read at both hands, 20 starts; points 1, 2, 3, 5 and 6 counted out, 100
   starts: the game tried 2 places on the tick of the buy and laid the die at the list's place 1.
3. Q1 FELL: I forecast 120 of 120 counted out; found 100. Point 4 was laid and read.
4. WHY the game passed five points over is NOT ON THE PRINT. By file it is one of two: a thing on the table
   within 2 mm of what the die sweeps from its come-down to its rest, or an arc over 0.45 m (landing.ts 1041
   to 1051). By file the player's five cards lie under or within 0.3 mm of the die taken at those five points
   and 17.5 mm from it at point 4 (`cards_over.py`). That the cards are the cause is STATED by me, not measured.
5. WHAT THE ONE POINT'S READ DOES NOT GIVE: the wrist's distance from the shoulder is not on the print, so that
   the wrist was within 560 mm at the grasp is by sum (450.2 mm), not measured. The least way in mm is printed
   for glass.You and the bottle alone; for the ashtray, his roll and the dice the print gives "inside: none"
   and no mm.
6. With room 1 m the game measured the things on the table and the arc alone for these points. The felt's
   edge, the fixed places and the hands at rest were NOT measured, as a list place's own room would carry them
   (`roomAt`, landing.ts 1061 on). Point 4 is not shown to be a place the list's maker would keep.
7. The map of 5:36 PM left this out: its sum reads standing things only, and the 108 points it calls CLEAR and
   within 560 mm for both hands lie on and about the player's five cards (a card's outline over 59 of them).
8. One seed is one seed; ten seeds at one point for each hand; `night.later`; scripted hands alone.

## The forecast against the read

First run: P1 "met" for a cause of my own making (miss 1); it says nothing. Second run: Q1 FELL (100, not 120).
Q2 MET on the 20 starts read: the cloth inside no standing thing in 20 of 20; 14 mm or more from glass.You and
from the bottle on every tick read in 20 of 20; held in 20 of 20; the die 0.00 mm from the point in 20 of 20.
Q3 MET: K1 planted on 40 ticks, found on 40; K2 parts on 0 thing-ticks; K3 laid in 20 of 20 read.

## Point 4, [0.00, 0.48] m, the dice kind (MEASURED BY CLOTH, 20 starts; `read_points.py`)

| hand | starts read | held | hold tick | the cloth inside a standing thing | least way to glass.You, mm | least way to the bottle, mm | 14 mm or more on every tick read | a standing thing moved |
|---|---|---|---|---|---|---|---|---|
| right | 10 | 10 | 28 to 39 | nothing, 10 of 10 | 154.54 to 154.54 | 300.31 to 300.31 | 10 of 10 | none |
| left | 10 | 10 | 28 to 39 | nothing, 10 of 10 | 312.70 to 315.13 | 460.06 to 462.53 | 10 of 10 | none |

The right hand's least way to glass.You is at tick 1 in 10 of 10 starts (by grep of the print), before the reach:
through the take the cloth is no nearer the glass than at its start. Beside it BY SUM at the grasp alone: the
balls' least way to a standing thing 180.1 mm (right, glass.You) and 205.8 mm (left, his roll). The two are not
one measure (a whole take by cloth against the grasp by balls).

## The six points, second run (MEASURED by print)

| point | x, z (m) | hand | starts | read | counted out | places the game tried | the cloth inside a standing thing |
|---|---|---|---|---|---|---|---|
| 1 | -0.18, 0.46 | right | 10 | 0 | 10 | 2 | NOT READ |
| 1 | -0.18, 0.46 | left | 10 | 0 | 10 | 2 | NOT READ |
| 2 | -0.16, 0.44 | right | 10 | 0 | 10 | 2 | NOT READ |
| 2 | -0.16, 0.44 | left | 10 | 0 | 10 | 2 | NOT READ |
| 3 | 0.00, 0.40 | right | 10 | 0 | 10 | 2 | NOT READ |
| 3 | 0.00, 0.40 | left | 10 | 0 | 10 | 2 | NOT READ |
| 4 | 0.00, 0.48 | right | 10 | 10 | 0 | 1 | nothing, 10 of 10 |
| 4 | 0.00, 0.48 | left | 10 | 10 | 0 | 1 | nothing, 10 of 10 |
| 5 | 0.16, 0.44 | right | 10 | 0 | 10 | 2 | NOT READ |
| 5 | 0.16, 0.44 | left | 10 | 0 | 10 | 2 | NOT READ |
| 6 | 0.18, 0.46 | right | 10 | 0 | 10 | 2 | NOT READ |
| 6 | 0.18, 0.46 | left | 10 | 0 | 10 | 2 | NOT READ |

## (4) By sum only, for the shop (BY SUM ON BALLS, not a cloth read; `within_both.py`, from `clear_map.csv`)

Points of the map within 560 mm for BOTH hands and CLEAR for both hands of every standing thing (19), with no
standing thing's outline over the point:

```
bottle_rocket: within 560 mm for BOTH hands 113 points; of them CLEAR of the three for both 113; CLEAR of every standing thing (19) for both with no outline over the point 113: x -0.20 to 0.20 m, z 0.34 to 0.50 m. Within 560 mm for ONE hand or both 283; of them CLEAR of every standing thing for both hands (past or within), no outline, 260: x -0.38 to 0.32, z 0.32 to 0.50
dice: within 560 mm for BOTH hands 108 points; of them CLEAR of the three for both 108; CLEAR of every standing thing (19) for both with no outline over the point 108: x -0.18 to 0.18 m, z 0.36 to 0.50 m. Within 560 mm for ONE hand or both 278; of them CLEAR of every standing thing for both hands (past or within), no outline, 257: x -0.38 to 0.32, z 0.32 to 0.50
darts: within 560 mm for BOTH hands 108 points; of them CLEAR of the three for both 108; CLEAR of every standing thing (19) for both with no outline over the point 108: x -0.18 to 0.18 m, z 0.36 to 0.50 m. Within 560 mm for ONE hand or both 278; of them CLEAR of every standing thing for both hands (past or within), no outline, 257: x -0.38 to 0.32, z 0.32 to 0.50
quarters: within 560 mm for BOTH hands 108 points; of them CLEAR of the three for both 108; CLEAR of every standing thing (19) for both with no outline over the point 108: x -0.18 to 0.18 m, z 0.36 to 0.50 m. Within 560 mm for ONE hand or both 278; of them CLEAR of every standing thing for both hands (past or within), no outline, 257: x -0.38 to 0.32, z 0.32 to 0.50
flare: within 560 mm for BOTH hands 113 points; of them CLEAR of the three for both 113; CLEAR of every standing thing (19) for both with no outline over the point 113: x -0.20 to 0.20 m, z 0.34 to 0.50 m. Within 560 mm for ONE hand or both 283; of them CLEAR of every standing thing for both hands (past or within), no outline, 260: x -0.38 to 0.32, z 0.32 to 0.50
the five kinds' sets of points are one set: False ; in all five: 108
ROWS, the dice kind, within 560 mm for both hands, CLEAR of every standing thing for both, no outline:
z 0.36: x -0.04 to 0.04 (5)
z 0.38: x -0.08 to 0.08 (9)
z 0.40: x -0.10 to 0.10 (11)
z 0.42: x -0.14 to 0.14 (15)
z 0.44: x -0.16 to 0.16 (17)
z 0.46: x -0.18 to 0.18 (19)
z 0.48: x -0.18 to 0.18 (19)
z 0.50: x -0.12 to 0.12 (13)
```

Beside it BY FILE (`cards_over.py`; flat things are not in the sum):

```
the set: 108 points; the cards' span x -0.1797 to 0.1797 m, z 0.3735 to 0.4625 m; a card's outline over the point at 59; the house card's at 0; not under a card: 32 on the player's side of the cards (z over 0.4625), 5 on the far side, 12 in the gaps between cards or beside them
point 1 [-0.18, 0.46]: in the set True; the die taken's middle under a card False; the order's other die at [-0.156, 0.46] under a card True; the least way from the taken die's middle to a card's outline 0.3 mm
point 2 [-0.16, 0.44]: in the set True; the die taken's middle under a card True; the order's other die at [-0.136, 0.44] under a card True; the least way from the taken die's middle to a card's outline 0.0 mm
point 3 [0.00, 0.40]: in the set True; the die taken's middle under a card True; the order's other die at [0.024, 0.40] under a card True; the least way from the taken die's middle to a card's outline 0.0 mm
point 4 [0.00, 0.48]: in the set True; the die taken's middle under a card False; the order's other die at [0.024, 0.48] under a card False; the least way from the taken die's middle to a card's outline 17.5 mm
point 5 [0.16, 0.44]: in the set True; the die taken's middle under a card True; the order's other die at [0.184, 0.44] under a card False; the least way from the taken die's middle to a card's outline 0.0 mm
point 6 [0.18, 0.46]: in the set True; the die taken's middle under a card False; the order's other die at [0.204, 0.46] under a card False; the least way from the taken die's middle to a card's outline 0.3 mm
```

## Files

`POINTS_READ_FORECAST.md`; `sleeve_line/pointscloth.print.mts` (the copy), `points.json`, `patch_points.py`,
`pointscloth.ad2d9f1e.txt` (the second run's print), `pointscloth.ad2d9f1e.room0.txt` and
`pointscloth.room0.print.mts` (the void first run), `read_points.py`, `read_points.txt`, `within_both.py`, `within_both.txt`, `cards_over.py`, `cards_over.txt`.
