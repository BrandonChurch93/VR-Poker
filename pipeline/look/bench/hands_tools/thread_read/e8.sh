#!/bin/bash
# e8.sh X: the eighth way's draws on the scratch tip that is checked out (X is a or a2): for each tier, proj.mjs (corners) then parts3.mjs
# (as it stands, the seventh way's colour picture fed, all put back). One process at a time. A read; no bar is called MET on it.
T=/tmp/wp/thr2; X=$1; cd $T; rm -f e8_$X.done
for t in rough film; do
 cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/op9${X}_$t $T/ofr9${X}_$t
 echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/e8_${X}_$t.log
 node $T/proj.mjs $t 400 $T/op9${X}_$t >> $T/e8_${X}_$t.log 2>&1; echo "proj exit $? changed $(git status --short | wc -l)" >> $T/e8_${X}_$t.log
 rm -f $T/op9${X}_$t/posed.png $T/op9${X}_$t/after.png   # this run's own doubles, cleared before the next stills are drawn (disk)
 node $T/parts3.mjs $t 400 $T/ofr9${X}_$t d008=$T/tc/${t}_d008 >> $T/e8_${X}_$t.log 2>&1; echo "parts exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/e8_${X}_$t.log
 cd $T
 { echo "the same draw twice (as it stands against after_all_back): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr9${X}_$t/as_it_stands.png ofr9${X}_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-110)"
   echo "proj's before against this run's as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py op9${X}_$t/before.png ofr9${X}_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-110)"
   echo "px changed, this tip's as it stands against the standing tree's kept still: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr9${X}_$t/as_it_stands.png ofr8_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-110)"
   echo "px changed, d008 against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr9${X}_$t/as_it_stands.png ofr9${X}_$t/d008.png 2>&1 | tail -n 1 | cut -c1-110)"; } > t_e8_${X}_$t.txt
done
rm -rf $T/__pycache__; touch e8_$X.done
