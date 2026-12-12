# A cloth read at six points of the map (B6638 (3)): the points and the forecast, pushed before the read

Written 5:55 PM MT, Dec 11, by the hands' builder, before `sleeve_line/pointscloth.print.mts` has run. No src
line; no place moved or named in any file of the game; nothing to the shop or the table.

## Misses first, before anything runs

1. BY FILE, found while choosing: the strip the map calls CLEAR and within 560 mm for both hands (108 points,
   x -0.18 to 0.18 m, z 0.36 to 0.50 m) is where the player's five cards lie (layout.ts 192 to 194: middles
   at x -0.148 to 0.148, z 0.418; span x -0.180 to 0.180, z 0.3735 to 0.4625). Cards are flat and the sum
   leaves flat things out. `cards_over.py`: a card's outline is over the point at 59 of the 108; 32 lie on the
   player's side of the cards, 5 on the far side, 12 in the gaps between cards or beside them.
2. So the game may not lay a thing at these points at all. Its `firstClear` (landing.ts 1016) asks 2 mm between
   what the thing's outline sweeps from its come-down (70 mm short of the place) to its rest, and every thing
   on the table. If the cards lie as filed on the tick of the buy, the game tries the next place, and the tool
   then counts the start out and does not read it, by its standing rule. Whether the cards lie there on that
   tick in `night.later` is NOT READ by me.
3. The tool is a copy of the tool of today's read (`placescloth.print.mts`) with 13 lines changed: it holds the
   six points in its own memory after the list's 20 places and puts one first as it did a list place; the list
   is put back as it was. Typecheck alone: tsc 0 lines for the file, esbuild 0 errors. Its first run is its
   first test. The control of 4:23 PM was met by the tool it is copied from, not by this copy.
4. In the print a "place" numbered 21 to 26 is point 1 to 6 held in memory, not a place of the list.

## The six points (the dice kind, both hands, the ten seeds: 120 starts)

The thing taken lies at the point; the dice order's middle is 12 mm to +x of it, turn 0; the other die 24 mm
to +x. All six are in the set of 108 (within 560 mm and CLEAR of every standing thing for both hands, no
outline over the point).

| point | x, z (m) | where in the strip | by sum: the wrist, mm (right / left) | by sum: least way to a standing thing, mm (right / left) | by file: the cards |
|---|---|---|---|---|---|
| 1 | -0.18, 0.46 | left end | 550.8 / 429.8 | 192.4 / 198.8 (his roll) | the taken die 0.3 mm off a card's outline; the other die on a card |
| 2 | -0.16, 0.44 | left end | 553.2 / 447.3 | 185.5 / 180.1 (his roll) | both dice on a card |
| 3 | 0.00, 0.40 | middle | 512.9 / 512.9 | 142.6 (glass.You) / 150.4 (his roll) | both dice on a card |
| 4 | 0.00, 0.48 | middle | 450.2 / 450.2 | 180.1 (glass.You) / 205.8 (his roll) | 17.5 mm on the player's side of the cards; the come-down sweeps over them |
| 5 | 0.16, 0.44 | right end | 447.3 / 553.2 | 130.8 / 181.8 (glass.You) | the taken die on a card |
| 6 | 0.18, 0.46 | right end | 429.8 / 550.8 | 149.9 / 182.5 (glass.You) | the taken die 0.3 mm off a card's outline |

## The forecast

P1. COUNTED OUT: 120 of 120 starts (the game tries more than one place on the tick of the buy at every point),
    if the cards lie as filed. This is my forecast; I hold it less firmly for point 4 than for the others.
P2. For any start that IS read: the cloth inside no standing thing at or after the hold (0 starts); the least
    way to glass.You and to the bottle 14 mm or more on every tick read.
P3. For any start that is read: held, and the thing within 3 mm of the point.
P4. K1 found in every plant; K2 parts on 0 thing-ticks; K3 as counted.

A forecast that falls is said first in the mail. No bar is called MET or NOT MET on this read.

## Addendum, 5:57 PM MT, before the second run: a fault of my copy, found by file after its first run

THE FIRST RUN IS VOID (MEASURED: 120 starts, 120 counted out, the game tried 2 places at each; print kept as
`pointscloth.ad2d9f1e.room0.txt`, the copy as it ran as `pointscloth.room0.print.mts`). My copy gave each point
`room: 0`. `firstClear` begins its gap at the place's own room (landing.ts 1039, `let gap = place.room`) and
passes a place over when the gap is 2 mm or less: with room 0 every point is passed over at once, whatever lies
on the table. I had written that the room is not used; that was wrong, read from the function's comment and not
from its lines. So P1 was met for a cause of my own making and says nothing on the cards.

THE CHANGE, one value: each point has room 1 m in memory, so the game measures the things on the table and the
arc alone. The felt's edge, the fixed places and the hands at rest are then NOT measured for these points (a
list place carries them in its own room). Typecheck: tsc 0 lines for the file, esbuild 0 errors. Same six
points, same 120 starts.

THE FORECAST FOR THE SECOND RUN
Q1. COUNTED OUT 120 of 120, now by the things on the table (the player's cards by file), if the cards lie as
    filed on the tick of the buy. Whether they do is NOT READ; I hold this less firmly than a forecast by record.
Q2. For any start that IS read: P2 and P3 as above (the cloth inside no standing thing at or after the hold;
    the least way to glass.You and the bottle 14 mm or more; held; the thing within 3 mm of the point).
Q3. K1 found in every plant; K2 parts on 0 thing-ticks.
