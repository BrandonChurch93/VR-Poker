#!/bin/bash
# B6092 (3), (4): on the mend's commit: men.pacestep alone; the over print (p.copy.py); disk sampled each second.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; D=$B/m.done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines" >> $D
[ "$(git status --short | wc -l)" != 0 ] && { echo "STOP tree not clean" >> $D; touch $B/m.stopped; exit 4; }
fr=$(free); echo "DISK before: $fr MB $(t)" >> $D
[ "$fr" -lt 1800 ] && { echo "STOP under the floor" >> $D; touch $B/m.stopped; exit 3; }
echo $fr > $B/m.low
( while [ ! -f $B/m.done ] && [ ! -f $B/m.stopped ]; do f=$(free); [ "$f" -lt "$(cat $B/m.low)" ] && echo $f > $B/m.low; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: [$(git status --short)]; men.pacestep $(sha256sum tests/men.pacestep.test.ts | cut -c1-12); live.ts $(sha256sum src/faces/live.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/men.pacestep.test.ts; echo "EXIT $? END $(t)") > $B/m.pacestep.raw.txt 2>&1
echo "men.pacestep END $(t): $(rg '^ +Tests ' $B/m.pacestep.raw.txt | tr -s ' '); disk $(free) MB; lowest so far $(cat $B/m.low) MB" >> $D
python3 $B/p.copy.py >> $D 2>&1 && (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') the scratch copy that prints each step over; Vince's two cut rows alone"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/zz_b6050_over.test.ts -t "Vince, cutting sip.[12]: the read is made"; echo "EXIT $? END $(t)") > $B/m.over.raw.txt 2>&1
rm -f tests/zz_b6050_over.test.ts
echo "END $(t): over print $(rg '^ +Tests ' $B/m.over.raw.txt | tr -s ' '); git status $(git status --short | wc -l) lines; disk $(free) MB; lowest sampled $(cat $B/m.low) MB" >> $D
touch $B/m.done
wait
