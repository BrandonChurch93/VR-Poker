#!/bin/bash
# B6396 (1): R1 once. One process; the raw to /dev/shm; the copy removed at once after.
B=out/work/men/b6036; D=$B/b6394; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp $S/b6394
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
R=$D/done.txt; rm -f $D/done.r1; : > $R
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $R
f=$(free); if [ "$f" -lt 1810 ]; then echo "UNDER 1,810: $f MB: not begun" >> $R; touch $D/done.r1; exit 1; fi
if [ -n "$(git status --short)" ]; then echo "TREE NOT CLEAN: not begun" >> $R; touch $D/done.r1; exit 1; fi
python3 -P $D/copyj.py tests/zz_b6394_j.test.ts >> $R 2>&1 || { rm -f tests/zz_b6394_j.test.ts; echo "COPY FAILED: not begun" >> $R; touch $D/done.r1; exit 1; }
x=$(npx tsc --noEmit 2>&1 | head -20); if [ -n "$x" ]; then rm -f tests/zz_b6394_j.test.ts; echo "TSC PRINTS, not begun: $x" >> $R; echo "git status $(git status --short | wc -l) lines" >> $R; touch $D/done.r1; exit 1; fi
echo "tsc prints nothing with the copy $(t)" >> $R
echo $(free) > $D/low
( while [ ! -f $D/done.r1 ]; do x=$(free); [ "$x" -lt "$(cat $D/low)" ] && echo $x > $D/low; if [ "$x" -lt 1800 ]; then echo "UNDER THE FLOOR $x MB $(t): stopped" >> $R; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
b=$(t); s=$(date +%s)
NO_COLOR=1 TMPDIR=$S/tmp timeout 1500 npx vitest run --project unit tests/zz_b6394_j.test.ts > $S/b6394/r1.raw.txt 2>&1; e=$?
rm -f tests/zz_b6394_j.test.ts
echo "END R1 on $(git rev-parse --short=8 HEAD): $b to $(t), $(( $(date +%s) - s )) s; EXIT $e; $(grep -a '^ *Tests ' $S/b6394/r1.raw.txt | sed 's/^ *//'); git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* 2>/dev/null | wc -l); disk $(free) MB, lowest sampled $(cat $D/low)" >> $R
touch $D/done.r1
