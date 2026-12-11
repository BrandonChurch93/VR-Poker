#!/bin/bash
# run_a.sh TIER: read (a), B6158 (4). proj.mjs as it stands on the seam build be0330db checked out with nothing changed, frame 400; the nulls;
# the read's own before and after stills cleared once their nulls print 0; the tree back to ad2d9f1e. One process at a time.
t=$1; S=/tmp/wp/seam; T=/tmp/wp/thr2; cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -f $S/run_a_$t.done; rm -rf $S/opb_$t
L=$S/opb_$t.log; echo "start: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $L
if [ "$(git status --short | wc -l)" != 0 ]; then echo "tree not clean, stopped" >> $L; touch $S/run_a_$t.done; exit 1; fi
timeout 120 git checkout -q --detach be0330db2840d68655c8f067e1b096dd7d145125 >> $L 2>&1; echo "on: $(git rev-parse HEAD) changed $(git status --short | wc -l)" >> $L
if [ "$(git rev-parse HEAD)" = be0330db2840d68655c8f067e1b096dd7d145125 ]; then
  node $T/proj.mjs $t 400 $S/opb_$t >> $L 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $L
fi
timeout 120 git checkout -q --detach ad2d9f1ee8b7127a2991735405909344eecc3fc0 >> $L 2>&1; echo "back: $(git rev-parse HEAD) changed $(git status --short | wc -l)" >> $L
cd $S; { for s in posed after; do echo "$s against before: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py opb_$t/before.png opb_$t/$s.png 2>&1 | tail -n 1 | cut -c1-90)"; done
  echo "before against the build's held still: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py opb_$t/before.png os_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-90)"; } > t_prjb_$t.txt
[ "$(grep -c 'differ at all 0;' t_prjb_$t.txt)" = 3 ] && rm -f opb_$t/before.png opb_$t/after.png
rm -rf /tmp/wp/rib/__pycache__; echo "end: free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $L; touch $S/run_a_$t.done
