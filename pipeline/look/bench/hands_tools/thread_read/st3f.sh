#!/bin/bash
# st3f.sh: the seat's whole still at frames 400 (rough, the control: the same draw as st400e.sh, a second time), 833 and 1500
# on both tiers at the standing commit, as st400e.sh drew frame 400, for the thread's colour at the two frames not yet read.
# One render process at a time. Each line of runs.txt: tier, frame, exit, seconds, commit, files changed.
O=/tmp/wp/thr/st3f; mkdir -p $O; cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive
for tf in rough:400 rough:833 rough:1500 film:833 film:1500; do t=${tf%%:*}; f=${tf##*:}; s=$(date +%s); n=$(printf %04d $f)
  node pipeline/look/bench/hands_tools/still_long.mjs --view eyes --preset hand.whole --seed 1987 --ticks 1700 --frame $f --tier $t --format 2720x1530 --out $O/whole_s1987_f${n}_${t}_2720x1530.png > $O/${t}_$f.log 2>&1
  echo "$t $f exit $? $(( $(date +%s)-s )) s $(git rev-parse HEAD) $(git status --short | wc -l) changed $(df -BM --output=avail /home/user/workspace | tail -n 1 | tr -d ' ') free" >> $O/runs.txt
done; touch $O/done
