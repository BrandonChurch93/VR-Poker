#!/bin/bash
# frw5f.sh FRAME ...: frw5.sh's draw at other frames (833, 1500), the one setting alone: as it stands, h212 (the thread's half width
# 0.00212 with the dark: rough depth 0.65 no share, film depth 0.80 share 0.15, bell 0.0044; the COLOUR picture alone is fed), all put back.
# Rough first, then film, frame after frame: one draw at a time. Control: the same draw twice, 0 px.
T=/tmp/wp/thr2; cd $T; rm -f frw5f.done
for F in "$@"; do for t in ${TIERS:-rough film}; do
 cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ofr5_${F}_$t
 echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ofr5_${F}_$t.log
 node $T/parts3.mjs $t $F $T/ofr5_${F}_$t h212=$T/tc/${t}_h212 >> $T/ofr5_${F}_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/ofr5_${F}_$t.log
 cd $T
 { echo "the same draw twice (as it stands against after_all_back.png): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr5_${F}_$t/as_it_stands.png ofr5_${F}_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-110)"
   [ $t = rough ] && echo "this run's as it stands against the still of prjf.sh at this frame: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr5_${F}_$t/as_it_stands.png op_rough_$F/before.png 2>&1 | tail -n 1 | cut -c1-110)"
   echo "px changed, h212 against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr5_${F}_$t/as_it_stands.png ofr5_${F}_$t/h212.png 2>&1 | tail -n 1 | cut -c1-110)"; } > t_frw5_${F}_$t.txt
 R=$(grep "^right, whole" lines$F.txt | cut -d'|' -f2)
 PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 cloth_rows.py read "ofr5_${F}_$t/as_it_stands.png|$t as_it_stands right|$R|225|0.61|0.86" "ofr5_${F}_$t/h212.png|$t h212 right|$R|225|0.61|0.86" > t_frw5_${F}_rows_$t.txt 2>&1
 { PYTHONDONTWRITEBYTECODE=1 python3 cr_sum.py t_frw5_${F}_rows_$t.txt; PYTHONDONTWRITEBYTECODE=1 python3 cr_sides.py t_frw5_${F}_rows_$t.txt; } > t_frw5_${F}_sum_$t.txt 2>&1
 rm -f t_frw5_${F}_${t}_rows.txt; for n in as_it_stands h212; do PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 hem_rows.py "ofr5_${F}_$t/$n.png|$t $n right|$R|225" --rows >> t_frw5_${F}_${t}_rows.txt 2>&1; done
 PYTHONDONTWRITEBYTECODE=1 python3 trg_abs.py t_frw5_${F}_${t}_rows.txt > t_frw5_${F}_${t}_hem.txt 2>&1
 touch frw5_${F}_$t.done
done; done
rm -rf $T/__pycache__; touch frw5f.done
