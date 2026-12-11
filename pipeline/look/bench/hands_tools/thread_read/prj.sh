#!/bin/bash
# prj.sh TIER: proj.mjs at frame 400 on the standing tree; then the nulls (the stills before, posed and after against one another and against the standing still of the 6:56 read).
t=$1; T=/tmp/wp/thr2; cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -f $T/prj_$t.done; rm -rf $T/op_$t
echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/op_$t.log
node $T/proj.mjs $t 400 $T/op_$t >> $T/op_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/op_$t.log
cd $T; { for s in posed after; do echo "$s against before: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py op_$t/before.png op_$t/$s.png 2>&1 | tail -n 1 | cut -c1-90)"; done
  echo "before against the wave read's as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py op_$t/before.png of_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-90)"; } > t_prj_$t.txt
rm -rf $T/__pycache__; touch prj_$t.done
