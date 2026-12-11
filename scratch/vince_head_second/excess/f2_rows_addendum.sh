#!/bin/bash
# f2_rows_addendum.sh -- writes ADDENDUM Q of the NOT MET file: the whole output of f2_rows_read.py (no line cut) and words whose numbers this script
# checks, each, to stand in that output (grep -F); if one does not, it prints NOT FOUND and exits 1. No bar.
O=/tmp/vh/u1/f2r.out; bad=0
for n in "12.0 13.0 16.0 19.0 23.5 23.5" "skin q over 11.5, peak q over 17.5" "2 or more: 28 of 28; the middle of that difference 5.0; upper lip px: middle 3.0, columns with none 0" "2 or more: 14 of 28; the middle of that difference 1.5; upper lip px: middle 0.0, columns with none 18" "2 or more: 16 of 28; the middle of that difference 3.0; upper lip px: middle 2.0, columns with none 12" "15.5 15.3 15.2 16.1 17.3 17.5" "15.5 15.2 15.2 15.9 17.4 17.8" "the skin over 17.2, the peak over 16.4" "the skin over 17.0, the peak over 16.3" "9.0 9.0 11.0 14.0 16.5 19.0" "10.0 9.5 11.0 13.0 16.0 19.0 18.0 13.0" "9.5 11.0 13.0 16.0 19.0 18.0"; do grep -qF -- "$n" $O || { echo "NOT FOUND: $n"; bad=1; }; done
[ $bad = 0 ] || exit 1
cat <<TXT
ADDENDUM Q TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock, Dec 10, 2026, by /root/vince_head_second. Beside line 11 (U1) and addendum P,
part 2. A read by kept prints alone (f2_rows_read.py, pushed before its run; run 6:37:03 PM MT, exit 0, stderr 0 B, under ulimit -v 3000000,
python3 -B; before it / 1707 MB free; nothing beside it). No picture of any kind was opened and no approved picture touched: the copy of F2's rest
panel stands here only as my kept print of Dec 9 has it (skin_paint/lips_rest_outline.out.txt on scratch, whose q table is in whole numbers), so its
numbers are STATED by that print; its copy came by the recipe that print names. Blocks 1 and 2 of that print are the page's lit stills it read on
Dec 9; their "columns with none" (film 12, rough 18) are the numbers the table's line 11 and addendum M carry. No make, no draw, no build. NO BAR
IS OFFERED. No row is reworded. No word is said on how a still reads to the eye. The output is whole: $(wc -l < $O) lines, $(wc -c < $O) B.
----- the tool's output, whole -----
$(cat $O)
----- in words (each number checked by this file's writer to stand in the lines above) -----
1. The copy of F2's rest panel: by the middle of the 28 columns the redness q goes, from 5 rows over the line's row to the line's row,
   12.0 13.0 16.0 19.0 23.5 23.5; the rule's skin q over 11.5, peak q over 17.5; the peak stands 2 or more over the skin in 28 of 28 columns
   (the middle of that difference 5.0); upper lip px: middle 3.0, columns with none 0.
2. The placed pair's OWN PICTURE at the join's C rest (no light, no point colour), the same six rows: rough 15.5 15.3 15.2 16.1 17.3 17.5,
   film 15.5 15.2 15.2 15.9 17.4 17.8; the rule's skin over 17.2 and peak over 16.4 on rough, 17.0 and 16.3 on film; upper lip columns
   with none 28 of 28 on both (addendum P).
3. The lit stills of Dec 9, the same six rows: film 9.5 11.0 13.0 16.0 19.0 18.0; rough 9.0 9.0 11.0 14.0 16.5 19.0 (SECOND FORM of this row: the first
   gave film's rows from 6 over the line to 1 over it, not the same six; no other number changed);
   the peak 2 or more over the skin in 16 of 28 columns on film and 14 of 28 on rough.
4. So, by these prints: in the copy of F2 the redness climbs over three rows above the line's row to the line; in the head's own picture it climbs
   in the two rows beside the line and stands, 2 to 8 px over the line's px, under the redness of the rule's skin rows. That stands beside line
   11; it rules nothing and no bar is offered on it. What follows from it is the lead's to rule; the ladder of the line's paint is closed (B5985 (1)).
TXT
