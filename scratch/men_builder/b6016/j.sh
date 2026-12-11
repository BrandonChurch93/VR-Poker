#!/bin/bash
cd /home/user/workspace/VR-Poker; W=out/work/men/b6016
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
fr=$(free); echo "DISK before the count of seeds 1, 5, 7, 1988: $fr MB $(t)" >> $W/j.done.txt
[ "$fr" -lt 1800 ] && { echo STOP >> $W/j.done.txt; touch $W/j.done; exit 3; }
cp $W/zz_b6016_joincount.test.ts tests/zz_b6016_joincount.test.ts
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') a scratch copy of tests/men.joinread.test.ts with SEEDS 1, 5, 7, 1988; no row written"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/zz_b6016_joincount.test.ts; echo "EXIT $? END $(t)") > $W/j.count.raw.txt 2>&1
rm -f tests/zz_b6016_joincount.test.ts
echo "count END $(t): $(rg '^ +Tests ' $W/j.count.raw.txt | tr -s ' '); git status $(git status --short | wc -l) lines, HEAD $(git rev-parse HEAD), disk $(free) MB" >> $W/j.done.txt
touch $W/j.done
