#!/bin/bash
# black_skin_addendum.sh -- writes ADDENDUM P of the NOT MET file from the kept prints black_skin_read.print.txt and own_picture_read.print.txt.
# It reads those two text files alone and copies their own lines by grep; the words under them carry numbers that this script checks, each, to
# stand in those prints (grep -F); if one does not, it prints NOT FOUND and exits 1. No bar.
P=/tmp/vh/u1/black_skin_read.print.txt; Q=/tmp/vh/u1/own_picture_read.print.txt; bad=0
for n in "P NO LIP READ over: black only in the make: 49..69" "P NO LIP READ over: px: 385..396" "P LINE: black only in the make: 20..23" "P LOWER LIP: black only in the make: 70..76" "P LOWER LIP: px: 136..146" "P SKIN UNDER: black only in the make: 4..15" "P SKIN UNDER: px: 214..230" "P all 784 px: black only in the make: 144..179" "P upper lip, columns with none of 28: 28..28" "M upper lip, columns with none of 28: 26..28" "M SKIN OVER: black only in the make: 0..2" "M UPPER LIP: black only in the make: 0..5"; do grep -qF -- "$n" $P || { echo "NOT FOUND in P: $n"; bad=1; }; done
for n in "rough, OWN PICTURE | 1 upper lip, columns with none of 28: 28..28" "film, OWN PICTURE | 1 upper lip, columns with none of 28: 28..28" "rough, LIT STILL | 1 upper lip, columns with none of 28: 24..25" "film, LIT STILL | 1 upper lip, columns with none of 28: 24..25" "rough, OWN PICTURE | 5 q, the skin over (middle of the 28 columns): 17.2..17.2" "rough, OWN PICTURE | 6 q, the peak over: 16.4..16.7" "film, OWN PICTURE | 5 q, the skin over (middle of the 28 columns): 17..17" "film, OWN PICTURE | 6 q, the peak over: 16.3..16.5" "rough, OWN PICTURE | 4 lower lip px high, the middle: 5..5" "film, OWN PICTURE | 4 lower lip px high, the middle: 5..5"; do grep -qF -- "$n" $Q || { echo "NOT FOUND in Q: $n"; bad=1; }; done
[ $bad = 0 ] || exit 1
cat <<TXT
ADDENDUM P TO THE NOT MET FILE -- written $(TZ=America/Boise date '+%-I:%M:%S %p') MT by the clock, Dec 10, 2026, by /root/vince_head_second. Two reads by files and kept
stills alone (black_skin_read.py, own_picture_read.py, each pushed before its run; their prints black_skin_read.print.txt and
own_picture_read.print.txt, whole). No make, no draw, no build. NO BAR IS OFFERED. No row of the table is reworded; this stands beside the fifth
make (CLOSED, NOT MET by name), rough U1 and line 11. No word is said on how a still reads to the eye. The range lines are copied from the prints
by grep, not typed; every number in the words is checked by this file's writer to stand in them. All MEASURED unless marked.

THE MASK, and what it is not: the reader's rule (lips_rest_outline.py's, 28 columns x 624..651, 28 rows) laid on THE HEAD'S OWN PICTURE, that is the
head file's base colour at each px of the seat's view at the step's kept pose, with no point colour and no light; the line's px from the placed
lit still. It is NOT the reader of record. The rule's "skin" over the lips is the 3 top rows of the 28 (12 to 14 px over the line's row).

PART 1, on the lead's B6003 (2): THE FIFTH MAKE'S BLACK (Lum under 30) ON ROUGH, seven seat rests, least..greatest over the seven:
$(grep -E '^   P (all 784 px: black only|upper lip, columns|lower lip, columns|NO LIP READ over: (px|black only)|LINE: (px|black only)|LOWER LIP: (px|black only)|SKIN UNDER: (px|black only)|SKIN OVER: (px|black only)|UPPER LIP: (px|black only))' $P)
   and with the line's px taken from the make's own still:
$(grep -E '^   M (upper lip, columns|NO LIP READ over: black only|LINE: black only|LOWER LIP: black only|SKIN UNDER: black only|SKIN OVER: black only|UPPER LIP: black only)' $P)
   In words: of the 144..179 black px a step in the 784, all black only in the make, 20..23 stand on the line's px, 70..76 on px the mask takes as
   lower lip, 4..15 on px the mask takes as SKIN UNDER the lower lip, and 49..69 over the line, where the mask reads no upper lip in 28 of 28
   columns at every step and so says neither lip nor skin. So by this mask the black ON SKIN is MEASURED under the lower lip alone, 4..15 px a
   step; over the upper lip it stays UNKNOWN. Which of my marks count the black by rows from the line stands in addendum L and is not read again.

PART 2, beside line 11 (U1) for THE PLACED PAIR: the same rule on the placed pair's own picture, six join's rests, least..greatest over the six:
$(grep -E '^   (rough|film), (OWN PICTURE|LIT STILL) \| (1|3|4|5|6) ' $Q)
   and at the join's C rest, by row from the line's row (the print's own lines; first rough, then film):
$(grep -E '^      (q by row from|the same of the lit still)' $Q)
   In words: by this rule the placed pair's own picture carries no upper lip in 28 of 28 columns, on rough and on film, at each of the six steps:
   the greatest redness 2 to 8 px over the line's px (16.4..16.7 on rough, 16.3..16.5 on film, the middle of the columns) stands under the redness
   of the 3 top rows (17.2 on rough, 17.0 on film). On the lit stills the same function reads none in 24..25 of the 28 columns on both tiers.
   Under the line the own picture reads a lower lip of 5 px by the middle on both tiers. This is a read of the head file's own picture as the seat
   has it; it is beside line 11 and rules nothing; that it is the cause of line 11's number is NOT read (the lit still's rule takes its skin
   and its peak from the lit still).

WHAT STAYS: the fifth make CLOSED, NOT MET by name, with rough U1 beside it; lines 11 and 12 on placed film and placed rough NOT MET by name as
the table and addendum H have them. The ladder of paint is closed (the lead's B5985 (1)). Nothing is proposed; nothing is placed, named or laid.
TXT
