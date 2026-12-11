#!/bin/bash
# B6137 (3): the night's sums (h.copy.py). usage: h.sh <tag> "<-t pattern>"; what it writes goes to /dev/shm.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; TAG=$1; PAT=$2; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp; D=$B/h.$TAG.done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
rm -f $B/h.$TAG.done $B/h.$TAG.stopped; : > $D
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines" >> $D
[ "$(git status --short | wc -l)" != 0 ] && { echo "STOP tree not clean" >> $D; touch $B/h.$TAG.stopped; exit 4; }
fr=$(free); echo "DISK before: $fr MB $(t)" >> $D; echo $fr > $B/h.$TAG.low
[ "$fr" -lt 1800 ] && { echo "STOP under the floor" >> $D; touch $B/h.$TAG.stopped; exit 3; }
( while [ ! -f $B/h.$TAG.done ] && [ ! -f $B/h.$TAG.stopped ]; do f=$(free); [ "$f" -lt "$(cat $B/h.$TAG.low)" ] && echo $f > $B/h.$TAG.low; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; touch $B/h.$TAG.stopped; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
python3 $B/h.copy.py >> $D 2>&1 || { echo "STOP the copy did not lay" >> $D; rm -f tests/zz_b6137_h.test.ts; touch $B/h.$TAG.stopped; exit 7; }
s=$(date +%s)
NO_COLOR=1 TMPDIR=$S/tmp timeout 3600 npx vitest run --project unit tests/zz_b6137_h.test.ts -t "$PAT" > $S/h.$TAG.raw.txt 2>&1; e=$?
rm -f tests/zz_b6137_h.test.ts
echo "END $(t): EXIT $e; $(grep -a '^ *Tests ' $S/h.$TAG.raw.txt | tr -s ' '); $(( $(date +%s) - s )) s; git status $(git status --short | wc -l) lines; disk $(free) MB; lowest sampled $(cat $B/h.$TAG.low) MB" >> $D
grep -a "^B6137H" $S/h.$TAG.raw.txt > $B/h.$TAG.sums.txt
touch $B/h.$TAG.done
wait
