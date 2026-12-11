#!/bin/bash
# black_marks_addendum.sh -- writes ADDENDUM L of the NOT MET file from the print of black_marks_read.py (B6003 (2)). It reads /tmp/vh/u1/bmr.out
# alone (text; no still, no head file), takes each least and greatest by awk, not by eye, and prints the addendum. No bar; it rules nothing.
O=/tmp/vh/u1/bmr.out
T() { sed -n '/^===== SIDE BY SIDE/,/^ended/p' $O | grep -v "^=====\|^ended"; }
rng() { T | awk -v f="$1" '{g=$0; gsub(/[|;,()]/," ",g); n=split(g,a," "); v=a[f]+0; if(NR==1||v<lo){lo=v;ls=a[f]}; if(NR==1||v>hi){hi=v;hs=a[f]}} END{if(lo==hi)printf "%s at all seven rests", ls; else printf "%s to %s", ls, hs}'; }
pair() { T | awk -v f="$1" -v h="$2" '{g=$0; gsub(/[|;,()]/," ",g); split(g,a," "); s=s sprintf("%s%s of %s", NR>1?", ":"", a[f], a[h])} END{printf "%s", s}'; }
r2() { grep "^   R2 (the 11 px" $O | awk '{v=$NF+0; if(NR==1||v<lo)lo=v; if(NR==1||v>hi)hi=v} END{if(lo==hi)printf "%d of 11 at each of the %d rests", lo, NR; else printf "%d to %d of 11 over the %d rests", lo, hi, NR}'; }
pu1() { grep "the reader's own numbers on the make" $O | awk '{g=$0; sub(/.*on the placed: U1 /,"",g); v=g+0; if(NR==1||v<lo)lo=v; if(NR==1||v>hi)hi=v} END{printf "%d to %d", lo, hi}'; }
row() { T | awk -v r="$1" -v f="$2" '{g=$0; gsub(/[|;,()]/," ",g); split(g,a," "); if(a[1]==r) printf "%s", a[f]}'; }
lip() { grep "the px the reader counts as upper lip in the make" $O | awk -v w="$1" '{g=$0; gsub(/[^0-9]+/," ",g); split(g,a," "); if(w=="u"){c=a[1];b=a[2]}else{c=a[3];b=a[4]}; s=s sprintf("%s%d of %d", NR>1?", ":"", b, c)} END{printf "%s", s}'; }
band() { grep "^   x1's band $1" $O | sed 's/^   //'; }
oth() { sed -n '/^===== BAR (4)/,/^===== SIDE/p' $O | grep -v "^=====" | awk -F'|' '{n=$1; gsub(/^ +| +$/,"",n); split($2,a,","); gsub(/ /,"",a[3]); m=$3; sub(/.*outside: /,"",m); gsub(/ /,"",m); s=s sprintf("%s%s %s (outside the box %s)", NR>1?"; ":"", n, a[3], m)} END{printf "%s", s}'; }
cat <<TXT
ADDENDUM L TO THE NOT MET FILE -- on the lead's B6003 (2): "say in your NOT MET file, by the kept stills alone and with no new draw, which of your
marks count that black on the skin and which do not. A read; no bar is offered on it."
A read by kept stills (black_marks_read.py, pushed before its run; its print black_marks_read.print.txt, whole). No make, no draw, no build. NO BAR
IS OFFERED and no row of the table is reworded. No word is said on how a still reads to the eye. Least and greatest below are taken by awk from
that print. The fifth make of the line's paint stays CLOSED, NOT MET by name (B6000 (3), B6003 (1)); rough U1 stays beside it, NOT MET by name.

WHAT IS COUNTED. BLACK = a px with Lum under 30 (reader x2's own rule, STATED by x2). BLACK ONLY IN THE MAKE = black in the make's still, not black
in the placed pair's still of the same state and view. MEASURED, rough, seat, 1280 x 720:
  the seven rests, in the order C (the join's rest), bare, P10, P00, P20, B25, B00, as the print's table has them:
$(T)
  (the columns: the rest | black-only px in the still; inside bar (4)'s box, outside | R1; of its 11 line's px black-only; of its 22 px beside |
   in the 28 columns: black-only px; at the line's px; over and counted as upper lip; over and not counted (more than 4 rows over); under and
   counted as lower lip; under and not counted (more than 9 rows under) | U1, U2 on the make | px counted as upper lip with the placed still)
  Black only in the make at the seven rests: $(rng 2) px. At the join's rest $(row C 2) and at the bare rest $(row bare 2): reader x2 gives 207 and 249
  for rows 1 and 6 of sheet m520 (STATED by x2); the counts are equal.
  On the other kept stills (black only in the make): $(oth).

1. THE MARK THAT COUNTS NONE OF IT: bar (4) of line_paint_5.bars.txt ("0 px outside the mouth box on every still"). MEASURED: on all 15 kept
   stills read (the seven seat rests and the eight above) every black-only px lies INSIDE the mouth box (seat x 606..680, y 350..396; close
   x 380..815, y 375..655); outside it: $(rng 4), and 0 on each of the eight above. Bar (4) reads px outside the box and nothing inside it; it read 0 and was MET,
   and it has no word for what stands inside the box.

2. THE MARKS THAT COUNT IT, BUT AS THE LINE OR AS LIP, NOT AS BLACK ON SKIN:
   R1 (lips_line_rest.py; bar no less than 0.51 at the join's rest, 0.484 at the bare rest): of its 11 line's px, black only in the make $(rng 6);
     of its 22 px "beside" (2 rows over and 2 under the line's px), black only in the make $(rng 7). R1 takes those as "the lips beside the
     line" and reads the line against them; it read $(rng 5) on the make. R1 is one Lum over another and has no floor on the Lum of the px beside.
   R2 (the same tool; bar no more than 20): of its 11 px of the line's row, black only in the make: $(r2). R2 takes them as
     the line.
   U1, U2, U3 (upper_lip_red_row.py by lips_rest_outline.py; U1 no more than 4, U2 2.0 to 4.0, U3 no more than 2 and middle no less than 1.0): the
     reader counts a px as UPPER LIP by its redness q = 100 (R - G) / (R + G + B), over a threshold half-way from the skin's q to the peak's. Of
     the px it counts as upper lip in the make's 28 columns, black only in the make (C, bare, P10, P00, P20, B25, B00): $(lip u).
     At the join's rest the q of the black-only px over the line has its middle at 29.4, where the skin's q is 12.8 and the threshold 18.8 (the
     print's q line): q is a share of a sum that is small on a px near black, so a black px reads as red to this reader. With the placed still
     the reader counts $(rng 18) px as upper lip in those columns. So the make's U1 ($(rng 16) columns with none, against $(pu1) with the placed stills; NOT
     MET against no more than 4) and its U2 and U3 inside their bars stand, for the greater part, on px that are black only in the make.
   U4 (the same reader, LOWER lip; middle 1.0, greatest no more than 9): of the px it counts as lower lip in the make, black only in the make
     (the same order): $(lip l).

3. THE BLACK NO MARK OF THE MAKE'S BARS COUNTS AT ALL (the 28 columns x 624..651, the seven rests): over the line's px and not counted as upper lip
   $(rng 11) px (of them more than 4 rows over, U2's upper bar: $(rng 12)); under the line's px and not counted as lower lip $(rng 14) px (of them more
   than 9 rows under, U4's bar: $(rng 15)). These px lie beyond what the reader takes for lip and no bar of line_paint_5.bars.txt reads them.
   The black-only px in the columns x 652 and over (the stick's side) are read by none of U1 to U4: the 28 columns hold, of all the black-only px of the still (the same order): $(pair 8 2).

4. AGAINST THE PLACES READER x1 GIVES AS ON THE SKIN (STATED by x1, by eye, enlarged, row 1 of m520, the join's rest; x1 himself: "where the lip ends
   and the skin begins under the black cannot be told"):
     $(band over)
     $(band under)

5. THE MARKS READ AFTER THE MAKE, WITH NO BAR (line_height.py's H, S and the line's share; upper_floor.py; line_dark_sum.py): they count the height
   and the share of the dark at the line and do not tell lip from skin. Their prints stand as they are; this read ran none of them again.

IN WORDS. No mark among the make's bars counts the black as black on the skin. Bar (4) counts none of it, because all of it lies inside its box.
R1 and R2 count part of it as the line and part as the lips beside the line. U1 to U4 count part of it as lip, because the reader's redness reads
high on a px near black; the rest no bar reads. I HOLD NO MASK OF THE SKIN: my readers tell lip from skin by redness alone, so WHERE THE LIP ENDS
AND THE SKIN BEGINS UNDER THE BLACK IS UNKNOWN to every mark of mine; how many of the black-only px stand on skin is therefore UNKNOWN by my
marks, and is STATED only by the two blind readers, by eye. The rows of the make's bars read as Report 274 has them, by the bars as
written, with rough U1 NOT MET and carried by name; by this read those rows took the black the readers named for the line, for lip, or not at all. No bar is offered on this. Nothing is placed, named or laid.
TXT
