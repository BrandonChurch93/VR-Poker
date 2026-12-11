#!/bin/bash
# frw2.sh: frw.sh's read carried two depths further on film alone (0.80 and 0.95), the same script copy, tools and frame; f000 is the null.
t=film; T=/tmp/wp/thr2; cd $T; rm -f frw2_$t.done; A=""; f=denim_color.png
for d in 0 0.80 0.95; do n=f$(printf '%03d' $(python3 -c "print(round($d*100))")); [ -f tc/${t}_$n/$f ] || HANDS_FURROW_DEPTH=$d PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 /tmp/wp/q/tex.py $T/frw_build.py $t $T/tc/${t}_$n > tc/${t}_$n.log 2>&1; A="$A $n=$T/tc/${t}_$n"; done
{ for n in f080 f095; do echo "texels changed, $n against the null: $(PYTHONDONTWRITEBYTECODE=1 python3 trg_null.py tc/${t}_$n/$f tc/${t}_f000/$f 2>&1 | tail -n 1 | cut -c1-120)"; done; } > t_frw2_$t.txt
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ofr2_$t
echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ofr2_$t.log
node $T/parts3.mjs $t 400 $T/ofr2_$t $A >> $T/ofr2_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/ofr2_$t.log
cd $T
{ echo "the same draw twice (as it stands against after_all_back.png): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr2_$t/as_it_stands.png ofr2_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-110)"
  echo "the null picture fed against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr2_$t/as_it_stands.png ofr2_$t/f000.png 2>&1 | tail -n 1 | cut -c1-110)"
  echo "this run's as it stands against the first run's: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr2_$t/as_it_stands.png ofr_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-110)"
  for n in f080 f095; do echo "px changed, $n against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr2_$t/as_it_stands.png ofr2_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)"; done; } >> t_frw2_$t.txt
rm -rf $T/__pycache__; touch frw2_$t.done
