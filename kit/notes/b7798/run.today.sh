#!/bin/bash
# B7851 5: the ONE start. One try. Floors first; a detached checkout of 07307998 and back; no ref written.
cd /home/user/wt || exit 9
L=/tmp/b7838/top.today.watch.txt; : > $L
dk=$(df -m / | awk 'NR==2{print $4}'); mm=$(free -m | awk 'NR==2{print $7}'); pg=$(pgrep -fc "vitest|chrome|blender|still.mjs")
echo "floors: disk $dk mem $mm pgrep $pg status $(git status --short | wc -l)" >> $L
if [ "$dk" -lt 1704 ] || [ "$mm" -lt 5000 ] || [ "$pg" -ne 0 ] || [ -n "$(git status --short)" ]; then echo "NO START" >> $L; exit 3; fi
git checkout -q --detach 07307998 || { echo "NO START: checkout" >> $L; exit 4; }
echo "at $(git rev-parse HEAD) status $(git status --short | wc -l)" >> $L
if [ "$(git rev-parse HEAD)" != "$(git rev-parse 07307998^{commit})" ] || [ -n "$(git status --short)" ]; then git checkout -q scratch/ask1205; echo "NO START: tree" >> $L; exit 5; fi
t0=$(date +%s.%N); echo "begun $(TZ=America/Denver date '+%-I:%M:%S %p')" >> $L
timeout 600 node src/world/bench/still.mjs --view table.top --tier film --format 2720x1530 --lamp 1 --preset hand.before-draw --frame 33 --out /tmp/b7838/top.today.png > /tmp/b7838/top.today.log 2>&1 &
P=$!; ld=$dk; lm=$mm; cut=0
while kill -0 $P 2>/dev/null; do
  d=$(df -m / | awk 'NR==2{print $4}'); m=$(free -m | awk 'NR==2{print $7}')
  [ "$d" -lt "$ld" ] && ld=$d; [ "$m" -lt "$lm" ] && lm=$m
  if [ "$d" -lt 1600 ]; then kill $P; pkill -f still.mjs; cut=1; echo "STOPPED at disk $d" >> $L; fi
  sleep 1
done
wait $P; rc=$?; t1=$(date +%s.%N)
echo "ended $(TZ=America/Denver date '+%-I:%M:%S %p') rc $rc seconds $(echo "$t1 - $t0" | bc) least disk $ld least mem $lm stopped $cut" >> $L
echo "status after run $(git status --short | wc -l)" >> $L
git checkout -q scratch/ask1205; echo "back at $(git rev-parse HEAD) $(git rev-parse --abbrev-ref HEAD) status $(git status --short | wc -l) disk $(df -m / | awk 'NR==2{print $4}') pgrep $(pgrep -fc 'chrome|still.mjs')" >> $L
