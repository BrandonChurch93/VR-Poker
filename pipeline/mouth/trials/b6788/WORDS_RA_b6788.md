# B6788 (1), R-a: each of the four triangles' own plane carried to the px's middle and the four sample places. Words and forecast, pushed before the tool runs

Written at 10:30 PM MT, Dec 11 (the clock, read before this file was written). On the lead's word B6788 (1): "R-a, by
sum, no page. Forecast pushed first: for each of the four triangles, at the px's middle and the four sample places,
whether its own plane stands before the skin and by how many mm; and what print would speak for L2 and what for L1.
Bound 60 s."

No page, no draw, no make. No src line, no head file, nothing placed, offered or laid, nothing deleted. No bar is
written or moved. Nothing will be called MET. No cause is named: this says which of two things left a print would
speak for, not which is so.

## What is run, once: ra_b6788.py, by file

The lay is r2_b6696.py's own, its lines copied as they stood: the rough head's file cf2fda54, the page's printed
weights and matrixWorld at frame 46 (b6537's probe), an eye MADE from setCamera's arguments, 1080 px, 70 degrees.
For each of cells 1 to 4 (c2 (504, 545) triangle 9462; c3 (497, 527) 8765; c3 (502, 562) 8772; c3 (528, 556) 11358),
at five places (the px's middle and r2's four sample places a (.375, .125), b (.875, .375), c (.125, .625),
d (.625, .875)):
- the skin's depth on the ray through the place (the nearest skin triangle facing the eye, by the lay);
- the triangle's own plane carried to that ray;
- the mm by which the plane stands BEFORE or behind the skin there;
- whether the place lies inside the triangle's own outline on the page, and if not, how many px outside.
And for each cell the plane's slope in mm a px, and A's measured mm before the skin beside it.

Time: under 10 s forecast (r2 took a few s); the lead's bound is 60 s. Disk: the print, some KB. /dev/shm: 0 MB.

## The forecast is NOT blind, and that is said

r2's pushed print (b6696/out/r2.out, lines 5 to 47) already holds, for these same four triangles, the skin's depth at
the five places to 0.001 mm and the plane's to 0.1 mm. So the mm below are by my subtraction from that print, and
R-a's run can only sharpen them. A number HOLDS if the tool's is within 0.10 mm of it.

| cell, triangle | the px's middle | a | b | c | d | before the skin at | A measured, before the skin |
|---|---|---|---|---|---|---|---|
| 1, 9462 | behind 5.31 | BEFORE 0.66 | behind 42.20 | BEFORE 29.39 | behind 11.37 | 2 of 5 | 12.25 mm |
| 2, 8765 | behind 3.69 | BEFORE 6.59 | behind 19.50 | BEFORE 11.77 | behind 14.22 | 2 of 5 | 15.07 mm |
| 3, 8772 | behind 41.74 | behind 69.43 | behind 76.23 | behind 9.05 | behind 15.25 | 0 of 5 | 15.85 mm or more |
| 4, 11358 | behind 11.47 | behind 11.12 | behind 27.86 | BEFORE 4.41 | behind 11.83 | 1 of 5 | 13.19 mm |

What r2 did not print, forecast here as guesses with little ground:
- (G1) Places inside the triangle's own outline: 0 of 5 in cell 3; in cells 1, 2 and 4 either none or place b alone
  (at b the plane's depth by r2 falls between the corners' depths, which a place inside must show). My guess: b is
  inside in none of the three; 0 of 5 in every cell.
- (G2) The plane's slope at the steepest: over 20 mm a px in every cell (band 20 to 400).
- (G3) Sample places that meet the print for L2 below: 0 of 4 in every cell.

## What print would speak for L2, and what for L1

L2 is: the rasteriser's own depth at a sample place, for a triangle thinner than a px, is not the lay's. An exact
rasteriser gives a triangle the depth of its own plane at the sample place it covers. A place truly inside the
triangle has a depth between the corners', all of which the lay puts behind the skin; so for the triangle to win
the depth test, the rasteriser must count a place just outside the triangle as covered (its corners rounded to its
own grid) and give it the plane's depth there, which on a steep plane can be far nearer than any corner.

- A print that would speak for L2, cell by cell: one or more of the four sample places where (i) the plane stands
  BEFORE the skin, (ii) by A's measured mm to within 2 mm (cell 3: 13.85 mm or more), and (iii) the place is no more
  than 0.0625 px (1/16 px) outside the triangle. The 2 mm and the 1/16 px are my own lines, set here before the run;
  I have no read of the shell's grid.
- A print that would speak for L1 (the page holds the corners elsewhere than the lay), cell by cell: no sample place
  meets (i) to (iii). Then the plane carried to these places does not put the triangle where A measured it, and what
  is left is that the page's corners are not the lay's, or that the page's sample places are not these four (they are
  MADE, not read from the page), or a thing I have not named.
- Cell 3 already stands on the L1 side by r2's print: before the skin at 0 of 5.
- If a place is BEFORE the skin but not by A's mm, or by A's mm but far from the triangle: said as counted, and it
  speaks for neither.

## What this sum cannot tell

- It rests on the lay; if L1 is so, every number here is of corners the page does not hold.
- The sample places are r2's (the common four); the shell's own are not read.
- The skin's depth is the lay's too. B found the skin within 0.75 mm of the lay at these px.
- How the shell rounds corners and carries depth is not read; the print can lean, not prove.
