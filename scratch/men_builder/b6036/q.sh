#!/bin/bash
# B6092 (2): the steps over on d132284d by name, Vince's two cut rows, by the scratch copy p.copy.py; a detached checkout.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; D=$B/q.done.txt; BR=scratch/men_builder-b5978-rows
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines" >> $D
[ "$(git status --short | wc -l)" != 0 ] && { echo "STOP tree not clean" >> $D; touch $B/q.stopped; exit 4; }
fr=$(free); echo "DISK before: $fr MB $(t)" >> $D
[ "$fr" -lt 1800 ] && { echo "STOP under the floor" >> $D; touch $B/q.stopped; exit 3; }
echo $fr > $B/q.low
( while [ ! -f $B/q.done ] && [ ! -f $B/q.stopped ]; do f=$(free); [ "$f" -lt "$(cat $B/q.low)" ] && echo $f > $B/q.low; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
git checkout -q --detach d132284d || { echo "STOP checkout failed" >> $D; touch $B/q.stopped; exit 5; }
echo "CHECKED OUT $(git rev-parse HEAD) $(t), disk $(free) MB, men.pacestep $(sha256sum tests/men.pacestep.test.ts | cut -c1-12)" >> $D
if python3 $B/p.copy.py >> $D 2>&1; then
  (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') a scratch copy of tests/men.pacestep.test.ts that prints each step over; Vince's two cut rows alone"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/zz_b6050_over.test.ts -t "Vince, cutting sip.[12]: the read is made"; echo "EXIT $? END $(t)") > $B/q.over.d132284d.raw.txt 2>&1
else echo "STOP the copy did not lay" >> $D; fi
rm -f tests/zz_b6050_over.test.ts
git checkout -q $BR; echo "BACK on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD) $(t), git status $(git status --short | wc -l) lines" >> $D
echo "END $(t): $(rg '^ +Tests ' $B/q.over.d132284d.raw.txt | tr -s ' '); $(rg -o '^EXIT [0-9]+' $B/q.over.d132284d.raw.txt); disk $(free) MB; lowest sampled $(cat $B/q.low) MB" >> $D
touch $B/q.done
wait
