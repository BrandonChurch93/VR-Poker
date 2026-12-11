#!/bin/bash
# frw6.sh [FRAME]: the fifth way (frw6_build.py, HANDS_GAP_DARK 0.08, 0.15, 0.25: between two stitches, on the row's own line, the thread's
# colour taken down to that share in place of the cloth; no dark in the cloth; the thread's width as it stands). Pictures made before
# (tc/TIER_g008, _g015, _g025; control: nothing given is the standing picture, 0 texels). The colour picture alone differs and is fed.
# Frame FRAME (400 if not given) as it stands, each picture fed, last all put back. Rough first, then film: one draw at a time.
T=/tmp/wp/thr2; cd $T; F=${1:-400}; S=$([ $F = 400 ] && echo "" || echo "_$F"); rm -f frw6$S.done
for t in rough film; do
 cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ofr6${S}_$t
 echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ofr6${S}_$t.log
 node $T/parts3.mjs $t $F $T/ofr6${S}_$t g008=$T/tc/${t}_g008 g015=$T/tc/${t}_g015 g025=$T/tc/${t}_g025 >> $T/ofr6${S}_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/ofr6${S}_$t.log
 cd $T
 { echo "the same draw twice (as it stands against after_all_back.png): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr6${S}_$t/as_it_stands.png ofr6${S}_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-110)"
   [ $F = 400 ] && echo "this run's as it stands against the first run's: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr6_$t/as_it_stands.png ofr_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-110)"
   for n in g008 g015 g025; do echo "px changed, $n against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr6${S}_$t/as_it_stands.png ofr6${S}_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)"; done; } > t_frw6${S}_$t.txt
 touch frw6${S}_$t.done
done
rm -rf $T/__pycache__; touch frw6$S.done
