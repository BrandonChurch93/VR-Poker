#!/bin/bash
# frw7.sh [FRAME]: the sixth way (frw6_build.py with the cloth's dark of the thread's run, the half width 0.00212 and the gaps' dark at 0.08, at once).
# Pictures made before (tc/TIER_c008; control: gap 0 with the rest is the thread's run's picture, 0 texels). The colour picture alone is fed.
# Frame FRAME (400 if not given) as it stands, the picture fed, last all put back. env TIERS (rough film): one draw at a time.
T=/tmp/wp/thr2; cd $T; F=${1:-400}; S=$([ $F = 400 ] && echo "" || echo "_$F"); rm -f frw7$S.done
for t in ${TIERS:-rough film}; do
 cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ofr7${S}_$t
 echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ofr7${S}_$t.log
 node $T/parts3.mjs $t $F $T/ofr7${S}_$t c008=$T/tc/${t}_c008 >> $T/ofr7${S}_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/ofr7${S}_$t.log
 cd $T
 { echo "the same draw twice (as it stands against after_all_back.png): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr7${S}_$t/as_it_stands.png ofr7${S}_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-110)"
   [ $F = 400 ] && echo "this run's as it stands against the kept still of the thread's run: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr7_$t/as_it_stands.png ofr5_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-110)"
   for n in c008; do echo "px changed, $n against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr7${S}_$t/as_it_stands.png ofr7${S}_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)"; done; } > t_frw7${S}_$t.txt
 touch frw7${S}_$t.done
done
rm -rf $T/__pycache__; touch frw7$S.done
