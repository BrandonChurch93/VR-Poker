#!/bin/bash
# black_skin_print.sh -- writes black_skin_read.print.txt from the two kept outputs of black_skin_read.py (step C, the run that sized the tool; then
# the other six), whole, no line cut; the ranges under them are made by awk from those outputs' own lines, not by eye.
A=/tmp/vh/u1/bsr_C.out; B=/tmp/vh/u1/bsr_six.out
cat <<TXT
black_skin_read.print.txt: the print of black_skin_read.py, a read on the lead's B6003 (2) by files and kept stills alone: the fifth make's black px on rough at the seven seat rests, by a mask made of the reader's rule laid on the head's own picture (no point colour, no light). No make, no draw, no build; nothing placed, named or laid; it rules nothing, has no bar and offers none; no word is said on how a still reads to the eye. No line of the tool's output is cut: step C $(wc -l < $A) lines, $(wc -c < $A) B, stderr $(wc -c < /tmp/vh/u1/bsr_C.err) B; the six $(wc -l < $B) lines, $(wc -c < $B) B, stderr $(wc -c < /tmp/vh/u1/bsr_six.err) B.
the runs: step C exit 0, started 6:29:15 PM, ended 6:29:17 PM MT (its end line: 1.6 s, peak 197 MB), which was the size of the second; the six exit 0, started 6:29:26 PM, ended 6:29:34 PM MT. Each under ulimit -v 3000000, python3 -B; before them: / 1707 MB free, /dev/shm 3896 MB free, mem avail 7108 and 7105 MB; the tool pushed to scratch before its first run; nothing ran beside them. The tool's rule stands in its own head and was written before any number. The mask is NOT the reader of record: it is his rule with the line's px from a lit still and the redness from the head's own picture.
----- the tool's output, step C, whole -----
$(cat $A)
----- the tool's output, the other six steps, whole -----
$(cat $B)
----- the seven steps together, by awk from the lines above (least..greatest over the seven; P = the line's px from the placed still, M = from the make's still) -----
$(cat $A $B | awk '
/the line.s px from the PLACED still/ {v="P"} /the line.s px from the MAKE.s still/ {v="M"}
/the rule on the head.s own picture: upper lip px high/ { n[v]++; s=$0; sub(/.*upper lip px high: /,"",s); split(s,p,"columns with none "); u=p[2]+0; l=p[3]+0; k=v" upper lip, columns with none of 28"; if(!(k in lo)||u<lo[k])lo[k]=u; if(!(k in hi)||u>hi[k])hi[k]=u; k=v" lower lip, columns with none of 28"; if(!(k in lo)||l<lo[k])lo[k]=l; if(!(k in hi)||l>hi[k])hi[k]=l
  s=$0; sub(/.*the skin over /,"",s); a=s+0; s=$0; sub(/.*the peak over /,"",s); b=s+0; s=$0; sub(/.*the skin under /,"",s); c=s+0; s=$0; sub(/.*the peak under /,"",s); d=s+0
  split("q of the own picture, the skin over|q of the own picture, the peak over|q of the own picture, the skin under|q of the own picture, the peak under",nm,"|"); val[1]=a; val[2]=b; val[3]=c; val[4]=d
  for(i=1;i<=4;i++){k=v" "nm[i]; if(!(k in lo)||val[i]<lo[k])lo[k]=val[i]; if(!(k in hi)||val[i]>hi[k])hi[k]=val[i]} }
/^      (UPPER LIP|SKIN OVER|NO LIP READ over|LINE|LOWER LIP|SKIN UNDER|NO LIP READ under) / { c=substr($0,7,18); sub(/ +$/,"",c); s=$0; sub(/.*px +/,"",s); px=s+0; s=$0; sub(/.*\| black in the make +/,"",s); bm=s+0; s=$0; sub(/.*black only in the make +/,"",s); bo=s+0; s=$0; sub(/.*not mostly showing skin +/,"",s); ns=s+0
  s=$0; sub(/^ +[A-Za-z ]+ px +/,"",s); px=s+0
  split("px|black in the make|black only in the make|not mostly showing skin",nm,"|"); val[1]=px; val[2]=bm; val[3]=bo; val[4]=ns
  for(i=1;i<=4;i++){k=v" "c": "nm[i]; if(!(k in lo)||val[i]<lo[k])lo[k]=val[i]; if(!(k in hi)||val[i]>hi[k])hi[k]=val[i]} }
/^      all 784 px/ { s=$0; sub(/.*black in the make /,"",s); a=s+0; s=$0; sub(/.*black only in the make /,"",s); b=s+0; k=v" all 784 px: black in the make"; if(!(k in lo)||a<lo[k])lo[k]=a; if(!(k in hi)||a>hi[k])hi[k]=a; k=v" all 784 px: black only in the make"; if(!(k in lo)||b<lo[k])lo[k]=b; if(!(k in hi)||b>hi[k])hi[k]=b }
END { print "   blocks read: P " n["P"] ", M " n["M"]; for(k in lo) print "   " k ": " lo[k] ".." hi[k] }' | sort)
TXT
