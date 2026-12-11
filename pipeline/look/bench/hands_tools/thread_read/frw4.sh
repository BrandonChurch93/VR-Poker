#!/bin/bash
# frw4.sh: way 3 of FURROW_WAYS.md, a narrower bell (HANDS_FURROW_W 0.0040 and 0.0036 for 0.0044), on frw3_build.py: rough at depth 0.65
# with no share of the thread, film at depth 0.80 with share 0.15. Control: 0.0044 given by name is the former picture, texel for texel.
# Frame 400 as it stands, each picture fed, last all put back. Rough first, then film: one draw at a time.
T=/tmp/wp/thr2; cd $T; rm -f frw4.done
for t in rough film; do f=$([ $t = film ] && echo denim_color.png || echo rough_sheet_colour.png); d=$([ $t = film ] && echo 0.80 || echo 0.65); s=$([ $t = film ] && echo 0.15 || echo 0); was=$([ $t = film ] && echo t015 || echo f065); A=""
 for w in 0.0044 0.0040 0.0036; do n=w$(printf '%03d' $(python3 -c "print(round($w*10000))")); [ -f tc/${t}_$n/$f ] || HANDS_FURROW_DEPTH=$d HANDS_FURROW_THREAD=$s HANDS_FURROW_W=$w PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 /tmp/wp/q/tex.py $T/frw3_build.py $t $T/tc/${t}_$n > tc/${t}_$n.log 2>&1; [ $w = 0.0044 ] || A="$A $n=$T/tc/${t}_$n"; done
 { echo "control, 0.0044 by name against the former picture (tc/${t}_$was): $(PYTHONDONTWRITEBYTECODE=1 python3 trg_null.py tc/${t}_w044/$f tc/${t}_$was/$f 2>&1 | tail -n 1 | cut -c1-120)"
   for n in w040 w036; do echo "texels changed, $n against 0.0044: $(PYTHONDONTWRITEBYTECODE=1 python3 trg_null.py tc/${t}_$n/$f tc/${t}_w044/$f 2>&1 | tail -n 1 | cut -c1-120)"; done; } > t_frw4_$t.txt
 cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ofr4_$t
 echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ofr4_$t.log
 node $T/parts3.mjs $t 400 $T/ofr4_$t $A >> $T/ofr4_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/ofr4_$t.log
 cd $T
 { echo "the same draw twice (as it stands against after_all_back.png): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr4_$t/as_it_stands.png ofr4_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-110)"
   echo "this run's as it stands against the first run's: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr4_$t/as_it_stands.png ofr_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-110)"
   for n in w040 w036; do echo "px changed, $n against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr4_$t/as_it_stands.png ofr4_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)"; done; } >> t_frw4_$t.txt
 touch frw4_$t.done
done
rm -rf $T/__pycache__; touch frw4.done
