#!/bin/bash
# trg.sh TIER: the needle's trough at three depths on a page fed from /tmp (a read, B5780 (2): no bar is called MET on it, no row moved).
# trg_build.py is build_hands.py with one line changed (trg_build.patch): the 0.35 of the trough's depth read from HANDS_STITCH_TROUGH.
# Pictures are made outside Blender (tex.py); d35 is the null (the depth that stands). Frame 400 is drawn as it stands, with each
# picture fed, and last with all put back (the control: the same draw twice). Then hem_rows.py --rows on both cuffs and trg_tab.py.
t=$1; T=/tmp/wp/thr2; cd $T; rm -f trg_$t.done; A=""; f=$([ $t = film ] && echo denim_color.png || echo rough_sheet_colour.png)
for d in 0.35 0.60 0.90 1.20; do n=d$(echo $d | tr -d .); [ -f tc/${t}_$n/$f ] || HANDS_STITCH_TROUGH=$d PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 /tmp/wp/q/tex.py $T/trg_build.py $t $T/tc/${t}_$n > tc/${t}_$n.log 2>&1; A="$A $n=$T/tc/${t}_$n"; done
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/og_$t
echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l)" > $T/og_$t.log
node /tmp/wp/hemr/parts2.mjs $t 400 $T/og_$t $A >> $T/og_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $T/og_$t.log
cd $T; { echo "the same draw twice: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py og_$t/as_it_stands.png og_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-90)"
  echo "the standing depth fed against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py og_$t/as_it_stands.png og_$t/d035.png 2>&1 | tail -n 1 | cut -c1-90)"; } > t_trg_$t.txt
R='1603,1228.0;1630,1207.0;1657,1195.0;1684,1181.0;1712,1177.0;1739,1178.0;1766,1178.0;1793,1186.5'; Lh='923,1188.0;950,1173.5;978,1167.0;1005,1169.0;1033,1179.5;1060,1188.0;1088,1204.0;1115,1229.5'
: > t_trg_${t}_rows.txt
for n in as_it_stands d035 d060 d090 d120; do PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 hem_rows.py "og_$t/$n.png|$t $n left|$Lh|225" "og_$t/$n.png|$t $n right|$R|225" --rows >> t_trg_${t}_rows.txt 2>&1; done
PYTHONDONTWRITEBYTECODE=1 python3 trg_tab.py t_trg_${t}_rows.txt >> t_trg_$t.txt 2>&1
rm -rf $T/__pycache__; touch trg_$t.done
