#!/bin/bash
# places.sh: from the logs of today's unit sums of the stick's rest place (/tmp/vh/stick/{a,b,c,d,f}.*.log; rows.py reads a log), one line a place and tier:
# the red rows' count, rows (iii) and (iv) ok or RED, places of the inner end open at 1.0 of the rise. Reads logs only; runs nothing.
cd /tmp/vh/stick
for f in a.* b.* c.s* d.s* f.*; do python3 rows.py $f 2>/dev/null | awk -v f=$f '/film:|rough:/{ split($0,p," \\| "); t=($1=="film:")?"film":"rough"; iv=p[5]; n13=0; if (match(iv,/1\.0:[0-9]+/)) n13=substr(iv,RSTART+4,RLENGTH-4); printf "%s %s reds %s iii %s iv %s at1.0 %s\n", f, t, substr(p[1],length(p[1])), (p[4]~/ok/)?"ok":"RED", (iv~/ok/)?"ok":"RED", n13 }'; done | sed 's/\.log / /'
