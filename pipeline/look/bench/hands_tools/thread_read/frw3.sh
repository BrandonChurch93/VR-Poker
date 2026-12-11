#!/bin/bash
# frw3.sh: B6038 (5), the read of way 1 (FURROW_WAYS.md): the thread takes a share of the dark. frw3_build.py is frw_build.py with
# HANDS_FURROW_THREAD (frw3_build.patch against the standing script). Rough at depth 0.65, film at 0.80; shares 0 (control), 0.15, 0.25.
# Pictures outside Blender (tex.py). Frame 400 as it stands, each picture fed, last all put back. Rough first, then film: one draw at a time.
T=/tmp/wp/thr2; cd $T; rm -f frw3.done
for t in rough film; do f=$([ $t = film ] && echo denim_color.png || echo rough_sheet_colour.png); d=$([ $t = film ] && echo 0.80 || echo 0.65); dn=$([ $t = film ] && echo f080 || echo f065); A=""
 for s in 0 0.15 0.25; do n=t$(printf '%03d' $(python3 -c "print(round($s*100))")); [ -f tc/${t}_$n/$f ] || HANDS_FURROW_DEPTH=$d HANDS_FURROW_THREAD=$s PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 /tmp/wp/q/tex.py $T/frw3_build.py $t $T/tc/${t}_$n > tc/${t}_$n.log 2>&1; [ $s = 0 ] || A="$A $n=$T/tc/${t}_$n"; done
 { echo "control, share 0 against frw_build.py's picture at the same depth (tc/${t}_$dn): $(PYTHONDONTWRITEBYTECODE=1 python3 trg_null.py tc/${t}_t000/$f tc/${t}_$dn/$f 2>&1 | tail -n 1 | cut -c1-120)"
   for n in t015 t025; do echo "texels changed, $n against share 0: $(PYTHONDONTWRITEBYTECODE=1 python3 trg_null.py tc/${t}_$n/$f tc/${t}_t000/$f 2>&1 | tail -n 1 | cut -c1-120)"; done; } > t_frw3_$t.txt
 cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ofr3_$t
 echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ofr3_$t.log
 node $T/parts3.mjs $t 400 $T/ofr3_$t $A >> $T/ofr3_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/ofr3_$t.log
 cd $T
 { echo "the same draw twice (as it stands against after_all_back.png): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr3_$t/as_it_stands.png ofr3_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-110)"
   echo "this run's as it stands against the first run's: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr3_$t/as_it_stands.png ofr_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-110)"
   for n in t015 t025; do echo "px changed, $n against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr3_$t/as_it_stands.png ofr3_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)"; done; } >> t_frw3_$t.txt
 touch frw3_$t.done
done
rm -rf $T/__pycache__; touch frw3.done
