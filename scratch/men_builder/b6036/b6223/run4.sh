#!/bin/bash
# B6235 (3): the Node read for the paper. One process; the raw to /dev/shm; the copy removed after.
B=out/work/men/b6036; D=$B/b6223; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
R=$D/done5.txt; rm -f $D/done5; : > $R
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $R
f=$(free); if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB: not begun" >> $R; touch $D/done5; exit 1; fi
python3 $D/copy4.py tests/zz_b6235_n.test.ts >> $R
s=$(date +%s)
NO_COLOR=1 TMPDIR=$S/tmp timeout 300 npx vitest run --project unit tests/zz_b6235_n.test.ts -t 'B6235 where' > $S/b6235.where2.raw.txt 2>&1; e=$?
rm -f tests/zz_b6235_n.test.ts
echo "END $(t): EXIT $e; $(grep -a '^ *Tests ' $S/b6235.where2.raw.txt | sed 's/^ *//'); $(( $(date +%s) - s )) s; git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* 2>/dev/null | wc -l); disk $(free) MB" >> $R
touch $D/done5
