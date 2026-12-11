#!/bin/bash
# frw6a.sh: B6047 (6), second read: what puts the standing cloth's own dark 4 and 5 px to the far side of the left cuff's first row.
# Rough, frame 400, the colour picture fed: "notrough" (the standing picture with the needle's trough at 0) and "flat" (the cuff's band in
# its own mean colour, trough 0, the thread as it stands). What stays dark there on "flat" is not in the colour picture.
# Then frw5f.sh on rough alone at frames 833 and 1500 (B6047 (4), (c)).
T=/tmp/wp/thr2; cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ofr6a_rough; rm -f $T/frw6a.done
echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ofr6a_rough.log
node $T/parts3.mjs rough 400 $T/ofr6a_rough notrough=$T/tc/rough_notrough flat=$T/tc/rough_flat >> $T/ofr6a_rough.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $T/ofr6a_rough.log
cd $T
{ echo "the same draw twice: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr6a_rough/as_it_stands.png ofr6a_rough/after_all_back.png 2>&1 | tail -n 1 | cut -c1-110)"
  echo "this run's as it stands against the first run's: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ofr6a_rough/as_it_stands.png ofr_rough/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-110)"; } > t_frw6a_rough.txt
R=$(grep "^right, whole" lines400.txt | cut -d'|' -f2); Lf=$(grep "^left, whole" lines400.txt | cut -d'|' -f2); A=()
for n in as_it_stands notrough flat; do A+=("ofr6a_rough/$n.png|rough $n right|$R|225|0.61|0.86" "ofr6a_rough/$n.png|rough $n left|$Lf|225|0.60|0.85"); done
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 cloth_rows.py read "${A[@]}" > t_frw6a_rows_rough.txt 2>&1
touch frw6a.done
TIERS=rough $T/frw5f.sh 833 1500
