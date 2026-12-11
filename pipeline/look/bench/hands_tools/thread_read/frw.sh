#!/bin/bash
# frw.sh TIER: a dark through the twin rows' own line, in the colour picture alone, at three depths, on a page fed from /tmp
# (a read, B5780 (2): no bar is called MET on it, no row moved). frw_build.py is build_hands.py of the standing commit with eight lines
# added (frw_build.patch): HANDS_FURROW_DEPTH, HANDS_FURROW_W. Pictures are made outside Blender (tex.py); f000 is the null.
# Frame 400 is drawn as it stands, with each picture fed, and last with all put back (the control: the same draw twice).
t=$1; T=/tmp/wp/thr2; cd $T; rm -f frw_$t.done; A=""; f=$([ $t = film ] && echo denim_color.png || echo rough_sheet_colour.png)
for d in 0 0.35 0.50 0.65; do n=f$(printf '%03d' $(python3 -c "print(round($d*100))")); [ -f tc/${t}_$n/$f ] || HANDS_FURROW_DEPTH=$d PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 /tmp/wp/q/tex.py $T/frw_build.py $t $T/tc/${t}_$n > tc/${t}_$n.log 2>&1; A="$A $n=$T/tc/${t}_$n"; done
{ echo "the null picture against the standing one made at noon (tc/${t}_d035): $(PYTHONDONTWRITEBYTECODE=1 python3 trg_null.py tc/${t}_f000/$f tc/${t}_d035/$f 2>&1 | tail -n 1 | cut -c1-120)"
  for n in f035 f050 f065; do echo "texels changed, $n against the null: $(PYTHONDONTWRITEBYTECODE=1 python3 trg_null.py tc/${t}_$n/$f tc/${t}_f000/$f 2>&1 | tail -n 1 | cut -c1-120)"; done; } > t_frw_$t.txt
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ofr_$t
echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ofr_$t.log
node $T/parts3.mjs $t 400 $T/ofr_$t $A >> $T/ofr_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/ofr_$t.log
cd $T; last=$(ls -t ofr_$t/*.png | head -1)
{ echo "the same draw twice (as it stands against $(basename $last)): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr_$t/as_it_stands.png $last 2>&1 | tail -n 1 | cut -c1-110)"
  echo "the null picture fed against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr_$t/as_it_stands.png ofr_$t/f000.png 2>&1 | tail -n 1 | cut -c1-110)"
  for n in f035 f050 f065; do echo "px changed, $n against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr_$t/as_it_stands.png ofr_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)"; done; } >> t_frw_$t.txt
rm -rf $T/__pycache__; touch frw_$t.done
