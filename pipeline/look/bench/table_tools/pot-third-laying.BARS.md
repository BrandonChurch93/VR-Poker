# The pot's third laying: its bars, as words, before the trial

Written by the table's second builder (/root/table_builder_twentyone) on Dec 9, 2026, before any code of the
trial and before any row is written or touched. The lead's B5208 (6) allows ONE trial of a third laying of the
pot; this file is its bars. No bar here is mine: the six are the lead's, in his words, written from the
readers' numbers on picture T. The readings under each bar are mine and are how the rows will measure it.

Nothing in this commit changes the game: it is this one file.

## The bars (the lead's words, B5208 (6))

"at the pot's fullest in whole nights of seeds 2 and 1987, at most two deep, no piece over 0.35 out of sight,
turns mixed with the widest between 60 and 90 degrees, the box 1.6 to 2.1 broad, 0 pairs of stacks in one
another by the road that reads 23 to 27 on the line, no stack at rest lifted in a tick"

"No roll is built in this pass."

T's numbers they are written from (STATED by the lead in B5208, from the two readers): four oblong pieces
turned by up to 74.1 to 75.7 degrees, at most two deep, shares out of sight about 0.20 to 0.31 on two pieces
and 0 on two, the box 1.87 broad over one long edge, three round pieces with red centres that no cut holds.

## How each bar is read (mine)

Where: night.first played to its end by the made-up player, the sound's list read first as the page reads it,
on seeds 2 and 1987. The pot's fullest in a night: the hand with the most pieces in the pot, at the last tick
on which that many lie in the pot and all of them are at rest. Seen from straight above.

1. At most two deep. Over no point of the felt lie more than two pieces (a grid of 2 mm over the heap's box),
   and the highest underside is not more than one thickness (6 mm) above the lowest.
2. No piece over 0.35 out of sight. For each piece, the share of its own outline (a grid of 2 mm in its own
   frame) that lies under a piece whose middle is higher by over 0.05 mm. The largest share is at most 0.35.
3. Turns mixed with the widest between 60 and 90 degrees. The widest angle between the long edges of two
   pieces, taken from 0 to 90 degrees, is 60 or more.
4. The box 1.6 to 2.1 broad. The box about all the outlines along the room's x and z; its broader side over
   one long edge of a stack (134 mm) is 1.6 to 2.1, which is 214.4 to 281.4 mm.
5. 0 pairs of stacks in one another. The road of row (6) of tests/table.potlay (the first builder's c73fa9d3):
   two outlines over one another in plan by more than 0.05 mm and in height by more than 0.05 mm.
6. No stack at rest lifted in a tick. The road of row (4) of the same file, over the whole night: a pot stack
   at rest does not change its place from one tick to the next.

## What the line reads against them (MEASURED by me, not checked by the first builder)

On ab14c7dc with 0 changes, by an untracked probe taken out again
(`NO_COLOR=1 npx vitest run --project unit tests/zz_potthird.test.ts`, 12:21:06 to 12:21:58 PM MT, exit 0).
Headset: UNKNOWN.

| | seed 2 | seed 1987 |
|---|---|---|
| the night's fullest | hand 2, tick 15661, 34 stacks | hand 11, tick 62750, 36 stacks |
| 1 deep | 12 by height, 15 over one point | 12 by height, 16 over one point |
| 2 out of sight | 1.000 at most, 27 pieces over 0.35 | 1.000 at most, 32 pieces over 0.35 |
| 3 widest turn | 89.7 degrees | 89.7 degrees |
| 4 box, x by z | 2.44 by 2.08 | 2.44 by 2.08 |
| 5 pairs in one another | 27 | 26 |
| 6 lifted at rest | 21 times | 64 times |

Bar 3 is met by the line as it lies; the other five are not.

## What is known before the trial, said plainly

Bars 1, 2 and 4 cannot hold together at the night's fullest for any laying of stacks alone. A stack seen from
above is 84.42 cm2. If no piece is over 0.35 out of sight, N pieces show at least 0.65 x N x 84.42 cm2, all of
it inside a box that is at most 281.4 mm square, 791.9 cm2: N is at most 14. Two deep with the upper pieces
lying on the lower brings that to about 10 to 12, fewer with mixed turns (a sum, not a made heap). The nights'
fullest pots are 34 and 36 stacks, every piece a stack. With the box held, at least 20 of 34 pieces lie more
than 0.35 out of sight and the heap is 3.6 deep on the average.

So the trial is forecast NOT MET on bars 1 and 2 at the fullest of both nights, by arithmetic, before it is
built. The bars stand as the lead wrote them; none is moved, none is softened, and no row is added that would
read as a seventh bar.

## What the one trial is, unless the lead rules otherwise before it is built (my default)

- One list of places in src/scenes/table/money.ts, walked in order, with no search at the laying.
- Every place clear of the ranking card and the house card; every ante of the set table 6.0 mm or more from
  the ranking card's near edge; every middle inside the pot's disc (125 mm).
- Bars 3, 4, 5 and 6 held at every count of pieces, the night's fullest among them.
- Bars 1 and 2 held up to the most pieces that geometry allows, which the trial's print will name as a
  measured count; above it the heap goes deeper inside the same box, each piece laid on pieces at rest.
- At the night's fullest bars 1 and 2 are then printed red, by name, with their numbers, and go on the NOT MET
  list by those numbers. The trial is not offered.

## The rows it is forecast to turn

Named one by one in the print b5208.6.forecast.print.txt on stills/table_builder_twentyone: ten rows of
tests/table.serve.places, one or two of tests/table.potfree, up to two of tests/table.steady-alloc, two of
tests/table.layout unless the antes keep their distance from the ranking card, and one of
tests/hands.betpile-men, which is the hands' file. None is touched in this commit.
