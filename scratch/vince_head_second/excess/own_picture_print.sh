#!/bin/bash
# own_picture_print.sh -- writes own_picture_read.print.txt from the two kept outputs of own_picture_read.py (rough, then film), whole, no line cut;
# the ranges under them are made by awk from those outputs' own lines, not by eye.
A=/tmp/vh/u1/opr_rough.out; B=/tmp/vh/u1/opr_film.out
rng () { awk -v T="$2" '
/the rule on the head.s OWN PICTURE/ {v="OWN PICTURE"} /the rule on the LIT STILL/ {v="LIT STILL"}
/upper lip px high: middle/ { n[v]++; s=$0; sub(/.*upper lip px high: /,"",s); split(s,p,"columns with none "); val[1]=p[2]+0; val[2]=p[3]+0
  s=$0; sub(/.*the skin over /,"",s); val[3]=s+0; s=$0; sub(/.*the peak over /,"",s); val[4]=s+0; s=$0; sub(/.*the skin under /,"",s); val[5]=s+0; s=$0; sub(/.*the peak under /,"",s); val[6]=s+0
  s=$0; sub(/.*upper lip px high: middle /,"",s); val[7]=s+0; s=$0; sub(/.*lower lip: middle /,"",s); val[8]=s+0
  split("1 upper lip, columns with none of 28|2 lower lip, columns with none of 28|5 q, the skin over (middle of the 28 columns)|6 q, the peak over|7 q, the skin under|8 q, the peak under|3 upper lip px high, the middle|4 lower lip px high, the middle",nm,"|")
  for(i=1;i<=8;i++){k=v" | "nm[i]; if(!(k in lo)||val[i]<lo[k])lo[k]=val[i]; if(!(k in hi)||val[i]>hi[k])hi[k]=val[i]} }
END { for(k in lo) print "   " T ", " k ": " lo[k] ".." hi[k] " (over " n[substr(k,1,index(k," | ")-1)] " steps)" }' "$1" | sort; }
cat <<TXT
own_picture_read.print.txt: the print of own_picture_read.py, a read for line 11 of my NOT MET table by files and kept stills alone: the reader's rule laid on the placed pair's OWN PICTURE (the head file's base colour, no point colour, no light) at the six join's rests from the seat, rough and film; beside it, as a check of the function, the same rule on the lit still. No make, no draw, no build; nothing placed, named or laid; it rules nothing, has no bar and offers none; no word is said on how a still reads to the eye. No line of the tool's output is cut: rough $(wc -l < $A) lines, $(wc -c < $A) B, stderr $(wc -c < /tmp/vh/u1/opr_rough.err) B; film $(wc -l < $B) lines, $(wc -c < $B) B, stderr $(wc -c < /tmp/vh/u1/opr_film.err) B.
the runs: rough exit 0, started 6:33:45 PM, ended 6:33:53 PM MT (its end line: 8.0 s, peak 435 MB), which was the size of film's; film exit 0, started 6:34:06 PM, ended 6:34:29 PM MT. Each under ulimit -v 3000000, python3 -B; before them: / 1707 MB free, /dev/shm 3896 MB free, mem avail 7102 and 7110 MB; the tool pushed to scratch before its first run; nothing ran beside them. The tool's rule stands in its own head and was written before any number. The rule on the own picture is NOT the reader of record: it is his rule with the line's px from the lit still and the redness from the head's own picture. The rule's "skin over" is the 3 top rows of the 28, that is 12 to 14 px over the line's row, as lips_rest_outline.py has it.
----- the tool's output, rough, whole -----
$(cat $A)
----- the tool's output, film, whole -----
$(cat $B)
----- the six steps together, by awk from the lines above (least..greatest) -----
$(rng $A rough)
$(rng $B film)
TXT
