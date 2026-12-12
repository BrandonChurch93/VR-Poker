# RESULT_W_b6837: W7 by file, W4 and W1 by sum, for the five px

Clock read 11:45 PM MT, after the three runs. No page run, nothing drawn. This paper names no cause, moves no bar and calls nothing MET.
The three tools and WORDS_W_b6837.md (the forecasts) were pushed at d6dc4a50a before any ran. Every number is from a print pushed as it
came: `out/w7.out`, `out/w4.out`, `out/w1.out` and their `_run.out`. Counts are the tools' own summary lines; where a line below lists px
by name it is read from the px's own lines, not counted by a tool.

## The runs

MEASURED: each one start, exit 0, limit 60 s. W7 4.32 s; W4 0.61 s; W1 0.41 s.

## (1) W7, by file: the px and its 8 neighbours

Stills: frame 46 from /dev/shm/mi/b6803/draw2; frame 20, c1, FOUND at /dev/shm/mi/b6777/drawc (plain sha 956c76b810ee62ef, part 5 sha
910bb71c0dc113c9). Rule: read_b6374.py's.

| forecast | came | |
|---|---|---|
| 3 s (band 1 to 8) | 4.32 s | HELD |
| the px passes the rule, 5 of 5 | 5 of 5 | HELD |
| no neighbour passes the rule, own still or any part's, 5 of 5 | 5 of 5 and 5 of 5 | HELD |
| no neighbour differs at all in the part's own still, 3 or more of 5 | 5 of 5 (in any part's still: 5 of 5) | HELD |
| the plain px's luma inside its neighbours' span, 4 or more of 5 | inside at (497, 527) only; OUTSIDE at the other four | FELL |

MEASURED: in the painted still each of the 40 neighbours is byte for byte the plain still's. So no green stands in a neighbour for a later
pass to carry: W7 is not met by these numbers at 5 of 5.

MEASURED, not forecast, and said because it bears on W6: in the PLAIN still (no paint) the px itself is unlike its 8 neighbours.

| px | part | plain px | its 8 neighbours' mean | px minus mean | painted minus plain |
|---|---|---|---|---|---|
| (504, 545) | lining | (103, 70, 57) | (124.5, 87.5, 72.1) | (-21.5, -17.5, -15.1) | (14, 94, 13) |
| (497, 527) | lining | (70, 41, 33) | (90.8, 56.1, 46.5) | (-20.8, -15.1, -13.5) | (15, 115, 12) |
| (502, 562) | lining | (113, 80, 67) | (132.8, 96.9, 82.5) | (-19.8, -16.9, -15.5) | (12, 87, 13) |
| (528, 556) | lower teeth | (177, 135, 104) | (129.5, 88.6, 73.8) | (47.5, 46.4, 30.2) | (-55, 30, -32) |
| (472, 535) | lining | (109, 73, 61) | (149.6, 106.6, 90.9) | (-40.6, -33.6, -29.9) | (13, 92, 12) |

STATED: the four lining px are darker than their neighbours and the lower teeth px is brighter, in the still drawn by the head's own
program alone. That is what one sample of the part in the head's own draw would look like; it is not a read of the samples.

## (2) W4, by sum: the skin's sides

| forecast | came | |
|---|---|---|
| 4 s (band 1 to 12) | 0.61 s | FELL (under the band) |
| the four places: nearest side shared by the same rows, 4 of 4 | 3 by the same rows; 1 by other rows at the same place, 0.0000 mm and 0.0000 px apart ((472, 535) d) | FELL |
| the mate is a skin face that faces the eye, 3 or more of 4 | 4 of 4 | HELD |
| a facing skin face holds the place 0.02 px past the side, 3 or more of 4 | 4 of 4 (0.17 mm before; 0.10, 0.09, 0.10 mm behind the first face) | HELD |
| all skin sides at the five px: a rim 0 | 0 of 65 | HELD |
| shared by other rows 0 | 11 of 65, each 0.0000 mm and 0.0000 px apart | FELL |

MEASURED: 65 skin sides within 1.707 px of the five centres: 54 shared by the same rows, 11 by other rows standing at the same place (to
the four figures printed), a rim 0. The lay holds no gap in the skin at the five px: W4 is not met by these numbers.
The tool's limit (STATED): the lay is 64-bit; whether the page's 32-bit sums put two rows of the same place at one place is NOT READ.

## (3) W1, by sum: corners moved to 1/16 and 1/256 px

| forecast | came | |
|---|---|---|
| 3 s (band 1 to 10) | 0.41 s | FELL (under the band) |
| corners as the lay holds them: a named triangle covers a sample place before the skin, 0 of 4 | 0 of 4 | HELD |
| moved to 1/256 px: 0 of 4 | 0 of 4 | HELD |
| moved to 1/16 px: 0 of 4 | 0 of 4 | HELD |
| within 1 mm of read A's mm at a covered sample place: 0 of 4 at either grid | 0 and 0 | HELD |
| a named triangle moved to 1/16 px has no area or winds the other way, 1 or more of 4 | 0 of 4 (all four wind as before) | FELL |
| the other faces of the part by the five px: 0 before the skin at every grid | 0 of 37 at each of the three | HELD |

MEASURED: at all three grids the named triangle covers 0 sample places in three px and 1 in the fourth (8765 at b, 19.53, 19.81, 19.57 mm
behind the skin). Of 37 facing faces of the px's own part by the five px, none covers a sample place before the lay's skin, at any grid.
The tool's own check: 0.000000 mm between its depth and the face's plane by the ray. W1 by a move of corners to those two grids is not met
by these numbers. STATED limits: the page's grid and sample places are not read (the four places are MADE); the skin is the lay's.

## What stands after the three (STATED, no cause named)

- Not met by these numbers: W2, W3, W4, W5 by file, W7, and W1 by those two grids.
- Standing: W6 (the paint's program against the head's own), W8 (the page's skin at frame 20), W9 (c1 and c2 eyes not read), and what is
  left of W1: a rasteriser, or sample places, other than these sums take. None of (1) to (3) names the cause.
- So (4) of B6837 applies: one page run. Its forecast and seconds go into their own paper, pushed first. Not started here.

## Not done, by name

- Why a lining px shows where the lay puts skin nearer: NOT READ.
- (D6) in c2, c3, c4 and (D7) in c1 to c4 stay NOT MET by name. Row 10 (L2) stays open. The four px stay. No still pushed.
- No src line changed, no head file changed, nothing placed, offered, laid or deleted.
