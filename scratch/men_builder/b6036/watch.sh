#!/bin/bash
# B6036 (8): the disk every 2 s while the whole read runs; the lowest kept; under 1,800 MB the read is stopped and said.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; low=99999
while [ ! -f $B/d/done ] && [ ! -f $B/d/stopped ]; do
  fr=$(df -m / | tail -1 | awk '{print $4}')
  if [ "$fr" -lt "$low" ]; then low=$fr; echo "LOWEST $low MB $(TZ=America/Boise date '+%-I:%M:%S %p') during $(tail -1 $B/d/done.txt | cut -c1-60)" >> $B/d/low.txt; fi
  if [ "$fr" -lt 1800 ]; then echo "UNDER THE FLOOR $fr MB $(TZ=America/Boise date '+%-I:%M:%S %p'): the read stopped" >> $B/d/low.txt; touch $B/d/stopped; pkill -f "out/work/men/b6036/d.sh"; pkill -f "vitest run --project unit"; exit 3; fi
  sleep 2
done
