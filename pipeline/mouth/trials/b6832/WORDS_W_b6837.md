# WORDS_W_b6837: W7, W4 and W1, words and forecasts before the three starts

Clock read 11:43 PM MT, after the three tools were written and before any ran. On B6837 (11:39 PM). No page run, nothing drawn. It names no
cause, moves no bar and calls nothing MET. The three tools lie in this folder (b6832) because W4's and W1's take their lay by content from
the pushed px5_b6832.py beside them. Each is its own start, limit 60 s (`timeout 60`), in the lead's order: W7, W4, W1.

## (1) W7 by file: `w7_b6832.py`

Reads, for each of the five px, the px and its 8 neighbours in the plain still and in the part's painted still on hand (frame 46:
/dev/shm/mi/b6803/draw2; frame 20, c1: looked for under /dev/shm/mi/b6777 by name, and said NOT FOUND if it is not there). The count rule is
read_b6374.py's by content (painted G over R and over B by 40 or more, plain not). It prints the 3 by 3 of both stills, how many neighbours
pass the rule or differ at all, the painted px beside a quarter of flat green over the plain (in the still's bytes; STATED, not linear
light), and the plain px beside its 8 neighbours.

Forecast:
- Seconds: 3 s (band 1 to 8 s). MB: none.
- The px itself passes the rule at 5 of 5 (if frame 20's stills are found; 4 of 4 if not).
- No neighbour passes the rule, in the part's own still or any part's still: at 5 of 5 (the reader already printed each as a group of 1).
- No neighbour differs at all from the plain in the part's own still: at 3 or more of 5. Held loosely.
- The plain px's luma lies inside its neighbours' span: at 4 or more of 5. Held loosely.
What it would say (STATED before the start): a green carried by a later pass would lean on a neighbour that holds green in the same still.
If no neighbour differs at all, W7 is not met by these numbers at that px. If neighbours differ, W7 stays and the next read is the still's
path in src.

## (2) W4 by sum: `w4_b6832.py`

First the four places under 0.05 px from their skin face's outline ((504, 545) b; (472, 535) centre, a, d): the side nearest the place;
whether another face holds that side by the same two rows, by other rows standing within 1 mm of the same places (how far apart, mm and px),
or none (a rim); the mate's kind and facing; and what the lay holds 0.02 px past that side. Then, for each of the five px, every side of a
skin face within 0.5*sqrt(2) + 1 px of the px's centre, sorted the same way.

Forecast:
- Seconds: 4 s (band 1 to 12 s). MB: none.
- Of the four places: the nearest side is shared by the same rows at 4 of 4; the mate is a skin face that faces the eye at 3 or more of 4;
  a facing skin face holds the place 0.02 px past the side at 3 or more of 4.
- Of all skin sides read at the five px: a rim 0; shared by other rows 0. Held loosely.
What it would say: if a side by a px is a rim or is shared by other rows that stand apart, W4 stands at that px with its gap in px; if
every side is shared by the same rows, the lay holds no gap there and W4 is not met by these numbers.

## (3) W1 by sum: `w1_b6832.py`

For each of the five px, the facing faces of the px's own part whose outline holds the centre or comes within 1 px of it (the named triangle
among them): corners as the lay holds them, moved to the nearest 1/16 px, moved to the nearest 1/256 px; which of the centre and the four
sample places the face then covers, its depth there (1/depth carried straight across the px), in mm before or behind the lay's skin at that
place, beside read A's 12.25, 15.07, 15.85 or more, 13.19 mm; and whether the moved face still winds as it did.
STATED limits: the page's own grid and sample places are not read; the fill rule on a shared side is not modelled; the skin is the lay's.

Forecast:
- Seconds: 3 s (band 1 to 10 s). MB: none.
- Corners as the lay holds them: a named triangle covers a sample place and lies before the skin there: 0 of 4 (px5 printed 1 place covered,
  19.53 mm behind).
- Corners moved to 1/256 px: 0 of 4. Moved to 1/16 px: 0 of 4, held loosely (the faces are 0.05 to 0.19 px thin; 1/16 px is 0.0625).
- Within 1 mm of read A's mm at a covered sample place: 0 of 4 at either grid.
- A named triangle moved to 1/16 px that has no area or winds the other way: 1 or more of 4. Held loosely.
- Of the other faces read at the five px: covers a sample place before the skin: 0 at every grid.
What it would say: if a grid gives a covered sample place before the skin by read A's mm, W1 fits the numbers at that px with that grid; if
none does at either grid, W1 by a move of corners to those grids is not met by these numbers, and what is left of W1 is a rasteriser that
does other than these sums.

## After the three

If W6 or W8 still stands, (4) is one page run; its forecast and seconds are pushed first in their own paper. Not started here.
No src line changed, no head file changed, nothing placed, offered, laid or deleted.
