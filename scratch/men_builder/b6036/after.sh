#!/bin/bash
# After the whole read: men.pacestep once more alone on the tip with the note; then B6050 (4); then B6036 (7). One at a time.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; D=$B/after.done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
fr=$(free); echo "DISK before men.pacestep alone: $fr MB $(t), HEAD $(git rev-parse HEAD), git status $(git status --short | wc -l) lines" >> $D
[ "$fr" -lt 1800 ] && { echo STOP >> $D; touch $B/after.done; exit 3; }
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') men.pacestep $(sha256sum tests/men.pacestep.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/men.pacestep.test.ts; echo "EXIT $? END $(t)") > $B/note.pacestep.raw.txt 2>&1
echo "pacestep END $(t): $(rg '^ +Tests ' $B/note.pacestep.raw.txt | tr -s ' ')" >> $D
bash $B/p.sh; echo "p.sh exit $? $(t)" >> $D
bash $B/f.sh; echo "f.sh exit $? $(t)" >> $D
echo "END $(t), disk $(free) MB, git status $(git status --short | wc -l) lines, HEAD $(git rev-parse HEAD) branch $(git branch --show-current)" >> $D
touch $B/after.done
