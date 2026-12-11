#!/bin/bash
cd /home/user/workspace/VR-Poker; W=out/work/men/b6016
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
echo "DISK before the two rows, hunk out: $(free) MB $(t)" >> $W/d.done.txt
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') walkOutPaceOf of Vince's man.ts answers undefined on every call"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/men.pacebefore.test.ts -t "Vince, seed 2, tick 38880"; echo "EXIT $? END $(t)") > $W/d.rows.hunk_out.raw.txt 2>&1
echo "rows END $(t): $(rg '^ +Tests ' $W/d.rows.hunk_out.raw.txt | tr -s ' ')" >> $W/d.done.txt
fr=$(free); echo "DISK before the whole file, hunk out: $fr MB $(t)" >> $W/d.done.txt
if [ "$fr" -ge 1800 ]; then
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') walkOutPaceOf of Vince's man.ts answers undefined on every call; the whole file"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/men.pacebefore.test.ts; echo "EXIT $? END $(t)") > $W/d.whole.hunk_out.raw.txt 2>&1
echo "whole END $(t): $(rg '^ +Tests ' $W/d.whole.hunk_out.raw.txt | tr -s ' ')" >> $W/d.done.txt
fi
git checkout -- src/scenes/vince/built/man.ts
echo "PUT BACK $(t): man.ts $(sha256sum src/scenes/vince/built/man.ts | cut -c1-64) (before $(cat $W/d.man.sha.before)), git status $(git status --short | wc -l) lines, HEAD $(git rev-parse HEAD), disk $(free) MB" >> $W/d.done.txt
touch $W/d.done
