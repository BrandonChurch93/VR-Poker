#!/bin/bash
# fold_addendum.sh -- writes ADDENDUM O of the NOT MET file (line 9, row A, the rough fold, from the seat) from the kept prints of fold_seat_read.py and
# fold_offset_read.py. It reads those two print files alone (text; no still, no head file) and copies their own lines; it sums nothing. No bar.
P=/tmp/vh/u1/fold_seat_read.print.txt; Q=/tmp/vh/u1/fold_offset_read.print.txt
cat <<TXT
ADDENDUM O TO THE NOT MET FILE -- LINE 9 (row A: on rough one side of the band over 90 degrees at the laugh, 167.0 between triangles 4022 and 4023;
film green), READ BY KEPT STILLS on the lead's B6000 (4). The table's line 9 stands as written and is not reworded; this stands beside it.
Reads by kept stills and kept prints (fold_seat_read.py, fold_offset_read.py, each pushed before its run; their prints fold_seat_read.print.txt,
fold_seat_read.other_makes.print.txt, fold_offset_read.print.txt, whole). No make, no draw, no build. NO BAR IS OFFERED. No word is said on how a
still reads to the eye. The lines below are copied from those prints by sed and grep, not typed. All MEASURED unless marked.
The stills: the placed rough's six and the six of the unplaced make "rough fold point" (closed on its own bar A9 (c)); the four points' px are
STATED by rough_fold_swap.px.print.txt (the page's own mesh and camera).

1. THE FOLD ON THE PLACED ROUGH, SIX STILLS (the print's own table):
$(sed -n '/^===== SIDE BY SIDE/,/^ended/p' $P | grep -v '^ended')
   In words, by that table: where 1776 stands UNDER the side 1689 - 1767 the two triangles lie over one another; the px in both are, close: 0 at
   rest, 33 at the laugh, 31 at the spoken frame; from the seat: 0 at rest, 1 at the laugh, 2 at the spoken frame.

2. AGAINST THE UNPLACED MAKE "ROUGH FOLD POINT": the px that differ beside the four triangles stand, on all six stills, within half a px of a
   triangle's side (the table's last columns; the greatest distance 0.38 px). A9 (c) of that make's bars (10 px against no more than 6 beside the
   four at the close rest) stays NOT MET as it was read; no bar is reworded.

3. DO THE PRINTED PX STAND WHERE THE STILLS HAVE THE TRIANGLES (fold_offset_read.py, the four points moved together, 41 x 41 moves):
$(grep -E '^(close_|seat_|   close_rest, A9|ALL SIX|the sum over the six stills of)' $Q | sed 's/^/   /')
   In words, by those lines (THIRD FORM of this sentence, written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock: the first left out the move to the left and that each
   still has its own move; the second carried a time typed without the clock, my slip against rule (c)):
   on the close stills the px beside the four fall, each still at its own nearest move, 15 to 3 at dx -0.20, dy -0.35; 14 to 6 at dx -0.05,
   dy -0.35; 13 to 4 at dx -0.40, dy -0.30 (dy under 0 is up, dx under 0 is left), and A9 (c)'s 10 fall to 0 at the first of them; from the seat
   4 to 1, 2 to 0, 1 to 0, the laugh's at dy over 0. No one move is the least on all six stills. WHY the printed px stand lower than the stills have the triangles (dy under 0 on five of the six; the seat's laugh over 0) is UNKNOWN.
   Read in the tree's files and the kept page log, with no draw: the print's px rule and my tool's agree (px i covers i to
   i + 1); the sampler shifts nothing at one sample a px (src/core/sampler.ts); src/world/materials.ts moves no point in the vertex program; the
   kept weights.jsonl of that page run has the still's own tick and camera and a mesh that is not skinned. Not read: whether the page drew again
   between the still and the print. Learning it would take a draw; none is asked and none is made.

WHAT STAYS: line 9 for the placed pair NOT MET by name as the table has it (rough: 1 side, 167.0; bar: none). A9 (c) of the unplaced make NOT MET.
Nothing is proposed; nothing is placed, named or laid.
TXT
