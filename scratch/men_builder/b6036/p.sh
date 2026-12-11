#!/bin/bash
# B6050 (4): one read, no build: the steps over the band's pace by name and tick, Vince's two cut rows, on the tip.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; D=$B/p.done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
echo "BEGIN $(t) on $(git rev-parse HEAD), git status $(git status --short | wc -l) lines" >> $D
[ -f $B/d/done ] || { echo "STOP the whole read is not ended" >> $D; touch $B/p.stopped; exit 6; }
[ "$(git status --short | wc -l)" != 0 ] && { echo "STOP tree not clean" >> $D; touch $B/p.stopped; exit 4; }
fr=$(free); echo "DISK before: $fr MB $(t)" >> $D
[ "$fr" -lt 1800 ] && { echo "STOP under the floor" >> $D; touch $B/p.stopped; exit 3; }
python3 $B/p.copy.py >> $D 2>&1 || { echo "STOP the copy did not lay" >> $D; rm -f tests/zz_b6050_over.test.ts; touch $B/p.stopped; exit 7; }
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') a scratch copy of tests/men.pacestep.test.ts that prints each step over; Vince's two cut rows alone"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/zz_b6050_over.test.ts -t "Vince, cutting sip.[12]: the read is made"; echo "EXIT $? END $(t)") > $B/p.over.raw.txt 2>&1
rm -f tests/zz_b6050_over.test.ts
echo "END $(t): $(rg '^ +Tests ' $B/p.over.raw.txt | tr -s ' '); $(rg -o '^EXIT [0-9]+' $B/p.over.raw.txt); git status $(git status --short | wc -l) lines; disk $(free) MB" >> $D
touch $B/p.done
