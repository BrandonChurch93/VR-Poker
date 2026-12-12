# B6873 (2): four reads by file or by sum. What came

Written by the first mouth's builder. Numbers are copied from the prints named; nothing here is counted by hand. No page, no draw, no
still. No cause of the px is named.

## Forecast rows (as written in WORDS_2_b6873.md before either tool ran, none reworded)

| row | forecast | came | |
|---|---|---|---|
| (C1) | pairs of a px and another px's triangle left out alone 6; the px unchanged at 6 | 6; 6 (out/count.out) | HELD |
| (C2) | pairs of rows at one place at 1 or more of the 5 px | 10 pairs; the px lines print 2, 5, 0, 0, 3 (out/rows.out) | HELD |
| (C3) | every pair the same 12 bytes at rest and the same bytes of move in every moving shape | 10 of 10; 10 of 10 | HELD |
| (C4) | every pair the same bits after the matrices, and the same place at 1/16 px | 10 of 10; 10 of 10 | HELD |
| (C5) | the 32-bit sums' px within 0.001 px of the lay's 64-bit px | greatest 0.000031 px | HELD |
| (C6) | each tool one start, exit 0, under 5 s | count: one start, exit 0, seconds NOT READ (not timed); rows: one start, exit 0, 0.21 s | HELD for rows; NOT READ for count's seconds |

## (a) why the stills' reader printed 0.00000 px and 0.00000 mm where RESULT_D_b6803.md printed 0.0006 px and 0.0005 mm (by file)

- RESULT_D_b6803.md, lines 139 to 142: "the page's from the lay's: at most 0.0006 px and 0.0005 mm of depth" (9462), "0.0006 px and
  0.0003 mm" (8765), "0.0004 px and 0.0005 mm" (8772), "0.0006 px and 0.0003 mm" (11358); and on the same lines, the corners made from the
  file with the bound program's own weights and matrices "from the page's own: at most 0.0000 px and 0.0000 mm".
- result_d_b6803.py, lines 208 to 211: that tool took the lay's corners from the TEXT of b6788/out/ra.out, by a pattern of printed
  numbers; line 220 takes the difference from those.
- b6788/out/ra.out prints the lay's corners so: "by the lay (505.698, 551.138), (503.732, 537.788), (504.769, 545.201) px at depth
  1.166957, 1.173076, 1.164605 m": three figures after the point for px, six for metres.
- b6832/w6read_b6837.py, line 56: the stills' reader makes the lay's corners by its own sum at full length (not from a print); line 58
  takes the difference; line 62 prints it with five figures. b6832/w6draw_b6837.mjs, line 186: the page's px and depth come from the
  page's own clip place.
- b6873/out/grid.out prints 9462's corners as the lay holds them with four figures: (1.6976, 6.1377), (-0.2676, -7.2118),
  (0.7686, 0.2014) in the measure of px (504, 545); ra.out's three-figure numbers for the same corners are the ones above.

STATED: a number written with three figures after the point lies up to 0.0005 px from the number it was written from, on each axis; a
depth written with six figures of a metre, up to 0.0005 mm. RESULT_D's 0.0004 to 0.0006 px and 0.0003 to 0.0005 mm lie inside that;
the stills' reader set the page's corners beside numbers that were not shortened. That is what the files hold. A sum that makes
RESULT_D's row again with the lay's numbers at full length is NOT RUN. RESULT_D's "the camera's projectionMatrix beside the lay's MADE
one: 0.000668" is another number; which of the 16 it is, is NOT READ here.

## (b) the hand count of RESULT_P_b6837.md, counted by a tool (out/count.out)

The print read: b6832/out/p/w6read.out, sha 868e2ba738bcad12, 57 lines; px lines 5; lines that say what was left out 18.

- a part left out, the px's own: lines 5; the px differs from the plain: yes 5, no 0.
- a part left out, not the px's own: lines 3; yes 0, no 3.
- a triangle left out alone, the px's own: lines 4; yes 4, no 0.
- a triangle left out alone, another px's: lines 6; yes 0, no 6 (the print's lines 24, 25, 29, 31, 35, 36).

The hand count "6 of 6" is the tool's count: 6 pairs, the px unchanged at 6.

## (c) whether 32-bit sums keep two rows of one place at one place (out/rows.out)

Over the 5 px, among the facing skin faces whose box comes within 1 px of the px's square: pairs of different rows of the file that the
lay holds under 0.001 mm apart: 10 (each printed at 0.000000 mm). Of the 10: the same 12 bytes at rest 10; every moving shape the same 12
bytes of move for both 10; the 32-bit moved place the same bits 10; after the matrices the same bits 10; the same place at 1/16 px 10.
The 32-bit sums' px beside the lay's 64-bit px over all rows read: greatest 0.000031 px.

STATED: the two rows of each pair hold the same bytes in the file at rest and in every shape that moves them at that frame, so one order
of sums gives both the same numbers; this tool's 32-bit sum does. The page's own order of sums is NOT READ; the page's own corners of the
skin at frame 20 were read in the page run of 11:53 PM and lay at the lay's (RESULT_P_b6837.md). By these numbers a gap in the skin
between two rows of one place is not met at the five px.

## (d) what the kept prints of the run of 11:53 PM say of samples at the head's draw (by file)

- b6832/out/p/print.json, lines 1033 and 1034, 2227 and 2228, 3244 and 3245: "samples": 4, "sampleBuffers": 1 (the three cells' reads at
  the head's draw).
- b6832/out/p/w6read.out, lines 7, 18 and 48: the same read printed by the stills' reader: "subpixelBits": 4, "samples": 4,
  "sampleBuffers": 1, "depthBits": 24, "aFramebufferIsBound": true.
- No other file of b6832/out/p/ holds the word "sample" (the search printed these lines alone).

The page's sample count at the head's draw: 4, MEASURED (three cells). The page's sample places: the kept prints say nothing of them:
NOT READ.

## What (1) and (2) leave

(1) and (2) do not name the cause. Not met by numbers: a gap between two rows of one place (c). Standing as after (1): the named
triangle is behind the lay's skin wherever it covers; the px changes when the triangle alone leaves the list; the page's sample places
and the place at which the page takes a face's depth are NOT READ. B6873 (3)'s one page run is the next thing; its paper and drawer are
pushed before it starts.

## Misses in this part

- One call was meant to mend names in rows_b6873.py, parse it and list names in one go; its assert stopped it and it wrote nothing. The
  file was then written again whole. More than one thing in a call.
- count_b6873.py's start was not timed.
- The reads by file for (a) were made before WORDS_2_b6873.md was written.

No src line changed, no head file changed, nothing placed, offered, laid or deleted.
