#!/bin/bash
# frw5.sh: the thread narrower (HANDS_STITCH_HALF 0.00212 and 0.00202 for 0.00232) on frw5_build.py, the dark as before: rough at depth
# 0.65 with no share of the thread, film at depth 0.80 with share 0.15, bell 0.0044. The pictures are made before (tc/TIER_h232, _h212,
# _h202; control: h232 is the former picture, 0 texels). The page is fed the COLOUR picture alone: the normal and the roughness keep the
# standing thread's width. Frame FRAME (400 if not given) as it stands, each picture fed, last all put back. Rough first, then film.
T=/tmp/wp/thr2; cd $T; F=${1:-400}; S=$([ $F = 400 ] && echo "" || echo "_$F"); rm -f frw5$S.done
for t in rough film; do
 cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ofr5${S}_$t
 echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ofr5${S}_$t.log
 node $T/parts3.mjs $t $F $T/ofr5${S}_$t h232=$T/tc/${t}_h232 h212=$T/tc/${t}_h212 h202=$T/tc/${t}_h202 >> $T/ofr5${S}_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/ofr5${S}_$t.log
 cd $T
 { echo "the same draw twice (as it stands against after_all_back.png): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr5${S}_$t/as_it_stands.png ofr5${S}_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-110)"
   [ $F = 400 ] && echo "this run's as it stands against the first run's: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr5_$t/as_it_stands.png ofr_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-110)"
   [ $F = 400 ] && echo "this run's h232 against the former still of the same picture: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr5_$t/h232.png $([ $t = film ] && echo ofr3_film/t015.png || echo ofr_rough/f065.png) 2>&1 | tail -n 1 | cut -c1-110)"
   for n in h212 h202; do echo "px changed, $n against h232: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr5${S}_$t/h232.png ofr5${S}_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)"; done; } > t_frw5${S}_$t.txt
 touch frw5${S}_$t.done
done
rm -rf $T/__pycache__; touch frw5$S.done
