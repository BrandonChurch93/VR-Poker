#!/bin/bash
# B6036 (8): the whole 78 files and scene.men.heads (last, outside the 78) on the tip, one file at a time, disk printed before each, stopped under the floor (1,800 MB).
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; R=$B/d; D=$B/d/done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
echo "BEGIN $(t) on $(git rev-parse HEAD), git status $(git status --short | wc -l) lines" >> $D
for f in $(cat $R/order.txt); do
  [ -f $R/$f.raw.txt ] && continue
  fr=$(free); echo "DISK before $f: $fr MB $(t)" >> $D
  [ "$fr" -lt 1800 ] && { echo "STOP under the floor before $f $(t)" >> $D; touch $R/stopped; exit 3; }
  (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') $f $(sha256sum tests/$f.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/$f.test.ts; echo "EXIT $? END $(t)") > $R/$f.part 2>&1
  mv $R/$f.part $R/$f.raw.txt
  echo "$f END $(t): $(rg '^ +Tests ' $R/$f.raw.txt | tr -s ' '); $(rg -o '^EXIT [0-9]+' $R/$f.raw.txt)" >> $D
done
echo "END $(t), disk $(free) MB, git status $(git status --short | wc -l) lines, HEAD $(git rev-parse HEAD)" >> $D
touch $R/done
