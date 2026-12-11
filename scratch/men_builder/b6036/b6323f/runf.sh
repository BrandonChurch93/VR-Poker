#!/bin/bash
# B6323 step A: one read. $1 = f1 (men.headcost's copy) or f2 (men.facereads' copy). One process; raw to /dev/shm; the copy removed at once.
B=out/work/men/b6036; D=$B/b6323f; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp $S/b6323f
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
w=$1; c=tests/zz_b6323_$w.test.ts; R=$D/done.txt; rm -f $D/done.$w
f=$(free); if [ "$f" -lt 1800 ]; then echo "$w UNDER THE FLOOR $f MB: not begun" >> $R; touch $D/done.$w; exit 1; fi
if [ -n "$(git status --short)" ]; then echo "$w TREE NOT CLEAN: not begun" >> $R; touch $D/done.$w; exit 1; fi
b="$w BEGIN $(t) on $(git rev-parse --short=8 HEAD), disk $(free) MB"
python3 -P $D/copyf.py $w $c >> $D/copy.log || { rm -f $c; echo "$w COPY FAILED" >> $R; touch $D/done.$w; exit 1; }
low=$(free); ( while [ ! -f $D/done.$w ]; do x=$(free); echo $x; sleep 2; done ) > $S/b6323f/$w.disk.txt &
s=$(date +%s)
NO_COLOR=1 TMPDIR=$S/tmp timeout 400 npx vitest run --project unit $c > $S/b6323f/$w.raw.txt 2>&1; e=$?
rm -f $c
touch $D/done.$w; wait
low=$(sort -n $S/b6323f/$w.disk.txt | head -1)
echo "$b; END $(t): EXIT $e; $(grep -a '^ *Tests ' $S/b6323f/$w.raw.txt | sed 's/^ *//'); $(( $(date +%s) - s )) s; git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* 2>/dev/null | wc -l); disk $(free) MB, lowest sampled ${low:-none}" >> $R
