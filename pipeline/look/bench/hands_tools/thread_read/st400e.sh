#!/bin/bash
# st400e.sh: frame 400 from the seat on both tiers at the standing commit, for the thread's read (as st400b.sh drew it)
O=/tmp/wp/thr/st400e; mkdir -p $O; cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -f $O/done
for t in rough film; do s=$(date +%s)
  node pipeline/look/bench/hands_tools/still_long.mjs --view eyes --preset hand.whole --seed 1987 --ticks 1700 --frame 400 --tier $t --format 2720x1530 --out $O/whole_s1987_f0400_${t}_2720x1530.png > $O/${t}.log 2>&1
  echo "$t exit $? $(( $(date +%s)-s )) s $(git rev-parse HEAD) $(git status --short | wc -l) changed" >> $O/runs.txt
done; touch $O/done
