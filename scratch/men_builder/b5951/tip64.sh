#!/bin/bash
# B5977 (2): the 64 files on 7d696ab7 alone, one at a time; a read, no bar. Stops at a file's end if tip64.stop is there.
cd /home/user/workspace/VR-Poker
B=out/work/men/b5951; D=$B/done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
[ -n "$(git status --short)" ] && { echo "tip64: tree not clean, not begun $(t)" >> $D; touch $B/tip64.stopped; exit 3; }
git checkout -q --detach 7d696ab7021082f014c7fc798739e0d952866d8f || { touch $B/tip64.stopped; exit 3; }
echo "B5977 (2): on $(git rev-parse --short=8 HEAD) detached $(t), git status $(git status --short | wc -l) lines" >> $D
for f in $(cat $B/order.tip64.txt); do
  test -f $B/tip64.stop && { echo "tip64: STOPPED by word before $f $(t)" >> $D; break; }
  $B/run2.sh tip $f || { echo "tip64: run2 stopped at $f $(t)" >> $D; touch $B/tip64.stopped; break; }
done
git checkout -q scratch/men_builder-b5951-joined
echo "B5977 (2): back on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD) $(t), git status $(git status --short | wc -l) lines, disk $(df -m / | tail -1 | awk '{print $4}') MB" >> $D
touch $B/tip64.done
