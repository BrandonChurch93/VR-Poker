#!/bin/bash
# B6307 (5): the yaw print. One process; the print to /dev/shm; the copy removed at once after.
B=out/work/men/b6036; D=$B/b6295; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp $S/b6295
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
tag=${1:-print}; R=$D/done.$tag.txt; rm -f $D/done.$tag; : > $R
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $R
f=$(free); if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB: not begun" >> $R; touch $D/done.$tag; exit 1; fi
if [ -n "$(git status --short)" ]; then echo "TREE NOT CLEAN: not begun" >> $R; touch $D/done.$tag; exit 1; fi
python3 $D/copy3.py tests/zz_b6295_n.test.ts >> $R
s=$(date +%s)
NO_COLOR=1 TMPDIR=$S/tmp timeout 600 npx vitest run --project unit tests/zz_b6295_n.test.ts -t 'B6307 the yaw of every cut' > $S/b6295/$tag.raw.txt 2>&1; e=$?
rm -f tests/zz_b6295_n.test.ts
echo "END $(t): EXIT $e; $(grep -a '^ *Tests ' $S/b6295/$tag.raw.txt | sed 's/^ *//'); $(( $(date +%s) - s )) s; git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* 2>/dev/null | wc -l); disk $(free) MB" >> $R
touch $D/done.$tag
